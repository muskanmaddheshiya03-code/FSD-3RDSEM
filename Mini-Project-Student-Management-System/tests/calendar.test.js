const test = require('node:test');
const assert = require('node:assert/strict');
const { countWorkingDays } = require('../utils/calendar');

test('countWorkingDays excludes Sundays and listed holidays', () => {
  // 2026-12-28 (Mon) to 2027-01-03 (Sun) => 6 non-Sunday days minus 1 holiday = 5
  assert.equal(countWorkingDays('2026-12-28', '2027-01-03', ['2027-01-01']), 5);
  assert.equal(countWorkingDays('2027-01-05', '2027-01-01'), 0);
});
