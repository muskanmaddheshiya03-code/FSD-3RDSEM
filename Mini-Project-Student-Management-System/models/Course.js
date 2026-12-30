const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    department: { type: String, default: 'Computer Science', trim: true },
    credits: { type: Number, required: true, min: 1, max: 10 },
    semester: { type: Number, required: true, min: 1, max: 8 },
    faculty: { type: String, default: 'TBA', trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema, 'sms_courses');
