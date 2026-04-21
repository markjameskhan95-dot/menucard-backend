import { Router } from 'express';
import * as c from '../controllers/order.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth, requireRole('BUSINESS_OWNER'));

router.get('/', validate(c.listSchema), c.list);
router.get('/:id', c.get);
router.patch('/:id/status', validate(c.updateStatusSchema), c.updateStatus);
router.patch('/:id/notes', validate(c.updateNotesSchema), c.updateNotes);
router.delete('/:id', c.remove);

export default router;
