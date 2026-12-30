const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateCumulativeCGPA } = require('../utils/cgpa');

test('calculateCumulativeCGPA computes credit-weighted CGPA across semesters', () => {
  const res = calculateCumulativeCGPA([
    { semester: 1, credits: 20, sgpa: 8.5 },
    { semester: 2, credits: 22, sgpa: 9.0 },
    { semester: 3, credits: 18, sgpa: 8.8 },
  ]);
  assert.equal(res.semesterCount, 3);
  assert.equal(res.totalCredits, 60);
  assert.equal(res.cgpa, 8.77);
});

test('calculateCumulativeCGPA handles empty and invalid entries safely', () => {
  assert.deepEqual(calculateCumulativeCGPA([]), { cgpa: 0, totalCredits: 0, semesterCount: 0 });
  const res = calculateCumulativeCGPA([{ credits: -4, sgpa: 12 }, { credits: 10, sgpa: 8.0 }]);
  assert.equal(res.cgpa, 8.0);
  assert.equal(res.semesterCount, 1);
});
