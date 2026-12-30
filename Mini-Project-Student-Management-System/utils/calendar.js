// Academic calendar working-day calculator (excludes Sundays and holidays)

function countWorkingDays(startDateStr, endDateStr, holidayDates = []) {
  const start = new Date(`${startDateStr}T00:00:00Z`);
  const end = new Date(`${endDateStr}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return 0;
  }
  const holidaySet = new Set(holidayDates);
  let count = 0;

  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const iso = d.toISOString().slice(0, 10);
    if (d.getUTCDay() === 0) continue; // Sunday
    if (holidaySet.has(iso)) continue;
    count += 1;
  }
  return count;
}

module.exports = { countWorkingDays };
