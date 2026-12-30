# Practice 07: MongoDB & Mongoose Cheat Sheet

```javascript
// Find with filter & projection
db.students.find({ age: { $gt: 20 } }, { name: 1, course: 1, _id: 0 })

// Sort & limit
db.students.find().sort({ age: -1 }).limit(3)

// Update single field with $set
db.students.updateOne({ name: "Muskan" }, { $set: { age: 21 } })

// Increment numeric field with $inc
db.students.updateOne({ name: "Muskan" }, { $inc: { semester: 1 } })

// Aggregation: count students per course
db.students.aggregate([
  { $group: { _id: "$course", totalStudents: { $sum: 1 } } },
  { $sort: { totalStudents: -1 } }
])
```
