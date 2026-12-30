// Quoted-field aware CSV line parser (no external dependency)

function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  const str = String(line || '');

  for (let i = 0; i < str.length; i += 1) {
    const ch = str[i];
    if (ch === '"') {
      if (inQuotes && str[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

module.exports = { parseCsvLine };
