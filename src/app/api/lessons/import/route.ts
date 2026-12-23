import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getCurrentUser, isStaff } from '@/lib/auth';
import { getClientIp, logAudit, verifyOrigin } from '@/lib/security';

const importItemSchema = z.object({
  titleAr: z.string().trim().min(2).max(200),
  description: z.string().trim().max(3000).optional().default(''),
  sourceUrl: z.string().trim().min(1),
  provider: z.enum(['LOCAL', 'HLS', 'EXTERNAL', 'YOUTUBE', 'VIMEO']).optional().default('LOCAL'),
  durationSec: z.number().int().min(15).max(18000).optional().default(300),
  courseId: z.string().optional(),
  unitId: z.string().optional(),
});

const bulkImportSchema = z.object({
  items: z.array(importItemSchema).min(1).max(120),
  dryRun: z.boolean().optional().default(false),
  publishImmediately: z.boolean().optional().default(false),
});

interface AnalysisResult {
  topicSlug: string;
  topicLabel: string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
  equationLatex: string;
  parts: Array<{ titleAr: string; summary: string; startSec: number; endSec: number }>;
}

function analyzeLessonContent(title: string, description: string, durationSec: number): AnalysisResult {
  const text = `${title} ${description}`.toLowerCase();

  let topicSlug = 'cosmology-dark-universe';
  let topicLabel = 'الفيزياء النظرية والكونيات';
  let difficulty: AnalysisResult['difficulty'] = 'INTERMEDIATE';
  let equationLatex = 'E^2 = (pc)^2 + (m_0 c^2)^2';

  if (text.includes('مظلم') || text.includes('dark') || text.includes('توسع') || text.includes('فريدمان')) {
    topicSlug = 'dark-energy-dark-matter-series';
    topicLabel = 'الطاقة المظلمة والمادة المظلمة';
    difficulty = 'EXPERT';
    equationLatex = 'H^2 = \\frac{8\\pi G}{3}\\rho + \\frac{\\Lambda c^2}{3}';
  } else if (text.includes('فضائ') || text.includes('كواكب') || text.includes('كوكب') || text.includes('دريك') || text.includes('alien')) {
    topicSlug = 'astrobiology-science-vs-myth';
    topicLabel = 'الفيزياء الفلكية والكون';
    difficulty = 'INTERMEDIATE';
    equationLatex = 'T^2 = \\frac{4\\pi^2}{GM}a^3,\\quad v_e = \\sqrt{\\frac{2GM}{R}}';
  } else if (text.includes('كم') || text.includes('شرودنغر') || text.includes('هايزنبرغ') || text.includes('ذرة') || text.includes('quantum')) {
    topicSlug = 'quantum';
    topicLabel = 'ميكانيكا الكم والذرة';
    difficulty = 'EXPERT';
    equationLatex = 'i\\hbar\\frac{\\partial\\psi}{\\partial t} = \\hat{H}\\psi,\\quad \\Delta x\\Delta p \\ge \\frac{\\hbar}{2}';
  } else if (text.includes('ضوء') || text.includes('انكسار') || text.includes('نسبي') || text.includes('لورنتز') || text.includes('ماكسويل')) {
    topicSlug = 'electromagnetism';
    topicLabel = 'الضوء والكهرومغناطيسية والنسبية';
    difficulty = 'ADVANCED';
    equationLatex = 'c = \\frac{1}{\\sqrt{\\mu_0\\varepsilon_0}} = 299{,}792{,}458\\ \\text{m/s},\\quad v = \\frac{c}{n}';
  } else if (text.includes('ميكانيك') || text.includes('تروس') || text.includes('عزم') || text.includes('نيوتن') || text.includes('لاغرانج') || text.includes('جيروسكوب')) {
    topicSlug = 'mechanics';
    topicLabel = 'الميكانيكا التحليلية والدقيقة';
    difficulty = text.includes('لاغرانج') ? 'ADVANCED' : 'BEGINNER';
    equationLatex = '\\vec{\\tau} = I\\vec{\\alpha},\\quad \\frac{d}{dt}\\frac{\\partial L}{\\partial \\dot{q}} - \\frac{\\partial L}{\\partial q} = 0';
  } else if (text.includes('فورييه') || text.includes('تفاضل') || text.includes('تكامل') || text.includes('رياض')) {
    topicSlug = 'math';
    topicLabel = 'الفيزياء الرياضية والتحليل';
    difficulty = 'ADVANCED';
    equationLatex = '\\hat{f}(\\omega) = \\int_{-\\infty}^{\\infty} f(t)e^{-i\\omega t}\\,dt';
  }

  const seg = Math.max(15, Math.floor(durationSec / 3));
  const parts = [
    {
      titleAr: `الجزء 1: مدخل وتصور علمي — ${topicLabel}`,
      summary: `تقديم المفهوم الأساسي للدرس: ${title.slice(0, 80)}`,
      startSec: 0,
      endSec: seg,
    },
    {
      titleAr: 'الجزء 2: الاشتقاق الرياضي وتحليل القوانين على السبورة',
      summary: 'شرح البنية الرياضية والرموز الفيزيائية خطوة بخطوة.',
      startSec: seg,
      endSec: seg * 2,
    },
    {
      titleAr: 'الجزء 3: الخلاصة العلمية والتطبيقات العملية',
      summary: 'ربط النتائج بالظواهر الكونية والمسائل الدقيقة.',
      startSec: seg * 2,
      endSec: durationSec,
    },
  ];

  return { topicSlug, topicLabel, difficulty, equationLatex, parts };
}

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
    const parsed = bulkImportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'بيانات الاستيراد غير مكتملة أو غير صالحة' }, { status: 400 });
    }

    const courses = await prisma.course.findMany({
      include: { units: { orderBy: { sortOrder: 'asc' } }, subject: true },
    });
    if (courses.length === 0) {
      return NextResponse.json({ error: 'لا توجد دورات في قاعدة البيانات لربط المقاطع بها' }, { status: 400 });
    }

    const { items, dryRun, publishImmediately } = parsed.data;

    // Preview-Before-Save Report Mode (no DB writes)
    if (dryRun) {
      const preview = items.map((item, idx) => {
        const analysis = analyzeLessonContent(item.titleAr, item.description, item.durationSec);
        const targetCourse =
          (item.courseId ? courses.find((c) => c.id === item.courseId) : undefined) ||
          courses.find(
            (c) =>
              c.slug.includes(analysis.topicSlug) ||
              c.subject.slug.includes(analysis.topicSlug) ||
              c.titleAr.includes(analysis.topicLabel.split(' ')[0])
          ) ||
          courses[0];
        return {
          index: idx + 1,
          titleAr: item.titleAr,
          courseTitle: targetCourse.titleAr,
          topicLabel: analysis.topicLabel,
          difficulty: analysis.difficulty,
          partsCount: analysis.parts.length,
          durationSec: item.durationSec,
          willPublish: publishImmediately,
        };
      });
      return NextResponse.json({ dryRun: true, count: preview.length, preview });
    }

    const createdLessons = [];

    for (const item of items) {
      const analysis = analyzeLessonContent(item.titleAr, item.description, item.durationSec);

      let targetCourse = item.courseId ? courses.find((c) => c.id === item.courseId) : undefined;
      if (!targetCourse) {
        targetCourse =
          courses.find(
            (c) =>
              c.slug.includes(analysis.topicSlug) ||
              c.subject.slug.includes(analysis.topicSlug) ||
              c.titleAr.includes(analysis.topicLabel.split(' ')[0])
          ) || courses[0];
      }

      let targetUnitId = item.unitId;
      if (!targetUnitId) {
        if (targetCourse.units.length > 0) {
          targetUnitId = targetCourse.units[0].id;
        } else {
          const newUnit = await prisma.unit.create({
            data: {
              courseId: targetCourse.id,
              titleAr: 'الوحدة الأولى: مقاطع الأستاذ Likardo',
              titleEn: 'Unit 1: Prof. Likardo Clips',
              titleTr: 'Ünite 1: Prof. Likardo Videoları',
              sortOrder: 1,
            },
          });
          targetUnitId = newUnit.id;
        }
      }

      const sourcesJson = JSON.stringify({
        '360p': item.sourceUrl,
        '480p': item.sourceUrl,
        '720p': item.sourceUrl,
        '1080p': item.sourceUrl,
      });

      const lesson = await prisma.lesson.create({
        data: {
          courseId: targetCourse.id,
          unitId: targetUnitId,
          titleAr: item.titleAr,
          titleEn: item.titleAr,
          titleTr: item.titleAr,
          description:
            item.description ||
            `شرح علمي وتحليل فيزيائي رياضي بإشراف الأستاذ Likardo (@likardo54) ضمن مجال ${analysis.topicLabel}.`,
          summary: `المجال المصنّف تلقائياً: ${analysis.topicLabel} — المستوى: ${analysis.difficulty}.`,
          teacherNotes: 'مستورد ومقسّم تلقائياً عبر أداة التحليل الذكي للأستاذ Likardo — بانتظار مراجعة الأستاذ قبل النشر.',
          equationLatex: analysis.equationLatex,
          term: targetCourse.term,
          difficulty: analysis.difficulty,
          sortOrder: 1,
          isFree: true,
          isPublished: publishImmediately,
          durationSec: item.durationSec,
          video: {
            create: {
              provider: item.provider,
              sourceUrl: item.sourceUrl,
              sourcesJson,
              thumbnailUrl: targetCourse.thumbnailUrl,
              durationSec: item.durationSec,
            },
          },
          parts: {
            create: analysis.parts.map((p, idx) => ({
              titleAr: p.titleAr,
              titleEn: p.titleAr,
              summary: p.summary,
              startSec: p.startSec,
              endSec: p.endSec,
              sortOrder: idx + 1,
            })),
          },
        },
        include: { parts: true, course: { select: { titleAr: true } } },
      });

      createdLessons.push({
        id: lesson.id,
        titleAr: lesson.titleAr,
        courseTitle: lesson.course.titleAr,
        topicLabel: analysis.topicLabel,
        difficulty: analysis.difficulty,
        partsCount: lesson.parts.length,
        isPublished: lesson.isPublished,
      });
    }

    await logAudit({
      actorId: user!.id,
      action: 'BULK_IMPORT_LESSONS',
      entityType: 'Lesson',
      metadata: { count: createdLessons.length, publishImmediately },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ imported: createdLessons }, { status: 201 });
  } catch (err) {
    console.error('POST /api/lessons/import error:', err);
    return NextResponse.json({ error: 'تعذر استيراد وتحليل المقاطع' }, { status: 500 });
  }
}
