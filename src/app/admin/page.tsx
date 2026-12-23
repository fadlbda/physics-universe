'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  Bell,
  BookOpen,
  ClipboardCheck,
  FileText,
  FolderTree,
  HelpCircle,
  LayoutDashboard,
  Plus,
  Send,
  Settings,
  ShieldAlert,
  Trash2,
  Upload,
  Users,
  Video,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { AdminCourseRef, AdminLessonRow, AdminVideoManager } from '@/components/AdminVideoManager';
import { AdminSmartImporter } from '@/components/AdminSmartImporter';
import { AdminBooksAndQuestionsManager } from '@/components/AdminBooksAndQuestionsManager';
import { DangerButton } from '@/components/ui/Buttons';

type AdminTab =
  | 'overview'
  | 'videos'
  | 'courses'
  | 'books'
  | 'question_bank'
  | 'students'
  | 'categories'
  | 'resources'
  | 'quizzes'
  | 'analytics'
  | 'messages'
  | 'settings';

interface AdminOverviewData {
  stats: {
    totalStudents: number;
    totalCourses: number;
    totalLessons: number;
    totalQuizzes: number;
    totalResources: number;
    totalViews: number;
    avgQuizScore: number;
  };
  topLessons: Array<{ id: string; titleAr: string; viewCount: number; course: { titleAr: string } }>;
  students: Array<{
    id: string;
    gradeLevel: string;
    totalWatchSec: number;
    completedLessons: number;
    user: { id: string; name: string; email: string; isActive: boolean };
    enrollments: Array<{ id: string; progressPct: number; course: { id: string; titleAr: string } }>;
  }>;
  courses: Array<
    AdminCourseRef & {
      slug: string;
      descriptionAr: string;
      level: string;
      term: string;
      isPaid: boolean;
      price: number;
      isPublished: boolean;
      subject: { id: string; nameAr: string };
      _count: { lessons: number; enrollments: number; quizzes: number };
    }
  >;
  subjects: Array<{ id: string; nameAr: string; nameEn: string; _count: { courses: number } }>;
  lessons: AdminLessonRow[];
  quizzes: Array<{ id: string; titleAr: string; timeLimitMin: number; course: { titleAr: string }; _count: { questions: number; attempts: number } }>;
  recentAttempts: Array<{ id: string; percentage: number; passed: boolean; completedAt: string; user: { name: string }; quiz: { titleAr: string } }>;
  resources: Array<{ id: string; titleAr: string; category: string; fileName: string; downloadCount: number; isFree: boolean }>;
  notifications: Array<{ id: string; title: string; body: string; userId: string | null; createdAt: string }>;
  contactMessages: Array<{ id: string; name: string; email: string; subject: string; message: string; createdAt: string }>;
  auditLogs: Array<{ id: string; action: string; entityType: string; createdAt: string; actor: { name: string; role: string } | null }>;
  settings: Record<string, string>;
  teacher: { title: string; bio: string; specialization: string; user: { name: string } } | null;
}

