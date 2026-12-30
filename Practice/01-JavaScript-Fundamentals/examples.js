// Practice 01: JavaScript Fundamentals (ES6+, Array methods, Closures, Destructuring)

const students = [
  { name: 'Muskan', score: 91, branch: 'CSE' },
  { name: 'Aarav', score: 78, branch: 'IT' },
  { name: 'Priya', score: 86, branch: 'CSE' },
  { name: 'Rohan', score: 69, branch: 'ECE' },
];

// Destructuring & arrow functions
const formatStudent = ({ name, score, branch }) => `${name} (${branch}) - ${score}%`;

// Filter + Map + Reduce
const cseToppers = students
  .filter((s) => s.branch === 'CSE' && s.score >= 85)
  .map(formatStudent);

const avgScore = (
  students.reduce((sum, s) => sum + s.score, 0) / students.length
).toFixed(2);

// Closure example
function createCounter(start = 0) {
  let count = start;
  return () => ++count;
}
const nextId = createCounter(100);

console.log('CSE Toppers:', cseToppers);
console.log('Class Average:', avgScore);
console.log('Generated IDs:', nextId(), nextId());
