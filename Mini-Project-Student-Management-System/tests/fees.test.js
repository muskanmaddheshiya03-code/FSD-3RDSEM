const test = require('node:test');
const assert = require('node:assert/strict');
const {
  computeTotalFee,
  resolveFeeStatus,
  validateFeePayload,
  computeFeeSummary,
  generateReceiptNumber,
} = require('../utils/fees');

test('computeTotalFee and resolveFeeStatus calculate balances properly', () => {
  const total = computeTotalFee({ tuitionFee: 40000, hostelFee: 15000, examFee: 2000 });
  assert.equal(total, 57000);
  assert.equal(resolveFeeStatus(total, 57000), 'PAID');
  assert.equal(resolveFeeStatus(total, 20000), 'PARTIAL');
  assert.equal(resolveFeeStatus(total, 0), 'PENDING');
});

test('validateFeePayload checks required fields and date format', () => {
  assert.equal(
    validateFeePayload({ studentId: '1', semester: 3, tuitionFee: 45000, dueDate: '2027-01-15' }).length,
    0
  );
  assert.ok(
    validateFeePayload({ studentId: '', semester: 9, tuitionFee: -10, dueDate: '15-01-2027' }).length >= 3
  );
});

test('computeFeeSummary and generateReceiptNumber return accurate aggregates', () => {
  const summary = computeFeeSummary([
    { tuitionFee: 1000, hostelFee: 0, examFee: 0, amountPaid: 1000 },
    { tuitionFee: 1000, hostelFee: 0, examFee: 0, amountPaid: 400 },
    { tuitionFee: 1000, hostelFee: 0, examFee: 0, amountPaid: 0 },
  ]);
  assert.equal(summary.totalBilled, 3000);
  assert.equal(summary.totalCollected, 1400);
  assert.equal(summary.totalPending, 1600);
  assert.equal(summary.paidCount, 1);
  assert.equal(summary.partialCount, 1);
  assert.equal(summary.pendingCount, 1);
  assert.match(generateReceiptNumber(7), /^RCP-\d{4}-0007$/);
});
