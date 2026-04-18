const express = require('express');
const { auth, roleCheck } = require('../middleware/auth');
const { dashboard } = require('../controllers/storeOwnerController');
const router = express.Router({ mergeParams: true });

router.get('/dashboard', auth, roleCheck('store_owner'), dashboard);

module.exports = router;
