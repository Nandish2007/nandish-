const Request = require('../models/Request');
const User    = require('../models/User');
const Donor   = require('../models/Donor');

// POST /api/requests
exports.createRequest = async (req, res) => {
  try {
    const {
      type, bloodGroup, organType, unitsRequired,
      urgency, patientName, patientAge, patientCondition,
      location, contactPhone, notes, hospital,
    } = req.body;

    if (!contactPhone)
      return res.status(400).json({ success: false, message: 'Contact phone is required.' });
    if (!location?.coordinates)
      return res.status(400).json({ success: false, message: 'Location coordinates are required.' });

    const request = await Request.create({
      requestedBy: req.user._id,
      type, bloodGroup: bloodGroup || null, organType: organType || null,
      unitsRequired: unitsRequired || 1, urgency: urgency || 'normal',
      patientName, patientAge, patientCondition,
      location, contactPhone, notes,
      hospital: hospital || null,
    });

    // Emit socket event for real-time alert
    const io = req.app.get('io');
    if (io) {
      io.emit('new_request', {
        requestId: request._id,
        urgency: request.urgency,
        bloodGroup: request.bloodGroup,
        city: location.city || '',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Emergency request created successfully!',
      request,
      notifiedCount: 0, // Without Firebase, we rely on Socket.IO
    });
  } catch (err) {
    console.error('createRequest:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/requests
exports.getRequests = async (req, res) => {
  try {
    const { bloodGroup, urgency, type, status = 'open', lat, lng, radius = 30000 } = req.query;

    const query = { status };
    if (bloodGroup) query.bloodGroup = bloodGroup;
    if (urgency)    query.urgency    = urgency;
    if (type)       query.type       = type;

    if (lat && lng) {
      const coords = [parseFloat(lng), parseFloat(lat)];
      if (coords[0] !== 0 || coords[1] !== 0) {
        query.location = {
          $near: {
            $geometry: { type: 'Point', coordinates: coords },
            $maxDistance: parseInt(radius),
          },
        };
      }
    }

    const requests = await Request.find(query)
      .populate('requestedBy', 'name phone')
      .populate('hospital', 'hospitalName address')
      .sort({ urgency: -1, createdAt: -1 })
      .limit(50);

    return res.status(200).json({ success: true, count: requests.length, requests });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/requests/my
exports.getMyRequests = async (req, res) => {
  try {
    const requests = await Request.find({ requestedBy: req.user._id })
      .populate('hospital', 'hospitalName')
      .populate('fulfilledBy', 'name phone')
      .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: requests.length, requests });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/requests/:id/respond
exports.respondToRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });
    if (request.status === 'fulfilled') return res.status(400).json({ success: false, message: 'Request already fulfilled.' });

    const already = request.respondedDonors.some(r => r.donor?.toString() === req.user._id.toString());
    if (already) return res.status(400).json({ success: false, message: 'Already responded.' });

    request.respondedDonors.push({ donor: req.user._id });
    if (request.status === 'open') request.status = 'in_progress';
    await request.save();

    return res.status(200).json({ success: true, message: 'Response recorded. Requester has been notified.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/requests/:id/fulfill
exports.fulfillRequest = async (req, res) => {
  try {
    const { donorId } = req.body;
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });

    request.status      = 'fulfilled';
    request.fulfilledBy = donorId || null;
    request.fulfilledAt = new Date();
    await request.save();

    if (donorId) {
      await Donor.findOneAndUpdate(
        { user: donorId },
        {
          $inc: { totalDonations: 1 },
          $push: { donationHistory: { donationDate: new Date(), type: request.type, requestId: request._id } },
          lastDonationDate: new Date(),
        }
      );
    }

    return res.status(200).json({ success: true, message: 'Request marked as fulfilled.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
