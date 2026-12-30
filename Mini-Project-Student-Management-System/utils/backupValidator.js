// Validates CampusTrack JSON backup snapshots before restore/import

function validateBackupSnapshot(snapshot) {
  const errors = [];
  if (!snapshot || typeof snapshot !== 'object') {
    return { valid: false, errors: ['Snapshot must be a JSON object.'] };
  }
  if (!snapshot.exportedAt || Number.isNaN(new Date(snapshot.exportedAt).getTime())) {
    errors.push('Missing or invalid exportedAt timestamp.');
  }
  if (!snapshot.data || typeof snapshot.data !== 'object') {
    errors.push('Missing data payload object.');
  } else {
    for (const key of ['students', 'courses', 'attendance']) {
      if (!Array.isArray(snapshot.data[key])) {
        errors.push(`data.${key} must be an array.`);
      }
    }
  }
  return { valid: errors.length === 0, errors };
}

module.exports = { validateBackupSnapshot };
