import { Router } from 'express';
import * as c from '../controllers/upload.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { uploadImage } from '../middleware/upload.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth);

router.post('/image', uploadImage, c.upload);
router.delete('/image', validate(c.deleteSchema), c.remove);

export default router;
