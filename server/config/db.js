const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('⚠️  No MONGODB_URI found in environment variables. Falling back to local JSON database.');
    process.env.USE_MOCK_DB = 'true';
    return;
  }

  try {
    // Attempt Mongoose connection with a timeout of 3 seconds
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000
    });
    console.log('✅ Connected to MongoDB Database successfully.');
    process.env.USE_MOCK_DB = 'false';
  } catch (error) {
    console.log('❌ Failed to connect to MongoDB. Error:', error.message);
    console.log('⚠️  Falling back to local JSON database storage...');
    process.env.USE_MOCK_DB = 'true';
  }
};

module.exports = connectDB;
