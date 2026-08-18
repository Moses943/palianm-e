const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const { writeAuditLog, writeLoginLog } = require('../utils/logger');

const MAX_ATTEMPTS = parseInt(process.env.MAX_FAILED_LOGIN_ATTEMPTS || '5', 10);
const LOCK_MINUTES = parseInt(process.env.ACCOUNT_LOCK_MINUTES || '15', 10);

function signToken(user) {
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });
}

async function login(req, res, next) {
  const { email, password } = req.body;
  const ipAddress = req.ip;
  const userAgent = req.headers['user-agent'];

  try {
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: {
        userRoles: { include: { role: { include: { rolePermissions: { include: { permission: true } } } } } },
        branch: { include: { province: true, branchCode: true } },
      },
    });

    if (!user) {
      await writeLoginLog({ emailAttempted: email, success: false, reason: 'USER_NOT_FOUND', ipAddress, userAgent });
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const minutesLeft = Math.ceil((user.lockedUntil - new Date()) / 60000);
      await writeLoginLog({ userId: user.id, emailAttempted: email, success: false, reason: 'ACCOUNT_LOCKED', ipAddress, userAgent });
      return res.status(423).json({ error: `Account is locked. Try again in ${minutesLeft} minute(s).` });
    }

    if (!user.isActive) {
      await writeLoginLog({ userId: user.id, emailAttempted: email, success: false, reason: 'INACTIVE', ipAddress, userAgent });
      return res.status(403).json({ error: 'Account is deactivated. Contact your administrator.' });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatches) {
      const attempts = user.failedLoginAttempts + 1;
      const shouldLock = attempts >= MAX_ATTEMPTS;

      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: shouldLock ? 0 : attempts,
          lockedUntil: shouldLock ? new Date(Date.now() + LOCK_MINUTES * 60000) : null,
        },
      });

      await writeLoginLog({ userId: user.id, emailAttempted: email, success: false, reason: 'INVALID_PASSWORD', ipAddress, userAgent });

      if (shouldLock) {
        return res.status(423).json({ error: `Too many failed attempts. Account locked for ${LOCK_MINUTES} minutes.` });
      }
      return res.status(401).json({ error: 'Invalid email or password.', attemptsRemaining: MAX_ATTEMPTS - attempts });
    }

    // Successful login: reset counters, record last login
    await prisma.user.update({
      where: { id: user.id },
      data: { failedLoginAttempts: 0, lockedUntil: null, lastLoginAt: new Date() },
    });

    await writeLoginLog({ userId: user.id, emailAttempted: email, success: true, ipAddress, userAgent });
    await writeAuditLog({ userId: user.id, action: 'LOGIN', entityType: 'User', entityId: user.id, ipAddress });

    const token = signToken(user);
    const roles = user.userRoles.map((ur) => ur.role.name);
    const permissions = Array.from(
      new Set(user.userRoles.flatMap((ur) => ur.role.rolePermissions.map((rp) => rp.permission.code)))
    );

    return res.json({
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        mustChangePassword: user.mustChangePassword,
        branch: user.branch,
        roles,
        permissions,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function me(req, res) {
  res.json({ user: req.user });
}

async function logout(req, res) {
  // JWTs are stateless; logout is handled by the client discarding the token.
  // Logged here for audit completeness.
  writeAuditLog({ userId: req.user.id, action: 'LOGOUT', entityType: 'User', entityId: req.user.id, ipAddress: req.ip });
  res.json({ message: 'Logged out.' });
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password are required.' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters.' });
    }

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    const matches = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!matches) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, mustChangePassword: false },
    });

    await writeAuditLog({ userId: user.id, action: 'CHANGE_PASSWORD', entityType: 'User', entityId: user.id, ipAddress: req.ip });

    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { login, me, logout, changePassword };
