const test = require('node:test');
const assert = require('node:assert/strict');
const { computeMonthlyAttendance, buildCorrectionRecord } = require('../utils/monthlyReport');

test('computeMonthlyAttendance filters by YYYY-MM and computes weighted percentage', () => {
  const records = [
    { date: '2026-12-01', status: 'Present' },
    { date: '2026-12-02', status: 'Late' },
    { date: '2026-12-03', status: 'Absent' },
    { date: '2026-11-28', status: 'Present' },
  ];
  const res = computeMonthlyAttendance(records, '2026-12');
  assert.equal(res.total, 3);
  assert.equal(res.present, 1);
  assert.equal(res.late, 1);
  assert.equal(res.absent, 1);
  assert.equal(res.percentage, 58.3);
});

test('buildCorrectionRecord validates status changes and required fields', () => {
  const rec = buildCorrectionRecord({
    studentId: '1',
    date: '2026-12-03',
    previousStatus: 'Absent',
    newStatus: 'Present',
    reason: 'Medical certificate submitted',
    correctedBy: 'admin',
  });
  assert.equal(rec.newStatus, 'Present');
  assert.throws(() =>
    buildCorrectionRecord({
      studentId: '1',
      date: '2026-12-03',
      previousStatus: 'Present',
      newStatus: 'Present',
      reason: 'No change',
    })
  );
});
