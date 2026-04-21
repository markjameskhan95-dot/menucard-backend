import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';

cloudinary.config({
  cloud_name: env.cloudinary.cloudName,
  api_key: env.cloudinary.apiKey,
  api_secret: env.cloudinary.apiSecret,
  secure: true,
});

export function cloudinaryConfigured() {
  return Boolean(
    env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret,
  );
}

/**
 * Uploads a Buffer to Cloudinary and returns the secure URL.
 * Images are resized to max 800px width with auto quality and auto format.
 */
export function uploadImage(buffer, userId, folder = 'products') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `menucard/${userId}/${folder}`,
        resource_type: 'image',
        transformation: [
          { width: 800, crop: 'limit', quality: 'auto:eco', fetch_format: 'auto' },
        ],
      },
      (err, result) => {
        if (err || !result) return reject(err || new Error('Cloudinary upload failed'));
        resolve({
          url: result.secure_url,
          width: result.width,
          height: result.height,
        });
      },
    );
    stream.end(buffer);
  });
}

/** Best-effort delete by Cloudinary URL. */
export async function deleteImage(url) {
  if (!url) return;
  try {
    // url like .../menucard/<userId>/<folder>/<publicId>.<ext>
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)\.[a-z]+$/i);
    if (!match) return;
    await cloudinary.uploader.destroy(match[1]);
  } catch {
    /* swallow — deletion failures should not block the caller */
  }
}
