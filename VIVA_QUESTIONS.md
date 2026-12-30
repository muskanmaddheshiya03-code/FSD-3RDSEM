# FSD Workshop-I (25VA351) — Viva Preparation Questions

1. **What is Node.js and why is it single-threaded?**
   Node.js is a JavaScript runtime built on Chrome's V8 engine. It uses an event-driven, non-blocking I/O model with a single main thread and an event loop to handle many concurrent requests efficiently.

2. **Explain the Event Loop order between `process.nextTick`, `Promise.then`, `setTimeout`, and `setImmediate`.**
   - Synchronous code runs first.
   - `process.nextTick()` callbacks run immediately after the current operation (highest microtask priority).
   - `Promise.then()` microtasks run next.
   - `setTimeout(..., 0)` runs in the timers phase.
   - `setImmediate()` runs in the check phase.

3. **What is `EventEmitter`?**
   A built-in class in Node's `events` module that lets objects emit named events (`emit()`) and register listeners (`on()`).

4. **Difference between `res.setHeader()` and `res.writeHead()`?**
   `res.setHeader()` sets one header at a time before sending the response, while `res.writeHead(statusCode, headers)` sets the status code and multiple headers together.

5. **What is Express.js?**
   A minimal and flexible Node.js web framework that simplifies routing, middleware (`express.json()`), and building REST APIs.

6. **What is GraphQL and how does it differ from REST?**
   GraphQL uses a single endpoint (`/graphql`) with strongly typed schemas, queries, and mutations so clients fetch exactly the fields they need, avoiding over-fetching and under-fetching.

7. **What is the difference between `req.params`, `req.query`, and `req.body`?**
   - `req.params`: URL path parameters (e.g., `/students/:id`).
   - `req.query`: Query string parameters (e.g., `/students?minAge=20`).
   - `req.body`: Request payload (parsed with `express.json()`).

8. **What does `$set` do in MongoDB?**
   `$set` updates only the specified fields in a document without overwriting the entire document.

9. **Why do we use Mongoose with MongoDB?**
   Mongoose provides schema definitions, validation (`required`, `unique`, `min`), ObjectId checks, and clean model-based CRUD methods.

10. **Why is `.gitignore` important when pushing to GitHub?**
    It prevents committing heavy/generated folders (`node_modules/`) and sensitive secrets (`.env`).
