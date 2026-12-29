// Equivalent MongoDB Shell (mongosh) commands for Experiment 8
use studentDB

// 1. Insert 5 student records
db.students.insertMany([
  { name: "Muskan", age: 20, course: "B.Tech CSE", email: "muskan@example.com" },
  { name: "Aarav", age: 22, course: "B.Tech IT", email: "aarav@example.com" },
  { name: "Priya", age: 21, course: "B.Tech CSE", email: "priya@example.com" },
  { name: "Rohan", age: 19, course: "B.Tech ECE", email: "rohan@example.com" },
  { name: "Ananya", age: 23, course: "B.Tech AI", email: "ananya@example.com" }
])

// 2. Find all students older than 20
db.students.find({ age: { $gt: 20 } })

// 3. Update a student's age using $set
db.students.updateOne({ name: "Muskan" }, { $set: { age: 21 } })

// 4. Delete one student
db.students.deleteOne({ name: "Rohan" })

// View final documents
db.students.find()
