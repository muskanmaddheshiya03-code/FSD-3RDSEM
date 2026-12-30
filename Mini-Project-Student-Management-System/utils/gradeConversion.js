// Standard Indian university CGPA <-> Percentage conversion (multiplier 9.5)

function cgpaToPercentage(cgpa, factor = 9.5) {
  const val = Number(cgpa);
  if (Number.isNaN(val) || val < 0 || val > 10) {
    throw new Error('CGPA must be between 0 and 10.');
  }
  return Number(Math.min(100, val * factor).toFixed(2));
}

function percentageToCgpa(percentage, factor = 9.5) {
  const val = Number(percentage);
  if (Number.isNaN(val) || val < 0 || val > 100) {
    throw new Error('Percentage must be between 0 and 100.');
  }
  return Number(Math.min(10, val / factor).toFixed(2));
}

module.exports = { cgpaToPercentage, percentageToCgpa };
