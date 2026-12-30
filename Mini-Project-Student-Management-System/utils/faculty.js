// Faculty weekly teaching workload calculator

const { toMinutes } = require('./timetable');

function calculateFacultyHours(facultyName, timetableEntries) {
  const target = String(facultyName || '').trim().toLowerCase();
  let totalMinutes = 0;
  let classes = 0;

  for (const entry of timetableEntries) {
    if (String(entry.faculty || '').trim().toLowerCase() !== target) continue;
    const start = toMinutes(entry.startTime);
    const end = toMinutes(entry.endTime);
    if (start !== null && end !== null && end > start) {
      totalMinutes += end - start;
      classes += 1;
    }
  }

  return {
    faculty: facultyName,
    classes,
    totalHours: Number((totalMinutes / 60).toFixed(2)),
  };
}

function isOverloaded(assignedHours, maxWeeklyHours = 18) {
  return Number(assignedHours) > Number(maxWeeklyHours);
}

module.exports = { calculateFacultyHours, isOverloaded };
