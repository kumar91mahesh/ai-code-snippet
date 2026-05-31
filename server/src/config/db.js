import mongoose from 'mongoose';

/**
 * Connect to MongoDB Atlas using Mongoose.
 * Logs (but does not exit) on failure so the HTTP server—and the health
 * check—stay reachable even before a valid MONGO_URI is configured.
 */
const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.warn('⚠️  MONGO_URI not set — skipping DB connection (server still runs).');
    return;
  }
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
  }
};

export default connectDB;
