import React from 'react';
import { prisma } from '@/lib/prisma';
import { ScienceExplorerSection, DisciplineCountMap } from '@/components/ScienceExplorerSection';
import { LearningPathSection } from '@/components/LearningPathSection';
import { DeepQuestionBank } from '@/components/DeepQuestionBank';
import { SmartSearchBar } from '@/components/SmartSearchBar';
import { CosmosScienceSection } from '@/components/CosmosScienceSection';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'استكشف العلوم ومسار المستويات الأربعة — PHYSICS UNIVERSE',
  description:
    'استكشف التخصصات العلمية الثمانية، مسار التعلم العلمي من LEVEL 01 إلى LEVEL 04، بنك الأسئلة العميقة، ومختبر دقة سرعة الضوء والجاذبية.',
};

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

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const sp = await searchParams;
  const activeSubject = (sp.subject || '').toLowerCase();

  const lessons = await prisma.lesson.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    include: {
      course: {
        select: {
          titleAr: true,
          slug: true,
          subject: { select: { slug: true, nameAr: true } },
        },
      },
      unit: { select: { titleAr: true } },
    },
  });

  const counts = computeDisciplineCounts(lessons);

  return (
    <div style={{ paddingBlock: '24px 48px', display: 'grid', gap: 16 }}>
      <section className="section-tight">
        <div className="container" style={{ display: 'grid', gap: 16 }}>
          <div>
            <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
              PHYSICS UNIVERSE • مركز البحث والاستكشاف العلمي
            </span>
            <h1 className="section-title">استكشف العلوم، المستويات الأربعة، وبنك الأسئلة العميقة</h1>
          </div>
          <SmartSearchBar defaultOpenResults={Boolean(activeSubject)} initialSubject={activeSubject || 'ALL'} />
        </div>
      </section>

      <ScienceExplorerSection counts={counts} activeSubject={activeSubject || undefined} />
      <LearningPathSection lessons={lessons} />
      <DeepQuestionBank />
      <CosmosScienceSection />
    </div>
  );
}
