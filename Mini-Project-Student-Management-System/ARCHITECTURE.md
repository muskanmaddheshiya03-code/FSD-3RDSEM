# CampusTrack Architecture Overview

## Layered Structure
```
Mini-Project-Student-Management-System/
├── config/          # MongoDB connection helper (db.js)
├── middleware/      # auth, security headers, rateLimiter, logger, validate, errorHandler
├── models/          # 13 Mongoose schemas (Student, Course, Attendance, User, Mark, ...)
├── public/          # Responsive tabbed SPA dashboard (HTML5, CSS3, Vanilla JS)
├── scripts/         # Database seeding utilities (seed.js)
├── tests/           # Node.js built-in node:test suites
├── utils/           # Pure business-logic helpers (analytics, auth, marks, fees, timetable, reports)
├── server.js        # Express application entry point & REST endpoints
├── Dockerfile       # Container image specification
└── docker-compose.yml
```

## Request Lifecycle
1. `express.json()` parses JSON payloads.
2. `securityHeaders` adds `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`.
3. `createRateLimiter` enforces sliding-window limits on `/api/*`.
4. `requestLogger` records method, route, status code, and latency.
5. `attachUserIfPresent` verifies Bearer tokens and attaches `req.user`.
6. Route handler validates input, operates via Mongoose (or in-memory fallback), records audit logs, and returns JSON.
7. `notFoundHandler` & `errorHandler` format unknown routes and errors consistently.

## Dual Storage Strategy
- **MongoDB mode:** Used automatically when `MONGO_URI` is reachable at startup.
- **In-memory fallback:** Activates seamlessly if MongoDB is unavailable so local demos run immediately without setup.
