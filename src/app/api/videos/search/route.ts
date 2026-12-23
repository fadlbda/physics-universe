import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isStaff } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const q = (sp.get('q') || '').trim();
  const courseId = sp.get('courseId') || '';
  const difficulty = sp.get('difficulty') || '';

  const user = await getCurrentUser();
  const staff = isStaff(user);

  const where: Record<string, unknown> = {};
  if (!staff) where.isPublished = true;
  if (courseId) where.courseId = courseId;
  if (difficulty && ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'].includes(difficulty)) {
    where.difficulty = difficulty;
  }

  if (q) {
    where.OR = [
      { titleAr: { contains: q } },
      { titleEn: { contains: q } },
      { description: { contains: q } },
      { summary: { contains: q } },
      { course: { titleAr: { contains: q } } },
      { unit: { titleAr: { contains: q } } },
      {
        parts: {
          some: {
            OR: [
              { titleAr: { contains: q } },
              { titleEn: { contains: q } },
              { summary: { contains: q } },
            ],
          },
        },
      },
    ];
  }

  const [lessons, courses] = await Promise.all([
    prisma.lesson.findMany({
      where,
      orderBy: [{ course: { createdAt: 'asc' } }, { unit: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
      include: {
        course: {
          select: {
            id: true,
            slug: true,
            titleAr: true,
            titleEn: true,
            titleTr: true,
            thumbnailUrl: true,
            subject: { select: { nameAr: true } },
          },
        },
        unit: { select: { id: true, titleAr: true, sortOrder: true } },
        video: { select: { id: true, provider: true, durationSec: true, thumbnailUrl: true } },
        parts: { orderBy: { sortOrder: 'asc' } },
      },
    }),
    prisma.course.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: 'asc' },
      select: { id: true, slug: true, titleAr: true },
    }),
  ]);

  const lowerQ = q.toLowerCase();
  const results = lessons.map((lesson) => {
    const matchedParts = lowerQ
      ? lesson.parts.filter(
          (p) =>
            p.titleAr.toLowerCase().includes(lowerQ) ||
            p.titleEn.toLowerCase().includes(lowerQ) ||
            p.summary.toLowerCase().includes(lowerQ)
        )
      : lesson.parts;

    return {
      ...lesson,
      matchedPartIds: matchedParts.map((p) => p.id),
    };
  });

  return NextResponse.json({
    query: q,
    totalLessons: results.length,
    totalParts: results.reduce((acc, l) => acc + l.parts.length, 0),
    courses,
    lessons: results,
  });
}
