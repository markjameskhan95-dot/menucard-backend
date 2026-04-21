import { Product } from '../models/index.js';
import { AppError } from '../lib/asyncHandler.js';
import { slugifyProduct } from './slug.service.js';
import { getStoreByOwner } from './store.service.js';

export async function listForOwner(userId, { page = 1, limit = 20, category, search } = {}) {
  const { store } = await getStoreByOwner(userId);
  const filter = { storeId: store._id, deletedAt: null };
  if (category) filter.categoryIds = category;
  if (search) filter.$text = { $search: search };

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort({ isFeatured: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return { items, pagination: { page, limit, total } };
}

export async function getForOwner(userId, id) {
  const { store } = await getStoreByOwner(userId);
  const product = await Product.findOne({ _id: id, storeId: store._id, deletedAt: null });
  if (!product) throw new AppError('Product not found', 404, 'NOT_FOUND');
  return product;
}

export async function createForOwner(userId, data) {
  const { store } = await getStoreByOwner(userId);
  const slug = await slugifyProduct(store._id, data.name);
  return Product.create({
    storeId: store._id,
    categoryIds: data.categoryIds || [],
    type: data.type || 'physical',
    name: data.name,
    slug,
    description: data.description,
    shortDescription: data.shortDescription,
    images: data.images || [],
    price: data.price,
    compareAtPrice: data.compareAtPrice,
    currency: data.currency || store.currency,
    sku: data.sku,
    trackStock: data.trackStock ?? false,
    stock: data.stock ?? 0,
    isVisible: data.isVisible ?? true,
    isFeatured: data.isFeatured ?? false,
    tags: data.tags || [],
    variants: data.variants || [],
  });
}

export async function updateForOwner(userId, id, patch) {
  const product = await getForOwner(userId, id);
  const fields = [
    'categoryIds',
    'type',
    'name',
    'description',
    'shortDescription',
    'images',
    'price',
    'compareAtPrice',
    'currency',
    'sku',
    'trackStock',
    'stock',
    'isVisible',
    'isFeatured',
    'tags',
    'variants',
  ];
  for (const f of fields) if (patch[f] !== undefined) product[f] = patch[f];
  await product.save();
  return product;
}

export async function removeForOwner(userId, id) {
  const product = await getForOwner(userId, id);
  product.deletedAt = new Date();
  await product.save();
  return product;
}

export async function toggleVisibility(userId, id) {
  const product = await getForOwner(userId, id);
  product.isVisible = !product.isVisible;
  await product.save();
  return product;
}

export async function toggleFeatured(userId, id) {
  const product = await getForOwner(userId, id);
  product.isFeatured = !product.isFeatured;
  await product.save();
  return product;
}
