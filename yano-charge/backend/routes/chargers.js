const express = require('express');
const asyncHandler = require('express-async-handler');
const Charger = require('../models/Charger');

const router = express.Router();

// @desc    Scan QR code demo: resolve chargerId string to charger object
// @route   GET /api/chargers/scan/:chargerId
// @access  Public
router.get(
  '/scan/:chargerId',
  asyncHandler(async (req, res) => {
    const charger = await Charger.findOne({ chargerId: req.params.chargerId }).populate(
      'station'
    );
    if (!charger) {
      res.status(404);
      throw new Error('Charger not found for this QR code');
    }
    if (charger.status === 'faulty') {
      res.status(400);
      throw new Error('This charger is faulty and cannot be used');
    }
    res.json({
      message: 'QR scanned successfully',
      charger
    });
  })
);

module.exports = router;

// @desc    Get a charger by ID (placed after /scan to avoid route swallowing)
// @route   GET /api/chargers/:id
// @access  Public
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const charger = await Charger.findById(req.params.id).populate('station');
    if (!charger) {
      res.status(404);
      throw new Error('Charger not found');
    }
    res.json(charger);
  })
);

module.exports = router;

