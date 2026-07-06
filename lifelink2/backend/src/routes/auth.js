const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth');
const {
  register, login, sendOTP, verifyOTP, getMe, updateFCMToken,
} = require('../controllers/authController');

router.post('/register',   register);
router.post('/login',      login);
router.post('/send-otp',   sendOTP);
router.post('/verify-otp', verifyOTP);
router.get('/me',          protect, getMe);
router.put('/fcm-token',   protect, updateFCMToken);

module.exports = router;
