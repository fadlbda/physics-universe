'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  Bell,
  BookMarked,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Heart,
  History,
  Play,
  Printer,
  Settings,
  User,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { StudentScienceHub } from '@/components/StudentScienceHub';
import { formatDuration } from '@/lib/format';

type StudentTab =
  | 'overview'
  | 'my_library'
  | 'study_plan'
  | 'courses'
  | 'favorites'
  | 'history'
  | 'quizzes'
  | 'certificates'
  | 'notifications'
  | 'settings';

interface DashboardData {
  profile: {
    id: string;
    name: string;
    email: string;
    role: string;
    bio: string | null;
    gradeLevel: string;
    country: string | null;
    phone: string | null;
    totalWatchSec: number;
    completedLessons: number;
  };
  continueLearning: {
    positionSec: number;
    durationSec: number;
    completed: boolean;
    lesson: {
      id: string;
      titleAr: string;
      course: { slug: string; titleAr: string; thumbnailUrl: string };
      unit: { titleAr: string };
    };
  } | null;
  enrollments: Array<{
    id: string;
    status: string;
    progressPct: number;
    course: {
      id: string;
      slug: string;
      titleAr: string;
      thumbnailUrl: string;
      subject: { nameAr: string };
      lessons: Array<{ id: string; titleAr: string; durationSec: number }>;
    };
  }>;
  watchHistory: Array<{
    id: string;
    positionSec: number;
    durationSec: number;
    completed: boolean;
    lastWatchedAt: string;
    lesson: { id: string; titleAr: string; course: { titleAr: string } };
  }>;
  favorites: Array<{
    id: string;
    lesson: { id: string; titleAr: string; durationSec: number; course: { titleAr: string } };
  }>;
  quizAttempts: Array<{
    id: string;
    score: number;
    maxScore: number;
    percentage: number;
    passed: boolean;
    completedAt: string;
    quiz: { id: string; titleAr: string; course: { titleAr: string } };
  }>;
  availableQuizzes: Array<{
    id: string;
    titleAr: string;
    timeLimitMin: number;
    course: { titleAr: string };
    _count: { questions: number };
  }>;
  certificatesEnabled: boolean;
  certificates: Array<{
    id: string;
    courseTitle: string;
    studentName: string;
    progressPct: number;
    issuedAt: string;
  }>;
  notifications: Array<{
    id: string;
    title: string;
    body: string;
    type: string;
    isRead: boolean;
    createdAt: string;
  }>;
}

