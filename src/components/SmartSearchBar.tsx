'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  BookOpen,
  ClipboardCheck,
  Clock,
  Download,
  FileText,
  Filter,
  FlaskConical,
  HelpCircle,
  Orbit,
  Play,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { MathFormula } from './MathFormula';
import { formatDuration } from '@/lib/format';

interface SearchLesson {
  id: string;
  titleAr: string;
  description: string;
  difficulty: string;
  durationSec: number;
  viewCount: number;
  course: {
    titleAr: string;
    thumbnailUrl: string;
    subject: { nameAr: string };
  };
  unit: { titleAr: string };
  parts: Array<{ id: string; titleAr: string; startSec: number }>;
}

interface SearchResource {
  id: string;
  titleAr: string;
  description: string;
  category: string;
  fileName: string;
}

interface SearchQuiz {
  id: string;
  titleAr: string;
  timeLimitMin: number;
  course: { titleAr: string };
  _count: { questions: number };
}

interface SearchLaw {
  id: string;
  titleAr: string;
  discipline: string;
  level: string;
  latex: string;
  summary: string;
}

interface SearchVideoPart {
  id: string;
  lessonId: string;
  lessonTitleAr: string;
  subjectNameAr: string;
  titleAr: string;
  summary: string;
  startSec: number;
  endSec: number;
}

interface SearchBook {
  id: string;
  titleAr: string;
  title: string;
  author: string;
  year: number;
  field: string;
  legalUrl: string;
}

interface SearchScientist {
  id: string;
  nameAr: string;
  name: string;
  field: string;
  bornYear: number;
  diedYear: number | null;
}

interface SearchBankQuestion {
  id: string;
  code: string;
  field: string;
  topic: string;
  difficulty: string;
  questionText: string;
}

interface SearchTelescope {
  id: string;
  nameAr: string;
  name: string;
  agency: string;
  launchYear: number;
}

interface SearchExperiment {
  id: string;
  titleAr: string;
  field: string;
  equation: string;
}

interface SearchResponse {
  query: string;
  totalCount: number;
  lessons: SearchLesson[];
  videoParts?: SearchVideoPart[];
  books?: SearchBook[];
  scientists?: SearchScientist[];
  bankQuestions?: SearchBankQuestion[];
  telescopes?: SearchTelescope[];
  experiments?: SearchExperiment[];
  resources: SearchResource[];
  quizzes: SearchQuiz[];
  laws: SearchLaw[];
  suggestions: string[];
}

const LEVEL_LABELS: Record<string, string> = {
  BEGINNER: 'LEVEL 01 — أساسي',
  INTERMEDIATE: 'LEVEL 02 — متوسط',
  ADVANCED: 'LEVEL 03 — متقدم',
  EXPERT: 'LEVEL 04 — متخصص',
};

const QUICK_SUGGESTIONS = ['Newton', 'نيوتن', 'Einstein', 'جيمس ويب', 'ميكانيكا الكم', 'سرعة الضوء', 'ماكسويل', 'الطاقة المظلمة'];

