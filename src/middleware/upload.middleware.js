import multer from 'multer';
import { AppError } from '../lib/asyncHandler.js';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new AppError('Only JPEG, PNG, or WebP images are allowed', 400, 'INVALID_FILE_TYPE'));
    }
    cb(null, true);
  },
}).single('image');
