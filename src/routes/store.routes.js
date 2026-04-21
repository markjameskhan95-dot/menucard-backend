import { Router } from 'express';
import * as c from '../controllers/store.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth, requireRole('BUSINESS_OWNER'));

router.get('/', c.getOwn);
router.patch('/', validate(c.updateOwnSchema), c.updateOwn);
router.patch('/publish', validate(c.publishSchema), c.togglePublish);

export default router;
