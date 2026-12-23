import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { verifyOrigin } from '@/lib/security';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'يجب تسجيل الدخول' }, { status: 401 });
  }

  const history = await prisma.watchProgress.findMany({
    where: { userId: user.id },
    orderBy: { lastWatchedAt: 'desc' },
    take: 30,
    include: {
      lesson: {
        include: {
          course: { select: { id: true, slug: true, titleAr: true, titleEn: true, titleTr: true, thumbnailUrl: true } },
          unit: { select: { titleAr: true } },
        },
      },
    },
  });

  const continueLearning = history.find((h) => !h.completed) || history[0] || null;

  return NextResponse.json({ history, continueLearning });
}

const progressSchema = z.object({
  lessonId: z.string().min(1),
  positionSec: z.number().min(0),
  durationSec: z.number().min(0).default(0),
  incrementView: z.boolean().optional().default(false),
});

export async function POST(req: NextRequest) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = progressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'بيانات التقدم غير صالحة' }, { status: 400 });
    }

    const { lessonId, positionSec, durationSec, incrementView } = parsed.data;
    const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
    if (!lesson) {
      return NextResponse.json({ error: 'الدرس غير موجود' }, { status: 404 });
    }

    if (incrementView) {
      await prisma.lesson.update({
        where: { id: lessonId },
        data: { viewCount: { increment: 1 } },
      });
    }

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ ok: true, guest: true });
    }

    const safeDuration = Math.max(durationSec, lesson.durationSec, 1);
    const completed = positionSec / safeDuration >= 0.85;

    const prev = await prisma.watchProgress.findUnique({
      where: { userId_lessonId: { userId: user.id, lessonId } },
    });

    const deltaSec = Math.max(0, Math.min(30, Math.floor(positionSec - (prev?.positionSec || 0))));

    const progress = await prisma.watchProgress.upsert({
      where: { userId_lessonId: { userId: user.id, lessonId } },
      update: {
        positionSec: Math.floor(positionSec),
        durationSec: Math.floor(safeDuration),
        completed: prev?.completed ? true : completed,
        lastWatchedAt: new Date(),
      },
      create: {
        userId: user.id,
        lessonId,
        positionSec: Math.floor(positionSec),
        durationSec: Math.floor(safeDuration),
        completed,
        lastWatchedAt: new Date(),
      },
    });

    // Update student aggregate stats & course enrollment progress
    if (user.studentId) {
      const [totalLessonsInCourse, completedInCourse, totalCompletedByUser] = await Promise.all([
        prisma.lesson.count({ where: { courseId: lesson.courseId, isPublished: true } }),
        prisma.watchProgress.count({
          where: {
            userId: user.id,
            completed: true,
            lesson: { courseId: lesson.courseId },
          },
        }),
        prisma.watchProgress.count({ where: { userId: user.id, completed: true } }),
      ]);

      const pct = totalLessonsInCourse > 0 ? Math.min(100, Math.round((completedInCourse / totalLessonsInCourse) * 100)) : 0;

      await prisma.student.update({
        where: { id: user.studentId },
        data: {
          totalWatchSec: { increment: deltaSec },
          completedLessons: totalCompletedByUser,
        },
      });

      const enrollment = await prisma.enrollment.findUnique({
        where: { studentId_courseId: { studentId: user.studentId, courseId: lesson.courseId } },
      });
      if (enrollment) {
        await prisma.enrollment.update({
          where: { id: enrollment.id },
          data: {
            progressPct: pct,
            status: pct >= 100 ? 'COMPLETED' : enrollment.status,
          },
        });
      }
    }

    return NextResponse.json({ progress });
  } catch (err) {
    console.error('Progress error:', err);
    return NextResponse.json({ error: 'تعذر حفظ نقطة المشاهدة' }, { status: 500 });
  }
}
