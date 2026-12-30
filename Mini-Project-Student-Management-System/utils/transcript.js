// Academic transcript builder across multiple semesters

const { calculateCumulativeCGPA } = require('./cgpa');

function buildTranscript(student, semesterReports) {
  const summaries = (semesterReports || []).map((rep) => ({
    semester: rep.semester,
    credits: Number(rep.totalCredits || 0),
    sgpa: Number(rep.sgpa || 0),
    resultStatus: rep.resultStatus || 'PENDING',
  }));
  const cumulative = calculateCumulativeCGPA(summaries);
  const allPassed = summaries.length > 0 && summaries.every((s) => s.resultStatus === 'PASS');

  return {
    generatedAt: new Date().toISOString(),
    student: {
      name: student.name,
      rollNo: student.rollNo,
      course: student.course,
    },
    semesters: summaries,
    totalCreditsEarned: cumulative.totalCredits,
    cgpa: cumulative.cgpa,
    overallStatus: summaries.length === 0 ? 'PENDING' : allPassed ? 'PASS' : 'IN_PROGRESS',
  };
}

module.exports = { buildTranscript };
