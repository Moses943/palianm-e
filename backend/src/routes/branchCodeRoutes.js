const express = require('express');
const { listBranchCodes, lookupBranchCode } = require('../controllers/branchCodeController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/', listBranchCodes);
router.get('/:code', lookupBranchCode);

module.exports = router;
