import { Store, Business } from '../models/index.js';
import { AppError } from '../lib/asyncHandler.js';

export async function getStoreByOwner(userId) {
  const biz = await Business.findOne({ ownerUserId: userId, deletedAt: null });
  if (!biz) throw new AppError('Business not found', 404, 'NOT_FOUND');
  const store = await Store.findOne({ businessId: biz._id, deletedAt: null });
  if (!store) throw new AppError('Store not found', 404, 'NOT_FOUND');
  return { store, business: biz };
}

const UPDATABLE_FIELDS = [
  'name',
  'description',
  'logoUrl',
  'bannerUrl',
  'currency',
  'locale',
  'category',
  'contact',
  'social',
  'theme',
  'settings',
];

export async function updateOwnStore(userId, patch) {
  const { store } = await getStoreByOwner(userId);
  for (const key of UPDATABLE_FIELDS) {
    if (patch[key] !== undefined) store[key] = patch[key];
  }
  await store.save();
  return store;
}

export async function togglePublished(userId, isPublished) {
  const { store } = await getStoreByOwner(userId);
  store.isPublished = Boolean(isPublished);
  await store.save();
  return store;
}
