import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import mongoSanitize from 'express-mongo-sanitize';
import swaggerUi from 'swagger-ui-express';

import { openapiSpec } from './docs/openapi.js';
import authRoutes from './routes/auth.routes.js';
import adminRoutes from './routes/admin.routes.js';
import storeRoutes from './routes/store.routes.js';
import categoryRoutes from './routes/category.routes.js';
import productRoutes from './routes/product.routes.js';
import orderRoutes from './routes/order.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import publicRoutes from './routes/public.routes.js';
import { notFound, errorHandler } from './middleware/error.middleware.js';
import { env, isProd } from './config/env.js';

export function buildApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors({
      origin: [env.cors.portalUrl, env.cors.storeUrl].filter(Boolean),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser());
  app.use(mongoSanitize());
  if (!isProd) app.use(morgan('dev'));

  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 300,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );

  app.get('/health', (_req, res) => res.json({ success: true, status: 'ok' }));

  // OpenAPI docs (served at /api/docs, spec at /api/docs.json)
  app.get('/api/docs.json', (_req, res) => res.json(openapiSpec));
  app.use(
    '/api/docs',
    swaggerUi.serve,
    swaggerUi.setup(openapiSpec, {
      customSiteTitle: 'MenuCard API',
      swaggerOptions: { persistAuthorization: true },
    }),
  );

  const v1 = express.Router();
  v1.use('/auth', authRoutes);
  v1.use('/admin', adminRoutes);
  v1.use('/store', storeRoutes);
  v1.use('/categories', categoryRoutes);
  v1.use('/products', productRoutes);
  v1.use('/orders', orderRoutes);
  v1.use('/uploads', uploadRoutes);
  v1.use('/analytics', analyticsRoutes);
  v1.use('/public', publicRoutes);
  app.use('/api/v1', v1);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
