'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BookMarked,
  CalendarDays,
  CheckSquare,
  FlaskConical,
  NotebookPen,
  Plus,
  Sparkles,
  Square,
  Target,
  Trash2,
} from 'lucide-react';
import { useApp } from './AppProvider';
import { DangerButton, PrimaryButton, SecondaryButton } from './ui/Buttons';

interface BookmarkItem {
  id: string;
  itemType: string;
  itemId: string;
  title: string;
  subtitle: string;
  url: string;
  createdAt: string;
}

interface NoteItem {
  id: string;
  title: string;
  content: string;
  relatedType: string;
  updatedAt: string;
}

interface ExperimentResultItem {
  id: string;
  experimentId: string;
  experimentTitle: string;
  metrics: Array<{ label: string; val: string }>;
  createdAt: string;
}

interface AnalyticsSummary {
  totalXp: number;
  studentLevel: number;
  totalAttempts: number;
  correctAttempts: number;
  accuracyPct: number;
  recommendations: Array<{ field: string; accuracy: number; actionLabel: string; href: string }>;
}

interface StudyTask {
  day: string;
  topic: string;
  minutes: number;
  done: boolean;
}

interface StudyPlanRecord {
  id: string;
  weekLabel: string;
  goalTitle: string;
  targetMinutesPerDay: number;
  tasks: StudyTask[];
}

const ITEM_TYPE_AR: Record<string, string> = {
  BOOK: 'كتاب علمي',
  LESSON: 'درس',
  EQUATION: 'معادلة',
  QUESTION: 'سؤال',
  IMAGE: 'صورة فلكية',
  EXPERIMENT: 'تجربة',
};

const DEFAULT_TASKS: StudyTask[] = [
  { day: 'الأحد', topic: 'مراجعة قوانين نيوتن وحل 10 مسائل من بنك الأسئلة', minutes: 45, done: false },
  { day: 'الثلاثاء', topic: 'تجربة المقذوفات والبندول في المختبر التفاعلي', minutes: 40, done: false },
  { day: 'الخميس', topic: 'قراءة فصل من كتاب فيزياء + حل اختبار قصير', minutes: 50, done: false },
];

