'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Award, CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { MathFormula } from '@/components/MathFormula';
import { formatDuration } from '@/lib/format';

interface QuizQuestion {
  id: string;
  type: 'MCQ' | 'TRUE_FALSE' | 'NUMERIC';
  prompt: string;
  equationLatex: string;
  options: string[];
  points: number;
}

interface QuizDetail {
  id: string;
  titleAr: string;
  description: string;
  timeLimitMin: number;
  passingScore: number;
  course: { titleAr: string };
  questions: QuizQuestion[];
}

interface GradingResult {
  attempt: { score: number; maxScore: number; percentage: number; passed: boolean };
  passingScore: number;
  breakdown: Array<{
    questionId: string;
    prompt: string;
    equationLatex: string;
    submitted: string;
    correctAnswer: string;
    isCorrect: boolean;
    explanation: string;
    points: number;
    earned: number;
  }>;
}

export default function QuizRunnerPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, notify } = useApp();

  const [quiz, setQuiz] = useState<QuizDetail | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startedAt, setStartedAt] = useState(Date.now());
  const [result, setResult] = useState<GradingResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/quizzes/${params.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.quiz) {
          setQuiz(d.quiz);
          setSecondsLeft(d.quiz.timeLimitMin * 60);
          setStartedAt(Date.now());
        }
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  const submitQuiz = useCallback(async () => {
    if (!quiz || submitting || result) return;
    if (!user) {
      notify('يرجى تسجيل الدخول لإرسال إجاباتك وحفظ النتيجة.', 'info');
      router.push('/login');
      return;
    }
    setSubmitting(true);
    try {
      const timeTakenSec = Math.max(1, Math.floor((Date.now() - startedAt) / 1000));
      const res = await fetch(`/api/quizzes/${quiz.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers, timeTakenSec }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'تعذر تصحيح الاختبار', 'error');
        return;
      }
      setResult(data);
      notify(
        data.attempt.passed
          ? `أحسنت! نجحت بنسبة ${data.attempt.percentage}%`
          : `نتيجتك ${data.attempt.percentage}% — راجع الشرح وحاول مجدداً.`,
        data.attempt.passed ? 'success' : 'info'
      );
    } finally {
      setSubmitting(false);
    }
  }, [quiz, submitting, result, user, notify, router, startedAt, answers]);

  // Countdown timer
  useEffect(() => {
    if (!quiz || result || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timer);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [quiz, result, secondsLeft]);

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            جارٍ تجهيز الاختبار...
          </div>
        </div>
      </section>
    );
  }

  if (!quiz) {
    return (
      <section className="section">
        <div className="container">
          <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
            <h1>الاختبار غير موجود</h1>
            <Link href="/quizzes" className="btn btn-primary" style={{ marginBlockStart: '1rem' }}>
              العودة للاختبارات
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section-tight">
      <div className="container" style={{ maxInlineSize: '900px' }}>
        {/* Header Bar */}
        <div
          className="glass-card"
          style={{
            padding: '1.4rem',
            marginBlockEnd: '1.5rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div>
            <span className="badge badge-blue" style={{ marginBlockEnd: '0.45rem' }}>{quiz.course.titleAr}</span>
            <h1 style={{ fontSize: '1.55rem' }}>{quiz.titleAr}</h1>
          </div>
          {!result && (
            <div
              className="glass-panel mono"
              style={{
                padding: '0.65rem 1.1rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                borderColor: secondsLeft < 60 ? 'var(--crimson)' : 'var(--border-glow)',
                color: secondsLeft < 60 ? '#fca5a5' : 'var(--electric)',
                fontWeight: 700,
                fontSize: '1.05rem',
              }}
            >
              <Clock size={18} />
              <span>{formatDuration(secondsLeft)}</span>
            </div>
          )}
        </div>

        {/* Result Summary + Explanations */}
        {result ? (
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
              <Award
                size={48}
                style={{
                  marginInline: 'auto',
                  marginBlockEnd: '0.75rem',
                  color: result.attempt.passed ? '#10b981' : '#f59e0b',
                }}
              />
              <h2 style={{ fontSize: '1.8rem', marginBlockEnd: '0.4rem' }}>
                {result.attempt.passed ? 'ممتاز! اجتزت الاختبار بنجاح' : 'تحتاج لمراجعة بعض المفاهيم'}
              </h2>
              <p className="mono" style={{ fontSize: '2.1rem', fontWeight: 800, color: 'var(--electric)', marginBlock: '0.5rem' }}>
                {result.attempt.percentage}% ({result.attempt.score} / {result.attempt.maxScore})
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginBlockStart: '1.25rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setResult(null);
                    setAnswers({});
                    setSecondsLeft(quiz.timeLimitMin * 60);
                    setStartedAt(Date.now());
                  }}
                >
                  <RotateCcw size={16} /> إعادة المحاولة
                </button>
                <Link href="/student" className="btn btn-primary">
                  عرض نتائجي في لوحة الطالب
                </Link>
              </div>
            </div>

            <h3 style={{ fontSize: '1.25rem' }}>مراجعة الإجابات والشرح العلمي:</h3>
            {result.breakdown.map((item, idx) => (
              <div
                key={item.questionId}
                className="glass-card"
                style={{
                  padding: '1.35rem',
                  borderColor: item.isCorrect ? 'rgba(16, 185, 129, 0.45)' : 'rgba(239, 68, 68, 0.45)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockEnd: '0.6rem' }}>
                  <span className="badge badge-blue">السؤال {idx + 1}</span>
                  <span className={`badge ${item.isCorrect ? 'badge-green' : 'badge-red'}`}>
                    {item.isCorrect ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                    {item.earned} / {item.points} نقطة
                  </span>
                </div>
                <p style={{ fontWeight: 700, marginBlockEnd: '0.65rem' }}>{item.prompt}</p>
                {item.equationLatex && <MathFormula latex={item.equationLatex} />}
                <div style={{ display: 'grid', gap: '0.35rem', marginBlockStart: '0.85rem', fontSize: '0.92rem' }}>
                  <div>إجابتك: <strong style={{ color: item.isCorrect ? '#6ee7b7' : '#fca5a5' }}>{item.submitted || 'لم تُجب'}</strong></div>
                  <div>الإجابة الصحيحة: <strong style={{ color: '#6ee7b7' }}>{item.correctAnswer}</strong></div>
                  {item.explanation && (
                    <div className="glass-panel" style={{ padding: '0.8rem', marginBlockStart: '0.45rem', color: 'var(--text-secondary)' }}>
                      <strong>الشرح الفيزيائي:</strong> {item.explanation}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitQuiz();
            }}
            style={{ display: 'grid', gap: '1.25rem' }}
          >
            {quiz.questions.map((q, idx) => (
              <fieldset
                key={q.id}
                className="glass-card"
                style={{ padding: '1.5rem', margin: 0, display: 'grid', gap: '0.9rem' }}
              >
                <legend style={{ fontWeight: 800, fontSize: '1.05rem', paddingInline: '0.5rem', color: 'var(--electric)' }}>
                  السؤال {idx + 1} ({q.points} نقطة —{' '}
                  {q.type === 'NUMERIC' ? 'مسألة حسابية' : q.type === 'TRUE_FALSE' ? 'صح / خطأ' : 'اختيار من متعدد'})
                </legend>
                <p style={{ fontSize: '1.05rem', fontWeight: 600 }}>{q.prompt}</p>
                {q.equationLatex && <MathFormula latex={q.equationLatex} />}

                {q.type === 'NUMERIC' ? (
                  <div className="field" style={{ marginBlockEnd: 0 }}>
                    <label htmlFor={`q-${q.id}`}>أدخل القيمة الرقمية الناتجة (استخدم الأرقام الإنجليزية مثل 27 أو 1.5):</label>
                    <input
                      id={`q-${q.id}`}
                      type="text"
                      inputMode="decimal"
                      className="input mono"
                      dir="ltr"
                      value={answers[q.id] || ''}
                      onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder="مثال: 27"
                    />
                  </div>
                ) : (
                  <div style={{ display: 'grid', gap: '0.6rem' }}>
                    {q.options.map((opt) => {
                      const checked = answers[q.id] === opt;
                      return (
                        <label
                          key={opt}
                          className="glass-panel"
                          style={{
                            padding: '0.85rem 1rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            cursor: 'pointer',
                            borderColor: checked ? 'var(--electric)' : undefined,
                            background: checked ? 'rgba(56, 189, 248, 0.14)' : undefined,
                          }}
                        >
                          <input
                            type="radio"
                            name={`q-${q.id}`}
                            value={opt}
                            checked={checked}
                            onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                            style={{ accentColor: '#38bdf8', inlineSize: 18, blockSize: 18 }}
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </fieldset>
            ))}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <span className="text-muted">
                تمت الإجابة على {Object.keys(answers).filter((k) => answers[k]).length} من {quiz.questions.length} أسئلة
              </span>
              <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                {submitting ? 'جارٍ التصحيح...' : 'إرسال الإجابات وعرض النتيجة'}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
