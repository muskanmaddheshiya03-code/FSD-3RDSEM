// Experiment 5: Handle GET, POST, PUT, DELETE routes in Node.js (Built-in HTTP Module)

const http = require('http');

const PORT = process.env.PORT || 3001;

// Sample in-memory items store
let items = [
  { id: 1, name: 'Notebook' },
  { id: 2, name: 'Pen' },
];
let nextId = 3;

function sendJSON(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload, null, 2));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const method = req.method;
  const pathname = url.pathname;

  try {
    // GET /items - Retrieve all items
    if (method === 'GET' && pathname === '/items') {
      return sendJSON(res, 200, { success: true, count: items.length, data: items });
    }

    // POST /items - Create a new item
    if (method === 'POST' && pathname === '/items') {
      const body = await parseBody(req);
      if (!body.name) {
        return sendJSON(res, 400, { success: false, message: 'Field "name" is required' });
      }
      const newItem = { id: nextId++, name: body.name };
      items.push(newItem);
      return sendJSON(res, 201, { success: true, message: 'Item created', data: newItem });
    }

    // Routes with ID: /items/:id
    const match = pathname.match(/^\/items\/(\d+)$/);
    if (match) {
      const id = Number(match[1]);
      const index = items.findIndex((item) => item.id === id);

      if (index === -1) {
        return sendJSON(res, 404, { success: false, message: `Item with id ${id} not found` });
      }

      // PUT /items/:id - Update an item
      if (method === 'PUT') {
        const body = await parseBody(req);
        if (!body.name) {
          return sendJSON(res, 400, { success: false, message: 'Field "name" is required' });
        }
        items[index] = { ...items[index], name: body.name };
        return sendJSON(res, 200, { success: true, message: 'Item updated', data: items[index] });
      }

      // DELETE /items/:id - Delete an item
      if (method === 'DELETE') {
        const [deleted] = items.splice(index, 1);
        return sendJSON(res, 200, { success: true, message: 'Item deleted', data: deleted });
      }
    }

    // Default root info route
    if (method === 'GET' && pathname === '/') {
      return sendJSON(res, 200, {
        message: 'Node.js HTTP CRUD Routes Demo',
        endpoints: ['GET /items', 'POST /items', 'PUT /items/:id', 'DELETE /items/:id'],
      });
    }

    return sendJSON(res, 404, { success: false, message: `Route ${method} ${pathname} not found` });
  } catch (err) {
    return sendJSON(res, 400, { success: false, message: err.message });
  }
});

server.listen(PORT, () => {
  console.log(`Experiment 5 CRUD Server running at http://localhost:${PORT}`);
});
