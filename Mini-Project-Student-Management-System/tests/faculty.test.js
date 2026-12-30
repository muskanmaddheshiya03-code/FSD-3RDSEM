const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateFacultyHours, isOverloaded } = require('../utils/faculty');

test('calculateFacultyHours sums weekly lecture durations accurately', () => {
  const entries = [
    { faculty: 'Dr. Nair', startTime: '09:00', endTime: '10:30' },
    { faculty: 'Dr. Nair', startTime: '11:00', endTime: '12:00' },
    { faculty: 'Prof. Rao', startTime: '09:00', endTime: '10:00' },
  ];
  assert.deepEqual(calculateFacultyHours('Dr. Nair', entries), {
    faculty: 'Dr. Nair',
    classes: 2,
    totalHours: 2.5,
  });
  assert.equal(isOverloaded(20, 18), true);
  assert.equal(isOverloaded(12, 18), false);
});
