const express = require('express');
const { auth, roleCheck } = require('../middleware/auth');
const { dashboardStats, createUser, createStore, getUsers, getUser, getStores } = require('../controllers/adminController');
const router = express.Router({ mergeParams: true });

router.get('/dashboard', auth, roleCheck('admin'), dashboardStats);
router.post('/users', auth, roleCheck('admin'), createUser);
router.get('/users', auth, roleCheck('admin'), getUsers);
router.get('/users/:id', auth, roleCheck('admin'), getUser);
router.post('/stores', auth, roleCheck('admin'), createStore);
router.get('/stores', auth, roleCheck('admin'), getStores);

module.exports = router;
