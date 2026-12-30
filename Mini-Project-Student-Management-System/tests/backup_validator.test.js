const test = require('node:test');
const assert = require('node:assert/strict');
const { validateBackupSnapshot } = require('../utils/backupValidator');

test('validateBackupSnapshot accepts valid snapshots and catches missing arrays', () => {
  const ok = validateBackupSnapshot({
    exportedAt: '2026-12-30T10:00:00.000Z',
    data: { students: [], courses: [], attendance: [] },
  });
  assert.equal(ok.valid, true);

  const bad = validateBackupSnapshot({
    exportedAt: 'not-a-date',
    data: { students: 'oops' },
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.length >= 3);
});
