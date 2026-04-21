import { Category } from '../models/index.js';
import { AppError } from '../lib/asyncHandler.js';
import { slugifyCategory } from './slug.service.js';
import { getStoreByOwner } from './store.service.js';

export async function listForOwner(userId) {
  const { store } = await getStoreByOwner(userId);
  return Category.find({ storeId: store._id, deletedAt: null }).sort({ sortOrder: 1, name: 1 });
}

export async function createForOwner(userId, data) {
  const { store } = await getStoreByOwner(userId);
  const slug = await slugifyCategory(store._id, data.name);
  return Category.create({
    storeId: store._id,
    name: data.name,
    slug,
    imageUrl: data.imageUrl,
    sortOrder: data.sortOrder ?? 0,
    parentId: data.parentId || null,
    isVisible: data.isVisible ?? true,
  });
}

export async function updateForOwner(userId, id, patch) {
  const { store } = await getStoreByOwner(userId);
  const cat = await Category.findOne({ _id: id, storeId: store._id, deletedAt: null });
  if (!cat) throw new AppError('Category not found', 404, 'NOT_FOUND');
  const fields = ['name', 'imageUrl', 'sortOrder', 'parentId', 'isVisible'];
  for (const f of fields) if (patch[f] !== undefined) cat[f] = patch[f];
  await cat.save();
  return cat;
}

export async function removeForOwner(userId, id) {
  const { store } = await getStoreByOwner(userId);
  const cat = await Category.findOne({ _id: id, storeId: store._id, deletedAt: null });
  if (!cat) throw new AppError('Category not found', 404, 'NOT_FOUND');
  cat.deletedAt = new Date();
  await cat.save();
  return cat;
}

export async function reorderForOwner(userId, items) {
  const { store } = await getStoreByOwner(userId);
  await Promise.all(
    items.map((i) =>
      Category.updateOne(
        { _id: i.id, storeId: store._id, deletedAt: null },
        { $set: { sortOrder: i.sortOrder } },
      ),
    ),
  );
  return listForOwner(userId);
}
