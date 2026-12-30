// Pure helpers for Academic Marks, Grade Conversion, and Semester Result Reports

function computeGradeFromScore(marksObtained, maxMarks = 100) {
  const max = Number(maxMarks) || 100;
  const pct = Math.max(0, Math.min(100, (Number(marksObtained) / max) * 100));

  if (pct >= 90) return { percentage: Number(pct.toFixed(1)), grade: 'O', gradePoint: 10 };
  if (pct >= 80) return { percentage: Number(pct.toFixed(1)), grade: 'A+', gradePoint: 9 };
  if (pct >= 70) return { percentage: Number(pct.toFixed(1)), grade: 'A', gradePoint: 8 };
  if (pct >= 60) return { percentage: Number(pct.toFixed(1)), grade: 'B+', gradePoint: 7 };
  if (pct >= 50) return { percentage: Number(pct.toFixed(1)), grade: 'B', gradePoint: 6 };
  if (pct >= 40) return { percentage: Number(pct.toFixed(1)), grade: 'C', gradePoint: 5 };
  return { percentage: Number(pct.toFixed(1)), grade: 'F', gradePoint: 0 };
}

function validateMarkPayload(body) {
  const errors = [];
  if (!body || !body.studentId) errors.push('studentId is required.');
  if (!body || !body.courseCode || String(body.courseCode).trim().length < 2) {
    errors.push('courseCode is required.');
  }
  if (!body || !body.subjectName || String(body.subjectName).trim().length < 2) {
    errors.push('subjectName is required.');
  }
  const obtained = Number(body?.marksObtained);
  const max = Number(body?.maxMarks ?? 100);
  if (Number.isNaN(max) || max <= 0) errors.push('maxMarks must be positive.');
  if (Number.isNaN(obtained) || obtained < 0 || obtained > max) {
    errors.push('marksObtained must be between 0 and maxMarks.');
  }
  const credits = Number(body?.credits ?? 3);
  if (Number.isNaN(credits) || credits < 1 || credits > 10) {
    errors.push('credits must be between 1 and 10.');
  }
  return errors;
}

function buildResultReport(student, markRecords) {
  const totalObtained = markRecords.reduce((sum, m) => sum + Number(m.marksObtained || 0), 0);
  const totalMax = markRecords.reduce((sum, m) => sum + Number(m.maxMarks || 100), 0);
  const overallPercentage = totalMax > 0 ? Number(((totalObtained / totalMax) * 100).toFixed(2)) : 0;

  let totalCredits = 0;
  let weightedPoints = 0;
  let hasFail = false;

  for (const m of markRecords) {
    const cr = Number(m.credits || 3);
    const gp = Number(m.gradePoint || 0);
    if (m.grade === 'F' || gp === 0) hasFail = true;
    totalCredits += cr;
    weightedPoints += cr * gp;
  }

  const sgpa = totalCredits > 0 ? Number((weightedPoints / totalCredits).toFixed(2)) : 0;
  const resultStatus = markRecords.length === 0 ? 'PENDING' : hasFail ? 'FAIL' : 'PASS';

  return {
    studentId: String(student._id),
    studentName: student.name,
    rollNo: student.rollNo,
    course: student.course,
    semester: student.semester,
    subjectsCount: markRecords.length,
    totalObtained,
    totalMax,
    overallPercentage,
    totalCredits,
    sgpa,
    resultStatus,
    subjects: markRecords,
  };
}

module.exports = {
  computeGradeFromScore,
  validateMarkPayload,
  buildResultReport,
};
