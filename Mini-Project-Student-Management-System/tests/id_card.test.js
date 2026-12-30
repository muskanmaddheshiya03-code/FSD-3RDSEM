const test = require('node:test');
const assert = require('node:assert/strict');
const { formatStudentIdCard } = require('../utils/idCard');

test('formatStudentIdCard builds card fields and rejects missing identity', () => {
  const card = formatStudentIdCard({ rollNo: 'cs24001', name: 'Muskan', course: 'B.Tech CSE', semester: 3 });
  assert.equal(card.cardNumber, 'ID-CS24001');
  assert.equal(card.rollNo, 'CS24001');
  assert.throws(() => formatStudentIdCard({}));
});
