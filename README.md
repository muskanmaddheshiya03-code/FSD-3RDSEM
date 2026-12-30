# FSD Workshop-I (25VA351) — 3rd Semester Repository

Complete collection of **10 Lab Experiments**, **5 Assignments**, and **1 Full Stack Mini Project** for **B.Tech III Semester — FSD Workshop-I (25VA351)**.

## Repository Structure

### Lab Experiments (`Experiments/`)
| Exp | Topic | Path |
|-----|-------|------|
| 01 | EventEmitter, DOM-like events & Event Loop visualization | [`Experiments/Exp-01-EventEmitter-EventLoop`](./Experiments/Exp-01-EventEmitter-EventLoop) |
| 02 | CRUD operations on files using `fs` module | [`Experiments/Exp-02-FS-CRUD`](./Experiments/Exp-02-FS-CRUD) |
| 03 | Basic HTTP server using `http.createServer()` | [`Experiments/Exp-03-Basic-HTTP-Server`](./Experiments/Exp-03-Basic-HTTP-Server) |
| 04 | Basic GraphQL API using `express-graphql` | [`Experiments/Exp-04-Basic-GraphQL-API`](./Experiments/Exp-04-Basic-GraphQL-API) |
| 05 | GET, POST, PUT, DELETE routes in Node.js | [`Experiments/Exp-05-HTTP-CRUD-Routes`](./Experiments/Exp-05-HTTP-CRUD-Routes) |
| 06 | Express.js server serving HTML files via `fs` | [`Experiments/Exp-06-Express-HTML-Routes`](./Experiments/Exp-06-Express-HTML-Routes) |
| 07 | MongoDB setup (`studentDB.students`) | [`Experiments/Exp-07-MongoDB-Setup`](./Experiments/Exp-07-MongoDB-Setup) |
| 08 | MongoDB CRUD operations (`$gt`, `$set`, delete) | [`Experiments/Exp-08-MongoDB-CRUD`](./Experiments/Exp-08-MongoDB-CRUD) |
| 09 | Express & MongoDB REST API (`/students`) | [`Experiments/Exp-09-Express-MongoDB-REST-API`](./Experiments/Exp-09-Express-MongoDB-REST-API) |
| 10 | GitHub Submission Guide (`README.md`, `.gitignore`, MVC) | [`Experiments/Exp-10-GitHub-Submission-Guide`](./Experiments/Exp-10-GitHub-Submission-Guide) |

### Assignments (`Assignments/`)
| # | Title | Path |
|---|-------|------|
| 01 | Product Management REST API | [`Assignments/Assignment-01-Product-Management-API`](./Assignments/Assignment-01-Product-Management-API) |
| 02 | Library Management System (Full Stack Web App) | [`Assignments/Assignment-02-Library-Management-System`](./Assignments/Assignment-02-Library-Management-System) |
| 03 | Static File & Custom Header Server in Node.js | [`Assignments/Assignment-03-Static-Custom-Header-Server`](./Assignments/Assignment-03-Static-Custom-Header-Server) |
| 04 | Railway Ticket Booking GraphQL API | [`Assignments/Assignment-04-Railway-GraphQL-API`](./Assignments/Assignment-04-Railway-GraphQL-API) |
| 05 | Student Records REST API with MongoDB (MVC) | [`Assignments/Assignment-05-Student-Records-MongoDB-API`](./Assignments/Assignment-05-Student-Records-MongoDB-API) |

### Mini Project (`Mini-Project-Student-Management-System/`)
- **CampusTrack — Smart Student Management System (SMS)**
  - Modern full-stack web app (HTML5, CSS3, JS, Node.js, Express.js, MongoDB/Mongoose)
  - Live dashboard stats, CRUD operations, search & course filter
  - Automatic MongoDB persistence with graceful In-Memory fallback
  - Includes `Dockerfile` and `.env.example`

## Quick Start
Navigate into any folder and run:
```bash
# For pure Node.js experiments/assignments (Exp 1, 2, 3, 5 & Assignment 3)
node index.js   # or node server.js

# For Express / GraphQL / MongoDB projects
npm install
npm start
```

## Testing & Viva Prep
- Every HTTP/REST/GraphQL project includes ready-to-run **`requests.http`** (VS Code REST Client), **`queries.graphql`**, or **`postman_collection.json`** files.
- Sample execution outputs are included in **`OUTPUT.md`** files across experiments.
- See [`VIVA_QUESTIONS.md`](./VIVA_QUESTIONS.md) for quick FSD Workshop-I viva preparation.

## Certificates
- **MongoDB (Unstop)** — [`Certificates/Unstop-MongoDB-Certificate.pdf`](./Certificates/Unstop-MongoDB-Certificate.pdf)

## Author
- **Muskan Maddheshiya** — B.Tech 3rd Semester
- GitHub: [FSD-3RDSEM](https://github.com/muskanmaddheshiya03-code/FSD-3RDSEM)