export function StudentScienceHub({ mode }: { mode: 'library' | 'plan' | 'analytics_banner' }) {
  const { notify } = useApp();
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [experiments, setExperiments] = useState<ExperimentResultItem[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [plans, setPlans] = useState<StudyPlanRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Note form
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  // Study Plan form
  const [weekLabel, setWeekLabel] = useState('أسبوع الدراسة الحالي');
  const [goalTitle, setGoalTitle] = useState('إتقان الميكانيكا الكلاسيكية وحل 30 سؤالاً علمياً');
  const [targetMinutes, setTargetMinutes] = useState(45);
  const [tasks, setTasks] = useState<StudyTask[]>(DEFAULT_TASKS);
  const [newDay, setNewDay] = useState('السبت');
  const [newTopic, setNewTopic] = useState('');
  const [newMin, setNewMin] = useState(30);
  const [savingPlan, setSavingPlan] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [libRes, planRes] = await Promise.all([
        fetch('/api/student/library', { cache: 'no-store' }),
        fetch('/api/student/study-plan', { cache: 'no-store' }),
      ]);
      if (libRes.ok) {
        const d = await libRes.json();
        setBookmarks(d.bookmarks || []);
        setNotes(d.notes || []);
        setExperiments(d.experimentResults || []);
        setAnalytics(d.analytics || null);
      }
      if (planRes.ok) {
        const pd = await planRes.json();
        const list = (pd.plans || []) as StudyPlanRecord[];
        setPlans(list);
        if (list.length > 0) {
          setWeekLabel(list[0].weekLabel);
          setGoalTitle(list[0].goalTitle);
          setTargetMinutes(list[0].targetMinutesPerDay);
          if (list[0].tasks.length > 0) setTasks(list[0].tasks);
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    setSavingNote(true);
    try {
      const res = await fetch('/api/student/library', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'NOTE', title: noteTitle.trim(), content: noteContent.trim() }),
      });
      if (!res.ok) throw new Error();
      setNoteTitle('');
      setNoteContent('');
      notify('حُفظت ملاحظتك العلمية بنجاح', 'success');
      loadAll();
    } catch {
      notify('تعذر حفظ الملاحظة', 'error');
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteItem = async (id: string, kind: 'BOOKMARK' | 'NOTE' | 'EXPERIMENT') => {
    const res = await fetch(`/api/student/library?id=${encodeURIComponent(id)}&kind=${kind}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      notify('تم حذف العنصر من مكتبتك العلمية', 'info');
      loadAll();
    }
  };

  const handleAddTask = () => {
    if (!newTopic.trim()) return;
    setTasks((prev) => [...prev, { day: newDay, topic: newTopic.trim(), minutes: newMin, done: false }]);
    setNewTopic('');
  };

  const toggleTaskDone = (idx: number) => {
    setTasks((prev) => prev.map((t, i) => (i === idx ? { ...t, done: !t.done } : t)));
  };

  const handleSavePlan = async () => {
    setSavingPlan(true);
    try {
      const res = await fetch('/api/student/study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: plans[0]?.id,
          weekLabel,
          goalTitle,
          targetMinutesPerDay: targetMinutes,
          tasks,
        }),
      });
      if (!res.ok) throw new Error();
      notify('حُفظت خطة الدراسة الأسبوعية بنجاح', 'success');
      loadAll();
    } catch {
      notify('تعذر حفظ خطة الدراسة', 'error');
    } finally {
      setSavingPlan(false);
    }
  };

  if (mode === 'analytics_banner') {
    if (!analytics) return null;
    return (
      <div className="glass-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={18} className="text-gold" aria-hidden="true" />
            <h2 style={{ fontSize: '1.1rem', margin: 0 }}>ملف التقدّم العلمي ونقاط XP والتوصيات الذكية</h2>
          </div>
          <span className="badge badge-gold mono">
            المستوى {analytics.studentLevel} • {analytics.totalXp} XP
          </span>
        </div>

        <div className="grid-3">
          <div className="glass-panel" style={{ padding: 12 }}>
            <div className="text-muted" style={{ fontSize: '0.78rem' }}>أسئلة بنك الأسئلة المحلولة</div>
            <strong className="mono text-gold" style={{ fontSize: '1.25rem' }}>{analytics.totalAttempts}</strong>
          </div>
          <div className="glass-panel" style={{ padding: 12 }}>
            <div className="text-muted" style={{ fontSize: '0.78rem' }}>نسبة الدقة العلمية</div>
            <strong className="mono" style={{ fontSize: '1.25rem', color: 'var(--emerald)' }}>{analytics.accuracyPct}%</strong>
          </div>
          <div className="glass-panel" style={{ padding: 12 }}>
            <div className="text-muted" style={{ fontSize: '0.78rem' }}>العناصر المحفوظة / التجارب</div>
            <strong className="mono" style={{ fontSize: '1.25rem' }}>
              {bookmarks.length + experiments.length} عنصر
            </strong>
          </div>
        </div>

        {analytics.recommendations.length > 0 ? (
          <div style={{ display: 'grid', gap: 8 }}>
            <strong style={{ fontSize: '0.88rem', color: 'var(--gold)' }}>توصيات تعليمية مبنية على أدائك الفعلي:</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {analytics.recommendations.map((rec) => (
                <Link key={rec.field} href={rec.href} className="btn btn-secondary btn-sm">
                  <Target size={14} aria-hidden="true" />
                  <span>{rec.actionLabel}</span>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <span className="text-muted" style={{ fontSize: '0.86rem' }}>
              ابدأ بحل أسئلة في بنك الأسئلة العلمي (1,500 سؤال) لتظهر توصياتك الشخصية هنا تلقائياً.
            </span>
            <Link href="/question-bank" className="btn btn-primary btn-sm">افتح بنك الأسئلة</Link>
          </div>
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="glass-card" style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
        جارٍ تحميل بياناتك العلمية...
      </div>
    );
  }

  if (mode === 'library') {
    return (
      <div style={{ display: 'grid', gap: 20 }}>
        {/* Saved Bookmarks */}
        <div className="glass-card" style={{ padding: 22, display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ fontSize: '1.15rem', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <BookMarked size={18} className="text-gold" aria-hidden="true" />
              مكتبتي العلمية المحفوظة ({bookmarks.length})
            </h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <Link href="/library" className="btn btn-secondary btn-sm">استكشف الكتب</Link>
              <Link href="/question-bank" className="btn btn-ghost btn-sm">بنك الأسئلة</Link>
            </div>
          </div>

          {bookmarks.length === 0 ? (
            <p className="text-muted" style={{ margin: 0 }}>
              لم تحفظ أي كتاب أو سؤال أو صورة فلكية بعد. اضغط أيقونة الحفظ (Bookmark) في أي صفحة لإضافتها هنا.
            </p>
          ) : (
            <div className="grid-2">
              {bookmarks.map((b) => (
                <div key={b.id} className="glass-panel" style={{ padding: 14, display: 'grid', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span className="badge badge-gold">{ITEM_TYPE_AR[b.itemType] || b.itemType}</span>
                    <DangerButton
                      icon={<Trash2 size={13} aria-hidden="true" />}
                      confirmLabel="تأكيد الإزالة؟"
                      onConfirmedClick={() => handleDeleteItem(b.id, 'BOOKMARK')}
                    >
                      إزالة
                    </DangerButton>
                  </div>
                  <strong>{b.title}</strong>
                  {b.subtitle && <div className="text-muted" style={{ fontSize: '0.82rem' }}>{b.subtitle}</div>}
                  {b.url && (
                    <Link href={b.url.startsWith('http') ? '/observatory' : b.url} className="text-gold" style={{ fontSize: '0.82rem' }}>
                      فتح العنصر ←
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Saved Lab Experiment Results */}
        <div className="glass-card" style={{ padding: 22, display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ fontSize: '1.15rem', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <FlaskConical size={18} className="text-gold" aria-hidden="true" />
              نتائج تجارب المختبر المحفوظة ({experiments.length})
            </h2>
            <Link href="/lab" className="btn btn-secondary btn-sm">افتح المختبر (13 محاكاة)</Link>
          </div>
          {experiments.length === 0 ? (
            <p className="text-muted" style={{ margin: 0 }}>
              جرّب أي محاكاة في المختبر العلمي واضغط «حفظ نتائج التجربة» لتخزين قياساتك هنا.
            </p>
          ) : (
            <div className="grid-2">
              {experiments.map((exp) => (
                <div key={exp.id} className="glass-panel" style={{ padding: 14, display: 'grid', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <strong>{exp.experimentTitle}</strong>
                    <DangerButton
                      icon={<Trash2 size={13} aria-hidden="true" />}
                      confirmLabel="حذف النتيجة؟"
                      onConfirmedClick={() => handleDeleteItem(exp.id, 'EXPERIMENT')}
                    >
                      حذف
                    </DangerButton>
                  </div>
                  <div style={{ display: 'grid', gap: 4 }}>
                    {exp.metrics.map((m) => (
                      <div key={m.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                        <span className="text-muted">{m.label}</span>
                        <span className="mono text-gold">{m.val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Personal Scientific Notes */}
        <div className="glass-card" style={{ padding: 22, display: 'grid', gap: 14 }}>
          <h2 style={{ fontSize: '1.15rem', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <NotebookPen size={18} className="text-gold" aria-hidden="true" />
            ملاحظاتي العلمية الشخصية ({notes.length})
          </h2>

          <form onSubmit={handleAddNote} style={{ display: 'grid', gap: 10 }}>
            <input
              type="text"
              className="input"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="عنوان الملاحظة (مثلاً: اشتقاق طاقة الوضع الثقالي)"
              required
            />
            <textarea
              className="textarea"
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="اكتب ملاحظاتك، قوانينك، أو خطوات الحل..."
              required
            />
            <div>
              <PrimaryButton type="submit" loading={savingNote} icon={<Plus size={16} aria-hidden="true" />}>
                حفظ ملاحظة جديدة
              </PrimaryButton>
            </div>
          </form>

          {notes.length > 0 && (
            <div className="grid-2">
              {notes.map((n) => (
                <div key={n.id} className="glass-panel" style={{ padding: 14, display: 'grid', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <strong>{n.title}</strong>
                    <DangerButton
                      icon={<Trash2 size={13} aria-hidden="true" />}
                      confirmLabel="حذف الملاحظة؟"
                      onConfirmedClick={() => handleDeleteItem(n.id, 'NOTE')}
                    >
                      حذف
                    </DangerButton>
                  </div>
                  <p className="text-muted" style={{ margin: 0, fontSize: '0.85rem', whiteSpace: 'pre-wrap' }}>
                    {n.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // mode === 'plan'
  const doneCount = tasks.filter((t) => t.done).length;
  const pct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  return (
    <div className="glass-card" style={{ padding: 24, display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <CalendarDays size={19} className="text-gold" aria-hidden="true" />
            خطة الدراسة الأسبوعية (Study Plan)
          </h2>
          <p className="text-muted" style={{ fontSize: '0.86rem', margin: '4px 0 0' }}>
            نظّم جدولك الأسبوعي للفيزياء والرياضيات وتابع نسبة إنجازك الفعلية.
          </p>
        </div>
        <span className="badge badge-gold mono">الإنجاز: {doneCount}/{tasks.length} ({pct}%)</span>
      </div>

      <div className="progress-track">
        <div className="progress-fill" style={{ inlineSize: `${pct}%` }} />
      </div>

      <div className="grid-3">
        <div>
          <label className="field-label" htmlFor="plan-week">عنوان الأسبوع</label>
          <input id="plan-week" className="input" value={weekLabel} onChange={(e) => setWeekLabel(e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="plan-goal">الهدف العلمي الأسبوعي</label>
          <input id="plan-goal" className="input" value={goalTitle} onChange={(e) => setGoalTitle(e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="plan-mins">الوقت المستهدف يومياً (دقيقة)</label>
          <input
            id="plan-mins"
            type="number"
            min={15}
            max={360}
            className="input"
            value={targetMinutes}
            onChange={(e) => setTargetMinutes(Number(e.target.value) || 45)}
          />
        </div>
      </div>

      {/* Task List */}
      <div style={{ display: 'grid', gap: 8 }}>
        {tasks.map((t, idx) => (
          <div
            key={`${t.day}-${t.topic}-${idx}`}
            className="glass-panel"
            style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}
          >
            <button
              type="button"
              onClick={() => toggleTaskDone(idx)}
              style={{
                background: 'transparent',
                border: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                color: 'var(--text-primary)',
                textAlign: 'start',
                cursor: 'pointer',
              }}
            >
              {t.done ? (
                <CheckSquare size={18} style={{ color: 'var(--emerald)' }} aria-hidden="true" />
              ) : (
                <Square size={18} className="text-muted" aria-hidden="true" />
              )}
              <span className="badge badge-gold">{t.day}</span>
              <span style={{ textDecoration: t.done ? 'line-through' : 'none', opacity: t.done ? 0.65 : 1 }}>
                {t.topic}
              </span>
            </button>
            <span className="mono text-muted" style={{ fontSize: '0.8rem', flexShrink: 0 }}>{t.minutes} دقيقة</span>
          </div>
        ))}
      </div>

      {/* Add new task row */}
      <div style={{ display: 'grid', gridTemplateColumns: '120px minmax(0, 1fr) 90px auto', gap: 8 }}>
        <select className="select" value={newDay} onChange={(e) => setNewDay(e.target.value)} aria-label="اليوم">
          {['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'].map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <input
          type="text"
          className="input"
          value={newTopic}
          onChange={(e) => setNewTopic(e.target.value)}
          placeholder="أضف مهمة دراسية جديدة..."
        />
        <input
          type="number"
          className="input"
          min={10}
          max={240}
          value={newMin}
          onChange={(e) => setNewMin(Number(e.target.value) || 30)}
          aria-label="المدة بالدقائق"
        />
        <SecondaryButton onClick={handleAddTask} icon={<Plus size={15} aria-hidden="true" />}>
          إضافة
        </SecondaryButton>
      </div>

      <div>
        <PrimaryButton loading={savingPlan} onClick={handleSavePlan}>
          حفظ خطة الدراسة في حسابي
        </PrimaryButton>
      </div>
    </div>
  );
}
