import mongoose from 'mongoose';
import { buildApp } from './app.js';
import { env } from './config/env.js';

async function main() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongodbUri);
  // eslint-disable-next-line no-console
  console.log('[menucard-backend] connected to MongoDB');

  const app = buildApp();
  app.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`[menucard-backend] listening on http://localhost:${env.port}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('[menucard-backend] fatal:', err);
  process.exit(1);
});
