# Experiment 12: Student Management System (React + Express + MongoDB)

## Aim
Build a full-stack Student Management System using **React**, **Express.js**, and **MongoDB**, containerize it with **Docker**, and prepare it for **Render** deployment.

## Local Development
### Backend
```bash
cd backend
npm install
npm start
```
Runs at `http://localhost:5012` (uses MongoDB if reachable, otherwise automatic in-memory fallback).

### Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Runs at `http://localhost:5173`.

## Docker Compose
```bash
docker compose up --build
```

## Render Deployment
A ready-to-use `render.yaml` blueprint is included. Connect this GitHub repository on [Render](https://render.com), select **Blueprint**, and set `MONGO_URI` and `VITE_API_URL` environment variables. *(Not deployed yet — blueprint config only.)*
