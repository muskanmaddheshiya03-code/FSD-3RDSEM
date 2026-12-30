require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const Student = require('./models/Student');
const Course = require('./models/Course');
const Attendance = require('./models/Attendance');
const ActivityLog = require('./models/ActivityLog');
const User = require('./models/User');
const Mark = require('./models/Mark');
const Notification = require('./models/Notification');
const TimetableEntry = require('./models/TimetableEntry');
const FeeRecord = require('./models/FeeRecord');
const LibraryBook = require('./models/LibraryBook');
const LibraryLoan = require('./models/LibraryLoan');

const requestLogger = require('./middleware/logger');
const securityHeaders = require('./middleware/security');
const { createRateLimiter } = require('./middleware/rateLimiter');
const { attachUserIfPresent, requireAuth, requireRole } = require('./middleware/auth');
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
const { hashPassword, verifyPassword, signToken } = require('./utils/auth');
const { computeGradeFromScore, validateMarkPayload, buildResultReport } = require('./utils/marks');
const { paginate } = require('./utils/pagination');
const { validateTimetableEntry, detectScheduleConflicts } = require('./utils/timetable');
const {
  computeTotalFee,
  resolveFeeStatus,
  validateFeePayload,
  computeFeeSummary,
  generateReceiptNumber,
} = require('./utils/fees');
const { buildReportPayload } = require('./utils/reports');

const app = express();
const PORT = process.env.PORT || 5050;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/studentDB';

app.use(express.json());
app.use(securityHeaders);
app.use(createRateLimiter({ windowMs: 60 * 1000, maxRequests: 180 }));
app.use(requestLogger);
app.use(attachUserIfPresent);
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

// In-memory demo auth accounts (only used when MongoDB is unavailable)
let memoryUsers = [
  { _id: 'u1', name: 'Admin User', email: 'admin@campustrack.edu', passwordHash: hashPassword('admin123'), role: 'admin', studentId: null },
  { _id: 'u2', name: 'Muskan Maddheshiya', email: 'muskan@college.edu', passwordHash: hashPassword('student123'), role: 'student', studentId: '1' },
];
let memUserSeq = 3;

let memoryMarks = [
  { _id: 'm1', studentId: '1', courseCode: '25CS301', subjectName: 'Data Structures & Algorithms', semester: 3, credits: 4, marksObtained: 88, maxMarks: 100, examType: 'End-Term', grade: 'A+', gradePoint: 9 },
  { _id: 'm2', studentId: '1', courseCode: '25CS302', subjectName: 'Database Management Systems', semester: 3, credits: 4, marksObtained: 92, maxMarks: 100, examType: 'End-Term', grade: 'O', gradePoint: 10 },
  { _id: 'm3', studentId: '1', courseCode: '25VA351', subjectName: 'FSD Workshop-I', semester: 3, credits: 1, marksObtained: 95, maxMarks: 100, examType: 'Practical', grade: 'O', gradePoint: 10 },
  { _id: 'm4', studentId: '2', courseCode: '25CS301', subjectName: 'Data Structures & Algorithms', semester: 3, credits: 4, marksObtained: 76, maxMarks: 100, examType: 'End-Term', grade: 'A', gradePoint: 8 },
];
let memMarkSeq = 5;

let memoryNotifications = [
  { _id: 'n1', title: 'Attendance Alert', message: '2 students are currently below the 75% attendance threshold.', type: 'warning', read: false, createdAt: new Date().toISOString() },
  { _id: 'n2', title: 'Semester 3 Results', message: 'End-Term marks entry is now open for B.Tech CSE.', type: 'info', read: false, createdAt: new Date().toISOString() },
];
let memNotifSeq = 3;

