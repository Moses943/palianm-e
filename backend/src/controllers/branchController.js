const prisma = require('../config/db');
const { writeAuditLog } = require('../utils/logger');

const branchInclude = {
  province: true,
  branchCode: true,
  _count: { select: { users: true } },
};

function shapeBranch(b) {
  return { ...b, userCount: b._count?.users, _count: undefined };
}

async function listBranches(req, res, next) {
  try {
    const { provinceId } = req.query;
    const branches = await prisma.branch.findMany({
      where: provinceId ? { provinceId: Number(provinceId) } : undefined,
      include: branchInclude,
      orderBy: { name: 'asc' },
    });
    res.json({ data: branches.map(shapeBranch) });
  } catch (err) {
    next(err);
  }
}

async function getBranch(req, res, next) {
  try {
    const branch = await prisma.branch.findUnique({ where: { id: Number(req.params.id) }, include: branchInclude });
    if (!branch) return res.status(404).json({ error: 'Branch not found.' });
    res.json({ data: shapeBranch(branch) });
  } catch (err) {
    next(err);
  }
}

async function createBranch(req, res, next) {
  try {
    const { name, provinceId, code } = req.body;
    if (!name || !provinceId || !code) {
      return res.status(400).json({ error: 'name, provinceId and code are required.' });
    }

    const branch = await prisma.branch.create({
      data: {
        name,
        provinceId: Number(provinceId),
        branchCode: { create: { code: code.toUpperCase().trim() } },
      },
      include: branchInclude,
    });

    await writeAuditLog({
      userId: req.user.id,
      action: 'CREATE_BRANCH',
      entityType: 'Branch',
      entityId: branch.id,
      newValue: { name, provinceId, code },
      ipAddress: req.ip,
    });

    res.status(201).json({ data: shapeBranch(branch) });
  } catch (err) {
    next(err);
  }
}

async function updateBranch(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.branch.findUnique({ where: { id }, include: { branchCode: true } });
    if (!existing) return res.status(404).json({ error: 'Branch not found.' });

    const { name, provinceId, isActive, code, codeStatus } = req.body;

    const branch = await prisma.$transaction(async (tx) => {
      const updated = await tx.branch.update({
        where: { id },
        data: {
          name: name ?? existing.name,
          provinceId: provinceId === undefined ? existing.provinceId : Number(provinceId),
          isActive: isActive === undefined ? existing.isActive : isActive,
        },
      });

      if (code || codeStatus) {
        await tx.branchCode.update({
          where: { branchId: id },
          data: {
            code: code ? code.toUpperCase().trim() : existing.branchCode.code,
            status: codeStatus ?? existing.branchCode.status,
          },
        });
      }

      return updated;
    });

    await writeAuditLog({
      userId: req.user.id,
      action: 'UPDATE_BRANCH',
      entityType: 'Branch',
      entityId: id,
      oldValue: { name: existing.name, isActive: existing.isActive },
      newValue: { name: branch.name, isActive: branch.isActive },
      ipAddress: req.ip,
    });

    const full = await prisma.branch.findUnique({ where: { id }, include: branchInclude });
    res.json({ data: shapeBranch(full) });
  } catch (err) {
    next(err);
  }
}

module.exports = { listBranches, getBranch, createBranch, updateBranch };
