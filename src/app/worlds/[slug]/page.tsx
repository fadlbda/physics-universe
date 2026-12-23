import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getWorldBySlug, KNOWLEDGE_WORLDS } from '@/lib/worlds';
import { MathFormula } from '@/components/MathFormula';
import { AtomIcon, GearIcon, IntegralIcon, PlanetIcon } from '@/components/PhysicsIcons';
import { ArrowRight, BookOpen, FlaskConical, HelpCircle, Play } from 'lucide-react';

export const dynamic = 'force-dynamic';

const WORLD_ICONS = {
  physics: AtomIcon,
  mathematics: IntegralIcon,
  mechanics: GearIcon,
  astronomy: PlanetIcon,
};

export default async function WorldDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const world = getWorldBySlug(slug);
  if (!world) notFound();

  const Icon = WORLD_ICONS[world.slug];

  const [books, courses, questionCount] = await Promise.all([
    prisma.book.findMany({
      where: { field: { in: world.bookFields } },
      orderBy: { year: 'desc' },
      take: 6,
    }),
    prisma.course.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: 'desc' },
      take: 6,
      include: { subject: true, _count: { select: { lessons: true } } },
    }),
    prisma.bankQuestion.count({
      where:
        world.slug === 'physics'
          ? { field: { in: ['PHYSICS', 'QUANTUM', 'ELECTRICITY', 'THERMO_OPTICS'] } }
          : { field: world.questionField },
    }),
  ]);

  return (
    <div className="section">
      <div className="container" style={{ display: 'grid', gap: 28 }}>
        {/* World Switcher Breadcrumb */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <Link href="/worlds" className="btn btn-ghost btn-sm">
            <ArrowRight size={15} aria-hidden="true" />
            <span>العودة إلى العوالم الأربعة</span>
          </Link>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {KNOWLEDGE_WORLDS.map((w) => (
              <Link
                key={w.slug}
                href={`/worlds/${w.slug}`}
                className={`btn btn-sm ${w.slug === world.slug ? 'btn-primary' : 'btn-ghost'}`}
              >
                {w.nameAr}
              </Link>
            ))}
          </div>
        </div>

        {/* World Hero Banner */}
        <div
          className="glass-card"
          style={{ padding: 'clamp(22px, 3.5vw, 36px)', display: 'grid', gap: 18, borderBlockStart: `3px solid ${world.accent}` }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                inlineSize: 64,
                blockSize: 64,
                borderRadius: 16,
                display: 'grid',
                placeItems: 'center',
                background: 'var(--bg-secondary)',
                border: `1px solid ${world.accent}`,
                color: world.accent,
                flexShrink: 0,
              }}
            >
              <Icon size={34} />
            </div>
            <div style={{ display: 'grid', gap: 4 }}>
              <span className="mono" style={{ fontSize: '0.8rem', color: world.accent, fontWeight: 700 }}>{world.code}</span>
              <h1 className="section-title">{world.nameAr} — {world.nameEn}</h1>
              <p className="text-secondary" style={{ fontSize: '0.96rem' }}>{world.tagline}</p>
            </div>
          </div>

          <MathFormula latex={world.keyEquation} />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <Link href={`/question-bank?field=${world.questionField}`} className="btn btn-primary">
              <HelpCircle size={17} aria-hidden="true" />
              <span>تدرّب على {questionCount} سؤال في هذا العالم</span>
            </Link>
            <Link href="/lab" className="btn btn-secondary">
              <FlaskConical size={17} aria-hidden="true" />
              <span>المختبر العلمي التفاعلي</span>
            </Link>
            <Link href="/library" className="btn btn-ghost">
              <BookOpen size={17} aria-hidden="true" />
              <span>المكتبة العلمية (1900–2026)</span>
            </Link>
            {world.slug === 'astronomy' && (
              <Link href="/observatory" className="btn btn-secondary">
                <span>المرصد الفضائي والتلسكوبات</span>
              </Link>
            )}
          </div>
        </div>

        {/* All Branches Grid */}
        <section style={{ display: 'grid', gap: 16 }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>
            الفروع والتخصصات العلمية داخل {world.nameAr} ({world.branches.length} فرعاً)
          </h2>
          <div className="grid-3">
            {world.branches.map((branch, idx) => (
              <article key={branch.nameEn} className="glass-card" style={{ padding: 20, display: 'grid', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="badge badge-gold mono">{String(idx + 1).padStart(2, '0')}</span>
                  <span className="mono text-muted" style={{ fontSize: '0.74rem' }}>{branch.nameEn}</span>
                </div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{branch.nameAr}</h3>
                <p className="text-secondary" style={{ fontSize: '0.86rem', lineHeight: 1.7 }}>{branch.summary}</p>
                <MathFormula latex={branch.equation} />
              </article>
            ))}
          </div>
        </section>

        {/* Recommended Books & Linked Courses */}
        <div className="grid-2" style={{ gap: 24 }}>
          <section className="glass-card" style={{ padding: 22, display: 'grid', gap: 14, alignContent: 'start' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>مراجع وكتب موصى بها ({books.length})</h2>
              <Link href="/library" className="btn btn-ghost btn-sm">كل الكتب</Link>
            </div>
            {books.map((b) => (
              <div key={b.id} className="glass-panel" style={{ padding: 14, display: 'grid', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <strong style={{ fontSize: '0.94rem' }}>{b.titleAr}</strong>
                  <span className="badge badge-gold mono">{b.year}</span>
                </div>
                <div className="text-muted" style={{ fontSize: '0.8rem' }}>{b.author} • {b.title}</div>
                <a href={b.legalUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm" style={{ justifySelf: 'start' }}>
                  رابط قانوني ({b.sourceName})
                </a>
              </div>
            ))}
          </section>

          <section className="glass-card" style={{ padding: 22, display: 'grid', gap: 14, alignContent: 'start' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>دورات ودروس الأكاديمية المجانية</h2>
              <Link href="/courses" className="btn btn-ghost btn-sm">جميع الدورات</Link>
            </div>
            {courses.map((c) => (
              <div key={c.id} className="glass-panel" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <div style={{ minInlineSize: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{c.titleAr}</div>
                  <div className="text-muted" style={{ fontSize: '0.78rem' }}>{c.subject.nameAr} • {c._count.lessons} دروس</div>
                </div>
                <Link href={`/courses/${c.slug}`} className="btn btn-primary btn-sm" style={{ flexShrink: 0 }}>
                  <Play size={14} aria-hidden="true" /> فتح
                </Link>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
