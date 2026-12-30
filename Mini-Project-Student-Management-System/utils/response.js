// Consistent API JSON response envelope helpers

function ok(data, message = null, meta = null) {
  const payload = { success: true, data };
  if (message) payload.message = message;
  if (meta) payload.meta = meta;
  return payload;
}

function fail(message, errors = null) {
  const payload = { success: false, message };
  if (Array.isArray(errors) && errors.length) payload.errors = errors;
  return payload;
}

module.exports = { ok, fail };
