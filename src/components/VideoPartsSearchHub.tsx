'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Clock, Eye, Layers, Play, Search, Sparkles, Video } from 'lucide-react';
import { formatDuration } from '@/lib/format';
import { MathFormula } from './MathFormula';
import { SearchButton, SecondaryButton } from './ui/Buttons';

interface VideoPartItem {
  id: string;
  titleAr: string;
  summary: string;
  startSec: number;
  endSec: number;
  sortOrder: number;
}

interface SearchLessonItem {
  id: string;
  titleAr: string;
  description: string;
  equationLatex: string;
  durationSec: number;
  viewCount: number;
  difficulty: string;
  course: {
    id: string;
    slug: string;
    titleAr: string;
    thumbnailUrl: string;
    subject: { nameAr: string };
  };
  unit: { titleAr: string };
  parts: VideoPartItem[];
  matchedPartIds: string[];
}

interface CourseOption {
  id: string;
  titleAr: string;
}

const DIFF_LABELS: Record<string, string> = {
  ALL: 'جميع المستويات',
  BEGINNER: 'أساسي (Level 1)',
  INTERMEDIATE: 'متوسط (Level 2)',
  ADVANCED: 'متقدم (Level 3)',
  EXPERT: 'تخصصي (Level 4)',
};

const PAGE_SIZE = 6;

