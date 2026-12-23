import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { hashPassword, verifyOrigin, verifyPassword } from '@/lib/security';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null });
  }

  const profile = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatarUrl: true,
      bio: true,
      locale: true,
      createdAt: true,
      student: {
        select: {
          id: true,
          gradeLevel: true,
          phone: true,
          country: true,
          totalWatchSec: true,
          completedLessons: true,
        },
      },
      teacher: {
        select: {
          id: true,
          title: true,
          specialization: true,
          yearsExperience: true,
          photoUrl: true,
        },
      },
    },
  });

  return NextResponse.json({ user: profile });
}

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  bio: z.string().trim().max(500).optional(),
  locale: z.enum(['ar', 'en', 'tr']).optional(),
  gradeLevel: z.string().trim().max(80).optional(),
  phone: z.string().trim().max(40).optional(),
  country: z.string().trim().max(60).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).max(128).optional(),
});

export async function PATCH(req: NextRequest) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'يجب تسجيل الدخول أولاً' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'بيانات غير صالحة' }, { status: 400 });
    }

    const updateData: Record<string, unknown> = {};
    if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
    if (parsed.data.bio !== undefined) updateData.bio = parsed.data.bio;
    if (parsed.data.locale !== undefined) updateData.locale = parsed.data.locale;

    if (parsed.data.newPassword) {
      const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
      if (!dbUser || !parsed.data.currentPassword || !verifyPassword(parsed.data.currentPassword, dbUser.passwordHash)) {
        return NextResponse.json({ error: 'كلمة المرور الحالية غير صحيحة' }, { status: 400 });
      }
      updateData.passwordHash = hashPassword(parsed.data.newPassword);
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      select: { id: true, name: true, email: true, role: true, bio: true, locale: true },
    });

    if (user.studentId && (parsed.data.gradeLevel !== undefined || parsed.data.phone !== undefined || parsed.data.country !== undefined)) {
      await prisma.student.update({
        where: { id: user.studentId },
        data: {
          ...(parsed.data.gradeLevel !== undefined ? { gradeLevel: parsed.data.gradeLevel } : {}),
          ...(parsed.data.phone !== undefined ? { phone: parsed.data.phone } : {}),
          ...(parsed.data.country !== undefined ? { country: parsed.data.country } : {}),
        },
      });
    }

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error('Update profile error:', err);
    return NextResponse.json({ error: 'تعذر تحديث الملف الشخصي' }, { status: 500 });
  }
}
