/**
 * requireRole('Super Administrator', 'CEO') - passes if the user has ANY of the given roles.
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Authentication required.' });
    const hasRole = req.user.roles.some((r) => allowedRoles.includes(r));
    if (!hasRole) {
      return res.status(403).json({
        error: 'You do not have permission to perform this action.',
        requiredRoles: allowedRoles,
      });
    }
    next();
  };
}

/**
 * requirePermission('users.create') - passes if the user's role(s) grant the
 * given permission code. This is the fine-grained check; requireRole is the
 * coarse-grained shortcut for Super Administrator-only type routes.
 */
function requirePermission(...requiredCodes) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Authentication required.' });
    if (req.user.roles.includes('Super Administrator')) return next(); // full access
    const hasAll = requiredCodes.every((code) => req.user.permissions.includes(code));
    if (!hasAll) {
      return res.status(403).json({
        error: 'You do not have permission to perform this action.',
        requiredPermissions: requiredCodes,
      });
    }
    next();
  };
}

module.exports = { requireRole, requirePermission };
