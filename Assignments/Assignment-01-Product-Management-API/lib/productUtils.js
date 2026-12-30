// Pure validation, filtering, sorting, and inventory summary helpers for Assignment 1

function validateProduct(body, isUpdate = false) {
  const errors = [];
  if (!isUpdate || body.name !== undefined) {
    if (!body.name || String(body.name).trim().length < 2) {
      errors.push('Product name must be at least 2 characters.');
    }
  }
  if (!isUpdate || body.category !== undefined) {
    if (!body.category || String(body.category).trim().length < 2) {
      errors.push('Category is required.');
    }
  }
  if (!isUpdate || body.price !== undefined) {
    const price = Number(body.price);
    if (body.price === undefined || Number.isNaN(price) || price < 0) {
      errors.push('Price must be a non-negative number.');
    }
  }
  if (!isUpdate || body.quantity !== undefined) {
    const qty = Number(body.quantity);
    if (body.quantity === undefined || !Number.isInteger(qty) || qty < 0) {
      errors.push('Quantity must be a non-negative integer.');
    }
  }
  return errors;
}

function filterAndSortProducts(products, query = {}) {
  let result = [...products];
  const { search, minPrice, maxPrice, sortBy } = query;

  if (search) {
    const q = String(search).trim().toLowerCase();
    result = result.filter(
      (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
  }
  if (minPrice !== undefined && minPrice !== '') {
    const min = Number(minPrice);
    if (!Number.isNaN(min)) result = result.filter((p) => p.price >= min);
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    const max = Number(maxPrice);
    if (!Number.isNaN(max)) result = result.filter((p) => p.price <= max);
  }

  if (sortBy === 'price_asc') result.sort((a, b) => a.price - b.price);
  else if (sortBy === 'price_desc') result.sort((a, b) => b.price - a.price);
  else if (sortBy === 'qty_asc') result.sort((a, b) => a.quantity - b.quantity);
  else if (sortBy === 'name_asc') result.sort((a, b) => a.name.localeCompare(b.name));

  return result;
}

function computeInventoryStats(products, lowStockThreshold = 15) {
  const totalProducts = products.length;
  const totalUnits = products.reduce((sum, p) => sum + Number(p.quantity), 0);
  const totalValue = products.reduce((sum, p) => sum + Number(p.price) * Number(p.quantity), 0);
  const lowStockCount = products.filter((p) => p.quantity <= lowStockThreshold).length;

  const categories = {};
  for (const p of products) {
    categories[p.category] = (categories[p.category] || 0) + 1;
  }

  return { totalProducts, totalUnits, totalValue, lowStockCount, categories };
}

module.exports = {
  validateProduct,
  filterAndSortProducts,
  computeInventoryStats,
};
