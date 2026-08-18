require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// ------------------------------------------------------------------
// 1. ROLES (from spec section 18)
// ------------------------------------------------------------------
const ROLES = [
  { name: 'Super Administrator', description: 'Full system access, including administration and role/permission management.' },
  { name: 'CEO', description: 'Executive oversight; approves controlled withdrawals; views all reports.' },
  { name: 'Director', description: 'Approves controlled withdrawals; views audit and M&E reports.' },
  { name: 'Internal Auditor', description: 'Manages audit cases, findings, evidence and corrective actions.' },
  { name: 'Compliance Officer', description: 'Manages provinces, branches, monitoring rules and compliance reviews.' },
  { name: 'M&E Officer', description: 'Uploads M&E documents, reviews validation results, manages corrections.' },
  { name: 'Accounts Officer', description: 'Processes withdrawal requests and accounts verification.' },
  { name: 'Branch Manager', description: 'Manages branch-level records and assigns corrections to staff.' },
  { name: 'Data Entry Officer', description: 'Uploads and enters M&E records for validation.' },
  { name: 'Monitoring Officer', description: 'Monitors Finacle transaction activity and alerts.' },
  { name: 'Read-only Management', description: 'View-only access to dashboards and reports; no edit rights.' },
];

// ------------------------------------------------------------------
// 2. PERMISSIONS (Phase 1 module set - more added in later phases)
// ------------------------------------------------------------------
const PERMISSIONS = [
  { code: 'users.view', module: 'Users', description: 'View user accounts' },
  { code: 'users.manage', module: 'Users', description: 'Create/edit user accounts and reset passwords' },
  { code: 'roles.manage', module: 'Roles', description: 'Manage roles and permissions' },
  { code: 'provinces.view', module: 'Provinces', description: 'View provinces' },
  { code: 'provinces.manage', module: 'Provinces', description: 'Create/edit provinces' },
  { code: 'branches.view', module: 'Branches', description: 'View branches and branch codes' },
  { code: 'branches.manage', module: 'Branches', description: 'Create/edit branches and branch codes' },
  { code: 'dashboard.view', module: 'Dashboard', description: 'View the main dashboard' },
  { code: 'audit_logs.view', module: 'Audit', description: 'View system audit logs' },
];

// Default permission grants per role (Super Administrator gets everything implicitly in code)
const ROLE_PERMISSIONS = {
  'CEO': ['dashboard.view', 'provinces.view', 'branches.view', 'audit_logs.view'],
  'Director': ['dashboard.view', 'provinces.view', 'branches.view', 'audit_logs.view'],
  'Internal Auditor': ['dashboard.view', 'provinces.view', 'branches.view', 'audit_logs.view'],
  'Compliance Officer': ['dashboard.view', 'provinces.view', 'provinces.manage', 'branches.view', 'branches.manage'],
  'M&E Officer': ['dashboard.view', 'provinces.view', 'branches.view'],
  'Accounts Officer': ['dashboard.view', 'branches.view'],
  'Branch Manager': ['dashboard.view', 'branches.view'],
  'Data Entry Officer': ['dashboard.view', 'branches.view'],
  'Monitoring Officer': ['dashboard.view', 'branches.view'],
  'Read-only Management': ['dashboard.view', 'provinces.view', 'branches.view', 'users.view'],
};

// ------------------------------------------------------------------
// 3. PROVINCES / BRANCHES / BRANCH CODES (Zambia, sample)
// ------------------------------------------------------------------
const PROVINCES = [
  { name: 'Central', branches: [{ name: 'Kabwe', code: 'CEN001' }, { name: 'Kapiri Mposhi', code: 'CEN002' }] },
  { name: 'Copperbelt', branches: [{ name: 'Kitwe', code: 'CBT001' }, { name: 'Ndola', code: 'CBT002' }, { name: 'Chingola', code: 'CBT003' }] },
  { name: 'Eastern', branches: [{ name: 'Chipata', code: 'EAS001' }, { name: 'Petauke', code: 'EAS002' }] },
  { name: 'Luapula', branches: [{ name: 'Mansa', code: 'LUA001' }] },
  { name: 'Lusaka', branches: [{ name: 'Lusaka Main', code: 'LSK001' }, { name: 'Kabulonga', code: 'LSK002' }, { name: 'Chelston', code: 'LSK003' }] },
  { name: 'Muchinga', branches: [{ name: 'Chinsali', code: 'MUC001' }] },
  { name: 'Northern', branches: [{ name: 'Kasama', code: 'NOR001' }] },
  { name: 'North-Western', branches: [{ name: 'Solwezi', code: 'NWE001' }] },
  { name: 'Southern', branches: [{ name: 'Livingstone', code: 'SOU001' }, { name: 'Choma', code: 'SOU002' }] },
  { name: 'Western', branches: [{ name: 'Mongu', code: 'WES001' }] },
];

