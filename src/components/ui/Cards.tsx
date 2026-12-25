'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Clock,
  Eye,
  ExternalLink,
  FlaskConical,
  HelpCircle,
  Orbit,
  Play,
  Radio,
} from 'lucide-react';
import { AtomIcon, GearIcon, IntegralIcon, PlanetIcon } from '../PhysicsIcons';
import { formatDuration } from '@/lib/format';

/** Shared base shell for all 10 scientific card types */
function ScientificCardShell({
  accent = 'var(--gold)',
  interactive = true,
  children,
  className = '',
}: {
  accent?: string;
  interactive?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <article
      className={`glass-card ${interactive ? 'glass-card-interactive' : ''} sci-card ${className}`.trim()}
      style={{ borderBlockStart: `2px solid ${accent}` }}
    >
      {children}
    </article>
  );
}

/** 1. Physics Card */
export function PhysicsCard({
  title,
  subtitle,
  description,
  countLabel,
  href = '/worlds/physics',
}: {
  title: string;
  subtitle?: string;
  description: string;
  countLabel?: string;
  href?: string;
}) {
  return (
    <ScientificCardShell accent="var(--gold)">
      <div className="sci-card-body">
        <div className="sci-card-head">
          <span className="sci-card-icon-wrap" aria-hidden="true">
            <AtomIcon size={24} />
          </span>
          {countLabel && <span className="badge badge-gold mono">{countLabel}</span>}
        </div>
        <h3 className="sci-card-title">{title}</h3>
        {subtitle && <div className="mono text-gold" style={{ fontSize: '0.78rem' }}>{subtitle}</div>}
        <p className="text-muted sci-card-desc">{description}</p>
        <Link href={href} className="btn btn-secondary btn-sm" style={{ marginBlockStart: 'auto' }}>
          <span>استكشف الفيزياء</span>
          <ArrowLeft size={16} aria-hidden="true" />
        </Link>
      </div>
    </ScientificCardShell>
  );
}

/** 2. Mathematics Card */
export function MathematicsCard({
  title,
  subtitle,
  description,
  countLabel,
  href = '/worlds/mathematics',
}: {
  title: string;
  subtitle?: string;
  description: string;
  countLabel?: string;
  href?: string;
}) {
  return (
    <ScientificCardShell accent="var(--cyan-2050)">
      <div className="sci-card-body">
        <div className="sci-card-head">
          <span className="sci-card-icon-wrap" style={{ color: 'var(--cyan-2050)' }} aria-hidden="true">
            <IntegralIcon size={24} />
          </span>
          {countLabel && <span className="badge badge-cyan mono">{countLabel}</span>}
        </div>
        <h3 className="sci-card-title">{title}</h3>
        {subtitle && <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--cyan-2050)' }}>{subtitle}</div>}
        <p className="text-muted sci-card-desc">{description}</p>
        <Link href={href} className="btn btn-secondary btn-sm" style={{ marginBlockStart: 'auto' }}>
          <span>استكشف الرياضيات</span>
          <ArrowLeft size={16} aria-hidden="true" />
        </Link>
      </div>
    </ScientificCardShell>
  );
}

/** 3. Mechanics Card */
export function MechanicsCard({
  title,
  subtitle,
  description,
  countLabel,
  href = '/worlds/mechanics',
}: {
  title: string;
  subtitle?: string;
  description: string;
  countLabel?: string;
  href?: string;
}) {
  return (
    <ScientificCardShell accent="var(--aurora-teal)">
      <div className="sci-card-body">
        <div className="sci-card-head">
          <span className="sci-card-icon-wrap" style={{ color: 'var(--emerald)' }} aria-hidden="true">
            <GearIcon size={24} />
          </span>
          {countLabel && <span className="badge badge-green mono">{countLabel}</span>}
        </div>
        <h3 className="sci-card-title">{title}</h3>
        {subtitle && <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--emerald)' }}>{subtitle}</div>}
        <p className="text-muted sci-card-desc">{description}</p>
        <Link href={href} className="btn btn-secondary btn-sm" style={{ marginBlockStart: 'auto' }}>
          <span>استكشف الميكانيكا</span>
          <ArrowLeft size={16} aria-hidden="true" />
        </Link>
      </div>
    </ScientificCardShell>
  );
}

