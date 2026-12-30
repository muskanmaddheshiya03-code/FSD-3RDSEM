const mongoose = require('mongoose');

const libraryBookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    isbn: { type: String, unique: true, sparse: true, trim: true },
    category: { type: String, default: 'Computer Science', trim: true },
    totalCopies: { type: Number, default: 1, min: 1 },
    availableCopies: { type: Number, default: 1, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LibraryBook', libraryBookSchema, 'sms_library_books');
