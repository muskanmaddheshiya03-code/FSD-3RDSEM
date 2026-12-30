// Standalone MongoDB seed script for CampusTrack (non-destructive: uses upsert)
require('dotenv').config();
const { connectDatabase, disconnectDatabase } = require('../config/db');
const Student = require('../models/Student');
const Course = require('../models/Course');
const LibraryBook = require('../models/LibraryBook');

const SEED_STUDENTS = [
  { name: 'Muskan Maddheshiya', rollNo: 'CS24001', email: 'muskan@college.edu', course: 'B.Tech CSE', semester: 3, age: 20, cgpa: 8.9 },
  { name: 'Aarav Sharma', rollNo: 'CS24002', email: 'aarav@college.edu', course: 'B.Tech CSE', semester: 3, age: 21, cgpa: 8.4 },
  { name: 'Priya Verma', rollNo: 'IT24011', email: 'priya@college.edu', course: 'B.Tech IT', semester: 3, age: 19, cgpa: 9.1 },
];

const SEED_COURSES = [
  { code: '25VA351', name: 'FSD Workshop-I', department: 'CSE', credits: 1, semester: 3, faculty: 'Prof. Mehta' },
  { code: '25CS301', name: 'Data Structures & Algorithms', department: 'CSE', credits: 4, semester: 3, faculty: 'Dr. Nair' },
  { code: '25CS302', name: 'Database Management Systems', department: 'CSE', credits: 4, semester: 3, faculty: 'Prof. Rao' },
];

const SEED_BOOKS = [
  { title: 'Eloquent JavaScript', author: 'Marijn Haverbeke', isbn: '978-1593279509', category: 'Programming', totalCopies: 5, availableCopies: 5 },
  { title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', category: 'Software Engineering', totalCopies: 3, availableCopies: 3 },
];

async function seed() {
  try {
    await connectDatabase();
    for (const s of SEED_STUDENTS) {
      await Student.updateOne({ rollNo: s.rollNo }, { $setOnInsert: s }, { upsert: true });
    }
    for (const c of SEED_COURSES) {
      await Course.updateOne({ code: c.code }, { $setOnInsert: c }, { upsert: true });
    }
    for (const b of SEED_BOOKS) {
      await LibraryBook.updateOne({ isbn: b.isbn }, { $setOnInsert: b }, { upsert: true });
    }
    console.log('Seed completed safely (existing records preserved).');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

seed();
