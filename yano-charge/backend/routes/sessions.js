const express = require('express');
const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const { protect } = require('../middleware/auth');
const Session     = require('../models/Session');
const Charger     = require('../models/Charger');
const User        = require('../models/User');
const Transaction = require('../models/Transaction');

const router = express.Router();

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// @desc    Start a charging session
// @route   POST /api/sessions/start
// @access  Private
router.post(
  '/start',
  protect,
  asyncHandler(async (req, res) => {
    const { chargerId } = req.body;

    if (!chargerId || !isValidObjectId(chargerId)) {
      return res.status(400).json({ message: 'Invalid charger ID' });
    }

    const charger = await Charger.findById(chargerId);
    if (!charger) {
      return res.status(404).json({ message: 'Charger not found' });
    }
    if (charger.status !== 'available') {
      return res.status(400).json({ message: 'Charger is not available' });
    }

    // Prevent duplicate active sessions
    const existing = await Session.findOne({ user: req.user._id, status: 'active' });
    if (existing) {
      return res.status(400).json({ message: 'You already have an active charging session' });
    }

    const session = await Session.create({
      user   : req.user._id,
      station: charger.station,
      charger: charger._id,
      status : 'active',
    });

    charger.status = 'occupied';
    await charger.save();

    res.status(201).json({
      message: 'Charging session started',
      session: {
        ...session.toObject(),
        speedKw      : charger.speedKw,
        pricePerUnit : charger.pricePerUnit,
        chargerId    : charger.chargerId,
      },
    });
  })
);

// @desc    Get the user's current active session
// @route   GET /api/sessions/active
// @access  Private
router.get(
  '/active',
  protect,
  asyncHandler(async (req, res) => {
    const session = await Session.findOne({
      user  : req.user._id,
      status: 'active',
    }).populate('charger station');

    if (!session) {
      return res.json({ active: false, message: 'No active session' });
    }

    const elapsedHours   = (Date.now() - new Date(session.startedAt)) / 3_600_000;
    const speedKw        = session.charger.speedKw;
    const pricePerUnit   = session.charger.pricePerUnit;
    const energyConsumed = Math.round(speedKw * elapsedHours * 10) / 10;
    const cost           = Math.round(energyConsumed * pricePerUnit * 100) / 100;

    res.json({
      active: true,
      session: {
        ...session.toObject(),
        energyConsumed,
        cost,
        elapsedMinutes: Math.round(elapsedHours * 60),
        statusText    : 'Charging...',
      },
    });
  })
);

// @desc    Stop a charging session
// @route   POST /api/sessions/:id/stop
// @access  Private
router.post(
  '/:id/stop',
  protect,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid session ID' });
    }

    const session = await Session.findById(id).populate('charger');
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }
    if (session.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to stop this session' });
    }
    if (session.status !== 'active') {
      return res.status(400).json({ message: 'Session is not active' });
    }

    const elapsedHours   = (Date.now() - new Date(session.startedAt)) / 3_600_000;
    const speedKw        = session.charger.speedKw;
    const pricePerUnit   = session.charger.pricePerUnit;
    const energyConsumed = Math.round(speedKw * elapsedHours * 10) / 10;
    const cost           = Math.round(energyConsumed * pricePerUnit * 100) / 100;

    // Check wallet balance
    const user = await User.findById(req.user._id);
    if (user.walletBalance < cost) {
      return res.status(400).json({
        message: `Insufficient wallet balance (₹${user.walletBalance}). Need ₹${cost}.`,
      });
    }

    // Finalise session
    session.endedAt        = new Date();
    session.energyConsumed = energyConsumed;
    session.cost           = cost;
    session.status         = 'completed';
    await session.save();

    // Free the charger
    session.charger.status = 'available';
    await session.charger.save();

    // Deduct wallet
    user.walletBalance = Math.round((user.walletBalance - cost) * 100) / 100;
    await user.save();

    // Record transaction
    const transaction = await Transaction.create({
      user       : req.user._id,
      type       : 'debit',
      amount     : cost,
      status     : 'success',
      description: `EV charging – ${session.charger.chargerId} (${energyConsumed} kWh)`,
      reference  : `YANO-${session._id}`,
      session    : session._id,
    });

    res.json({
      message: 'Charging session stopped',
      session: { ...session.toObject(), energyConsumed, cost },
      walletBalance: user.walletBalance,
      transaction,
    });
  })
);

// @desc    Get session history for the current user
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
