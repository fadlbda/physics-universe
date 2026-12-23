import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const field = (searchParams.get('field') || 'ALL').toUpperCase();
    const difficulty = (searchParams.get('difficulty') || 'ALL').toUpperCase();
    const type = (searchParams.get('type') || 'ALL').toUpperCase();
    const q = (searchParams.get('q') || '').trim();
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = Math.min(25, Math.max(6, parseInt(searchParams.get('limit') || '12', 10) || 12));

    const where: Record<string, unknown> = {};
    if (field !== 'ALL') where.field = field;
    if (difficulty !== 'ALL') where.difficulty = difficulty;
    if (type !== 'ALL') where.type = type;
    if (q) {
      where.OR = [
        { questionText: { contains: q } },
        { topic: { contains: q } },
        { code: { contains: q } },
      ];
    }

    const [total, items, fieldBreakdown, user] = await Promise.all([
      prisma.bankQuestion.count({ where }),
      prisma.bankQuestion.findMany({
        where,
        orderBy: { code: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          code: true,
          field: true,
          topic: true,
          difficulty: true,
          type: true,
          questionText: true,
          optionsJson: true,
          equationLatex: true,
          units: true,
          hint: true,
          reference: true,
          estTimeSec: true,
          xpValue: true,
        },
      }),
      prisma.bankQuestion.groupBy({ by: ['field'], _count: { id: true } }),
      getCurrentUser(),
    ]);

    // Student real performance summary & weakness detection
    let stats: {
      totalAttempts: number;
      correctCount: number;
      accuracyPct: number;
      totalXp: number;
      studentLevel: number;
      weakTopics: Array<{ topic: string; field: string; wrongCount: number }>;
    } | null = null;

    if (user) {
      const attempts = await prisma.bankQuestionAttempt.findMany({
        where: { userId: user.id },
        include: { question: { select: { topic: true, field: true } } },
        orderBy: { createdAt: 'desc' },
        take: 300,
      });
      const totalAttempts = attempts.length;
      const correctCount = attempts.filter((a) => a.isCorrect).length;
      const totalXp = attempts.reduce((s, a) => s + a.xpEarned, 0);
      const wrongByTopic = new Map<string, { topic: string; field: string; wrongCount: number }>();
      for (const a of attempts) {
        if (!a.isCorrect) {
          const key = a.question.topic;
          const prev = wrongByTopic.get(key) || { topic: a.question.topic, field: a.question.field, wrongCount: 0 };
          prev.wrongCount += 1;
          wrongByTopic.set(key, prev);
        }
      }
      stats = {
        totalAttempts,
        correctCount,
        accuracyPct: totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 0,
        totalXp,
        studentLevel: Math.floor(totalXp / 150) + 1,
        weakTopics: Array.from(wrongByTopic.values())
          .sort((a, b) => b.wrongCount - a.wrongCount)
          .slice(0, 4),
      };
    }

    return NextResponse.json({
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      fieldBreakdown: Object.fromEntries(fieldBreakdown.map((f) => [f.field, f._count.id])),
      questions: items.map((qItem) => ({
        ...qItem,
        options: JSON.parse(qItem.optionsJson || '[]') as string[],
      })),
      stats,
    });
  } catch (err) {
    console.error('GET /api/question-bank error:', err);
    return NextResponse.json({ error: 'تعذر تحميل بنك الأسئلة العلمية' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || (user.role !== 'ADMIN' && user.role !== 'TEACHER')) {
    return NextResponse.json({ error: 'صلاحية للأستاذ والإدارة فقط' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const field = String(body.field || 'PHYSICS').toUpperCase();
    const topic = String(body.topic || '').trim();
    const difficulty = String(body.difficulty || 'LEVEL_2').toUpperCase();
    const type = String(body.type || 'MCQ').toUpperCase();
    const questionText = String(body.questionText || '').trim();
    const options = Array.isArray(body.options) ? body.options.map((o: unknown) => String(o).trim()).filter(Boolean) : [];
    const correctAnswer = String(body.correctAnswer || '').trim();
    const scientificExplanation = String(body.scientificExplanation || '').trim();
    const detailedSolution = String(body.detailedSolution || '').trim();
    const equationLatex = String(body.equationLatex || '').trim();
    const hint = String(body.hint || '').trim();
    const units = String(body.units || 'SI').trim();

    if (questionText.length < 8 || !topic || options.length < 2 || !correctAnswer || !hint) {
      return NextResponse.json({ error: 'يرجى استكمال نص السؤال والخيارات والإجابة الصحيحة والتلميح' }, { status: 400 });
    }

    const prefix = field.slice(0, 3).toUpperCase();
    const code = `${prefix}-M${Date.now().toString(36).toUpperCase().slice(-5)}`;
    const xpMap: Record<string, number> = { LEVEL_1: 15, LEVEL_2: 20, LEVEL_3: 30, LEVEL_4: 40, LEVEL_5: 50 };

    const created = await prisma.bankQuestion.create({
      data: {
        code,
        field,
        topic,
        difficulty,
        type,
        questionText,
        optionsJson: JSON.stringify(options),
        correctAnswer,
        scientificExplanation: scientificExplanation || detailedSolution || 'شرح علمي معتمد من الأستاذ Likardo.',
        detailedSolution: detailedSolution || `الإجابة الصحيحة هي: ${correctAnswer}.`,
        equationLatex,
        units,
        hint,
        reference: 'أكاديمية الأستاذ Likardo (@likardo54)',
        xpValue: xpMap[difficulty] || 20,
      },
    });

    return NextResponse.json({ question: created }, { status: 201 });
  } catch (err) {
    console.error('POST /api/question-bank error:', err);
    return NextResponse.json({ error: 'تعذر إضافة السؤال إلى بنك الأسئلة' }, { status: 500 });
  }
}
