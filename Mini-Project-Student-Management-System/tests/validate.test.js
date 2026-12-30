const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validateStudentPayload,
  validateCoursePayload,
  validateAttendanceRecord,
} = require('../middleware/validate');

test('validateStudentPayload accepts valid payload', () => {
  const errors = validateStudentPayload({
    name: 'Muskan',
    rollNo: 'CS24001',
    email: 'muskan@college.edu',
    course: 'B.Tech CSE',
    semester: 3,
    age: 20,
    cgpa: 8.9,
  });
  assert.equal(errors.length, 0);
});

test('validateStudentPayload rejects invalid email and CGPA', () => {
  const errors = validateStudentPayload({
    name: 'A',
    rollNo: 'CS',
    email: 'invalid-email',
    course: 'B.Tech CSE',
    cgpa: 12,
  });
  assert.ok(errors.length >= 3);
});

test('validateCoursePayload validates required fields and credit bounds', () => {
  assert.equal(
    validateCoursePayload({ code: '25VA351', name: 'FSD Workshop-I', credits: 1, semester: 3 }).length,
    0
  );
  assert.ok(
    validateCoursePayload({ code: '', name: 'A', credits: 15, semester: 9 }).length >= 3
  );
});

test('validateAttendanceRecord enforces status and YYYY-MM-DD date', () => {
  assert.equal(
    validateAttendanceRecord({ studentId: '1', date: '2026-12-30', status: 'Present' }).length,
    0
  );
  assert.ok(
    validateAttendanceRecord({ studentId: '', date: '30-12-2026', status: 'Holiday' }).length === 3
  );
});
