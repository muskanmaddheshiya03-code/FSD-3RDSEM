# Practice 05: Express Middleware Patterns

Common middleware building blocks used in Express.js:

1. **Request Logger** — logs method, URL, status code, and response time (`res.on('finish')`).
2. **Auth Guard** — checks `Authorization: Bearer <token>` header before granting access.
3. **Validator** — validates `req.body` before reaching route handlers.
4. **Centralized Error Handler** — 4-argument `(err, req, res, next)` middleware for consistent JSON errors.

See live implementations in [`Mini-Project-Student-Management-System/middleware`](../../Mini-Project-Student-Management-System/middleware).
