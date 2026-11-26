const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    // In demo mode we continue so the UI can still be demonstrated with seeded fallback data
    console.warn('Continuing in demo mode without MongoDB. Some endpoints will return seeded data.');
  }
};

module.exports = connectDB;
