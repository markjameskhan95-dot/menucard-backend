import bcrypt from 'bcrypt';
import { Business, User, Plan, Store } from '../models/index.js';
import { AppError } from '../lib/asyncHandler.js';
import { slugifyStore } from './slug.service.js';

export async function listBusinesses({ page = 1, limit = 20, status, search } = {}) {
  const filter = { deletedAt: null };
  if (status) filter.status = status;
  if (search) filter.name = { $regex: search, $options: 'i' };

  const [items, total] = await Promise.all([
    Business.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('ownerUserId', 'name email role')
      .populate('planId', 'code name'),
    Business.countDocuments(filter),
  ]);

  return { items, pagination: { page, limit, total } };
}

export async function getBusiness(id) {
  const biz = await Business.findOne({ _id: id, deletedAt: null })
    .populate('ownerUserId', 'name email role')
    .populate('planId', 'code name');
  if (!biz) throw new AppError('Business not found', 404, 'NOT_FOUND');
  return biz;
}

export async function createBusinessAsAdmin({
  ownerName,
  ownerEmail,
  ownerPassword,
  businessName,
  whatsappNumber,
}) {
  const existing = await User.findOne({ email: ownerEmail.toLowerCase() });
  if (existing) throw new AppError('Owner email already in use', 409, 'EMAIL_IN_USE');

  const plan = await Plan.findOne({ isDefault: true });
  if (!plan) throw new AppError('No default plan configured', 500, 'SEED_REQUIRED');

  const passwordHash = await bcrypt.hash(ownerPassword, 12);
  const user = await User.create({
    name: ownerName,
    email: ownerEmail,
    passwordHash,
    role: 'BUSINESS_OWNER',
    mustChangePassword: true,
  });

  const business = await Business.create({
    ownerUserId: user._id,
    planId: plan._id,
    name: businessName,
    email: ownerEmail,
    whatsappNumber,
    status: 'active',
    approvedAt: new Date(),
  });

  const slug = await slugifyStore(businessName);
  await Store.create({
    businessId: business._id,
    slug,
    name: businessName,
    currency: 'PKR',
    locale: 'en-PK',
    category: 'other',
  });

  return { user, business };
}

export async function approveBusiness(id, adminUserId) {
  const biz = await Business.findOne({ _id: id, deletedAt: null });
  if (!biz) throw new AppError('Business not found', 404, 'NOT_FOUND');
  biz.status = 'active';
  biz.approvedAt = new Date();
  biz.approvedByUserId = adminUserId;
  await biz.save();
  return biz;
}

export async function suspendBusiness(id) {
  const biz = await Business.findOne({ _id: id, deletedAt: null });
  if (!biz) throw new AppError('Business not found', 404, 'NOT_FOUND');
  biz.status = 'suspended';
  await biz.save();
  return biz;
}

export async function softDeleteBusiness(id) {
  const biz = await Business.findOne({ _id: id, deletedAt: null });
  if (!biz) throw new AppError('Business not found', 404, 'NOT_FOUND');
  biz.deletedAt = new Date();
  await biz.save();
  return biz;
}

export async function getOwnBusiness(userId) {
  const biz = await Business.findOne({ ownerUserId: userId, deletedAt: null }).populate(
    'planId',
    'code name limits',
  );
  if (!biz) throw new AppError('No business for this user', 404, 'NOT_FOUND');
  return biz;
}
