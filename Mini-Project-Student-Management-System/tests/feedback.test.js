const test = require('node:test');
const assert = require('node:assert/strict');
const { aggregateCourseRatings } = require('../utils/feedback');

test('aggregateCourseRatings averages valid ratings and sorts descending', () => {
  const res = aggregateCourseRatings([
    { courseCode: '25CS301', rating: 5 },
    { courseCode: '25CS301', rating: 4 },
    { courseCode: '25VA351', rating: 5 },
    { courseCode: '25CS301', rating: 9 }, // ignored
  ]);
  assert.deepEqual(res, [
    { courseCode: '25VA351', responses: 1, averageRating: 5 },
    { courseCode: '25CS301', responses: 2, averageRating: 4.5 },
  ]);
});
