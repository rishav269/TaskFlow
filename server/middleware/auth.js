import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export async function requireAuth(req, res, next) {
  const token = req.cookies?.token;
  if (!token) throw new AppError(401, 'Please log in to continue');

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new AppError(401, 'Your session has expired. Please log in again');
  }

  const user = await User.findById(payload.sub).select('+tokenVersion');
  if (!user || user.tokenVersion !== payload.v) {
    throw new AppError(401, 'Your session has expired. Please log in again');
  }
  req.user = user;
  next();
}
