// Pure analytics & SGPA calculation utilities

function getGradeLabel(cgpa) {
  const score = Number(cgpa || 0);
  if (score >= 9.0) return 'O (Outstanding)';
  if (score >= 8.0) return 'A+ (Excellent)';
  if (score >= 7.0) return 'A (Very Good)';
  if (score >= 6.0) return 'B+ (Good)';
  if (score >= 5.0) return 'B (Average)';
  return 'C (Needs Focus)';
}

function computeGradeDistribution(students) {
  const buckets = {
    '9.0 – 10.0': 0,
    '8.0 – 8.99': 0,
    '7.0 – 7.99': 0,
    '6.0 – 6.99': 0,
    'Below 6.0': 0,
  };
  for (const s of students) {
    const cgpa = Number(s.cgpa || 0);
    if (cgpa >= 9) buckets['9.0 – 10.0'] += 1;
    else if (cgpa >= 8) buckets['8.0 – 8.99'] += 1;
    else if (cgpa >= 7) buckets['7.0 – 7.99'] += 1;
    else if (cgpa >= 6) buckets['6.0 – 6.99'] += 1;
    else buckets['Below 6.0'] += 1;
  }
  return buckets;
}

function computeCourseBreakdown(students) {
  const counts = {};
  for (const s of students) {
    const key = s.course || 'Unassigned';
    counts[key] = (counts[key] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([course, count]) => ({ course, count }))
    .sort((a, b) => b.count - a.count);
}

function computeAttendanceSummary(students, attendanceRecords) {
  const byStudent = new Map();
  for (const s of students) {
    byStudent.set(String(s._id), {
      studentId: String(s._id),
      rollNo: s.rollNo,
      name: s.name,
      course: s.course,
      present: 0,
      late: 0,
      absent: 0,
      total: 0,
      percentage: 100,
      atRisk: false,
    });
  }

  for (const rec of attendanceRecords) {
    const entry = byStudent.get(String(rec.studentId));
    if (!entry) continue;
    entry.total += 1;
    if (rec.status === 'Present') entry.present += 1;
    else if (rec.status === 'Late') entry.late += 1;
    else entry.absent += 1;
  }

  const summaries = [];
  for (const entry of byStudent.values()) {
    if (entry.total > 0) {
      // Late counts as 0.75 attendance weight
      const weighted = entry.present + entry.late * 0.75;
      entry.percentage = Number(((weighted / entry.total) * 100).toFixed(1));
      entry.atRisk = entry.percentage < 75;
    }
    summaries.push(entry);
  }
  return summaries.sort((a, b) => a.percentage - b.percentage);
}

function calculateSGPA(subjects) {
  if (!Array.isArray(subjects) || subjects.length === 0) {
    return { sgpa: 0, totalCredits: 0, grade: getGradeLabel(0) };
  }
  let totalCredits = 0;
  let weightedSum = 0;

  for (const item of subjects) {
    const credits = Number(item.credits);
    const gp = Number(item.gradePoint);
    if (Number.isNaN(credits) || Number.isNaN(gp) || credits <= 0 || gp < 0 || gp > 10) {
      continue;
    }
    totalCredits += credits;
    weightedSum += credits * gp;
  }

  const sgpa = totalCredits > 0 ? Number((weightedSum / totalCredits).toFixed(2)) : 0;
  return { sgpa, totalCredits, grade: getGradeLabel(sgpa) };
}

module.exports = {
  getGradeLabel,
  computeGradeDistribution,
  computeCourseBreakdown,
  computeAttendanceSummary,
  calculateSGPA,
};
