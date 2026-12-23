import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { createSession } from '@/lib/auth';
import { checkRateLimit, getClientIp, hashPassword, logAudit, verifyOrigin } from '@/lib/security';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'الاسم يجب أن يكون حرفين على الأقل').max(100),
  email: z.string().trim().toLowerCase().email('يرجى إدخال بريد إلكتروني صحيح').max(160),
  password: z.string().min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل').max(128),
  gradeLevel: z.string().trim().max(80).optional(),
  country: z.string().trim().max(60).optional(),
});

export async function POST(req: NextRequest) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به (Origin mismatch)' }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`register:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `تم تجاوز عدد المحاولات. حاول مجدداً بعد ${rl.retryAfterSec} ثانية.` },
      { status: 429 }
    );
  }

  try {
    const regSetting = await prisma.siteSetting.findUnique({ where: { key: 'registrationEnabled' } });
    if (regSetting && regSetting.value === 'false') {
      return NextResponse.json({ error: 'التسجيل مغلق مؤقتاً من قِبل الإدارة.' }, { status: 403 });
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'بيانات غير صالحة' },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (existing) {
      return NextResponse.json({ error: 'هذا البريد الإلكتروني مسجل مسبقاً.' }, { status: 409 });
    }

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash: hashPassword(parsed.data.password),
        role: 'STUDENT',
        student: {
          create: {
            gradeLevel: parsed.data.gradeLevel || 'طالب فيزياء',
            country: parsed.data.country || '',
          },
        },
      },
      include: { student: true },
    });

    await createSession(user.id, req);
    await logAudit({
      actorId: user.id,
      action: 'USER_REGISTER',
      entityType: 'User',
      entityId: user.id,
      ipAddress: ip,
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          locale: user.locale,
          studentId: user.student?.id ?? null,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json({ error: 'حدث خطأ أثناء إنشاء الحساب.' }, { status: 500 });
  }
}
