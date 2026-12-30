const mongoose = require('mongoose');

const libraryLoanSchema = new mongoose.Schema(
  {
    bookId: { type: String, required: true, index: true },
    bookTitle: { type: String, required: true },
    studentId: { type: String, required: true, index: true },
    studentName: { type: String, required: true },
    issuedAt: { type: String, required: true }, // YYYY-MM-DD
    dueDate: { type: String, required: true },  // YYYY-MM-DD
    returnedAt: { type: String, default: null },
    fineAmount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LibraryLoan', libraryLoanSchema, 'sms_library_loans');
