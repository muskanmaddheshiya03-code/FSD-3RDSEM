const test = require('node:test');
const assert = require('node:assert/strict');
const {
  calculateLateFine,
  computeLibraryStats,
  validateBookInput,
} = require('../lib/libraryUtils');

test('calculateLateFine charges INR 10 per overdue day', () => {
  assert.deepEqual(calculateLateFine('2026-12-20', '2026-12-20'), { overdueDays: 0, fineAmount: 0 });
  assert.deepEqual(calculateLateFine('2026-12-20', '2026-12-18'), { overdueDays: 0, fineAmount: 0 });
  assert.deepEqual(calculateLateFine('2026-12-20', '2026-12-25'), { overdueDays: 5, fineAmount: 50 });
});

test('computeLibraryStats aggregates book, member, and fine totals', () => {
  const books = [
    { status: 'Available', genre: 'Programming' },
    { status: 'Issued', genre: 'Programming' },
    { status: 'Available', genre: 'Database' },
  ];
  const members = [{ id: 1 }, { id: 2 }];
  const txns = [
    { returnedAt: null, fineAmount: 0 },
    { returnedAt: '2026-12-25', fineAmount: 30 },
  ];
  const stats = computeLibraryStats(books, members, txns);
  assert.equal(stats.totalBooks, 3);
  assert.equal(stats.availableBooks, 2);
  assert.equal(stats.issuedBooks, 1);
  assert.equal(stats.totalMembers, 2);
  assert.equal(stats.activeLoans, 1);
  assert.equal(stats.totalFines, 30);
});

test('validateBookInput catches missing or invalid fields', () => {
  assert.equal(validateBookInput({ title: 'Clean Code', author: 'Uncle Bob', year: 2008 }).length, 0);
  assert.ok(validateBookInput({ title: 'A', author: '', year: 1200, status: 'Lost' }).length >= 3);
});
