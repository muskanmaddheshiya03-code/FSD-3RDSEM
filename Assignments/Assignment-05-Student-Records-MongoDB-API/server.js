require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    message: 'Student Records REST API with MongoDB',
    endpoints: [
      'POST /students',
      'GET /students',
      'GET /students?minAge=20',
      'GET /students/:id',
      'PUT /students/:id',
      'DELETE /students/:id',
    ],
  });
});

app.use('/students', studentRoutes);

// 404 fallback
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Assignment 5 Student Records API running at http://localhost:${PORT}`);
  });
});
