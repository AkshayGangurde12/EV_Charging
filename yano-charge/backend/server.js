require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const morgan   = require('morgan');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

const authRoutes      = require('./routes/auth');
const stationRoutes   = require('./routes/stations');
const chargerRoutes   = require('./routes/chargers');
const sessionRoutes   = require('./routes/sessions');
const walletRoutes    = require('./routes/wallet');
const dashboardRoutes = require('./routes/dashboard');

const app = express();

// Connect to MongoDB
connectDB();

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status : 'ok',
    service: 'yano-charge-backend',
    db     : mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    time   : new Date().toISOString(),
  });
});

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',      authRoutes);
app.use('/api/stations',  stationRoutes);
app.use('/api/chargers',  chargerRoutes);
app.use('/api/sessions',  sessionRoutes);
app.use('/api/wallet',    walletRoutes);
app.use('/api/dashboard', dashboardRoutes);

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// ── Global error handler ──────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // Mongoose CastError → 400 instead of 500
  if (err.name === 'CastError') {
    return res.status(400).json({ message: `Invalid ID: ${err.value}` });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(400).json({ message: `${field} already exists` });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }

  // JWT error
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ message: 'Invalid token' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ message: 'Token expired' });
  }

  const statusCode = err.statusCode || res.statusCode === 200 ? (err.statusCode || 500) : res.statusCode;

  console.error(`[ERROR] ${statusCode} ${req.method} ${req.originalUrl} — ${err.message}`);

  res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
    // Only expose stack in development
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Yano Charge backend running on port ${PORT} (${process.env.NODE_ENV})`);
});

module.exports = app;
