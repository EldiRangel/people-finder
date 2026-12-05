import multer from 'multer';
import { MAX_FILE_SIZE_BYTES, MAX_FILE_SIZE_MB } from '../config/env.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter(_req, file, cb) {
    const allowed = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'image/heic',
      'image/heif'
    ];

    if (!allowed.includes(file.mimetype)) {
      return cb(new Error('Solo se permiten imágenes JPG, PNG, WEBP, GIF o HEIC'));
    }

    cb(null, true);
  }
});

export { upload, MAX_FILE_SIZE_MB };
