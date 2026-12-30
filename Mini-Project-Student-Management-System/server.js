require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const Student = require('./models/Student');
const Course = require('./models/Course');
const Attendance = require('./models/Attendance');
const ActivityLog = require('./models/ActivityLog');

const requestLogger = require('./middleware/logger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const {
  validateStudentPayload,
  validateCoursePayload,
  validateAttendanceRecord,
} = require('./middleware/validate');
const {
  getGradeLabel,
  computeGradeDistribution,
  computeCourseBreakdown,
  computeAttendanceSummary,
  calculateSGPA,
} = require('./utils/analytics');

const app = express();
const PORT = process.env.PORT || 5050;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/studentDB';

app.use(express.json());
app.use(requestLogger);
app.use(express.static(path.join(__dirname, 'public')));

let useMongo = false;

// ======================================================
// In-Memory Fallback Stores (used when MongoDB is offline)
// ======================================================
let memoryStudents = [
  { _id: '1', name: 'Muskan Maddheshiya', rollNo: 'CS24001', email: 'muskan@college.edu', course: 'B.Tech CSE', semester: 3, age: 20, cgpa: 8.9 },
  { _id: '2', name: 'Aarav Sharma', rollNo: 'CS24002', email: 'aarav@college.edu', course: 'B.Tech CSE', semester: 3, age: 21, cgpa: 8.4 },
  { _id: '3', name: 'Priya Verma', rollNo: 'IT24011', email: 'priya@college.edu', course: 'B.Tech IT', semester: 3, age: 19, cgpa: 9.1 },
  { _id: '4', name: 'Rohan Patel', rollNo: 'AI24007', email: 'rohan@college.edu', course: 'B.Tech AI', semester: 5, age: 22, cgpa: 8.2 },
  { _id: '5', name: 'Ananya Singh', rollNo: 'CS24018', email: 'ananya@college.edu', course: 'B.Tech CSE', semester: 3, age: 20, cgpa: 7.6 },
  { _id: '6', name: 'Kabir Gupta', rollNo: 'EC24004', email: 'kabir@college.edu', course: 'B.Tech ECE', semester: 3, age: 21, cgpa: 6.8 },
];
let memStudentSeq = 7;

let memoryCourses = [
  { _id: 'c1', code: '25VA351', name: 'FSD Workshop-I', department: 'CSE', credits: 1, semester: 3, faculty: 'Prof. Mehta' },
  { _id: 'c2', code: '25CS301', name: 'Data Structures & Algorithms', department: 'CSE', credits: 4, semester: 3, faculty: 'Dr. Nair' },
  { _id: 'c3', code: '25CS302', name: 'Database Management Systems', department: 'CSE', credits: 4, semester: 3, faculty: 'Prof. Rao' },
  { _id: 'c4', code: '25CS303', name: 'Operating Systems', department: 'IT', credits: 3, semester: 3, faculty: 'Dr. Kulkarni' },
  { _id: 'c5', code: '25AI301', name: 'Foundations of Machine Learning', department: 'AI', credits: 4, semester: 5, faculty: 'Dr. Sen' },
];
let memCourseSeq = 6;

const todayISO = new Date().toISOString().slice(0, 10);
let memoryAttendance = [
  { _id: 'a1', studentId: '1', date: todayISO, status: 'Present', remarks: '' },
  { _id: 'a2', studentId: '2', date: todayISO, status: 'Present', remarks: '' },
  { _id: 'a3', studentId: '3', date: todayISO, status: 'Present', remarks: '' },
  { _id: 'a4', studentId: '4', date: todayISO, status: 'Late', remarks: 'Bus delay' },
  { _id: 'a5', studentId: '5', date: todayISO, status: 'Absent', remarks: 'Medical leave' },
  { _id: 'a6', studentId: '6', date: todayISO, status: 'Absent', remarks: '' },
];
let memAttendanceSeq = 7;

let memoryLogs = [
  { _id: 'l1', action: 'SYSTEM', entity: 'Server', message: 'CampusTrack initialized with sample students, courses, and attendance.', timestamp: new Date().toISOString() },
];
let memLogSeq = 2;

async function recordActivity(action, entity, message) {
  try {
    if (useMongo) {
      await ActivityLog.create({ action, entity, message });
    } else {
      memoryLogs.unshift({
        _id: `l${memLogSeq++}`,
        action,
        entity,
        message,
        timestamp: new Date().toISOString(),
      });
      if (memoryLogs.length > 100) memoryLogs.pop();
    }
  } catch (err) {
    console.warn('Activity log skipped:', err.message);
  }
}

