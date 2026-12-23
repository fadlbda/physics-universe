import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isStaff } from '@/lib/auth';
import { getClientIp, logAudit, verifyOrigin } from '@/lib/security';

export async function GET(req: NextRequest) {
  const courseId = req.nextUrl.searchParams.get('courseId') || '';
  const includeDrafts = req.nextUrl.searchParams.get('includeDrafts') === 'true';
  const user = await getCurrentUser();
  const staff = isStaff(user);

  const where: Record<string, unknown> = {};
  if (!(staff && includeDrafts)) where.isPublished = true;
  if (courseId) where.courseId = courseId;

  const quizzes = await prisma.quiz.findMany({
    where,
    include: {
      course: { select: { id: true, slug: true, titleAr: true, titleEn: true } },
      lesson: { select: { id: true, titleAr: true } },
      _count: { select: { questions: true, attempts: true } },
      ...(user
        ? {
            attempts: {
              where: { userId: user.id },
              orderBy: { completedAt: 'desc' },
              take: 5,
            },
          }
        : {}),
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ quizzes });
}

const questionSchema = z.object({
  type: z.enum(['MCQ', 'TRUE_FALSE', 'NUMERIC']).default('MCQ'),
  prompt: z.string().trim().min(3).max(1000),
  equationLatex: z.string().trim().max(400).optional().default(''),
  options: z.array(z.string().trim()).optional().default([]),
  correctAnswer: z.string().trim().min(1).max(300),
  tolerance: z.number().min(0).max(100).optional().default(0.05),
  explanation: z.string().trim().max(1500).optional().default(''),
  points: z.number().int().min(1).max(100).default(10),
});

const createQuizSchema = z.object({
  courseId: z.string().min(1),
  lessonId: z.string().optional().nullable(),
  titleAr: z.string().trim().min(3).max(200),
  titleEn: z.string().trim().max(200).optional().default(''),
  titleTr: z.string().trim().max(200).optional().default(''),
  description: z.string().trim().max(1000).optional().default(''),
  timeLimitMin: z.number().int().min(1).max(180).default(15),
  passingScore: z.number().int().min(10).max(100).default(60),
  isPublished: z.boolean().default(true),
  questions: z.array(questionSchema).min(1, 'يجب إضافة سؤال واحد على الأقل'),
});

export async function POST(req: NextRequest) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!isStaff(user)) {
    return NextResponse.json({ error: 'صلاحية للأستاذ والإدارة فقط' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = createQuizSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'بيانات الاختبار غير صالحة' }, { status: 400 });
    }

    const d = parsed.data;
    const quiz = await prisma.quiz.create({
      data: {
        courseId: d.courseId,
        lessonId: d.lessonId || null,
        titleAr: d.titleAr,
        titleEn: d.titleEn || d.titleAr,
        titleTr: d.titleTr || d.titleAr,
        description: d.description,
        timeLimitMin: d.timeLimitMin,
        passingScore: d.passingScore,
        isPublished: d.isPublished,
        questions: {
          create: d.questions.map((q, idx) => ({
            type: q.type,
            prompt: q.prompt,
            equationLatex: q.equationLatex,
            optionsJson: JSON.stringify(q.type === 'TRUE_FALSE' ? ['صح', 'خطأ'] : q.options),
            correctAnswer: q.correctAnswer,
            tolerance: q.tolerance,
            explanation: q.explanation,
            points: q.points,
            sortOrder: idx + 1,
          })),
        },
      },
      include: { questions: true, course: { select: { titleAr: true } } },
    });

    await logAudit({
      actorId: user!.id,
      action: 'QUIZ_CREATE',
      entityType: 'Quiz',
      entityId: quiz.id,
      metadata: { titleAr: quiz.titleAr, questionCount: d.questions.length },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ quiz }, { status: 201 });
  } catch (err) {
    console.error('Create quiz error:', err);
    return NextResponse.json({ error: 'تعذر إنشاء الاختبار' }, { status: 500 });
  }
}
