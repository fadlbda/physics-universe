import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isStaff } from '@/lib/auth';
import { getClientIp, logAudit, verifyOrigin } from '@/lib/security';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'يجب تسجيل الدخول' }, { status: 401 });

  const notifications = await prisma.notification.findMany({
    where: isStaff(user)
      ? {}
      : {
          OR: [{ userId: user.id }, { userId: null }],
        },
    orderBy: { createdAt: 'desc' },
    take: 40,
    include: { user: { select: { name: true, email: true } } },
  });

  return NextResponse.json({ notifications });
}

const createNotifSchema = z.object({
  userId: z.string().optional().nullable(),
  title: z.string().trim().min(2).max(180),
  body: z.string().trim().min(3).max(2000),
  type: z.enum(['ANNOUNCEMENT', 'QUIZ', 'LESSON', 'SYSTEM']).default('ANNOUNCEMENT'),
});

export async function POST(req: NextRequest) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!isStaff(user)) {
    return NextResponse.json({ error: 'صلاحية للأستاذ والإدارة فقط' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = createNotifSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'بيانات غير صالحة' }, { status: 400 });
    }

    const notification = await prisma.notification.create({
      data: {
        userId: parsed.data.userId || null,
        title: parsed.data.title,
        body: parsed.data.body,
        type: parsed.data.type,
      },
    });

    await logAudit({
      actorId: user!.id,
      action: 'NOTIFICATION_SEND',
      entityType: 'Notification',
      entityId: notification.id,
      metadata: { broadcast: !parsed.data.userId, title: notification.title },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ notification }, { status: 201 });
  } catch (err) {
    console.error('Notification error:', err);
    return NextResponse.json({ error: 'تعذر إرسال الإشعار' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'يجب تسجيل الدخول' }, { status: 401 });

  const { id } = (await req.json()) as { id?: string };
  if (id) {
    await prisma.notification.updateMany({
      where: { id, userId: user.id },
      data: { isRead: true },
    });
  } else {
    await prisma.notification.updateMany({
      where: { userId: user.id },
      data: { isRead: true },
    });
  }
  return NextResponse.json({ ok: true });
}
