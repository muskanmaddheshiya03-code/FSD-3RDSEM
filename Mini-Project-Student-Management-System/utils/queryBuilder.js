// Safe MongoDB filter builder from HTTP query parameters

function buildStudentFilter(query = {}) {
  const filter = {};
  if (query.course && query.course !== 'ALL') {
    filter.course = String(query.course).trim();
  }
  if (query.semester !== undefined && query.semester !== '') {
    const sem = Number(query.semester);
    if (Number.isInteger(sem) && sem >= 1 && sem <= 8) filter.semester = sem;
  }
  if (query.minCgpa !== undefined && query.minCgpa !== '') {
    const min = Number(query.minCgpa);
    if (!Number.isNaN(min) && min >= 0 && min <= 10) {
      filter.cgpa = { $gte: min };
    }
  }
  return filter;
}

module.exports = { buildStudentFilter };
