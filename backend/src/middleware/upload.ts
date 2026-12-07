import crypto from 'crypto';
import path from 'path';
import multer from 'multer';
import { ensureUploadDirectory } from '../config/storage';
import { AppError } from '../utils/errors';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.pdf']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, ensureUploadDirectory());
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40);
    const rand = crypto.randomBytes(6).toString('hex');
    cb(null, `${Date.now()}-${safeBase}-${rand}${ext}`);
  },
});

export const secureUpload = multer({
  storage,
  limits: {
    fileSize: 8 * 1024 * 1024, // 8 MB max
    files: 5,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(ext)) {
      cb(new AppError('Unsupported file format. Allowed: JPG, PNG, WEBP, PDF (max 8MB).', 400, 'INVALID_FILE'));
      return;
    }
    cb(null, true);
  },
});
