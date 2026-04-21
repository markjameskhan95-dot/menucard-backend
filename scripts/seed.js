import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { env } from '../src/config/env.js';
import {
  Plan,
  User,
  Business,
  Store,
  Category,
  Product,
} from '../src/models/index.js';

const log = (...args) => {
  // eslint-disable-next-line no-console
  console.log('[seed]', ...args);
};

async function upsertPlan() {
  return Plan.findOneAndUpdate(
    { code: 'FREE' },
    {
      $setOnInsert: {
        code: 'FREE',
        name: 'Free',
        price: 0,
        currency: 'USD',
        limits: { maxProducts: 50, maxCategories: 10, maxImagesPerProduct: 3 },
        features: { customDomain: false, analytics: false },
        isDefault: true,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
}

async function upsertSuperAdmin() {
  const email = env.seed.adminEmail.toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) {
    log('admin already exists:', existing.email);
    return existing;
  }
  const passwordHash = await bcrypt.hash(env.seed.adminPassword, 12);
  const admin = await User.create({
    name: env.seed.adminName,
    email,
    passwordHash,
    role: 'SUPER_ADMIN',
    isActive: true,
    mustChangePassword: true,
  });
  log('created admin:', admin.email, '(password in env SEED_ADMIN_PASSWORD)');
  return admin;
}

async function upsertDemoOwner() {
  const email = 'owner@bella-pizza.test';
  const existing = await User.findOne({ email });
  if (existing) return existing;
  const passwordHash = await bcrypt.hash('DemoOwner!123', 12);
  const owner = await User.create({
    name: 'Bella Pizza Owner',
    email,
    passwordHash,
    role: 'BUSINESS_OWNER',
    isActive: true,
    mustChangePassword: false,
  });
  log('created demo owner:', owner.email, '(password: DemoOwner!123)');
  return owner;
}

async function upsertDemoBusiness(owner, plan) {
  let business = await Business.findOne({ ownerUserId: owner._id });
  if (business) return business;
  business = await Business.create({
    ownerUserId: owner._id,
    planId: plan._id,
    name: 'Bella Pizza',
    email: owner.email,
    phone: '+923001234567',
    whatsappNumber: '+923001234567',
    status: 'active',
    approvedAt: new Date(),
  });
  log('created demo business:', business.name);
  return business;
}

async function upsertDemoStore(business) {
  let store = await Store.findOne({
    $or: [{ businessId: business._id }, { slug: 'bella-pizza' }],
  });
  if (store) return store;
  store = await Store.create({
    businessId: business._id,
    slug: 'bella-pizza',
    name: 'Bella Pizza',
    description: 'Wood-fired Neapolitan pizza, pasta, and tiramisu — delivery via WhatsApp.',
    currency: 'PKR',
    locale: 'en-PK',
    category: 'restaurant',
    contact: {
      phone: '+923001234567',
      whatsapp: '+923001234567',
      email: 'orders@bella-pizza.test',
      address: 'Block 6, PECHS, Karachi',
    },
    social: {
      instagram: 'https://instagram.com/bellapizza',
      website: 'https://bellapizza.example',
    },
    theme: { primaryColor: '#B91C1C', accentColor: '#F59E0B' },
    settings: {
      showStock: false,
      acceptOrders: true,
      orderMessageTemplate:
        'Hi {storeName}, I would like to order:\n{items}\n\nTotal: {currency} {total}\nName: {name}\nPhone: {phone}',
    },
    isPublished: true,
  });
  log('created demo store:', store.slug);
  return store;
}

async function upsertDemoCategories(store) {
  const existing = await Category.find({ storeId: store._id });
  if (existing.length) return existing;

  const categories = await Category.insertMany([
    { storeId: store._id, name: 'Pizza', slug: 'pizza', sortOrder: 0, isVisible: true },
    { storeId: store._id, name: 'Pasta', slug: 'pasta', sortOrder: 1, isVisible: true },
    { storeId: store._id, name: 'Drinks', slug: 'drinks', sortOrder: 2, isVisible: true },
    { storeId: store._id, name: 'Dessert', slug: 'dessert', sortOrder: 3, isVisible: true },
  ]);
  log(`created ${categories.length} categories`);
  return categories;
}

async function upsertDemoProducts(store, categories) {
  const existing = await Product.countDocuments({ storeId: store._id });
  if (existing) return;

  const byName = Object.fromEntries(categories.map((c) => [c.name, c._id]));

  await Product.insertMany([
    {
      storeId: store._id,
      categoryIds: [byName.Pizza],
      type: 'food',
      name: 'Pepperoni Pizza',
      slug: 'pepperoni-pizza',
      description:
        'Hand-stretched dough, San Marzano tomato, fior di latte, spicy pepperoni.',
      shortDescription: 'Classic pepperoni — 12"',
      price: 1500,
      currency: 'PKR',
      isVisible: true,
      isFeatured: true,
      tags: ['pizza', 'spicy', 'bestseller'],
      variants: [
        {
          name: 'Size',
          options: [
            { label: 'Medium (10")', priceDelta: 0 },
            { label: 'Large (12")', priceDelta: 300 },
            { label: 'Family (16")', priceDelta: 800 },
          ],
        },
      ],
    },
    {
      storeId: store._id,
      categoryIds: [byName.Pizza],
      type: 'food',
      name: 'Margherita Pizza',
      slug: 'margherita-pizza',
      description: 'Tomato, basil, mozzarella. Simple and perfect.',
      shortDescription: 'Tomato, basil, mozzarella',
      price: 1300,
      currency: 'PKR',
      isVisible: true,
      tags: ['pizza', 'vegetarian'],
    },
    {
      storeId: store._id,
      categoryIds: [byName.Pasta],
      type: 'food',
      name: 'Spaghetti Carbonara',
      slug: 'spaghetti-carbonara',
      description: 'Guanciale, egg yolk, pecorino, black pepper. No cream.',
      shortDescription: 'Roman classic — no cream',
      price: 1100,
      currency: 'PKR',
      isVisible: true,
      tags: ['pasta'],
    },
    {
      storeId: store._id,
      categoryIds: [byName.Pasta],
      type: 'food',
      name: 'Penne Arrabbiata',
      slug: 'penne-arrabbiata',
      description: 'Tomato, garlic, chilli, parsley. Vegan-friendly.',
      shortDescription: 'Spicy tomato penne',
      price: 950,
      currency: 'PKR',
      isVisible: true,
      tags: ['pasta', 'vegan', 'spicy'],
    },
    {
      storeId: store._id,
      categoryIds: [byName.Drinks],
      type: 'food',
      name: 'San Pellegrino Limonata',
      slug: 'sanpellegrino-limonata',
      description: 'Sparkling Italian lemonade, 330ml can.',
      shortDescription: 'Sparkling lemonade 330ml',
      price: 350,
      currency: 'PKR',
      isVisible: true,
      tags: ['drink', 'cold'],
    },
    {
      storeId: store._id,
      categoryIds: [byName.Drinks],
      type: 'food',
      name: 'Espresso',
      slug: 'espresso',
      description: 'Double shot, local roast.',
      shortDescription: 'Double espresso',
      price: 250,
      currency: 'PKR',
      isVisible: true,
      tags: ['drink', 'hot', 'coffee'],
    },
    {
      storeId: store._id,
      categoryIds: [byName.Dessert],
      type: 'food',
      name: 'Tiramisu',
      slug: 'tiramisu',
      description: 'Mascarpone, espresso-soaked ladyfingers, cocoa.',
      shortDescription: 'House tiramisu',
      price: 600,
      currency: 'PKR',
      isVisible: true,
      isFeatured: true,
      tags: ['dessert', 'bestseller'],
    },
  ]);
  log('created 7 demo products');
}

async function main() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongodbUri);

  const plan = await upsertPlan();
  log('plan:', plan.code);

  await upsertSuperAdmin();

  const owner = await upsertDemoOwner();
  const business = await upsertDemoBusiness(owner, plan);
  const store = await upsertDemoStore(business);
  const categories = await upsertDemoCategories(store);
  await upsertDemoProducts(store, categories);

  log('done. Demo store: /s/bella-pizza');
  await mongoose.disconnect();
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('[seed] fatal:', err);
  process.exit(1);
});