export default function AdminDashboardPage() {
  const { user, notify } = useApp();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);

  // Course creation state
  const [courseTitleAr, setCourseTitleAr] = useState('');
  const [courseDescAr, setCourseDescAr] = useState('');
  const [courseSubjectId, setCourseSubjectId] = useState('');
  const [courseLevel, setCourseLevel] = useState<'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'>('INTERMEDIATE');
  const [courseTerm, setCourseTerm] = useState('الفصل الدراسي الأول');
  const [courseIsPaid, setCourseIsPaid] = useState(false);
  const [coursePrice, setCoursePrice] = useState(0);
  const [newUnitTitle, setNewUnitTitle] = useState('');
  const [unitTargetCourseId, setUnitTargetCourseId] = useState('');

  // Category creation state
  const [catAr, setCatAr] = useState('');
  const [catEn, setCatEn] = useState('');
  const [catTr, setCatTr] = useState('');

  // Resource creation state
  const [resTitle, setResTitle] = useState('');
  const [resDesc, setResDesc] = useState('');
  const [resCategory, setResCategory] = useState('PDF');
  const [resCourseId, setResCourseId] = useState('');
  const [resFile, setResFile] = useState<{ fileUrl: string; fileName: string; sizeBytes: number } | null>(null);

  // Quiz creation state
  const [quizTitle, setQuizTitle] = useState('');
  const [quizCourseId, setQuizCourseId] = useState('');
  const [quizTime, setQuizTime] = useState(15);
  const [qPrompt, setQPrompt] = useState('');
  const [qType, setQType] = useState<'MCQ' | 'TRUE_FALSE' | 'NUMERIC'>('MCQ');
  const [qLatex, setQLatex] = useState('');
  const [qOptions, setQOptions] = useState('الخيار أ, الخيار ب, الخيار ج, الخيار د');
  const [qAnswer, setQAnswer] = useState('');
  const [qExplain, setQExplain] = useState('');

  // Broadcast announcement state
  const [notifTitle, setNotifTitle] = useState('');
  const [notifBody, setNotifBody] = useState('');
  const [notifTargetUserId, setNotifTargetUserId] = useState('');

  // Settings state
  const [heroTitleAr, setHeroTitleAr] = useState('');
  const [heroSubtitleAr, setHeroSubtitleAr] = useState('');
  const [teacherBio, setTeacherBio] = useState('');
  const [teacherTitle, setTeacherTitle] = useState('');
  const [certificatesEnabled, setCertificatesEnabled] = useState('true');

  const loadAdmin = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (res.status === 401 || res.status === 403) {
        setForbidden(true);
        return;
      }
      if (!res.ok) return;
      const d = (await res.json()) as AdminOverviewData;
      setData(d);
      setForbidden(false);
      if (!courseSubjectId && d.subjects[0]) setCourseSubjectId(d.subjects[0].id);
      if (!unitTargetCourseId && d.courses[0]) setUnitTargetCourseId(d.courses[0].id);
      if (!quizCourseId && d.courses[0]) setQuizCourseId(d.courses[0].id);
      setHeroTitleAr(d.settings.heroTitleAr || '');
      setHeroSubtitleAr(d.settings.heroSubtitleAr || '');
      setCertificatesEnabled(d.settings.certificatesEnabled || 'true');
      setTeacherBio(d.teacher?.bio || '');
      setTeacherTitle(d.teacher?.title || '');
    } finally {
      setLoading(false);
    }
  }, [courseSubjectId, unitTargetCourseId, quizCourseId]);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  if (forbidden || (!loading && (!user || (user.role !== 'ADMIN' && user.role !== 'TEACHER')))) {
    return (
      <section className="section">
        <div className="container" style={{ maxInlineSize: 560 }}>
          <div className="glass-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
            <ShieldAlert size={46} style={{ color: '#fca5a5', marginInline: 'auto', marginBlockEnd: '0.75rem' }} />
            <h1 style={{ fontSize: '1.6rem', marginBlockEnd: '0.6rem' }}>منطقة محمية للأستاذ والإدارة فقط</h1>
            <p className="text-secondary" style={{ marginBlockEnd: '1.5rem' }}>
              حسابك الحالي لا يملك صلاحية الوصول إلى لوحة تحكم الأستاذ. يرجى تسجيل الدخول بحساب الأستاذ.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
              <Link href="/login" className="btn btn-primary">تسجيل الدخول بحساب الأستاذ</Link>
              <Link href="/" className="btn btn-ghost">العودة للرئيسية</Link>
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
            جارٍ تحميل لوحة تحكم الأستاذ...
          </div>
        </div>
      </section>
    );
  }

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/courses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        titleAr: courseTitleAr,
        descriptionAr: courseDescAr,
        subjectId: courseSubjectId || data.subjects[0]?.id,
        level: courseLevel,
        term: courseTerm,
        isPaid: courseIsPaid,
        price: Number(coursePrice) || 0,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      notify('تم إنشاء الدورة التعليمية بنجاح', 'success');
      setCourseTitleAr('');
      setCourseDescAr('');
      loadAdmin();
    } else {
      notify(d.error || 'تعذر إنشاء الدورة', 'error');
    }
  };

  const handleAddUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unitTargetCourseId || !newUnitTitle.trim()) return;
    const res = await fetch(`/api/courses/${unitTargetCourseId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ addUnit: { titleAr: newUnitTitle.trim() } }),
    });
    if (res.ok) {
      notify('تمت إضافة الوحدة التعليمية للدورة بنجاح', 'success');
      setNewUnitTitle('');
      loadAdmin();
    }
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/subjects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nameAr: catAr, nameEn: catEn, nameTr: catTr }),
    });
    if (res.ok) {
      notify('تمت إضافة التصنيف العلمي بنجاح', 'success');
      setCatAr('');
      setCatEn('');
      setCatTr('');
      loadAdmin();
    }
  };

  const handleUploadResourcePdf = async (file: File | undefined) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('kind', 'pdf');
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const d = await res.json();
    if (res.ok) {
      setResFile({ fileUrl: d.relativePath, fileName: d.fileName, sizeBytes: d.sizeBytes });
      notify('تم رفع ملف PDF بنجاح', 'success');
    } else {
      notify(d.error || 'فشل رفع PDF', 'error');
    }
  };

  const handleCreateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resFile) {
      notify('يرجى رفع ملف PDF أولاً', 'error');
      return;
    }
    const res = await fetch('/api/resources', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        titleAr: resTitle,
        description: resDesc,
        category: resCategory,
        fileUrl: resFile.fileUrl,
        fileName: resFile.fileName,
        fileSizeBytes: resFile.sizeBytes,
        courseId: resCourseId || null,
        isFree: true,
      }),
    });
    if (res.ok) {
      notify('تمت إضافة الملف إلى المكتبة العلمية بنجاح', 'success');
      setResTitle('');
      setResDesc('');
      setResFile(null);
      loadAdmin();
    }
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    const opts = qType === 'MCQ' ? qOptions.split(',').map((s) => s.trim()).filter(Boolean) : ['صح', 'خطأ'];
    const res = await fetch('/api/quizzes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId: quizCourseId || data.courses[0]?.id,
        titleAr: quizTitle,
        timeLimitMin: Number(quizTime) || 15,
        questions: [
          {
            type: qType,
            prompt: qPrompt,
            equationLatex: qLatex,
            options: opts,
            correctAnswer: qAnswer,
            explanation: qExplain,
            points: 20,
          },
        ],
      }),
    });
    const d = await res.json();
    if (res.ok) {
      notify('تم إنشاء الاختبار ونشره للطلاب بنجاح', 'success');
      setQuizTitle('');
      setQPrompt('');
      setQLatex('');
      setQAnswer('');
      setQExplain('');
      loadAdmin();
    } else {
      notify(d.error || 'تعذر إنشاء الاختبار', 'error');
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: notifTargetUserId || null,
        title: notifTitle,
        body: notifBody,
        type: 'ANNOUNCEMENT',
      }),
    });
    if (res.ok) {
      notify('تم إرسال الإعلان للطلاب بنجاح', 'success');
      setNotifTitle('');
      setNotifBody('');
      loadAdmin();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/overview', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'UPDATE_SETTINGS',
        settings: { heroTitleAr, heroSubtitleAr, certificatesEnabled },
        teacherBio,
        teacherTitle,
      }),
    });
    if (res.ok) {
      notify('تم تحديث إعدادات المنصة وملف الأستاذ بنجاح', 'success');
      loadAdmin();
    }
  };

  const tabs: Array<{ key: AdminTab; label: string; icon: React.ComponentType<{ size?: number }> }> = [
    { key: 'overview', label: '1. نظرة عامة', icon: LayoutDashboard },
    { key: 'videos', label: '2. إدارة الفيديوهات والدروس', icon: Video },
    { key: 'courses', label: '3. إدارة الدورات والوحدات', icon: BookOpen },
    { key: 'books', label: '4. إدارة الكتب (1900–2026)', icon: BookOpen },
    { key: 'question_bank', label: '5. إدارة بنك الأسئلة', icon: HelpCircle },
    { key: 'students', label: '6. إدارة الطلاب', icon: Users },
    { key: 'categories', label: '7. التصنيفات العلمية', icon: FolderTree },
    { key: 'resources', label: '8. ملفات PDF والمكتبة', icon: FileText },
    { key: 'quizzes', label: '9. إدارة الاختبارات', icon: ClipboardCheck },
    { key: 'analytics', label: '10. التحليلات والإحصائيات', icon: BarChart3 },
    { key: 'messages', label: '11. الإعلانات والرسائل', icon: Bell },
    { key: 'settings', label: '12. إعدادات المنصة', icon: Settings },
  ];

  const maxViews = Math.max(1, ...data.topLessons.map((l) => l.viewCount));

  return (
    <section className="section-tight">
      <div className="container">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBlockEnd: '1.5rem' }}>
          <div>
            <span className="badge badge-gold" style={{ marginBlockEnd: '0.4rem' }}>PROFESSOR LIKARDO STUDIO • 100% FREE</span>
            <h1 style={{ fontSize: 'clamp(1.45rem, 2.8vw, 2.2rem)', fontWeight: 800 }}>
              لوحة تحكم الأستاذ Likardo — أكاديمية الفيزياء
            </h1>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setTab('videos')}>
            <Plus size={16} /> رفع درس وفيديو جديد
          </button>
        </div>

        <div className="dashboard-shell">
          <aside className="glass-card" style={{ padding: '1rem' }} aria-label="أقسام لوحة الأستاذ">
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
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          <div style={{ display: 'grid', gap: '1.35rem' }}>
            {tab === 'books' && <AdminBooksAndQuestionsManager mode="books" />}
            {tab === 'question_bank' && <AdminBooksAndQuestionsManager mode="questions" />}
            {/* 1. OVERVIEW */}
            {tab === 'overview' && (
              <>
                <div className="grid-4">
                  {[
                    { label: 'إجمالي الطلاب', value: data.stats.totalStudents, color: '#38bdf8' },
                    { label: 'الدورات التعليمية', value: data.stats.totalCourses, color: '#a855f7' },
                    { label: 'الدروس والفيديوهات', value: data.stats.totalLessons, color: '#6ee7b7' },
                    { label: 'إجمالي المشاهدات', value: data.stats.totalViews.toLocaleString('en-US'), color: '#fcd34d' },
                  ].map((kpi) => (
                    <div key={kpi.label} className="glass-card" style={{ padding: '1.25rem' }}>
                      <div className="text-muted" style={{ fontSize: '0.84rem' }}>{kpi.label}</div>
                      <div className="mono" style={{ fontSize: '1.9rem', fontWeight: 800, color: kpi.color }}>
                        {kpi.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid-2">
                  <div className="glass-card" style={{ padding: '1.35rem' }}>
                    <h2 style={{ fontSize: '1.15rem', marginBlockEnd: '1rem' }}>الدروس الأكثر مشاهدة</h2>
                    <div style={{ display: 'grid', gap: '0.85rem' }}>
                      {data.topLessons.map((l) => (
                        <div key={l.id}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBlockEnd: '0.3rem' }}>
                            <span>{l.titleAr}</span>
                            <span className="mono text-electric">{l.viewCount}</span>
                          </div>
                          <div className="progress-track">
                            <div className="progress-fill" style={{ inlineSize: `${Math.round((l.viewCount / maxViews) * 100)}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="glass-card" style={{ padding: '1.35rem' }}>
                    <h2 style={{ fontSize: '1.15rem', marginBlockEnd: '1rem' }}>سجل العمليات الإدارية (Audit Log)</h2>
                    <div style={{ display: 'grid', gap: '0.55rem', maxBlockSize: 280, overflowY: 'auto' }}>
                      {data.auditLogs.map((log) => (
                        <div key={log.id} className="glass-panel" style={{ padding: '0.65rem 0.85rem', fontSize: '0.82rem', display: 'flex', justifyContent: 'space-between' }}>
                          <span>
                            <strong className="mono text-electric">{log.action}</strong> ({log.entityType})
                          </span>
                          <span className="text-muted">{log.actor?.name || 'النظام'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* 2. VIDEO MANAGEMENT + SMART BULK IMPORTER */}
            {tab === 'videos' && (
              <div style={{ display: 'grid', gap: 20 }}>
                <AdminSmartImporter onImported={loadAdmin} />
                <AdminVideoManager courses={data.courses} lessons={data.lessons} onRefresh={loadAdmin} />
              </div>
            )}

            {/* 3. COURSE MANAGEMENT */}
            {tab === 'courses' && (
              <div style={{ display: 'grid', gap: '1.4rem' }}>
                <form onSubmit={handleCreateCourse} className="glass-card" style={{ padding: '1.5rem' }}>
                  <h2 style={{ fontSize: '1.2rem', marginBlockEnd: '1rem' }}>إنشاء دورة تعليمية جديدة</h2>
                  <div className="grid-2" style={{ gap: '0.9rem' }}>
                    <div className="field">
                      <label htmlFor="c-title">عنوان الدورة</label>
                      <input id="c-title" className="input" required value={courseTitleAr} onChange={(e) => setCourseTitleAr(e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="c-subj">التخصص</label>
                      <select id="c-subj" className="select" value={courseSubjectId} onChange={(e) => setCourseSubjectId(e.target.value)}>
                        {data.subjects.map((s) => (
                          <option key={s.id} value={s.id}>{s.nameAr}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="c-desc">وصف الدورة</label>
                    <textarea id="c-desc" className="textarea" required value={courseDescAr} onChange={(e) => setCourseDescAr(e.target.value)} />
                  </div>
                  <div className="grid-4" style={{ gap: '0.85rem' }}>
                    <div className="field">
                      <label htmlFor="c-lvl">المستوى</label>
                      <select id="c-lvl" className="select" value={courseLevel} onChange={(e) => setCourseLevel(e.target.value as typeof courseLevel)}>
                        <option value="BEGINNER">تأسيسي</option>
                        <option value="INTERMEDIATE">متوسط</option>
                        <option value="ADVANCED">متقدم</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="c-term">الفصل الدراسي</label>
                      <input id="c-term" className="input" value={courseTerm} onChange={(e) => setCourseTerm(e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="c-price">السعر ($)</label>
                      <input id="c-price" type="number" min={0} className="input mono" value={coursePrice} onChange={(e) => setCoursePrice(Number(e.target.value))} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                        <input type="checkbox" checked={courseIsPaid} onChange={(e) => setCourseIsPaid(e.target.checked)} />
                        <span>دورة مدفوعة</span>
                      </label>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary"><Plus size={16} /> إنشاء الدورة</button>
                </form>

                {/* Add Unit to Course */}
                <form onSubmit={handleAddUnit} className="glass-card" style={{ padding: '1.35rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'end' }}>
                  <div style={{ flex: 1, minInlineSize: 200 }}>
                    <label htmlFor="u-course" style={{ display: 'block', fontSize: '0.84rem', marginBlockEnd: '0.3rem', color: 'var(--text-muted)' }}>إضافة وحدة جديدة إلى دورة</label>
                    <select id="u-course" className="select" value={unitTargetCourseId} onChange={(e) => setUnitTargetCourseId(e.target.value)}>
                      {data.courses.map((c) => <option key={c.id} value={c.id}>{c.titleAr}</option>)}
                    </select>
                  </div>
                  <div style={{ flex: 1, minInlineSize: 220 }}>
                    <label htmlFor="u-title" style={{ display: 'block', fontSize: '0.84rem', marginBlockEnd: '0.3rem', color: 'var(--text-muted)' }}>عنوان الوحدة</label>
                    <input id="u-title" className="input" required value={newUnitTitle} onChange={(e) => setNewUnitTitle(e.target.value)} placeholder="الوحدة الثالثة: نظرية الاضطراب" />
                  </div>
                  <button type="submit" className="btn btn-secondary"><Plus size={15} /> إضافة وحدة</button>
                </form>

                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th scope="col">الدورة</th>
                        <th scope="col">التخصص</th>
                        <th scope="col">الوحدات / الدروس</th>
                        <th scope="col">الطلاب</th>
                        <th scope="col">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.courses.map((c) => (
                        <tr key={c.id}>
                          <td><Link href={`/courses/${c.slug}`} style={{ fontWeight: 700, color: '#7dd3fc' }}>{c.titleAr}</Link></td>
                          <td>{c.subject.nameAr}</td>
                          <td className="mono">{c.units.length} وحدات • {c._count.lessons} دروس</td>
                          <td className="mono">{c._count.enrollments}</td>
                          <td>
                            <DangerButton
                              icon={<Trash2 size={14} aria-hidden="true" />}
                              confirmLabel="حذف الدورة؟"
                              onConfirmedClick={async () => {
                                await fetch(`/api/courses/${c.id}`, { method: 'DELETE' });
                                notify('تم حذف الدورة', 'info');
                                loadAdmin();
                              }}
                            >
                              حذف
                            </DangerButton>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 4. STUDENT MANAGEMENT */}
            {tab === 'students' && (
              <div className="glass-card" style={{ padding: '1.4rem' }}>
                <h2 style={{ fontSize: '1.25rem', marginBlockEnd: '1rem' }}>إدارة حسابات الطلاب ({data.students.length})</h2>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th scope="col">الطالب</th>
                        <th scope="col">المرحلة</th>
                        <th scope="col">الدورات المسجل بها</th>
                        <th scope="col">الدروس المكتملة</th>
                        <th scope="col">الحالة</th>
                        <th scope="col">التحكم</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.students.map((st) => (
                        <tr key={st.id}>
                          <td>
                            <strong>{st.user.name}</strong>
                            <div className="text-muted mono" style={{ fontSize: '0.78rem' }}>{st.user.email}</div>
                          </td>
                          <td>{st.gradeLevel}</td>
                          <td>{st.enrollments.length} دورة</td>
                          <td className="mono">{st.completedLessons}</td>
                          <td>
                            <span className={`badge ${st.user.isActive ? 'badge-green' : 'badge-red'}`}>
                              {st.user.isActive ? 'نشط' : 'موقوف'}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={async () => {
                                await fetch('/api/admin/overview', {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    action: 'TOGGLE_STUDENT',
                                    userId: st.user.id,
                                    isActive: !st.user.isActive,
                                  }),
                                });
                                notify('تم تحديث حالة حساب الطالب', 'info');
                                loadAdmin();
                              }}
                            >
                              {st.user.isActive ? 'تعليق الحساب' : 'تفعيل الحساب'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 5. CATEGORIES MANAGEMENT */}
            {tab === 'categories' && (
              <div style={{ display: 'grid', gap: '1.25rem' }}>
                <form onSubmit={handleCreateSubject} className="glass-card" style={{ padding: '1.4rem' }}>
                  <h2 style={{ fontSize: '1.2rem', marginBlockEnd: '1rem' }}>إضافة تصنيف / مادة علمية</h2>
                  <div className="grid-3" style={{ gap: '0.85rem' }}>
                    <div className="field">
                      <label htmlFor="cat-ar">الاسم بالعربية</label>
                      <input id="cat-ar" className="input" required value={catAr} onChange={(e) => setCatAr(e.target.value)} placeholder="الفيزياء النووية" />
                    </div>
                    <div className="field">
                      <label htmlFor="cat-en">الاسم بالإنجليزية</label>
                      <input id="cat-en" className="input" value={catEn} onChange={(e) => setCatEn(e.target.value)} placeholder="Nuclear Physics" />
                    </div>
                    <div className="field">
                      <label htmlFor="cat-tr">الاسم بالتركية</label>
                      <input id="cat-tr" className="input" value={catTr} onChange={(e) => setCatTr(e.target.value)} placeholder="Nükleer Fizik" />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary"><Plus size={15} /> إضافة التصنيف</button>
                </form>

                <div className="grid-2">
                  {data.subjects.map((s) => (
                    <div key={s.id} className="glass-card" style={{ padding: '1.15rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <strong>{s.nameAr}</strong>
                        <div className="text-muted" style={{ fontSize: '0.82rem' }}>{s.nameEn} • {s._count.courses} دورات</div>
                      </div>
                      <DangerButton
                        icon={<Trash2 size={14} aria-hidden="true" />}
                        confirmLabel="حذف التصنيف؟"
                        disabled={s._count.courses > 0}
                        onConfirmedClick={async () => {
                          const res = await fetch(`/api/subjects?id=${s.id}`, { method: 'DELETE' });
                          if (res.ok) {
                            notify('تم حذف التصنيف', 'info');
                            loadAdmin();
                          }
                        }}
                      >
                        حذف
                      </DangerButton>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. PDF & RESOURCES MANAGEMENT */}
            {tab === 'resources' && (
              <div style={{ display: 'grid', gap: '1.25rem' }}>
                <form onSubmit={handleCreateResource} className="glass-card" style={{ padding: '1.4rem' }}>
                  <h2 style={{ fontSize: '1.2rem', marginBlockEnd: '1rem' }}>إضافة ملف PDF أو ملخص للمكتبة العلمية</h2>
                  <div className="grid-3" style={{ gap: '0.85rem' }}>
                    <div className="field">
                      <label htmlFor="r-title">عنوان الملف</label>
                      <input id="r-title" className="input" required value={resTitle} onChange={(e) => setResTitle(e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="r-cat">التصنيف</label>
                      <select id="r-cat" className="select" value={resCategory} onChange={(e) => setResCategory(e.target.value)}>
                        <option value="PDF">ملفات PDF</option>
                        <option value="SUMMARY">ملخصات الدروس</option>
                        <option value="FORMULAS">القوانين الفيزيائية</option>
                        <option value="TABLE">الجداول العلمية</option>
                        <option value="EXERCISE">التمارين</option>
                        <option value="EXAM">النماذج الامتحانية</option>
                        <option value="WORKSHEET">أوراق العمل</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="r-course">الدورة المرتبطة (اختياري)</label>
                      <select id="r-course" className="select" value={resCourseId} onChange={(e) => setResCourseId(e.target.value)}>
                        <option value="">عام في المكتبة</option>
                        {data.courses.map((c) => <option key={c.id} value={c.id}>{c.titleAr}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="r-desc">وصف مختصر</label>
                    <input id="r-desc" className="input" value={resDesc} onChange={(e) => setResDesc(e.target.value)} />
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                      <Upload size={15} />
                      <span>{resFile ? `تم الرفع: ${resFile.fileName}` : 'اختر ملف PDF للرفع'}</span>
                      <input type="file" accept="application/pdf" className="visually-hidden" onChange={(e) => handleUploadResourcePdf(e.target.files?.[0])} />
                    </label>
                    <button type="submit" className="btn btn-primary btn-sm"><Plus size={15} /> حفظ في المكتبة</button>
                  </div>
                </form>

                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th scope="col">الملف</th>
                        <th scope="col">التصنيف</th>
                        <th scope="col">التنزيلات</th>
                        <th scope="col">حذف</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.resources.map((r) => (
                        <tr key={r.id}>
                          <td><strong>{r.titleAr}</strong></td>
                          <td><span className="badge badge-blue">{r.category}</span></td>
                          <td className="mono">{r.downloadCount}</td>
                          <td>
                            <DangerButton
                              icon={<Trash2 size={14} aria-hidden="true" />}
                              confirmLabel="حذف الملف؟"
                              onConfirmedClick={async () => {
                                await fetch(`/api/resources?id=${r.id}`, { method: 'DELETE' });
                                notify('تم حذف الملف', 'info');
                                loadAdmin();
                              }}
                            >
                              حذف
                            </DangerButton>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 7. QUIZ MANAGEMENT */}
            {tab === 'quizzes' && (
              <div style={{ display: 'grid', gap: '1.25rem' }}>
                <form onSubmit={handleCreateQuiz} className="glass-card" style={{ padding: '1.4rem' }}>
                  <h2 style={{ fontSize: '1.2rem', marginBlockEnd: '1rem' }}>إنشاء اختبار فيزياء جديد</h2>
                  <div className="grid-3" style={{ gap: '0.85rem' }}>
                    <div className="field">
                      <label htmlFor="qz-title">عنوان الاختبار</label>
                      <input id="qz-title" className="input" required value={quizTitle} onChange={(e) => setQuizTitle(e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="qz-course">الدورة</label>
                      <select id="qz-course" className="select" value={quizCourseId} onChange={(e) => setQuizCourseId(e.target.value)}>
                        {data.courses.map((c) => <option key={c.id} value={c.id}>{c.titleAr}</option>)}
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="qz-time">المدة (دقيقة)</label>
                      <input id="qz-time" type="number" min={1} className="input mono" value={quizTime} onChange={(e) => setQuizTime(Number(e.target.value))} />
                    </div>
                  </div>
                  <div className="grid-2" style={{ gap: '0.85rem' }}>
                    <div className="field">
                      <label htmlFor="qz-type">نوع السؤال الأول</label>
                      <select id="qz-type" className="select" value={qType} onChange={(e) => setQType(e.target.value as typeof qType)}>
                        <option value="MCQ">اختيار من متعدد</option>
                        <option value="TRUE_FALSE">صح وخطأ</option>
                        <option value="NUMERIC">مسألة حسابية رقمية</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="qz-latex">معادلة LaTeX (اختياري)</label>
                      <input id="qz-latex" className="input mono" dir="ltr" value={qLatex} onChange={(e) => setQLatex(e.target.value)} placeholder="F = ma" />
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="qz-prompt">نص السؤال</label>
                    <input id="qz-prompt" className="input" required value={qPrompt} onChange={(e) => setQPrompt(e.target.value)} />
                  </div>
                  {qType === 'MCQ' && (
                    <div className="field">
                      <label htmlFor="qz-opts">الخيارات (مفصولة بفاصلة ,)</label>
                      <input id="qz-opts" className="input" value={qOptions} onChange={(e) => setQOptions(e.target.value)} />
                    </div>
                  )}
                  <div className="grid-2" style={{ gap: '0.85rem' }}>
                    <div className="field">
                      <label htmlFor="qz-ans">الإجابة الصحيحة بالضبط</label>
                      <input id="qz-ans" className="input" required value={qAnswer} onChange={(e) => setQAnswer(e.target.value)} placeholder={qType === 'TRUE_FALSE' ? 'صح أو خطأ' : ''} />
                    </div>
                    <div className="field">
                      <label htmlFor="qz-exp">شرح الإجابة الصحيحة</label>
                      <input id="qz-exp" className="input" value={qExplain} onChange={(e) => setQExplain(e.target.value)} />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary"><Plus size={15} /> نشر الاختبار</button>
                </form>

                <div className="glass-card" style={{ padding: '1.35rem' }}>
                  <h3 style={{ fontSize: '1.1rem', marginBlockEnd: '0.85rem' }}>نتائج محاولات الطلاب الأخيرة</h3>
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th scope="col">الطالب</th>
                          <th scope="col">الاختبار</th>
                          <th scope="col">النسبة</th>
                          <th scope="col">الحالة</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.recentAttempts.map((a) => (
                          <tr key={a.id}>
                            <td>{a.user.name}</td>
                            <td>{a.quiz.titleAr}</td>
                            <td className="mono">{a.percentage}%</td>
                            <td><span className={`badge ${a.passed ? 'badge-green' : 'badge-amber'}`}>{a.passed ? 'ناجح' : 'إعادة'}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 8. ANALYTICS */}
            {tab === 'analytics' && (
              <div className="glass-card" style={{ padding: '1.5rem', display: 'grid', gap: '1.25rem' }}>
                <h2 style={{ fontSize: '1.25rem' }}>التحليلات والإحصائيات الأكاديمية</h2>
                <div className="grid-3">
                  <div className="glass-panel" style={{ padding: '1.1rem' }}>
                    <div className="text-muted">متوسط درجات الاختبارات</div>
                    <div className="mono text-electric" style={{ fontSize: '2rem', fontWeight: 800 }}>{data.stats.avgQuizScore}%</div>
                  </div>
                  <div className="glass-panel" style={{ padding: '1.1rem' }}>
                    <div className="text-muted">عدد ملفات المكتبة</div>
                    <div className="mono" style={{ fontSize: '2rem', fontWeight: 800, color: '#d8b4fe' }}>{data.stats.totalResources}</div>
                  </div>
                  <div className="glass-panel" style={{ padding: '1.1rem' }}>
                    <div className="text-muted">إجمالي الاختبارات النشطة</div>
                    <div className="mono" style={{ fontSize: '2rem', fontWeight: 800, color: '#6ee7b7' }}>{data.stats.totalQuizzes}</div>
                  </div>
                </div>

                <div>
                  <h3 style={{ fontSize: '1.08rem', marginBlockEnd: '0.85rem' }}>توزيع تسجيل الطلاب حسب الدورات</h3>
                  <div style={{ display: 'grid', gap: '0.75rem' }}>
                    {data.courses.map((c) => (
                      <div key={c.id} className="glass-panel" style={{ padding: '0.9rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBlockEnd: '0.35rem' }}>
                          <strong>{c.titleAr}</strong>
                          <span className="mono text-electric">{c._count.enrollments} طالب • {c._count.lessons} درس</span>
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{ inlineSize: `${Math.min(100, c._count.enrollments * 20 + 12)}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 9. MESSAGES & NOTIFICATIONS */}
            {tab === 'messages' && (
              <div style={{ display: 'grid', gap: '1.25rem' }}>
                <form onSubmit={handleSendNotification} className="glass-card" style={{ padding: '1.4rem' }}>
                  <h2 style={{ fontSize: '1.2rem', marginBlockEnd: '1rem' }}>إرسال إعلان عام لجميع الطلاب أو رسالة لطالب محدد</h2>
                  <div className="grid-2" style={{ gap: '0.85rem' }}>
                    <div className="field">
                      <label htmlFor="n-title">عنوان الإعلان</label>
                      <input id="n-title" className="input" required value={notifTitle} onChange={(e) => setNotifTitle(e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="n-target">المستلم</label>
                      <select id="n-target" className="select" value={notifTargetUserId} onChange={(e) => setNotifTargetUserId(e.target.value)}>
                        <option value="">إعلان عام لجميع الطلاب</option>
                        {data.students.map((s) => (
                          <option key={s.user.id} value={s.user.id}>{s.user.name} ({s.user.email})</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="n-body">نص الإعلان</label>
                    <textarea id="n-body" className="textarea" required value={notifBody} onChange={(e) => setNotifBody(e.target.value)} />
                  </div>
                  <button type="submit" className="btn btn-primary"><Send size={15} /> إرسال الإشعار</button>
                </form>

                <div className="glass-card" style={{ padding: '1.4rem' }}>
                  <h3 style={{ fontSize: '1.15rem', marginBlockEnd: '0.85rem' }}>رسائل التواصل الواردة ({data.contactMessages.length})</h3>
                  {data.contactMessages.length === 0 ? (
                    <p className="text-muted">لا توجد رسائل واردة حالياً.</p>
                  ) : (
                    <div style={{ display: 'grid', gap: '0.75rem' }}>
                      {data.contactMessages.map((m) => (
                        <div key={m.id} className="glass-panel" style={{ padding: '1rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBlockEnd: '0.3rem' }}>
                            <strong>{m.subject}</strong>
                            <span className="text-muted" style={{ fontSize: '0.82rem' }}>{m.name} ({m.email})</span>
                          </div>
                          <p className="text-secondary" style={{ fontSize: '0.9rem' }}>{m.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 10. WEBSITE SETTINGS */}
            {tab === 'settings' && (
              <form onSubmit={handleSaveSettings} className="glass-card" style={{ padding: '1.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', marginBlockEnd: '1rem' }}>إعدادات الموقع والملف الأكاديمي للأستاذ</h2>
                <div className="field">
                  <label htmlFor="set-hero-title">العنوان الرئيسي (Hero Headline)</label>
                  <input id="set-hero-title" className="input" value={heroTitleAr} onChange={(e) => setHeroTitleAr(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="set-hero-sub">الوصف التمهيدي (Hero Subtitle)</label>
                  <textarea id="set-hero-sub" className="textarea" value={heroSubtitleAr} onChange={(e) => setHeroSubtitleAr(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="set-prof-title">المسمى الأكاديمي للأستاذ</label>
                  <input id="set-prof-title" className="input" value={teacherTitle} onChange={(e) => setTeacherTitle(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="set-prof-bio">التعريف بالأستاذ في الصفحة الرئيسية</label>
                  <textarea id="set-prof-bio" className="textarea" value={teacherBio} onChange={(e) => setTeacherBio(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="set-certs">تفعيل إصدار الشهادات للطلاب</label>
                  <select id="set-certs" className="select" value={certificatesEnabled} onChange={(e) => setCertificatesEnabled(e.target.value)}>
                    <option value="true">مفعّل</option>
                    <option value="false">معطّل</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary">حفظ إعدادات الأكاديمية</button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
