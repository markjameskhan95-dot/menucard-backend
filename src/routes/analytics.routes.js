import { Router } from 'express';
import * as c from '../controllers/analytics.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';

const router = Router();

router.use(requireAuth, requireRole('BUSINESS_OWNER'));

router.get('/dashboard', c.dashboard);
router.get('/visits', c.visits);

export default router;
