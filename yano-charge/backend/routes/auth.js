const express = require('express');
const asyncHandler = require('express-async-handler');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// Generate JWT
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { name, email, phone, password } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      const err = new Error('User already exists with this email');
      err.statusCode = 400;
      throw err;
    }

    const user = await User.create({ name, email, phone, password });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      token: generateToken(user._id),
      walletBalance: user.walletBalance
    });
  })
);

// @desc    Login user (demo: accepts any registered credentials)
// @route   POST /api/auth/login
// @access  Public
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (process.env.NODE_ENV === 'development') {
      console.log('[AUTH] Login attempt received');
      console.log('[AUTH] Email provided:', email ? email.trim() : '(empty)');
      console.log('[AUTH] Password provided:', password ? '(length ' + password.length + ')' : '(empty)');
      console.log('[AUTH] JWT_SECRET loaded:', !!process.env.JWT_SECRET);
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (process.env.NODE_ENV === 'development') {
      console.log('[AUTH] User found in database:', !!user);
      if (user) {
        console.log('[AUTH] User email:', user.email);
        console.log('[AUTH] User ID:', user._id);
      }
    }

    if (user && (await user.matchPassword(password))) {
      if (process.env.NODE_ENV === 'development') {
        console.log('[AUTH] Password comparison: SUCCESS');
        console.log('[AUTH] Login successful for user:', user.email);
      }
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        token: generateToken(user._id),
        walletBalance: user.walletBalance
      });
    } else {
      if (process.env.NODE_ENV === 'development') {
        console.log('[AUTH] Password comparison: FAILED');
        console.log('[AUTH] Reason:', !user ? 'user not found' : 'password mismatch');
      }
      const err = new Error('Invalid email or password');
      err.statusCode = 401;
      throw err;
    }
  })
);

// @desc    Demo OTP login (no SMS provider - OTP is fixed in demo)
// @route   POST /api/auth/otp-login
// @access  Public
router.post(
  '/otp-login',
  asyncHandler(async (req, res) => {
    const { phone, otp } = req.body;

    const demoOtp = process.env.DEMO_OTP || '123456';
    if (otp !== demoOtp) {
      const err = new Error('Invalid OTP. Demo OTP is ' + demoOtp);
      err.statusCode = 401;
      throw err;
    }

    let user = await User.findOne({ phone });
    if (!user) {
      // Auto-create demo user for OTP login
      user = await User.create({
        name: 'Demo User',
        email: `demo_${phone}@yanocharge.app`,
        phone,
        password: 'demopassword'
      });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      token: generateToken(user._id),
      walletBalance: user.walletBalance
    });
  })
);

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
router.get(
  '/me',
  asyncHandler(async (req, res) => {
    // Token is passed via Authorization: Bearer <token>
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const err = new Error('Not authorized, no token');
      err.statusCode = 401;
      throw err;
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      const err = new Error('Not authorized, user not found');
      err.statusCode = 401;
      throw err;
    }
    res.json(user);
  })
);

module.exports = router;
