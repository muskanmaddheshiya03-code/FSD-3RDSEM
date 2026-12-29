// Assignment 3: Static File & Custom Header Server in Node.js (Built-in HTTP Module)

const http = require('http');
const os = require('os');

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  const { method, url } = req;
  const pathname = new URL(url, `http://${req.headers.host || 'localhost'}`).pathname;

  // Common custom headers
  res.setHeader('X-Powered-By', 'Node.js-HTTP-Server');
  res.setHeader('X-Assignment', 'Assignment-3-Custom-Header-Server');

  // GET / -> Plain text greeting with 200 status code
  if (method === 'GET' && pathname === '/') {
    res.writeHead(200, {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=60',
    });
    return res.end('Welcome! This is the Static File & Custom Header Server built with Node.js http.createServer().\n');
  }

  // GET /about -> Simple HTML page with custom headers
  if (method === 'GET' && pathname === '/about') {
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
      'X-Page-Type': 'About-HTML',
    });
    return res.end(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>About | Assignment 3</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 680px; margin: 4rem auto; padding: 2rem; background: #f8fafc; color: #0f172a; }
    .card { background: #fff; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 18px rgba(0,0,0,0.08); }
    a { color: #2563eb; text-decoration: none; font-weight: 600; }
  </style>
</head>
<body>
  <div class="card">
    <h1>About This Server</h1>
    <p>This HTML response is served directly by Node.js built-in <code>http.createServer()</code> with custom HTTP headers and status code <code>200</code>.</p>
    <p><a href="/">Plain Text Home</a> | <a href="/info">Server JSON Info</a></p>
  </div>
</body>
</html>`);
  }

  // GET /info -> Server & request metadata in JSON
  if (method === 'GET' && pathname === '/info') {
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Response-Format': 'JSON-Metadata',
    });
    return res.end(
      JSON.stringify(
        {
          status: 'ok',
          request: {
            method,
            url: pathname,
            userAgent: req.headers['user-agent'] || 'unknown',
          },
          server: {
            nodeVersion: process.version,
            platform: os.platform(),
            hostname: os.hostname(),
            uptimeSeconds: Math.round(process.uptime()),
            timestamp: new Date().toISOString(),
          },
        },
        null,
        2
      )
    );
  }

  // ANY /* -> 404 Not Found
  res.writeHead(404, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  return res.end(
    JSON.stringify(
      {
        error: '404 Not Found',
        message: `The route "${method} ${pathname}" does not exist on this server.`,
      },
      null,
      2
    )
  );
});

server.listen(PORT, () => {
  console.log(`Assignment 3 Server running at http://localhost:${PORT}/ (Port: ${PORT})`);
});
