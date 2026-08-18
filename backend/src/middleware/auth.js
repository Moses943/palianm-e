const jwt = require('jsonwebtoken');
const prisma = require('../config/db');

/**
 * Verifies the Bearer JWT, loads the user with their roles + permissions,
 * and attaches it to req.user. Rejects if the user is inactive.
 */
async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    if (!token) {
      return res.status(401).json({ error: 'Authentication required. No token provided.' });
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired token.' });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        userRoles: {
          include: { role: { include: { rolePermissions: { include: { permission: true } } } } },
        },
        branch: { include: { province: true, branchCode: true } },
      },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Account is not active.' });
    }

    const roles = user.userRoles.map((ur) => ur.role.name);
    const permissions = new Set();
    user.userRoles.forEach((ur) =>
      ur.role.rolePermissions.forEach((rp) => permissions.add(rp.permission.code))
    );

    req.user = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      branch: user.branch,
      roles,
      permissions: Array.from(permissions),
    };

    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { authenticate };
