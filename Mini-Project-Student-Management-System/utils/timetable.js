// Pure validation and schedule conflict detection for Timetable Management

const VALID_DAYS = new Set(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

function toMinutes(hhmm) {
  if (!TIME_RE.test(String(hhmm || ''))) return null;
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + m;
}

function validateTimetableEntry(body) {
  const errors = [];
  if (!body || !VALID_DAYS.has(body.day)) {
    errors.push('day must be Monday through Saturday.');
  }
  const start = toMinutes(body?.startTime);
  const end = toMinutes(body?.endTime);
  if (start === null || end === null) {
    errors.push('startTime and endTime must use HH:MM (24-hour) format.');
  } else if (end <= start) {
    errors.push('endTime must be after startTime.');
  }
  if (!body?.courseCode || String(body.courseCode).trim().length < 2) {
    errors.push('courseCode is required.');
  }
  if (!body?.subjectName || String(body.subjectName).trim().length < 2) {
    errors.push('subjectName is required.');
  }
  if (!body?.faculty || String(body.faculty).trim().length < 2) {
    errors.push('faculty is required.');
  }
  if (!body?.room || String(body.room).trim().length < 2) {
    errors.push('room is required.');
  }
  return errors;
}

function timesOverlap(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

function detectScheduleConflicts(candidate, existingEntries, ignoreId = null) {
  const cStart = toMinutes(candidate.startTime);
  const cEnd = toMinutes(candidate.endTime);
  if (cStart === null || cEnd === null) return [];

  const conflicts = [];
  for (const entry of existingEntries) {
    if (ignoreId && String(entry._id) === String(ignoreId)) continue;
    if (entry.day !== candidate.day) continue;

    const eStart = toMinutes(entry.startTime);
    const eEnd = toMinutes(entry.endTime);
    if (eStart === null || eEnd === null) continue;

    if (!timesOverlap(cStart, cEnd, eStart, eEnd)) continue;

    if (String(entry.room).toLowerCase() === String(candidate.room).toLowerCase()) {
      conflicts.push({
        type: 'ROOM_CONFLICT',
        message: `Room ${candidate.room} is already booked on ${candidate.day} (${entry.startTime}-${entry.endTime}) for ${entry.courseCode}.`,
      });
    }
    if (String(entry.faculty).toLowerCase() === String(candidate.faculty).toLowerCase()) {
      conflicts.push({
        type: 'FACULTY_CONFLICT',
        message: `${candidate.faculty} is already teaching ${entry.courseCode} on ${candidate.day} (${entry.startTime}-${entry.endTime}).`,
      });
    }
  }
  return conflicts;
}

module.exports = {
  VALID_DAYS,
  toMinutes,
  validateTimetableEntry,
  timesOverlap,
  detectScheduleConflicts,
};
