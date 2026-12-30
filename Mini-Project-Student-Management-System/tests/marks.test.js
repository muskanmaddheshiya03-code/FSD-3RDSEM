const test = require('node:test');
const assert = require('node:assert/strict');
const { computeGradeFromScore, validateMarkPayload, buildResultReport } = require('../utils/marks');

test('computeGradeFromScore maps percentages to grades and grade points', () => {
  assert.deepEqual(computeGradeFromScore(94, 100), { percentage: 94, grade: 'O', gradePoint: 10 });
  assert.deepEqual(computeGradeFromScore(82, 100), { percentage: 82, grade: 'A+', gradePoint: 9 });
  assert.deepEqual(computeGradeFromScore(71, 100), { percentage: 71, grade: 'A', gradePoint: 8 });
  assert.deepEqual(computeGradeFromScore(62, 100), { percentage: 62, grade: 'B+', gradePoint: 7 });
  assert.deepEqual(computeGradeFromScore(52, 100), { percentage: 52, grade: 'B', gradePoint: 6 });
  assert.deepEqual(computeGradeFromScore(42, 100), { percentage: 42, grade: 'C', gradePoint: 5 });
  assert.deepEqual(computeGradeFromScore(30, 100), { percentage: 30, grade: 'F', gradePoint: 0 });
});

test('validateMarkPayload catches invalid ranges and missing fields', () => {
  assert.equal(
    validateMarkPayload({
      studentId: '1',
      courseCode: '25CS301',
      subjectName: 'DSA',
      marksObtained: 85,
      maxMarks: 100,
      credits: 4,
    }).length,
    0
  );
  assert.ok(
    validateMarkPayload({
      studentId: '',
      courseCode: '',
      subjectName: 'A',
      marksObtained: 120,
      maxMarks: 100,
      credits: 0,
    }).length >= 4
  );
});

test('buildResultReport computes overall percentage, SGPA, and PASS/FAIL status', () => {
  const student = { _id: '1', name: 'Muskan', rollNo: 'CS24001', course: 'B.Tech CSE', semester: 3 };
  const passReport = buildResultReport(student, [
    { credits: 4, marksObtained: 90, maxMarks: 100, grade: 'O', gradePoint: 10 },
    { credits: 4, marksObtained: 80, maxMarks: 100, grade: 'A+', gradePoint: 9 },
  ]);
  assert.equal(passReport.totalObtained, 170);
  assert.equal(passReport.totalMax, 200);
  assert.equal(passReport.overallPercentage, 85);
  assert.equal(passReport.sgpa, 9.5);
  assert.equal(passReport.resultStatus, 'PASS');

  const failReport = buildResultReport(student, [
    { credits: 4, marksObtained: 25, maxMarks: 100, grade: 'F', gradePoint: 0 },
  ]);
  assert.equal(failReport.resultStatus, 'FAIL');
});
