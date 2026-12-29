const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    rollNo: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    course: { type: String, required: true, trim: true },
    semester: { type: Number, required: true, min: 1, max: 8 },
    age: { type: Number, required: true, min: 16, max: 60 },
    cgpa: { type: Number, default: 8.0, min: 0, max: 10 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema, 'sms_students');
