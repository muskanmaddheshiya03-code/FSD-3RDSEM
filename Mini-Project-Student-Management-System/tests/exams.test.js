const test = require('node:test');
const assert = require('node:assert/strict');
const { validateExamSchedule } = require('../utils/exams');

test('validateExamSchedule accepts valid exam slot and rejects invalid data', () => {
  assert.equal(
    validateExamSchedule({
      courseCode: '25CS301',
      subjectName: 'DSA',
      examDate: '2027-01-10',
      startTime: '10:00',
      endTime: '13:00',
      room: 'HALL-A',
    }).length,
    0
  );

  assert.ok(
    validateExamSchedule({
      courseCode: '',
      subjectName: 'A',
      examDate: '10-01-2027',
      startTime: '14:00',
      endTime: '12:00',
      room: '',
    }).length >= 4
  );
});
