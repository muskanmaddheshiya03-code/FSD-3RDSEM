const test = require('node:test');
const assert = require('node:assert/strict');
const { parseCsvLine } = require('../utils/csvParser');

test('parseCsvLine handles quoted commas and escaped quotes', () => {
  const cols = parseCsvLine('CS24001,"Maddheshiya, Muskan","Said ""Hi""",8.9');
  assert.deepEqual(cols, ['CS24001', 'Maddheshiya, Muskan', 'Said "Hi"', '8.9']);
});
