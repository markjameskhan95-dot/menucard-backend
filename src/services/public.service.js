import { Store, Category, Product, Business } from '../models/index.js';
import { AppError } from '../lib/asyncHandler.js';

export async function getPublicStoreBySlug(slug) {
  const store = await Store.findOne({ slug, isPublished: true, deletedAt: null });
  if (!store) throw new AppError('Store not found', 404, 'NOT_FOUND');

  const biz = await Business.findOne({ _id: store.businessId, deletedAt: null });
  if (!biz || biz.status !== 'active') {
    throw new AppError('Store unavailable', 404, 'NOT_FOUND');
  }

  const [categories, products] = await Promise.all([
    Category.find({ storeId: store._id, deletedAt: null, isVisible: true })
      .sort({ sortOrder: 1, name: 1 })
      .select('_id name slug imageUrl sortOrder parentId'),
    Product.find({ storeId: store._id, deletedAt: null, isVisible: true })
      .sort({ isFeatured: -1, createdAt: -1 })
      .select(
        '_id name slug shortDescription images price compareAtPrice currency categoryIds isFeatured variants tags',
      ),
  ]);

  return {
    store: {
      _id: store._id,
      slug: store.slug,
      name: store.name,
      description: store.description,
      logoUrl: store.logoUrl,
      bannerUrl: store.bannerUrl,
      currency: store.currency,
      locale: store.locale,
      category: store.category,
      contact: store.contact,
      social: store.social,
      theme: store.theme,
      settings: store.settings,
      whatsappNumber: biz.whatsappNumber,
      businessName: biz.name,
    },
    categories,
    products,
  };
}

export async function listPublishedSlugs() {
  const stores = await Store.find({ isPublished: true, deletedAt: null }).select('slug updatedAt');
  return stores.map((s) => ({ slug: s.slug, updatedAt: s.updatedAt }));
}
