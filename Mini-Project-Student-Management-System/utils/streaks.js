// Computes consecutive Present/Late attendance streak for a student

function computeAttendanceStreak(records) {
  const sorted = [...(records || [])].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  let current = 0;
  let longest = 0;

  for (const r of sorted) {
    if (r.status === 'Present' || r.status === 'Late') {
      current += 1;
      if (current > longest) longest = current;
    } else {
      current = 0;
    }
  }

  return { currentStreak: current, longestStreak: longest };
}

module.exports = { computeAttendanceStreak };
