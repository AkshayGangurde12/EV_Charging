const express = require('express');
const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Station = require('../models/Station');
const Charger = require('../models/Charger');

const router = express.Router();

// ── Helper ────────────────────────────────────────────────────────────────────
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// @desc    Get all stations — optional geo, text and type filters
// @route   GET /api/stations
// @access  Public
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { lat, lng, maxDistance, search, type, minSpeed, available } = req.query;
    const filter = {};

    // Text search
    if (search) {
      filter.$or = [
        { name:     { $regex: search, $options: 'i' } },
        { address:  { $regex: search, $options: 'i' } },
        { city:     { $regex: search, $options: 'i' } },
        { operator: { $regex: search, $options: 'i' } },
      ];
    }

    // Geo nearby — only add $near when both coords are valid numbers
    const latF = parseFloat(lat);
    const lngF = parseFloat(lng);
    if (!isNaN(latF) && !isNaN(lngF)) {
      filter.location = {
        $near: {
          $geometry  : { type: 'Point', coordinates: [lngF, latF] },
          $maxDistance: maxDistance ? parseInt(maxDistance) : 5000,
        },
      };
    }

    // Fetch stations
    let stations;
    try {
      stations = await Station.find(filter).sort({ createdAt: -1 });
    } catch (geoErr) {
      // If $near fails (e.g. 2dsphere index not yet built), fall back without geo
      delete filter.location;
      stations = await Station.find(filter).sort({ createdAt: -1 });
    }

    // Enrich with live charger counts
    const enriched = await Promise.all(
      stations.map(async (station) => {
        const chargerFilter = { station: station._id };
        if (type)              chargerFilter.type    = type;
        if (available === 'true') chargerFilter.status = 'available';
        if (minSpeed)          chargerFilter.speedKw = { $gte: parseFloat(minSpeed) };

        const chargers      = await Charger.find(chargerFilter);
        const availableCount = chargers.filter((c) => c.status === 'available').length;

        return {
          ...(station.toObject ? station.toObject() : station),
          totalChargers    : chargers.length,
          availableChargers: availableCount,
          chargers,
        };
      })
    );

    res.json(enriched);
  })
);

// @desc    Get single station by ID with its chargers
// @route   GET /api/stations/:id
// @access  Public
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Reject non-ObjectId values immediately — avoids CastError 500
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: `Invalid station ID: ${id}` });
    }

    const station = await Station.findById(id);
    if (!station) {
      return res.status(404).json({ message: 'Station not found' });
    }

    const chargers = await Charger.find({ station: station._id }).sort({ chargerId: 1 });

    res.json({
      ...(station.toObject ? station.toObject() : station),
      totalChargers    : chargers.length,
      availableChargers: chargers.filter((c) => c.status === 'available').length,
      chargers,
    });
  })
);

module.exports = router;
