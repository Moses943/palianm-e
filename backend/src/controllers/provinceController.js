const prisma = require('../config/db');
const { writeAuditLog } = require('../utils/logger');

async function listProvinces(req, res, next) {
  try {
    const provinces = await prisma.province.findMany({
      include: { _count: { select: { branches: true } } },
      orderBy: { name: 'asc' },
    });
    res.json({
      data: provinces.map((p) => ({ ...p, branchCount: p._count.branches, _count: undefined })),
    });
  } catch (err) {
    next(err);
  }
}

async function getProvince(req, res, next) {
  try {
    const province = await prisma.province.findUnique({
      where: { id: Number(req.params.id) },
      include: { branches: { include: { branchCode: true } } },
    });
    if (!province) return res.status(404).json({ error: 'Province not found.' });
    res.json({ data: province });
  } catch (err) {
    next(err);
  }
}

async function createProvince(req, res, next) {
  try {
    const { name, region } = req.body;
    if (!name) return res.status(400).json({ error: 'Province name is required.' });

    const province = await prisma.province.create({ data: { name, region } });
    await writeAuditLog({ userId: req.user.id, action: 'CREATE_PROVINCE', entityType: 'Province', entityId: province.id, newValue: { name }, ipAddress: req.ip });
    res.status(201).json({ data: province });
  } catch (err) {
    next(err);
  }
}

async function updateProvince(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { name, region, isActive } = req.body;
    const existing = await prisma.province.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Province not found.' });

    const province = await prisma.province.update({
      where: { id },
      data: {
        name: name ?? existing.name,
        region: region ?? existing.region,
        isActive: isActive === undefined ? existing.isActive : isActive,
      },
    });

    await writeAuditLog({
      userId: req.user.id,
      action: 'UPDATE_PROVINCE',
      entityType: 'Province',
      entityId: id,
      oldValue: { name: existing.name, isActive: existing.isActive },
      newValue: { name: province.name, isActive: province.isActive },
      ipAddress: req.ip,
    });

    res.json({ data: province });
  } catch (err) {
    next(err);
  }
}

module.exports = { listProvinces, getProvince, createProvince, updateProvince };
