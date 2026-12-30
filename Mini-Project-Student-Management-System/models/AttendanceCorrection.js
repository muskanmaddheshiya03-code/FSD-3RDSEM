const mongoose = require('mongoose');

const attendanceCorrectionSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true, index: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    previousStatus: { type: String, enum: ['Present', 'Absent', 'Late'], required: true },
    newStatus: { type: String, enum: ['Present', 'Absent', 'Late'], required: true },
    reason: { type: String, required: true, trim: true },
    correctedBy: { type: String, default: 'admin', trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AttendanceCorrection', attendanceCorrectionSchema, 'sms_attendance_corrections');