export function VideoPartsSearchHub({ compact = false }: { compact?: boolean }) {
  const [query, setQuery] = useState('');
  const [courseId, setCourseId] = useState('');
  const [difficulty, setDifficulty] = useState('ALL');
  const [unitFilter, setUnitFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'latest' | 'views' | 'duration_asc' | 'duration_desc'>('latest');
  const [page, setPage] = useState(1);

  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [lessons, setLessons] = useState<SearchLessonItem[]>([]);
  const [totalParts, setTotalParts] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadVideos = useCallback(async (searchText: string, selectedCourse: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchText.trim()) params.set('q', searchText.trim());
      if (selectedCourse) params.set('courseId', selectedCourse);
      const res = await fetch(`/api/videos/search?${params.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      setLessons(data.lessons || []);
      setCourses(data.courses || []);
      setTotalParts(data.totalParts || 0);
      setPage(1);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadVideos(query, courseId);
    }, 180);
    return () => clearTimeout(timer);
  }, [query, courseId, loadVideos]);

  const unitOptions = useMemo(() => {
    const set = new Set<string>();
    lessons.forEach((l) => {
      if (l.unit?.titleAr) set.add(l.unit.titleAr);
    });
    return Array.from(set);
  }, [lessons]);

  const filteredAndSorted = useMemo(() => {
    const list = lessons.filter((l) => {
      if (difficulty !== 'ALL' && l.difficulty.toUpperCase() !== difficulty) return false;
      if (unitFilter !== 'ALL' && l.unit?.titleAr !== unitFilter) return false;
      return true;
    });
    if (sortBy === 'views') return [...list].sort((a, b) => b.viewCount - a.viewCount);
    if (sortBy === 'duration_asc') return [...list].sort((a, b) => a.durationSec - b.durationSec);
    if (sortBy === 'duration_desc') return [...list].sort((a, b) => b.durationSec - a.durationSec);
    return list;
  }, [lessons, difficulty, unitFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const displayed = compact
    ? filteredAndSorted.slice(0, 6)
    : filteredAndSorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      {/* Unified Search + Level + Unit + Sort Filter Bar */}
      <div className="glass-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="badge badge-gold">
              <Sparkles size={14} aria-hidden="true" />
              <span>محرك بحث الفيديوهات وأجزاء الشرح</span>
            </span>
            <span className="badge badge-emerald">مجاني 100%</span>
          </div>
          <span className="text-muted mono" style={{ fontSize: '0.82rem' }}>
            {filteredAndSorted.length} فيديو • {totalParts} جزء شرح مقسّم
          </span>
        </div>

        <search>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadVideos(query, courseId);
            }}
            style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 10 }}
          >
            <label htmlFor="video-parts-search" className="visually-hidden">
              ابحث في عناوين الفيديوهات وأجزاء الشرح
            </label>
            <input
              id="video-parts-search"
              type="search"
              className="input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن درس، جزء شرح، قانون، أو معادلة (شرودنغر، سرعة الضوء، لاغرانج، فورييه)..."
            />
            <SearchButton>بحث</SearchButton>
          </form>
        </search>

        {/* Level, Unit, and Sort Filters */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>
          <div>
            <label htmlFor="vid-level" className="visually-hidden">فلتر المستوى</label>
            <select
              id="vid-level"
              className="select"
              value={difficulty}
              onChange={(e) => {
                setDifficulty(e.target.value);
                setPage(1);
              }}
            >
              {Object.entries(DIFF_LABELS).map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="vid-unit" className="visually-hidden">فلتر الوحدات</label>
            <select
              id="vid-unit"
              className="select"
              value={unitFilter}
              onChange={(e) => {
                setUnitFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">جميع الوحدات التعليمية</option>
              {unitOptions.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="vid-sort" className="visually-hidden">ترتيب الدروس</label>
            <select
              id="vid-sort"
              className="select"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as 'latest' | 'views' | 'duration_asc' | 'duration_desc');
                setPage(1);
              }}
            >
              <option value="latest">الترتيب: الأحدث</option>
              <option value="views">الترتيب: الأكثر مشاهدة</option>
              <option value="duration_asc">المدة: الأقصر أولاً</option>
              <option value="duration_desc">المدة: الأطول أولاً</option>
            </select>
          </div>
        </div>

        {/* Course Chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <button
            type="button"
            className={`btn btn-sm ${courseId === '' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setCourseId('')}
          >
            كل الدورات
          </button>
          {courses.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`btn btn-sm ${courseId === c.id ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setCourseId(c.id)}
              style={{ whiteSpace: 'normal', textAlign: 'center' }}
            >
              {c.titleAr}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid (Uniform 16:9 Video Thumbnail Cards) */}
      {loading ? (
        <div className="glass-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
          جارٍ البحث في الفيديوهات وأجزاء الشرح...
        </div>
      ) : displayed.length === 0 ? (
        <div className="glass-card" style={{ padding: 40, textAlign: 'center', display: 'grid', gap: 12, justifyItems: 'center' }}>
          <Video size={36} className="text-gold" aria-hidden="true" />
          <h3 style={{ fontSize: '1.18rem', margin: 0 }}>لم يتم العثور على دروس مطابقة للفلاتر</h3>
          <p className="text-muted" style={{ margin: 0 }}>جرّب البحث بكلمة أخرى أو أعد ضبط الفلاتر.</p>
          <SecondaryButton
            size="sm"
            onClick={() => {
              setQuery('');
              setCourseId('');
              setDifficulty('ALL');
              setUnitFilter('ALL');
            }}
          >
            إعادة ضبط الفلاتر
          </SecondaryButton>
        </div>
      ) : (
        <div className="grid-2">
          {displayed.map((lesson) => {
            const matchedSet = new Set(lesson.matchedPartIds || []);
            return (
              <article key={lesson.id} className="glass-card glass-card-interactive sci-card">
                {/* Unified 16:9 Video Thumbnail */}
                <div className="card-media-16-9">
                  {lesson.course.thumbnailUrl ? (
                    <img src={lesson.course.thumbnailUrl} alt={lesson.titleAr} loading="lazy" />
                  ) : (
                    <div className="card-media-fallback">
                      <Play size={32} className="text-gold" aria-hidden="true" />
                    </div>
                  )}
                  <span className="card-media-badge mono">{formatDuration(lesson.durationSec)}</span>
                </div>

                <div className="sci-card-body">
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span className="badge badge-gold">{lesson.course.titleAr}</span>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="badge badge-purple">
                        <Layers size={13} aria-hidden="true" />
                        {lesson.parts.length} أجزاء
                      </span>
                      <span className="badge mono">{lesson.difficulty}</span>
                    </div>
                  </div>

                  <div>
                    <h3 className="sci-card-title" style={{ fontSize: '1.12rem', marginBlockEnd: 6 }}>
                      <Link href={`/lessons/${lesson.id}`}>{lesson.titleAr}</Link>
                    </h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <span>{lesson.unit.titleAr}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={14} aria-hidden="true" /> {formatDuration(lesson.durationSec)}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Eye size={14} aria-hidden="true" /> {lesson.viewCount}
                      </span>
                    </div>
                  </div>

                  {lesson.equationLatex && (
                    <div style={{ minInlineSize: 0 }}>
                      <MathFormula latex={lesson.equationLatex} />
                    </div>
                  )}

                  {/* Divided Explanation Parts List */}
                  <div style={{ display: 'grid', gap: 8, flex: 1 }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--gold)' }}>
                      أجزاء شرح الفيديو (انتقال مباشر للثانية):
                    </div>
                    {lesson.parts.map((part) => {
                      const isMatch = Boolean(query.trim()) && matchedSet.has(part.id);
                      return (
                        <Link
                          key={part.id}
                          href={`/lessons/${lesson.id}?t=${part.startSec}`}
                          className="glass-panel"
                          style={{
                            padding: '10px 12px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 10,
                            borderColor: isMatch ? 'var(--gold)' : 'var(--border-subtle)',
                            background: isMatch ? 'var(--gold-soft)' : undefined,
                          }}
                        >
                          <div style={{ minInlineSize: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{part.titleAr}</div>
                            {part.summary && (
                              <div className="text-muted" style={{ fontSize: '0.78rem' }}>{part.summary}</div>
                            )}
                          </div>
                          <span className="badge badge-gold mono" style={{ flexShrink: 0 }}>
                            {formatDuration(part.startSec)}
                          </span>
                        </Link>
                      );
                    })}
                  </div>

                  <Link href={`/lessons/${lesson.id}`} className="btn btn-primary btn-sm" style={{ marginBlockStart: 4 }}>
                    <Play size={16} aria-hidden="true" />
                    <span>فتح الدرس الكامل ومشاهدة الفيديو</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Real Pagination */}
      {!compact && totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12 }}>
          <SecondaryButton
            size="sm"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            icon={<ChevronRight size={16} aria-hidden="true" />}
          >
            السابق
          </SecondaryButton>
          <span className="mono text-gold" style={{ fontSize: '0.88rem', fontWeight: 700 }}>
            صفحة {safePage} من {totalPages}
          </span>
          <SecondaryButton
            size="sm"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            icon={<ChevronLeft size={16} aria-hidden="true" />}
          >
            التالي
          </SecondaryButton>
        </div>
      )}
    </div>
  );
}
