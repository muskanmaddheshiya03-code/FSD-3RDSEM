# Experiment 5: HTTP CRUD Routes in Node.js

## Aim
Create routes that handle `GET`, `POST`, `PUT`, and `DELETE` requests in Node.js using the built-in `http` module.

## How to Run
```bash
node server.js
```

## API Endpoints
- `GET /items` — Get all items
- `POST /items` — Add a new item (`{ "name": "Laptop" }`)
- `PUT /items/:id` — Update item by ID (`{ "name": "Tablet" }`)
- `DELETE /items/:id` — Delete item by ID
