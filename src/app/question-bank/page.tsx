'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Flame,
  HelpCircle,
  Lightbulb,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { MathFormula } from '@/components/MathFormula';
import { useApp } from '@/components/AppProvider';

interface BankQuestionItem {
  id: string;
  code: string;
  field: string;
  topic: string;
  difficulty: string;
  type: string;
  questionText: string;
  options: string[];
  equationLatex: string;
  units: string;
  hint: string;
  reference: string;
  estTimeSec: number;
  xpValue: number;
}

interface GradedResult {
  isCorrect: boolean;
  xpEarned: number;
  correctAnswer: string;
  scientificExplanation: string;
  detailedSolution: string;
  equationLatex: string;
  positiveMessage: string;
  recommendedLesson?: { id: string; titleAr: string } | null;
}

interface StudentStats {
  totalAttempts: number;
  correctCount: number;
  accuracyPct: number;
  totalXp: number;
  studentLevel: number;
  weakTopics: Array<{ topic: string; field: string; wrongCount: number }>;
}

const FIELDS = [
  { key: 'ALL', label: 'جميع المجالات (1500)' },
  { key: 'PHYSICS', label: 'الفيزياء (450)' },
  { key: 'MATHEMATICS', label: 'الرياضيات (350)' },
  { key: 'MECHANICS', label: 'الميكانيكا (250)' },
  { key: 'ASTRONOMY', label: 'الفلك والكونيات (200)' },
  { key: 'QUANTUM', label: 'فيزياء الكم (100)' },
  { key: 'ELECTRICITY', label: 'الكهرباء والمغناطيسية (100)' },
  { key: 'THERMO_OPTICS', label: 'الحرارة والبصريات (50)' },
];

const DIFFS = [
  { key: 'ALL', label: 'كل المستويات' },
  { key: 'LEVEL_1', label: 'LEVEL 1 — BEGINNER' },
  { key: 'LEVEL_2', label: 'LEVEL 2 — BASIC' },
  { key: 'LEVEL_3', label: 'LEVEL 3 — INTERMEDIATE' },
  { key: 'LEVEL_4', label: 'LEVEL 4 — ADVANCED' },
  { key: 'LEVEL_5', label: 'LEVEL 5 — EXPERT' },
];

