const prisma = require('../config/db');

/**
 * Writes an immutable audit log entry. Audit logs are never updated or
 * deleted through the application layer (see /docs in README for the
 * DB-level protection recommended in production - REVOKE UPDATE/DELETE
 * on audit_logs and login_logs from the application role).
 */
async function writeAuditLog({
  userId = null,
  action,
  entityType = null,
  entityId = null,
  oldValue = null,
  newValue = null,
  reason = null,
  ipAddress = null,
}) {
  try {
    await prisma.auditLog.create({
      data: { userId, action, entityType, entityId, oldValue, newValue, reason, ipAddress },
    });
  } catch (err) {
    // Never let audit logging failure break the primary request.
    console.error('Failed to write audit log:', err.message);
  }
}

async function writeLoginLog({ userId = null, emailAttempted, success, reason = null, ipAddress = null, userAgent = null }) {
  try {
    await prisma.loginLog.create({
      data: { userId, emailAttempted, success, reason, ipAddress, userAgent },
    });
  } catch (err) {
    console.error('Failed to write login log:', err.message);
  }
}

module.exports = { writeAuditLog, writeLoginLog };
