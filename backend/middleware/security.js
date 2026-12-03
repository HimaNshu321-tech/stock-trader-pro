const ipHitStore = new Map();

function cleanIp(req) {
  return (
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.socket?.remoteAddress ||
    'unknown'
  );
}

export function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.removeHeader('X-Powered-By');
  next();
}

export function apiLimiter(req, res, next) {
  const ip = cleanIp(req);
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxReq = 240;

  const entry = ipHitStore.get(ip) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  entry.count += 1;
  ipHitStore.set(ip, entry);

  if (entry.count > maxReq) {
    return res.status(429).json({ error: 'Too many requests. Please slow down.' });
  }
  next();
}

export function authLimiter(req, res, next) {
  const ip = `auth_${cleanIp(req)}`;
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxAttempts = 20;

  const entry = ipHitStore.get(ip) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  entry.count += 1;
  ipHitStore.set(ip, entry);

  if (entry.count > maxAttempts) {
    return res
      .status(429)
      .json({ error: 'Too many authentication attempts. Try again in 15 minutes.' });
  }
  next();
}

export function sanitizeInputs(req, res, next) {
  const scrub = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    for (const key of Object.keys(obj)) {
      if (key.startsWith('$') || key.includes('.')) {
        delete obj[key];
      } else if (typeof obj[key] === 'string') {
        obj[key] = obj[key].replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '').trim();
      } else if (typeof obj[key] === 'object') {
        scrub(obj[key]);
      }
    }
  };
  scrub(req.body);
  scrub(req.query);
  next();
}

export function validateRegistrationSecurity(req, res, next) {
  const { name, email, password } = req.body || {};
  if (!name || name.trim().length < 2) {
    return res.status(400).json({ error: 'Full name must be at least 2 characters.' });
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email.trim())) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }
  next();
}

export function validateTradeSecurity(req, res, next) {
  const { side, symbol, qty } = req.body || {};
  if (!['BUY', 'SELL'].includes(side)) {
    return res.status(400).json({ error: 'Invalid trade side (must be BUY or SELL).' });
  }
  if (!symbol || typeof symbol !== 'string') {
    return res.status(400).json({ error: 'Valid stock symbol is required.' });
  }
  const numQty = Number(qty);
  if (!Number.isInteger(numQty) || numQty <= 0 || numQty > 100000) {
    return res.status(400).json({ error: 'Quantity must be between 1 and 1,00,000.' });
  }
  next();
}