async function fetchAllStudents() {
  return useMongo ? Student.find().sort({ createdAt: -1 }).lean() : [...memoryStudents].reverse();
}

async function fetchAllCourses() {
  return useMongo ? Course.find().sort({ code: 1 }).lean() : [...memoryCourses];
}

async function fetchAllAttendance(filter = {}) {
  if (useMongo) {
    return Attendance.find(filter).sort({ date: -1 }).lean();
  }
  return memoryAttendance
    .filter((rec) => {
      if (filter.date && rec.date !== filter.date) return false;
      if (filter.studentId && String(rec.studentId) !== String(filter.studentId)) return false;
      return true;
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

// ======================================================
// Health & Overview Stats
// ======================================================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    storage: useMongo ? 'mongodb' : 'in-memory',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/stats', async (req, res, next) => {
  try {
    const [students, courses, attendance] = await Promise.all([
      fetchAllStudents(),
      fetchAllCourses(),
      fetchAllAttendance(),
    ]);
    const totalStudents = students.length;
    const activePrograms = new Set(students.map((s) => s.course)).size;
    const avgCgpa = totalStudents
      ? (students.reduce((sum, s) => sum + Number(s.cgpa || 0), 0) / totalStudents).toFixed(2)
      : '0.00';
    const avgAge = totalStudents
      ? (students.reduce((sum, s) => sum + Number(s.age || 0), 0) / totalStudents).toFixed(1)
      : '0.0';
    const attendanceSummaries = computeAttendanceSummary(students, attendance);
    const atRiskCount = attendanceSummaries.filter((a) => a.atRisk).length;

    res.json({
      success: true,
      data: {
        totalStudents,
        courses: activePrograms,
        catalogCourses: courses.length,
        avgCgpa,
        avgAge,
        atRiskCount,
        storage: useMongo ? 'MongoDB' : 'In-Memory',
      },
    });
  } catch (err) {
    next(err);
  }
});

// ======================================================
// Students CRUD
// ======================================================
app.get('/api/students', async (req, res, next) => {
  try {
    const { search = '', course = 'ALL', sortBy = 'newest' } = req.query;
    const q = String(search).trim().toLowerCase();

    let list = await fetchAllStudents();
    if (course !== 'ALL') list = list.filter((s) => s.course === course);
    if (q) {
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.rollNo.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.course.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'cgpa_desc') list.sort((a, b) => Number(b.cgpa) - Number(a.cgpa));
    else if (sortBy === 'cgpa_asc') list.sort((a, b) => Number(a.cgpa) - Number(b.cgpa));
    else if (sortBy === 'name_asc') list.sort((a, b) => a.name.localeCompare(b.name));

    res.json({ success: true, count: list.length, data: list });
  } catch (err) {
    next(err);
  }
});

app.post('/api/students', async (req, res, next) => {
  try {
    const errors = validateStudentPayload(req.body, false);
    if (errors.length) {
      return res.status(400).json({ success: false, message: errors.join(' ') });
    }

    const { name, rollNo, email, course, semester = 3, age = 20, cgpa = 8.0 } = req.body;
    const clean = {
      name: String(name).trim(),
      rollNo: String(rollNo).trim().toUpperCase(),
      email: String(email).trim().toLowerCase(),
      course: String(course).trim(),
      semester: Number(semester),
      age: Number(age),
      cgpa: Number(cgpa),
    };

    if (useMongo) {
      const created = await Student.create(clean);
      await recordActivity('CREATE', 'Student', `Enrolled ${created.name} (${created.rollNo})`);
      return res.status(201).json({ success: true, data: created });
    }

    if (memoryStudents.some((s) => s.email === clean.email)) {
      return res.status(400).json({ success: false, message: 'Email already exists.' });
    }
    if (memoryStudents.some((s) => s.rollNo === clean.rollNo)) {
      return res.status(400).json({ success: false, message: 'Roll No already exists.' });
    }

    const created = { _id: String(memStudentSeq++), ...clean };
    memoryStudents.push(created);
    await recordActivity('CREATE', 'Student', `Enrolled ${created.name} (${created.rollNo})`);
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

// Bulk import students (CSV upload parsed on frontend)
app.post('/api/students/bulk', async (req, res, next) => {
  try {
    const incoming = Array.isArray(req.body.students) ? req.body.students : [];
    if (!incoming.length) {
      return res.status(400).json({ success: false, message: 'Provide a non-empty students array.' });
    }

    const inserted = [];
    const skipped = [];

    for (const raw of incoming) {
      const errors = validateStudentPayload(raw, false);
      if (errors.length) {
        skipped.push({ rollNo: raw.rollNo || 'N/A', reason: errors.join(' ') });
        continue;
      }

      const clean = {
        name: String(raw.name).trim(),
        rollNo: String(raw.rollNo).trim().toUpperCase(),
        email: String(raw.email).trim().toLowerCase(),
        course: String(raw.course).trim(),
        semester: Number(raw.semester || 3),
        age: Number(raw.age || 20),
        cgpa: Number(raw.cgpa ?? 8.0),
      };

      if (useMongo) {
        try {
          const doc = await Student.create(clean);
          inserted.push(doc);
        } catch (err) {
          skipped.push({ rollNo: clean.rollNo, reason: err.code === 11000 ? 'Duplicate rollNo/email' : err.message });
        }
      } else {
        const dup = memoryStudents.some((s) => s.email === clean.email || s.rollNo === clean.rollNo);
        if (dup) {
          skipped.push({ rollNo: clean.rollNo, reason: 'Duplicate rollNo/email' });
          continue;
        }
        const doc = { _id: String(memStudentSeq++), ...clean };
        memoryStudents.push(doc);
        inserted.push(doc);
      }
    }

    await recordActivity('IMPORT', 'Student', `Bulk imported ${inserted.length} student(s), skipped ${skipped.length}.`);
    res.status(201).json({
      success: true,
      insertedCount: inserted.length,
      skippedCount: skipped.length,
      inserted,
      skipped,
    });
  } catch (err) {
    next(err);
  }
});

// Full Student Profile (details + grade label + attendance summary)
app.get('/api/students/:id/profile', async (req, res, next) => {
  try {
    const id = req.params.id;
    let student;
    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: 'Invalid student ID.' });
      }
      student = await Student.findById(id).lean();
    } else {
      student = memoryStudents.find((s) => s._id === id);
    }

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    const records = await fetchAllAttendance({ studentId: String(student._id) });
    const [attendanceSummary] = computeAttendanceSummary([student], records);

    res.json({
      success: true,
      data: {
        student,
        gradeLabel: getGradeLabel(student.cgpa),
        attendance: attendanceSummary,
        recentAttendance: records.slice(0, 10),
      },
    });
  } catch (err) {
    next(err);
  }
});

