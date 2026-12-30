// Centralized error & 404 middleware

function notFoundHandler(req, res, next) {
  if (req.originalUrl.startsWith('/api')) {
    return res.status(404).json({
      success: false,
      message: `API route not found: ${req.method} ${req.originalUrl}`,
    });
  }
  return next();
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('[ERROR]', err.message);
  const status = err.statusCode || (err.code === 11000 ? 400 : 500);
  const message =
    err.code === 11000
      ? 'Duplicate value detected for a unique field.'
      : err.message || 'Internal Server Error';

  res.status(status).json({
    success: false,
    message,
  });
}

module.exports = { notFoundHandler, errorHandler };