export default function QuestionBankPage() {
  const searchParams = useSearchParams();
  const { user, notify } = useApp();

  const [field, setField] = useState(searchParams.get('field')?.toUpperCase() || 'ALL');
  const [difficulty, setDifficulty] = useState('ALL');
  const [type, setType] = useState('ALL');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [questions, setQuestions] = useState<BankQuestionItem[]>([]);
  const [stats, setStats] = useState<StudentStats | null>(null);

  const [selected, setSelected] = useState<Record<string, string>>({});
  const [hintOpen, setHintOpen] = useState<Record<string, boolean>>({});
  const [graded, setGraded] = useState<Record<string, GradedResult>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [sessionXp, setSessionXp] = useState(0);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (field !== 'ALL') params.set('field', field);
      if (difficulty !== 'ALL') params.set('difficulty', difficulty);
      if (type !== 'ALL') params.set('type', type);
      if (q.trim()) params.set('q', q.trim());

      const res = await fetch(`/api/question-bank?${params.toString()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setQuestions(data.questions || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        setStats(data.stats || null);
      }
    } finally {
      setLoading(false);
    }
  }, [page, field, difficulty, type, q]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadQuestions();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadQuestions]);

  const handleSubmit = async (question: BankQuestionItem) => {
    const ans = selected[question.id];
    if (!ans) {
      notify('اختر إجابة أولاً قبل التحقق', 'error');
      return;
    }
    setSubmittingId(question.id);
    try {
      const res = await fetch('/api/question-bank/attempt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId: question.id, selectedAnswer: ans, timeSpentSec: 35 }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'تعذر تصحيح السؤال', 'error');
        return;
      }
      setGraded((prev) => ({ ...prev, [question.id]: data }));
      if (data.isCorrect) {
        setSessionXp((prev) => prev + (data.xpEarned || 0));
      }
      if (user) {
        loadQuestions();
      }
    } finally {
      setSubmittingId(null);
    }
  };

  const handleBookmark = async (question: BankQuestionItem) => {
    if (!user) {
      notify('سجّل الدخول لحفظ الأسئلة في مكتبتك العلمية', 'info');
      return;
    }
    const res = await fetch('/api/student/library', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        itemType: 'QUESTION',
        itemId: question.id,
        title: `${question.code} — ${question.topic}`,
        subtitle: question.questionText.slice(0, 120),
        url: `/question-bank?field=${question.field}`,
      }),
    });
    if (res.ok) {
      notify('تم حفظ السؤال في مكتبتي العلمية', 'success');
    }
  };

  return (
    <div className="section">
      <div className="container" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 24 }}>
        {/* Header + 4 Structured Top KPI Cards */}
        <div style={{ display: 'grid', gap: 16, minInlineSize: 0 }}>
          <div style={{ minInlineSize: 0 }}>
            <span
              className="badge badge-gold"
              style={{ marginBlockEnd: 8, whiteSpace: 'normal', maxInlineSize: '100%' }}
            >
              <HelpCircle size={14} aria-hidden="true" style={{ flexShrink: 0 }} />
              <span>بنك الأسئلة العلمية • 1,500 سؤال غير مكرر</span>
            </span>
            <h1 className="section-title">بنك الأسئلة العلمية المتدرّج ونظام XP وتحليل الأداء</h1>
            <p className="section-sub">
              1500 سؤال علمي دقيق وموزّع على 7 مجالات و5 مستويات مع عرض المعادلات، التلميح، التحقق الفوري، وشرح الحل الكامل.
            </p>
          </div>

          <div className="grid-4">
            <div className="glass-card" style={{ padding: 16, display: 'grid', gap: 4 }}>
              <span className="text-muted" style={{ fontSize: '0.8rem' }}>إجمالي الأسئلة</span>
              <strong className="mono text-gold" style={{ fontSize: '1.5rem' }}>{total.toLocaleString('en-US')}</strong>
            </div>
            <div className="glass-card" style={{ padding: 16, display: 'grid', gap: 4 }}>
              <span className="text-muted" style={{ fontSize: '0.8rem' }}>الأسئلة المحلولة</span>
              <strong className="mono" style={{ fontSize: '1.5rem' }}>
                {(stats?.totalAttempts ?? 0) + (user ? 0 : Object.keys(graded).length)}
              </strong>
            </div>
            <div className="glass-card" style={{ padding: 16, display: 'grid', gap: 4 }}>
              <span className="text-muted" style={{ fontSize: '0.8rem' }}>نسبة النجاح</span>
              <strong className="mono" style={{ fontSize: '1.5rem', color: 'var(--emerald)' }}>
                {stats && stats.totalAttempts > 0
                  ? `${stats.accuracyPct}%`
                  : Object.keys(graded).length > 0
                    ? `${Math.round((Object.values(graded).filter((g) => g.isCorrect).length / Object.keys(graded).length) * 100)}%`
                    : '0%'}
              </strong>
            </div>
            <div className="glass-card" style={{ padding: 16, display: 'grid', gap: 4 }}>
              <span className="text-muted" style={{ fontSize: '0.8rem' }}>مستوى الطالب • XP</span>
              <strong className="mono text-gold" style={{ fontSize: '1.35rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Flame size={18} aria-hidden="true" />
                <span>L{stats?.studentLevel ?? Math.floor(sessionXp / 150) + 1} • {(stats?.totalXp ?? 0) + (user ? 0 : sessionXp)} XP</span>
              </strong>
            </div>
          </div>
        </div>

        {/* Weakness Analysis Banner if student has logged mistakes */}
        {stats && stats.weakTopics.length > 0 && (
          <div className="glass-panel" style={{ padding: 16, display: 'grid', gap: 8, borderColor: 'var(--border-gold)' }}>
            <strong style={{ fontSize: '0.9rem', color: 'var(--gold)' }}>تحليل نقاط الضعف المقترحة للتدريب الإضافي:</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {stats.weakTopics.map((wt) => (
                <button
                  key={wt.topic}
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setField(wt.field);
                    setQ(wt.topic);
                    setPage(1);
                  }}
                >
                  تدرّب على: {wt.topic} ({wt.wrongCount} أخطاء)
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Filters Bar */}
        <div className="glass-card" style={{ padding: 18, display: 'grid', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
            <div style={{ position: 'relative' }}>
              <label htmlFor="qb-search" className="visually-hidden">ابحث في بنك الأسئلة</label>
              <input
                id="qb-search"
                className="input"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="ابحث بكلمة علمية أو كود السؤال (مثال: PHY-0001)..."
              />
            </div>

            <select
              aria-label="المجال العلمي"
              className="select"
              value={field}
              onChange={(e) => {
                setField(e.target.value);
                setPage(1);
              }}
            >
              {FIELDS.map((f) => (
                <option key={f.key} value={f.key}>{f.label}</option>
              ))}
            </select>

            <select
              aria-label="مستوى الصعوبة"
              className="select"
              value={difficulty}
              onChange={(e) => {
                setDifficulty(e.target.value);
                setPage(1);
              }}
            >
              {DIFFS.map((d) => (
                <option key={d.key} value={d.key}>{d.label}</option>
              ))}
            </select>

            <select
              aria-label="نوع السؤال"
              className="select"
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">جميع الأنواع</option>
              <option value="MCQ">اختيار من متعدد</option>
              <option value="TRUE_FALSE">صواب / خطأ</option>
              <option value="NUMERICAL">مسائل حسابية</option>
              <option value="DERIVATION">اشتقاق رياضي</option>
              <option value="CONCEPTUAL">مفاهيمي</option>
              <option value="REASONING">تفسير علمي</option>
              <option value="EXPERIMENTAL">تحليل تجريبي</option>
              <option value="CRITICAL">تفكير نقدي</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Search size={14} aria-hidden="true" />
              إجمالي الأسئلة المطابقة: <strong className="mono" style={{ color: 'var(--gold)' }}>{total}</strong> سؤال (صفحة {page} من {totalPages})
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronRight size={15} aria-hidden="true" /> السابق
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                التالي <ChevronLeft size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Questions List */}
        {loading ? (
          <div className="glass-card" style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
            جارٍ تحميل صفحة الأسئلة العلمية من قاعدة البيانات...
          </div>
        ) : questions.length === 0 ? (
          <div className="glass-card" style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
            لا توجد أسئلة مطابقة للفلتر المحدد. جرّب توسيع الفلتر أو البحث بكلمة أخرى.
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 18 }}>
            {questions.map((item) => {
              const res = graded[item.id];
              const chosen = selected[item.id];
              return (
                <article key={item.id} className="glass-card" style={{ padding: 22, display: 'grid', gap: 14 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      <span className="badge badge-gold mono">{item.code}</span>
                      <span className="badge">{item.topic}</span>
                      <span className="badge badge-purple mono">{item.difficulty}</span>
                      <span className="badge mono">{item.type}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="mono text-muted" style={{ fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={13} aria-hidden="true" /> {item.estTimeSec}s • +{item.xpValue} XP
                      </span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ minBlockSize: 36, paddingInline: 10 }}
                        onClick={() => handleBookmark(item)}
                        aria-label="حفظ السؤال في مكتبتي"
                      >
                        <Bookmark size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <h2 style={{ fontSize: '1.04rem', fontWeight: 700, lineHeight: 1.7 }}>{item.questionText}</h2>

                  {item.equationLatex && (
                    <div className="glass-panel" style={{ padding: 12, minInlineSize: 0 }}>
                      <div className="text-muted" style={{ fontSize: '0.74rem', marginBlockEnd: 4 }}>المعادلة المرجعية للسؤال:</div>
                      <MathFormula latex={item.equationLatex} />
                    </div>
                  )}

                  <div className="grid-2" style={{ gap: 10 }}>
                    {item.options.map((opt) => {
                      const isPicked = chosen === opt;
                      const isRightOpt = res && opt === res.correctAnswer;
                      const cls = !res
                        ? isPicked
                          ? 'btn btn-primary'
                          : 'btn btn-ghost'
                        : isRightOpt
                          ? 'btn btn-primary'
                          : isPicked && !res.isCorrect
                            ? 'btn btn-danger'
                            : 'btn btn-ghost';
                      return (
                        <button
                          key={opt}
                          type="button"
                          className={cls}
                          style={{ justifyContent: 'flex-start', textAlign: 'start', whiteSpace: 'normal', paddingBlock: 10 }}
                          onClick={() => setSelected((prev) => ({ ...prev, [item.id]: opt }))}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={submittingId === item.id || !chosen}
                      onClick={() => handleSubmit(item)}
                    >
                      {submittingId === item.id ? 'جارٍ التصحيح...' : 'تحقّق من الإجابة'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setHintOpen((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                    >
                      <Lightbulb size={15} aria-hidden="true" />
                      <span>{hintOpen[item.id] ? 'إخفاء التلميح' : 'تلميح واحد'}</span>
                    </button>
                    {!res && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        disabled={!chosen || submittingId === item.id}
                        onClick={() => handleSubmit(item)}
                        title="اختر إجابة أولاً ثم اعرض الحل التفصيلي"
                      >
                        <Eye size={15} aria-hidden="true" />
                        <span>عرض الحل</span>
                      </button>
                    )}
                    <span className="text-muted" style={{ fontSize: '0.78rem', marginInlineStart: 'auto' }}>
                      الوحدة: {item.units} • المرجع: {item.reference}
                    </span>
                  </div>

                  {hintOpen[item.id] && (
                    <div className="glass-panel" style={{ padding: 12, borderColor: 'var(--border-gold)', fontSize: '0.86rem' }}>
                      <strong style={{ color: 'var(--gold)' }}>تلميح: </strong>
                      <span className="text-secondary">{item.hint}</span>
                    </div>
                  )}

                  {res && (
                    <div
                      className="glass-panel"
                      style={{
                        padding: 16,
                        display: 'grid',
                        gap: 10,
                        borderColor: res.isCorrect ? 'var(--emerald)' : 'var(--gold)',
                        background: res.isCorrect ? 'rgba(73, 179, 148, 0.08)' : 'rgba(201, 166, 107, 0.08)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: res.isCorrect ? 'var(--emerald)' : 'var(--gold)' }}>
                        {res.isCorrect ? <CheckCircle2 size={18} aria-hidden="true" /> : <XCircle size={18} aria-hidden="true" />}
                        <span>{res.positiveMessage}</span>
                      </div>
                      {res.equationLatex && <MathFormula latex={res.equationLatex} />}
                      <p style={{ fontSize: '0.9rem' }}><strong>الحل التفصيلي: </strong>{res.detailedSolution}</p>
                      <p className="text-secondary" style={{ fontSize: '0.86rem', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                        <Sparkles size={15} style={{ color: 'var(--gold)', flexShrink: 0, marginBlockStart: 3 }} aria-hidden="true" />
                        <span><strong>التفسير العلمي: </strong>{res.scientificExplanation}</span>
                      </p>
                      {res.recommendedLesson && !res.isCorrect && (
                        <div>
                          <Link href={`/lessons/${res.recommendedLesson.id}`} className="btn btn-secondary btn-sm">
                            درس مقترح للمراجعة: {res.recommendedLesson.titleAr}
                          </Link>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* Bottom Pagination */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12 }}>
          <button type="button" className="btn btn-secondary" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
            <ChevronRight size={16} aria-hidden="true" /> الصفحة السابقة
          </button>
          <span className="mono" style={{ fontSize: '0.9rem', color: 'var(--gold)' }}>
            {page} / {totalPages}
          </span>
          <button type="button" className="btn btn-secondary" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
            الصفحة التالية <ChevronLeft size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
