// Practice 10: Automated Testing with Node.js built-in node:test

const test = require('node:test');
const assert = require('node:assert/strict');

function calculateDiscount(price, percent) {
  if (price < 0 || percent < 0 || percent > 100) {
    throw new Error('Invalid discount parameters');
  }
  return Number((price * (1 - percent / 100)).toFixed(2));
}

test('calculateDiscount computes final price correctly', () => {
  assert.equal(calculateDiscount(1000, 10), 900);
  assert.equal(calculateDiscount(500, 0), 500);
  assert.equal(calculateDiscount(250, 20), 200);
});

test('calculateDiscount throws on invalid inputs', () => {
  assert.throws(() => calculateDiscount(-100, 10), /Invalid discount/);
  assert.throws(() => calculateDiscount(100, 120), /Invalid discount/);
});
