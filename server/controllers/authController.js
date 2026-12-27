import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const ROUNDS = env.isTest ? 4 : 12;
// Compared against when the email is unknown, so both failures take similar time.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', ROUNDS);

const cookieOptions = () => ({
  httpOnly: true,
  secure: env.cookieSecure,
  sameSite: env.cookieSameSite,
  path: '/',
});

function sendSession(res, status, user) {
  const token = jwt.sign({ sub: user.id, v: user.tokenVersion }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: '7d',
  });
  res.cookie('token', token, { ...cookieOptions(), maxAge: MAX_AGE_MS });
  res.status(status).json({ user: user.toPublic() });
}

export async function register(req, res) {
  const { name, email, password } = res.locals.body;
  if (await User.exists({ email })) throw new AppError(409, 'An account with this email already exists');
  const user = await User.create({ name, email, password: await bcrypt.hash(password, ROUNDS) });
  sendSession(res, 201, user);
}

export async function login(req, res) {
  const { email, password } = res.locals.body;
  const user = await User.findOne({ email }).select('+password +tokenVersion');
  const matches = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
  if (!user || !matches) throw new AppError(401, 'Incorrect email or password');
  sendSession(res, 200, user);
}

export async function logout(req, res) {
  const token = req.cookies?.token;
  if (token) {
    try {
      const { sub, v } = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
      await User.updateOne({ _id: sub, tokenVersion: v }, { $inc: { tokenVersion: 1 } });
    } catch (err) {
      if (!(err instanceof jwt.JsonWebTokenError)) throw err;
    }
  }
  res.clearCookie('token', cookieOptions());
  res.status(204).end();
}

export function me(req, res) {
  res.json({ user: req.user.toPublic() });
}
