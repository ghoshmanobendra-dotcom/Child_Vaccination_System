// config/db.js
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

const connectDB = async () => {
  try {
    let mongoURI = process.env.MONGO_URI;

    // If no MONGO_URI is provided or localhost is not reachable, use in-memory MongoDB
    if (!mongoURI || mongoURI.includes('localhost') || mongoURI.includes('127.0.0.1')) {
      console.log('🔄 Starting in-memory MongoDB server...');
      mongoServer = await MongoMemoryServer.create();
      mongoURI = mongoServer.getUri();
      console.log('✅ In-memory MongoDB server started');
    }

    await mongoose.connect(mongoURI);
    console.log('✅ MongoDB Connected to:', mongoURI.includes('memory') ? 'In-Memory Server' : mongoURI);
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  }
};

// Cleanup function for graceful shutdown
const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
      console.log('✅ MongoDB server stopped');
    }
  } catch (err) {
    console.error('❌ Error disconnecting from MongoDB:', err.message);
  }
};

module.exports = connectDB;
module.exports.disconnectDB = disconnectDB;