/** 4. Planet / Astronomy Card */
export function PlanetCard({
  title,
  subtitle,
  description,
  countLabel,
  href = '/worlds/astronomy',
}: {
  title: string;
  subtitle?: string;
  description: string;
  countLabel?: string;
  href?: string;
}) {
  return (
    <ScientificCardShell accent="var(--violet-2050)">
      <div className="sci-card-body">
        <div className="sci-card-head">
          <span className="sci-card-icon-wrap" style={{ color: 'var(--violet-sci)' }} aria-hidden="true">
            <PlanetIcon size={24} />
          </span>
          {countLabel && <span className="badge badge-purple mono">{countLabel}</span>}
        </div>
        <h3 className="sci-card-title">{title}</h3>
        {subtitle && <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--violet-sci)' }}>{subtitle}</div>}
        <p className="text-muted sci-card-desc">{description}</p>
        <Link href={href} className="btn btn-secondary btn-sm" style={{ marginBlockStart: 'auto' }}>
          <span>استكشف الفلك والكون</span>
          <ArrowLeft size={16} aria-hidden="true" />
        </Link>
      </div>
    </ScientificCardShell>
  );
}

/** 5. Video Card — Strict 16:9 thumbnail aspect ratio */
export function VideoCard({
  id,
  title,
  courseTitle,
  unitTitle,
  thumbnailUrl,
  durationSec,
  viewCount,
  difficulty,
  partsCount,
}: {
  id: string;
  title: string;
  courseTitle: string;
  unitTitle?: string;
  thumbnailUrl?: string;
  durationSec: number;
  viewCount: number;
  difficulty?: string;
  partsCount?: number;
}) {
  return (
    <ScientificCardShell accent="var(--gold)">
      <div className="card-media-16-9">
        {thumbnailUrl ? (
          <img src={thumbnailUrl} alt={title} loading="lazy" />
        ) : (
          <div className="card-media-fallback">
            <Play size={32} className="text-gold" aria-hidden="true" />
          </div>
        )}
        <span className="card-media-badge mono">{formatDuration(durationSec)}</span>
      </div>
      <div className="sci-card-body">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <span className="badge badge-gold">{courseTitle}</span>
          {difficulty && <span className="badge mono">{difficulty}</span>}
        </div>
        <h3 className="sci-card-title">
          <Link href={`/lessons/${id}`}>{title}</Link>
        </h3>
        <div className="text-muted" style={{ fontSize: '0.8rem', display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {unitTitle && <span>{unitTitle}</span>}
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Eye size={14} aria-hidden="true" /> {viewCount}
          </span>
          {typeof partsCount === 'number' && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Clock size={14} aria-hidden="true" /> {partsCount} أجزاء
            </span>
          )}
        </div>
        <Link href={`/lessons/${id}`} className="btn btn-primary btn-sm" style={{ marginBlockStart: 'auto' }}>
          <Play size={16} aria-hidden="true" />
          <span>مشاهدة الدرس مجاناً</span>
        </Link>
      </div>
    </ScientificCardShell>
  );
}

/** 6. Book Card — Strict 2:3 cover aspect ratio */
export function BookCard({
  titleAr,
  titleEn,
  author,
  year,
  field,
  coverUrl,
  description,
  legalUrl,
  actions,
}: {
  titleAr: string;
  titleEn?: string;
  author: string;
  year: number;
  field: string;
  coverUrl?: string;
  description: string;
  legalUrl?: string;
  actions?: React.ReactNode;
}) {
  const [imgErr, setImgErr] = useState(false);
  return (
    <ScientificCardShell accent="var(--gold)">
      <div className="sci-card-body">
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <div className="card-media-2-3">
            {coverUrl && !imgErr ? (
              <img src={coverUrl} alt={titleAr} loading="lazy" onError={() => setImgErr(true)} />
            ) : (
              <div className="card-media-fallback" style={{ padding: 8, textAlign: 'center' }}>
                <BookOpen size={22} className="text-gold" aria-hidden="true" />
                <span className="mono text-gold" style={{ fontSize: '0.72rem', fontWeight: 700 }}>{year}</span>
              </div>
            )}
          </div>
          <div style={{ minInlineSize: 0, flex: 1, display: 'grid', gap: 4 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              <span className="badge badge-gold mono">{year}</span>
              <span className="badge badge-cyan">{field}</span>
            </div>
            <h3 className="sci-card-title" style={{ fontSize: '0.98rem' }}>{titleAr}</h3>
            {titleEn && (
              <div className="text-muted" style={{ fontSize: '0.76rem' }} dir="ltr">{titleEn}</div>
            )}
            <div style={{ fontSize: '0.82rem', color: 'var(--gold)', fontWeight: 600 }}>{author}</div>
          </div>
        </div>
        <p className="text-muted sci-card-desc">{description}</p>
        {actions ? (
          <div style={{ marginBlockStart: 'auto' }}>{actions}</div>
        ) : (
          <div style={{ display: 'flex', gap: 8, marginBlockStart: 'auto' }}>
            <Link href={`/library?q=${encodeURIComponent(titleAr)}`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
              تفاصيل الكتاب
            </Link>
            {legalUrl && (
              <a
                href={legalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
                aria-label={`المصدر القانوني لكتاب ${titleAr}`}
                title="فتح المصدر القانوني"
              >
                <ExternalLink size={15} aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>
    </ScientificCardShell>
  );
}

/** 7. Scientist Card — Strict 1:1 square portrait */
export function ScientistCard({
  nameAr,
  nameEn,
  field,
  bornYear,
  diedYear,
  portraitUrl,
  biography,
  href = '/scientists',
}: {
  nameAr: string;
  nameEn: string;
  field: string;
  bornYear: number;
  diedYear: number | null;
  portraitUrl?: string;
  biography: string;
  href?: string;
}) {
  const [imgErr, setImgErr] = useState(false);
  const initials = nameEn
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('');

  return (
    <ScientificCardShell accent="var(--gold)">
      <div className="sci-card-body">
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <div className="card-media-1-1">
            {portraitUrl && !imgErr ? (
              <img src={portraitUrl} alt={nameAr} loading="lazy" onError={() => setImgErr(true)} />
            ) : (
              <span className="mono text-gold" style={{ fontWeight: 800, fontSize: '1.1rem' }}>
                {initials}
              </span>
            )}
          </div>
          <div style={{ minInlineSize: 0, display: 'grid', gap: 4 }}>
            <span className="badge badge-gold mono" style={{ justifySelf: 'start' }}>
              <Calendar size={12} aria-hidden="true" /> {bornYear}–{diedYear ?? 'الحاضر'}
            </span>
            <h3 className="sci-card-title" style={{ fontSize: '1rem' }}>{nameAr}</h3>
            <span className="text-muted" style={{ fontSize: '0.78rem' }}>{field}</span>
          </div>
        </div>
        <p className="text-muted sci-card-desc">{biography}</p>
        <Link href={href} className="btn btn-secondary btn-sm" style={{ marginBlockStart: 'auto' }}>
          <span>السيرة والنظريات</span>
          <ArrowLeft size={16} aria-hidden="true" />
        </Link>
      </div>
    </ScientificCardShell>
  );
}

/** 8. Telescope Card — Strict 16:10 image frame */
export function TelescopeCard({
  nameAr,
  nameEn,
  agency,
  launchYear,
  type,
  wavelengths,
  imageUrl,
  summary,
}: {
  nameAr: string;
  nameEn: string;
  agency: string;
  launchYear: number;
  type: string;
  wavelengths: string;
  imageUrl?: string;
  summary: string;
}) {
  const [imgErr, setImgErr] = useState(false);
  return (
    <ScientificCardShell accent="#5EA9D6">
      <div className="card-media-16-10">
        {imageUrl && !imgErr ? (
          <img src={imageUrl} alt={nameAr} loading="lazy" onError={() => setImgErr(true)} />
        ) : (
          <div className="card-media-fallback">
            {type === 'SPACE' ? (
              <Orbit size={32} className="text-gold" aria-hidden="true" />
            ) : (
              <Radio size={32} className="text-gold" aria-hidden="true" />
            )}
          </div>
        )}
        <span className="card-media-badge mono">{launchYear} • {agency}</span>
      </div>
      <div className="sci-card-body">
        <span className="badge badge-cyan mono" style={{ justifySelf: 'start' }}>{wavelengths}</span>
        <h3 className="sci-card-title">{nameAr}</h3>
        <div className="mono text-muted" style={{ fontSize: '0.76rem' }} dir="ltr">{nameEn}</div>
        <p className="text-muted sci-card-desc">{summary}</p>
        <Link href="/observatory" className="btn btn-secondary btn-sm" style={{ marginBlockStart: 'auto' }}>
          <span>استكشف المرصد</span>
          <ArrowLeft size={16} aria-hidden="true" />
        </Link>
      </div>
    </ScientificCardShell>
  );
}

/** 9. Question Card */
export function QuestionCard({
  code,
  topic,
  difficulty,
  questionText,
  xpValue,
  href = '/question-bank',
}: {
  code: string;
  topic: string;
  difficulty: string;
  questionText: string;
  xpValue: number;
  href?: string;
}) {
  return (
    <ScientificCardShell accent="var(--gold)">
      <div className="sci-card-body">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6 }}>
          <span className="badge badge-gold mono">{code}</span>
          <span className="badge badge-purple mono">{difficulty} • +{xpValue} XP</span>
        </div>
        <div className="text-gold" style={{ fontSize: '0.82rem', fontWeight: 700 }}>{topic}</div>
        <p style={{ margin: 0, fontSize: '0.94rem', lineHeight: 1.7, flex: 1 }}>{questionText}</p>
        <Link href={href} className="btn btn-primary btn-sm" style={{ marginBlockStart: 'auto' }}>
          <HelpCircle size={16} aria-hidden="true" />
          <span>ابدأ الحل الآن</span>
        </Link>
      </div>
    </ScientificCardShell>
  );
}

/** 10. Experiment Card */
export function ExperimentCard({
  title,
  en,
  equation,
  description,
  href = '/lab',
}: {
  title: string;
  en: string;
  equation: string;
  description: string;
  href?: string;
}) {
  return (
    <ScientificCardShell accent="#49B394">
      <div className="sci-card-body">
        <div className="sci-card-head">
          <span className="sci-card-icon-wrap" style={{ color: 'var(--emerald)' }} aria-hidden="true">
            <FlaskConical size={22} />
          </span>
          <span className="badge badge-green mono">{en}</span>
        </div>
        <h3 className="sci-card-title">{title}</h3>
        <div className="mono text-gold" style={{ fontSize: '0.82rem', padding: '6px 10px', borderRadius: 8, background: 'var(--bg-secondary)', border: '1px solid var(--border-subtle)' }} dir="ltr">
          {equation}
        </div>
        <p className="text-muted sci-card-desc">{description}</p>
        <Link href={href} className="btn btn-secondary btn-sm" style={{ marginBlockStart: 'auto' }}>
          <span>تشغيل المحاكاة</span>
          <ArrowLeft size={16} aria-hidden="true" />
        </Link>
      </div>
    </ScientificCardShell>
  );
}
