const mongoose = require('mongoose');

const markSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true, index: true },
    courseCode: { type: String, required: true, uppercase: true, trim: true },
    subjectName: { type: String, required: true, trim: true },
    semester: { type: Number, required: true, min: 1, max: 8 },
    credits: { type: Number, default: 3, min: 1, max: 10 },
    marksObtained: { type: Number, required: true, min: 0 },
    maxMarks: { type: Number, default: 100, min: 1 },
    examType: {
      type: String,
      enum: ['Mid-Term', 'End-Term', 'Practical', 'Assignment'],
      default: 'End-Term',
    },
    grade: { type: String, required: true },
    gradePoint: { type: Number, required: true, min: 0, max: 10 },
  },
  { timestamps: true }
);

markSchema.index({ studentId: 1, courseCode: 1, examType: 1 });

module.exports = mongoose.model('Mark', markSchema, 'sms_marks');
