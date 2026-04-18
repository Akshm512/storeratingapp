const express = require('express');
const { auth, roleCheck } = require('../middleware/auth');
const { getStores, submitRating } = require('../controllers/userController');
const router = express.Router({ mergeParams: true });

router.get('/stores', auth, roleCheck('user'), getStores);
router.post('/rate/:storeId', auth, roleCheck('user'), submitRating);

module.exports = router;
