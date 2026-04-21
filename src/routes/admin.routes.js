import { Router } from 'express';
import * as c from '../controllers/admin.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth, requireRole('SUPER_ADMIN'));

router.get('/businesses', validate(c.listBusinessesSchema), c.listBusinesses);
router.get('/businesses/:id', c.getBusiness);
router.post('/businesses', validate(c.createBusinessSchema), c.createBusiness);
router.patch('/businesses/:id/approve', c.approveBusiness);
router.patch('/businesses/:id/suspend', c.suspendBusiness);
router.delete('/businesses/:id', c.deleteBusiness);

router.get('/users', c.listAdminUsers);
router.post('/users', validate(c.createAdminUserSchema), c.createAdminUser);
router.delete('/users/:id', c.deleteAdminUser);

export default router;
