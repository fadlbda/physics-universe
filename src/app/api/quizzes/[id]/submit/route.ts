import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { checkRateLimit, getClientIp, verifyOrigin } from '@/lib/security';

const submitSchema = z.object({
  answers: z.record(z.string(), z.string()),
  timeTakenSec: z.number().int().min(0).default(0),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'يرجى تسجيل الدخول لإرسال إجاباتك وحفظ النتيجة.' }, { status: 401 });
  }

  const rl = checkRateLimit(`quiz-submit:${user.id}:${getClientIp(req)}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'يرجى الانتظار قليلاً قبل إعادة المحاولة.' }, { status: 429 });
  }

  const { id } = await context.params;

  try {
    const body = await req.json();
    const parsed = submitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'تنسيق الإجابات غير صالح' }, { status: 400 });
    }

    const quiz = await prisma.quiz.findUnique({
      where: { id },
      include: { questions: { orderBy: { sortOrder: 'asc' } } },
    });

    if (!quiz) {
      return NextResponse.json({ error: 'الاختبار غير موجود' }, { status: 404 });
    }

    let score = 0;
    let maxScore = 0;

    const breakdown = quiz.questions.map((q) => {
      maxScore += q.points;
      const submitted = (parsed.data.answers[q.id] || '').trim();
      let isCorrect = false;

      if (q.type === 'NUMERIC') {
        const expectedNum = parseFloat(q.correctAnswer);
        const givenNum = parseFloat(submitted.replace(',', '.'));
        if (!Number.isNaN(expectedNum) && !Number.isNaN(givenNum)) {
          isCorrect = Math.abs(expectedNum - givenNum) <= (q.tolerance ?? 0.05);
        }
      } else {
        isCorrect = submitted.toLowerCase() === q.correctAnswer.trim().toLowerCase();
      }

      if (isCorrect) score += q.points;

      return {
        questionId: q.id,
        prompt: q.prompt,
        equationLatex: q.equationLatex,
        submitted,
        correctAnswer: q.correctAnswer,
        isCorrect,
        explanation: q.explanation,
        points: q.points,
        earned: isCorrect ? q.points : 0,
      };
    });

    const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    const passed = percentage >= quiz.passingScore;

    const attempt = await prisma.quizAttempt.create({
      data: {
        quizId: quiz.id,
        userId: user.id,
        answersJson: JSON.stringify(parsed.data.answers),
        score,
        maxScore,
        percentage,
        passed,
        timeTakenSec: parsed.data.timeTakenSec,
      },
    });

    return NextResponse.json({
      attempt,
      breakdown,
      passingScore: quiz.passingScore,
    });
  } catch (err) {
    console.error('Submit quiz error:', err);
    return NextResponse.json({ error: 'تعذر تصحيح الاختبار' }, { status: 500 });
  }
}
