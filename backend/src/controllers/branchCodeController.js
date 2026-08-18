const prisma = require('../config/db');

async function listBranchCodes(req, res, next) {
  try {
    const codes = await prisma.branchCode.findMany({
      include: { branch: { include: { province: true } } },
      orderBy: { code: 'asc' },
    });
    res.json({ data: codes });
  } catch (err) {
    next(err);
  }
}

/**
 * Lookup a single branch code and return its full province/branch chain.
 * Phase 2's validation engine will call this internally to check that
 * "Branch does not match branch code" / "Province does not match branch".
 */
async function lookupBranchCode(req, res, next) {
  try {
    const code = req.params.code.toUpperCase().trim();
    const record = await prisma.branchCode.findUnique({
      where: { code },
      include: { branch: { include: { province: true } } },
    });
    if (!record) {
      return res.status(404).json({ error: `Branch code "${code}" was not found.`, found: false });
    }
    res.json({
      found: true,
      data: {
        code: record.code,
        status: record.status,
        branch: record.branch.name,
        branchId: record.branch.id,
        province: record.branch.province.name,
        provinceId: record.branch.province.id,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { listBranchCodes, lookupBranchCode };
