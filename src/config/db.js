const mongoose = require('mongoose');

const connectDB = async (mongoUri) => {
  try {
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,//MongoDB URI (connection string) পার্স করার নতুন পদ্ধতি ব্যবহার করা।
      useUnifiedTopology: true,//MongoDB-এর new server discovery and monitoring engine ব্যবহার করা।
    });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
