const mongoose = require('mongoose');

async function connectDatabase(uri, options = {}) {
  const mongoUri = uri || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/studentDB';
  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: options.timeoutMs || 3000,
  });
  return conn;
}

async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = { connectDatabase, disconnectDatabase };
