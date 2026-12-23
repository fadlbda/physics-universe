import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { verifyOrigin } from '@/lib/security';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'يجب تسجيل الدخول' }, { status: 401 });

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      lesson: {
        include: {
          course: { select: { id: true, slug: true, titleAr: true, titleEn: true, thumbnailUrl: true } },
        },
      },
    },
  });

  return NextResponse.json({ favorites });
}

export async function POST(req: NextRequest) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'يجب تسجيل الدخول لحفظ المفضلة' }, { status: 401 });

  const { lessonId } = (await req.json()) as { lessonId?: string };
  if (!lessonId) return NextResponse.json({ error: 'معرف الدرس مطلوب' }, { status: 400 });

  const existing = await prisma.favorite.findUnique({
    where: { userId_lessonId: { userId: user.id, lessonId } },
  });

  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    return NextResponse.json({ isFavorite: false });
  }

  await prisma.favorite.create({ data: { userId: user.id, lessonId } });
  return NextResponse.json({ isFavorite: true }, { status: 201 });
}
