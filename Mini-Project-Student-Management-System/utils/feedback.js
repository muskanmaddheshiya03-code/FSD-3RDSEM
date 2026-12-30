// Course feedback rating aggregator

function aggregateCourseRatings(entries) {
  const grouped = new Map();

  for (const item of entries) {
    const code = String(item.courseCode || '').toUpperCase();
    const rating = Number(item.rating);
    if (!code || Number.isNaN(rating) || rating < 1 || rating > 5) continue;

    if (!grouped.has(code)) {
      grouped.set(code, { courseCode: code, count: 0, sum: 0 });
    }
    const g = grouped.get(code);
    g.count += 1;
    g.sum += rating;
  }

  return [...grouped.values()]
    .map((g) => ({
      courseCode: g.courseCode,
      responses: g.count,
      averageRating: Number((g.sum / g.count).toFixed(2)),
    }))
    .sort((a, b) => b.averageRating - a.averageRating);
}

module.exports = { aggregateCourseRatings };
