'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  Lock,
  Play,
  Users,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { formatDuration } from '@/lib/format';

interface CourseDetail {
  id: string;
  slug: string;
  titleAr: string;
  descriptionAr: string;
  thumbnailUrl: string;
  level: string;
  term: string;
  isPaid: boolean;
  price: number;
  subject: { nameAr: string };
  teacher: { title: string; user: { name: string } };
  units: Array<{
    id: string;
    titleAr: string;
    sortOrder: number;
    lessons: Array<{
      id: string;
      titleAr: string;
      durationSec: number;
      isFree: boolean;
      viewCount: number;
      difficulty: string;
    }>;
  }>;
  quizzes: Array<{
    id: string;
    titleAr: string;
    timeLimitMin: number;
    _count: { questions: number };
  }>;
  resources: Array<{
    id: string;
    titleAr: string;
    category: string;
    isFree: boolean;
  }>;
  _count: { enrollments: number; lessons: number };
}

export default function CourseDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { user, notify, t } = useApp();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [enrolled, setEnrolled] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  const loadCourse = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/courses/${params.slug}`);
      if (!res.ok) {
        setCourse(null);
        return;
      }
      const data = await res.json();
      setCourse(data.course);
      setEnrolled(Boolean(data.enrollment && data.enrollment.status !== 'SUSPENDED'));
      setProgressPct(data.enrollment?.progressPct || 0);
    } finally {
      setLoading(false);
    }
  }, [params.slug]);

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  const handleEnroll = async () => {
    if (!user) {
      notify('يرجى تسجيل الدخول أولاً للتسجيل في الدورة', 'info');
      router.push('/login');
      return;
    }
    if (!course) return;
    setEnrolling(true);
    try {
      const res = await fetch(`/api/courses/${course.id}/enroll`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'تعذر التسجيل في الدورة', 'error');
      } else {
        setEnrolled(true);
        notify('تم تسجيلك في الدورة بنجاح! يمكنك الآن مشاهدة جميع الدروس.', 'success');
      }
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            {t.common.loading}
          </div>
        </div>
      </section>
    );
  }

  if (!course) {
    return (
      <section className="section">
        <div className="container">
          <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
            <h1>الدورة غير موجودة</h1>
            <Link href="/courses" className="btn btn-primary" style={{ marginBlockStart: '1rem' }}>
              العودة إلى الدورات
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const isStaff = user && (user.role === 'ADMIN' || user.role === 'TEACHER');
  const firstLesson = course.units[0]?.lessons[0];

  return (
    <section className="section">
      <div className="container">
        {/* Course Banner */}
        <div
          className="glass-card"
          style={{
            padding: 'clamp(1.5rem, 3vw, 2.5rem)',
            marginBlockEnd: '2rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: '2rem',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span className="badge badge-blue">{course.subject.nameAr}</span>
              <span className="badge badge-purple">{course.term}</span>
              <span className="badge badge-green">دورة مجانية 100%</span>
            </div>

            <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', fontWeight: 800 }}>
              {course.titleAr}
            </h1>
            <p className="text-secondary" style={{ lineHeight: 1.8 }}>
              {course.descriptionAr}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.1rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              <span>بإشراف: <strong style={{ color: '#fff' }}>{course.teacher.user.name}</strong></span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Users size={15} /> {course._count.enrollments} طالب مسجل
              </span>
              <span>{course._count.lessons} درس تعليمي</span>
            </div>

            {enrolled && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBlockEnd: '0.35rem' }}>
                  <span>نسبة الإنجاز في الدورة</span>
                  <span className="mono text-electric">{progressPct}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ inlineSize: `${progressPct}%` }} />
                </div>
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBlockStart: '0.4rem' }}>
              {firstLesson && (
                <Link href={`/lessons/${firstLesson.id}`} className="btn btn-primary">
                  <Play size={16} /> ابدأ المشاهدة مجاناً الآن
                </Link>
              )}
              {enrolled || isStaff ? (
                <span className="badge badge-green" style={{ paddingBlock: '0.55rem', paddingInline: '1rem' }}>
                  <CheckCircle2 size={16} /> {isStaff ? 'صلاحية الأستاذ Likardo' : 'مسجل لمتابعة تقدمك'}
                </span>
              ) : (
                <button type="button" className="btn btn-secondary" onClick={handleEnroll} disabled={enrolling}>
                  {enrolling ? 'جارٍ التسجيل...' : 'سجّل مجاناً لحفظ تقدمك والشهادة'}
                </button>
              )}
            </div>
          </div>

          <div className="media-thumb" style={{ borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            <img src={course.thumbnailUrl} alt={course.titleAr} />
          </div>
        </div>

        {/* Units & Lessons Syllabus — Responsive Mobile-First Layout */}
        <div className="course-detail-layout">
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            <h2 style={{ fontSize: '1.45rem' }}>منهج الدورة والوحدات التعليمية</h2>
            {course.units.map((unit) => (
              <div key={unit.id} className="glass-card" style={{ padding: '1.25rem' }}>
                <h3 style={{ fontSize: '1.08rem', marginBlockEnd: '0.95rem', color: 'var(--electric)' }}>
                  {unit.titleAr}
                </h3>
                {unit.lessons.length === 0 ? (
                  <p className="text-muted" style={{ fontSize: '0.9rem' }}>لا توجد دروس منشورة في هذه الوحدة بعد.</p>
                ) : (
                  <div style={{ display: 'grid', gap: '0.65rem' }}>
                    {unit.lessons.map((lesson, idx) => (
                      <div
                        key={lesson.id}
                        className="glass-panel"
                        style={{
                          padding: '0.85rem 1rem',
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minInlineSize: 0 }}>
                          <span
                            className="mono"
                            style={{
                              inlineSize: 30,
                              blockSize: 30,
                              borderRadius: 8,
                              background: 'rgba(56, 189, 248, 0.14)',
                              display: 'grid',
                              placeItems: 'center',
                              fontSize: '0.85rem',
                              color: 'var(--electric)',
                              flexShrink: 0,
                            }}
                          >
                            {idx + 1}
                          </span>
                          <div style={{ minInlineSize: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{lesson.titleAr}</div>
                            <div style={{ display: 'flex', gap: '0.85rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                <Clock size={13} /> {formatDuration(lesson.durationSec)}
                              </span>
                              <span style={{ color: '#6ee7b7' }}>مجاني</span>
                            </div>
                          </div>
                        </div>

                        <Link href={`/lessons/${lesson.id}`} className="btn btn-sm btn-secondary">
                          <Play size={14} />
                          <span>مشاهدة</span>
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Sidebar: Quizzes & PDF Resources */}
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            <div className="glass-card" style={{ padding: '1.35rem' }}>
              <h2 style={{ fontSize: '1.2rem', marginBlockEnd: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ClipboardCheck size={18} className="text-electric" />
                <span>اختبارات الدورة</span>
              </h2>
              {course.quizzes.length === 0 ? (
                <p className="text-muted" style={{ fontSize: '0.9rem' }}>لا توجد اختبارات مرفقة حالياً.</p>
              ) : (
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {course.quizzes.map((quiz) => (
                    <div key={quiz.id} className="glass-panel" style={{ padding: '0.9rem' }}>
                      <div style={{ fontWeight: 700, marginBlockEnd: '0.35rem' }}>{quiz.titleAr}</div>
                      <div className="text-muted" style={{ fontSize: '0.82rem', marginBlockEnd: '0.65rem' }}>
                        {quiz._count.questions} سؤال • {quiz.timeLimitMin} دقيقة
                      </div>
                      <Link href={`/quizzes/${quiz.id}`} className="btn btn-primary btn-sm">
                        بدء الاختبار
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-card" style={{ padding: '1.35rem' }}>
              <h2 style={{ fontSize: '1.2rem', marginBlockEnd: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Download size={18} className="text-electric" />
                <span>الملفات والمراجع المرفقة</span>
              </h2>
              {course.resources.length === 0 ? (
                <p className="text-muted" style={{ fontSize: '0.9rem' }}>لا توجد ملفات مرفقة حالياً.</p>
              ) : (
                <div style={{ display: 'grid', gap: '0.65rem' }}>
                  {course.resources.map((res) => (
                    <div
                      key={res.id}
                      className="glass-panel"
                      style={{ padding: '0.8rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}
                    >
                      <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{res.titleAr}</span>
                      <a href={`/api/resources/${res.id}/download`} className="btn btn-ghost btn-sm">
                        <Download size={14} /> تنزيل
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
