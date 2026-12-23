import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isStaff } from '@/lib/auth';
import { getClientIp, logAudit, verifyOrigin } from '@/lib/security';

export async function GET() {
  const subjects = await prisma.subject.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { _count: { select: { courses: true } } },
  });
  return NextResponse.json({ subjects });
}

const createSubjectSchema = z.object({
  nameAr: z.string().trim().min(2).max(100),
  nameEn: z.string().trim().max(100).optional().default(''),
  nameTr: z.string().trim().max(100).optional().default(''),
  description: z.string().trim().max(400).optional().default(''),
  icon: z.string().trim().max(32).optional().default('atom'),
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
    const parsed = createSubjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'بيانات غير صالحة' }, { status: 400 });
    }
    const count = await prisma.subject.count();
    const slug = `${(parsed.data.nameEn || parsed.data.nameAr)
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
      .slice(0, 32)}-${Date.now().toString(36)}`;

    const subject = await prisma.subject.create({
      data: {
        slug,
        nameAr: parsed.data.nameAr,
        nameEn: parsed.data.nameEn || parsed.data.nameAr,
        nameTr: parsed.data.nameTr || parsed.data.nameAr,
        description: parsed.data.description,
        icon: parsed.data.icon,
        sortOrder: count + 1,
      },
    });

    await logAudit({
      actorId: user!.id,
      action: 'SUBJECT_CREATE',
      entityType: 'Subject',
      entityId: subject.id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ subject }, { status: 201 });
  } catch (err) {
    console.error('Create subject error:', err);
    return NextResponse.json({ error: 'تعذر إضافة التصنيف' }, { status: 500 });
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
  if (!id) return NextResponse.json({ error: 'معرف التصنيف مطلوب' }, { status: 400 });

  const linkedCourses = await prisma.course.count({ where: { subjectId: id } });
  if (linkedCourses > 0) {
    return NextResponse.json({ error: 'لا يمكن حذف تصنيف مرتبط بدورات قائمة.' }, { status: 400 });
  }

  await prisma.subject.delete({ where: { id } });
  await logAudit({
    actorId: user!.id,
    action: 'SUBJECT_DELETE',
    entityType: 'Subject',
    entityId: id,
    ipAddress: getClientIp(req),
  });
  return NextResponse.json({ ok: true });
}
