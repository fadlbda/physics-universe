import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isStaff } from '@/lib/auth';
import { getClientIp, logAudit, verifyOrigin } from '@/lib/security';

export async function GET() {
  const user = await getCurrentUser();
  if (!isStaff(user)) {
    return NextResponse.json({ error: 'هذه اللوحة مخصصة للأستاذ والإدارة فقط.' }, { status: 403 });
  }

  const [
    totalStudents,
    totalCourses,
    totalLessons,
    totalQuizzes,
    totalResources,
    viewsAgg,
    topLessons,
    students,
    courses,
    subjects,
    lessons,
    quizzes,
    recentAttempts,
    resources,
    notifications,
    contactMessages,
    auditLogs,
    settingsRows,
    teacher,
  ] = await Promise.all([
    prisma.student.count(),
    prisma.course.count(),
    prisma.lesson.count(),
    prisma.quiz.count(),
    prisma.resource.count(),
    prisma.lesson.aggregate({ _sum: { viewCount: true } }),
    prisma.lesson.findMany({
      orderBy: { viewCount: 'desc' },
      take: 6,
      include: { course: { select: { titleAr: true } } },
    }),
    prisma.student.findMany({
      orderBy: { joinedAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true, isActive: true, createdAt: true } },
        enrollments: { include: { course: { select: { id: true, titleAr: true } } } },
      },
    }),
    prisma.course.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        subject: true,
        units: { orderBy: { sortOrder: 'asc' } },
        _count: { select: { lessons: true, enrollments: true, quizzes: true } },
      },
    }),
    prisma.subject.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { courses: true } } },
    }),
    prisma.lesson.findMany({
      orderBy: [{ createdAt: 'desc' }],
      include: {
        course: { select: { id: true, titleAr: true } },
        unit: { select: { id: true, titleAr: true } },
        video: true,
        parts: { orderBy: { sortOrder: 'asc' } },
        _count: { select: { resources: true, parts: true } },
      },
    }),
    prisma.quiz.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        course: { select: { id: true, titleAr: true } },
        _count: { select: { questions: true, attempts: true } },
      },
    }),
    prisma.quizAttempt.findMany({
      orderBy: { completedAt: 'desc' },
      take: 25,
      include: {
        user: { select: { name: true, email: true } },
        quiz: { select: { titleAr: true } },
      },
    }),
    prisma.resource.findMany({
      orderBy: { createdAt: 'desc' },
      include: { course: { select: { titleAr: true } } },
    }),
    prisma.notification.findMany({
      orderBy: { createdAt: 'desc' },
      take: 30,
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
      take: 30,
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 25,
      include: { actor: { select: { name: true, role: true } } },
    }),
    prisma.siteSetting.findMany(),
    prisma.teacher.findFirst({ include: { user: { select: { name: true, email: true } } } }),
  ]);

  const settings: Record<string, string> = {};
  for (const row of settingsRows) settings[row.key] = row.value;

  const avgQuizScore =
    recentAttempts.length > 0
      ? Math.round(recentAttempts.reduce((acc, a) => acc + a.percentage, 0) / recentAttempts.length)
      : 0;

  return NextResponse.json({
    stats: {
      totalStudents,
      totalCourses,
      totalLessons,
      totalQuizzes,
      totalResources,
      totalViews: viewsAgg._sum.viewCount || 0,
      avgQuizScore,
    },
    topLessons,
    students,
    courses,
    subjects,
    lessons,
    quizzes,
    recentAttempts,
    resources,
    notifications,
    contactMessages,
    auditLogs,
    settings,
    teacher,
  });
}

export async function PATCH(req: NextRequest) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!isStaff(user)) {
    return NextResponse.json({ error: 'صلاحية للأستاذ والإدارة فقط' }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      action: 'TOGGLE_STUDENT' | 'GRANT_ENROLLMENT' | 'UPDATE_SETTINGS';
      userId?: string;
      isActive?: boolean;
      studentId?: string;
      courseId?: string;
      settings?: Record<string, string>;
      teacherBio?: string;
      teacherTitle?: string;
      teacherSpecialization?: string;
    };

    const ip = getClientIp(req);

    if (body.action === 'TOGGLE_STUDENT' && body.userId) {
      const updated = await prisma.user.update({
        where: { id: body.userId },
        data: { isActive: Boolean(body.isActive) },
        select: { id: true, isActive: true },
      });
      await logAudit({
        actorId: user!.id,
        action: 'STUDENT_STATUS_CHANGE',
        entityType: 'User',
        entityId: body.userId,
        metadata: { isActive: updated.isActive },
        ipAddress: ip,
      });
      return NextResponse.json({ user: updated });
    }

    if (body.action === 'GRANT_ENROLLMENT' && body.studentId && body.courseId) {
      const enrollment = await prisma.enrollment.upsert({
        where: { studentId_courseId: { studentId: body.studentId, courseId: body.courseId } },
        update: { status: 'ACTIVE' },
        create: { studentId: body.studentId, courseId: body.courseId, status: 'ACTIVE', progressPct: 0 },
      });
      await logAudit({
        actorId: user!.id,
        action: 'ADMIN_GRANT_ENROLLMENT',
        entityType: 'Enrollment',
        entityId: enrollment.id,
        metadata: { studentId: body.studentId, courseId: body.courseId },
        ipAddress: ip,
      });
      return NextResponse.json({ enrollment });
    }

    if (body.action === 'UPDATE_SETTINGS') {
      if (body.settings) {
        for (const [key, value] of Object.entries(body.settings)) {
          await prisma.siteSetting.upsert({
            where: { key },
            update: { value: String(value) },
            create: { key, value: String(value) },
          });
        }
      }
      if (body.teacherBio || body.teacherTitle || body.teacherSpecialization) {
        const teacher = await prisma.teacher.findFirst();
        if (teacher) {
          await prisma.teacher.update({
            where: { id: teacher.id },
            data: {
              ...(body.teacherBio ? { bio: body.teacherBio } : {}),
              ...(body.teacherTitle ? { title: body.teacherTitle } : {}),
              ...(body.teacherSpecialization ? { specialization: body.teacherSpecialization } : {}),
            },
          });
        }
      }
      await logAudit({
        actorId: user!.id,
        action: 'SETTINGS_UPDATE',
        entityType: 'SiteSetting',
        ipAddress: ip,
      });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'عملية غير معروفة' }, { status: 400 });
  } catch (err) {
    console.error('Admin patch error:', err);
    return NextResponse.json({ error: 'تعذر تنفيذ العملية الإدارية' }, { status: 500 });
  }
}
