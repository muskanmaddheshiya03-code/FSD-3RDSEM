const test = require('node:test');
const assert = require('node:assert/strict');
const { sanitizeFilename } = require('../utils/sanitize');

test('sanitizeFilename strips traversal sequences and unsafe characters', () => {
  assert.equal(sanitizeFilename('../../etc/passwd'), 'etcpasswd');
  assert.equal(sanitizeFilename('report 2026?.csv'), 'report_2026_.csv');
  assert.equal(sanitizeFilename('///'), 'file');
});
