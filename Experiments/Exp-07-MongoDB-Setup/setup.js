// Experiment 7: Connect to MongoDB and create database "studentDB" with collection "students"

require('dotenv').config();
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/studentDB';

async function setupDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB successfully!');
    console.log('Database:', mongoose.connection.name);

    const db = mongoose.connection.db;
    const collections = await db.listCollections({ name: 'students' }).toArray();

    if (collections.length === 0) {
      await db.createCollection('students');
      console.log('Collection "students" created in "studentDB".');
    } else {
      console.log('Collection "students" already exists in "studentDB".');
    }

    const allCollections = await db.listCollections().toArray();
    console.log(
      'Collections in studentDB:',
      allCollections.map((c) => c.name)
    );
  } catch (err) {
    console.error('MongoDB setup error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

setupDatabase();
