import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { verifyOrigin } from '@/lib/security';

const bookmarkSchema = z.object({
  itemType: z.enum(['BOOK', 'LESSON', 'EQUATION', 'QUESTION', 'IMAGE', 'EXPERIMENT']),
  itemId: z.string().trim().min(1).max(120),
  title: z.string().trim().min(1).max(200),
  subtitle: z.string().trim().max(240).optional().default(''),
  url: z.string().trim().max(400).optional().default(''),
  meta: z.record(z.string(), z.unknown()).optional().default({}),
});

const noteSchema = z.object({
  kind: z.literal('NOTE'),
  title: z.string().trim().min(1).max(180),
  content: z.string().trim().min(1).max(4000),
  relatedType: z.enum(['LESSON', 'BOOK', 'QUESTION', 'EXPERIMENT', 'GENERAL']).optional().default('GENERAL'),
  relatedId: z.string().trim().max(120).optional().default(''),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'يرجى تسجيل الدخول' }, { status: 401 });

  try {
    const [bookmarks, notes, experimentResults, attempts] = await Promise.all([
      prisma.studentBookmark.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      prisma.scientificNote.findMany({
        where: { userId: user.id },
        orderBy: { updatedAt: 'desc' },
        take: 60,
      }),
      prisma.experimentResult.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
        take: 30,
      }),
      prisma.bankQuestionAttempt.findMany({
        where: { userId: user.id },
        include: { question: { select: { field: true, topic: true, difficulty: true } } },
        orderBy: { createdAt: 'desc' },
        take: 250,
      }),
    ]);

    const totalXp = attempts.reduce((s, a) => s + a.xpEarned, 0);
    const totalAttempts = attempts.length;
    const correctAttempts = attempts.filter((a) => a.isCorrect).length;
    const accuracyPct = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;
    const studentLevel = Math.floor(totalXp / 200) + 1;

    // Performance-based field weakness analysis
    const byField: Record<string, { total: number; correct: number }> = {};
    for (const a of attempts) {
      const f = a.question.field;
      if (!byField[f]) byField[f] = { total: 0, correct: 0 };
      byField[f].total += 1;
      if (a.isCorrect) byField[f].correct += 1;
    }

    const weakFields = Object.entries(byField)
      .map(([field, st]) => ({
        field,
        total: st.total,
        accuracy: Math.round((st.correct / st.total) * 100),
      }))
      .sort((a, b) => a.accuracy - b.accuracy);

    const recommendations = weakFields.slice(0, 3).map((wf) => ({
      field: wf.field,
      accuracy: wf.accuracy,
      actionLabel: `تدريب إضافي في ${wf.field} (دقتك الحالية ${wf.accuracy}%)`,
      href: `/question-bank?field=${wf.field}`,
    }));

    return NextResponse.json({
      bookmarks: bookmarks.map((b) => ({
        ...b,
        meta: JSON.parse(b.metaJson || '{}'),
      })),
      notes,
      experimentResults: experimentResults.map((e) => ({
        ...e,
        params: JSON.parse(e.paramsJson || '{}'),
        metrics: JSON.parse(e.metricsJson || '[]'),
      })),
      analytics: {
        totalXp,
        studentLevel,
        totalAttempts,
        correctAttempts,
        accuracyPct,
        weakFields,
        recommendations,
      },
    });
  } catch (err) {
    console.error('GET /api/student/library error:', err);
    return NextResponse.json({ error: 'تعذر تحميل مكتبتك العلمية' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'يرجى تسجيل الدخول' }, { status: 401 });

  try {
    const body = await req.json();

    if (body?.kind === 'NOTE') {
      const parsedNote = noteSchema.safeParse(body);
      if (!parsedNote.success) {
        return NextResponse.json({ error: 'بيانات الملاحظة غير مكتملة' }, { status: 400 });
      }
      const n = parsedNote.data;
      const note = await prisma.scientificNote.create({
        data: {
          userId: user.id,
          title: n.title,
          content: n.content,
          relatedType: n.relatedType,
          relatedId: n.relatedId,
        },
      });
      return NextResponse.json({ note }, { status: 201 });
    }

    const parsed = bookmarkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'بيانات العنصر المحفوظ غير صالحة' }, { status: 400 });
    }
    const d = parsed.data;
    const bookmark = await prisma.studentBookmark.upsert({
      where: {
        userId_itemType_itemId: {
          userId: user.id,
          itemType: d.itemType,
          itemId: d.itemId,
        },
      },
      update: {
        title: d.title,
        subtitle: d.subtitle,
        url: d.url,
        metaJson: JSON.stringify(d.meta),
      },
      create: {
        userId: user.id,
        itemType: d.itemType,
        itemId: d.itemId,
        title: d.title,
        subtitle: d.subtitle,
        url: d.url,
        metaJson: JSON.stringify(d.meta),
      },
    });
    return NextResponse.json({ bookmark }, { status: 201 });
  } catch (err) {
    console.error('POST /api/student/library error:', err);
    return NextResponse.json({ error: 'تعذر الحفظ في المكتبة العلمية' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'يرجى تسجيل الدخول' }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id') || '';
    const kind = searchParams.get('kind') || 'BOOKMARK';
    if (!id) return NextResponse.json({ error: 'المعرف مطلوب' }, { status: 400 });

    if (kind === 'NOTE') {
      await prisma.scientificNote.deleteMany({ where: { id, userId: user.id } });
    } else if (kind === 'EXPERIMENT') {
      await prisma.experimentResult.deleteMany({ where: { id, userId: user.id } });
    } else {
      await prisma.studentBookmark.deleteMany({ where: { id, userId: user.id } });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/student/library error:', err);
    return NextResponse.json({ error: 'تعذر الحذف' }, { status: 500 });
  }
}
