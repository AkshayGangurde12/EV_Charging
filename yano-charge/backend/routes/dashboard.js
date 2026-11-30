const express = require('express');
const asyncHandler = require('express-async-handler');
const { protect } = require('../middleware/auth');
const Session     = require('../models/Session');
const User        = require('../models/User');

const router = express.Router();

// @desc    Dashboard summary for the current user
// @route   GET /api/dashboard
// @access  Private
router.get(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select('walletBalance name email phone');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const sessions = await Session.find({ user: req.user._id })
      .populate('charger station')
      .sort({ createdAt: -1 });

    const completed = sessions.filter((s) => s.status === 'completed');

    const totalUnitsConsumed = Math.round(
      completed.reduce((acc, s) => acc + (s.energyConsumed || 0), 0) * 10
    ) / 10;

    const totalExpenditure = Math.round(
      completed.reduce((acc, s) => acc + (s.cost || 0), 0) * 100
    ) / 100;

    // Build recentSessions in a shape the mobile app expects
    const recentSessions = sessions.slice(0, 5).map((s) => ({
      _id           : s._id,
      status        : s.status,
      energyConsumed: s.energyConsumed,
      cost          : s.cost,
      startedAt     : s.startedAt,
      endedAt       : s.endedAt,
      charger       : s.charger ? { chargerId: s.charger.chargerId, type: s.charger.type } : null,
      station       : s.station ? { name: s.station.name, address: s.station.address }   : null,
    }));

    res.json({
      user,
      totalSessions      : sessions.length,
      completedSessions  : completed.length,
      activeSessions     : sessions.filter((s) => s.status === 'active').length,
      totalUnitsConsumed,
      totalExpenditure,
      recentSessions,
    });
  })
);

module.exports = router;
