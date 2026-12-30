// Password strength checker for user registration

function checkPasswordStrength(password) {
  const pwd = String(password || '');
  const checks = {
    minLength: pwd.length >= 8,
    hasUpper: /[A-Z]/.test(pwd),
    hasLower: /[a-z]/.test(pwd),
    hasNumber: /\d/.test(pwd),
    hasSymbol: /[^A-Za-z0-9]/.test(pwd),
  };

  const score = Object.values(checks).filter(Boolean).length;
  const level = score >= 5 ? 'strong' : score >= 3 ? 'medium' : 'weak';

  return { valid: checks.minLength && score >= 3, score, level, checks };
}

module.exports = { checkPasswordStrength };
