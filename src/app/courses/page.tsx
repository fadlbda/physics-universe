'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Search } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { pickLocalized } from '@/lib/i18n';

interface CourseItem {
  id: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  titleTr: string;
  descriptionAr: string;
  descriptionEn: string;
  descriptionTr: string;
  thumbnailUrl: string;
  level: string;
  term: string;
  isPaid: boolean;
  price: number;
  isEnrolled: boolean;
  subject: { id: string; nameAr: string; nameEn: string; nameTr: string };
  _count: { lessons: number; enrollments: number; quizzes: number };
}

interface SubjectItem {
  id: string;
  nameAr: string;
  nameEn: string;
  nameTr: string;
}

export default function CoursesPage() {
  const { t, locale } = useApp();
  const ArrowIcon = locale === 'ar' ? ArrowLeft : ArrowRight;

  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [q, setQ] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [level, setLevel] = useState('');
  const [pricing, setPricing] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/subjects')
      .then((r) => r.json())
      .then((d) => setSubjects(d.subjects || []))
      .catch(() => {});
  }, []);

  const loadCourses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '9' });
      if (q.trim()) params.set('q', q.trim());
      if (subjectId) params.set('subjectId', subjectId);
      if (level) params.set('level', level);
      if (pricing) params.set('pricing', pricing);

      const res = await fetch(`/api/courses?${params.toString()}`);
      const data = await res.json();
      setCourses(data.courses || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } finally {
      setLoading(false);
    }
  }, [page, q, subjectId, level, pricing]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h1 className="section-title">{t.sections.coursesTitle}</h1>
            <p className="section-sub">{t.sections.coursesSub}</p>
          </div>
        </div>

        {/* Search & Filters */}
        <search>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              loadCourses();
            }}
            className="glass-card"
            style={{
              padding: '1.15rem',
              marginBlockEnd: '2rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '0.85rem',
              alignItems: 'end',
            }}
          >
            <div>
              <label htmlFor="course-search" style={{ display: 'block', fontSize: '0.84rem', marginBlockEnd: '0.35rem', color: 'var(--text-muted)' }}>
                البحث
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="course-search"
                  type="search"
                  className="input"
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setPage(1);
                  }}
                  placeholder={t.common.search}
                />
              </div>
            </div>

            <div>
              <label htmlFor="course-subject" style={{ display: 'block', fontSize: '0.84rem', marginBlockEnd: '0.35rem', color: 'var(--text-muted)' }}>
                التخصص العلمي
              </label>
              <select
                id="course-subject"
                className="select"
                value={subjectId}
                onChange={(e) => {
                  setSubjectId(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">{t.common.all}</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {pickLocalized(locale, s.nameAr, s.nameEn, s.nameTr)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="course-level" style={{ display: 'block', fontSize: '0.84rem', marginBlockEnd: '0.35rem', color: 'var(--text-muted)' }}>
                المستوى
              </label>
              <select
                id="course-level"
                className="select"
                value={level}
                onChange={(e) => {
                  setLevel(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">{t.common.all}</option>
                <option value="BEGINNER">{t.levels.BEGINNER}</option>
                <option value="INTERMEDIATE">{t.levels.INTERMEDIATE}</option>
                <option value="ADVANCED">{t.levels.ADVANCED}</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary">
              <Search size={16} aria-hidden="true" />
              <span>تصفية النتائج</span>
            </button>
          </form>
        </search>

        {loading ? (
          <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            {t.common.loading}
          </div>
        ) : courses.length === 0 ? (
          <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
            <BookOpen size={36} className="text-electric" style={{ marginInline: 'auto', marginBlockEnd: '0.75rem' }} />
            <h2 style={{ fontSize: '1.25rem', marginBlockEnd: '0.4rem' }}>لا توجد دورات مطابقة لبحثك</h2>
            <p className="text-muted">جرّب تغيير معايير التصفية أو البحث بكلمة مختلفة.</p>
          </div>
        ) : (
          <>
            <div className="grid-3">
              {courses.map((course) => (
                <article key={course.id} className="glass-card glass-card-interactive" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div className="media-thumb">
                    <img
                      src={course.thumbnailUrl}
                      alt={pickLocalized(locale, course.titleAr, course.titleEn, course.titleTr)}
                      loading="lazy"
                    />
                    <div style={{ position: 'absolute', insetBlockStart: '0.75rem', insetInlineStart: '0.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      <span className="badge badge-blue">
                        {pickLocalized(locale, course.subject.nameAr, course.subject.nameEn, course.subject.nameTr)}
                      </span>
                      {course.isEnrolled ? (
                        <span className="badge badge-green">
                          <CheckCircle2 size={13} aria-hidden="true" /> {t.badges.enrolled}
                        </span>
                      ) : (
                        <span className="badge badge-green">مجاني 100%</span>
                      )}
                    </div>
                  </div>

                  <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.65rem', flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <span>{course.term}</span>
                      <span>{t.levels[course.level as keyof typeof t.levels] || course.level}</span>
                    </div>
                    <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                      {pickLocalized(locale, course.titleAr, course.titleEn, course.titleTr)}
                    </h2>
                    <p className="text-secondary" style={{ fontSize: '0.9rem', flex: 1 }}>
                      {pickLocalized(locale, course.descriptionAr, course.descriptionEn, course.descriptionTr)}
                    </p>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingBlockStart: '0.8rem',
                        borderBlockStart: '1px solid var(--border-subtle)',
                      }}
                    >
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        {course._count.lessons} {t.common.lessonsCount} • {course._count.quizzes} اختبار
                      </span>
                      <Link href={`/courses/${course.slug}`} className="btn btn-primary btn-sm">
                        <span>فتح الدورة</span>
                        <ArrowIcon size={15} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBlockStart: '2rem' }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  السابق
                </button>
                <span className="btn btn-sm btn-secondary mono">
                  {page} / {totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  التالي
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
