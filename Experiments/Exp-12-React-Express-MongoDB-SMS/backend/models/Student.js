const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    rollNo: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    course: { type: String, required: true, trim: true },
    semester: { type: Number, default: 3, min: 1, max: 8 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema, 'exp12_students');
