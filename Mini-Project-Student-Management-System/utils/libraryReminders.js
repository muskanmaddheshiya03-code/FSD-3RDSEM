// Library due-date reminder detector (overdue & upcoming within N days)

function findDueReminders(loans, referenceDateStr = new Date().toISOString().slice(0, 10), warningDays = 2) {
  const refTime = new Date(referenceDateStr).getTime();
  const overdue = [];
  const dueSoon = [];

  for (const loan of loans) {
    if (loan.returnedAt) continue;
    const dueTime = new Date(loan.dueDate).getTime();
    if (Number.isNaN(dueTime)) continue;
    const diffDays = Math.round((dueTime - refTime) / 86400000);

    if (diffDays < 0) {
      overdue.push({ ...loan, daysOverdue: Math.abs(diffDays) });
    } else if (diffDays <= warningDays) {
      dueSoon.push({ ...loan, daysRemaining: diffDays });
    }
  }

  return { overdue, dueSoon, totalAlerts: overdue.length + dueSoon.length };
}

module.exports = { findDueReminders };
