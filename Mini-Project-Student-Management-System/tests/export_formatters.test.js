const test = require('node:test');
const assert = require('node:assert/strict');
const { formatTimetableCSV, formatFeesCSV } = require('../utils/exportFormatters');

test('formatTimetableCSV formats headers and schedule rows', () => {
  const csv = formatTimetableCSV([
    { day: 'Monday', startTime: '09:00', endTime: '10:00', courseCode: '25CS301', subjectName: 'DSA', faculty: 'Dr. Nair', room: 'CS-101', semester: 3 },
  ]);
  assert.ok(csv.startsWith('"Day","Start Time","End Time"'));
  assert.ok(csv.includes('"25CS301"'));
});

test('formatFeesCSV computes balance due correctly', () => {
  const csv = formatFeesCSV([
    { studentId: '1', semester: 3, tuitionFee: 45000, hostelFee: 0, examFee: 2000, amountPaid: 20000, dueDate: '2027-01-15', status: 'PARTIAL' },
  ]);
  assert.ok(csv.includes('"47000"'));
  assert.ok(csv.includes('"27000"'));
});
