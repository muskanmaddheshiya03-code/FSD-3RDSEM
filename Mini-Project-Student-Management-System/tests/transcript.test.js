const test = require('node:test');
const assert = require('node:assert/strict');
const { buildTranscript } = require('../utils/transcript');

test('buildTranscript computes cumulative CGPA and PASS status', () => {
  const student = { name: 'Muskan', rollNo: 'CS24001', course: 'B.Tech CSE' };
  const t = buildTranscript(student, [
    { semester: 1, totalCredits: 20, sgpa: 8.5, resultStatus: 'PASS' },
    { semester: 2, totalCredits: 20, sgpa: 9.0, resultStatus: 'PASS' },
  ]);
  assert.equal(t.totalCreditsEarned, 40);
  assert.equal(t.cgpa, 8.75);
  assert.equal(t.overallStatus, 'PASS');
});
