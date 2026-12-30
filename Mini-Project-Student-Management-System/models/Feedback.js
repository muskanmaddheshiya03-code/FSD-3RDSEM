const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    courseCode: { type: String, required: true, uppercase: true, trim: true },
    studentId: { type: String, default: 'anonymous' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '', trim: true },
    semester: { type: Number, default: 3, min: 1, max: 8 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Feedback', feedbackSchema, 'sms_feedback');
