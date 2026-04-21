import { z } from 'zod';
import * as authService from '../services/auth.service.js';
import { asyncHandler, AppError } from '../lib/asyncHandler.js';
import { env, isProd } from '../config/env.js';

const cookieBase = {
  httpOnly: true,
  sameSite: 'lax',
  secure: isProd,
  path: '/',
  ...(env.jwt.cookieDomain ? { domain: env.jwt.cookieDomain } : {}),
};

function setAuthCookies(res, { accessToken, refreshToken }) {
  res.cookie('access_token', accessToken, { ...cookieBase, maxAge: 15 * 60 * 1000 });
  res.cookie('refresh_token', refreshToken, {
    ...cookieBase,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function clearAuthCookies(res) {
  res.clearCookie('access_token', cookieBase);
  res.clearCookie('refresh_token', cookieBase);
}

export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8),
    businessName: z.string().min(2).optional(),
  }),
});

export const register = asyncHandler(async (req, res) => {
  const { user, business } = await authService.registerBusinessOwner(req.body);
  res.status(201).json({
    success: true,
    data: { user: user.toJSON(), businessId: business._id },
    message: 'Registration received — awaiting admin approval.',
  });
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login({
    email,
    password,
    ip: req.ip,
    userAgent: req.get('user-agent') || '',
  });

  setAuthCookies(res, result);

  if (result.mustChangePassword) {
    return res.json({
      success: true,
      data: { mustChangePassword: true, user: result.user },
    });
  }

  res.json({ success: true, data: { user: result.user } });
});

export const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refresh_token;
  await authService.logout({ refreshToken, userId: req.user?._id?.toString() });
  clearAuthCookies(res);
  res.json({ success: true });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user.toJSON() } });
});

export const refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refresh_token;
  if (!refreshToken) throw new AppError('No refresh token', 401, 'NO_REFRESH');

  let payload;
  try {
    const { verifyRefreshToken } = await import('../lib/jwt.js');
    payload = verifyRefreshToken(refreshToken);
  } catch {
    clearAuthCookies(res);
    throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH');
  }

  const tokens = await authService.rotateRefresh({
    userId: payload.userId,
    role: payload.role,
    oldToken: refreshToken,
    ip: req.ip,
    userAgent: req.get('user-agent') || '',
  });

  setAuthCookies(res, tokens);
  res.json({ success: true });
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8),
  }),
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await authService.changePassword({
    userId: req.user._id.toString(),
    ...req.body,
  });
  res.json({ success: true, data: { user } });
});
