import bcrypt from 'bcrypt';
import { User, Session, Plan, Business, Store } from '../models/index.js';
import { signAccessToken, signRefreshToken } from '../lib/jwt.js';
import { AppError } from '../lib/asyncHandler.js';
import { slugifyStore } from './slug.service.js';

const BCRYPT_ROUNDS = 12;

export async function registerBusinessOwner({ name, email, password, businessName }) {
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new AppError('Email already registered', 409, 'EMAIL_IN_USE');

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await User.create({
    email,
    name,
    passwordHash,
    role: 'BUSINESS_OWNER',
    isActive: true,
  });

  const defaultPlan = await Plan.findOne({ isDefault: true });
  if (!defaultPlan) {
    throw new AppError('No default plan configured. Run the seed script.', 500, 'SEED_REQUIRED');
  }

  const business = await Business.create({
    ownerUserId: user._id,
    planId: defaultPlan._id,
    name: businessName || name,
    email,
    status: 'pending',
  });

  const slug = await slugifyStore(businessName || name);
  await Store.create({
    businessId: business._id,
    slug,
    name: businessName || name,
    currency: 'PKR',
    locale: 'en-PK',
    category: 'other',
    isPublished: false,
  });

  return { user, business };
}

export async function login({ email, password, ip, userAgent }) {
  const user = await User.findOne({ email: email.toLowerCase(), deletedAt: null }).select(
    '+passwordHash',
  );
  if (!user || !user.isActive) throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');

  // Always issue a session — `mustChangePassword` is enforced at the UI layer
  // but the user is authenticated and needs cookies to hit `/auth/change-password`.
  const tokens = await issueTokens({ userId: user._id.toString(), role: user.role, ip, userAgent });
  user.lastLoginAt = new Date();
  await user.save();

  return {
    user: user.toJSON(),
    mustChangePassword: user.mustChangePassword,
    ...tokens,
  };
}

export async function issueTokens({ userId, role, ip, userAgent }) {
  const accessToken = signAccessToken({ userId, role });
  const refreshToken = signRefreshToken({ userId, role });
  const tokenHash = await bcrypt.hash(refreshToken, BCRYPT_ROUNDS);

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const session = await Session.create({ userId, tokenHash, ip, userAgent, expiresAt });

  return { accessToken, refreshToken, sessionId: session._id.toString() };
}

export async function rotateRefresh({ userId, role, oldToken, ip, userAgent }) {
  // Find the most recent unrevoked session whose hash matches
  const sessions = await Session.find({
    userId,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  let matched = null;
  for (const s of sessions) {
    // eslint-disable-next-line no-await-in-loop
    const ok = await bcrypt.compare(oldToken, s.tokenHash);
    if (ok) {
      matched = s;
      break;
    }
  }
  if (!matched) throw new AppError('Refresh token not recognized', 401, 'REFRESH_REUSED');

  matched.revokedAt = new Date();
  await matched.save();

  return issueTokens({ userId, role, ip, userAgent });
}

export async function logout({ refreshToken, userId }) {
  if (!refreshToken || !userId) return;
  const sessions = await Session.find({ userId, revokedAt: null });
  for (const s of sessions) {
    // eslint-disable-next-line no-await-in-loop
    const ok = await bcrypt.compare(refreshToken, s.tokenHash);
    if (ok) {
      s.revokedAt = new Date();
      // eslint-disable-next-line no-await-in-loop
      await s.save();
      return;
    }
  }
}

export async function changePassword({ userId, currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  const ok = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!ok) throw new AppError('Current password is incorrect', 400, 'INVALID_PASSWORD');

  user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  user.mustChangePassword = false;
  await user.save();
  return user.toJSON();
}
