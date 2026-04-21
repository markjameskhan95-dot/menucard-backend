import { AppError } from '../lib/asyncHandler.js';

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED'));
    if (!roles.includes(req.user.role)) {
      return next(new AppError('Forbidden', 403, 'FORBIDDEN'));
    }
    next();
  };
}
