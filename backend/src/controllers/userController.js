const bcrypt = require('bcryptjs');
const prisma = require('../config/db');
const { writeAuditLog } = require('../utils/logger');

const userSelect = {
  id: true,
  employeeNumber: true,
  fullName: true,
  email: true,
  isActive: true,
  mustChangePassword: true,
  lastLoginAt: true,
  createdAt: true,
  branch: { select: { id: true, name: true, province: { select: { id: true, name: true } } } },
  userRoles: { select: { role: { select: { id: true, name: true } } } },
};

function shapeUser(u) {
  return { ...u, roles: u.userRoles.map((ur) => ur.role), userRoles: undefined };
}

async function listUsers(req, res, next) {
  try {
    const users = await prisma.user.findMany({ select: userSelect, orderBy: { fullName: 'asc' } });
    res.json({ data: users.map(shapeUser) });
  } catch (err) {
    next(err);
  }
}

async function getUser(req, res, next) {
  try {
    const user = await prisma.user.findUnique({ where: { id: Number(req.params.id) }, select: userSelect });
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ data: shapeUser(user) });
  } catch (err) {
    next(err);
  }
}

async function createUser(req, res, next) {
  try {
    const { employeeNumber, fullName, email, password, branchId, roleIds } = req.body;

    if (!fullName || !email || !password || !Array.isArray(roleIds) || roleIds.length === 0) {
      return res.status(400).json({ error: 'fullName, email, password and at least one roleId are required.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        employeeNumber: employeeNumber || null,
        fullName,
        email: email.toLowerCase().trim(),
        passwordHash,
        branchId: branchId || null,
        userRoles: { create: roleIds.map((roleId) => ({ roleId })) },
      },
      select: userSelect,
    });

    await writeAuditLog({
      userId: req.user.id,
      action: 'CREATE_USER',
      entityType: 'User',
      entityId: user.id,
      newValue: { fullName, email, roleIds },
      ipAddress: req.ip,
    });

    res.status(201).json({ data: shapeUser(user) });
  } catch (err) {
    next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'User not found.' });

    const { fullName, employeeNumber, branchId, isActive, roleIds } = req.body;

    const user = await prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id },
        data: {
          fullName: fullName ?? existing.fullName,
          employeeNumber: employeeNumber ?? existing.employeeNumber,
          branchId: branchId === undefined ? existing.branchId : branchId,
          isActive: isActive === undefined ? existing.isActive : isActive,
        },
      });

      if (Array.isArray(roleIds)) {
        await tx.userRole.deleteMany({ where: { userId: id } });
        await tx.userRole.createMany({ data: roleIds.map((roleId) => ({ userId: id, roleId })) });
      }

      return updated;
    });

    await writeAuditLog({
      userId: req.user.id,
      action: 'UPDATE_USER',
      entityType: 'User',
      entityId: id,
      oldValue: { fullName: existing.fullName, isActive: existing.isActive },
      newValue: { fullName: user.fullName, isActive: user.isActive },
      ipAddress: req.ip,
    });

    const full = await prisma.user.findUnique({ where: { id }, select: userSelect });
    res.json({ data: shapeUser(full) });
  } catch (err) {
    next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ error: 'newPassword must be at least 8 characters.' });
    }
    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id },
      data: { passwordHash, mustChangePassword: true, failedLoginAttempts: 0, lockedUntil: null },
    });

    await writeAuditLog({
      userId: req.user.id,
      action: 'ADMIN_RESET_PASSWORD',
      entityType: 'User',
      entityId: id,
      ipAddress: req.ip,
    });

    res.json({ message: 'Password reset. User must change it at next login.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listUsers, getUser, createUser, updateUser, resetPassword };
