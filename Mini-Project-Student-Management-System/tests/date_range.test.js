const test = require('node:test');
const assert = require('node:assert/strict');
const { parseDateRange } = require('../utils/dateRange');

test('parseDateRange validates ISO bounds and ordering', () => {
  assert.deepEqual(parseDateRange('2026-12-01', '2026-12-31'), {
    valid: true,
    error: null,
    from: '2026-12-01',
    to: '2026-12-31',
  });
  assert.equal(parseDateRange('2026-12-31', '2026-12-01').valid, false);
});
