const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validateProduct,
  filterAndSortProducts,
  computeInventoryStats,
} = require('../lib/productUtils');

test('validateProduct accepts valid payload and rejects bad inputs', () => {
  assert.equal(
    validateProduct({ name: 'Laptop', category: 'Electronics', price: 50000, quantity: 5 }).length,
    0
  );
  assert.ok(validateProduct({ name: 'A', category: '', price: -5, quantity: 2.5 }).length >= 3);
});

test('filterAndSortProducts filters by price range and sorts by price_asc', () => {
  const items = [
    { name: 'Mouse', category: 'Electronics', price: 800, quantity: 10 },
    { name: 'Keyboard', category: 'Electronics', price: 2000, quantity: 5 },
    { name: 'Book', category: 'Books', price: 400, quantity: 20 },
  ];
  const filtered = filterAndSortProducts(items, { minPrice: 500, maxPrice: 2500, sortBy: 'price_asc' });
  assert.deepEqual(
    filtered.map((p) => p.name),
    ['Mouse', 'Keyboard']
  );
});

test('computeInventoryStats summarizes value and low-stock count', () => {
  const items = [
    { category: 'Electronics', price: 1000, quantity: 5 },
    { category: 'Books', price: 500, quantity: 20 },
  ];
  const stats = computeInventoryStats(items, 10);
  assert.equal(stats.totalProducts, 2);
  assert.equal(stats.totalUnits, 25);
  assert.equal(stats.totalValue, 15000);
  assert.equal(stats.lowStockCount, 1);
  assert.deepEqual(stats.categories, { Electronics: 1, Books: 1 });
});
