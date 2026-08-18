const express = require('express');
const { listUsers, getUser, createUser, updateUser, resetPassword } = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

const router = express.Router();

const ADMIN_ROLES = ['Super Administrator'];

router.use(authenticate);

router.get('/', requireRole(...ADMIN_ROLES, 'Read-only Management'), listUsers);
router.get('/:id', requireRole(...ADMIN_ROLES), getUser);
router.post('/', requireRole(...ADMIN_ROLES), createUser);
router.put('/:id', requireRole(...ADMIN_ROLES), updateUser);
router.post('/:id/reset-password', requireRole(...ADMIN_ROLES), resetPassword);

module.exports = router;
