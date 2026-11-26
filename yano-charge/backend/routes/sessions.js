const express = require('express');
const asyncHandler = require('express-async-handler');
const { protect } = require('../middleware/auth');
const Session = require('../models/Session');
const Charger = require('../models/Charger');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

const router = express.Router();

// @desc    Start a charging session (simulated)
// @route   POST /api/sessions/start
// @access  Private
router.post(
  '/start',
  protect,
  asyncHandler(async (req, res) => {
    const { chargerId } = req.body;

    const charger = await Charger.findById(chargerId);
    if (!charger) {
      res.status(404);
      throw new Error('Charger not found');
    }
    if (charger.status !== 'available') {
      res.status(400);
      throw new Error('Charger is not available');
    }

    // Check for existing active session for this user
    const existing = await Session.findOne({ user: req.user._id, status: 'active' });
    if (existing) {
      res.status(400);
      throw new Error('You already have an active charging session');
    }

    const session = await Session.create({
      user: req.user._id,
      station: charger.station,
      charger: charger._id,
      status: 'active'
    });

    charger.status = 'occupied';
    await charger.save();

    res.status(201).json({
      message: 'Charging session started',
      session: {
        ...session.toObject(),
        speedKw: charger.speedKw,
        pricePerUnit: charger.pricePerUnit,
        chargerId: charger.chargerId
      }
    });
  })
);

// @desc    Get the user's active session with live simulated progress
// @route   GET /api/sessions/active
// @access  Private
router.get(
  '/active',
  protect,
  asyncHandler(async (req, res) => {
    const session = await Session.findOne({
      user: req.user._id,
      status: 'active'
    }).populate('charger station');

    if (!session) {
      return res.json({ active: false, message: 'No active session' });
    }

    const startedAt = new Date(session.startedAt);
    const now = new Date();
    const elapsedHours = (now - startedAt) / (1000 * 60 * 60);

    // Simulated live values (demo only - real app reads from charger hardware/OCPP)
    const speedKw = session.charger.speedKw;
    const pricePerUnit = session.charger.pricePerUnit;
    const energyConsumed = Math.round((speedKw * elapsedHours) * 10) / 10;
    const cost = Math.round(energyConsumed * pricePerUnit * 100) / 100;

    res.json({
      active: true,
      session: {
        ...session.toObject(),
        energyConsumed,
        cost,
        elapsedMinutes: Math.round(elapsedHours * 60),
        statusText: 'Charging...'
      }
    });
  })
);

// @desc    Stop charging session (simulated billing)
// @route   POST /api/sessions/:id/stop
// @access  Private
router.post(
  '/:id/stop',
  protect,
  asyncHandler(async (req, res) => {
    const session = await Session.findById(req.params.id).populate('charger');
    if (!session) {
      res.status(404);
      throw new Error('Session not found');
    }
    if (session.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to stop this session');
    }
    if (session.status !== 'active') {
      res.status(400);
      throw new Error('Session is not active');
    }

    const startedAt = new Date(session.startedAt);
    const now = new Date();
    const elapsedHours = (now - startedAt) / (1000 * 60 * 60);
    const speedKw = session.charger.speedKw;
    const pricePerUnit = session.charger.pricePerUnit;
    const energyConsumed = Math.round((speedKw * elapsedHours) * 10) / 10;
    const cost = Math.round(energyConsumed * pricePerUnit * 100) / 100;

    // Wallet deduction
    const user = await User.findById(req.user._id);
    if (user.walletBalance < cost) {
      res.status(400);
      throw new Error('Insufficient wallet balance. Please add money.');
    }

    session.endedAt = now;
    session.energyConsumed = energyConsumed;
    session.cost = cost;
    session.status = 'completed';
    await session.save();

    session.charger.status = 'available';
    await session.charger.save();

    user.walletBalance = Math.round((user.walletBalance - cost) * 100) / 100;
    await user.save();

    const transaction = await Transaction.create({
      user: req.user._id,
      type: 'debit',
      amount: cost,
      status: 'success',
      description: `EV charging - ${session.charger.chargerId} (${energyConsumed} kWh)`,
      reference: `YANO-${session._id}`,
      session: session._id
    });

    res.json({
      message: 'Charging session stopped',
      session: {
        ...session.toObject(),
        energyConsumed,
        cost
      },
      walletBalance: user.walletBalance,
      transaction
    });
  })
);

// @desc    Get user's charging session history
// @route   GET /api/sessions
// @access  Private
router.get(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const sessions = await Session.find({ user: req.user._id })
      .populate('charger station')
      .sort({ createdAt: -1 });
    res.json(sessions);
  })
);

module.exports = router;
