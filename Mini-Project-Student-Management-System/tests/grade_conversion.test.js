const test = require('node:test');
const assert = require('node:assert/strict');
const { cgpaToPercentage, percentageToCgpa } = require('../utils/gradeConversion');

test('cgpaToPercentage and percentageToCgpa convert accurately', () => {
  assert.equal(cgpaToPercentage(8.4), 79.8);
  assert.equal(percentageToCgpa(85.5), 9);
  assert.throws(() => cgpaToPercentage(11));
  assert.throws(() => percentageToCgpa(-5));
});
