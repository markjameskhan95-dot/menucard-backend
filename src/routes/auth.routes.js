import { Router } from 'express';
import * as c from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const router = Router();

router.post('/register', validate(c.registerSchema), c.register);
router.post('/login', validate(c.loginSchema), c.login);
router.post('/logout', requireAuth, c.logout);
router.get('/me', requireAuth, c.me);
router.post('/refresh', c.refresh);
router.patch(
  '/change-password',
  requireAuth,
  validate(c.changePasswordSchema),
  c.changePassword,
);

export default router;
