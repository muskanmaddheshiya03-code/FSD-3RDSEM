// Experiment 8: MongoDB CRUD on studentDB.students
// 1. Insert 5 student records
// 2. Find all students older than 20
// 3. Update a student's age using $set
// 4. Delete one student

require('dotenv').config();
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/studentDB';

const studentSchema = new mongoose.Schema({
  name: String,
  age: Number,
  course: String,
  email: String,
});

const Student = mongoose.model('Student', studentSchema, 'students');

async function runCRUD() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB: studentDB');

    // Clear previous demo records so script is repeatable
    await Student.deleteMany({});

    // 1. Insert 5 student records
    const inserted = await Student.insertMany([
      { name: 'Muskan', age: 20, course: 'B.Tech CSE', email: 'muskan@example.com' },
      { name: 'Aarav', age: 22, course: 'B.Tech IT', email: 'aarav@example.com' },
      { name: 'Priya', age: 21, course: 'B.Tech CSE', email: 'priya@example.com' },
      { name: 'Rohan', age: 19, course: 'B.Tech ECE', email: 'rohan@example.com' },
      { name: 'Ananya', age: 23, course: 'B.Tech AI', email: 'ananya@example.com' },
    ]);
    console.log(`\n1. Inserted ${inserted.length} students.`);

    // 2. Find all students older than 20
    const olderThan20 = await Student.find({ age: { $gt: 20 } });
    console.log('\n2. Students older than 20:');
    console.table(olderThan20.map((s) => ({ name: s.name, age: s.age, course: s.course })));

    // 3. Update a student's age using $set
    const updateRes = await Student.updateOne({ name: 'Muskan' }, { $set: { age: 21 } });
    console.log('\n3. Updated Muskan age using $set (modifiedCount):', updateRes.modifiedCount);

    // 4. Delete one student
    const deleteRes = await Student.deleteOne({ name: 'Rohan' });
    console.log('4. Deleted Rohan (deletedCount):', deleteRes.deletedCount);

    // Final list
    const remaining = await Student.find();
    console.log('\nFinal students in collection:');
    console.table(remaining.map((s) => ({ name: s.name, age: s.age, course: s.course })));
  } catch (err) {
    console.error('MongoDB CRUD error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runCRUD();
