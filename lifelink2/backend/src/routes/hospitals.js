const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  registerHospital, getNearbyHospitals, updateInventory, getDashboard,
} = require('../controllers/hospitalController');

router.post('/register',  protect, authorize('hospital'), registerHospital);
router.get('/nearby',     getNearbyHospitals);
router.put('/inventory',  protect, authorize('hospital'), updateInventory);
router.get('/dashboard',  protect, authorize('hospital'), getDashboard);

module.exports = router;