let memoryTimetable = [
  { _id: 't1', day: 'Monday', startTime: '09:00', endTime: '10:00', courseCode: '25CS301', subjectName: 'Data Structures & Algorithms', faculty: 'Dr. Nair', room: 'CS-101', department: 'B.Tech CSE', semester: 3 },
  { _id: 't2', day: 'Monday', startTime: '10:15', endTime: '11:15', courseCode: '25CS302', subjectName: 'Database Management Systems', faculty: 'Prof. Rao', room: 'CS-102', department: 'B.Tech CSE', semester: 3 },
  { _id: 't3', day: 'Tuesday', startTime: '11:30', endTime: '13:30', courseCode: '25VA351', subjectName: 'FSD Workshop-I Lab', faculty: 'Prof. Mehta', room: 'LAB-2', department: 'B.Tech CSE', semester: 3 },
  { _id: 't4', day: 'Wednesday', startTime: '09:00', endTime: '10:00', courseCode: '25CS303', subjectName: 'Operating Systems', faculty: 'Dr. Kulkarni', room: 'IT-201', department: 'B.Tech IT', semester: 3 },
];
let memTimetableSeq = 5;

let memoryFees = [
  { _id: 'f1', studentId: '1', semester: 3, tuitionFee: 45000, hostelFee: 18000, examFee: 2000, amountPaid: 65000, dueDate: '2026-12-31', status: 'PAID', receipts: [{ receiptNo: 'RCP-2026-0001', amount: 65000, method: 'Bank Transfer', paidAt: new Date().toISOString(), note: 'Full semester payment' }] },
  { _id: 'f2', studentId: '2', semester: 3, tuitionFee: 45000, hostelFee: 0, examFee: 2000, amountPaid: 25000, dueDate: '2027-01-15', status: 'PARTIAL', receipts: [{ receiptNo: 'RCP-2026-0002', amount: 25000, method: 'UPI-Recorded', paidAt: new Date().toISOString(), note: 'First installment' }] },
  { _id: 'f3', studentId: '3', semester: 3, tuitionFee: 45000, hostelFee: 18000, examFee: 2000, amountPaid: 0, dueDate: '2027-01-15', status: 'PENDING', receipts: [] },
];
let memFeeSeq = 4;
let memReceiptSeq = 3;

let memoryLibraryBooks = [
  { _id: 'b1', title: 'Eloquent JavaScript', author: 'Marijn Haverbeke', isbn: '978-1593279509', category: 'Programming', totalCopies: 5, availableCopies: 4 },
  { _id: 'b2', title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', category: 'Software Engineering', totalCopies: 3, availableCopies: 3 },
  { _id: 'b3', title: 'MongoDB: The Definitive Guide', author: 'Shannon Bradshaw', isbn: '978-1491954461', category: 'Database', totalCopies: 4, availableCopies: 4 },
];
let memBookSeq = 4;

let memoryLibraryLoans = [
  { _id: 'ln1', bookId: 'b1', bookTitle: 'Eloquent JavaScript', studentId: '1', studentName: 'Muskan Maddheshiya', issuedAt: '2026-12-18', dueDate: '2026-12-28', returnedAt: null, fineAmount: 0 },
];
let memLoanSeq = 2;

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

    const { data, pagination } = paginate(list, req.query.page, req.query.limit);
    res.json({ success: true, count: data.length, total: list.length, pagination, data });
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

// ======================================================
// Authentication & Role-Based Authorization
// ======================================================
app.post('/api/auth/register', async (req, res, next) => {
  try {
    const { name, email, password, role = 'student', studentId = null } = req.body;
    if (!name || !email || !password || String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Name, valid email, and password (min 6 chars) are required.',
      });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const safeRole = role === 'admin' ? 'admin' : 'student';
    const passwordHash = hashPassword(password);

    let user;
    if (useMongo) {
      user = await User.create({ name: String(name).trim(), email: cleanEmail, passwordHash, role: safeRole, studentId });
    } else {
      if (memoryUsers.some((u) => u.email === cleanEmail)) {
        return res.status(400).json({ success: false, message: 'Email already registered.' });
      }
      user = { _id: `u${memUserSeq++}`, name: String(name).trim(), email: cleanEmail, passwordHash, role: safeRole, studentId };
      memoryUsers.push(user);
    }

    const token = signToken({ id: String(user._id), name: user.name, email: user.email, role: user.role, studentId: user.studentId });
    await recordActivity('AUTH', 'User', `Registered ${user.role} account: ${user.email}`);
    res.status(201).json({
      success: true,
      token,
      user: { id: String(user._id), name: user.name, email: user.email, role: user.role, studentId: user.studentId },
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const user = useMongo
      ? await User.findOne({ email: cleanEmail }).lean()
      : memoryUsers.find((u) => u.email === cleanEmail);

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = signToken({ id: String(user._id), name: user.name, email: user.email, role: user.role, studentId: user.studentId });
    await recordActivity('AUTH', 'User', `Logged in: ${user.email} (${user.role})`);
    res.json({
      success: true,
      token,
      user: { id: String(user._id), name: user.name, email: user.email, role: user.role, studentId: user.studentId },
    });
  } catch (err) {
    next(err);
  }
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ success: true, user: req.user });
});

