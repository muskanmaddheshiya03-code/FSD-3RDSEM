# Mini Project: CampusTrack — Smart Student Management System (SMS)

A professional full-stack **Student Management System** built with **HTML5, CSS3, Vanilla JavaScript, Node.js, Express.js, and MongoDB (Mongoose)**.

## Features
- **Authentication & RBAC:** Admin & Student login/register/logout, salted `scrypt` password hashing, HMAC-SHA256 signed tokens, `requireAuth` & `requireRole('admin')` middleware, and HTTP security headers.
- **Student Management:** Full CRUD, search, program filter, sorting, **server-side pagination** (`?page=&limit=`), **CSV Import & Export**, **Academic Profile Modal** with **printable report card**, and JSON backup (`GET /api/backup`).
- **Course Catalog:** Manage semester subjects, codes, credits, departments, and faculty.
- **Attendance Tracker:** Mark daily attendance (Present / Late / Absent) with automatic percentages and `<75%` shortage alerts.
- **Academic Marks & Results:** Record subject marks, auto-calculate grades (`O`–`F`) & grade points, and generate **Semester Result Reports** with SGPA & PASS/FAIL status.
- **Analytics & SGPA Calculator:** Visual bar charts, top performers leaderboard, and interactive weighted SGPA calculator.
- **Notifications Center:** Announcements with unread counter badges & mark-as-read actions.
- **Activity Log & API Docs:** Real-time audit timeline and self-documenting `GET /api/docs`.
- **UI/UX:** Dark/Light theme toggle (`localStorage`), keyboard shortcuts (`/` search, `Esc` close modals), accessible forms, responsive layout.

## Demo Accounts (In-Memory Fallback Mode Only)
- **Admin:** `admin@campustrack.edu` / `admin123`
- **Student:** `muskan@college.edu` / `student123`

## Environment Variables (`.env.example`)
```env
PORT=5050
MONGO_URI=mongodb://127.0.0.1:27017/studentDB
AUTH_SECRET=replace-with-a-strong-random-secret
```

## How to Run
```bash
npm install
npm start
```
Open `http://localhost:5050` in your browser.

## Documentation
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Layered architecture & dual storage design
- [`DATABASE_SCHEMA.md`](./DATABASE_SCHEMA.md) — All 13 Mongoose schemas & indexes
- [`TESTING_GUIDE.md`](./TESTING_GUIDE.md) — Unit test suite index & manual API testing

## Run Automated Tests
```bash
npm test
```

## Docker Compose (App + MongoDB)
```bash
docker compose up --build
```
