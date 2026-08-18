const express = require('express');
const { listBranches, getBranch, createBranch, updateBranch } = require('../controllers/branchController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

const router = express.Router();

const MANAGE_ROLES = ['Super Administrator', 'Compliance Officer'];

router.use(authenticate);

router.get('/', listBranches);
router.get('/:id', getBranch);
router.post('/', requireRole(...MANAGE_ROLES), createBranch);
router.put('/:id', requireRole(...MANAGE_ROLES), updateBranch);

module.exports = router;
