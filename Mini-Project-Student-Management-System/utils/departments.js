// Department validation and capacity utilization helpers

function validateDepartment(body) {
  const errors = [];
  if (!body?.code || String(body.code).trim().length < 2) {
    errors.push('Department code must be at least 2 characters.');
  }
  if (!body?.name || String(body.name).trim().length < 3) {
    errors.push('Department name must be at least 3 characters.');
  }
  if (body?.intakeCapacity !== undefined) {
    const cap = Number(body.intakeCapacity);
    if (!Number.isInteger(cap) || cap < 1 || cap > 500) {
      errors.push('intakeCapacity must be an integer between 1 and 500.');
    }
  }
  return errors;
}

function computeUtilization(enrolledCount, intakeCapacity) {
  const cap = Number(intakeCapacity) || 0;
  const enrolled = Math.max(0, Number(enrolledCount) || 0);
  if (cap <= 0) return { enrolled, intakeCapacity: 0, percentage: 0, seatsRemaining: 0 };
  return {
    enrolled,
    intakeCapacity: cap,
    percentage: Number(((enrolled / cap) * 100).toFixed(1)),
    seatsRemaining: Math.max(0, cap - enrolled),
  };
}

module.exports = { validateDepartment, computeUtilization };
