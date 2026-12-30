# CampusTrack Testing Guide

## Run All Automated Unit Tests
```bash
npm test
```
Or run directly with Node.js (v20+):
```bash
node --test tests/*.test.js
```

## All 28 Test Suites
- `tests/analytics.test.js` — Grade bands, distribution, course breakdown, attendance alerts, SGPA
- `tests/validate.test.js` — Student, course, and attendance payload validation
- `tests/auth.test.js` — Salted `scrypt` password hashing, HMAC tokens, tampering & expiry
- `tests/marks.test.js` — Marks-to-grade mapping, validation, PASS/FAIL result report builder
- `tests/pagination.test.js` — Pagination slicing and bounds clamping
- `tests/timetable.test.js` — Time overlap detection, room & faculty conflict checks
- `tests/fees.test.js` — Fee totals, statuses, summary aggregation, receipt format
- `tests/reports_ratelimit.test.js` — CSV escaping, report builder, sliding-window 429 rate limiter
- `tests/attendance_reports.test.js` — Monthly attendance percentages & correction validation
- `tests/cgpa.test.js` — Cumulative credit-weighted CGPA calculation
- `tests/exams.test.js` — Exam schedule validation
- `tests/export_formatters.test.js` — Timetable & fee CSV formatters
- `tests/library_reminders.test.js` — Overdue & due-soon library reminder detection
- `tests/backup_validator.test.js` — Backup snapshot schema validation
- `tests/departments.test.js` — Department validation & intake utilization
- `tests/faculty.test.js` — Faculty weekly workload calculation
- `tests/calendar.test.js` — Working days calculator excluding Sundays & holidays
- `tests/feedback.test.js` — Course feedback rating aggregator
- `tests/id_card.test.js` — Student ID card formatter
- `tests/transcript.test.js` — Multi-semester academic transcript builder
- `tests/response.test.js` — Standardized JSON response envelopes
- `tests/sanitize.test.js` — Safe filename sanitizer
- `tests/date_range.test.js` — ISO date range query parser
- `tests/password_policy.test.js` — Password strength classifier
- `tests/csv_parser.test.js` — Quoted-field aware CSV line parser
- `tests/query_builder.test.js` — Safe MongoDB query filter builder
- `tests/streaks.test.js` — Consecutive attendance streak calculator
- `tests/grade_conversion.test.js` — CGPA ↔ Percentage converter

## Manual API Testing
Open `requests.http` in VS Code with the **REST Client** extension to execute requests against `http://localhost:5050`.
