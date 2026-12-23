'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  Eye,
  FileText,
  Heart,
  HelpCircle,
  Layers,
  Lightbulb,
  NotebookPen,
  Play,
  Sparkles,
  User,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { SmartVideoPlayer } from '@/components/SmartVideoPlayer';
import { MathFormula } from '@/components/MathFormula';
import { formatDuration } from '@/lib/format';

interface VideoPartItem {
  id: string;
  titleAr: string;
  summary: string;
  startSec: number;
  endSec: number;
  sortOrder: number;
}

interface LessonData {
  id: string;
  titleAr: string;
  description: string;
  summary: string;
  teacherNotes: string;
  equationLatex: string;
  difficulty: string;
  term: string;
  isFree: boolean;
  viewCount: number;
  durationSec: number;
  course: {
    id: string;
    slug: string;
    titleAr: string;
    teacher: { user: { name: string } };
  };
  unit: { titleAr: string };
  video: {
    id: string;
    provider: string;
    sourceUrl: string;
    sourcesJson: string;
    thumbnailUrl: string | null;
    captionsUrl: string | null;
    durationSec: number;
  } | null;
  parts: VideoPartItem[];
  resources: Array<{ id: string; titleAr: string; category: string; fileName: string }>;
  quizzes: Array<{ id: string; titleAr: string; timeLimitMin: number }>;
}

interface PlaylistItem {
  id: string;
  titleAr: string;
  durationSec: number;
  isFree: boolean;
  unit: { titleAr: string };
  _count?: { parts: number };
}

type ClassroomTab =
  | 'explanation'
  | 'summary'
  | 'equations'
  | 'examples'
  | 'files'
  | 'comprehension'
  | 'challenge';

const LEVEL_NAMES: Record<string, string> = {
  BEGINNER: 'LEVEL 01 — أساسي',
  INTERMEDIATE: 'LEVEL 02 — متوسط',
  ADVANCED: 'LEVEL 03 — متقدم',
  EXPERT: 'LEVEL 04 — متخصص',
};

