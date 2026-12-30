// Zero-dependency in-memory sliding-window rate limiter middleware

function createRateLimiter({ windowMs = 60 * 1000, maxRequests = 120 } = {}) {
  const hits = new Map();

  return function rateLimiter(req, res, next) {
    if (!req.originalUrl.startsWith('/api')) return next();

    const now = Date.now();
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const timestamps = (hits.get(key) || []).filter((ts) => now - ts < windowMs);

    if (timestamps.length >= maxRequests) {
      const retryAfterSec = Math.ceil((timestamps[0] + windowMs - now) / 1000);
      res.setHeader('Retry-After', String(Math.max(1, retryAfterSec)));
      return res.status(429).json({
        success: false,
        message: 'Too many requests. Please slow down and try again shortly.',
      });
    }

    timestamps.push(now);
    hits.set(key, timestamps);
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxRequests - timestamps.length)));
    next();
  };
}

module.exports = { createRateLimiter };
