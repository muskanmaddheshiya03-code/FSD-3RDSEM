const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      required: true,
    },
    startTime: { type: String, required: true }, // HH:MM (24h)
    endTime: { type: String, required: true },   // HH:MM (24h)
    courseCode: { type: String, required: true, uppercase: true, trim: true },
    subjectName: { type: String, required: true, trim: true },
    faculty: { type: String, required: true, trim: true },
    room: { type: String, required: true, trim: true },
    department: { type: String, default: 'B.Tech CSE', trim: true },
    semester: { type: Number, default: 3, min: 1, max: 8 },
  },
  { timestamps: true }
);

timetableSchema.index({ day: 1, room: 1, startTime: 1 });
timetableSchema.index({ day: 1, faculty: 1, startTime: 1 });

module.exports = mongoose.model('TimetableEntry', timetableSchema, 'sms_timetable');
