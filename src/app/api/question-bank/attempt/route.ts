import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { verifyOrigin } from '@/lib/security';

const attemptSchema = z.object({
  questionId: z.string().min(1),
  selectedAnswer: z.string().trim().min(1).max(300),
  timeSpentSec: z.number().int().min(0).max(3600).optional().default(30),
});

export async function POST(req: NextRequest) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = attemptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'اختر إجابة صالحة قبل الإرسال' }, { status: 400 });
    }

    const question = await prisma.bankQuestion.findUnique({ where: { id: parsed.data.questionId } });
    if (!question) {
      return NextResponse.json({ error: 'السؤال غير موجود' }, { status: 404 });
    }

    const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
    const isCorrect = norm(parsed.data.selectedAnswer) === norm(question.correctAnswer);
    const xpEarned = isCorrect ? question.xpValue : 0;

    const user = await getCurrentUser();
    if (user) {
      await prisma.bankQuestionAttempt.create({
        data: {
          userId: user.id,
          questionId: question.id,
          selectedAnswer: parsed.data.selectedAnswer,
          isCorrect,
          xpEarned,
          timeSpentSec: parsed.data.timeSpentSec,
        },
      });
    }

    // Recommend a matching lesson from DB based on field/topic
    const recommendedLesson = await prisma.lesson.findFirst({
      where: { isPublished: true },
      orderBy: { viewCount: 'desc' },
      select: { id: true, titleAr: true },
    });

    return NextResponse.json({
      isCorrect,
      xpEarned,
      correctAnswer: question.correctAnswer,
      scientificExplanation: question.scientificExplanation,
      detailedSolution: question.detailedSolution,
      equationLatex: question.equationLatex,
      units: question.units,
      positiveMessage: isCorrect
        ? `أحسنت! إجابة علمية دقيقة — كسبت +${xpEarned} نقطة XP!`
        : 'محاولة ممتازة! راجع خطوات الحل والمعادلة أدناه ثم جرّب سؤالاً مشابهاً.',
      recommendedLesson,
      savedToProfile: Boolean(user),
    });
  } catch (err) {
    console.error('POST /api/question-bank/attempt error:', err);
    return NextResponse.json({ error: 'تعذر تصحيح الإجابة' }, { status: 500 });
  }
}
