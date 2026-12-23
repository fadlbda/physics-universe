import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isStaff } from '@/lib/auth';
import { checkRateLimit, getClientIp, verifyOrigin } from '@/lib/security';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'يرجى إدخال اسمك').max(100),
  email: z.string().trim().email('يرجى إدخال بريد إلكتروني صحيح').max(160),
  subject: z.string().trim().min(2, 'يرجى كتابة الموضوع').max(160),
  message: z.string().trim().min(8, 'يرجى كتابة رسالتك بالتفصيل').max(2000),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!isStaff(user)) {
    return NextResponse.json({ error: 'صلاحية للإدارة فقط' }, { status: 403 });
  }
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  return NextResponse.json({ messages });
}

export async function POST(req: NextRequest) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  }
  const ip = getClientIp(req);
  const rl = checkRateLimit(`contact:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'يرجى الانتظار قبل إرسال رسالة أخرى.' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'بيانات غير صالحة' }, { status: 400 });
    }
    const user = await getCurrentUser();
    const msg = await prisma.contactMessage.create({
      data: {
        userId: user?.id ?? null,
        ...parsed.data,
      },
    });
    return NextResponse.json({ message: msg }, { status: 201 });
  } catch (err) {
    console.error('Contact error:', err);
    return NextResponse.json({ error: 'تعذر إرسال الرسالة' }, { status: 500 });
  }
}
