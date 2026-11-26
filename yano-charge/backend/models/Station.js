const mongoose = require('mongoose');

const stationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    operator: { type: String, default: 'Yano Charge' },
    address: { type: String, required: true },
    city: { type: String, default: 'Bengaluru' },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true } // [longitude, latitude]
    },
    availableChargers: { type: Number, default: 0 },
    totalChargers: { type: Number, default: 0 },
    isOpen24Hours: { type: Boolean, default: true },
    amenities: [{ type: String }],
    image: { type: String }
  },
  { timestamps: true }
);

stationSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Station', stationSchema);
