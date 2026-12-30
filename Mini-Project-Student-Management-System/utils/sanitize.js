// Safe filename sanitizer to prevent path traversal on uploads/exports

function sanitizeFilename(input, fallback = 'file') {
  const base = String(input || '')
    .replace(/[/\\]+/g, '')
    .replace(/\.\.+/g, '')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);

  return base || fallback;
}

module.exports = { sanitizeFilename };
