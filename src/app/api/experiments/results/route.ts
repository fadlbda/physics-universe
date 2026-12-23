import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { verifyOrigin } from '@/lib/security';

const saveResultSchema = z.object({
  experimentId: z.string().trim().min(2).max(60),
  experimentTitle: z.string().trim().min(2).max(160),
  params: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).default({}),
  metrics: z.array(z.object({ label: z.string(), val: z.string() })).default([]),
  notes: z.string().trim().max(1000).optional().default(''),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'يرجى تسجيل الدخول' }, { status: 401 });

  try {
    const results = await prisma.experimentResult.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 40,
    });
    return NextResponse.json({
      results: results.map((r) => ({
        id: r.id,
        experimentId: r.experimentId,
        experimentTitle: r.experimentTitle,
        params: JSON.parse(r.paramsJson || '{}'),
        metrics: JSON.parse(r.metricsJson || '[]'),
        notes: r.notes,
        createdAt: r.createdAt,
      })),
    });
  } catch (err) {
    console.error('GET /api/experiments/results error:', err);
    return NextResponse.json({ error: 'تعذر تحميل نتائج التجارب' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'يرجى تسجيل الدخول لحفظ نتائج التجارب' }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = saveResultSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'بيانات نتيجة التجربة غير صالحة' }, { status: 400 });
    }
    const d = parsed.data;
    const saved = await prisma.experimentResult.create({
      data: {
        userId: user.id,
        experimentId: d.experimentId,
        experimentTitle: d.experimentTitle,
        paramsJson: JSON.stringify(d.params),
        metricsJson: JSON.stringify(d.metrics),
        notes: d.notes,
      },
    });
    return NextResponse.json({ result: saved }, { status: 201 });
  } catch (err) {
    console.error('POST /api/experiments/results error:', err);
    return NextResponse.json({ error: 'تعذر حفظ نتيجة التجربة' }, { status: 500 });
  }
}
