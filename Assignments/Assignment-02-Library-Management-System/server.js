// Assignment 2: Library Management System (Express.js Backend + Frontend)

const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3003;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory book catalog
let books = [
  { id: 1, title: 'Eloquent JavaScript', author: 'Marijn Haverbeke', isbn: '978-1593279509', year: 2018, genre: 'Programming', status: 'Available' },
  { id: 2, title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', year: 2008, genre: 'Software Engineering', status: 'Available' },
  { id: 3, title: 'Node.js Design Patterns', author: 'Mario Casciaro', isbn: '978-1839214110', year: 2020, genre: 'Backend', status: 'Issued' },
  { id: 4, title: 'MongoDB: The Definitive Guide', author: 'Shannon Bradshaw', isbn: '978-1491954461', year: 2019, genre: 'Database', status: 'Available' },
];
let nextId = 5;

// GET /books - Display all books
app.get('/books', (req, res) => {
  res.status(200).json({ success: true, count: books.length, data: books });
});

// POST /books - Add a new book
app.post('/books', (req, res) => {
  const { title, author, isbn, year, genre, status } = req.body;
  if (!title || !author) {
    return res.status(400).json({ success: false, message: 'Title and Author are required.' });
  }
  const newBook = {
    id: nextId++,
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

// PUT /books/:id - Update book details
app.put('/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = books.findIndex((b) => b.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: `Book with ID ${id} not found.` });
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

// DELETE /books/:id - Delete a book
app.delete('/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = books.findIndex((b) => b.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: `Book with ID ${id} not found.` });
  }
  const [deleted] = books.splice(index, 1);
  res.status(200).json({ success: true, message: 'Book deleted successfully.', data: deleted });
});

app.listen(PORT, () => {
  console.log(`Library Management System running at http://localhost:${PORT}`);
});
