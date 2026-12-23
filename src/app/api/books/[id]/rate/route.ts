import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { verifyOrigin } from '@/lib/security';

const rateSchema = z.object({
  rating: z.number().int().min(1).max(5),
  review: z.string().trim().max(500).optional().default(''),
});

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'يرجى تسجيل الدخول لتقييم الكتب' }, { status: 401 });

  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = rateSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: 'التقييم يجب أن يكون من 1 إلى 5' }, { status: 400 });

    const book = await prisma.book.findUnique({ where: { id } });
    if (!book) return NextResponse.json({ error: 'الكتاب غير موجود' }, { status: 404 });

    await prisma.bookRating.upsert({
      where: { userId_bookId: { userId: user.id, bookId: id } },
      update: { rating: parsed.data.rating, review: parsed.data.review },
      create: { userId: user.id, bookId: id, rating: parsed.data.rating, review: parsed.data.review },
    });

    const ratings = await prisma.bookRating.findMany({ where: { bookId: id }, select: { rating: true } });
    const avgRating = Number((ratings.reduce((s, r) => s + r.rating, 0) / ratings.length).toFixed(1));

    return NextResponse.json({ ok: true, avgRating, ratingCount: ratings.length });
  } catch (err) {
    console.error('POST /api/books/[id]/rate error:', err);
    return NextResponse.json({ error: 'تعذر حفظ التقييم' }, { status: 500 });
  }
}
