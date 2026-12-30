# Experiment 11: Dockerize Node.js + MongoDB Application

## Aim
Write a `Dockerfile` and `docker-compose.yml` to containerize a Node.js + Express + MongoDB application and run it locally.

## Build & Run with Docker Compose
```bash
docker compose up --build
```
Check health endpoint:
```bash
curl http://localhost:5002/health
```

## Build Single Image Manually
```bash
docker build -t fsd-exp11-api .
docker run -p 5002:5002 -e MONGO_URI=mongodb://host.docker.internal:27017/studentDB fsd-exp11-api
```

## Stop & Clean Up
```bash
docker compose down
```
