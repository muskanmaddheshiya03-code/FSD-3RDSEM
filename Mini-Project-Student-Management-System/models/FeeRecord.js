const mongoose = require('mongoose');

const feeRecordSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true, index: true },
    semester: { type: Number, required: true, min: 1, max: 8 },
    tuitionFee: { type: Number, required: true, min: 0 },
    hostelFee: { type: Number, default: 0, min: 0 },
    examFee: { type: Number, default: 0, min: 0 },
    amountPaid: { type: Number, default: 0, min: 0 },
    dueDate: { type: String, required: true }, // YYYY-MM-DD
    status: { type: String, enum: ['PAID', 'PARTIAL', 'PENDING'], default: 'PENDING' },
    receipts: [
      {
        receiptNo: String,
        amount: Number,
        method: { type: String, enum: ['Cash', 'Bank Transfer', 'UPI-Recorded', 'Cheque'], default: 'Bank Transfer' },
        paidAt: { type: Date, default: Date.now },
        note: { type: String, default: '' },
      },
    ],
  },
  { timestamps: true }
);

feeRecordSchema.index({ studentId: 1, semester: 1 }, { unique: true });

module.exports = mongoose.model('FeeRecord', feeRecordSchema, 'sms_fees');
