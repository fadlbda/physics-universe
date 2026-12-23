import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { KNOWLEDGE_WORLDS } from '@/lib/worlds';
import { MathFormula } from '@/components/MathFormula';
import { AtomIcon, GearIcon, IntegralIcon, PlanetIcon } from '@/components/PhysicsIcons';
import { ArrowLeft, BookOpen, HelpCircle, Layers } from 'lucide-react';

export const dynamic = 'force-dynamic';

const WORLD_ICONS = {
  physics: AtomIcon,
  mathematics: IntegralIcon,
  mechanics: GearIcon,
  astronomy: PlanetIcon,
};

export default async function WorldsIndexPage() {
  const [qCounts, bookCounts] = await Promise.all([
    prisma.bankQuestion.groupBy({ by: ['field'], _count: { id: true } }),
    prisma.book.groupBy({ by: ['field'], _count: { id: true } }),
  ]);

  const qMap = new Map(qCounts.map((r) => [r.field, r._count.id]));
  const bMap = new Map(bookCounts.map((r) => [r.field, r._count.id]));

  return (
    <div className="section">
      <div className="container" style={{ display: 'grid', gap: 28 }}>
        <div className="section-header" style={{ marginBlockEnd: 0 }}>
          <div>
            <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
              SCIENTIFIC KNOWLEDGE WORLDS • عوالم المعرفة العلمية الأربعة
            </span>
            <h1 className="section-title">استكشف العوالم العلمية الأربعة بجميع تخصصاتها</h1>
            <p className="section-sub">
              أربعة عوالم أكاديمية مستقلة — الفيزياء، الرياضيات، الميكانيكا، والفلك — تضم 42 فرعاً علمياً متصلاً مباشرة ببنك الـ 1500 سؤال والمكتبة العالمية والمختبر التفاعلي.
            </p>
          </div>
          <Link href="/question-bank" className="btn btn-primary">
            <HelpCircle size={17} aria-hidden="true" />
            <span>بنك الـ 1500 سؤال</span>
          </Link>
        </div>

        <div className="grid-2" style={{ gap: 24 }}>
          {KNOWLEDGE_WORLDS.map((w) => {
            const Icon = WORLD_ICONS[w.slug];
            const totalQ =
              w.slug === 'physics'
                ? (qMap.get('PHYSICS') || 0) + (qMap.get('QUANTUM') || 0) + (qMap.get('ELECTRICITY') || 0) + (qMap.get('THERMO_OPTICS') || 0)
                : qMap.get(w.questionField) || 0;
            const totalBooks = w.bookFields.reduce((s, f) => s + (bMap.get(f) || 0), 0);

            return (
              <article
                key={w.slug}
                className="glass-card"
                style={{ padding: 26, display: 'grid', gap: 16, borderBlockStart: `3px solid ${w.accent}` }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div
                      style={{
                        inlineSize: 52,
                        blockSize: 52,
                        borderRadius: 14,
                        display: 'grid',
                        placeItems: 'center',
                        background: 'var(--bg-secondary)',
                        border: `1px solid ${w.accent}`,
                        color: w.accent,
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={28} />
                    </div>
                    <div>
                      <span className="mono" style={{ fontSize: '0.75rem', color: w.accent, fontWeight: 700 }}>{w.code}</span>
                      <h2 style={{ fontSize: '1.45rem', fontWeight: 800 }}>{w.nameAr}</h2>
                    </div>
                  </div>
                  <span className="badge badge-gold">{w.branches.length} فرعاً</span>
                </div>

                <p className="text-secondary" style={{ fontSize: '0.94rem', lineHeight: 1.75 }}>{w.description}</p>

                <MathFormula latex={w.keyEquation} />

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {w.branches.slice(0, 6).map((b) => (
                    <span key={b.nameEn} className="badge" style={{ fontSize: '0.74rem' }}>
                      {b.nameAr}
                    </span>
                  ))}
                  <span className="badge badge-gold" style={{ fontSize: '0.74rem' }}>+{w.branches.length - 6} فروع</span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <HelpCircle size={15} style={{ color: w.accent }} aria-hidden="true" />
                    <strong className="mono" style={{ color: 'var(--text-primary)' }}>{totalQ}</strong> سؤال تدريبي
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <BookOpen size={15} style={{ color: w.accent }} aria-hidden="true" />
                    <strong className="mono" style={{ color: 'var(--text-primary)' }}>{totalBooks}</strong> كتاب مرجعي
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Layers size={15} style={{ color: w.accent }} aria-hidden="true" />
                    {w.branches.length} تخصصات فرعية
                  </span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <Link href={`/worlds/${w.slug}`} className="btn btn-primary">
                    <span>دخول {w.nameAr}</span>
                    <ArrowLeft size={16} aria-hidden="true" />
                  </Link>
                  <Link href={`/question-bank?field=${w.questionField}`} className="btn btn-secondary">
                    <span>أسئلة هذا العالم</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
