const test = require('node:test');
const assert = require('node:assert/strict');
const { validateDepartment, computeUtilization } = require('../utils/departments');

test('validateDepartment checks required fields and intake bounds', () => {
  assert.equal(validateDepartment({ code: 'CSE', name: 'Computer Science', intakeCapacity: 120 }).length, 0);
  assert.ok(validateDepartment({ code: 'C', name: 'CS', intakeCapacity: 999 }).length >= 3);
});

test('computeUtilization calculates seat percentage and remaining seats', () => {
  assert.deepEqual(computeUtilization(45, 60), {
    enrolled: 45,
    intakeCapacity: 60,
    percentage: 75,
    seatsRemaining: 15,
  });
});
