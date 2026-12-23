import crypto from 'crypto';
import { NextRequest } from 'next/server';
import { prisma } from './prisma';

// Password hashing using Node native scrypt with per-user random salt
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function hashToken(token: string): string {
  const secret = process.env.APP_SECRET || 'physics-academy-fallback-secret';
  return crypto.createHmac('sha256', secret).update(token).digest('hex');
}

// Sliding-window in-memory rate limiter (upgradeable to Redis/Upstash in multi-instance prod)
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; remaining: number; retryAfterSec: number } {
  const now = Date.now();
  const windowStart = now - windowMs;
  const timestamps = (rateBuckets.get(key) || []).filter((t) => t > windowStart);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0] || now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateBuckets.set(key, timestamps);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  timestamps.push(now);
  rateBuckets.set(key, timestamps);

  // Periodic cleanup to avoid unbounded memory growth
  if (rateBuckets.size > 5000) {
    for (const [k, vals] of rateBuckets.entries()) {
      const fresh = vals.filter((t) => t > windowStart);
      if (fresh.length === 0) rateBuckets.delete(k);
      else rateBuckets.set(k, fresh);
    }
  }

  return { allowed: true, remaining: maxRequests - timestamps.length, retryAfterSec: 0 };
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') || '127.0.0.1';
}

// CSRF origin check for mutating API routes
export function verifyOrigin(req: NextRequest): boolean {
  const method = req.method.toUpperCase();
  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) return true;

  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  if (!origin || !host) return true; // Same-origin non-browser / direct API test clients

  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host === host;
  } catch {
    return false;
  }
}

// Prevent javascript: or dangerous URI injection
export function isSafeUrl(url: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export type UploadKind = 'video' | 'pdf' | 'image' | 'caption';

export function validateUploadedFile(
  buffer: Buffer,
  mimeType: string,
  originalName: string,
  kind: UploadKind
): { valid: boolean; error?: string; extension: string } {
  const ext = (originalName.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  if (kind === 'video') {
    const maxBytes = Number(process.env.MAX_VIDEO_UPLOAD_MB || 250) * 1024 * 1024;
    if (buffer.length > maxBytes) {
      return { valid: false, error: `حجم الفيديو يتجاوز الحد المسموح (${process.env.MAX_VIDEO_UPLOAD_MB || 250}MB)`, extension: '' };
    }
    const allowedMime = ['video/mp4', 'video/webm', 'video/ogg', 'application/octet-stream'];
    if (!allowedMime.includes(mimeType) && !['mp4', 'webm', 'ogg', 'm4v'].includes(ext)) {
      return { valid: false, error: 'صيغة الفيديو غير مدعومة. استخدم MP4 أو WebM.', extension: '' };
    }
    // Check MP4 ftyp box, WebM EBML header (0x1A 0x45 0xDF 0xA3), or OggS
    const isMp4 = buffer.length >= 12 && buffer.subarray(4, 8).toString('ascii') === 'ftyp';
    const isWebm = buffer.length >= 4 && buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3;
    const isOgg = buffer.length >= 4 && buffer.subarray(0, 4).toString('ascii') === 'OggS';
    if (!isMp4 && !isWebm && !isOgg) {
      return { valid: false, error: 'توقيع ملف الفيديو غير صالح (تأكد من رفع ملف MP4 أو WebM حقيقي).', extension: '' };
    }
    return { valid: true, extension: isWebm ? 'webm' : isOgg ? 'ogv' : 'mp4' };
  }

  if (kind === 'pdf') {
    const maxBytes = Number(process.env.MAX_PDF_UPLOAD_MB || 25) * 1024 * 1024;
    if (buffer.length > maxBytes) {
      return { valid: false, error: `حجم الملف يتجاوز الحد المسموح (${process.env.MAX_PDF_UPLOAD_MB || 25}MB)`, extension: '' };
    }
    const isPdf = buffer.length >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-';
    if (!isPdf) {
      return { valid: false, error: 'الملف المرفوع ليس ملف PDF صالحاً.', extension: '' };
    }
    return { valid: true, extension: 'pdf' };
  }

  if (kind === 'image') {
    const maxBytes = 8 * 1024 * 1024;
    if (buffer.length > maxBytes) {
      return { valid: false, error: 'حجم الصورة يجب ألا يتجاوز 8MB.', extension: '' };
    }
    const isPng = buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
    const isJpg = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const isWebp = buffer.length >= 12 && buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP';
    if (!isPng && !isJpg && !isWebp) {
      return { valid: false, error: 'الصورة غير صالحة. الصيغ المدعومة: PNG، JPG، WebP.', extension: '' };
    }
    return { valid: true, extension: isPng ? 'png' : isWebp ? 'webp' : 'jpg' };
  }

  if (kind === 'caption') {
    if (buffer.length > 2 * 1024 * 1024) {
      return { valid: false, error: 'حجم ملف الترجمة يتجاوز 2MB.', extension: '' };
    }
    const header = buffer.subarray(0, 16).toString('utf8').replace(/^\uFEFF/, '');
    if (!header.startsWith('WEBVTT')) {
      return { valid: false, error: 'ملف الترجمة يجب أن يكون بصيغة WebVTT (.vtt).', extension: '' };
    }
    return { valid: true, extension: 'vtt' };
  }

  return { valid: false, error: 'نوع الملف غير معروف.', extension: '' };
}

export async function logAudit(params: {
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: params.actorId ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        metadataJson: JSON.stringify(params.metadata || {}),
        ipAddress: params.ipAddress ?? null,
      },
    });
  } catch (err) {
    console.error('AuditLog write error:', err);
  }
}
