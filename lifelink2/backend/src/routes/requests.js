const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  createRequest, getRequests, getMyRequests,
  respondToRequest, fulfillRequest,
} = require('../controllers/requestController');

router.post('/',              protect, createRequest);
router.get('/',               protect, getRequests);
router.get('/my',             protect, getMyRequests);
router.put('/:id/respond',    protect, authorize('donor'), respondToRequest);
router.put('/:id/fulfill',    protect, fulfillRequest);

module.exports = router;
