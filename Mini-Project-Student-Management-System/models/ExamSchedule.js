const mongoose = require('mongoose');

const examScheduleSchema = new mongoose.Schema(
  {
    courseCode: { type: String, required: true, uppercase: true, trim: true },
    subjectName: { type: String, required: true, trim: true },
    examDate: { type: String, required: true }, // YYYY-MM-DD
    startTime: { type: String, required: true }, // HH:MM
    endTime: { type: String, required: true },   // HH:MM
    room: { type: String, required: true, trim: true },
    examType: { type: String, enum: ['Mid-Term', 'End-Term', 'Practical'], default: 'End-Term' },
    semester: { type: Number, default: 3, min: 1, max: 8 },
  },
  { timestamps: true }
);

examScheduleSchema.index({ examDate: 1, room: 1 });

module.exports = mongoose.model('ExamSchedule', examScheduleSchema, 'sms_exam_schedules');