export function SmartSearchBar({
  defaultOpenResults = false,
  initialSubject = 'ALL',
}: {
  defaultOpenResults?: boolean;
  initialSubject?: string;
}) {
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState(initialSubject);
  const [level, setLevel] = useState('ALL');
  const [contentType, setContentType] = useState('ALL');
  const [duration, setDuration] = useState('ALL');
  const [sort, setSort] = useState('latest');
  const [showFilters, setShowFilters] = useState(defaultOpenResults);
  const [isOpen, setIsOpen] = useState(defaultOpenResults);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<SearchResponse | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const runSearch = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (subject !== 'ALL') params.set('subject', subject);
      if (level !== 'ALL') params.set('level', level);
      if (contentType !== 'ALL') params.set('type', contentType);
      if (duration !== 'ALL') params.set('duration', duration);
      params.set('sort', sort);
      const res = await fetch(`/api/search?${params.toString()}`, { cache: 'no-store' });
      if (res.ok) {
        const json = (await res.json()) as SearchResponse;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, [query, subject, level, contentType, duration, sort]);

  useEffect(() => {
    if (!isOpen && !query.trim() && subject === 'ALL' && level === 'ALL' && contentType === 'ALL' && duration === 'ALL') {
      return;
    }
    const timer = setTimeout(() => {
      runSearch();
    }, 180);
    return () => clearTimeout(timer);
  }, [isOpen, query, subject, level, contentType, duration, sort, runSearch]);

  const clearAll = () => {
    setQuery('');
    setSubject('ALL');
    setLevel('ALL');
    setContentType('ALL');
    setDuration('ALL');
    setSort('latest');
    if (!defaultOpenResults) {
      setIsOpen(false);
      setData(null);
    }
    inputRef.current?.focus();
  };

  const hasActiveCriteria =
    Boolean(query.trim()) ||
    subject !== 'ALL' ||
    level !== 'ALL' ||
    contentType !== 'ALL' ||
    duration !== 'ALL';

  return (
    <div className="smart-search-shell" role="search" aria-label="البحث العلمي الذكي">
      <div className="smart-search-input-wrap">
        <Search size={19} style={{ color: 'var(--gold)', flexShrink: 0 }} aria-hidden="true" />
        <label htmlFor="smart-scientific-search" className="visually-hidden">
          ابحث عن درس، قانون فيزيائي، معادلة، موضوع علمي
        </label>
        <input
          ref={inputRef}
          id="smart-scientific-search"
          type="search"
          className="smart-search-input"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          placeholder="ابحث عن درس، قانون فيزيائي، معادلة، موضوع علمي..."
        />
        {query && (
          <button
            type="button"
            className="btn btn-ghost"
            style={{ minBlockSize: 36, minInlineSize: 36, padding: 6, border: 0 }}
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            aria-label="مسح نص البحث"
          >
            <X size={17} aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          className={`btn btn-sm ${showFilters ? 'btn-secondary' : 'btn-ghost'}`}
          style={{ minBlockSize: 38, paddingInline: 11 }}
          onClick={() => {
            setShowFilters((v) => !v);
            setIsOpen(true);
          }}
          aria-expanded={showFilters}
        >
          <Filter size={15} aria-hidden="true" />
          <span>فلاتر</span>
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          style={{ minBlockSize: 38, paddingInline: 14 }}
          onClick={() => {
            setIsOpen(true);
            runSearch();
          }}
        >
          <Search size={15} aria-hidden="true" />
          <span>بحث</span>
        </button>
      </div>

      {/* Instant Typing Suggestions Strip */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBlockStart: 10 }}>
        <span className="text-muted" style={{ fontSize: '0.78rem', fontWeight: 600 }}>اقتراحات فورية:</span>
        {QUICK_SUGGESTIONS.map((word) => (
          <button
            key={word}
            type="button"
            className="badge"
            style={{
              cursor: 'pointer',
              background: query === word ? 'var(--gold-soft)' : 'var(--bg-secondary)',
              borderColor: query === word ? 'var(--gold)' : 'var(--border-subtle)',
              color: query === word ? 'var(--gold)' : 'var(--text-secondary)',
            }}
            onClick={() => {
              setQuery(word);
              setIsOpen(true);
            }}
          >
            {word}
          </button>
        ))}
        {isOpen && !defaultOpenResults && (
          <button
            type="button"
            className="badge"
            style={{ cursor: 'pointer', marginInlineStart: 'auto' }}
            onClick={() => setIsOpen(false)}
          >
            إغلاق النتائج ×
          </button>
        )}
      </div>

      {/* Advanced Search Filters */}
      {showFilters && (
        <div
          className="glass-panel"
          style={{
            marginBlockStart: 12,
            padding: 16,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))',
            gap: 10,
          }}
        >
          <div>
            <label htmlFor="sf-subject" style={{ display: 'block', fontSize: '0.76rem', color: 'var(--text-muted)', marginBlockEnd: 4 }}>
              التخصص العلمي
            </label>
            <select id="sf-subject" className="select" style={{ minBlockSize: 42, fontSize: '0.85rem' }} value={subject} onChange={(e) => { setSubject(e.target.value); setIsOpen(true); }}>
              <option value="ALL">جميع التخصصات</option>
              <option value="physics">الفيزياء</option>
              <option value="mechanics">الميكانيكا</option>
              <option value="math">الرياضيات</option>
              <option value="astronomy">الفلك والجاذبية</option>
              <option value="electricity">الكهرباء والمغناطيسية</option>
              <option value="optics">البصريات والضوء</option>
              <option value="thermodynamics">الديناميكا الحرارية</option>
              <option value="quantum">ميكانيكا الكم</option>
            </select>
          </div>

          <div>
            <label htmlFor="sf-level" style={{ display: 'block', fontSize: '0.76rem', color: 'var(--text-muted)', marginBlockEnd: 4 }}>
              المستوى
            </label>
            <select id="sf-level" className="select" style={{ minBlockSize: 42, fontSize: '0.85rem' }} value={level} onChange={(e) => { setLevel(e.target.value); setIsOpen(true); }}>
              <option value="ALL">جميع المستويات</option>
              <option value="BEGINNER">LEVEL 01 — أساسي</option>
              <option value="INTERMEDIATE">LEVEL 02 — متوسط</option>
              <option value="ADVANCED">LEVEL 03 — متقدم</option>
              <option value="EXPERT">LEVEL 04 — متخصص</option>
            </select>
          </div>

          <div>
            <label htmlFor="sf-type" style={{ display: 'block', fontSize: '0.76rem', color: 'var(--text-muted)', marginBlockEnd: 4 }}>
              نوع المحتوى
            </label>
            <select id="sf-type" className="select" style={{ minBlockSize: 42, fontSize: '0.85rem' }} value={contentType} onChange={(e) => { setContentType(e.target.value); setIsOpen(true); }}>
              <option value="ALL">كل المحتوى العلمي (10 أنواع)</option>
              <option value="LESSON">دروس وفيديوهات</option>
              <option value="BOOK">الكتب العلمية (1900–2026)</option>
              <option value="SCIENTIST">العلماء والتاريخ</option>
              <option value="QUESTION">بنك الأسئلة (1,500 سؤال)</option>
              <option value="EXPERIMENT">محاكيات المختبر</option>
              <option value="TELESCOPE">التلسكوبات والمراصد</option>
              <option value="LAW">قوانين ومعادلات</option>
              <option value="RESOURCE">ملفات PDF ومراجع</option>
              <option value="QUIZ">اختبارات</option>
            </select>
          </div>

          <div>
            <label htmlFor="sf-duration" style={{ display: 'block', fontSize: '0.76rem', color: 'var(--text-muted)', marginBlockEnd: 4 }}>
              مدة الفيديو
            </label>
            <select id="sf-duration" className="select" style={{ minBlockSize: 42, fontSize: '0.85rem' }} value={duration} onChange={(e) => { setDuration(e.target.value); setIsOpen(true); }}>
              <option value="ALL">أي مدة</option>
              <option value="SHORT">قصير (أقل من 5 د)</option>
              <option value="MEDIUM">متوسط (5 – 20 د)</option>
              <option value="LONG">معمّق (أكثر من 20 د)</option>
            </select>
          </div>

          <div>
            <label htmlFor="sf-sort" style={{ display: 'block', fontSize: '0.76rem', color: 'var(--text-muted)', marginBlockEnd: 4 }}>
              الترتيب
            </label>
            <select id="sf-sort" className="select" style={{ minBlockSize: 42, fontSize: '0.85rem' }} value={sort} onChange={(e) => { setSort(e.target.value); setIsOpen(true); }}>
              <option value="latest">الأحدث</option>
              <option value="popular">الأكثر مشاهدة</option>
            </select>
          </div>
        </div>
      )}

      {/* Results Panel */}
      {isOpen && (hasActiveCriteria || defaultOpenResults) && (
        <div
          className="glass-card"
          style={{
            marginBlockStart: 14,
            padding: 20,
            display: 'grid',
            gap: 18,
          }}
          aria-live="polite"
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={16} style={{ color: 'var(--gold)' }} aria-hidden="true" />
              <strong style={{ fontSize: '0.94rem' }}>
                {loading
                  ? 'جارٍ البحث في قاعدة البيانات العلمية...'
                  : `نتائج البحث العلمي (${data?.totalCount ?? 0} نتيجة فعلية)`}
              </strong>
            </div>
            {hasActiveCriteria && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={clearAll}>
                مسح الفلاتر
              </button>
            )}
          </div>

          {!loading && data && data.totalCount === 0 && (
            <div className="glass-panel" style={{ padding: 24, textAlign: 'center', display: 'grid', gap: 12 }}>
              <p style={{ fontWeight: 700, fontSize: '1rem' }}>
                لم يتم العثور على محتوى مطابق لعبارة «{query || 'الفلاتر المحددة'}».
              </p>
              <p className="text-muted" style={{ fontSize: '0.88rem' }}>
                لا نعرض نتائج وهمية — جرّب إحدى الكلمات العلمية التالية أو وسّع نطاق الفلاتر:
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
                {data.suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setQuery(s);
                      setSubject('ALL');
                      setLevel('ALL');
                      setContentType('ALL');
                      setDuration('ALL');
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Lesson Cards */}
          {!loading && data && data.lessons.length > 0 && (
            <div style={{ display: 'grid', gap: 12 }}>
              <h3 style={{ fontSize: '0.92rem', color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Play size={15} aria-hidden="true" /> الدروس والفيديوهات ({data.lessons.length})
              </h3>
              <div className="grid-3">
                {data.lessons.map((l) => (
                  <article key={l.id} className="glass-panel" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ aspectRatio: '16 / 9', background: 'var(--bg-void)', borderBlockEnd: '1px solid var(--border-subtle)', overflow: 'hidden' }}>
                      <img src={l.course.thumbnailUrl} alt={l.titleAr} style={{ inlineSize: '100%', blockSize: '100%', objectFit: 'cover' }} loading="lazy" />
                    </div>
                    <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6 }}>
                        <span className="badge badge-gold">{l.course.subject.nameAr}</span>
                        <span className="badge">{LEVEL_LABELS[l.difficulty] || l.difficulty}</span>
                      </div>
                      <h4 style={{ fontSize: '0.96rem', fontWeight: 700 }}>{l.titleAr}</h4>
                      <div className="text-muted" style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Clock size={13} aria-hidden="true" /> {formatDuration(l.durationSec)}
                        </span>
                        <span>{l.parts.length} أجزاء</span>
                      </div>
                      <Link href={`/lessons/${l.id}`} className="btn btn-primary btn-sm" style={{ marginBlockStart: 'auto' }}>
                        <Play size={14} aria-hidden="true" /> فتح الدرس
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Direct Matched Video Parts (Jump to Timestamp) */}
          {!loading && data && data.videoParts && data.videoParts.length > 0 && (
            <div style={{ display: 'grid', gap: 10 }}>
              <h3 style={{ fontSize: '0.92rem', color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Clock size={15} aria-hidden="true" /> أجزاء الشرح المطابقة — انتقال مباشر للثانية ({data.videoParts.length})
              </h3>
              <div className="grid-2">
                {data.videoParts.slice(0, 6).map((vp) => (
                  <div
                    key={vp.id}
                    className="glass-panel"
                    style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}
                  >
                    <div style={{ minInlineSize: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{vp.titleAr}</div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                        {vp.lessonTitleAr} • <span className="mono text-gold">{formatDuration(vp.startSec)} – {formatDuration(vp.endSec)}</span>
                      </div>
                    </div>
                    <Link
                      href={`/lessons/${vp.lessonId}?t=${vp.startSec}`}
                      className="btn btn-secondary btn-sm"
                      style={{ flexShrink: 0 }}
                    >
                      <Play size={13} aria-hidden="true" /> تشغيل الجزء
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Physical Laws */}
          {!loading && data && data.laws.length > 0 && (
            <div style={{ display: 'grid', gap: 12 }}>
              <h3 style={{ fontSize: '0.92rem', color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <BookOpen size={15} aria-hidden="true" /> القوانين والمعادلات العلمية ({data.laws.length})
              </h3>
              <div className="grid-2">
                {data.laws.map((law) => (
                  <div key={law.id} className="glass-panel" style={{ padding: 14, display: 'grid', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '0.94rem' }}>{law.titleAr}</strong>
                      <span className="badge badge-gold">{law.discipline}</span>
                    </div>
                    <p className="text-muted" style={{ fontSize: '0.84rem' }}>{law.summary}</p>
                    <MathFormula latex={law.latex} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Resources & Quizzes Row */}
          {!loading && data && (data.resources.length > 0 || data.quizzes.length > 0) && (
            <div className="grid-2">
              {data.resources.length > 0 && (
                <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
                  <h3 style={{ fontSize: '0.92rem', color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <FileText size={15} aria-hidden="true" /> ملفات المكتبة ({data.resources.length})
                  </h3>
                  {data.resources.map((r) => (
                    <div key={r.id} className="glass-panel" style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <div style={{ minInlineSize: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{r.titleAr}</div>
                        <div className="text-muted" style={{ fontSize: '0.78rem' }}>{r.category}</div>
                      </div>
                      <a href={`/api/resources/${r.id}/download`} className="btn btn-secondary btn-sm">
                        <Download size={14} aria-hidden="true" /> تنزيل
                      </a>
                    </div>
                  ))}
                </div>
              )}

              {data.quizzes.length > 0 && (
                <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
                  <h3 style={{ fontSize: '0.92rem', color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <ClipboardCheck size={15} aria-hidden="true" /> الاختبارات العلمية ({data.quizzes.length})
                  </h3>
                  {data.quizzes.map((qz) => (
                    <div key={qz.id} className="glass-panel" style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <div style={{ minInlineSize: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{qz.titleAr}</div>
                        <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                          {qz._count.questions} سؤال • {qz.timeLimitMin} دقيقة
                        </div>
                      </div>
                      <Link href={`/quizzes/${qz.id}`} className="btn btn-primary btn-sm">
                        ابدأ
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {/* Books, Scientists, Telescopes, Lab Experiments & Question Bank Matches */}
          {!loading && data && (
            <>
              {data.books && data.books.length > 0 && (
                <div style={{ display: 'grid', gap: 10 }}>
                  <h3 style={{ fontSize: '0.92rem', color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <BookOpen size={15} aria-hidden="true" /> الكتب العلمية المرتبطة ({data.books.length})
                  </h3>
                  <div className="grid-2">
                    {data.books.map((b) => (
                      <div key={b.id} className="glass-panel" style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                        <div style={{ minInlineSize: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{b.titleAr}</div>
                          <div className="text-muted" style={{ fontSize: '0.78rem' }}>{b.author} • {b.year}</div>
                        </div>
                        <Link href="/library" className="btn btn-secondary btn-sm" style={{ flexShrink: 0 }}>
                          المكتبة
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {data.scientists && data.scientists.length > 0 && (
                <div style={{ display: 'grid', gap: 10 }}>
                  <h3 style={{ fontSize: '0.92rem', color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Award size={15} aria-hidden="true" /> العلماء والتاريخ العلمي ({data.scientists.length})
                  </h3>
                  <div className="grid-2">
                    {data.scientists.map((s) => (
                      <div key={s.id} className="glass-panel" style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                        <div style={{ minInlineSize: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{s.nameAr} ({s.name})</div>
                          <div className="text-muted" style={{ fontSize: '0.78rem' }}>{s.field} • {s.bornYear}–{s.diedYear ?? 'الحاضر'}</div>
                        </div>
                        <Link href="/scientists" className="btn btn-secondary btn-sm" style={{ flexShrink: 0 }}>
                          السيرة
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {data.bankQuestions && data.bankQuestions.length > 0 && (
                <div style={{ display: 'grid', gap: 10 }}>
                  <h3 style={{ fontSize: '0.92rem', color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <HelpCircle size={15} aria-hidden="true" /> مسائل بنك الأسئلة ({data.bankQuestions.length})
                  </h3>
                  <div className="grid-2">
                    {data.bankQuestions.slice(0, 4).map((bq) => (
                      <div key={bq.id} className="glass-panel" style={{ padding: 12, display: 'grid', gap: 6 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                          <span className="badge badge-gold">{bq.topic}</span>
                          <span className="mono text-muted" style={{ fontSize: '0.74rem' }}>{bq.code}</span>
                        </div>
                        <div style={{ fontSize: '0.86rem' }}>{bq.questionText}</div>
                        <Link href={`/question-bank?q=${encodeURIComponent(bq.code)}`} className="text-gold" style={{ fontSize: '0.8rem' }}>
                          حل السؤال في بنك الأسئلة ←
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {((data.experiments && data.experiments.length > 0) || (data.telescopes && data.telescopes.length > 0)) && (
                <div className="grid-2">
                  {data.experiments && data.experiments.length > 0 && (
                    <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
                      <h3 style={{ fontSize: '0.92rem', color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <FlaskConical size={15} aria-hidden="true" /> تجارب المختبر العلمي ({data.experiments.length})
                      </h3>
                      {data.experiments.map((exp) => (
                        <div key={exp.id} className="glass-panel" style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{exp.titleAr}</div>
                            <div className="mono text-muted" style={{ fontSize: '0.76rem' }}>{exp.equation}</div>
                          </div>
                          <Link href="/lab" className="btn btn-primary btn-sm">محاكاة</Link>
                        </div>
                      ))}
                    </div>
                  )}

                  {data.telescopes && data.telescopes.length > 0 && (
                    <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
                      <h3 style={{ fontSize: '0.92rem', color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Orbit size={15} aria-hidden="true" /> التلسكوبات والمراصد ({data.telescopes.length})
                      </h3>
                      {data.telescopes.map((tel) => (
                        <div key={tel.id} className="glass-panel" style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{tel.nameAr}</div>
                            <div className="text-muted" style={{ fontSize: '0.76rem' }}>{tel.agency} • {tel.launchYear}</div>
                          </div>
                          <Link href="/observatory" className="btn btn-secondary btn-sm">المرصد</Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
