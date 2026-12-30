const test = require('node:test');
const assert = require('node:assert/strict');
const { paginate } = require('../utils/pagination');

test('paginate returns all items when page/limit omitted', () => {
  const items = [1, 2, 3, 4];
  const res = paginate(items);
  assert.deepEqual(res.data, [1, 2, 3, 4]);
  assert.equal(res.pagination.totalPages, 1);
});

test('paginate slices items and clamps page bounds', () => {
  const items = ['a', 'b', 'c', 'd', 'e'];
  const page1 = paginate(items, 1, 2);
  assert.deepEqual(page1.data, ['a', 'b']);
  assert.equal(page1.pagination.totalPages, 3);
  assert.equal(page1.pagination.hasNext, true);
  assert.equal(page1.pagination.hasPrev, false);

  const page3 = paginate(items, 99, 2);
  assert.deepEqual(page3.data, ['e']);
  assert.equal(page3.pagination.page, 3);
  assert.equal(page3.pagination.hasNext, false);
  assert.equal(page3.pagination.hasPrev, true);
});
