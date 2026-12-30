# FSD Workshop-I (25VA351) — 3rd Semester Repository

Complete, professional repository for **B.Tech III Semester — Full Stack Development Workshop-I (25VA351)** containing **all 12 Lab Experiments** (10 core + 2 value-added), **5 Assignments**, **CampusTrack Full-Stack Mini Project**, **10 Practice Modules**, automated tests, documentation, and certification.

## Technologies Used
- **Runtime & Backend:** Node.js (v20+), Express.js, Built-in `http`, `fs`, `events`
- **Database:** MongoDB & Mongoose ODM
- **API Styles:** RESTful APIs & GraphQL (`express-graphql`)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript, React (Vite)
- **Testing:** Node.js built-in `node:test` & `node:assert`, VS Code REST Client (`.http`), Postman collections
- **DevOps:** Docker, Docker Compose, Render Blueprint (`render.yaml`)

## Experiments Index (`Experiments/`) — 12 / 12 Complete
| Exp | Topic | Path |
|-----|-------|------|
| 01 | EventEmitter (`greet`/`exit`), DOM-like events & Event Loop | [`Exp-01-EventEmitter-EventLoop`](./Experiments/Exp-01-EventEmitter-EventLoop) |
| 02 | CRUD operations on files using `fs` module | [`Exp-02-FS-CRUD`](./Experiments/Exp-02-FS-CRUD) |
| 03 | Basic HTTP server using `http.createServer()` | [`Exp-03-Basic-HTTP-Server`](./Experiments/Exp-03-Basic-HTTP-Server) |
| 04 | Basic GraphQL API using `express-graphql` | [`Exp-04-Basic-GraphQL-API`](./Experiments/Exp-04-Basic-GraphQL-API) |
| 05 | GET, POST, PUT, DELETE routes in Node.js | [`Exp-05-HTTP-CRUD-Routes`](./Experiments/Exp-05-HTTP-CRUD-Routes) |
| 06 | Express.js server serving HTML files via `fs` | [`Exp-06-Express-HTML-Routes`](./Experiments/Exp-06-Express-HTML-Routes) |
| 07 | MongoDB setup (`studentDB.students`) & troubleshooting | [`Exp-07-MongoDB-Setup`](./Experiments/Exp-07-MongoDB-Setup) |
| 08 | MongoDB CRUD operations (`$gt`, `$set`, delete) | [`Exp-08-MongoDB-CRUD`](./Experiments/Exp-08-MongoDB-CRUD) |
| 09 | Express & MongoDB REST API (`/students`) | [`Exp-09-Express-MongoDB-REST-API`](./Experiments/Exp-09-Express-MongoDB-REST-API) |
| 10 | GitHub Submission Guide (`README.md`, `.gitignore`, MVC) | [`Exp-10-GitHub-Submission-Guide`](./Experiments/Exp-10-GitHub-Submission-Guide) |
| 11 | *(Value-Added)* Dockerize Node.js + MongoDB app | [`Exp-11-Dockerize-Node-MongoDB`](./Experiments/Exp-11-Dockerize-Node-MongoDB) |
| 12 | *(Value-Added)* React + Express + MongoDB SMS (Docker & Render blueprint) | [`Exp-12-React-Express-MongoDB-SMS`](./Experiments/Exp-12-React-Express-MongoDB-SMS) |

## Assignments (`Assignments/`) — 5 / 5 Complete
| # | Title | Highlights |
|---|-------|-----------|
| 01 | [Product Management REST API](./Assignments/Assignment-01-Product-Management-API) | Full CRUD, category filter, low-stock alerts, stats, Postman & unit tests |
| 02 | [Library Management System](./Assignments/Assignment-02-Library-Management-System) | Web UI + Express backend, members, borrow/return, INR 10/day fines & unit tests |
| 03 | [Static File & Custom Header Server](./Assignments/Assignment-03-Static-Custom-Header-Server) | Plain text, HTML, JSON, custom headers, status codes |
| 04 | [Railway Ticket Booking GraphQL API](./Assignments/Assignment-04-Railway-GraphQL-API) | Nested `Train`/`Passenger`/`Booking`, enums, seat validation |
| 05 | [Student Records REST API with MongoDB](./Assignments/Assignment-05-Student-Records-MongoDB-API) | Clean MVC structure, ObjectId validation, duplicate email handling, Postman |

## Mini Project — CampusTrack (`Mini-Project-Student-Management-System/`)
- **Student Management:** Full CRUD, search, program filter, sorting, **CSV Import & Export**
- **Academic Profile Modal:** Click any student name to view grade label, attendance history & **print report card**
- **Courses & Attendance:** Course catalog CRUD, daily attendance marking, `<75%` shortage warnings
- **Analytics & SGPA:** Grade distribution & program charts, top performers, interactive SGPA calculator
- **System Features:** Light/Dark theme toggle, Activity Log, JSON Backup, `/api/docs`, keyboard shortcuts (`/` & `Esc`)
- **Database:** MongoDB via Mongoose with automatic **In-Memory fallback** for instant demos

## Practice Modules (`Practice/`)
10 organized folders covering JavaScript fundamentals, Async JS, Node.js core modules, File System, Express middleware, REST API design, MongoDB queries, GraphQL schemas, React patterns, and `node:test` unit testing.

## Documentation & Certificates
- [`API_DOCS.md`](./API_DOCS.md) — Complete endpoint reference
- [`VIVA_QUESTIONS.md`](./VIVA_QUESTIONS.md) — Viva preparation Q&A
- [`CONTRIBUTING.md`](./CONTRIBUTING.md) — Contribution guidelines
- [`Certificates/Unstop-MongoDB-Certificate.pdf`](./Certificates/Unstop-MongoDB-Certificate.pdf) — Unstop MongoDB Completion Certificate

## Docker Instructions
```bash
# Experiment 11 (Node.js + MongoDB)
cd Experiments/Exp-11-Dockerize-Node-MongoDB && docker compose up --build

# Experiment 12 (React + Express + MongoDB SMS)
cd Experiments/Exp-12-React-Express-MongoDB-SMS && docker compose up --build

# CampusTrack Mini Project
cd Mini-Project-Student-Management-System && docker compose up --build
```

## Course Outcomes / Learning Outcomes
- Event-driven Node.js architecture, Event Loop, and core modules (`events`, `fs`, `http`, `os`, `path`, `crypto`).
- Building modular RESTful APIs and multi-relational GraphQL APIs with Express.js.
- Data modeling and CRUD operations with MongoDB & Mongoose.
- Containerizing full-stack apps with Docker/Docker Compose and preparing Render deployments.
- Automated testing, clean Git workflows, and production-grade documentation.

## Author
- **Muskan Maddheshiya** — B.Tech 3rd Semester
- GitHub: [muskanmaddheshiya03-code/FSD-3RDSEM](https://github.com/muskanmaddheshiya03-code/FSD-3RDSEM)
