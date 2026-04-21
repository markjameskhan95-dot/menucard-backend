import { Router } from 'express';
import * as c from '../controllers/public.controller.js';
import { validate } from '../middleware/validate.middleware.js';

const router = Router();

router.get('/store/:slug', c.getStoreBySlug);
router.get('/store/:slug/qr', c.storeQr);
router.get('/slugs', c.listSlugs);
router.post('/orders', validate(c.createOrderSchema), c.createOrder);
router.post('/visits/:storeId', c.logVisit);

export default router;
