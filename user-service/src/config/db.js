const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('User service MongoDB connected');
  } catch (error) {
    console.error('User service MongoDB connection error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
