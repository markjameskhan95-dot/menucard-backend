import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { env } from '../src/config/env.js';
import { Plan, User } from '../src/models/index.js';

async function main() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongodbUri);

  // 1. FREE plan
  const freePlan = await Plan.findOneAndUpdate(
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
  // eslint-disable-next-line no-console
  console.log('[seed] plan:', freePlan.code);

  // 2. super admin
  const existing = await User.findOne({ email: env.seed.adminEmail.toLowerCase() });
  if (existing) {
    // eslint-disable-next-line no-console
    console.log('[seed] admin already exists:', existing.email);
  } else {
    const passwordHash = await bcrypt.hash(env.seed.adminPassword, 12);
    const admin = await User.create({
      name: env.seed.adminName,
      email: env.seed.adminEmail,
      passwordHash,
      role: 'SUPER_ADMIN',
      isActive: true,
      mustChangePassword: true,
    });
    // eslint-disable-next-line no-console
    console.log('[seed] created admin:', admin.email, '(password in env SEED_ADMIN_PASSWORD)');
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('[seed] fatal:', err);
  process.exit(1);
});
