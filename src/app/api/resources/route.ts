import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isStaff } from '@/lib/auth';
import { getClientIp, logAudit, verifyOrigin } from '@/lib/security';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const q = (sp.get('q') || '').trim();
  const category = sp.get('category') || '';
  const courseId = sp.get('courseId') || '';

  const where: Record<string, unknown> = {};
  if (category && category !== 'ALL') where.category = category;
  if (courseId) where.courseId = courseId;
  if (q) {
    where.OR = [
      { titleAr: { contains: q } },
      { titleEn: { contains: q } },
      { description: { contains: q } },
    ];
  }

  const resources = await prisma.resource.findMany({
    where,
    include: {
      course: { select: { id: true, slug: true, titleAr: true } },
      lesson: { select: { id: true, titleAr: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ resources });
}

const createResourceSchema = z.object({
  titleAr: z.string().trim().min(2).max(180),
  titleEn: z.string().trim().max(180).optional().default(''),
  titleTr: z.string().trim().max(180).optional().default(''),
  description: z.string().trim().max(1000).optional().default(''),
  category: z.enum(['PDF', 'SUMMARY', 'FORMULAS', 'TABLE', 'EXERCISE', 'EXAM', 'WORKSHEET']).default('PDF'),
  fileUrl: z.string().trim().min(1),
  fileName: z.string().trim().min(1),
  fileSizeBytes: z.number().int().min(0).default(0),
  courseId: z.string().optional().nullable(),
  lessonId: z.string().optional().nullable(),
  isFree: z.boolean().default(true),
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
    const parsed = createResourceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'بيانات الملف غير صالحة' }, { status: 400 });
    }

    const d = parsed.data;
    const resource = await prisma.resource.create({
      data: {
        titleAr: d.titleAr,
        titleEn: d.titleEn || d.titleAr,
        titleTr: d.titleTr || d.titleAr,
        description: d.description,
        category: d.category,
        fileUrl: d.fileUrl,
        fileName: d.fileName,
        fileSizeBytes: d.fileSizeBytes,
        courseId: d.courseId || null,
        lessonId: d.lessonId || null,
        isFree: d.isFree,
      },
    });

    await logAudit({
      actorId: user!.id,
      action: 'RESOURCE_CREATE',
      entityType: 'Resource',
      entityId: resource.id,
      metadata: { titleAr: resource.titleAr, category: resource.category },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ resource }, { status: 201 });
  } catch (err) {
    console.error('Create resource error:', err);
    return NextResponse.json({ error: 'تعذر إضافة الملف للمكتبة' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!isStaff(user)) {
    return NextResponse.json({ error: 'صلاحية للأستاذ والإدارة فقط' }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'المعرف مطلوب' }, { status: 400 });

  await prisma.resource.delete({ where: { id } });
  await logAudit({
    actorId: user!.id,
    action: 'RESOURCE_DELETE',
    entityType: 'Resource',
    entityId: id,
    ipAddress: getClientIp(req),
  });
  return NextResponse.json({ ok: true });
}
