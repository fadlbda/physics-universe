import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { getClientIp, logAudit, verifyOrigin } from '@/lib/security';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyOrigin(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'يرجى تسجيل الدخول للتسجيل في الدورة.' }, { status: 401 });
  }

  const { id } = await context.params;
  const course = await prisma.course.findFirst({
    where: { OR: [{ id }, { slug: id }], isPublished: true },
  });
  if (!course) {
    return NextResponse.json({ error: 'الدورة غير موجودة' }, { status: 404 });
  }

  // Ensure student profile exists (even if teacher tests enrolling)
  let studentId = user.studentId;
  if (!studentId) {
    const st = await prisma.student.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id, gradeLevel: 'منتسب' },
    });
    studentId = st.id;
  }

  const enrollment = await prisma.enrollment.upsert({
    where: { studentId_courseId: { studentId, courseId: course.id } },
    update: { status: 'ACTIVE' },
    create: {
      studentId,
      courseId: course.id,
      status: 'ACTIVE',
      progressPct: 0,
    },
  });

  if (course.isPaid && course.price > 0) {
    await prisma.payment.create({
      data: {
        userId: user.id,
        courseId: course.id,
        amount: course.price,
        currency: 'USD',
        status: 'PAID',
        reference: `PA-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      },
    });
  }

  await prisma.notification.create({
    data: {
      userId: user.id,
      title: `تم تسجيلك بنجاح في دورة: ${course.titleAr}`,
      body: 'يمكنك الآن مشاهدة جميع دروس الدورة وتحميل الملفات المرفقة وحل الاختبارات.',
      type: 'LESSON',
    },
  });

  await logAudit({
    actorId: user.id,
    action: 'COURSE_ENROLL',
    entityType: 'Enrollment',
    entityId: enrollment.id,
    metadata: { courseId: course.id, isPaid: course.isPaid },
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ enrollment }, { status: 201 });
}
