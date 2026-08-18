const express = require('express');
const { listProvinces, getProvince, createProvince, updateProvince } = require('../controllers/provinceController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

const router = express.Router();

const MANAGE_ROLES = ['Super Administrator', 'Compliance Officer'];

router.use(authenticate);

router.get('/', listProvinces); // all authenticated roles can view
router.get('/:id', getProvince);
router.post('/', requireRole(...MANAGE_ROLES), createProvince);
router.put('/:id', requireRole(...MANAGE_ROLES), updateProvince);

module.exports = router;
