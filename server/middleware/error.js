import { AppError } from '../utils/AppError.js';

export function notFound(req, res, next) {
  next(new AppError(404, 'Route not found'));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let { status = 500, message, details } = err;

  if (err.type === 'entity.parse.failed') [status, message] = [400, 'Request body is not valid JSON'];
  else if (err.code === 11000) [status, message] = [409, 'An account with this email already exists'];
  else if (err.name === 'ValidationError' || err.name === 'CastError') {
    [status, message] = [400, 'Invalid data'];
  } else if (['MongooseServerSelectionError', 'MongoNetworkError'].includes(err.name)) {
    [status, message] = [503, 'Database is unavailable. Please try again shortly'];
  }

  if (status >= 500) console.error(err);
  if (status === 500) message = 'Something went wrong on our side';
  res.status(status).json({ message, ...(details && { details }) });
}
