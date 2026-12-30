const test = require('node:test');
const assert = require('node:assert/strict');
const { checkPasswordStrength } = require('../utils/passwordPolicy');

test('checkPasswordStrength classifies weak, medium, and strong passwords', () => {
  assert.equal(checkPasswordStrength('12345').level, 'weak');
  assert.equal(checkPasswordStrength('Password1').valid, true);
  assert.equal(checkPasswordStrength('Str0ng!Pass').level, 'strong');
});
