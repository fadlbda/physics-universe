import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isStaff } from '@/lib/auth';
import { getClientIp, isSafeUrl, logAudit, verifyOrigin } from '@/lib/security';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const q = (sp.get('q') || '').trim();
  const subjectId = sp.get('subjectId') || '';
  const level = sp.get('level') || '';
  const pricing = sp.get('pricing') || ''; // free | paid
  const includeDrafts = sp.get('includeDrafts') === 'true';
  const page = Math.max(1, parseInt(sp.get('page') || '1', 10));
  const limit = Math.min(50, Math.max(1, parseInt(sp.get('limit') || '12', 10)));

  const user = await getCurrentUser();
  const staff = isStaff(user);

  const where: Record<string, unknown> = {};
  if (!(staff && includeDrafts)) {
    where.isPublished = true;
  }
  if (subjectId) where.subjectId = subjectId;
  if (level && ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'].includes(level)) {
    where.level = level;
  }
  if (pricing === 'free') where.isPaid = false;
  if (pricing === 'paid') where.isPaid = true;
  if (q) {
    where.OR = [
      { titleAr: { contains: q } },
      { titleEn: { contains: q } },
      { titleTr: { contains: q } },
      { descriptionAr: { contains: q } },
    ];
  }

  const [total, courses] = await Promise.all([
    prisma.course.count({ where }),
    prisma.course.findMany({
      where,
      include: {
        subject: true,
        teacher: { include: { user: { select: { name: true } } } },
        units: { orderBy: { sortOrder: 'asc' }, select: { id: true, titleAr: true, sortOrder: true } },
        _count: { select: { lessons: true, enrollments: true, quizzes: true } },
      },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  let enrolledIds = new Set<string>();
  if (user?.studentId) {
    const enrolls = await prisma.enrollment.findMany({
      where: { studentId: user.studentId, status: { not: 'SUSPENDED' } },
      select: { courseId: true },
    });
    enrolledIds = new Set(enrolls.map((e) => e.courseId));
  }

  return NextResponse.json({
    courses: courses.map((c) => ({
      ...c,
      isEnrolled: enrolledIds.has(c.id),
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}

const createCourseSchema = z.object({
  titleAr: z.string().trim().min(3).max(160),
  titleEn: z.string().trim().max(160).optional().default(''),
  titleTr: z.string().trim().max(160).optional().default(''),
  descriptionAr: z.string().trim().min(10).max(2000),
  descriptionEn: z.string().trim().max(2000).optional().default(''),
  descriptionTr: z.string().trim().max(2000).optional().default(''),
  thumbnailUrl: z.string().trim().optional().default('/images/course-quantum.jpg'),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).default('INTERMEDIATE'),
  term: z.string().trim().max(80).default('الفصل الدراسي الأول'),
  subjectId: z.string().min(1),
  isPaid: z.boolean().default(false),
  price: z.number().min(0).max(10000).default(0),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  initialUnitTitle: z.string().trim().max(140).optional(),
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
    const parsed = createCourseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'بيانات غير صالحة' }, { status: 400 });
    }

    const data = parsed.data;
    if (data.thumbnailUrl && !isSafeUrl(data.thumbnailUrl)) {
      return NextResponse.json({ error: 'رابط الصورة غير صالح' }, { status: 400 });
    }

    let teacher = await prisma.teacher.findFirst({ where: { userId: user!.id } });
    if (!teacher) {
      teacher = await prisma.teacher.findFirst();
    }
    if (!teacher) {
      return NextResponse.json({ error: 'لم يتم العثور على ملف الأستاذ' }, { status: 400 });
    }

    const baseSlug = (data.titleEn || data.titleAr)
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);
    const slug = `${baseSlug || 'course'}-${Date.now().toString(36)}`;

    const course = await prisma.course.create({
      data: {
        slug,
        titleAr: data.titleAr,
        titleEn: data.titleEn || data.titleAr,
        titleTr: data.titleTr || data.titleAr,
        descriptionAr: data.descriptionAr,
        descriptionEn: data.descriptionEn || data.descriptionAr,
        descriptionTr: data.descriptionTr || data.descriptionAr,
        thumbnailUrl: data.thumbnailUrl || '/images/course-quantum.jpg',
        level: data.level,
        term: data.term,
        subjectId: data.subjectId,
        teacherId: teacher.id,
        isPaid: false,
        price: 0,
        isPublished: data.isPublished,
        isFeatured: data.isFeatured,
        units: {
          create: {
            titleAr: data.initialUnitTitle || 'الوحدة الأولى: المقدمة والأساسيات',
            titleEn: 'Unit 1: Introduction & Foundations',
            titleTr: 'Ünite 1: Giriş ve Temeller',
            sortOrder: 1,
          },
        },
      },
      include: { units: true, subject: true },
    });

    await logAudit({
      actorId: user!.id,
      action: 'COURSE_CREATE',
      entityType: 'Course',
      entityId: course.id,
      metadata: { titleAr: course.titleAr },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ course }, { status: 201 });
  } catch (err) {
    console.error('Create course error:', err);
    return NextResponse.json({ error: 'تعذر إنشاء الدورة' }, { status: 500 });
  }
}
