const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['credit', 'debit'], required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['success', 'pending', 'failed'], default: 'success' },
    description: { type: String },
    reference: { type: String },
    session: { type: mongoose.Schema.Types.ObjectId, ref: 'Session' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
