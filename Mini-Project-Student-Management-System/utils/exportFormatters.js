// Specialized CSV export formatters for Timetable and Fee Records

const { toCSV } = require('./reports');
const { computeTotalFee } = require('./fees');

function formatTimetableCSV(entries) {
  const headers = ['Day', 'Start Time', 'End Time', 'Course Code', 'Subject', 'Faculty', 'Room', 'Semester'];
  const rows = entries.map((e) => [
    e.day,
    e.startTime,
    e.endTime,
    e.courseCode,
    e.subjectName,
    e.faculty,
    e.room,
    e.semester,
  ]);
  return toCSV(headers, rows);
}

function formatFeesCSV(records) {
  const headers = ['Student ID', 'Semester', 'Total Fee', 'Amount Paid', 'Balance Due', 'Due Date', 'Status'];
  const rows = records.map((r) => {
    const total = computeTotalFee(r);
    const paid = Number(r.amountPaid || 0);
    return [r.studentId, r.semester, total, paid, Math.max(0, total - paid), r.dueDate, r.status];
  });
  return toCSV(headers, rows);
}

module.exports = { formatTimetableCSV, formatFeesCSV };
