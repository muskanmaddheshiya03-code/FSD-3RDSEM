// Assignment 2: Library Management System (Express.js Backend + Frontend)
// Includes Books CRUD, Members directory, Borrow/Return transactions, Fines & Stats

const express = require('express');
const path = require('path');
const {
  calculateLateFine,
  computeLibraryStats,
  validateBookInput,
} = require('./lib/libraryUtils');

const app = express();
const PORT = process.env.PORT || 3003;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory stores
let books = [
  { id: 1, title: 'Eloquent JavaScript', author: 'Marijn Haverbeke', isbn: '978-1593279509', year: 2018, genre: 'Programming', status: 'Available' },
  { id: 2, title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', year: 2008, genre: 'Software Engineering', status: 'Available' },
  { id: 3, title: 'Node.js Design Patterns', author: 'Mario Casciaro', isbn: '978-1839214110', year: 2020, genre: 'Backend', status: 'Issued' },
  { id: 4, title: 'MongoDB: The Definitive Guide', author: 'Shannon Bradshaw', isbn: '978-1491954461', year: 2019, genre: 'Database', status: 'Available' },
];
let nextBookId = 5;

let members = [
  { id: 1, name: 'Muskan Maddheshiya', rollNo: 'CS24001', email: 'muskan@college.edu', department: 'CSE' },
  { id: 2, name: 'Aarav Sharma', rollNo: 'CS24002', email: 'aarav@college.edu', department: 'CSE' },
  { id: 3, name: 'Priya Verma', rollNo: 'IT24011', email: 'priya@college.edu', department: 'IT' },
];
let nextMemberId = 4;

let transactions = [
  {
    id: 1,
    bookId: 3,
    bookTitle: 'Node.js Design Patterns',
    memberId: 2,
    memberName: 'Aarav Sharma',
    issuedAt: '2026-12-15',
    dueDate: '2026-12-22',
    returnedAt: null,
    overdueDays: 0,
    fineAmount: 0,
  },
];
let nextTxnId = 2;

// Stats endpoint
app.get('/stats', (req, res) => {
  res.json({ success: true, data: computeLibraryStats(books, members, transactions) });
});

// ==================== Books CRUD ====================
app.get('/books', (req, res) => {
  const { search = '', status = 'ALL', genre = 'ALL' } = req.query;
  const q = String(search).trim().toLowerCase();
  let result = [...books];
  if (status !== 'ALL') result = result.filter((b) => b.status === status);
  if (genre !== 'ALL') result = result.filter((b) => b.genre.toLowerCase() === String(genre).toLowerCase());
  if (q) {
    result = result.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q)
    );
  }
  res.status(200).json({ success: true, count: result.length, data: result });
});

app.post('/books', (req, res) => {
  const errors = validateBookInput(req.body, false);
  if (errors.length) {
    return res.status(400).json({ success: false, message: errors.join(' ') });
  }
  const { title, author, isbn, year, genre, status } = req.body;
  const newBook = {
    id: nextBookId++,
    title: String(title).trim(),
    author: String(author).trim(),
    isbn: isbn ? String(isbn).trim() : 'N/A',
    year: year ? Number(year) : new Date().getFullYear(),
    genre: genre ? String(genre).trim() : 'General',
    status: status === 'Issued' ? 'Issued' : 'Available',
  };
  books.push(newBook);
  res.status(201).json({ success: true, message: 'Book added successfully.', data: newBook });
});

app.put('/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = books.findIndex((b) => b.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: `Book with ID ${id} not found.` });
  }
  const errors = validateBookInput(req.body, true);
  if (errors.length) {
    return res.status(400).json({ success: false, message: errors.join(' ') });
  }
  const { title, author, isbn, year, genre, status } = req.body;
  books[index] = {
    ...books[index],
    ...(title !== undefined && { title: String(title).trim() }),
    ...(author !== undefined && { author: String(author).trim() }),
    ...(isbn !== undefined && { isbn: String(isbn).trim() }),
    ...(year !== undefined && { year: Number(year) }),
    ...(genre !== undefined && { genre: String(genre).trim() }),
    ...(status !== undefined && { status: status === 'Issued' ? 'Issued' : 'Available' }),
  };
  res.status(200).json({ success: true, message: 'Book updated successfully.', data: books[index] });
});

app.delete('/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = books.findIndex((b) => b.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: `Book with ID ${id} not found.` });
  }
  const [deleted] = books.splice(index, 1);
  res.status(200).json({ success: true, message: 'Book deleted successfully.', data: deleted });
});

// ==================== Members ====================
app.get('/members', (req, res) => {
  res.json({ success: true, count: members.length, data: members });
});

app.post('/members', (req, res) => {
  const { name, rollNo, email, department = 'CSE' } = req.body;
  if (!name || !rollNo || !email) {
    return res.status(400).json({ success: false, message: 'Name, rollNo, and email are required.' });
  }
  const newMember = {
    id: nextMemberId++,
    name: String(name).trim(),
    rollNo: String(rollNo).trim().toUpperCase(),
    email: String(email).trim().toLowerCase(),
    department: String(department).trim(),
  };
  members.push(newMember);
  res.status(201).json({ success: true, data: newMember });
});

// ==================== Borrow / Return Transactions ====================
app.get('/transactions', (req, res) => {
  res.json({ success: true, count: transactions.length, data: [...transactions].reverse() });
});

app.post('/borrow', (req, res) => {
  const bookId = Number(req.body.bookId);
  const memberId = Number(req.body.memberId);
  const loanDays = Number(req.body.loanDays) || 7;

  const book = books.find((b) => b.id === bookId);
  if (!book) return res.status(404).json({ success: false, message: 'Book not found.' });
  if (book.status === 'Issued') {
    return res.status(400).json({ success: false, message: `"${book.title}" is already issued.` });
  }
  const member = members.find((m) => m.id === memberId);
  if (!member) return res.status(404).json({ success: false, message: 'Member not found.' });

  const issuedAt = new Date();
  const due = new Date(issuedAt.getTime() + loanDays * 86400000);
  book.status = 'Issued';

  const txn = {
    id: nextTxnId++,
    bookId: book.id,
    bookTitle: book.title,
    memberId: member.id,
    memberName: member.name,
    issuedAt: issuedAt.toISOString().slice(0, 10),
    dueDate: due.toISOString().slice(0, 10),
    returnedAt: null,
    overdueDays: 0,
    fineAmount: 0,
  };
  transactions.push(txn);
  res.status(201).json({ success: true, message: 'Book issued successfully.', data: txn });
});

app.post('/return/:txnId', (req, res) => {
  const txnId = Number(req.params.txnId);
  const txn = transactions.find((t) => t.id === txnId);
  if (!txn) return res.status(404).json({ success: false, message: 'Transaction not found.' });
  if (txn.returnedAt) {
    return res.status(400).json({ success: false, message: 'Book has already been returned.' });
  }

  const returnDate = req.body.returnDate || new Date().toISOString().slice(0, 10);
  const { overdueDays, fineAmount } = calculateLateFine(txn.dueDate, returnDate);

  txn.returnedAt = returnDate;
  txn.overdueDays = overdueDays;
  txn.fineAmount = fineAmount;

  const book = books.find((b) => b.id === txn.bookId);
  if (book) book.status = 'Available';

  res.json({
    success: true,
    message: fineAmount > 0 ? `Book returned. Late fine: INR ${fineAmount}.` : 'Book returned on time!',
    data: txn,
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Library Management System running at http://localhost:${PORT}`);
  });
}

module.exports = app;
