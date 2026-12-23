import React from 'react';
import { prisma } from '@/lib/prisma';
import { HomeClient } from '@/components/HomeClient';
import { DisciplineCountMap } from '@/components/ScienceExplorerSection';

export const dynamic = 'force-dynamic';

function computeDisciplineCounts(
  lessons: Array<{ titleAr: string; course: { titleAr: string; subject: { slug: string; nameAr: string } } }>
): DisciplineCountMap {
  const counts: DisciplineCountMap = {
    physics: 0,
    mechanics: 0,
    math: 0,
    astronomy: 0,
    electricity: 0,
    thermodynamics: 0,
    optics: 0,
    quantum: 0,
  };
  for (const l of lessons) {
    const blob = `${l.course.subject.slug} ${l.course.subject.nameAr} ${l.course.titleAr} ${l.titleAr}`.toLowerCase();
    counts.physics += 1;
    if (blob.includes('ميكانيكا') || blob.includes('تروس') || blob.includes('لاغرانج') || blob.includes('حركة')) counts.mechanics += 1;
    if (blob.includes('رياض') || blob.includes('فورييه') || blob.includes('لاغرانج') || blob.includes('معادل')) counts.math += 1;
    if (blob.includes('فلك') || blob.includes('كواكب') || blob.includes('جاذبية') || blob.includes('إفلات')) counts.astronomy += 1;
    if (blob.includes('كهرومغناطيس') || blob.includes('ماكسويل') || blob.includes('كهرب')) counts.electricity += 1;
    if (blob.includes('حرار') || blob.includes('إنتروبيا')) counts.thermodynamics += 1;
    if (blob.includes('ضوء') || blob.includes('بصر') || blob.includes('انكسار')) counts.optics += 1;
    if (blob.includes('كم') || blob.includes('شرودنغر') || blob.includes('هايزنبرغ')) counts.quantum += 1;
  }
  return counts;
}

export default async function HomePage() {
  const [
    courses,
    allLessons,
    featuredBooks,
    featuredTelescopes,
    featuredScientists,
    featuredQuestions,
    teacher,
    studentCount,
    lessonCount,
    unitCount,
    courseCount,
    bookCount,
    questionCount,
    viewsAgg,
  ] = await Promise.all([
    prisma.course.findMany({
      where: { isPublished: true },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      take: 6,
      include: {
        subject: true,
        _count: { select: { lessons: true, enrollments: true } },
      },
    }),
    prisma.lesson.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: 'desc' },
      include: {
        course: {
          select: {
            slug: true,
            titleAr: true,
            titleEn: true,
            titleTr: true,
            thumbnailUrl: true,
            subject: { select: { slug: true, nameAr: true } },
          },
        },
        unit: { select: { titleAr: true } },
        _count: { select: { parts: true } },
      },
    }),
    prisma.book.findMany({
      orderBy: { year: 'desc' },
      take: 4,
    }),
    prisma.telescope.findMany({
      orderBy: { launchYear: 'desc' },
      take: 3,
    }),
    prisma.scientist.findMany({
      orderBy: { bornYear: 'asc' },
      take: 4,
    }),
    prisma.bankQuestion.findMany({
      take: 3,
      orderBy: { code: 'asc' },
      select: {
        id: true,
        code: true,
        topic: true,
        difficulty: true,
        questionText: true,
        xpValue: true,
      },
    }),
    prisma.teacher.findFirst({
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.student.count(),
    prisma.lesson.count({ where: { isPublished: true } }),
    prisma.unit.count(),
    prisma.course.count({ where: { isPublished: true } }),
    prisma.book.count(),
    prisma.bankQuestion.count(),
    prisma.lesson.aggregate({ _sum: { viewCount: true } }),
  ]);

  const disciplineCounts = computeDisciplineCounts(allLessons);

  return (
    <HomeClient
      courses={courses}
      latestLessons={allLessons.slice(0, 4)}
      pathLessons={allLessons}
      featuredBooks={featuredBooks}
      featuredTelescopes={featuredTelescopes}
      featuredScientists={featuredScientists}
      featuredQuestions={featuredQuestions}
      disciplineCounts={disciplineCounts}
      teacher={teacher}
      stats={{
        students: studentCount,
        lessons: lessonCount,
        units: unitCount,
        courses: courseCount,
        books: bookCount,
        questions: questionCount,
        views: viewsAgg._sum.viewCount || 0,
      }}
    />
  );
}
