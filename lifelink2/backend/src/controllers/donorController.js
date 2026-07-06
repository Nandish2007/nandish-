const User  = require('../models/User');
const Donor = require('../models/Donor');

// GET /api/donors/nearby
exports.getNearbyDonors = async (req, res) => {
  try {
    const { bloodGroup, lat, lng, radius = 20000 } = req.query;

    if (!lat || !lng)
      return res.status(400).json({ success: false, message: 'lat and lng are required.' });

    const userQuery = {
      role: 'donor',
      isActive: true,
      'location.coordinates': { $ne: [0, 0] },
    };

    // Only add geo query if we have real coordinates
    const coords = [parseFloat(lng), parseFloat(lat)];
    if (coords[0] !== 0 || coords[1] !== 0) {
      userQuery.location = {
        $near: {
          $geometry: { type: 'Point', coordinates: coords },
          $maxDistance: parseInt(radius),
        },
      };
    }

    if (bloodGroup) userQuery.bloodGroup = bloodGroup;

    const nearbyUsers = await User.find(userQuery).select('_id name bloodGroup location').limit(50);
    const userIds = nearbyUsers.map(u => u._id);

    const donors = await Donor.find({ user: { $in: userIds }, isAvailable: true })
      .populate('user', 'name bloodGroup location phone')
      .select('-donationHistory');

    return res.status(200).json({ success: true, count: donors.length, donors });
  } catch (err) {
    console.error('getNearbyDonors:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/donors/:id
exports.getDonorProfile = async (req, res) => {
  try {
    const donor = await Donor.findOne({ user: req.params.id })
      .populate('user', 'name email phone bloodGroup location age gender');
    if (!donor) return res.status(404).json({ success: false, message: 'Donor not found.' });
    return res.status(200).json({ success: true, donor });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/donors/profile
exports.updateDonorProfile = async (req, res) => {
  try {
    const { isAvailable, organDonation, healthStatus } = req.body;
    const donor = await Donor.findOne({ user: req.user._id });
    if (!donor) return res.status(404).json({ success: false, message: 'Donor profile not found.' });

    if (isAvailable !== undefined) donor.isAvailable = isAvailable;
    if (organDonation) Object.assign(donor.organDonation, organDonation);
    if (healthStatus)  Object.assign(donor.healthStatus,  healthStatus);
    await donor.save();

    return res.status(200).json({ success: true, message: 'Profile updated.', donor });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/donors/history
exports.getDonationHistory = async (req, res) => {
  try {
    const donor = await Donor.findOne({ user: req.user._id })
      .populate('donationHistory.hospital', 'hospitalName address');
    if (!donor) return res.status(404).json({ success: false, message: 'Donor not found.' });

    return res.status(200).json({
      success: true,
      history: donor.donationHistory,
      totalDonations: donor.totalDonations,
      isEligibleForBlood: donor.isEligibleForBlood,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/donors/availability
exports.toggleAvailability = async (req, res) => {
  try {
    const donor = await Donor.findOne({ user: req.user._id });
    if (!donor) return res.status(404).json({ success: false, message: 'Donor not found.' });
    donor.isAvailable = !donor.isAvailable;
    await donor.save();
    return res.status(200).json({
      success: true,
      isAvailable: donor.isAvailable,
      message: `You are now ${donor.isAvailable ? 'available' : 'unavailable'}.`,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/donors  (list all donors for admin / testing)
exports.getAllDonors = async (req, res) => {
  try {
    const donors = await Donor.find({ isAvailable: true })
      .populate('user', 'name bloodGroup location phone')
      .select('-donationHistory')
      .limit(100);
    return res.status(200).json({ success: true, count: donors.length, donors });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
