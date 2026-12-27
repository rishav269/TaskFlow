import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

/** CSRF defence in depth: browsers send Origin on cross-site writes. */
export function checkOrigin(req, res, next) {
  const origin = req.get('origin');
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) || !origin) return next();
  const sameHost = origin === `${req.protocol}://${req.get('host')}`;
  if (sameHost || env.clientUrls.includes(origin)) return next();
  next(new AppError(403, 'Origin not allowed'));
}

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => env.isTest,
  message: { message: 'Too many attempts. Please try again in a few minutes.' },
});
