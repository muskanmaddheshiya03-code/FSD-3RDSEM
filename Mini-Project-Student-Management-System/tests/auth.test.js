const test = require('node:test');
const assert = require('node:assert/strict');
const { hashPassword, verifyPassword, signToken, verifyToken } = require('../utils/auth');

test('hashPassword uses unique random salts and verifies accurately', () => {
  const h1 = hashPassword('Secret123!');
  const h2 = hashPassword('Secret123!');
  assert.notEqual(h1, h2);
  assert.equal(verifyPassword('Secret123!', h1), true);
  assert.equal(verifyPassword('WrongPass!', h1), false);
  assert.equal(verifyPassword('Secret123!', 'malformed-hash'), false);
});

test('signToken and verifyToken validate authentic tokens and reject tampering', () => {
  const token = signToken({ id: 'u1', role: 'admin', email: 'admin@campustrack.edu' }, 60);
  const payload = verifyToken(token);
  assert.equal(payload.id, 'u1');
  assert.equal(payload.role, 'admin');

  const tampered = token.slice(0, -1) + (token.endsWith('A') ? 'B' : 'A');
  assert.equal(verifyToken(tampered), null);
  assert.equal(verifyToken('not-a-token'), null);
});

test('verifyToken rejects expired tokens', () => {
  const expired = signToken({ id: 'u2', role: 'student' }, -10);
  assert.equal(verifyToken(expired), null);
});
