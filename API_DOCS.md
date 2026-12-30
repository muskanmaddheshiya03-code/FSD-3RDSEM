# API Documentation Overview

Quick reference for all APIs in **FSD-3RDSEM**.

## 1. CampusTrack — Mini Project (`http://localhost:5050`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health status & storage mode (`mongodb` / `in-memory`) |
| `GET` | `/api/stats` | Dashboard KPIs (students, courses, avg CGPA, alerts) |
| `GET` | `/api/docs` | Machine-readable endpoint catalog |
| `GET` | `/api/students` | List/search/filter/sort students |
| `POST` | `/api/students` | Enroll new student |
| `POST` | `/api/students/bulk` | Bulk CSV import |
| `GET` | `/api/students/:id/profile` | Academic profile + attendance history |
| `PUT` | `/api/students/:id` | Update student |
| `DELETE` | `/api/students/:id` | Delete student |
| `GET/POST/PUT/DELETE` | `/api/courses` | Course catalog CRUD |
| `GET/POST` | `/api/attendance` | Daily attendance records |
| `GET` | `/api/attendance/summary` | Percentages & `<75%` alerts |
| `GET` | `/api/analytics` | Grade distribution, program counts & top performers |
| `POST` | `/api/sgpa/calculate` | Weighted SGPA calculator |
| `GET` | `/api/activity` | System audit log |
| `GET` | `/api/backup` | Full JSON backup export |

## 2. Assignment 1 — Product Management API (`http://localhost:3000`)
- `GET /products` (`?search=&minPrice=&maxPrice=&sortBy=`)
- `GET /products/stats`, `GET /products/low-stock`
- `GET /products/category/:category`
- `GET /products/:id`, `POST /products`, `PUT /products/:id`, `DELETE /products/:id`

## 3. Assignment 2 — Library Management System (`http://localhost:3003`)
- `GET /stats`
- `GET/POST /books`, `PUT/DELETE /books/:id`
- `GET/POST /members`
- `GET /transactions`, `POST /borrow`, `POST /return/:txnId`

## 4. Assignment 4 — Railway Ticket Booking GraphQL (`http://localhost:4001/graphql`)
- Queries: `searchTrains(source, destination)`, `allTrains`, `bookingByPNR(pnr)`
- Mutations: `bookTicket(input)`, `cancelTicket(pnr)`

## 5. Assignment 5 — Student Records MongoDB API (`http://localhost:5001`)
- `POST /students`, `GET /students` (`?minAge=20`), `GET /students/:id`, `PUT /students/:id`, `DELETE /students/:id`
