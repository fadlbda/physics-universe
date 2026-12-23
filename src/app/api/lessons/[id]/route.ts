import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { canAccessLesson, getCurrentUser, isStaff } from '@/lib/auth';
import { getClientIp, isSafeUrl, logAudit, verifyOrigin } from '@/lib/security';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await getCurrentUser();
  const staff = isStaff(user);

  const lesson = await prisma.lesson.findUnique({
    where: { id },
    include: {
      course: {
        include: {
          subject: true,
          teacher: { include: { user: { select: { name: true } } } },
        },
      },
      unit: true,
      video: true,
      parts: { orderBy: { sortOrder: 'asc' } },
      resources: true,
      quizzes: {
        where: staff ? {} : { isPublished: true },
        select: { id: true, titleAr: true, timeLimitMin: true },
      },
    },
  });

  if (!lesson || (!lesson.isPublished && !staff)) {
    return NextResponse.json({ error: 'الدرس غير موجود' }, { status: 404 });
  }

  const hasAccess = await canAccessLesson(user, lesson);

  // Fetch playlist (sibling lessons in same course)
  const playlist = await prisma.lesson.findMany({
    where: { courseId: lesson.courseId, ...(staff ? {} : { isPublished: true }) },
    orderBy: [{ unit: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
    select: {
      id: true,
      titleAr: true,
      titleEn: true,
      durationSec: true,
      isFree: true,
      sortOrder: true,
      unit: { select: { titleAr: true } },
      _count: { select: { parts: true } },
    },
  });

  let watchProgress = null;
  let isFavorite = false;
  if (user) {
    watchProgress = await prisma.watchProgress.findUnique({
      where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
    });
    const fav = await prisma.favorite.findUnique({
      where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
    });
    isFavorite = Boolean(fav);
  }

  return NextResponse.json({
    lesson,
    hasAccess,
    watchProgress,
    isFavorite,
    playlist,
  });
}

const patchLessonSchema = z.object({
  titleAr: z.string().trim().min(2).max(200).optional(),
  titleEn: z.string().trim().max(200).optional(),
  titleTr: z.string().trim().max(200).optional(),
  description: z.string().trim().max(3000).optional(),
  summary: z.string().trim().max(3000).optional(),
  teacherNotes: z.string().trim().max(2000).optional(),
  equationLatex: z.string().trim().max(500).optional(),
  term: z.string().trim().max(80).optional(),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']).optional(),
  sortOrder: z.number().int().min(1).optional(),
  isFree: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  durationSec: z.number().int().min(1).optional(),
  unitId: z.string().min(1).optional(),
  provider: z.enum(['LOCAL', 'HLS', 'EXTERNAL', 'YOUTUBE', 'VIMEO']).optional(),
  sourceUrl: z.string().trim().optional(),
  sources: z.record(z.string(), z.string()).optional(),
  thumbnailUrl: z.string().trim().optional(),
  parts: z
    .array(
      z.object({
        titleAr: z.string().trim().min(2).max(200),
        summary: z.string().trim().max(600).optional().default(''),
        startSec: z.number().int().min(0).default(0),
        endSec: z.number().int().min(0).default(0),
      })
    )
    .optional(),
});

export async function PATCH(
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

  try {
    const body = await req.json();
    const parsed = patchLessonSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'بيانات غير صالحة' }, { status: 400 });
    }

    const { provider, sourceUrl, sources, thumbnailUrl, parts, ...lessonFields } = parsed.data;
    if (thumbnailUrl && !isSafeUrl(thumbnailUrl)) {
      return NextResponse.json({ error: 'رابط الصورة غير صالح' }, { status: 400 });
    }

    const updated = await prisma.lesson.update({
      where: { id },
      data: lessonFields,
      include: { video: true, parts: { orderBy: { sortOrder: 'asc' } } },
    });

    if (parts) {
      await prisma.videoPart.deleteMany({ where: { lessonId: id } });
      if (parts.length > 0) {
        await prisma.videoPart.createMany({
          data: parts.map((p, idx) => ({
            lessonId: id,
            titleAr: p.titleAr,
            summary: p.summary,
            startSec: p.startSec,
            endSec: p.endSec,
            sortOrder: idx + 1,
          })),
        });
      }
    }

    if (provider || sourceUrl || sources || thumbnailUrl) {
      await prisma.video.upsert({
        where: { lessonId: id },
        update: {
          ...(provider ? { provider } : {}),
          ...(sourceUrl ? { sourceUrl } : {}),
          ...(sources ? { sourcesJson: JSON.stringify(sources) } : {}),
          ...(thumbnailUrl ? { thumbnailUrl } : {}),
          ...(lessonFields.durationSec ? { durationSec: lessonFields.durationSec } : {}),
        },
        create: {
          lessonId: id,
          provider: provider || 'LOCAL',
          sourceUrl: sourceUrl || 'videos/quantum-intro-720p.mp4',
          sourcesJson: JSON.stringify(sources || {}),
          thumbnailUrl: thumbnailUrl || '/images/course-quantum.jpg',
          durationSec: lessonFields.durationSec || 600,
        },
      });
    }

    await logAudit({
      actorId: user!.id,
      action: 'LESSON_UPDATE',
      entityType: 'Lesson',
      entityId: id,
      metadata: lessonFields,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ lesson: updated });
  } catch (err) {
    console.error('Update lesson error:', err);
    return NextResponse.json({ error: 'تعذر تحديث الدرس' }, { status: 500 });
  }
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
  try {
    await prisma.lesson.delete({ where: { id } });
    await logAudit({
      actorId: user!.id,
      action: 'LESSON_DELETE',
      entityType: 'Lesson',
      entityId: id,
      ipAddress: getClientIp(req),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Delete lesson error:', err);
    return NextResponse.json({ error: 'تعذر حذف الدرس' }, { status: 500 });
  }
}
