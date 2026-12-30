// Monthly attendance aggregation and correction log helper

function computeMonthlyAttendance(records, yearMonth) {
  const prefix = String(yearMonth || '').trim();
  const filtered = prefix ? records.filter((r) => String(r.date || '').startsWith(prefix)) : records;

  const totals = { yearMonth: prefix || 'ALL', total: filtered.length, present: 0, late: 0, absent: 0, percentage: 100 };
  for (const r of filtered) {
    if (r.status === 'Present') totals.present += 1;
    else if (r.status === 'Late') totals.late += 1;
    else if (r.status === 'Absent') totals.absent += 1;
  }
  if (totals.total > 0) {
    const weighted = totals.present + totals.late * 0.75;
    totals.percentage = Number(((weighted / totals.total) * 100).toFixed(1));
  }
  return totals;
}

function buildCorrectionRecord({ studentId, date, previousStatus, newStatus, reason, correctedBy = 'admin' }) {
  if (!studentId || !date || !previousStatus || !newStatus || !reason) {
    throw new Error('All correction fields (studentId, date, previousStatus, newStatus, reason) are required.');
  }
  if (previousStatus === newStatus) {
    throw new Error('newStatus must differ from previousStatus.');
  }
  return {
    studentId: String(studentId),
    date: String(date),
    previousStatus,
    newStatus,
    reason: String(reason).trim(),
    correctedBy: String(correctedBy).trim(),
  };
}

module.exports = { computeMonthlyAttendance, buildCorrectionRecord };
