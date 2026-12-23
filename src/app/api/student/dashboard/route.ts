import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'يجب تسجيل الدخول للوصول إلى لوحة الطالب' }, { status: 401 });
  }

  let student = user.studentId
    ? await prisma.student.findUnique({ where: { id: user.studentId } })
    : null;

  if (!student) {
    student = await prisma.student.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id, gradeLevel: 'منتسب للأكاديمية' },
    });
  }

  const [
    enrollments,
    watchHistory,
    favorites,
    quizAttempts,
    availableQuizzes,
    notifications,
    certSetting,
  ] = await Promise.all([
    prisma.enrollment.findMany({
      where: { studentId: student.id, status: { not: 'SUSPENDED' } },
      orderBy: { enrolledAt: 'desc' },
      include: {
        course: {
          include: {
            subject: true,
            lessons: {
              where: { isPublished: true },
              orderBy: { sortOrder: 'asc' },
              select: { id: true, titleAr: true, durationSec: true, isFree: true },
            },
          },
        },
      },
    }),
    prisma.watchProgress.findMany({
      where: { userId: user.id },
      orderBy: { lastWatchedAt: 'desc' },
      take: 20,
      include: {
        lesson: {
          include: {
            course: { select: { id: true, slug: true, titleAr: true, thumbnailUrl: true } },
            unit: { select: { titleAr: true } },
          },
        },
      },
    }),
    prisma.favorite.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        lesson: {
          include: {
            course: { select: { id: true, slug: true, titleAr: true, thumbnailUrl: true } },
          },
        },
      },
    }),
    prisma.quizAttempt.findMany({
      where: { userId: user.id },
      orderBy: { completedAt: 'desc' },
      take: 20,
      include: {
        quiz: { select: { id: true, titleAr: true, course: { select: { titleAr: true } } } },
      },
    }),
    prisma.quiz.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: 'desc' },
      include: {
        course: { select: { titleAr: true } },
        _count: { select: { questions: true } },
      },
    }),
    prisma.notification.findMany({
      where: { OR: [{ userId: user.id }, { userId: null }] },
      orderBy: { createdAt: 'desc' },
      take: 25,
    }),
    prisma.siteSetting.findUnique({ where: { key: 'certificatesEnabled' } }),
  ]);

  const continueLearning = watchHistory.find((h) => !h.completed) || watchHistory[0] || null;
  const certificatesEnabled = !certSetting || certSetting.value !== 'false';
  const certificates = certificatesEnabled
    ? enrollments
        .filter((e) => e.progressPct >= 80 || e.status === 'COMPLETED')
        .map((e) => ({
          id: `CERT-${e.id.slice(-8).toUpperCase()}`,
          courseTitle: e.course.titleAr,
          studentName: user.name,
          progressPct: e.progressPct,
          issuedAt: e.enrolledAt,
        }))
    : [];

  return NextResponse.json({
    profile: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      bio: user.bio,
      locale: user.locale,
      gradeLevel: student.gradeLevel,
      country: student.country,
      phone: student.phone,
      totalWatchSec: student.totalWatchSec,
      completedLessons: student.completedLessons,
    },
    continueLearning,
    enrollments,
    watchHistory,
    favorites,
    quizAttempts,
    availableQuizzes,
    certificatesEnabled,
    certificates,
    notifications,
  });
}
