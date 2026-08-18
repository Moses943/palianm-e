const prisma = require('../config/db');
const { writeAuditLog } = require('../utils/logger');

async function listRoles(req, res, next) {
  try {
    const roles = await prisma.role.findMany({
      include: { rolePermissions: { include: { permission: true } } },
      orderBy: { name: 'asc' },
    });
    res.json({
      data: roles.map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        isSystemRole: r.isSystemRole,
        permissions: r.rolePermissions.map((rp) => rp.permission),
      })),
    });
  } catch (err) {
    next(err);
  }
}

async function listPermissions(req, res, next) {
  try {
    const permissions = await prisma.permission.findMany({ orderBy: [{ module: 'asc' }, { code: 'asc' }] });
    res.json({ data: permissions });
  } catch (err) {
    next(err);
  }
}

async function createRole(req, res, next) {
  try {
    const { name, description, permissionIds = [] } = req.body;
    if (!name) return res.status(400).json({ error: 'Role name is required.' });

    const role = await prisma.role.create({
      data: {
        name,
        description,
        isSystemRole: false,
        rolePermissions: { create: permissionIds.map((permissionId) => ({ permissionId })) },
      },
    });

    await writeAuditLog({ userId: req.user.id, action: 'CREATE_ROLE', entityType: 'Role', entityId: role.id, newValue: { name }, ipAddress: req.ip });

    res.status(201).json({ data: role });
  } catch (err) {
    next(err);
  }
}

async function updateRolePermissions(req, res, next) {
  try {
    const roleId = Number(req.params.id);
    const { permissionIds } = req.body;
    if (!Array.isArray(permissionIds)) {
      return res.status(400).json({ error: 'permissionIds must be an array.' });
    }

    await prisma.$transaction([
      prisma.rolePermission.deleteMany({ where: { roleId } }),
      prisma.rolePermission.createMany({ data: permissionIds.map((permissionId) => ({ roleId, permissionId })) }),
    ]);

    await writeAuditLog({
      userId: req.user.id,
      action: 'UPDATE_ROLE_PERMISSIONS',
      entityType: 'Role',
      entityId: roleId,
      newValue: { permissionIds },
      ipAddress: req.ip,
    });

    const role = await prisma.role.findUnique({
      where: { id: roleId },
      include: { rolePermissions: { include: { permission: true } } },
    });
    res.json({ data: role });
  } catch (err) {
    next(err);
  }
}

module.exports = { listRoles, listPermissions, createRole, updateRolePermissions };
