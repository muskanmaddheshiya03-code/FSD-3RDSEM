// Validation helpers for Students, Courses, Attendance, and SGPA inputs

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ATTENDANCE_STATUS = new Set(['Present', 'Absent', 'Late']);

function validateStudentPayload(body, isUpdate = false) {
  const errors = [];

  if (!isUpdate || body.name !== undefined) {
    if (!body.name || String(body.name).trim().length < 2) {
      errors.push('Name must be at least 2 characters.');
    }
  }
  if (!isUpdate || body.rollNo !== undefined) {
    if (!body.rollNo || String(body.rollNo).trim().length < 3) {
      errors.push('Roll No must be at least 3 characters.');
    }
  }
  if (!isUpdate || body.email !== undefined) {
    if (!body.email || !EMAIL_RE.test(String(body.email).trim())) {
      errors.push('A valid email address is required.');
    }
  }
  if (!isUpdate || body.course !== undefined) {
    if (!body.course || String(body.course).trim().length < 2) {
      errors.push('Course name is required.');
    }
  }
  if (body.semester !== undefined) {
    const sem = Number(body.semester);
    if (!Number.isInteger(sem) || sem < 1 || sem > 8) {
      errors.push('Semester must be an integer between 1 and 8.');
    }
  }
  if (body.age !== undefined) {
    const age = Number(body.age);
    if (Number.isNaN(age) || age < 16 || age > 60) {
      errors.push('Age must be between 16 and 60.');
    }
  }
  if (body.cgpa !== undefined) {
    const cgpa = Number(body.cgpa);
    if (Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10) {
      errors.push('CGPA must be between 0 and 10.');
    }
  }

  return errors;
}

function validateCoursePayload(body, isUpdate = false) {
  const errors = [];
  if (!isUpdate || body.code !== undefined) {
    if (!body.code || String(body.code).trim().length < 2) {
      errors.push('Course code is required.');
    }
  }
  if (!isUpdate || body.name !== undefined) {
    if (!body.name || String(body.name).trim().length < 3) {
      errors.push('Course name must be at least 3 characters.');
    }
  }
  if (body.credits !== undefined) {
    const credits = Number(body.credits);
    if (Number.isNaN(credits) || credits < 1 || credits > 10) {
      errors.push('Credits must be between 1 and 10.');
    }
  }
  if (body.semester !== undefined) {
    const sem = Number(body.semester);
    if (!Number.isInteger(sem) || sem < 1 || sem > 8) {
      errors.push('Semester must be an integer between 1 and 8.');
    }
  }
  return errors;
}

function validateAttendanceRecord(record) {
  const errors = [];
  if (!record || !record.studentId) {
    errors.push('studentId is required.');
  }
  if (!record || !VALID_ATTENDANCE_STATUS.has(record.status)) {
    errors.push('status must be Present, Absent, or Late.');
  }
  if (record && record.date && !/^\d{4}-\d{2}-\d{2}$/.test(record.date)) {
    errors.push('date must use YYYY-MM-DD format.');
  }
  return errors;
}

module.exports = {
  validateStudentPayload,
  validateCoursePayload,
  validateAttendanceRecord,
  VALID_ATTENDANCE_STATUS,
};
