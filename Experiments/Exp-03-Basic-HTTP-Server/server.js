// Experiment 3: Basic HTTP Server using http.createServer()

const http = require('http');

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  // Set response status code and custom headers
  res.writeHead(200, {
    'Content-Type': 'text/plain; charset=utf-8',
    'X-Powered-By': 'Node.js HTTP Module',
    'X-Course': 'FSD-Workshop-I-25VA351',
    'Cache-Control': 'no-cache',
  });

  // Send response body
  res.end('Hello World\n');
});

server.listen(PORT, () => {
  console.log(`Experiment 3 HTTP Server running at http://localhost:${PORT}/`);
});
