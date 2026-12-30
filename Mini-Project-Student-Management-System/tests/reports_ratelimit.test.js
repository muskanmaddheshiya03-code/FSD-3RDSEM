const test = require('node:test');
const assert = require('node:assert/strict');
const { toCSV, buildReportPayload } = require('../utils/reports');
const { createRateLimiter } = require('../middleware/rateLimiter');

test('toCSV escapes commas and quotes safely', () => {
  const csv = toCSV(['Name', 'Note'], [['Alice, B.', 'Said "Hi"']]);
  assert.equal(csv, '"Name","Note"\n"Alice, B.","Said ""Hi"""');
});

test('buildReportPayload generates reports for supported types and null for unknown', () => {
  const rep = buildReportPayload('students', {
    students: [{ rollNo: 'CS1', name: 'Muskan', email: 'm@x.com', course: 'CSE', semester: 3, age: 20, cgpa: 9.0 }],
  });
  assert.equal(rep.count, 1);
  assert.ok(rep.csv.includes('"Muskan"'));
  assert.equal(buildReportPayload('unknown', {}), null);
});

test('createRateLimiter blocks requests exceeding maxRequests in window', () => {
  const limiter = createRateLimiter({ windowMs: 10000, maxRequests: 2 });
  const makeRes = () => ({
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) { this.headers[k] = v; },
    status(code) { this.statusCode = code; return this; },
    json(b) { this.body = b; return this; },
  });

  let nextCount = 0;
  const req = { originalUrl: '/api/students', ip: '127.0.0.1' };
  limiter(req, makeRes(), () => nextCount++);
  limiter(req, makeRes(), () => nextCount++);
  const res3 = makeRes();
  limiter(req, res3, () => nextCount++);

  assert.equal(nextCount, 2);
  assert.equal(res3.statusCode, 429);
});
