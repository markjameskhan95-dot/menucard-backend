import { Product, Order, StoreVisit } from '../models/index.js';
import { getStoreByOwner } from './store.service.js';

function todayISO(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

export async function dashboard(userId) {
  const { store } = await getStoreByOwner(userId);
  const start = new Date();
  start.setDate(start.getDate() - 30);

  const [totalProducts, totalOrders, monthlyVisits, ordersByStatus] = await Promise.all([
    Product.countDocuments({ storeId: store._id, deletedAt: null }),
    Order.countDocuments({ storeId: store._id, deletedAt: null }),
    StoreVisit.aggregate([
      { $match: { storeId: store._id, date: { $gte: todayISO(start) } } },
      { $group: { _id: null, total: { $sum: '$count' } } },
    ]),
    Order.aggregate([
      { $match: { storeId: store._id, deletedAt: null } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  return {
    totalProducts,
    totalOrders,
    visitsLast30Days: monthlyVisits[0]?.total || 0,
    ordersByStatus: Object.fromEntries(ordersByStatus.map((x) => [x._id, x.count])),
  };
}

export async function visits(userId) {
  const { store } = await getStoreByOwner(userId);
  const start = new Date();
  start.setDate(start.getDate() - 30);
  return StoreVisit.find({ storeId: store._id, date: { $gte: todayISO(start) } }).sort({
    date: 1,
  });
}

export async function logVisit(storeId, ipHash) {
  const date = todayISO();
  await StoreVisit.findOneAndUpdate(
    { storeId, date },
    { $inc: { count: 1 }, $setOnInsert: { uniqueVisitors: 0 } },
    { upsert: true, new: true },
  );
  // simple unique approximation — we'd need a Set in Redis for real accuracy
  if (ipHash) {
    await StoreVisit.findOneAndUpdate(
      { storeId, date },
      { $inc: { uniqueVisitors: 1 } },
    );
  }
}
