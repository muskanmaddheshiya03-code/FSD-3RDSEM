// Pure fee calculation, receipt numbering, and pending fee summary helpers
// Note: Records offline/administrative payments only (no live payment gateway).

function computeTotalFee(record) {
  return (
    Number(record.tuitionFee || 0) +
    Number(record.hostelFee || 0) +
    Number(record.examFee || 0)
  );
}

function resolveFeeStatus(totalFee, amountPaid) {
  if (amountPaid >= totalFee && totalFee > 0) return 'PAID';
  if (amountPaid > 0 && amountPaid < totalFee) return 'PARTIAL';
  return 'PENDING';
}

function validateFeePayload(body) {
  const errors = [];
  if (!body || !body.studentId) errors.push('studentId is required.');
  const sem = Number(body?.semester);
  if (!Number.isInteger(sem) || sem < 1 || sem > 8) errors.push('semester must be 1–8.');
  for (const field of ['tuitionFee', 'hostelFee', 'examFee', 'amountPaid']) {
    if (body[field] !== undefined) {
      const val = Number(body[field]);
      if (Number.isNaN(val) || val < 0) errors.push(`${field} must be a non-negative number.`);
    }
  }
  if (!body?.dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(String(body.dueDate))) {
    errors.push('dueDate must use YYYY-MM-DD format.');
  }
  return errors;
}

function computeFeeSummary(records) {
  let totalBilled = 0;
  let totalCollected = 0;
  let paidCount = 0;
  let partialCount = 0;
  let pendingCount = 0;

  for (const rec of records) {
    const billed = computeTotalFee(rec);
    const paid = Number(rec.amountPaid || 0);
    totalBilled += billed;
    totalCollected += paid;
    const status = resolveFeeStatus(billed, paid);
    if (status === 'PAID') paidCount += 1;
    else if (status === 'PARTIAL') partialCount += 1;
    else pendingCount += 1;
  }

  return {
    totalRecords: records.length,
    totalBilled,
    totalCollected,
    totalPending: Math.max(0, totalBilled - totalCollected),
    paidCount,
    partialCount,
    pendingCount,
  };
}

function generateReceiptNumber(seq) {
  const year = new Date().getFullYear();
  return `RCP-${year}-${String(seq).padStart(4, '0')}`;
}

module.exports = {
  computeTotalFee,
  resolveFeeStatus,
  validateFeePayload,
  computeFeeSummary,
  generateReceiptNumber,
};