async function main() {
  console.log('Seeding FMEAS database...\n');

  // --- Permissions ---
  const permissionRecords = {};
  for (const perm of PERMISSIONS) {
    const record = await prisma.permission.upsert({
      where: { code: perm.code },
      update: {},
      create: perm,
    });
    permissionRecords[perm.code] = record;
  }
  console.log(`Seeded ${PERMISSIONS.length} permissions`);

  // --- Roles + role_permissions ---
  const roleRecords = {};
  for (const role of ROLES) {
    const record = await prisma.role.upsert({
      where: { name: role.name },
      update: {},
      create: role,
    });
    roleRecords[role.name] = record;

    const codes = ROLE_PERMISSIONS[role.name] || [];
    for (const code of codes) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: record.id, permissionId: permissionRecords[code].id } },
        update: {},
        create: { roleId: record.id, permissionId: permissionRecords[code].id },
      });
    }
  }
  console.log(`Seeded ${ROLES.length} roles`);

  // --- Provinces / Branches / Branch Codes ---
  let branchCount = 0;
  const firstBranchByProvince = {};
  for (const province of PROVINCES) {
    const provinceRecord = await prisma.province.upsert({
      where: { name: province.name },
      update: {},
      create: { name: province.name },
    });

    for (const b of province.branches) {
      const existingCode = await prisma.branchCode.findUnique({ where: { code: b.code } });
      let branchRecord;
      if (existingCode) {
        branchRecord = await prisma.branch.findUnique({ where: { id: existingCode.branchId } });
      } else {
        branchRecord = await prisma.branch.create({
          data: {
            name: b.name,
            provinceId: provinceRecord.id,
            branchCode: { create: { code: b.code } },
          },
        });
      }
      branchCount += 1;
      if (!firstBranchByProvince[province.name]) firstBranchByProvince[province.name] = branchRecord;
    }
  }
  console.log(`Seeded ${PROVINCES.length} provinces and ${branchCount} branches with branch codes`);

  // --- Demo users: one Super Administrator + one per role for testing ---
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@pallian.co.zm').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe!2026';
  const adminHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      fullName: 'System Administrator',
      email: adminEmail,
      passwordHash: adminHash,
      mustChangePassword: true,
      userRoles: { create: [{ roleId: roleRecords['Super Administrator'].id }] },
    },
  });
  console.log(`Seeded Super Administrator: ${adminEmail} / ${adminPassword}`);

  const demoPassword = 'Demo!2026';
  const demoHash = await bcrypt.hash(demoPassword, 12);
  const demoRoleNames = ROLES.map((r) => r.name).filter((n) => n !== 'Super Administrator');

  console.log('\nDemo accounts (password for all: Demo!2026):');
  for (const roleName of demoRoleNames) {
    const slug = roleName.toLowerCase().replace(/[^a-z]+/g, '.');
    const email = `${slug}@pallian.co.zm`;
    const branch = firstBranchByProvince['Lusaka'];

    await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        fullName: `Demo ${roleName}`,
        email,
        passwordHash: demoHash,
        mustChangePassword: false,
        branchId: branch ? branch.id : null,
        userRoles: { create: [{ roleId: roleRecords[roleName].id }] },
      },
    });
    console.log(`  - ${roleName.padEnd(24)} ${email}`);
  }

  // --- System settings (Phase 1 defaults referenced across later phases) ---
  await prisma.systemSetting.upsert({
    where: { key: 'MAX_FAILED_LOGIN_ATTEMPTS' },
    update: {},
    create: { key: 'MAX_FAILED_LOGIN_ATTEMPTS', value: String(process.env.MAX_FAILED_LOGIN_ATTEMPTS || 5) },
  });
  await prisma.systemSetting.upsert({
    where: { key: 'ACCOUNT_LOCK_MINUTES' },
    update: {},
    create: { key: 'ACCOUNT_LOCK_MINUTES', value: String(process.env.ACCOUNT_LOCK_MINUTES || 15) },
  });

  console.log('\nSeed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
