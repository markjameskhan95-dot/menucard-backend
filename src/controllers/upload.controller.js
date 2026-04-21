import { z } from 'zod';
import { asyncHandler, AppError } from '../lib/asyncHandler.js';
import { uploadImage, deleteImage, cloudinaryConfigured } from '../lib/cloudinary.js';

export const upload = asyncHandler(async (req, res) => {
  if (!cloudinaryConfigured()) {
    throw new AppError('Cloudinary is not configured on this server', 503, 'UPLOAD_UNAVAILABLE');
  }
  if (!req.file) throw new AppError('No file uploaded (field "image")', 400, 'NO_FILE');

  const folder = req.query.folder === 'stores' ? 'stores' : 'products';
  const result = await uploadImage(req.file.buffer, req.user._id.toString(), folder);
  res.json({ success: true, data: result });
});

export const deleteSchema = z.object({
  body: z.object({ url: z.string().url() }),
});

export const remove = asyncHandler(async (req, res) => {
  await deleteImage(req.body.url);
  res.json({ success: true });
});
