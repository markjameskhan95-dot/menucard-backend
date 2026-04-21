import { Router } from 'express';
import * as c from '../controllers/category.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth, requireRole('BUSINESS_OWNER'));

router.get('/', c.list);
router.post('/', validate(c.createSchema), c.create);
router.patch('/sort', validate(c.sortSchema), c.sort);
router.patch('/:id', validate(c.updateSchema), c.update);
router.delete('/:id', c.remove);

export default router;
