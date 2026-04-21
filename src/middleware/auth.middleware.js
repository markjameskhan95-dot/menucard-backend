import { User } from '../models/index.js';
import { verifyAccessToken } from '../lib/jwt.js';
import { asyncHandler, AppError } from '../lib/asyncHandler.js';

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.access_token;
  if (!token) throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    throw new AppError('Access token expired or invalid', 401, 'TOKEN_INVALID');
  }

  const user = await User.findOne({ _id: payload.userId, deletedAt: null });
  if (!user || !user.isActive) {
    throw new AppError('Account not found or inactive', 401, 'ACCOUNT_INACTIVE');
  }

  req.user = user;
  next();
});
