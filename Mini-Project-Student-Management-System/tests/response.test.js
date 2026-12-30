const test = require('node:test');
const assert = require('node:assert/strict');
const { ok, fail } = require('../utils/response');

test('ok and fail return standardized JSON envelopes', () => {
  assert.deepEqual(ok({ id: 1 }, 'Done'), { success: true, data: { id: 1 }, message: 'Done' });
  assert.deepEqual(fail('Invalid', ['name required']), {
    success: false,
    message: 'Invalid',
    errors: ['name required'],
  });
});
