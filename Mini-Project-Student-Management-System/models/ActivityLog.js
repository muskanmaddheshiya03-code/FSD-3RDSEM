const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true }, // CREATE | UPDATE | DELETE | ATTENDANCE | CALC
    entity: { type: String, required: true }, // Student | Course | Attendance | SGPA
    message: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

module.exports = mongoose.model('ActivityLog', activityLogSchema, 'sms_activity_logs');
