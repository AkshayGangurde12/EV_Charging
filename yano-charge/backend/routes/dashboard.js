const express = require('express');
const asyncHandler = require('express-async-handler');
const { protect } = require('../middleware/auth');
const Session = require('../models/Session');
const Transaction = require('../models/Transaction');
const User = require('../models/User');

const router = express.Router();

// @desc    Get dashboard summary for the user
// @route   GET /api/dashboard
// @access  Private
router.get(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select('walletBalance name email phone');

    const sessions = await Session.find({ user: req.user._id }).sort({ createdAt: -1 });

    const totalUnits = sessions
      .filter((s) => s.status === 'completed')
      .reduce((acc, s) => acc + (s.energyConsumed || 0), 0);

    const totalSpent = sessions
      .filter((s) => s.status === 'completed')
      .reduce((acc, s) => acc + (s.cost || 0), 0);

    res.json({
      user,
      totalSessions: sessions.length,
      completedSessions: sessions.filter((s) => s.status === 'completed').length,
      activeSessions: sessions.filter((s) => s.status === 'active').length,
      totalUnitsConsumed: Math.round(totalUnits * 10) / 10, // kWh
      totalExpenditure: Math.round(totalSpent * 100) / 100, // INR
      recentSessions: sessions.slice(0, 5)
    });
  })
);

module.exports = router;
