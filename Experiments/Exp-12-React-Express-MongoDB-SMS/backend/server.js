require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Student = require('./models/Student');

const app = express();
const PORT = process.env.PORT || 5012;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/studentDB';

app.use(cors());
app.use(express.json());

let useMongo = false;
let memoryStudents = [
  { _id: '1', name: 'Muskan Maddheshiya', rollNo: 'CS24001', email: 'muskan@college.edu', course: 'B.Tech CSE', semester: 3 },
  { _id: '2', name: 'Aarav Sharma', rollNo: 'CS24002', email: 'aarav@college.edu', course: 'B.Tech IT', semester: 3 },
];
let seq = 3;

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', storage: useMongo ? 'mongodb' : 'in-memory' });
});

app.get('/api/students', async (req, res) => {
  try {
    const data = useMongo ? await Student.find().sort({ createdAt: -1 }) : [...memoryStudents].reverse();
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/students', async (req, res) => {
  try {
    const { name, rollNo, email, course, semester = 3 } = req.body;
    if (!name || !rollNo || !email || !course) {
      return res.status(400).json({ success: false, message: 'All required fields must be provided.' });
    }
    if (useMongo) {
      const created = await Student.create({ name, rollNo, email, course, semester });
      return res.status(201).json({ success: true, data: created });
    }
    const created = { _id: String(seq++), name, rollNo, email, course, semester: Number(semester) };
    memoryStudents.push(created);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

app.put('/api/students/:id', async (req, res) => {
  try {
    if (useMongo) {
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
    memoryStudents[idx] = { ...memoryStudents[idx], ...req.body };
    res.json({ success: true, data: memoryStudents[idx] });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

app.delete('/api/students/:id', async (req, res) => {
  try {
    if (useMongo) {
      const deleted = await Student.findByIdAndDelete(req.params.id);
      if (!deleted) return res.status(404).json({ success: false, message: 'Student not found.' });
      return res.json({ success: true, message: 'Deleted.' });
    }
    const idx = memoryStudents.findIndex((s) => s._id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Student not found.' });
    memoryStudents.splice(idx, 1);
    res.json({ success: true, message: 'Deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

async function boot() {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 2000 });
    useMongo = true;
    console.log('Connected to MongoDB');
  } catch {
    useMongo = false;
    console.log('MongoDB unavailable — using in-memory fallback.');
  }
  app.listen(PORT, () => console.log(`Exp 12 SMS API running at http://localhost:${PORT}`));
}

boot();
