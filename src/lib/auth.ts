import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import { prisma } from './prisma';
import { generateSessionToken, hashToken, getClientIp } from './security';

export const SESSION_COOKIE = 'pa_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'TEACHER' | 'STUDENT';
  avatarUrl: string | null;
  bio: string | null;
  locale: string;
  isActive: boolean;
  studentId: string | null;
  teacherId: string | null;
}

export async function createSession(userId: string, req?: NextRequest): Promise<string> {
  const rawToken = generateSessionToken();
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.session.create({
    data: {
      tokenHash,
      userId,
      expiresAt,
      ipAddress: req ? getClientIp(req) : null,
      userAgent: req ? req.headers.get('user-agent')?.slice(0, 240) || null : null,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });

  return rawToken;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE)?.value;
  if (rawToken) {
    const tokenHash = hashToken(rawToken);
    await prisma.session.deleteMany({ where: { tokenHash } });
  }
  cookieStore.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE)?.value;
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          student: { select: { id: true } },
          teacher: { select: { id: true } },
        },
      },
    },
  });

  if (!session || session.expiresAt < new Date() || !session.user.isActive) {
    return null;
  }

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role: session.user.role as AuthUser['role'],
    avatarUrl: session.user.avatarUrl,
    bio: session.user.bio,
    locale: session.user.locale,
    isActive: session.user.isActive,
    studentId: session.user.student?.id ?? null,
    teacherId: session.user.teacher?.id ?? null,
  };
}

export function isStaff(user: AuthUser | null): boolean {
  return Boolean(user && (user.role === 'ADMIN' || user.role === 'TEACHER'));
}

export async function canAccessLesson(
  user: AuthUser | null,
  lesson: { courseId: string; isFree: boolean; isPublished: boolean }
): Promise<boolean> {
  if (isStaff(user)) return true;
  if (!lesson.isPublished) return false;
  return true; // 100% Free Academy access for all published lessons
}

export async function canAccessResource(
  _user: AuthUser | null,
  _resource: { courseId: string | null; isFree: boolean }
): Promise<boolean> {
  return true; // 100% Free Academy library downloads
}
