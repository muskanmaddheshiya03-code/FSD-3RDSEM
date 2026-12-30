const test = require('node:test');
const assert = require('node:assert/strict');
const { computeAttendanceStreak } = require('../utils/streaks');

test('computeAttendanceStreak tracks current and longest Present/Late streaks', () => {
  const records = [
    { date: '2026-12-01', status: 'Present' },
    { date: '2026-12-02', status: 'Late' },
    { date: '2026-12-03', status: 'Present' },
    { date: '2026-12-04', status: 'Absent' },
    { date: '2026-12-05', status: 'Present' },
  ];
  assert.deepEqual(computeAttendanceStreak(records), { currentStreak: 1, longestStreak: 3 });
});
