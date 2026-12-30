const mongoose = require('mongoose');

const holidaySchema = new mongoose.Schema(
  {
    date: { type: String, required: true, unique: true }, // YYYY-MM-DD
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ['Public', 'Academic', 'Exam Break'], default: 'Public' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('HolidayCalendar', holidaySchema, 'sms_holidays');
