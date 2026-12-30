# CampusTrack Testing Guide

## Run All Automated Unit Tests
```bash
npm test
```
Or run directly with Node.js (v20+):
```bash
node --test tests/*.test.js
```

## Test Suites Included
| Test File | What It Verifies |
|-----------|------------------|
| `tests/analytics.test.js` | Grade bands, grade distribution, course breakdown, attendance alerts, SGPA |
| `tests/validate.test.js` | Student, course, and attendance payload validation |
| `tests/auth.test.js` | Salted `scrypt` password hashing, HMAC tokens, tampering & expiry |
| `tests/marks.test.js` | Marks-to-grade mapping, validation, PASS/FAIL result report builder |
| `tests/pagination.test.js` | Pagination slicing and bounds clamping |
| `tests/timetable.test.js` | Time overlap detection, room & faculty conflict checks |
| `tests/fees.test.js` | Fee totals, statuses, summary aggregation, receipt format |
| `tests/reports_ratelimit.test.js` | CSV escaping, report builder, sliding-window 429 rate limiter |
| `tests/attendance_reports.test.js` | Monthly attendance percentages & correction validation |
| `tests/cgpa.test.js` | Cumulative credit-weighted CGPA calculation |
| `tests/exams.test.js` | Exam schedule validation |
| `tests/export_formatters.test.js` | Timetable & fee CSV formatters |
| `tests/library_reminders.test.js` | Overdue & due-soon library reminder detection |
| `tests/backup_validator.test.js` | Backup snapshot schema validation |

## Manual API Testing
Open `requests.http` in VS Code with the **REST Client** extension to execute requests against `http://localhost:5050`.
