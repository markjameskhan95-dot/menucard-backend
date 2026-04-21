import { Order, Store } from '../models/index.js';
import { AppError } from '../lib/asyncHandler.js';
import { getStoreByOwner } from './store.service.js';

function todayCompact(d = new Date()) {
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

async function nextOrderNumber(storeId) {
  const today = todayCompact();
  const prefix = `ORD-${today}-`;
  const last = await Order.findOne({ storeId, orderNumber: { $regex: `^${prefix}` } })
    .sort({ createdAt: -1 })
    .lean();
  const nextSeq = last ? Number(last.orderNumber.slice(prefix.length)) + 1 : 1;
  return `${prefix}${String(nextSeq).padStart(4, '0')}`;
}

export async function createPublicOrder({ storeId, customer, items, subtotal, total }) {
  const store = await Store.findOne({ _id: storeId, deletedAt: null });
  if (!store) throw new AppError('Store not found', 404, 'NOT_FOUND');
  if (!store.isPublished) throw new AppError('Store not published', 404, 'NOT_FOUND');

  const orderNumber = await nextOrderNumber(store._id);
  return Order.create({
    storeId: store._id,
    businessId: store.businessId,
    orderNumber,
    customer,
    items,
    subtotal,
    total: total ?? subtotal,
    currency: store.currency,
    status: 'new',
  });
}

export async function listForOwner(userId, { page = 1, limit = 20, status } = {}) {
  const { store } = await getStoreByOwner(userId);
  const filter = { storeId: store._id, deletedAt: null };
  if (status) filter.status = status;

  const [items, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Order.countDocuments(filter),
  ]);
  return { items, pagination: { page, limit, total } };
}

export async function getForOwner(userId, id) {
  const { store } = await getStoreByOwner(userId);
  const order = await Order.findOne({ _id: id, storeId: store._id, deletedAt: null });
  if (!order) throw new AppError('Order not found', 404, 'NOT_FOUND');
  return order;
}

export async function updateStatus(userId, id, status) {
  const order = await getForOwner(userId, id);
  order.status = status;
  await order.save();
  return order;
}

export async function updateNotes(userId, id, adminNotes) {
  const order = await getForOwner(userId, id);
  order.adminNotes = adminNotes;
  await order.save();
  return order;
}

export async function removeForOwner(userId, id) {
  const order = await getForOwner(userId, id);
  order.deletedAt = new Date();
  await order.save();
  return order;
}
