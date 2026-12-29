// Assignment 1: Product Management REST API (Node.js + Express.js)

const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Sample in-memory product catalog
let products = [
  { id: 1, name: 'Wireless Mouse', category: 'Electronics', price: 799, quantity: 25 },
  { id: 2, name: 'Mechanical Keyboard', category: 'Electronics', price: 2499, quantity: 12 },
  { id: 3, name: 'JavaScript Handbook', category: 'Books', price: 599, quantity: 40 },
  { id: 4, name: 'Notebook Pack', category: 'Stationery', price: 299, quantity: 60 },
];
let nextId = 5;

// Home route
app.get('/', (req, res) => {
  res.json({
    message: 'Product Management REST API is running',
    routes: {
      getAll: 'GET /products',
      getById: 'GET /products/:id',
      getByCategory: 'GET /products/category/:category',
      create: 'POST /products',
      update: 'PUT /products/:id',
      delete: 'DELETE /products/:id',
    },
  });
});

// GET /products/category/:category - Filter products by category
// (Declared before /products/:id so "category" is not matched as an ID)
app.get('/products/category/:category', (req, res) => {
  const categoryQuery = req.params.category.trim().toLowerCase();
  const filtered = products.filter((p) => p.category.toLowerCase() === categoryQuery);

  if (filtered.length === 0) {
    return res.status(404).json({
      success: false,
      message: `No products found in category "${req.params.category}".`,
    });
  }

  res.status(200).json({ success: true, count: filtered.length, data: filtered });
});

// GET /products - Display all products
app.get('/products', (req, res) => {
  res.status(200).json({ success: true, count: products.length, data: products });
});

// GET /products/:id - Display a particular product
app.get('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const product = products.find((p) => p.id === id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: `Product with ID ${req.params.id} not found.`,
    });
  }

  res.status(200).json({ success: true, data: product });
});

// POST /products - Add a new product
app.post('/products', (req, res) => {
  const { name, category, price, quantity } = req.body;

  if (!name || !category || price === undefined || quantity === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Please provide name, category, price, and quantity.',
    });
  }

  if (Number(price) < 0 || Number(quantity) < 0) {
    return res.status(400).json({
      success: false,
      message: 'Price and quantity must be non-negative numbers.',
    });
  }

  const newProduct = {
    id: nextId++,
    name: String(name).trim(),
    category: String(category).trim(),
    price: Number(price),
    quantity: Number(quantity),
  };

  products.push(newProduct);
  res.status(201).json({ success: true, message: 'Product added successfully.', data: newProduct });
});

// PUT /products/:id - Update an existing product
app.put('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = products.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: `Cannot update: Product with ID ${req.params.id} not found.`,
    });
  }

  const { name, category, price, quantity } = req.body;
  products[index] = {
    ...products[index],
    ...(name !== undefined && { name: String(name).trim() }),
    ...(category !== undefined && { category: String(category).trim() }),
    ...(price !== undefined && { price: Number(price) }),
    ...(quantity !== undefined && { quantity: Number(quantity) }),
  };

  res.status(200).json({ success: true, message: 'Product updated successfully.', data: products[index] });
});

// DELETE /products/:id - Delete a product
app.delete('/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = products.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: `Cannot delete: Product with ID ${req.params.id} not found.`,
    });
  }

  const [deletedProduct] = products.splice(index, 1);
  res.status(200).json({
    success: true,
    message: 'Product deleted successfully.',
    data: deletedProduct,
  });
});

app.listen(PORT, () => {
  console.log(`Assignment 1 Product Management API running at http://localhost:${PORT}`);
});
