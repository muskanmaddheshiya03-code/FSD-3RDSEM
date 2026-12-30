// Cumulative CGPA calculation across multiple semesters

function calculateCumulativeCGPA(semesters) {
  if (!Array.isArray(semesters) || semesters.length === 0) {
    return { cgpa: 0, totalCredits: 0, semesterCount: 0 };
  }

  let totalCredits = 0;
  let weightedSum = 0;
  let semesterCount = 0;

  for (const sem of semesters) {
    const credits = Number(sem.credits);
    const sgpa = Number(sem.sgpa);
    if (Number.isNaN(credits) || Number.isNaN(sgpa) || credits <= 0 || sgpa < 0 || sgpa > 10) {
      continue;
    }
    totalCredits += credits;
    weightedSum += credits * sgpa;
    semesterCount += 1;
  }

  const cgpa = totalCredits > 0 ? Number((weightedSum / totalCredits).toFixed(2)) : 0;
  return { cgpa, totalCredits, semesterCount };
}

module.exports = { calculateCumulativeCGPA };