app.put('/api/students/:id', async (req, res, next) => {
  try {
    const errors = validateStudentPayload(req.body, true);
    if (errors.length) {
      return res.status(400).json({ success: false, message: errors.join(' ') });
    }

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
      await recordActivity('UPDATE', 'Student', `Updated ${updated.name} (${updated.rollNo})`);
      return res.json({ success: true, data: updated });
    }

    const idx = memoryStudents.findIndex((s) => s._id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Student not found.' });

    memoryStudents[idx] = { ...memoryStudents[idx], ...req.body, _id: req.params.id };
    await recordActivity('UPDATE', 'Student', `Updated ${memoryStudents[idx].name} (${memoryStudents[idx].rollNo})`);
    return res.json({ success: true, data: memoryStudents[idx] });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/students/:id', async (req, res, next) => {
  try {
    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ success: false, message: 'Invalid student ID.' });
      }
      const deleted = await Student.findByIdAndDelete(req.params.id);
      if (!deleted) return res.status(404).json({ success: false, message: 'Student not found.' });
      await recordActivity('DELETE', 'Student', `Removed ${deleted.name} (${deleted.rollNo})`);
      return res.json({ success: true, message: 'Student deleted.' });
    }

    const idx = memoryStudents.findIndex((s) => s._id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Student not found.' });
    const [removed] = memoryStudents.splice(idx, 1);
    memoryAttendance = memoryAttendance.filter((a) => String(a.studentId) !== req.params.id);
    await recordActivity('DELETE', 'Student', `Removed ${removed.name} (${removed.rollNo})`);
    return res.json({ success: true, message: 'Student deleted.' });
  } catch (err) {
    next(err);
  }
});

// ======================================================
// Courses CRUD
// ======================================================
app.get('/api/courses', async (req, res, next) => {
  try {
    const courses = await fetchAllCourses();
    res.json({ success: true, count: courses.length, data: courses });
  } catch (err) {
    next(err);
  }
});

