# Experiment 7: MongoDB Installation & Setup (`studentDB.students`)

## Aim
Install MongoDB locally (or use MongoDB Atlas) and create a new database named `studentDB` with a collection `students`.

## Option A: Using Node.js
```bash
cp .env.example .env
npm install
npm start
```

## Option B: Using MongoDB Shell (`mongosh`)
```bash
mongosh < mongosh_commands.js
```
Or run interactively:
```javascript
use studentDB
db.createCollection("students")
show dbs
show collections
```
