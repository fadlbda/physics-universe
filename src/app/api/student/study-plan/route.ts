import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { verifyOrigin } from '@/lib/security';

const planTaskSchema = z.object({
  day: z.string().trim().min(1).max(40),
  topic: z.string().trim().min(1).max(180),
  minutes: z.number().int().min(10).max(240),
  done: z.boolean().default(false),
});

const studyPlanSchema = z.object({
  id: z.string().optional(),
  weekLabel: z.string().trim().min(2).max(80),
  goalTitle: z.string().trim().min(2).max(180),
  targetMinutesPerDay: z.number().int().min(15).max(360).default(45),
  tasks: z.array(planTaskSchema).max(21).default([]),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'يرجى تسجيل الدخول' }, { status: 401 });

  try {
    const plans = await prisma.studyPlan.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: 'desc' },
      take: 10,
    });
    return NextResponse.json({
      plans: plans.map((p) => ({
        id: p.id,
        weekLabel: p.weekLabel,
        goalTitle: p.goalTitle,
        targetMinutesPerDay: p.targetMinutesPerDay,
        tasks: JSON.parse(p.tasksJson || '[]'),
        updatedAt: p.updatedAt,
      })),
    });
  } catch (err) {
    console.error('GET /api/student/study-plan error:', err);
    return NextResponse.json({ error: 'تعذر تحميل خطة الدراسة' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!verifyOrigin(req)) return NextResponse.json({ error: 'طلب غير مصرح به' }, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'يرجى تسجيل الدخول' }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = studyPlanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'بيانات خطة الدراسة غير صالحة' }, { status: 400 });
    }
    const d = parsed.data;

    if (d.id) {
      const existing = await prisma.studyPlan.findFirst({ where: { id: d.id, userId: user.id } });
      if (existing) {
        const updated = await prisma.studyPlan.update({
          where: { id: existing.id },
          data: {
            weekLabel: d.weekLabel,
            goalTitle: d.goalTitle,
            targetMinutesPerDay: d.targetMinutesPerDay,
            tasksJson: JSON.stringify(d.tasks),
          },
        });
        return NextResponse.json({
          plan: { ...updated, tasks: JSON.parse(updated.tasksJson || '[]') },
        });
      }
    }

    const created = await prisma.studyPlan.create({
      data: {
        userId: user.id,
        weekLabel: d.weekLabel,
        goalTitle: d.goalTitle,
        targetMinutesPerDay: d.targetMinutesPerDay,
        tasksJson: JSON.stringify(d.tasks),
      },
    });
    return NextResponse.json(
      { plan: { ...created, tasks: JSON.parse(created.tasksJson || '[]') } },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/student/study-plan error:', err);
    return NextResponse.json({ error: 'تعذر حفظ خطة الدراسة' }, { status: 500 });
  }
}
