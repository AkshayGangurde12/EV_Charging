const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    station: { type: mongoose.Schema.Types.ObjectId, ref: 'Station', required: true },
    charger: { type: mongoose.Schema.Types.ObjectId, ref: 'Charger', required: true },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date },
    energyConsumed: { type: Number, default: 0 }, // kWh (simulated)
    cost: { type: Number, default: 0 }, // INR (simulated)
    status: { type: String, enum: ['active', 'completed', 'stopped'], default: 'active' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Session', sessionSchema);
