// Consolidated CSV & JSON report builders for Module 9 (Report Management)

function escapeCsvCell(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

function toCSV(headers, rows) {
  const headLine = headers.map(escapeCsvCell).join(',');
  const dataLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return [headLine, ...dataLines].join('\n');
}

function buildReportPayload(type, data) {
  const generatedAt = new Date().toISOString();

  if (type === 'students') {
    const headers = ['Roll No', 'Name', 'Email', 'Program', 'Semester', 'Age', 'CGPA'];
    const rows = data.students.map((s) => [s.rollNo, s.name, s.email, s.course, s.semester, s.age, s.cgpa]);
    return { type, title: 'Student Enrollment Report', generatedAt, count: rows.length, headers, rows, csv: toCSV(headers, rows) };
  }

  if (type === 'attendance') {
    const headers = ['Roll No', 'Name', 'Program', 'Present', 'Late', 'Absent', 'Percentage', 'At Risk'];
    const rows = data.attendanceSummary.map((a) => [
      a.rollNo,
      a.name,
      a.course,
      a.present,
      a.late,
      a.absent,
      `${a.percentage}%`,
      a.atRisk ? 'YES' : 'NO',
    ]);
    return { type, title: 'Attendance Summary Report', generatedAt, count: rows.length, headers, rows, csv: toCSV(headers, rows) };
  }

  if (type === 'fees') {
    const headers = ['Student ID', 'Semester', 'Tuition', 'Hostel', 'Exam', 'Paid', 'Status', 'Due Date'];
    const rows = data.fees.map((f) => [
      f.studentId,
      f.semester,
      f.tuitionFee,
      f.hostelFee,
      f.examFee,
      f.amountPaid,
      f.status,
      f.dueDate,
    ]);
    return { type, title: 'Fee Status Report', generatedAt, count: rows.length, headers, rows, csv: toCSV(headers, rows) };
  }

  if (type === 'library') {
    const headers = ['Title', 'Author', 'Category', 'Total Copies', 'Available'];
    const rows = data.books.map((b) => [b.title, b.author, b.category, b.totalCopies, b.availableCopies]);
    return { type, title: 'Library Inventory Report', generatedAt, count: rows.length, headers, rows, csv: toCSV(headers, rows) };
  }

  if (type === 'marks') {
    const headers = ['Student ID', 'Course Code', 'Subject', 'Exam Type', 'Marks', 'Max', 'Grade', 'GP'];
    const rows = data.marks.map((m) => [
      m.studentId,
      m.courseCode,
      m.subjectName,
      m.examType,
      m.marksObtained,
      m.maxMarks,
      m.grade,
      m.gradePoint,
    ]);
    return { type, title: 'Academic Marks Report', generatedAt, count: rows.length, headers, rows, csv: toCSV(headers, rows) };
  }

  return null;
}

module.exports = { escapeCsvCell, toCSV, buildReportPayload };
