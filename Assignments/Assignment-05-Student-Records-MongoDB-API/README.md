# Assignment 5: Student Records REST API with MongoDB

## Objective
Build a persistent Student Record Management REST API using Node.js, Express.js, and MongoDB (Mongoose) with clean MVC folder structure.

## Folder Structure
```
├── config/db.js
├── controllers/studentController.js
├── models/Student.js
├── routes/studentRoutes.js
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Student Schema
- `name`: String (Required)
- `email`: String (Required, Unique)
- `age`: Number (Required, min: 18)
- `course`: String (Required)
- `enrollmentDate`: Date (Default: `Date.now`)

## Routes
| Method | Route | Operation |
|--------|-------|-----------|
| POST | `/students` | Add a new student record (201 Created) |
| GET | `/students` | Get all students (optional `?minAge=20`) |
| GET | `/students/:id` | Fetch a student by ID (404 if not found) |
| PUT | `/students/:id` | Update a student using `$set` |
| DELETE | `/students/:id` | Delete a student |

## Setup & Run
```bash
cp .env.example .env
# Update MONGO_URI if using MongoDB Atlas
npm install
npm start
```
