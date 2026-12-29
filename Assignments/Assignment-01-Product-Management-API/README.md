# Assignment 1: Product Management REST API

## Objective
Create a complete Product Management REST API using Node.js and Express.js with full CRUD functionality.

## Data Fields
`id`, `name`, `category`, `price`, `quantity`

## Routes
| Method | Route | Operation |
|--------|-------|-----------|
| GET | `/products` | Display all products |
| GET | `/products/:id` | Display a particular product |
| POST | `/products` | Add a new product |
| PUT | `/products/:id` | Update an existing product |
| DELETE | `/products/:id` | Delete a product |
| GET | `/products/category/:category` | Filter products by category |

## How to Run
```bash
npm install
npm start
```