export default function LessonPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, notify } = useApp();

  const startFromQuery = Number(searchParams.get('t') || '0');

  const [lesson, setLesson] = useState<LessonData | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [initialPos, setInitialPos] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [currentPlaySec, setCurrentPlaySec] = useState(0);
  const [seekRequest, setSeekRequest] = useState<{ sec: number; nonce: number } | null>(null);
  const [partQuery, setPartQuery] = useState('');
  const [playlist, setPlaylist] = useState<PlaylistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ClassroomTab>('explanation');

  // Personal Student Notes (localStorage per lesson)
  const [studentNotes, setStudentNotes] = useState('');
  const [notesSavedAt, setNotesSavedAt] = useState('');

  // Comprehension & Challenge interactive state
  const [compChoice, setCompChoice] = useState<number | null>(null);
  const [challengeStage, setChallengeStage] = useState(0);

  const loadLesson = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/lessons/${params.id}`, { cache: 'no-store' });
      if (!res.ok) {
        setLesson(null);
        return;
      }
      const data = await res.json();
      setLesson(data.lesson);
      setIsFavorite(Boolean(data.isFavorite));
      setIsCompleted(Boolean(data.watchProgress?.completed));
      const resumePos = startFromQuery > 0 ? startFromQuery : data.watchProgress?.positionSec || 0;
      setInitialPos(resumePos);
      setCurrentPlaySec(resumePos);
      setPlaylist(data.playlist || []);
    } finally {
      setLoading(false);
    }
  }, [params.id, startFromQuery]);

  useEffect(() => {
    loadLesson();
  }, [loadLesson]);

  useEffect(() => {
    if (typeof window === 'undefined' || !params.id) return;
    try {
      const saved = window.localStorage.getItem(`pu_notes_${params.id}`);
      if (saved) setStudentNotes(saved);
    } catch {
      // ignore
    }
  }, [params.id]);

  const saveNotes = (val: string) => {
    setStudentNotes(val);
    try {
      window.localStorage.setItem(`pu_notes_${params.id}`, val);
      setNotesSavedAt(new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }));
    } catch {
      // ignore
    }
  };

  const insertTimestampNote = () => {
    const stamp = `[${formatDuration(currentPlaySec)}] `;
    saveNotes(studentNotes ? `${studentNotes}\n${stamp}` : stamp);
  };

  const toggleFavorite = async () => {
    if (!user) {
      notify('يرجى تسجيل الدخول لإضافة الدرس للمفضلة', 'info');
      router.push('/login');
      return;
    }
    if (!lesson) return;
    const res = await fetch('/api/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lessonId: lesson.id }),
    });
    if (res.ok) {
      const data = await res.json();
      setIsFavorite(data.isFavorite);
      notify(data.isFavorite ? 'تمت إضافة الدرس إلى المفضلة' : 'تمت إزالة الدرس من المفضلة', 'success');
    }
  };

  const filteredParts = useMemo(() => {
    if (!lesson?.parts) return [];
    const q = partQuery.trim().toLowerCase();
    if (!q) return lesson.parts;
    return lesson.parts.filter(
      (p) => p.titleAr.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q)
    );
  }, [lesson, partQuery]);

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <div className="glass-card" style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
            جارٍ تحميل قاعة الدرس العلمية...
          </div>
        </div>
      </section>
    );
  }

  if (!lesson) {
    return (
      <section className="section">
        <div className="container">
          <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
            <h1>الدرس غير موجود</h1>
            <Link href="/videos" className="btn btn-primary" style={{ marginBlockStart: 16 }}>
              العودة إلى الفيديوهات
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const currentIdx = playlist.findIndex((p) => p.id === lesson.id);
  const nextLesson = currentIdx >= 0 && currentIdx < playlist.length - 1 ? playlist[currentIdx + 1] : null;

  const CLASSROOM_TABS: Array<{ id: ClassroomTab; label: string }> = [
    { id: 'explanation', label: '1. شرح الدرس' },
    { id: 'summary', label: '2. الملخص العلمي' },
    { id: 'equations', label: '3. القوانين والمعادلات' },
    { id: 'examples', label: '4. الأمثلة المحلولة' },
    { id: 'files', label: `5. الملفات المرفقة (${lesson.resources.length})` },
    { id: 'comprehension', label: '6. أسئلة الفهم' },
    { id: 'challenge', label: '7. أسئلة التحدي' },
  ];

  return (
    <section className="section-tight">
      <div className="container" style={{ display: 'grid', gap: 20 }}>
        {/* Top Classroom Bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <Link
            href={`/courses/${lesson.course.slug}`}
            className="btn btn-ghost btn-sm"
            style={{ whiteSpace: 'normal', maxInlineSize: '100%', textAlign: 'start', lineHeight: 1.35 }}
          >
            <ArrowRight size={16} style={{ flexShrink: 0 }} aria-hidden="true" />
            <span>{lesson.course.titleAr}</span>
          </Link>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {initialPos > 2 && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setSeekRequest({ sec: initialPos, nonce: Date.now() })}
              >
                <Play size={15} aria-hidden="true" />
                <span>استكمال المشاهدة ({formatDuration(initialPos)})</span>
              </button>
            )}
            <button
              type="button"
              className={`btn btn-sm ${isFavorite ? 'btn-primary' : 'btn-secondary'}`}
              onClick={toggleFavorite}
            >
              <Heart size={15} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
              <span>{isFavorite ? 'في المفضلة' : 'حفظ بالمفضلة'}</span>
            </button>
            {nextLesson && (
              <Link href={`/lessons/${nextLesson.id}`} className="btn btn-ghost btn-sm">
                <span>الدرس التالي</span>
              </Link>
            )}
          </div>
        </div>

        <div className="lesson-layout">
          {/* MAIN CLASSROOM COLUMN */}
          <div style={{ display: 'grid', gap: 20, minInlineSize: 0 }}>
            {lesson.video && (
              <SmartVideoPlayer
                lessonId={lesson.id}
                videoId={lesson.video.id}
                provider={lesson.video.provider}
                sourceUrl={lesson.video.sourceUrl}
                sourcesJson={lesson.video.sourcesJson}
                thumbnailUrl={lesson.video.thumbnailUrl}
                captionsUrl={lesson.video.captionsUrl}
                initialPositionSec={initialPos}
                seekRequest={seekRequest}
                onTimeChange={setCurrentPlaySec}
              />
            )}

            {/* Lesson Meta Header */}
            <div className="glass-card" style={{ padding: 22, display: 'grid', gap: 12 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                <span className="badge badge-gold mono">{LEVEL_NAMES[lesson.difficulty] || lesson.difficulty}</span>
                <span className="badge">{lesson.unit.titleAr}</span>
                <span className="badge badge-green">مجاني 100%</span>
                {isCompleted && (
                  <span className="badge badge-green">
                    <CheckCircle2 size={13} aria-hidden="true" /> مكتمل
                  </span>
                )}
              </div>

              <h1 style={{ fontSize: 'clamp(1.35rem, 2.5vw, 1.9rem)', fontWeight: 800 }}>{lesson.titleAr}</h1>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-primary)', fontWeight: 600 }}>
                  <User size={15} style={{ color: 'var(--gold)' }} aria-hidden="true" />
                  {lesson.course.teacher.user.name}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Clock size={15} aria-hidden="true" /> المدة: {formatDuration(lesson.durationSec)}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Eye size={15} aria-hidden="true" /> {lesson.viewCount} مشاهدة
                </span>
              </div>

              <p className="text-secondary" style={{ lineHeight: 1.8 }}>{lesson.description}</p>
            </div>

            {/* 7 Structured Classroom Tabs Below Video */}
            <div className="glass-card" style={{ padding: 20, display: 'grid', gap: 18 }}>
              <div role="tablist" aria-label="أقسام الدرس العلمي" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {CLASSROOM_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === t.id}
                    className={`btn btn-sm ${activeTab === t.id ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => setActiveTab(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Tab 1: Explanation + Searchable Video Chapters */}
              {activeTab === 'explanation' && (
                <div style={{ display: 'grid', gap: 14 }}>
                  <p className="text-secondary" style={{ lineHeight: 1.85 }}>{lesson.description}</p>
                  {lesson.parts && lesson.parts.length > 0 && (
                    <div style={{ display: 'grid', gap: 10, paddingBlockStart: 12, borderBlockStart: '1px solid var(--border-subtle)' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                        <h2 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 6, color: 'var(--gold)' }}>
                          <Layers size={18} aria-hidden="true" /> أجزاء شرح هذا الفيديو ({lesson.parts.length})
                        </h2>
                        <input
                          type="search"
                          className="input"
                          style={{ maxInlineSize: 290, minBlockSize: 40, fontSize: '0.86rem' }}
                          placeholder="ابحث داخل أجزاء هذا الدرس..."
                          value={partQuery}
                          onChange={(e) => setPartQuery(e.target.value)}
                          aria-label="ابحث داخل أجزاء الدرس"
                        />
                      </div>
                      <div style={{ display: 'grid', gap: 8 }}>
                        {filteredParts.map((part) => {
                          const isPlayingPart =
                            currentPlaySec >= part.startSec &&
                            (part.endSec <= part.startSec || currentPlaySec < part.endSec);
                          return (
                            <button
                              key={part.id}
                              type="button"
                              className={`part-chip ${isPlayingPart ? 'part-chip-active' : ''}`}
                              onClick={() => setSeekRequest({ sec: part.startSec, nonce: Date.now() })}
                            >
                              <div style={{ minInlineSize: 0 }}>
                                <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{part.titleAr}</div>
                                {part.summary && (
                                  <div className="text-muted" style={{ fontSize: '0.82rem', marginBlockStart: 3 }}>
                                    {part.summary}
                                  </div>
                                )}
                              </div>
                              <span className="badge badge-gold mono" style={{ flexShrink: 0 }}>
                                ▶ {formatDuration(part.startSec)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Scientific Summary & Professor Notes */}
              {activeTab === 'summary' && (
                <div style={{ display: 'grid', gap: 14 }}>
                  <div className="glass-panel" style={{ padding: 16 }}>
                    <h2 style={{ fontSize: '1rem', color: 'var(--gold)', marginBlockEnd: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <BookOpen size={17} aria-hidden="true" /> الملخص العلمي المركز
                    </h2>
                    <p className="text-secondary" style={{ lineHeight: 1.85 }}>
                      {lesson.summary || lesson.description}
                    </p>
                  </div>
                  {lesson.teacherNotes && (
                    <div className="glass-panel" style={{ padding: 16, borderColor: 'var(--border-gold)' }}>
                      <h3 style={{ fontSize: '0.96rem', color: 'var(--gold)', marginBlockEnd: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Sparkles size={16} aria-hidden="true" /> ملاحظات الأستاذ {lesson.course.teacher.user.name}
                      </h3>
                      <p className="text-secondary" style={{ lineHeight: 1.8 }}>{lesson.teacherNotes}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Laws & KaTeX Equations */}
              {activeTab === 'equations' && (
                <div style={{ display: 'grid', gap: 12 }}>
                  <h2 style={{ fontSize: '1.05rem', color: 'var(--gold)' }}>القوانين والمعادلات الأساسية في هذا الدرس</h2>
                  {lesson.equationLatex ? (
                    <MathFormula latex={lesson.equationLatex} />
                  ) : (
                    <p className="text-muted">لا توجد معادلة مسجلة منفصلة لهذا الدرس.</p>
                  )}
                  <div className="glass-panel" style={{ padding: 14, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    تُعرض جميع المعادلات بدقة رياضية كاملة باستخدام KaTeX مع احترام رموز الوحدات الدولية SI.
                  </div>
                </div>
              )}

              {/* Tab 4: Worked Examples */}
              {activeTab === 'examples' && (
                <div className="glass-panel" style={{ padding: 18, display: 'grid', gap: 12 }}>
                  <h2 style={{ fontSize: '1.04rem', color: 'var(--gold)' }}>مثال تطبيقي محلول خطوة بخطوة</h2>
                  <p className="text-secondary" style={{ fontSize: '0.92rem' }}>
                    تطبيق مباشر على المعادلة التأسيسية للدرس مع التحقق من تجانس الوحدات الفيزيائية:
                  </p>
                  {lesson.equationLatex && <MathFormula latex={lesson.equationLatex} />}
                  <ol style={{ margin: 0, paddingInlineStart: 20, display: 'grid', gap: 6, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    <li>حدّد الكميات المعطاة وحوّلها جميعاً إلى النظام الدولي للوحدات (SI).</li>
                    <li>اكتب القانون الفيزيائي بصيغته الرمزية قبل التعويض الرقمي لتقليل الأخطاء.</li>
                    <li>تحقّق من التحليل البُعدي للناتج وتأكّد من معقولية المرتبة المقدارية للحل.</li>
                  </ol>
                </div>
              )}

              {/* Tab 5: Attached PDFs & Quizzes */}
              {activeTab === 'files' && (
                <div style={{ display: 'grid', gap: 12 }}>
                  {lesson.resources.length === 0 ? (
                    <p className="text-muted">لا توجد ملفات PDF مرفقة بهذا الدرس حالياً.</p>
                  ) : (
                    lesson.resources.map((res) => (
                      <div key={res.id} className="glass-panel" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <FileText size={19} style={{ color: 'var(--gold)' }} aria-hidden="true" />
                          <div>
                            <div style={{ fontWeight: 700 }}>{res.titleAr}</div>
                            <div className="text-muted mono" style={{ fontSize: '0.78rem' }}>{res.fileName}</div>
                          </div>
                        </div>
                        <a href={`/api/resources/${res.id}/download`} className="btn btn-secondary btn-sm">
                          <Download size={15} aria-hidden="true" /> تنزيل PDF
                        </a>
                      </div>
                    ))
                  )}
                  {lesson.quizzes.length > 0 && (
                    <div style={{ display: 'grid', gap: 8, paddingBlockStart: 8 }}>
                      <h3 style={{ fontSize: '0.96rem', color: 'var(--gold)' }}>الاختبارات المرتبطة بالدرس</h3>
                      {lesson.quizzes.map((qz) => (
                        <Link key={qz.id} href={`/quizzes/${qz.id}`} className="btn btn-primary btn-sm" style={{ justifySelf: 'start' }}>
                          <ClipboardCheck size={16} aria-hidden="true" />
                          <span>{qz.titleAr} ({qz.timeLimitMin} دقيقة)</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 6: Quick Comprehension Check */}
              {activeTab === 'comprehension' && (
                <div className="glass-panel" style={{ padding: 18, display: 'grid', gap: 12 }}>
                  <h2 style={{ fontSize: '1.04rem', color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <HelpCircle size={17} aria-hidden="true" /> سؤال فهم سريع
                  </h2>
                  <p style={{ fontWeight: 600 }}>
                    ما هي الخطوة الأهم للتحقق من صحة أي اشتقاق أو قانون فيزيائي قبل التعويض الرقمي؟
                  </p>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {[
                      'التحقق من تجانس الأبعاد الفيزيائية (التحليل البُعدي) لطرفي المعادلة وفحص الحالات الحدية.',
                      'التعويض بأرقام عشوائية مباشرة دون وحدات قياس.',
                      'تجاهل إشارات المتجهات والاتجاهات الهندسية.',
                    ].map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        className={`part-chip ${compChoice === idx ? 'part-chip-active' : ''}`}
                        onClick={() => setCompChoice(idx)}
                      >
                        <span>{opt}</span>
                      </button>
                    ))}
                  </div>
                  {compChoice !== null && (
                    <div
                      role="status"
                      className="glass-panel"
                      style={{
                        padding: 12,
                        borderColor: compChoice === 0 ? 'var(--emerald)' : 'var(--crimson)',
                        color: compChoice === 0 ? 'var(--emerald)' : 'var(--crimson)',
                        fontWeight: 700,
                      }}
                    >
                      {compChoice === 0
                        ? '✓ إجابة صحيحة! التحليل البُعدي وفحص الحالات الحدية يضمنان سلامة البنية الفيزيائية للقانون.'
                        : '✗ راجع المبدأ العلمي: التحليل البُعدي وفحص الحالات الحدية هما المعيار الأساسي للتحقق قبل التعويض.'}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 7: Challenge Problem (Progressive Hints) */}
              {activeTab === 'challenge' && (
                <div className="glass-panel" style={{ padding: 18, display: 'grid', gap: 12 }}>
                  <span className="badge badge-gold" style={{ justifySelf: 'start' }}>تحدي علمي — بدون كشف فوري للإجابة</span>
                  <p style={{ fontWeight: 700, lineHeight: 1.7 }}>
                    كيف يتغير سلوك النظام الفيزيائي في هذا الدرس عند مضاعفة المتغير المستقل إلى الضعف؟ استخدم المعادلة الأساسية لإثبات النسبة الرياضية.
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setChallengeStage((s) => Math.max(s, 1))}>
                      <Lightbulb size={15} aria-hidden="true" /> تلميح أول
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setChallengeStage((s) => Math.max(s, 2))}>
                      تلميح ثانٍ
                    </button>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setChallengeStage(3)}>
                      إظهار منهج الحل
                    </button>
                  </div>
                  {challengeStage >= 1 && (
                    <p className="text-secondary" style={{ fontSize: '0.88rem' }}>
                      <strong>تلميح 1:</strong> اكتب النسبة بين الحالة الجديدة والحالة الأصلية لاختصار جميع الثوابت الفيزيائية.
                    </p>
                  )}
                  {challengeStage >= 2 && (
                    <p className="text-secondary" style={{ fontSize: '0.88rem' }}>
                      <strong>تلميح 2:</strong> لاحظ أسّ المتغير في المعادلة (خطي، تربيعي، أم عكسي تربيعي)؛ فالمضاعفة ترفع الناتج بمقدار 2ⁿ.
                    </p>
                  )}
                  {challengeStage >= 3 && (
                    <div className="glass-panel" style={{ padding: 12, borderColor: 'var(--emerald)', fontSize: '0.88rem' }}>
                      <strong>منهج الحل الكامل:</strong> بتكوين النسبة القياسية (Scaling Ratio) تتحول المسألة إلى تناسب بُعدي مباشر يكشف حساسية النظام الفيزيائي لأي تغير في المدخلات، ويمكنك التعمق أكثر في بنك الأسئلة العميقة ضمن صفحة استكشف العلوم.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Personal Student Notes Widget */}
            <div className="glass-card" style={{ padding: 20, display: 'grid', gap: 12 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <h2 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <NotebookPen size={18} style={{ color: 'var(--gold)' }} aria-hidden="true" />
                  <span>ملاحظاتي الشخصية على هذا الدرس</span>
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {notesSavedAt && (
                    <span className="text-muted" style={{ fontSize: '0.78rem' }}>
                      حُفظ تلقائياً ({notesSavedAt})
                    </span>
                  )}
                  <button type="button" className="btn btn-secondary btn-sm" onClick={insertTimestampNote}>
                    + إدراج توقيت ({formatDuration(currentPlaySec)})
                  </button>
                </div>
              </div>
              <label htmlFor="personal-lesson-notes" className="visually-hidden">
                اكتب ملاحظاتك الشخصية
              </label>
              <textarea
                id="personal-lesson-notes"
                className="textarea"
                value={studentNotes}
                onChange={(e) => saveNotes(e.target.value)}
                placeholder="دوّن استنتاجاتك، القوانين المهمة، أو الأسئلة التي تريد مراجعتها هنا — تُحفظ ملاحظاتك تلقائياً على جهازك..."
              />
            </div>
          </div>

          {/* SIDEBAR: UNIT PLAYLIST & COMPLETION STATUS */}
          <aside className="glass-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>قائمة دروس الوحدة والدورة</h2>
              <span className="badge mono">{playlist.length} درس</span>
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              {playlist.map((item, idx) => {
                const isCurrent = item.id === lesson.id;
                const isPast = currentIdx >= 0 && idx < currentIdx;
                return (
                  <Link
                    key={item.id}
                    href={`/lessons/${item.id}`}
                    className={`part-chip ${isCurrent ? 'part-chip-active' : ''}`}
                    style={{ alignItems: 'center' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minInlineSize: 0 }}>
                      {isCurrent ? (
                        <Play size={15} style={{ color: 'var(--gold)', flexShrink: 0 }} aria-hidden="true" />
                      ) : isPast ? (
                        <CheckCircle2 size={15} style={{ color: 'var(--emerald)', flexShrink: 0 }} aria-hidden="true" />
                      ) : (
                        <span className="mono text-muted" style={{ fontSize: '0.78rem', flexShrink: 0 }}>
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      )}
                      <div style={{ minInlineSize: 0 }}>
                        <div style={{ fontWeight: isCurrent ? 800 : 600, fontSize: '0.88rem', lineHeight: 1.4 }}>
                          {item.titleAr}
                        </div>
                        <div className="text-muted" style={{ fontSize: '0.75rem', marginBlockStart: 2 }}>
                          {item.unit.titleAr} • {formatDuration(item.durationSec)}
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
