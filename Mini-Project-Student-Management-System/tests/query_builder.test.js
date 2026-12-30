const test = require('node:test');
const assert = require('node:assert/strict');
const { buildStudentFilter } = require('../utils/queryBuilder');

test('buildStudentFilter builds safe MongoDB filter object', () => {
  assert.deepEqual(buildStudentFilter({ course: 'B.Tech CSE', semester: '3', minCgpa: '8.0' }), {
    course: 'B.Tech CSE',
    semester: 3,
    cgpa: { $gte: 8 },
  });
  assert.deepEqual(buildStudentFilter({ course: 'ALL', semester: '99', minCgpa: '15' }), {});
});
