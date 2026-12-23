import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isStaff } from '@/lib/auth';
import { getClientIp, isSafeUrl, logAudit, verifyOrigin } from '@/lib/security';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await getCurrentUser();
  const staff = isStaff(user);

  const course = await prisma.course.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: {
      subject: true,
      teacher: { include: { user: { select: { name: true, email: true } } } },
      units: {
        orderBy: { sortOrder: 'asc' },
        include: {
          lessons: {
            where: staff ? {} : { isPublished: true },
            orderBy: { sortOrder: 'asc' },
            include: {
              video: { select: { id: true, provider: true, durationSec: true, thumbnailUrl: true } },
            },
          },
        },
      },
      quizzes: {
        where: staff ? {} : { isPublished: true },
        include: { _count: { select: { questions: true } } },
      },
      resources: true,
      _count: { select: { enrollments: true, lessons: true } },
    },
  });

  if (!course || (!course.isPublished && !staff)) {
    return NextResponse.json({ error: 'الدورة غير موجودة' }, { status: 404 });
  }

  let enrollment = null;
  if (user?.studentId) {
    enrollment = await prisma.enrollment.findUnique({
      where: { studentId_courseId: { studentId: user.studentId, courseId: course.id } },
    });
  }

  return NextResponse.json({ course, enrollment });
}

const patchCourseSchema = z.object({
  titleAr: z.string().trim().min(3).max(160).optional(),
  titleEn: z.string().trim().max(160).optional(),
  titleTr: z.string().trim().max(160).optional(),
  descriptionAr: z.string().trim().min(5).max(2000).optional(),
  thumbnailUrl: z.string().trim().optional(),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
  term: z.string().trim().max(80).optional(),
  subjectId: z.string().min(1).optional(),
  isPaid: z.boolean().optional(),
  price: z.number().min(0).max(10000).optional(),
  isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  addUnit: z
    .object({
      titleAr: z.string().trim().min(2).max(160),
      titleEn: z.string().trim().max(160).optional(),
      sortOrder: z.number().int().min(1).optional(),
    })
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
    const parsed = patchCourseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'بيانات غير صالحة' }, { status: 400 });
    }

    const { addUnit, ...fields } = parsed.data;
    if (fields.thumbnailUrl && !isSafeUrl(fields.thumbnailUrl)) {
      return NextResponse.json({ error: 'رابط الصورة غير صالح' }, { status: 400 });
    }

    if (addUnit) {
      const count = await prisma.unit.count({ where: { courseId: id } });
      const unit = await prisma.unit.create({
        data: {
          courseId: id,
          titleAr: addUnit.titleAr,
          titleEn: addUnit.titleEn || addUnit.titleAr,
          sortOrder: addUnit.sortOrder ?? count + 1,
        },
      });
      await logAudit({
        actorId: user!.id,
        action: 'UNIT_CREATE',
        entityType: 'Unit',
        entityId: unit.id,
        metadata: { courseId: id, titleAr: unit.titleAr },
        ipAddress: getClientIp(req),
      });
      return NextResponse.json({ unit });
    }

    const updated = await prisma.course.update({
      where: { id },
      data: fields,
      include: { units: true, subject: true },
    });

    await logAudit({
      actorId: user!.id,
      action: 'COURSE_UPDATE',
      entityType: 'Course',
      entityId: id,
      metadata: fields,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ course: updated });
  } catch (err) {
    console.error('Patch course error:', err);
    return NextResponse.json({ error: 'تعذر تحديث الدورة' }, { status: 500 });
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
    await prisma.course.delete({ where: { id } });
    await logAudit({
      actorId: user!.id,
      action: 'COURSE_DELETE',
      entityType: 'Course',
      entityId: id,
      ipAddress: getClientIp(req),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Delete course error:', err);
    return NextResponse.json({ error: 'تعذر حذف الدورة' }, { status: 500 });
  }
}
