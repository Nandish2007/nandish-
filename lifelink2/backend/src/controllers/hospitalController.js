const Hospital = require('../models/Hospital');
const Request  = require('../models/Request');

// POST /api/hospitals/register
exports.registerHospital = async (req, res) => {
  try {
    const exists = await Hospital.findOne({ user: req.user._id });
    if (exists) return res.status(400).json({ success: false, message: 'Hospital already registered.' });

    const hospital = await Hospital.create({ user: req.user._id, ...req.body });
    return res.status(201).json({ success: true, message: 'Hospital registered. Pending verification.', hospital });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/hospitals/nearby
exports.getNearbyHospitals = async (req, res) => {
  try {
    const { lat, lng, radius = 15000 } = req.query;
    const query = { isVerified: true };

    if (lat && lng) {
      query.location = {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseInt(radius),
        },
      };
    }

    const hospitals = await Hospital.find(query)
      .select('hospitalName address contactInfo operatingHours bloodBank location')
      .limit(20);
    return res.status(200).json({ success: true, count: hospitals.length, hospitals });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/hospitals/inventory
exports.updateInventory = async (req, res) => {
  try {
    const { inventory } = req.body;
    const hospital = await Hospital.findOne({ user: req.user._id });
    if (!hospital) return res.status(404).json({ success: false, message: 'Hospital not found.' });

    hospital.bloodBank.inventory = inventory.map(i => ({ ...i, lastUpdated: new Date() }));
    await hospital.save();
    return res.status(200).json({ success: true, message: 'Inventory updated.', inventory: hospital.bloodBank.inventory });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/hospitals/dashboard
exports.getDashboard = async (req, res) => {
  try {
    const hospital = await Hospital.findOne({ user: req.user._id });
    if (!hospital) return res.status(404).json({ success: false, message: 'Hospital not found.' });

    const [open, fulfilled, inProgress] = await Promise.all([
      Request.countDocuments({ hospital: hospital._id, status: 'open' }),
      Request.countDocuments({ hospital: hospital._id, status: 'fulfilled' }),
      Request.countDocuments({ hospital: hospital._id, status: 'in_progress' }),
    ]);

    const recentRequests = await Request.find({ hospital: hospital._id })
      .sort({ createdAt: -1 })
      .limit(10);

    const inv = hospital.bloodBank.inventory.length > 0
      ? hospital.bloodBank.inventory
      : ['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => ({ bloodGroup: bg, units: 0 }));

    return res.status(200).json({
      success: true,
      stats: { openRequests: open, fulfilledRequests: fulfilled, inProgressRequests: inProgress },
      inventory: inv,
      recentRequests,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