export default function StudentDashboardPage() {
  const { user, notify, refreshUser, locale, setLocale, prefs, updatePrefs } = useApp();
  const [tab, setTab] = useState<StudentTab>('overview');
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  // Settings form state
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [gradeLevel, setGradeLevel] = useState('');
  const [country, setCountry] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/student/dashboard', { cache: 'no-store' });
      if (!res.ok) {
        setData(null);
        return;
      }
      const d = (await res.json()) as DashboardData;
      setData(d);
      setName(d.profile.name || '');
      setBio(d.profile.bio || '');
      setGradeLevel(d.profile.gradeLevel || '');
      setCountry(d.profile.country || '');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) loadDashboard();
    else setLoading(false);
  }, [user, loadDashboard]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, bio, gradeLevel, country }),
      });
      if (res.ok) {
        notify('تم حفظ إعدادات الحساب بنجاح', 'success');
        await refreshUser();
        await loadDashboard();
      } else {
        const err = await res.json();
        notify(err.error || 'تعذر حفظ الإعدادات', 'error');
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const markNotificationsRead = async () => {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    notify('تم تعليم جميع الإشعارات كمقروءة', 'info');
    loadDashboard();
  };

  if (!user && !loading) {
    return (
      <section className="section">
        <div className="container" style={{ maxInlineSize: 560 }}>
          <div className="glass-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
            <User size={42} className="text-electric" style={{ marginInline: 'auto', marginBlockEnd: '0.75rem' }} />
            <h1 style={{ fontSize: '1.6rem', marginBlockEnd: '0.6rem' }}>لوحة الطالب</h1>
            <p className="text-secondary" style={{ marginBlockEnd: '1.5rem' }}>
              سجّل الدخول أو أنشئ حساباً للوصول إلى دوراتك، استكمال المشاهدة، المفضلة، الاختبارات، والشهادات.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
              <Link href="/login" className="btn btn-primary">تسجيل الدخول</Link>
              <Link href="/register" className="btn btn-secondary">إنشاء حساب جديد</Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (loading || !data) {
    return (
      <section className="section">
        <div className="container">
          <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            جارٍ تحميل لوحة الطالب...
          </div>
        </div>
      </section>
    );
  }

  const tabs: Array<{ key: StudentTab; label: string; icon: React.ComponentType<{ size?: number }> }> = [
    { key: 'overview', label: 'نظرة عامة', icon: User },
    { key: 'my_library', label: 'مكتبتي العلمية', icon: BookMarked },
    { key: 'study_plan', label: 'خطة الدراسة الأسبوعية', icon: CalendarDays },
    { key: 'courses', label: `دوراتي (${data.enrollments.length})`, icon: BookOpen },
    { key: 'favorites', label: `المفضلة (${data.favorites.length})`, icon: Heart },
    { key: 'history', label: 'سجل المشاهدة', icon: History },
    { key: 'quizzes', label: 'الاختبارات والنتائج', icon: ClipboardCheck },
    { key: 'certificates', label: `الشهادات (${data.certificates.length})`, icon: Award },
    { key: 'notifications', label: `الإشعارات (${data.notifications.length})`, icon: Bell },
    { key: 'settings', label: 'إعدادات الحساب', icon: Settings },
  ];

  return (
    <section className="section-tight">
      <div className="container">
        <div style={{ marginBlockEnd: '1.5rem' }}>
          <h1 style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.2rem)', fontWeight: 800 }}>
            مرحباً، {data.profile.name}
          </h1>
          <p className="text-muted">
            {data.profile.gradeLevel} • {data.profile.email}
          </p>
        </div>

        <div className="dashboard-shell">
          <aside className="glass-card" style={{ padding: '1rem' }} aria-label="أقسام لوحة الطالب">
            <nav className="sidebar-nav">
              {tabs.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    className="sidebar-btn"
                    aria-current={tab === item.key ? 'true' : undefined}
                    onClick={() => setTab(item.key)}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          <div style={{ display: 'grid', gap: '1.25rem' }}>
            {tab === 'my_library' && <StudentScienceHub mode="library" />}
            {tab === 'study_plan' && <StudentScienceHub mode="plan" />}
            {tab === 'overview' && (
              <>
                <StudentScienceHub mode="analytics_banner" />
                {/* Continue Learning Card */}
                {data.continueLearning && (
                  <div
                    className="glass-card"
                    style={{
                      padding: '1.5rem',
                      borderColor: 'var(--border-glow)',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                      gap: '1.25rem',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <span className="badge badge-blue" style={{ marginBlockEnd: '0.6rem' }}>
                        متابعة التعلم • Continue Learning
                      </span>
                      <h2 style={{ fontSize: '1.3rem', marginBlockEnd: '0.4rem' }}>
                        {data.continueLearning.lesson.titleAr}
                      </h2>
                      <p className="text-muted" style={{ fontSize: '0.9rem', marginBlockEnd: '0.9rem' }}>
                        {data.continueLearning.lesson.course.titleAr} — {data.continueLearning.lesson.unit.titleAr}
                      </p>
                      <div style={{ marginBlockEnd: '0.9rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBlockEnd: '0.3rem' }}>
                          <span>توقفت عند الدقيقة</span>
                          <span className="mono text-electric">
                            {formatDuration(data.continueLearning.positionSec)} / {formatDuration(data.continueLearning.durationSec)}
                          </span>
                        </div>
                        <div className="progress-track">
                          <div
                            className="progress-fill"
                            style={{
                              inlineSize: `${Math.min(
                                100,
                                Math.round(
                                  (data.continueLearning.positionSec / Math.max(1, data.continueLearning.durationSec)) * 100
                                )
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                      <Link href={`/lessons/${data.continueLearning.lesson.id}`} className="btn btn-primary">
                        <Play size={16} /> استكمل المشاهدة من حيث توقفت
                      </Link>
                    </div>
                  </div>
                )}

                {/* KPI Stats */}
                <div className="grid-4">
                  <div className="glass-card" style={{ padding: '1.2rem' }}>
                    <div className="text-muted" style={{ fontSize: '0.84rem' }}>الدورات المسجل بها</div>
                    <div className="mono text-electric" style={{ fontSize: '1.8rem', fontWeight: 800 }}>
                      {data.enrollments.length}
                    </div>
                  </div>
                  <div className="glass-card" style={{ padding: '1.2rem' }}>
                    <div className="text-muted" style={{ fontSize: '0.84rem' }}>الدروس المكتملة</div>
                    <div className="mono" style={{ fontSize: '1.8rem', fontWeight: 800, color: '#6ee7b7' }}>
                      {data.profile.completedLessons}
                    </div>
                  </div>
                  <div className="glass-card" style={{ padding: '1.2rem' }}>
                    <div className="text-muted" style={{ fontSize: '0.84rem' }}>الاختبارات المنجزة</div>
                    <div className="mono" style={{ fontSize: '1.8rem', fontWeight: 800, color: '#d8b4fe' }}>
                      {data.quizAttempts.length}
                    </div>
                  </div>
                  <div className="glass-card" style={{ padding: '1.2rem' }}>
                    <div className="text-muted" style={{ fontSize: '0.84rem' }}>وقت التعلم</div>
                    <div className="mono" style={{ fontSize: '1.8rem', fontWeight: 800 }}>
                      {Math.max(1, Math.round(data.profile.totalWatchSec / 60))} د
                    </div>
                  </div>
                </div>

                {/* Quick Enrolled Courses */}
                <div className="glass-card" style={{ padding: '1.35rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '1rem' }}>
                    <h2 style={{ fontSize: '1.2rem' }}>تقدمي في الدورات</h2>
                    <Link href="/courses" className="btn btn-ghost btn-sm">استكشف المزيد</Link>
                  </div>
                  {data.enrollments.length === 0 ? (
                    <p className="text-muted">لم تسجل في أي دورة بعد. ابدأ بتصفح الدورات المتاحة.</p>
                  ) : (
                    <div style={{ display: 'grid', gap: '0.85rem' }}>
                      {data.enrollments.map((enr) => (
                        <div key={enr.id} className="glass-panel" style={{ padding: '1rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBlockEnd: '0.5rem' }}>
                            <strong>{enr.course.titleAr}</strong>
                            <span className="mono text-electric">{enr.progressPct}%</span>
                          </div>
                          <div className="progress-track" style={{ marginBlockEnd: '0.7rem' }}>
                            <div className="progress-fill" style={{ inlineSize: `${enr.progressPct}%` }} />
                          </div>
                          <Link href={`/courses/${enr.course.slug}`} className="btn btn-secondary btn-sm">
                            متابعة الدورة
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {tab === 'courses' && (
              <div className="grid-2">
                {data.enrollments.length === 0 ? (
                  <div className="glass-card" style={{ padding: '2rem' }}>
                    <p className="text-muted">لا توجد دورات مسجل بها حالياً.</p>
                    <Link href="/courses" className="btn btn-primary" style={{ marginBlockStart: '1rem' }}>
                      تصفح الدورات
                    </Link>
                  </div>
                ) : (
                  data.enrollments.map((enr) => (
                    <article key={enr.id} className="glass-card" style={{ padding: '1.35rem', display: 'grid', gap: '0.75rem' }}>
                      <span className="badge badge-blue" style={{ justifySelf: 'start' }}>{enr.course.subject.nameAr}</span>
                      <h2 style={{ fontSize: '1.15rem' }}>{enr.course.titleAr}</h2>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBlockEnd: '0.3rem' }}>
                          <span>نسبة الإنجاز</span>
                          <span className="mono text-electric">{enr.progressPct}%</span>
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{ inlineSize: `${enr.progressPct}%` }} />
                        </div>
                      </div>
                      <div style={{ display: 'grid', gap: '0.4rem' }}>
                        {enr.course.lessons.slice(0, 3).map((l) => (
                          <Link
                            key={l.id}
                            href={`/lessons/${l.id}`}
                            className="glass-panel"
                            style={{ padding: '0.55rem 0.75rem', fontSize: '0.86rem', display: 'flex', justifyContent: 'space-between' }}
                          >
                            <span>{l.titleAr}</span>
                            <Play size={14} className="text-electric" />
                          </Link>
                        ))}
                      </div>
                      <Link href={`/courses/${enr.course.slug}`} className="btn btn-primary btn-sm">
                        فتح جميع الدروس
                      </Link>
                    </article>
                  ))
                )}
              </div>
            )}

            {tab === 'favorites' && (
              <div className="glass-card" style={{ padding: '1.4rem' }}>
                <h2 style={{ fontSize: '1.25rem', marginBlockEnd: '1rem' }}>الدروس المفضلة</h2>
                {data.favorites.length === 0 ? (
                  <p className="text-muted">لم تقم بحفظ أي درس في المفضلة بعد.</p>
                ) : (
                  <div style={{ display: 'grid', gap: '0.75rem' }}>
                    {data.favorites.map((fav) => (
                      <div key={fav.id} className="glass-panel" style={{ padding: '0.9rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                        <div>
                          <div style={{ fontWeight: 700 }}>{fav.lesson.titleAr}</div>
                          <div className="text-muted" style={{ fontSize: '0.84rem' }}>{fav.lesson.course.titleAr}</div>
                        </div>
                        <Link href={`/lessons/${fav.lesson.id}`} className="btn btn-secondary btn-sm">
                          <Play size={14} /> مشاهدة
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'history' && (
              <div className="glass-card" style={{ padding: '1.4rem' }}>
                <h2 style={{ fontSize: '1.25rem', marginBlockEnd: '1rem' }}>سجل المشاهدة</h2>
                {data.watchHistory.length === 0 ? (
                  <p className="text-muted">سجل المشاهدة فارغ حالياً.</p>
                ) : (
                  <div style={{ display: 'grid', gap: '0.75rem' }}>
                    {data.watchHistory.map((h) => (
                      <div key={h.id} className="glass-panel" style={{ padding: '0.9rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                        <div>
                          <div style={{ fontWeight: 700 }}>{h.lesson.titleAr}</div>
                          <div className="text-muted" style={{ fontSize: '0.82rem', display: 'flex', gap: '0.8rem' }}>
                            <span>{h.lesson.course.titleAr}</span>
                            <span className="mono"><Clock size={12} /> {formatDuration(h.positionSec)} / {formatDuration(h.durationSec)}</span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          {h.completed && <span className="badge badge-green"><CheckCircle2 size={13} /> مكتمل</span>}
                          <Link href={`/lessons/${h.lesson.id}`} className="btn btn-secondary btn-sm">متابعة</Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'quizzes' && (
              <div style={{ display: 'grid', gap: '1.25rem' }}>
                <div className="glass-card" style={{ padding: '1.4rem' }}>
                  <h2 style={{ fontSize: '1.2rem', marginBlockEnd: '1rem' }}>نتائج اختباراتي السابقة</h2>
                  {data.quizAttempts.length === 0 ? (
                    <p className="text-muted">لم تقم بأي محاولة اختبار بعد.</p>
                  ) : (
                    <div className="table-wrap">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th scope="col">الاختبار</th>
                            <th scope="col">الدورة</th>
                            <th scope="col">النتيجة</th>
                            <th scope="col">الحالة</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.quizAttempts.map((a) => (
                            <tr key={a.id}>
                              <td><strong>{a.quiz.titleAr}</strong></td>
                              <td className="text-muted">{a.quiz.course.titleAr}</td>
                              <td className="mono">{a.percentage}% ({a.score}/{a.maxScore})</td>
                              <td>
                                <span className={`badge ${a.passed ? 'badge-green' : 'badge-amber'}`}>
                                  {a.passed ? 'ناجح' : 'يحتاج مراجعة'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="glass-card" style={{ padding: '1.4rem' }}>
                  <h2 style={{ fontSize: '1.2rem', marginBlockEnd: '1rem' }}>الاختبارات المتاحة</h2>
                  <div className="grid-2">
                    {data.availableQuizzes.map((q) => (
                      <div key={q.id} className="glass-panel" style={{ padding: '1rem', display: 'grid', gap: '0.5rem' }}>
                        <strong>{q.titleAr}</strong>
                        <span className="text-muted" style={{ fontSize: '0.84rem' }}>
                          {q.course.titleAr} • {q._count.questions} سؤال • {q.timeLimitMin} دقيقة
                        </span>
                        <Link href={`/quizzes/${q.id}`} className="btn btn-primary btn-sm" style={{ justifySelf: 'start' }}>
                          ابدأ الاختبار
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'certificates' && (
              <div className="glass-card" style={{ padding: '1.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', marginBlockEnd: '1rem' }}>الشهادات الأكاديمية</h2>
                {!data.certificatesEnabled ? (
                  <p className="text-muted">نظام الشهادات غير مفعل حالياً من إدارة الأكاديمية.</p>
                ) : data.certificates.length === 0 ? (
                  <p className="text-muted">أكمل 80% على الأقل من أي دورة مسجل بها لإصدار شهادتك الأكاديمية تلقائياً.</p>
                ) : (
                  <div style={{ display: 'grid', gap: '1.25rem' }}>
                    {data.certificates.map((cert) => (
                      <div key={cert.id} className="certificate-card">
                        <Award size={44} className="text-electric" style={{ marginInline: 'auto', marginBlockEnd: '0.75rem' }} />
                        <div className="mono text-electric" style={{ fontSize: '0.82rem', letterSpacing: '0.12em' }}>
                          PHYSICS ACADEMY CERTIFICATE OF COMPLETION
                        </div>
                        <h3 style={{ fontSize: '1.75rem', marginBlock: '0.6rem' }}>شهادة إتمام أكاديمية</h3>
                        <p className="text-secondary">تُمنح هذه الشهادة للطالب/ة</p>
                        <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ffffff', marginBlock: '0.45rem' }}>
                          {cert.studentName}
                        </div>
                        <p className="text-secondary">
                          لإتمام متطلبات دورة <strong style={{ color: '#7dd3fc' }}>{cert.courseTitle}</strong> بنسبة إنجاز {cert.progressPct}%
                        </p>
                        <div className="mono text-muted" style={{ fontSize: '0.8rem', marginBlock: '0.85rem' }}>
                          رقم التحقق: {cert.id}
                        </div>
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print()}>
                          <Printer size={15} /> طباعة / حفظ PDF
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'notifications' && (
              <div className="glass-card" style={{ padding: '1.4rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '1rem' }}>
                  <h2 style={{ fontSize: '1.25rem' }}>الإشعارات وإعلانات الأستاذ</h2>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={markNotificationsRead}>
                    تعليم الكل كمقروء
                  </button>
                </div>
                {data.notifications.length === 0 ? (
                  <p className="text-muted">لا توجد إشعارات حالياً.</p>
                ) : (
                  <div style={{ display: 'grid', gap: '0.75rem' }}>
                    {data.notifications.map((n) => (
                      <div key={n.id} className="glass-panel" style={{ padding: '1rem', borderInlineStart: '3px solid var(--electric)' }}>
                        <div style={{ fontWeight: 700, marginBlockEnd: '0.3rem' }}>{n.title}</div>
                        <p className="text-secondary" style={{ fontSize: '0.92rem' }}>{n.body}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'settings' && (
              <div style={{ display: 'grid', gap: 20 }}>
                {/* Student Experience Preferences */}
                <div className="glass-card" style={{ padding: 24, display: 'grid', gap: 18 }}>
                  <h2 style={{ fontSize: '1.2rem' }}>إعدادات تجربة الطالب والمظهر والوصول</h2>

                  <div className="grid-2" style={{ gap: 16 }}>
                    <div className="field" style={{ marginBlockEnd: 0 }}>
                      <label htmlFor="pref-locale">لغة الواجهة</label>
                      <select
                        id="pref-locale"
                        className="select"
                        value={locale}
                        onChange={(e) => {
                          setLocale(e.target.value as 'ar' | 'en' | 'tr');
                          notify('تم تحديث لغة المنصة', 'success');
                        }}
                      >
                        <option value="ar">العربية (RTL)</option>
                        <option value="en">English (LTR)</option>
                        <option value="tr">Türkçe (LTR)</option>
                      </select>
                    </div>

                    <div className="field" style={{ marginBlockEnd: 0 }}>
                      <label htmlFor="pref-theme">المظهر (الوضع الداكن / الفاتح)</label>
                      <select
                        id="pref-theme"
                        className="select"
                        value={prefs.colorScheme}
                        onChange={(e) => {
                          updatePrefs({ colorScheme: e.target.value as 'dark' | 'light' | 'system' });
                          notify('تم تحديث سمة العرض', 'success');
                        }}
                      >
                        <option value="dark">الوضع الداكن العلمي (#090B0E)</option>
                        <option value="light">الوضع الفاتح الهادئ</option>
                        <option value="system">تلقائي حسب نظام الجهاز</option>
                      </select>
                    </div>

                    <div className="field" style={{ marginBlockEnd: 0 }}>
                      <label htmlFor="pref-font">حجم الخط</label>
                      <select
                        id="pref-font"
                        className="select"
                        value={prefs.fontSize}
                        onChange={(e) => {
                          updatePrefs({ fontSize: e.target.value as 'normal' | 'large' | 'xl' });
                          notify('تم تحديث حجم الخط', 'success');
                        }}
                      >
                        <option value="normal">عادي (قياسي)</option>
                        <option value="large">كبير (+8%)</option>
                        <option value="xl">كبير جداً (+16%)</option>
                      </select>
                    </div>

                    <div className="field" style={{ marginBlockEnd: 0 }}>
                      <label htmlFor="pref-speed">سرعة الفيديو الافتراضية</label>
                      <select
                        id="pref-speed"
                        className="select"
                        value={String(prefs.defaultPlaybackRate)}
                        onChange={(e) => {
                          updatePrefs({ defaultPlaybackRate: Number(e.target.value) });
                          notify('تم حفظ سرعة التشغيل الافتراضية', 'success');
                        }}
                      >
                        <option value="0.75">0.75× (بطيء للتدقيق)</option>
                        <option value="1">1× (عادي)</option>
                        <option value="1.25">1.25×</option>
                        <option value="1.5">1.5×</option>
                        <option value="2">2× (مراجعة سريعة)</option>
                      </select>
                    </div>

                    <div className="field" style={{ marginBlockEnd: 0 }}>
                      <label htmlFor="pref-quality">جودة الفيديو الافتراضية</label>
                      <select
                        id="pref-quality"
                        className="select"
                        value={prefs.defaultVideoQuality}
                        onChange={(e) => {
                          updatePrefs({ defaultVideoQuality: e.target.value as '360p' | '480p' | '720p' | '1080p' });
                          notify('تم حفظ جودة الفيديو الافتراضية', 'success');
                        }}
                      >
                        <option value="1080p">1080p Full HD (أعلى دقة)</option>
                        <option value="720p">720p HD (متوازن)</option>
                        <option value="480p">480p SD (توفير بيانات)</option>
                        <option value="360p">360p (إنترنت ضعيف)</option>
                      </select>
                    </div>
                  </div>

                  {/* Accessibility & Notifications Switches */}
                  <div className="grid-3" style={{ gap: 12 }}>
                    <label className="glass-panel" style={{ padding: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, cursor: 'pointer' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>تفعيل الإشعارات</span>
                      <input
                        type="checkbox"
                        checked={prefs.notificationsEnabled}
                        onChange={(e) => updatePrefs({ notificationsEnabled: e.target.checked })}
                        style={{ inlineSize: 18, blockSize: 18, accentColor: '#C8A96B' }}
                      />
                    </label>
                    <label className="glass-panel" style={{ padding: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, cursor: 'pointer' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>تقليل الحركة (Accessibility)</span>
                      <input
                        type="checkbox"
                        checked={prefs.reducedMotion}
                        onChange={(e) => updatePrefs({ reducedMotion: e.target.checked })}
                        style={{ inlineSize: 18, blockSize: 18, accentColor: '#C8A96B' }}
                      />
                    </label>
                    <label className="glass-panel" style={{ padding: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, cursor: 'pointer' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>تباين حدود عالٍ</span>
                      <input
                        type="checkbox"
                        checked={prefs.highContrast}
                        onChange={(e) => updatePrefs({ highContrast: e.target.checked })}
                        style={{ inlineSize: 18, blockSize: 18, accentColor: '#C8A96B' }}
                      />
                    </label>
                  </div>
                </div>

                {/* Account Profile Form */}
                <form onSubmit={handleSaveProfile} className="glass-card" style={{ padding: 24 }}>
                  <h2 style={{ fontSize: '1.2rem', marginBlockEnd: 16 }}>بيانات الحساب والملف الشخصي</h2>
                  <div className="grid-2" style={{ gap: 16 }}>
                    <div className="field">
                      <label htmlFor="st-name">الاسم الكامل</label>
                      <input id="st-name" className="input" required value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="st-grade">المرحلة الدراسية</label>
                      <input id="st-grade" className="input" value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)} />
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="st-country">الدولة</label>
                    <input id="st-country" className="input" value={country} onChange={(e) => setCountry(e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="st-bio">نبذة شخصية</label>
                    <textarea id="st-bio" className="textarea" value={bio} onChange={(e) => setBio(e.target.value)} />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={savingSettings}>
                    {savingSettings ? 'جارٍ الحفظ...' : 'حفظ بيانات الحساب'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
