const jwt  = require('jsonwebtoken');
const User  = require('../models/User');
const Donor = require('../models/Donor');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });

const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

// ─── Register ─────────────────────────────────────────────────────────────────
// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    let { name, email, phone, password, role, age, gender, bloodGroup } = req.body;

    // Sanitise optional fields so MongoDB never gets empty-string unique email
    email      = email      && email.trim()      ? email.trim().toLowerCase()  : null;
    bloodGroup = bloodGroup && bloodGroup.trim() ? bloodGroup.trim()           : null;
    gender     = gender     && gender.trim()     ? gender.trim()               : null;
    age        = age        ? Number(age)        : null;

    if (!name || !name.trim())      return res.status(400).json({ success: false, message: 'Name is required.' });
    if (!phone || !phone.trim())    return res.status(400).json({ success: false, message: 'Phone is required.' });
    if (!password)                  return res.status(400).json({ success: false, message: 'Password is required.' });
    if (password.length < 6)        return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });

    // Check for duplicate phone
    const byPhone = await User.findOne({ phone: phone.trim() });
    if (byPhone) return res.status(400).json({ success: false, message: 'Phone number already registered.' });

    // Check duplicate email only if provided
    if (email) {
      const byEmail = await User.findOne({ email });
      if (byEmail) return res.status(400).json({ success: false, message: 'Email already registered.' });
    }

    const user = await User.create({
      name: name.trim(), email, phone: phone.trim(),
      password, role: role || 'donor',
      age, gender, bloodGroup,
    });

    // Create donor profile automatically
    if (user.role === 'donor') {
      await Donor.create({ user: user._id, bloodGroup });
    }

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: 'Registration successful!',
      token,
      user,
    });
  } catch (err) {
    console.error('Register error:', err.message);
    // Mongoose duplicate key
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue || {})[0] || 'field';
      return res.status(400).json({ success: false, message: `${field} already in use.` });
    }
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Login ────────────────────────────────────────────────────────────────────
// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { phone, email, password } = req.body;

    if (!password)               return res.status(400).json({ success: false, message: 'Password is required.' });
    if (!phone && !email)        return res.status(400).json({ success: false, message: 'Phone or email is required.' });

    const query = phone ? { phone: phone.trim() } : { email: email.trim().toLowerCase() };
    const user  = await User.findOne(query).select('+password');

    if (!user)                              return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    if (!user.isActive)                     return res.status(401).json({ success: false, message: 'Account is deactivated.' });
    if (!(await user.matchPassword(password))) return res.status(401).json({ success: false, message: 'Invalid credentials.' });

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    return res.status(200).json({ success: true, token: generateToken(user._id), user });
  } catch (err) {
    console.error('Login error:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Send OTP ────────────────────────────────────────────────────────────────
// POST /api/auth/send-otp
exports.sendOTP = async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ success: false, message: 'Phone number required.' });

    const otp       = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await User.updateOne(
      { phone },
      { $set: { 'otp.code': otp, 'otp.expiresAt': expiresAt } },
      { upsert: false }
    );

    // In production integrate Twilio here
    console.log(`🔐 OTP for ${phone}: ${otp}`);

    return res.status(200).json({ success: true, message: 'OTP sent successfully.', otp }); // remove otp from response in production
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Verify OTP ──────────────────────────────────────────────────────────────
// POST /api/auth/verify-otp
exports.verifyOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;
    const user = await User.findOne({ phone });

    if (!user)                         return res.status(404).json({ success: false, message: 'User not found.' });
    if (!user.otp?.code)               return res.status(400).json({ success: false, message: 'No OTP requested.' });
    if (user.otp.code !== String(otp)) return res.status(400).json({ success: false, message: 'Invalid OTP.' });
    if (new Date(user.otp.expiresAt) < new Date()) return res.status(400).json({ success: false, message: 'OTP expired.' });

    user.isVerified   = true;
    user.otp.code     = null;
    user.otp.expiresAt = null;
    await user.save({ validateBeforeSave: false });

    return res.status(200).json({ success: true, message: 'Phone verified!', token: generateToken(user._id), user });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ─── Get Me ───────────────────────────────────────────────────────────────────
// GET /api/auth/me
exports.getMe = (req, res) =>
  res.status(200).json({ success: true, user: req.user });

// ─── Update FCM Token ─────────────────────────────────────────────────────────
// PUT /api/auth/fcm-token
exports.updateFCMToken = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { fcmToken: req.body.fcmToken });
    return res.status(200).json({ success: true, message: 'FCM token updated.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
