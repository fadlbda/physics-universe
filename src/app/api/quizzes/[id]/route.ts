import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isStaff } from '@/lib/auth';
import { getClientIp, logAudit, verifyOrigin } from '@/lib/security';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await getCurrentUser();
  const staff = isStaff(user);

  const quiz = await prisma.quiz.findUnique({
    where: { id },
    include: {
      course: { select: { id: true, slug: true, titleAr: true } },
      questions: { orderBy: { sortOrder: 'asc' } },
      ...(user
        ? {
            attempts: {
              where: { userId: user.id },
              orderBy: { completedAt: 'desc' },
              take: 10,
            },
          }
        : {}),
    },
  });

  if (!quiz || (!quiz.isPublished && !staff)) {
    return NextResponse.json({ error: 'الاختبار غير موجود' }, { status: 404 });
  }

  // Never leak correct answers before submission for students
  const sanitizedQuestions = quiz.questions.map((q) => ({
    id: q.id,
    type: q.type,
    prompt: q.prompt,
    equationLatex: q.equationLatex,
    options: JSON.parse(q.optionsJson || '[]') as string[],
    points: q.points,
    sortOrder: q.sortOrder,
    ...(staff ? { correctAnswer: q.correctAnswer, explanation: q.explanation, tolerance: q.tolerance } : {}),
  }));

  return NextResponse.json({
    quiz: {
      ...quiz,
      questions: sanitizedQuestions,
    },
  });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!isStaff(user)) {
    return NextResponse.json({ error: 'صلاحية للأستاذ والإدارة فقط' }, { status: 403 });
  }
  const { id } = await context.params;
  await prisma.quiz.delete({ where: { id } });
  await logAudit({
    actorId: user!.id,
    action: 'QUIZ_DELETE',
    entityType: 'Quiz',
    entityId: id,
    ipAddress: getClientIp(req),
  });
  return NextResponse.json({ ok: true });
}
