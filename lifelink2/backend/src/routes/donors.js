const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getNearbyDonors, getDonorProfile, updateDonorProfile,
  getDonationHistory, toggleAvailability, getAllDonors,
} = require('../controllers/donorController');

router.get('/',            protect, getAllDonors);
router.get('/nearby',      protect, getNearbyDonors);
router.get('/history',     protect, authorize('donor'), getDonationHistory);
router.put('/profile',     protect, authorize('donor'), updateDonorProfile);
router.put('/availability',protect, authorize('donor'), toggleAvailability);
router.get('/:id',         protect, getDonorProfile);

module.exports = router;
