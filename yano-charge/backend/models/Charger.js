const mongoose = require('mongoose');

const chargerSchema = new mongoose.Schema(
  {
    station: { type: mongoose.Schema.Types.ObjectId, ref: 'Station', required: true },
    chargerId: { type: String, required: true, unique: true }, // e.g. YANO-001 (for QR scan demo)
    type: { type: String, enum: ['AC', 'DC'], required: true },
    speedKw: { type: Number, required: true }, // charging speed in kW
    pricePerUnit: { type: Number, required: true }, // INR per kWh
    connectorType: { type: String, default: 'CCS2' },
    status: { type: String, enum: ['available', 'occupied', 'faulty'], default: 'available' },
    qrData: { type: String } // payload returned to mobile on scan
  },
  { timestamps: true }
);

module.exports = mongoose.model('Charger', chargerSchema);