app.post('/api/courses', async (req, res, next) => {
  try {
    const errors = validateCoursePayload(req.body, false);
    if (errors.length) {
      return res.status(400).json({ success: false, message: errors.join(' ') });
    }

    const clean = {
      code: String(req.body.code).trim().toUpperCase(),
      name: String(req.body.name).trim(),
      department: String(req.body.department || 'CSE').trim(),
      credits: Number(req.body.credits ?? 3),
      semester: Number(req.body.semester ?? 3),
      faculty: String(req.body.faculty || 'TBA').trim(),
    };

    if (useMongo) {
      const created = await Course.create(clean);
      await recordActivity('CREATE', 'Course', `Added course ${created.code} — ${created.name}`);
      return res.status(201).json({ success: true, data: created });
    }

    if (memoryCourses.some((c) => c.code === clean.code)) {
      return res.status(400).json({ success: false, message: 'Course code already exists.' });
    }
    const created = { _id: `c${memCourseSeq++}`, ...clean };
    memoryCourses.push(created);
    await recordActivity('CREATE', 'Course', `Added course ${created.code} — ${created.name}`);
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

app.put('/api/courses/:id', async (req, res, next) => {
  try {
    const errors = validateCoursePayload(req.body, true);
    if (errors.length) {
      return res.status(400).json({ success: false, message: errors.join(' ') });
    }

    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ success: false, message: 'Invalid course ID.' });
      }
      const updated = await Course.findByIdAndUpdate(
        req.params.id,
        { $set: req.body },
        { new: true, runValidators: true }
      );
      if (!updated) return res.status(404).json({ success: false, message: 'Course not found.' });
      await recordActivity('UPDATE', 'Course', `Updated course ${updated.code}`);
      return res.json({ success: true, data: updated });
    }

    const idx = memoryCourses.findIndex((c) => c._id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Course not found.' });
    memoryCourses[idx] = { ...memoryCourses[idx], ...req.body, _id: req.params.id };
    await recordActivity('UPDATE', 'Course', `Updated course ${memoryCourses[idx].code}`);
    return res.json({ success: true, data: memoryCourses[idx] });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/courses/:id', async (req, res, next) => {
  try {
    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ success: false, message: 'Invalid course ID.' });
      }
      const deleted = await Course.findByIdAndDelete(req.params.id);
      if (!deleted) return res.status(404).json({ success: false, message: 'Course not found.' });
      await recordActivity('DELETE', 'Course', `Deleted course ${deleted.code}`);
      return res.json({ success: true, message: 'Course deleted.' });
    }

    const idx = memoryCourses.findIndex((c) => c._id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Course not found.' });
    const [removed] = memoryCourses.splice(idx, 1);
    await recordActivity('DELETE', 'Course', `Deleted course ${removed.code}`);
    return res.json({ success: true, message: 'Course deleted.' });
  } catch (err) {
    next(err);
  }
});

// ======================================================
// Attendance Tracking
// ======================================================
app.get('/api/attendance', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.date) filter.date = req.query.date;
    if (req.query.studentId) filter.studentId = req.query.studentId;
    const records = await fetchAllAttendance(filter);
    res.json({ success: true, count: records.length, data: records });
  } catch (err) {
    next(err);
  }
});

app.get('/api/attendance/summary', async (req, res, next) => {
  try {
    const [students, records] = await Promise.all([fetchAllStudents(), fetchAllAttendance()]);
    const summary = computeAttendanceSummary(students, records);
    res.json({ success: true, data: summary });
  } catch (err) {
    next(err);
  }
});

// Mark single or bulk attendance records
app.post('/api/attendance', async (req, res, next) => {
  try {
    const items = Array.isArray(req.body.records) ? req.body.records : [req.body];
    const dateDefault = new Date().toISOString().slice(0, 10);

    for (const item of items) {
      const errs = validateAttendanceRecord(item);
      if (errs.length) {
        return res.status(400).json({ success: false, message: errs.join(' ') });
      }
    }

    const saved = [];
    for (const item of items) {
      const record = {
        studentId: String(item.studentId),
        date: item.date || dateDefault,
        status: item.status,
        remarks: String(item.remarks || '').trim(),
      };

      if (useMongo) {
        const upserted = await Attendance.findOneAndUpdate(
          { studentId: record.studentId, date: record.date },
          { $set: record },
          { new: true, upsert: true, runValidators: true }
        );
        saved.push(upserted);
      } else {
        const existingIdx = memoryAttendance.findIndex(
          (a) => a.studentId === record.studentId && a.date === record.date
        );
        if (existingIdx >= 0) {
          memoryAttendance[existingIdx] = { ...memoryAttendance[existingIdx], ...record };
          saved.push(memoryAttendance[existingIdx]);
        } else {
          const created = { _id: `a${memAttendanceSeq++}`, ...record };
          memoryAttendance.push(created);
          saved.push(created);
        }
      }
    }

    await recordActivity('ATTENDANCE', 'Attendance', `Marked ${saved.length} attendance record(s).`);
    res.status(201).json({ success: true, count: saved.length, data: saved });
  } catch (err) {
    next(err);
  }
});

