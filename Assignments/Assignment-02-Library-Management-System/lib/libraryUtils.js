// Pure helpers for Library Management System (borrow/return, late fines, stats)

const DAILY_FINE_INR = 10;

function daysBetween(startDateStr, endDateStr) {
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  const diffMs = end.getTime() - start.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

function calculateLateFine(dueDateStr, returnDateStr, ratePerDay = DAILY_FINE_INR) {
  const overdueDays = daysBetween(dueDateStr, returnDateStr);
  return {
    overdueDays,
    fineAmount: overdueDays * ratePerDay,
  };
}

function computeLibraryStats(books, members, transactions) {
  const totalBooks = books.length;
  const availableBooks = books.filter((b) => b.status === 'Available').length;
  const issuedBooks = totalBooks - availableBooks;
  const activeLoans = transactions.filter((t) => !t.returnedAt).length;
  const totalFines = transactions.reduce((sum, t) => sum + Number(t.fineAmount || 0), 0);

  const genreCounts = {};
  for (const b of books) {
    const g = b.genre || 'General';
    genreCounts[g] = (genreCounts[g] || 0) + 1;
  }

  return {
    totalBooks,
    availableBooks,
    issuedBooks,
    totalMembers: members.length,
    activeLoans,
    totalFines,
    genreCounts,
  };
}

function validateBookInput(body, isUpdate = false) {
  const errors = [];
  if (!isUpdate || body.title !== undefined) {
    if (!body.title || String(body.title).trim().length < 2) {
      errors.push('Title must be at least 2 characters.');
    }
  }
  if (!isUpdate || body.author !== undefined) {
    if (!body.author || String(body.author).trim().length < 2) {
      errors.push('Author must be at least 2 characters.');
    }
  }
  if (body.year !== undefined) {
    const yr = Number(body.year);
    if (Number.isNaN(yr) || yr < 1500 || yr > 2100) {
      errors.push('Year must be between 1500 and 2100.');
    }
  }
  if (body.status !== undefined && !['Available', 'Issued'].includes(body.status)) {
    errors.push('Status must be Available or Issued.');
  }
  return errors;
}

module.exports = {
  DAILY_FINE_INR,
  daysBetween,
  calculateLateFine,
  computeLibraryStats,
  validateBookInput,
};
