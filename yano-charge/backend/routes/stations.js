const express = require('express');
const asyncHandler = require('express-async-handler');
const Station = require('../models/Station');
const Charger = require('../models/Charger');

const router = express.Router();

// @desc    Get all stations with optional nearby/geo and text filters
// @route   GET /api/stations
// @access  Public
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { lat, lng, maxDistance, search, type, minSpeed, available } = req.query;
    const filter = {};

    // Text search on name/address/city/operator
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
        { operator: { $regex: search, $options: 'i' } }
      ];
    }

    // Geo nearby search
    if (lat && lng) {
      filter.location = {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: maxDistance ? parseInt(maxDistance) : 5000 // meters
        }
      };
    }

    const stations = await Station.find(filter).sort({ createdAt: -1 });

    // Enrich each station with live charger counts and optional type/speed/availability filter
    const enriched = await Promise.all(
      stations.map(async (station) => {
        const chargerFilter = { station: station._id };
        if (type) chargerFilter.type = type;
        if (available === 'true') chargerFilter.status = 'available';
        if (minSpeed) chargerFilter.speedKw = { $gte: parseFloat(minSpeed) };

        const chargers = await Charger.find(chargerFilter);
        const availableCount = chargers.filter((c) => c.status === 'available').length;

        return {
          ...station.toObject ? station.toObject() : station,
          totalChargers: chargers.length,
          availableChargers: availableCount,
          chargers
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
    const station = await Station.findById(req.params.id);
    if (!station) {
      res.status(404);
      throw new Error('Station not found');
    }

    const chargers = await Charger.find({ station: station._id }).sort({ chargerId: 1 });

    res.json({
      ...(station.toObject ? station.toObject() : station),
      totalChargers: chargers.length,
      availableChargers: chargers.filter((c) => c.status === 'available').length,
      chargers
    });
  })
);

module.exports = router;
