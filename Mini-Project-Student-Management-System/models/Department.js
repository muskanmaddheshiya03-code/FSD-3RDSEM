const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    hodName: { type: String, default: 'TBA', trim: true },
    intakeCapacity: { type: Number, default: 60, min: 1 },
    building: { type: String, default: 'Main Block', trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Department', departmentSchema, 'sms_departments');
