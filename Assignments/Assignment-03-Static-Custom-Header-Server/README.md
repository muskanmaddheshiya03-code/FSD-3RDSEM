# Assignment 3: Static File & Custom Header Server in Node.js

## Objective
Build a Node.js HTTP server using `http.createServer()` that serves plain text, HTML, and JSON responses with proper HTTP status codes and custom headers.

## Routes
| Method | Route | Operation |
|--------|-------|-----------|
| GET | `/` | Plain text greeting with 200 status code |
| GET | `/about` | Simple HTML page with custom headers |
| GET | `/info` | Server & request metadata in JSON |
| ANY | `/*` | 404 Not Found with error message |

## How to Run
```bash
node server.js
```
Test headers using:
```bash
curl -i http://localhost:3000/
curl -i http://localhost:3000/about
curl -i http://localhost:3000/info
curl -i http://localhost:3000/unknown
```
