import { Router } from 'express';
import * as c from '../controllers/product.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth, requireRole('BUSINESS_OWNER'));

router.get('/', validate(c.listSchema), c.list);
router.get('/:id', c.get);
router.post('/', validate(c.createSchema), c.create);
router.patch('/:id', validate(c.updateSchema), c.update);
router.delete('/:id', c.remove);
router.patch('/:id/toggle', c.toggleVisibility);
router.patch('/:id/featured', c.toggleFeatured);

export default router;
