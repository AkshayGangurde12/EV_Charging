const express = require('express');
const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Charger = require('../models/Charger');

const router = express.Router();

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// @desc    Scan QR — resolve chargerId string → charger object
// @route   GET /api/chargers/scan/:chargerId
// @access  Public
router.get(
  '/scan/:chargerId',
  asyncHandler(async (req, res) => {
    const charger = await Charger.findOne({
      $or: [
        { chargerId: req.params.chargerId },
        { qrData   : req.params.chargerId },
      ],
    }).populate('station');

    if (!charger) {
      return res.status(404).json({ message: 'Charger not found for this QR code' });
    }
    if (charger.status === 'faulty') {
      return res.status(400).json({ message: 'This charger is faulty and cannot be used' });
    }

    res.json({ message: 'QR scanned successfully', charger });
  })
);

// @desc    Get a single charger by MongoDB _id
// @route   GET /api/chargers/:id
// @access  Public
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: `Invalid charger ID: ${id}` });
    }

    const charger = await Charger.findById(id).populate('station');
    if (!charger) {
      return res.status(404).json({ message: 'Charger not found' });
    }

    res.json(charger);
  })
);

module.exports = router;