app.post('/api/auth/logout', (req, res) => {
  res.json({ success: true, message: 'Logged out successfully.' });
});

app.get('/api/admin/audit', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const logs = useMongo
      ? await ActivityLog.find().sort({ timestamp: -1 }).limit(100).lean()
      : memoryLogs.slice(0, 100);
    res.json({ success: true, count: logs.length, data: logs });
  } catch (err) {
    next(err);
  }
});

// ======================================================
// Academic Marks & Semester Result Reports
// ======================================================
app.get('/api/marks', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.studentId) filter.studentId = String(req.query.studentId);
    if (req.query.semester) filter.semester = Number(req.query.semester);

    const marks = useMongo
      ? await Mark.find(filter).sort({ semester: -1, courseCode: 1 }).lean()
      : memoryMarks.filter((m) => {
          if (filter.studentId && String(m.studentId) !== filter.studentId) return false;
          if (filter.semester && Number(m.semester) !== filter.semester) return false;
          return true;
        });

    res.json({ success: true, count: marks.length, data: marks });
  } catch (err) {
    next(err);
  }
});

app.post('/api/marks', async (req, res, next) => {
  try {
    const errors = validateMarkPayload(req.body);
    if (errors.length) {
      return res.status(400).json({ success: false, message: errors.join(' ') });
    }
    const { grade, gradePoint } = computeGradeFromScore(req.body.marksObtained, req.body.maxMarks ?? 100);
    const clean = {
      studentId: String(req.body.studentId),
      courseCode: String(req.body.courseCode).trim().toUpperCase(),
      subjectName: String(req.body.subjectName).trim(),
      semester: Number(req.body.semester || 3),
      credits: Number(req.body.credits || 3),
      marksObtained: Number(req.body.marksObtained),
      maxMarks: Number(req.body.maxMarks ?? 100),
      examType: req.body.examType || 'End-Term',
      grade,
      gradePoint,
    };

    let created;
    if (useMongo) {
      created = await Mark.create(clean);
    } else {
      created = { _id: `m${memMarkSeq++}`, ...clean };
      memoryMarks.push(created);
    }
    await recordActivity('MARKS', 'Mark', `Recorded ${clean.marksObtained}/${clean.maxMarks} (${grade}) in ${clean.courseCode}`);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/marks/:id', async (req, res, next) => {
  try {
    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ success: false, message: 'Invalid mark ID.' });
      }
      const deleted = await Mark.findByIdAndDelete(req.params.id);
      if (!deleted) return res.status(404).json({ success: false, message: 'Mark record not found.' });
      return res.json({ success: true, message: 'Mark record deleted.' });
    }
    const idx = memoryMarks.findIndex((m) => m._id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Mark record not found.' });
    memoryMarks.splice(idx, 1);
    res.json({ success: true, message: 'Mark record deleted.' });
  } catch (err) {
    next(err);
  }
});

