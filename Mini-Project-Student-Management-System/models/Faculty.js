const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    department: { type: String, required: true, trim: true },
    designation: { type: String, default: 'Assistant Professor', trim: true },
    maxWeeklyHours: { type: Number, default: 18, min: 1, max: 40 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Faculty', facultySchema, 'sms_faculty');
