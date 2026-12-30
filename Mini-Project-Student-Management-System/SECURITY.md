# CampusTrack Security Practices

## Implemented Protections
1. **Password Hashing:** Salted `crypto.scryptSync` with constant-time verification via `crypto.timingSafeEqual` (`utils/auth.js`).
2. **Signed Tokens & RBAC:** Expiring HMAC-SHA256 Bearer tokens (`AUTH_SECRET` from environment) with `requireAuth` and `requireRole('admin')` middleware (`middleware/auth.js`).
3. **HTTP Security Headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy` (`middleware/security.js`).
4. **Rate Limiting:** Sliding-window limiter returning `429 Too Many Requests` and `X-RateLimit-*` headers (`middleware/rateLimiter.js`).
5. **Input Validation & Sanitization:** Dedicated payload validators across Students, Courses, Attendance, Marks, Timetable, Exams, Fees, and safe filename sanitization (`utils/sanitize.js`).
6. **Secret Management:** All credentials and secrets live in `.env` (gitignored); only `.env.example` placeholders are committed.
