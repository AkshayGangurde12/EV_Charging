const express = require('express');
const asyncHandler = require('express-async-handler');
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

const router = express.Router();

// @desc    Get wallet balance
// @route   GET /api/wallet/balance
// @access  Private
router.get(
  '/balance',
  protect,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select('walletBalance');
    res.json({ balance: user.walletBalance });
  })
);

// @desc    Add money to wallet (simulated payment)
// @route   POST /api/wallet/add-money
// @access  Private
router.post(
  '/add-money',
  protect,
  asyncHandler(async (req, res) => {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      res.status(400);
      throw new Error('Please enter a valid amount');
    }

    const user = await User.findById(req.user._id);
    user.walletBalance = Math.round((user.walletBalance + amount) * 100) / 100;
    await user.save();

    await Transaction.create({
      user: req.user._id,
      type: 'credit',
      amount,
      status: 'success',
      description: 'Wallet top-up (demo payment)',
      reference: `TOPUP-${Date.now()}`
    });

    res.json({
      message: 'Money added successfully',
      walletBalance: user.walletBalance
    });
  })
);

// @desc    Get transaction history
// @route   GET /api/wallet/transactions
// @access  Private
router.get(
  '/transactions',
  protect,
  asyncHandler(async (req, res) => {
    const transactions = await Transaction.find({ user: req.user._id }).sort({
      createdAt: -1
    });
    res.json(transactions);
  })
);

module.exports = router;