app.get('/api/marks/report/:studentId', async (req, res, next) => {
  try {
    const id = req.params.studentId;
    let student;
    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: 'Invalid student ID.' });
      }
      student = await Student.findById(id).lean();
    } else {
      student = memoryStudents.find((s) => String(s._id) === String(id));
    }
    if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

    const records = useMongo
      ? await Mark.find({ studentId: String(student._id) }).sort({ semester: 1, courseCode: 1 }).lean()
      : memoryMarks.filter((m) => String(m.studentId) === String(student._id));

    res.json({ success: true, data: buildResultReport(student, records) });
  } catch (err) {
    next(err);
  }
});

// ======================================================
// Notifications
// ======================================================
app.get('/api/notifications', async (req, res, next) => {
  try {
    const list = useMongo
      ? await Notification.find().sort({ createdAt: -1 }).limit(50).lean()
      : [...memoryNotifications];
    const unreadCount = list.filter((n) => !n.read).length;
    res.json({ success: true, count: list.length, unreadCount, data: list });
  } catch (err) {
    next(err);
  }
});

app.post('/api/notifications', async (req, res, next) => {
  try {
    const { title, message, type = 'info' } = req.body;
    if (!title || !message) {
      return res.status(400).json({ success: false, message: 'Title and message are required.' });
    }
    let created;
    if (useMongo) {
      created = await Notification.create({ title: String(title).trim(), message: String(message).trim(), type });
    } else {
      created = { _id: `n${memNotifSeq++}`, title: String(title).trim(), message: String(message).trim(), type, read: false, createdAt: new Date().toISOString() };
      memoryNotifications.unshift(created);
    }
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

app.patch('/api/notifications/:id/read', async (req, res, next) => {
  try {
    if (useMongo) {
      const updated = await Notification.findByIdAndUpdate(req.params.id, { $set: { read: true } }, { new: true });
      if (!updated) return res.status(404).json({ success: false, message: 'Notification not found.' });
      return res.json({ success: true, data: updated });
    }
    const item = memoryNotifications.find((n) => n._id === req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Notification not found.' });
    item.read = true;
    res.json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
});

// ======================================================
// Module 5: Timetable Management (with conflict detection)
// ======================================================
app.get('/api/timetable', async (req, res, next) => {
  try {
    const entries = useMongo
      ? await TimetableEntry.find().sort({ day: 1, startTime: 1 }).lean()
      : [...memoryTimetable];
    const dayFilter = req.query.day;
    const data = dayFilter && dayFilter !== 'ALL' ? entries.filter((e) => e.day === dayFilter) : entries;
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
});

app.post('/api/timetable', async (req, res, next) => {
  try {
    const errors = validateTimetableEntry(req.body);
    if (errors.length) return res.status(400).json({ success: false, message: errors.join(' ') });

    const existing = useMongo ? await TimetableEntry.find().lean() : memoryTimetable;
    const conflicts = detectScheduleConflicts(req.body, existing);
    if (conflicts.length) {
      return res.status(409).json({
        success: false,
        message: conflicts.map((c) => c.message).join(' '),
        conflicts,
      });
    }

    const clean = {
      day: req.body.day,
      startTime: req.body.startTime,
      endTime: req.body.endTime,
      courseCode: String(req.body.courseCode).trim().toUpperCase(),
      subjectName: String(req.body.subjectName).trim(),
      faculty: String(req.body.faculty).trim(),
      room: String(req.body.room).trim(),
      department: String(req.body.department || 'B.Tech CSE').trim(),
      semester: Number(req.body.semester || 3),
    };

    const created = useMongo
      ? await TimetableEntry.create(clean)
      : (() => {
          const item = { _id: `t${memTimetableSeq++}`, ...clean };
          memoryTimetable.push(item);
          return item;
        })();

    await recordActivity('CREATE', 'Timetable', `Scheduled ${clean.courseCode} on ${clean.day} ${clean.startTime}-${clean.endTime} (${clean.room})`);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/timetable/:id', async (req, res, next) => {
  try {
    if (useMongo) {
      const deleted = await TimetableEntry.findByIdAndDelete(req.params.id);
      if (!deleted) return res.status(404).json({ success: false, message: 'Schedule entry not found.' });
      return res.json({ success: true, message: 'Schedule entry removed.' });
    }
    const idx = memoryTimetable.findIndex((e) => e._id === req.params.id);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Schedule entry not found.' });
    memoryTimetable.splice(idx, 1);
    res.json({ success: true, message: 'Schedule entry removed.' });
  } catch (err) {
    next(err);
  }
});

// ======================================================
// Module 7: Library Management (Catalog, Issue/Return, Fines)
// ======================================================
app.get('/api/library/books', async (req, res, next) => {
  try {
    const q = String(req.query.search || '').trim().toLowerCase();
    let list = useMongo ? await LibraryBook.find().sort({ title: 1 }).lean() : [...memoryLibraryBooks];
    if (q) {
      list = list.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q)
      );
    }
    res.json({ success: true, count: list.length, data: list });
  } catch (err) {
    next(err);
  }
});

app.post('/api/library/books', async (req, res, next) => {
  try {
    const { title, author, isbn, category = 'Computer Science', totalCopies = 1 } = req.body;
    if (!title || !author) {
      return res.status(400).json({ success: false, message: 'title and author are required.' });
    }
    const copies = Math.max(1, Number(totalCopies) || 1);
    const clean = {
      title: String(title).trim(),
      author: String(author).trim(),
      isbn: isbn ? String(isbn).trim() : undefined,
      category: String(category).trim(),
      totalCopies: copies,
      availableCopies: copies,
    };
    const created = useMongo
      ? await LibraryBook.create(clean)
      : (() => {
          const item = { _id: `b${memBookSeq++}`, ...clean };
          memoryLibraryBooks.push(item);
          return item;
        })();
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

app.get('/api/library/loans', async (req, res, next) => {
  try {
    const loans = useMongo
      ? await LibraryLoan.find().sort({ createdAt: -1 }).lean()
      : [...memoryLibraryLoans].reverse();
    res.json({ success: true, count: loans.length, data: loans });
  } catch (err) {
    next(err);
  }
});

app.post('/api/library/issue', async (req, res, next) => {
  try {
    const { bookId, studentId, loanDays = 7 } = req.body;
    if (!bookId || !studentId) {
      return res.status(400).json({ success: false, message: 'bookId and studentId are required.' });
    }
    const book = useMongo
      ? await LibraryBook.findById(bookId)
      : memoryLibraryBooks.find((b) => b._id === String(bookId));
    if (!book) return res.status(404).json({ success: false, message: 'Book not found.' });
    if (book.availableCopies <= 0) {
      return res.status(400).json({ success: false, message: `"${book.title}" has no copies available.` });
    }

    const students = await fetchAllStudents();
    const student = students.find((s) => String(s._id) === String(studentId));
    if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

    const now = new Date();
    const due = new Date(now.getTime() + Number(loanDays) * 86400000);
    book.availableCopies -= 1;
    if (useMongo) await book.save();

    const loanData = {
      bookId: String(book._id),
      bookTitle: book.title,
      studentId: String(student._id),
      studentName: student.name,
      issuedAt: now.toISOString().slice(0, 10),
      dueDate: due.toISOString().slice(0, 10),
      returnedAt: null,
      fineAmount: 0,
    };
    const created = useMongo
      ? await LibraryLoan.create(loanData)
      : (() => {
          const item = { _id: `ln${memLoanSeq++}`, ...loanData };
          memoryLibraryLoans.push(item);
          return item;
        })();

    await recordActivity('LIBRARY', 'Loan', `Issued "${book.title}" to ${student.name}`);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

app.post('/api/library/return/:loanId', async (req, res, next) => {
  try {
    const loan = useMongo
      ? await LibraryLoan.findById(req.params.loanId)
      : memoryLibraryLoans.find((l) => l._id === req.params.loanId);
    if (!loan) return res.status(404).json({ success: false, message: 'Loan record not found.' });
    if (loan.returnedAt) return res.status(400).json({ success: false, message: 'Book already returned.' });

    const returnDate = req.body.returnDate || new Date().toISOString().slice(0, 10);
    const overdueDays = Math.max(
      0,
      Math.floor((new Date(returnDate) - new Date(loan.dueDate)) / 86400000)
    );
    loan.returnedAt = returnDate;
    loan.fineAmount = overdueDays * 10;
    if (useMongo) await loan.save();

    const book = useMongo
      ? await LibraryBook.findById(loan.bookId)
      : memoryLibraryBooks.find((b) => b._id === loan.bookId);
    if (book) {
      book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1);
      if (useMongo) await book.save();
    }

    res.json({ success: true, data: loan });
  } catch (err) {
    next(err);
  }
});

// ======================================================
// Module 8: Fee Management (Offline administrative records only)
// ======================================================
app.get('/api/fees', async (req, res, next) => {
  try {
    const records = useMongo ? await FeeRecord.find().sort({ dueDate: 1 }).lean() : [...memoryFees];
    const summary = computeFeeSummary(records);
    res.json({ success: true, count: records.length, summary, data: records });
  } catch (err) {
    next(err);
  }
});

app.post('/api/fees', async (req, res, next) => {
  try {
    const errors = validateFeePayload(req.body);
    if (errors.length) return res.status(400).json({ success: false, message: errors.join(' ') });

    const total = computeTotalFee(req.body);
    const paid = Number(req.body.amountPaid || 0);
    const clean = {
      studentId: String(req.body.studentId),
      semester: Number(req.body.semester),
      tuitionFee: Number(req.body.tuitionFee || 0),
      hostelFee: Number(req.body.hostelFee || 0),
      examFee: Number(req.body.examFee || 0),
      amountPaid: paid,
      dueDate: req.body.dueDate,
      status: resolveFeeStatus(total, paid),
      receipts: [],
    };
    const created = useMongo
      ? await FeeRecord.create(clean)
      : (() => {
          const item = { _id: `f${memFeeSeq++}`, ...clean };
          memoryFees.push(item);
          return item;
        })();
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
});

app.post('/api/fees/:id/pay', async (req, res, next) => {
  try {
    const amount = Number(req.body.amount);
    if (Number.isNaN(amount) || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Payment amount must be positive.' });
    }
    const fee = useMongo
      ? await FeeRecord.findById(req.params.id)
      : memoryFees.find((f) => f._id === req.params.id);
    if (!fee) return res.status(404).json({ success: false, message: 'Fee record not found.' });

    const total = computeTotalFee(fee);
    fee.amountPaid = Math.min(total, Number(fee.amountPaid || 0) + amount);
    fee.status = resolveFeeStatus(total, fee.amountPaid);

    const receipt = {
      receiptNo: generateReceiptNumber(memReceiptSeq++),
      amount,
      method: req.body.method || 'Bank Transfer',
      paidAt: new Date().toISOString(),
      note: String(req.body.note || '').trim(),
    };
    fee.receipts.push(receipt);
    if (useMongo) await fee.save();

    await recordActivity('FEES', 'FeeRecord', `Recorded INR ${amount} payment (${receipt.receiptNo})`);
    res.json({ success: true, receipt, data: fee });
  } catch (err) {
    next(err);
  }
});

// ======================================================
// Module 9: Consolidated Reports (JSON + CSV)
// ======================================================
app.get('/api/reports/:type', async (req, res, next) => {
  try {
    const type = req.params.type.toLowerCase();
    const [students, attendance, fees, books, marks] = await Promise.all([
      fetchAllStudents(),
      fetchAllAttendance(),
      useMongo ? FeeRecord.find().lean() : memoryFees,
      useMongo ? LibraryBook.find().lean() : memoryLibraryBooks,
      useMongo ? Mark.find().lean() : memoryMarks,
    ]);
    const attendanceSummary = computeAttendanceSummary(students, attendance);
    const report = buildReportPayload(type, { students, attendanceSummary, fees, books, marks });
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Unknown report type. Use: students, attendance, fees, library, or marks.',
      });
    }

    if (req.query.format === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="campustrack-${type}-report.csv"`);
      return res.send(report.csv);
    }
    res.json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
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
