// Safe YYYY-MM-DD query date range parser

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function parseDateRange(fromStr, toStr) {
  const from = fromStr && ISO_DATE_RE.test(fromStr) ? fromStr : null;
  const to = toStr && ISO_DATE_RE.test(toStr) ? toStr : null;

  if (from && to && from > to) {
    return { valid: false, error: '"from" date cannot be after "to" date.', from: null, to: null };
  }
  return { valid: true, error: null, from, to };
}

module.exports = { parseDateRange, ISO_DATE_RE };
