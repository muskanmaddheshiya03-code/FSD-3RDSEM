// Student ID card payload formatter for printable cards

function formatStudentIdCard(student, institution = 'CampusTrack Institute of Technology') {
  if (!student || !student.rollNo || !student.name) {
    throw new Error('student with rollNo and name is required.');
  }
  const year = new Date().getFullYear();
  return {
    institution,
    cardNumber: `ID-${String(student.rollNo).toUpperCase()}`,
    name: String(student.name).trim(),
    rollNo: String(student.rollNo).toUpperCase(),
    course: student.course || 'B.Tech',
    semester: student.semester || 1,
    email: student.email || '',
    validFrom: `${year}-07-01`,
    validUntil: `${year + 1}-06-30`,
  };
}

module.exports = { formatStudentIdCard };
