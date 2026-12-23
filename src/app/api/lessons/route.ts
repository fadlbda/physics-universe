import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isStaff } from '@/lib/auth';
import { getClientIp, isSafeUrl, logAudit, verifyOrigin } from '@/lib/security';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const q = (sp.get('q') || '').trim();
  const courseId = sp.get('courseId') || '';
  const difficulty = sp.get('difficulty') || '';
  const isFree = sp.get('isFree') || '';
  const sort = sp.get('sort') || 'latest'; // latest | popular | order
  const includeDrafts = sp.get('includeDrafts') === 'true';
  const page = Math.max(1, parseInt(sp.get('page') || '1', 10));
  const limit = Math.min(100, Math.max(1, parseInt(sp.get('limit') || '20', 10)));

  const user = await getCurrentUser();
  const staff = isStaff(user);

  const where: Record<string, unknown> = {};
  if (!(staff && includeDrafts)) where.isPublished = true;
  if (courseId) where.courseId = courseId;
  if (difficulty && ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'].includes(difficulty)) {
    where.difficulty = difficulty;
  }
  if (isFree === 'true') where.isFree = true;
  if (isFree === 'false') where.isFree = false;
  if (q) {
    where.OR = [
      { titleAr: { contains: q } },
      { titleEn: { contains: q } },
      { description: { contains: q } },
    ];
  }

  const orderBy =
    sort === 'popular'
      ? [{ viewCount: 'desc' as const }]
      : sort === 'order'
        ? [{ sortOrder: 'asc' as const }]
        : [{ createdAt: 'desc' as const }];

  const [total, lessons] = await Promise.all([
    prisma.lesson.count({ where }),
    prisma.lesson.findMany({
      where,
      include: {
        course: { select: { id: true, slug: true, titleAr: true, titleEn: true, titleTr: true, thumbnailUrl: true } },
        unit: { select: { id: true, titleAr: true } },
        video: { select: { id: true, provider: true, thumbnailUrl: true, durationSec: true } },
        parts: { orderBy: { sortOrder: 'asc' } },
        _count: { select: { resources: true, parts: true } },
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return NextResponse.json({
    lessons,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
}

const videoPartSchema = z.object({
  titleAr: z.string().trim().min(2).max(200),
  titleEn: z.string().trim().max(200).optional().default(''),
  summary: z.string().trim().max(600).optional().default(''),
  startSec: z.number().int().min(0).default(0),
  endSec: z.number().int().min(0).default(0),
});

const createLessonSchema = z.object({
  courseId: z.string().min(1),
  unitId: z.string().min(1),
  titleAr: z.string().trim().min(2).max(200),
  titleEn: z.string().trim().max(200).optional().default(''),
  titleTr: z.string().trim().max(200).optional().default(''),
  description: z.string().trim().min(4).max(3000),
  summary: z.string().trim().max(3000).optional().default(''),
  teacherNotes: z.string().trim().max(2000).optional().default(''),
  equationLatex: z.string().trim().max(500).optional().default(''),
  term: z.string().trim().max(80).default('الفصل الدراسي الأول'),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']).default('INTERMEDIATE'),
  sortOrder: z.number().int().min(1).default(1),
  isFree: z.boolean().default(true),
  isPublished: z.boolean().default(true),
  durationSec: z.number().int().min(1).default(600),
  // Video metadata
  provider: z.enum(['LOCAL', 'HLS', 'EXTERNAL', 'YOUTUBE', 'VIMEO']).default('LOCAL'),
  sourceUrl: z.string().trim().min(1),
  sources: z.record(z.string(), z.string()).optional(),
  thumbnailUrl: z.string().trim().optional(),
  captionsUrl: z.string().trim().optional(),
  fileSizeBytes: z.number().int().min(0).optional().default(0),
  // Explanation Parts / Chapters
  parts: z.array(videoPartSchema).optional().default([]),
  // Optional attached PDF
  pdfAttachment: z
    .object({
      titleAr: z.string().trim().min(2).max(160),
      fileUrl: z.string().trim().min(1),
      fileName: z.string().trim().min(1),
      fileSizeBytes: z.number().int().min(0).default(0),
    })
    .optional(),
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
    const parsed = createLessonSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'بيانات الدرس غير صالحة' }, { status: 400 });
    }

    const d = parsed.data;
    if (/^https?:\/\//i.test(d.sourceUrl) && !isSafeUrl(d.sourceUrl)) {
      return NextResponse.json({ error: 'رابط الفيديو غير آمن' }, { status: 400 });
    }
    if (d.thumbnailUrl && !isSafeUrl(d.thumbnailUrl)) {
      return NextResponse.json({ error: 'رابط الصورة المصغرة غير صالح' }, { status: 400 });
    }

    const lesson = await prisma.lesson.create({
      data: {
        courseId: d.courseId,
        unitId: d.unitId,
        titleAr: d.titleAr,
        titleEn: d.titleEn || d.titleAr,
        titleTr: d.titleTr || d.titleAr,
        description: d.description,
        summary: d.summary,
        teacherNotes: d.teacherNotes,
        equationLatex: d.equationLatex,
        term: d.term,
        difficulty: d.difficulty,
        sortOrder: d.sortOrder,
        isFree: true, // All platform lessons are 100% free
        isPublished: d.isPublished,
        durationSec: d.durationSec,
        video: {
          create: {
            provider: d.provider,
            sourceUrl: d.sourceUrl,
            sourcesJson: JSON.stringify(d.sources || { '720p': d.sourceUrl }),
            thumbnailUrl: d.thumbnailUrl || '/images/course-quantum.jpg',
            captionsUrl: d.captionsUrl || null,
            durationSec: d.durationSec,
            fileSizeBytes: d.fileSizeBytes,
          },
        },
        ...(d.parts && d.parts.length > 0
          ? {
              parts: {
                create: d.parts.map((p, idx) => ({
                  titleAr: p.titleAr,
                  titleEn: p.titleEn || p.titleAr,
                  summary: p.summary,
                  startSec: p.startSec,
                  endSec: p.endSec,
                  sortOrder: idx + 1,
                })),
              },
            }
          : {}),
        ...(d.pdfAttachment
          ? {
              resources: {
                create: {
                  titleAr: d.pdfAttachment.titleAr,
                  titleEn: d.pdfAttachment.titleAr,
                  category: 'PDF',
                  fileUrl: d.pdfAttachment.fileUrl,
                  fileName: d.pdfAttachment.fileName,
                  fileSizeBytes: d.pdfAttachment.fileSizeBytes,
                  courseId: d.courseId,
                  isFree: true,
                },
              },
            }
          : {}),
      },
      include: { video: true, parts: { orderBy: { sortOrder: 'asc' } }, resources: true, unit: true, course: { select: { titleAr: true } } },
    });

    await logAudit({
      actorId: user!.id,
      action: 'LESSON_CREATE',
      entityType: 'Lesson',
      entityId: lesson.id,
      metadata: { titleAr: lesson.titleAr, courseId: lesson.courseId, provider: d.provider },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ lesson }, { status: 201 });
  } catch (err) {
    console.error('Create lesson error:', err);
    return NextResponse.json({ error: 'تعذر إضافة الدرس والفيديو' }, { status: 500 });
  }
}
