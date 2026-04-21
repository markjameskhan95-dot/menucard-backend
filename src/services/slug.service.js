import slugify from 'slugify';
import { Store, Category, Product } from '../models/index.js';

function baseSlug(name) {
  return slugify(name || '', { lower: true, strict: true }) || 'store';
}

export async function slugifyStore(name) {
  const base = baseSlug(name);
  let slug = base;
  let i = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await Store.findOne({ slug })) {
    slug = `${base}-${i++}`;
  }
  return slug;
}

export async function slugifyCategory(storeId, name) {
  const base = baseSlug(name);
  let slug = base;
  let i = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await Category.findOne({ storeId, slug })) {
    slug = `${base}-${i++}`;
  }
  return slug;
}

export async function slugifyProduct(storeId, name) {
  const base = baseSlug(name);
  let slug = base;
  let i = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await Product.findOne({ storeId, slug })) {
    slug = `${base}-${i++}`;
  }
  return slug;
}
