'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, ClipboardCheck, Clock } from 'lucide-react';
import { useApp } from '@/components/AppProvider';

interface QuizListItem {
  id: string;
  titleAr: string;
  description: string;
  timeLimitMin: number;
  passingScore: number;
  course: { titleAr: string };
  _count: { questions: number; attempts: number };
  attempts?: Array<{ id: string; percentage: number; passed: boolean; completedAt: string }>;
}

export default function QuizzesPage() {
  const { t } = useApp();
  const [quizzes, setQuizzes] = useState<QuizListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/quizzes')
      .then((r) => r.json())
      .then((d) => setQuizzes(d.quizzes || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h1 className="section-title">الاختبارات والتقييم الفيزيائي</h1>
            <p className="section-sub">
              اختبر فهمك للمفاهيم والمعادلات والمسائل الحسابية مع تصحيح فوري وشرح تفصيلي لكل إجابة.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            {t.common.loading}
          </div>
        ) : quizzes.length === 0 ? (
          <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
            لا توجد اختبارات متاحة حالياً.
          </div>
        ) : (
          <div className="grid-2">
            {quizzes.map((quiz) => {
              const best = quiz.attempts?.[0];
              return (
                <article key={quiz.id} className="glass-card glass-card-interactive" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <span className="badge badge-blue">{quiz.course.titleAr}</span>
                    {best && (
                      <span className={`badge ${best.passed ? 'badge-green' : 'badge-amber'}`}>
                        <CheckCircle2 size={13} /> آخر نتيجة: {best.percentage}%
                      </span>
                    )}
                  </div>

                  <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{quiz.titleAr}</h2>
                  <p className="text-secondary" style={{ fontSize: '0.92rem', flex: 1 }}>
                    {quiz.description}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <ClipboardCheck size={15} className="text-electric" /> {quiz._count.questions} أسئلة
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Clock size={15} className="text-electric" /> {quiz.timeLimitMin} دقيقة
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Award size={15} className="text-electric" /> درجة النجاح: {quiz.passingScore}%
                    </span>
                  </div>

                  <div style={{ paddingBlockStart: '0.75rem', borderBlockStart: '1px solid var(--border-subtle)' }}>
                    <Link href={`/quizzes/${quiz.id}`} className="btn btn-primary">
                      {t.common.startQuiz}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
