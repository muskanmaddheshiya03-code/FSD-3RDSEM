const test = require('node:test');
const assert = require('node:assert/strict');
const { validateTimetableEntry, timesOverlap, detectScheduleConflicts } = require('../utils/timetable');

test('validateTimetableEntry accepts valid schedule and rejects bad times', () => {
  assert.equal(
    validateTimetableEntry({
      day: 'Monday',
      startTime: '09:00',
      endTime: '10:00',
      courseCode: '25CS301',
      subjectName: 'DSA',
      faculty: 'Dr. Nair',
      room: 'CS-101',
    }).length,
    0
  );
  assert.ok(
    validateTimetableEntry({
      day: 'Sunday',
      startTime: '11:00',
      endTime: '10:00',
      courseCode: '',
      subjectName: '',
      faculty: '',
      room: '',
    }).length >= 4
  );
});

test('timesOverlap accurately detects overlapping intervals', () => {
  assert.equal(timesOverlap(540, 600, 570, 630), true);
  assert.equal(timesOverlap(540, 600, 600, 660), false);
});

test('detectScheduleConflicts flags room and faculty clashes', () => {
  const existing = [
    { _id: '1', day: 'Monday', startTime: '09:00', endTime: '10:00', courseCode: '25CS301', faculty: 'Dr. Nair', room: 'CS-101' },
  ];
  const clashes = detectScheduleConflicts(
    { day: 'Monday', startTime: '09:30', endTime: '10:30', courseCode: '25CS302', faculty: 'Dr. Nair', room: 'CS-101' },
    existing
  );
  assert.equal(clashes.length, 2);
  assert.deepEqual(clashes.map((c) => c.type), ['ROOM_CONFLICT', 'FACULTY_CONFLICT']);

  const ok = detectScheduleConflicts(
    { day: 'Monday', startTime: '10:00', endTime: '11:00', courseCode: '25CS302', faculty: 'Dr. Nair', room: 'CS-101' },
    existing
  );
  assert.equal(ok.length, 0);
});
