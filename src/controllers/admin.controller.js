import { z } from 'zod';
import bcrypt from 'bcrypt';
import * as businessService from '../services/business.service.js';
import { User } from '../models/index.js';
import { asyncHandler, AppError } from '../lib/asyncHandler.js';

export const listBusinessesSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    status: z.enum(['pending', 'active', 'suspended']).optional(),
    search: z.string().optional(),
  }),
});

export const listBusinesses = asyncHandler(async (req, res) => {
  const { page, limit, status, search } = req.query;
  const { items, pagination } = await businessService.listBusinesses({
    page,
    limit,
    status,
    search,
  });
  res.json({ success: true, data: items, pagination });
});

export const getBusiness = asyncHandler(async (req, res) => {
  const biz = await businessService.getBusiness(req.params.id);
  res.json({ success: true, data: biz });
});

export const createBusinessSchema = z.object({
  body: z.object({
    ownerName: z.string().min(2),
    ownerEmail: z.string().email(),
    ownerPassword: z.string().min(8),
    businessName: z.string().min(2),
    whatsappNumber: z.string().optional(),
  }),
});

export const createBusiness = asyncHandler(async (req, res) => {
  const { user, business } = await businessService.createBusinessAsAdmin(req.body);
  res.status(201).json({ success: true, data: { user: user.toJSON(), business } });
});

export const approveBusiness = asyncHandler(async (req, res) => {
  const biz = await businessService.approveBusiness(req.params.id, req.user._id);
  res.json({ success: true, data: biz });
});

export const suspendBusiness = asyncHandler(async (req, res) => {
  const biz = await businessService.suspendBusiness(req.params.id);
  res.json({ success: true, data: biz });
});

export const deleteBusiness = asyncHandler(async (req, res) => {
  const biz = await businessService.softDeleteBusiness(req.params.id);
  res.json({ success: true, data: biz });
});

export const listAdminUsers = asyncHandler(async (_req, res) => {
  const users = await User.find({ role: 'SUPER_ADMIN', deletedAt: null }).sort({ createdAt: -1 });
  res.json({ success: true, data: users.map((u) => u.toJSON()) });
});

export const createAdminUserSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8),
  }),
});

export const createAdminUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new AppError('Email already in use', 409, 'EMAIL_IN_USE');
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    passwordHash,
    role: 'SUPER_ADMIN',
    mustChangePassword: true,
  });
  res.status(201).json({ success: true, data: user.toJSON() });
});

export const deleteAdminUser = asyncHandler(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: 'SUPER_ADMIN', deletedAt: null });
  if (!user) throw new AppError('User not found', 404, 'NOT_FOUND');
  user.isActive = false;
  user.deletedAt = new Date();
  await user.save();
  res.json({ success: true, data: user.toJSON() });
});
