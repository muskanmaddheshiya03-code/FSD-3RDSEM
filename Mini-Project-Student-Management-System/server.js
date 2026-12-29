require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const Student = require('./models/Student');

const app = express();
const PORT = process.env.PORT || 5050;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/studentDB';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let useMongo = false;

// Fallback in-memory data store so the mini project runs even if MongoDB is offline
let memoryStudents = [
  { _id: '1', name: 'Muskan Maddheshiya', rollNo: 'CS24001', email: 'muskan@college.edu', course: 'B.Tech CSE', semester: 3, age: 20, cgpa: 8.9 },
  { _id: '2', name: 'Aarav Sharma', rollNo: 'CS24002', email: 'aarav@college.edu', course: 'B.Tech CSE', semester: 3, age: 21, cgpa: 8.4 },
  { _id: '3', name: 'Priya Verma', rollNo: 'IT24011', email: 'priya@college.edu', course: 'B.Tech IT', semester: 3, age: 19, cgpa: 9.1 },
  { _id: '4', name: 'Rohan Patel', rollNo: 'AI24007', email: 'rohan@college.edu', course: 'B.Tech AI', semester: 5, age: 22, cgpa: 8.2 },
];
let memSeq = 5;

// Health endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    storage: useMongo ? 'mongodb' : 'in-memory',
    timestamp: new Date().toISOString(),
  });
});

// Stats endpoint
app.get('/api/stats', async (req, res) => {
  try {
    const list = useMongo ? await Student.find() : memoryStudents;
    const totalStudents = list.length;
    const courses = new Set(list.map((s) => s.course)).size;
    const avgCgpa = totalStudents
      ? (list.reduce((sum, s) => sum + Number(s.cgpa || 0), 0) / totalStudents).toFixed(2)
      : '0.00';
    const avgAge = totalStudents
      ? (list.reduce((sum, s) => sum + Number(s.age || 0), 0) / totalStudents).toFixed(1)
      : '0.0';
    res.json({ success: true, data: { totalStudents, courses, avgCgpa, avgAge, storage: useMongo ? 'MongoDB' : 'In-Memory' } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/students
app.get('/api/students', async (req, res) => {
  try {
    const { search = '', course = 'ALL' } = req.query;
    const q = search.trim().toLowerCase();

    let list = useMongo ? await Student.find().sort({ createdAt: -1 }).lean() : [...memoryStudents].reverse();
    if (course !== 'ALL') {
      list = list.filter((s) => s.course === course);
    }
    if (q) {
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.rollNo.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.course.toLowerCase().includes(q)
      );
    }
    res.json({ success: true, count: list.length, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/students
app.post('/api/students', async (req, res) => {
  try {
    const { name, rollNo, email, course, semester, age, cgpa } = req.body;
    if (!name || !rollNo || !email || !course) {
      return res.status(400).json({ success: false, message: 'Name, Roll No, Email, and Course are required.' });
    }

    if (useMongo) {
      const created = await Student.create({ name, rollNo, email, course, semester, age, cgpa });
      return res.status(201).json({ success: true, data: created });
    }

    if (memoryStudents.some((s) => s.email.toLowerCase() === email.trim().toLowerCase())) {
      return res.status(400).json({ success: false, message: 'Email already exists.' });
    }
    if (memoryStudents.some((s) => s.rollNo.toLowerCase() === rollNo.trim().toLowerCase())) {
      return res.status(400).json({ success: false, message: 'Roll No already exists.' });
    }

    const created = {
      _id: String(memSeq++),
      name: name.trim(),
      rollNo: rollNo.trim(),
      email: email.trim().toLowerCase(),
      course: course.trim(),
      semester: Number(semester) || 3,
      age: Number(age) || 20,
      cgpa: Number(cgpa) || 8.0,
    };
    memoryStudents.push(created);
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Email or Roll No already exists.' });
    }
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/students/:id
app.put('/api/students/:id', async (req, res) => {
  try {
    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ success: false, message: 'Invalid student ID.' });
      }
      const updated = await Student.findByIdAndUpdate(
        req.params.id,
        { $set: req.body },
        { new: true, runValidators: true }
      );
      if (!updated) return res.status(404).json({ success: false, message: 'Student not found.' });
      return res.json({ success: true, data: updated });
    }

    const idx = memoryStudents.findIndex((s) => s._id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Student not found.' });

    memoryStudents[idx] = { ...memoryStudents[idx], ...req.body, _id: req.params.id };
    return res.json({ success: true, data: memoryStudents[idx] });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/students/:id
app.delete('/api/students/:id', async (req, res) => {
  try {
    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ success: false, message: 'Invalid student ID.' });
      }
      const deleted = await Student.findByIdAndDelete(req.params.id);
      if (!deleted) return res.status(404).json({ success: false, message: 'Student not found.' });
      return res.json({ success: true, message: 'Student deleted.' });
    }

    const idx = memoryStudents.findIndex((s) => s._id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Student not found.' });
    memoryStudents.splice(idx, 1);
    return res.json({ success: true, message: 'Student deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 2000 });
    useMongo = true;
    console.log('Connected to MongoDB (persistent mode).');
  } catch {
    useMongo = false;
    console.log('MongoDB not reachable — running in In-Memory fallback mode for instant demo.');
  }

  app.listen(PORT, () => {
    console.log(`Student Management System (Mini Project) running at http://localhost:${PORT}`);
  });
}

startServer();
