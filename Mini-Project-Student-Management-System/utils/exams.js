// Validation helpers for Examination Scheduling

const { toMinutes } = require('./timetable');

function validateExamSchedule(body) {
  const errors = [];
  if (!body?.courseCode || String(body.courseCode).trim().length < 2) {
    errors.push('courseCode is required.');
  }
  if (!body?.subjectName || String(body.subjectName).trim().length < 2) {
    errors.push('subjectName is required.');
  }
  if (!body?.examDate || !/^\d{4}-\d{2}-\d{2}$/.test(String(body.examDate))) {
    errors.push('examDate must use YYYY-MM-DD format.');
  }
  const start = toMinutes(body?.startTime);
  const end = toMinutes(body?.endTime);
  if (start === null || end === null || end <= start) {
    errors.push('Valid startTime and endTime (end after start) are required.');
  }
  if (!body?.room || String(body.room).trim().length < 2) {
    errors.push('room is required.');
  }
  return errors;
}

module.exports = { validateExamSchedule };
