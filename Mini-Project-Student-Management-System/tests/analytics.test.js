const test = require('node:test');
const assert = require('node:assert/strict');
const {
  getGradeLabel,
  computeGradeDistribution,
  computeCourseBreakdown,
  computeAttendanceSummary,
  calculateSGPA,
} = require('../utils/analytics');

test('getGradeLabel returns accurate grade bands', () => {
  assert.equal(getGradeLabel(9.4), 'O (Outstanding)');
  assert.equal(getGradeLabel(8.2), 'A+ (Excellent)');
  assert.equal(getGradeLabel(7.1), 'A (Very Good)');
  assert.equal(getGradeLabel(6.5), 'B+ (Good)');
  assert.equal(getGradeLabel(5.0), 'B (Average)');
  assert.equal(getGradeLabel(4.2), 'C (Needs Focus)');
});

test('computeGradeDistribution buckets students properly', () => {
  const students = [{ cgpa: 9.2 }, { cgpa: 8.5 }, { cgpa: 8.1 }, { cgpa: 7.4 }, { cgpa: 5.5 }];
  const dist = computeGradeDistribution(students);
  assert.equal(dist['9.0 – 10.0'], 1);
  assert.equal(dist['8.0 – 8.99'], 2);
  assert.equal(dist['7.0 – 7.99'], 1);
  assert.equal(dist['6.0 – 6.99'], 0);
  assert.equal(dist['Below 6.0'], 1);
});

test('computeCourseBreakdown sorts by count descending', () => {
  const students = [
    { course: 'B.Tech IT' },
    { course: 'B.Tech CSE' },
    { course: 'B.Tech CSE' },
  ];
  const breakdown = computeCourseBreakdown(students);
  assert.deepEqual(breakdown, [
    { course: 'B.Tech CSE', count: 2 },
    { course: 'B.Tech IT', count: 1 },
  ]);
});

test('computeAttendanceSummary flags students below 75%', () => {
  const students = [
    { _id: '1', rollNo: 'CS1', name: 'Alice', course: 'CSE' },
    { _id: '2', rollNo: 'CS2', name: 'Bob', course: 'CSE' },
  ];
  const records = [
    { studentId: '1', status: 'Present' },
    { studentId: '1', status: 'Present' },
    { studentId: '2', status: 'Absent' },
    { studentId: '2', status: 'Present' },
  ];
  const summary = computeAttendanceSummary(students, records);
  assert.equal(summary[0].name, 'Bob');
  assert.equal(summary[0].percentage, 50);
  assert.equal(summary[0].atRisk, true);
  assert.equal(summary[1].name, 'Alice');
  assert.equal(summary[1].percentage, 100);
  assert.equal(summary[1].atRisk, false);
});

test('calculateSGPA computes weighted average accurately', () => {
  const res = calculateSGPA([
    { credits: 4, gradePoint: 9 },
    { credits: 4, gradePoint: 8 },
    { credits: 2, gradePoint: 10 },
  ]);
  assert.equal(res.totalCredits, 10);
  assert.equal(res.sgpa, 8.8);
  assert.equal(res.grade, 'A+ (Excellent)');
});
