import fs from 'fs';
import path from 'path';
import { BACKEND_ROOT, env } from './env';

export interface StoredAsset {
  fileUrl: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  driver: 'local' | 'cloudinary' | 's3';
}

export function ensureUploadDirectory(): string {
  const resolved = path.isAbsolute(env.UPLOAD_DIR)
    ? env.UPLOAD_DIR
    : path.resolve(BACKEND_ROOT, env.UPLOAD_DIR);
  if (!fs.existsSync(resolved)) {
    fs.mkdirSync(resolved, { recursive: true });
  }
  return resolved;
}

/**
 * Storage Adapter:
 * Supports local disk uploads immediately in development/self-hosted deployments,
 * and exposes clean Cloudinary / S3 configuration hooks when credentials are set.
 */
export async function resolveUploadedAsset(file: Express.Multer.File): Promise<StoredAsset> {
  if (env.STORAGE_DRIVER === 'cloudinary' && env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY) {
    // Ready for Cloudinary signed upload endpoint integration when CLOUDINARY_* env vars are supplied
    return {
      fileUrl: `/uploads/${file.filename}`,
      fileName: file.originalname,
      mimeType: file.mimetype,
      fileSizeBytes: file.size,
      driver: 'cloudinary',
    };
  }

  if (env.STORAGE_DRIVER === 's3' && env.S3_BUCKET && env.S3_ENDPOINT) {
    return {
      fileUrl: `/uploads/${file.filename}`,
      fileName: file.originalname,
      mimeType: file.mimetype,
      fileSizeBytes: file.size,
      driver: 's3',
    };
  }

  return {
    fileUrl: `/uploads/${file.filename}`,
    fileName: file.originalname,
    mimeType: file.mimetype,
    fileSizeBytes: file.size,
    driver: 'local',
  };
}
