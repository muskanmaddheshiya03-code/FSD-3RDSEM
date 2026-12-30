const test = require('node:test');
const assert = require('node:assert/strict');
const { findDueReminders } = require('../utils/libraryReminders');

test('findDueReminders separates overdue, due-soon, and returned loans', () => {
  const loans = [
    { _id: '1', bookTitle: 'Clean Code', dueDate: '2026-12-25', returnedAt: null },
    { _id: '2', bookTitle: 'Eloquent JS', dueDate: '2026-12-31', returnedAt: null },
    { _id: '3', bookTitle: 'MongoDB Guide', dueDate: '2026-12-20', returnedAt: '2026-12-19' },
  ];
  const res = findDueReminders(loans, '2026-12-30', 2);
  assert.equal(res.overdue.length, 1);
  assert.equal(res.overdue[0].daysOverdue, 5);
  assert.equal(res.dueSoon.length, 1);
  assert.equal(res.dueSoon[0].daysRemaining, 1);
  assert.equal(res.totalAlerts, 2);
});
