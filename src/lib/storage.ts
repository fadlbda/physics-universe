import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { UploadKind } from './security';

export const STORAGE_ROOT = path.resolve(process.cwd(), 'storage');
export const WRITABLE_STORAGE_ROOT = process.env.VERCEL
  ? path.resolve('/tmp', 'physics-academy-storage')
  : STORAGE_ROOT;

const SUBDIRS: Record<UploadKind, string> = {
  video: 'videos',
  pdf: 'pdfs',
  image: 'thumbnails',
  caption: 'captions',
};

export function ensureStorageDirs() {
  for (const dir of Object.values(SUBDIRS)) {
    const full = path.join(WRITABLE_STORAGE_ROOT, dir);
    if (!fs.existsSync(full)) {
      fs.mkdirSync(full, { recursive: true });
    }
  }
}

export async function saveUploadedFile(
  buffer: Buffer,
  kind: UploadKind,
  extension: string
): Promise<{ relativePath: string; fileName: string; sizeBytes: number }> {
  ensureStorageDirs();
  const subdir = SUBDIRS[kind];
  const fileName = `${crypto.randomUUID()}.${extension}`;
  const fullPath = path.join(WRITABLE_STORAGE_ROOT, subdir, fileName);

  await fs.promises.writeFile(fullPath, buffer);

  return {
    relativePath: `${subdir}/${fileName}`,
    fileName,
    sizeBytes: buffer.length,
  };
}

export function resolveSafeStoragePath(relativePath: string): string | null {
  const cleaned = relativePath.replace(/^\/+/, '').replace(/^storage\//, '');
  const roots = WRITABLE_STORAGE_ROOT === STORAGE_ROOT
    ? [STORAGE_ROOT]
    : [WRITABLE_STORAGE_ROOT, STORAGE_ROOT];

  for (const root of roots) {
    const resolved = path.resolve(root, cleaned);
    if (!resolved.startsWith(root + path.sep)) {
      continue; // Block path traversal
    }
    if (fs.existsSync(resolved)) {
      return resolved;
    }
  }
  return null;
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