// ======================================================
// Analytics, SGPA Calculator & Activity Log
// ======================================================
app.get('/api/analytics', async (req, res, next) => {
  try {
    const [students, courses, attendance] = await Promise.all([
      fetchAllStudents(),
      fetchAllCourses(),
      fetchAllAttendance(),
    ]);

    const gradeDistribution = computeGradeDistribution(students);
    const courseBreakdown = computeCourseBreakdown(students);
    const attendanceSummary = computeAttendanceSummary(students, attendance);
    const topPerformers = [...students]
      .sort((a, b) => Number(b.cgpa) - Number(a.cgpa))
      .slice(0, 5);

    const avgAttendance = attendanceSummary.length
      ? Number(
          (
            attendanceSummary.reduce((sum, a) => sum + Number(a.percentage), 0) /
            attendanceSummary.length
          ).toFixed(1)
        )
      : 100;

    res.json({
      success: true,
      data: {
        totalStudents: students.length,
        totalCourses: courses.length,
        avgAttendance,
        atRiskCount: attendanceSummary.filter((a) => a.atRisk).length,
        gradeDistribution,
        courseBreakdown,
        topPerformers,
      },
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/sgpa/calculate', async (req, res) => {
  const result = calculateSGPA(req.body.subjects);
  await recordActivity('CALC', 'SGPA', `Calculated SGPA: ${result.sgpa} (${result.totalCredits} credits)`);
  res.json({ success: true, data: result });
});

app.get('/api/activity', async (req, res, next) => {
  try {
    const logs = useMongo
      ? await ActivityLog.find().sort({ timestamp: -1 }).limit(50).lean()
      : memoryLogs.slice(0, 50);
    res.json({ success: true, count: logs.length, data: logs });
  } catch (err) {
    next(err);
  }
});

// JSON Backup Export (all collections)
app.get('/api/backup', async (req, res, next) => {
  try {
    const [students, courses, attendance, logs] = await Promise.all([
      fetchAllStudents(),
      fetchAllCourses(),
      fetchAllAttendance(),
      useMongo ? ActivityLog.find().sort({ timestamp: -1 }).limit(100).lean() : memoryLogs.slice(0, 100),
    ]);
    await recordActivity('BACKUP', 'System', 'Exported full JSON backup snapshot.');
    res.json({
      exportedAt: new Date().toISOString(),
      storage: useMongo ? 'mongodb' : 'in-memory',
      data: { students, courses, attendance, logs },
    });
  } catch (err) {
    next(err);
  }
});

// Self-documenting API overview
app.get('/api/docs', (req, res) => {
  res.json({
    name: 'CampusTrack Student Management System API',
    version: '2.0.0',
    endpoints: [
      { method: 'GET', path: '/api/health', description: 'Server health & storage mode' },
      { method: 'GET', path: '/api/stats', description: 'Dashboard KPI statistics' },
      { method: 'GET', path: '/api/students', description: 'List/search/filter/sort students' },
      { method: 'POST', path: '/api/students', description: 'Enroll a new student' },
      { method: 'POST', path: '/api/students/bulk', description: 'Bulk import students from CSV' },
      { method: 'GET', path: '/api/students/:id/profile', description: 'Full student academic & attendance profile' },
      { method: 'PUT', path: '/api/students/:id', description: 'Update student record' },
      { method: 'DELETE', path: '/api/students/:id', description: 'Delete student record' },
      { method: 'GET/POST/PUT/DELETE', path: '/api/courses', description: 'Manage course catalog' },
      { method: 'GET/POST', path: '/api/attendance', description: 'View or mark daily attendance' },
      { method: 'GET', path: '/api/attendance/summary', description: 'Attendance percentage & shortage alerts' },
      { method: 'GET', path: '/api/analytics', description: 'Grade distribution, program breakdown & top performers' },
      { method: 'POST', path: '/api/sgpa/calculate', description: 'Calculate weighted SGPA & letter grade' },
      { method: 'GET', path: '/api/activity', description: 'Recent system audit log' },
      { method: 'GET', path: '/api/backup', description: 'Export full JSON snapshot' },
    ],
  });
});

// Centralized 404 & Error Handler
app.use(notFoundHandler);
app.use(errorHandler);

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
    console.log(`CampusTrack Student Management System running at http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = app;
