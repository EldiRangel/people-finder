import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { cloudinary, cloudinaryEnabled } from '../config/cloudinary.js';
import { PUBLIC_BASE_URL } from '../config/env.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_DIR = path.resolve(currentDir, '../../uploads');

const extensions = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/heic': '.heic',
  'image/heif': '.heif'
};

function baseUrlFromRequest(req) {
  if (PUBLIC_BASE_URL) return PUBLIC_BASE_URL;
  return `${req.protocol}://${req.get('host')}`;
}

function uploadToCloudinary(file, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ width: 1200, height: 1600, crop: 'limit' }]
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(file.buffer);
  });
}

export async function saveUploadedImage(file, folder, req) {
  if (cloudinaryEnabled) {
    return uploadToCloudinary(file, folder);
  }

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const extension = extensions[file.mimetype] || path.extname(file.originalname) || '.jpg';
  const filename = `${Date.now()}-${crypto.randomUUID()}${extension}`;
  await fs.writeFile(path.join(UPLOADS_DIR, filename), file.buffer);

  return {
    url: `${baseUrlFromRequest(req)}/uploads/${filename}`,
    publicId: null
  };
}

export async function deleteUploadedImage(photo) {
  if (!photo?.url) return;

  try {
    if (cloudinaryEnabled && photo.publicId) {
      await cloudinary.uploader.destroy(photo.publicId);
      return;
    }

    const filename = path.basename(new URL(photo.url, 'http://localhost').pathname);
    await fs.unlink(path.join(UPLOADS_DIR, filename));
  } catch {
    // Si el archivo ya no existe, no hay nada que limpiar.
  }
}
