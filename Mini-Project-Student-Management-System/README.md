# Mini Project: CampusTrack — Smart Student Management System (SMS)

A full-stack **Student Management System** built with **HTML5, CSS3, Vanilla JavaScript, Node.js, Express.js, and MongoDB (Mongoose)**.

## Features
- **Student Records:** Full CRUD, live search, program filter, sorting (CGPA/Name/Newest), and **CSV export**.
- **Course Catalog:** Manage semester subjects, codes, credits, departments, and faculty.
- **Attendance Tracker:** Mark daily attendance (Present / Late / Absent) with automatic percentage calculation and `<75%` shortage alerts.
- **Analytics & SGPA Calculator:** Visual bar charts for grade distribution & program breakdown, top performers leaderboard, and interactive weighted SGPA calculator.
- **Activity Log:** Real-time audit timeline of actions across students, courses, attendance, and SGPA calculations.
- **Reliability:** Request logger middleware, centralized error handling, payload validation, and **MongoDB with automatic In-Memory fallback**.
- **Automated Tests:** Built-in `node:test` suites covering analytics & validation logic.
- **Containerized:** Includes `Dockerfile` and `docker-compose.yml` (App + MongoDB).

## How to Run
```bash
npm install
npm start
```
Open `http://localhost:5050` in your browser.

## Run Automated Tests
```bash
npm test
```
