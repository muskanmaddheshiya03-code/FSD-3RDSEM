// Experiment 6: Express.js server serving separate HTML files using fs module

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3002;

function serveHTML(res, fileName, statusCode = 200) {
  const filePath = path.join(__dirname, 'views', fileName);
  fs.readFile(filePath, 'utf-8', (err, data) => {
    if (err) {
      res.status(500).send('<h1>500 - Internal Server Error</h1>');
      return;
    }
    res.status(statusCode).type('html').send(data);
  });
}

app.get('/', (req, res) => serveHTML(res, 'index.html'));
app.get('/about', (req, res) => serveHTML(res, 'about.html'));
app.get('/contact', (req, res) => serveHTML(res, 'contact.html'));

app.use((req, res) => {
  res.status(404).type('html').send('<h1>404 - Page Not Found</h1><a href="/">Go Home</a>');
});

app.listen(PORT, () => {
  console.log(`Experiment 6 Express HTML Server running at http://localhost:${PORT}`);
});
