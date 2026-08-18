const express = require('express');
const { listRoles, listPermissions, createRole, updateRolePermissions } = require('../controllers/roleController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

const router = express.Router();

router.use(authenticate);

router.get('/', listRoles); // any authenticated user can see role names (needed for user forms)
router.get('/permissions', requireRole('Super Administrator'), listPermissions);
router.post('/', requireRole('Super Administrator'), createRole);
router.put('/:id/permissions', requireRole('Super Administrator'), updateRolePermissions);

module.exports = router;
