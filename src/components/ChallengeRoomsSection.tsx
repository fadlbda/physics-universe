'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, Flame, FlaskConical, Lightbulb, Play, Sparkles, Trophy, XCircle } from 'lucide-react';
import { MathFormula } from './MathFormula';

interface ChallengeRoom {
  id: string;
  badge: string;
  title: string;
  accent: string;
  miniLesson: string;
  equation: string;
  question: string;
  options: string[];
  correctIdx: number;
  singleHint: string;
  solutionSteps: string[];
  positivePraise: string;
  xp: number;
  labHref: string;
  quizHref: string;
}

const CHALLENGE_ROOMS: ChallengeRoom[] = [
  {
    id: 'dark-cosmos',
    badge: 'غرفة التحدي 01 • الكونيات',
    title: 'غرفة تحدي الطاقة المظلمة والمادة المظلمة',
    accent: 'var(--violet-2050)',
    miniLesson:
      'المادة العادية تمثل 5% فقط من محتوى الكون، بينما تشكّل المادة المظلمة 27% (تحفظ تماسك المجرات) والطاقة المظلمة 68% (تسرّع توسّع الزمكان عبر الثابت الكوني Λ).',
    equation: 'H^2 = \\frac{8\\pi G}{3}\\rho + \\frac{\\Lambda c^2}{3}',
    question: 'ما الدليل الفيزيائي الأبرز الذي كشفته فيرا روبن لإثبات وجود هالة المادة المظلمة حول المجرات؟',
    options: [
      'بقاء السرعة المدارية للنجوم البعيدة ثابتة تقريباً بدل تناقصها',
      'توقف دوران النجوم في أطراف المجرات تماماً',
      'انخفاض سرعة الضوء داخل الفراغ بين المجرات',
    ],
    correctIdx: 0,
    singleHint: 'قارن بين تنبؤ نيوتن للكتلة المرئية v ∝ 1/√r وبين السرعة المرصودة فعلياً في أطراف المجرة.',
    solutionSteps: [
      'وفق الجاذبية للكتلة المرئية فقط، يفترض أن تتناقص السرعة المدارية كلما ابتعدنا عن مركز المجرة.',
      'أظهرت الأرصاد بقاء v(r) ≈ const مما يفرض نمو الكتلة المتراكمة M(r) ∝ r بفضل هالة المادة المظلمة.',
    ],
    positivePraise: 'مذهل يا بطل الكونيات! تحليلك الفيزيائي دقيق جداً — استمر في استكشاف أسرار الكون!',
    xp: 120,
    labHref: '/lab',
    quizHref: '/quizzes',
  },
  {
    id: 'quantum-atoms',
    badge: 'غرفة التحدي 02 • الكم والذرات 3D',
    title: 'غرفة تحدي ميكانيكا الكم والذرات الكيميائية 3D',
    accent: 'var(--cyan-2050)',
    miniLesson:
      'في ميكانيكا الكم لا يدور الإلكترون في مسار كلاسيكي ثابت، بل يوجد كسحابة احتمالية |ψ|² تحكمها معادلة شرودنغر ومبدأ عدم اليقين لهايزنبرغ.',
    equation: 'i\\hbar\\frac{\\partial \\psi}{\\partial t} = \\hat{H}\\psi,\\quad \\Delta x\\,\\Delta p \\ge \\frac{\\hbar}{2}',
    question: 'لماذا لا يستطيع الإلكترون داخل الذرة أن يفقد كل طاقته ويسقط ساكناً داخل النواة؟',
    options: [
      'لأن حصر الإلكترون في حيز ضيق جداً يرفع عدم يقين زخمه وطاقته الحركية وفق هايزنبرغ',
      'لأن النواة لا تحمل شحنة كهربائية تجذب الإلكترون',
      'لأن سرعة الإلكترون تتجاوز سرعة الضوء دائماً',
    ],
    correctIdx: 0,
    singleHint: 'تذكّر العلاقة العكسية بين دقة تحديد الموقع Δx وبين عدم اليقين في الزخم Δp.',
    solutionSteps: [
      'إذا انحصر الإلكترون داخل نصف قطر النواة الصغير جداً (Δx → 0)، يرتفع Δp ≥ ℏ/(2Δx) بشكل هائل.',
      'لذلك تفرض ميكانيكا الكم طاقة حالة أرضية موجبة تحمي استقرار الذرات والمادة الكيميائية كلها!',
    ],
    positivePraise: 'إجابة كمومية عبقرية! فهمك لمبدأ هايزنبرغ واستقرار الذرة رائع بحق!',
    xp: 140,
    labHref: '/lab',
    quizHref: '/quizzes',
  },
  {
    id: 'light-relativity',
    badge: 'غرفة التحدي 03 • النسبية والضوء',
    title: 'غرفة تحدي سرعة الضوء والنسبية الخاصة',
    accent: 'var(--gold)',
    miniLesson:
      'سرعة الضوء في الفراغ ثابت مطلق c = 299,792,458 m/s لكل المراقبين، وكلما اقتربت سرعة جسم من c تمدد زمنه وفق معامل لورنتز γ.',
    equation: '\\gamma = \\frac{1}{\\sqrt{1 - v^2/c^2}},\\quad \\Delta t = \\gamma\\,\\Delta\\tau',
    question: 'إذا انطلق ضوء من الشمس نحو الأرض (1 AU)، فكم يستغرق تقريباً للوصول إلينا؟',
    options: [
      'نحو 8 دقائق و20 ثانية',
      'نحو ثانية واحدة فقط',
      'نحو ساعتين كاملتين',
    ],
    correctIdx: 0,
    singleHint: 'اقسم المسافة المتوسطة 1.496×10¹¹ متر على سرعة الضوء 3×10⁸ م/ث ثم حوّل الثواني إلى دقائق.',
    solutionSteps: [
      't = d / c = 1.496 × 10¹¹ / 2.998 × 10⁸ ≈ 499 ثانية.',
      'بقسمة 499 ثانية على 60 نحصل على 8 دقائق و19 ثانية (تقريباً 8 دقائق و20 ثانية).',
    ],
    positivePraise: 'رائع جداً! حساباتك الفلكية دقيقة بسرعة الضوء — واصل التقدم!',
    xp: 110,
    labHref: '/lab',
    quizHref: '/quizzes',
  },
  {
    id: 'mechanics-gears',
    badge: 'غرفة التحدي 04 • الميكانيكا والجاذبية',
    title: 'غرفة تحدي الميكانيكا الدقيقة والتروس والجاذبية',
    accent: 'var(--aurora-teal)',
    miniLesson:
      'في الأنظمة الميكانيكية والتروس الدقيقة، تتناسب القدرة المنقولة طردياً مع العزم والسرعة الزاوية P = τ·ω، فتضاعف التروس العزم بنسبة عكسية للسرعة.',
    equation: '\\frac{\\tau_2}{\\tau_1} = \\frac{\\omega_1}{\\omega_2} = \\frac{N_2}{N_1},\\quad v_e = \\sqrt{\\frac{2GM}{R}}',
    question: 'إذا دار ترس قائد له 20 سناً بسرعة 600 rpm ليدير ترساً منقاداً له 60 سناً، فكم تكون سرعة الترس المنقاد؟',
    options: [
      '200 rpm مع تضاعف العزم 3 مرات',
      '1800 rpm مع تضاعف العزم 3 مرات',
      '600 rpm دون أي تغير في العزم',
    ],
    correctIdx: 0,
    singleHint: 'احسب نسبة التروس N₂ / N₁ = 60 / 20 = 3، ثم اقسم السرعة الزاوية عليها.',
    solutionSteps: [
      'نسبة التخفيض الميكانيكية هي i = 60 / 20 = 3.',
      'تقل السرعة الزاوية 3 مرات: ω₂ = 600 / 3 = 200 rpm، بينما يتضاعف العزم الدوراني 3 مرات لحفظ القدرة.',
    ],
    positivePraise: 'إتقان هندسي وميكانيكي ممتاز! أنت تفكر كفيزيائي ومهندس محترف!',
    xp: 130,
    labHref: '/lab',
    quizHref: '/quizzes',
  },
];

export function ChallengeRoomsSection() {
  const [activeId, setActiveId] = useState(CHALLENGE_ROOMS[0].id);
  const [selectedOpt, setSelectedOpt] = useState<Record<string, number>>({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});
  const [solvedIds, setSolvedIds] = useState<Record<string, boolean>>({});

  const room = CHALLENGE_ROOMS.find((r) => r.id === activeId) || CHALLENGE_ROOMS[0];
  const picked = selectedOpt[room.id];
  const hasAnswered = picked !== undefined;
  const isCorrect = picked === room.correctIdx;

  const totalXp = CHALLENGE_ROOMS.reduce((acc, r) => acc + (solvedIds[r.id] ? r.xp : 0), 0);
  const solvedCount = Object.values(solvedIds).filter(Boolean).length;

  const handlePick = (idx: number) => {
    setSelectedOpt((prev) => ({ ...prev, [room.id]: idx }));
    if (idx === room.correctIdx) {
      setSolvedIds((prev) => ({ ...prev, [room.id]: true }));
    }
  };

  return (
    <section className="section" id="challenge-rooms">
      <div className="container" style={{ display: 'grid', gap: 20 }}>
        <div className="section-header" style={{ marginBlockEnd: 0 }}>
          <div>
            <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
              <Trophy size={14} aria-hidden="true" />
              <span>غرف التحديات العلمية والدروس السريعة • حماس وتفاعل فوري</span>
            </span>
            <h2 className="section-title">غرف التحديات واللابات والحلول التفاعلية</h2>
            <p className="section-sub">
              ادخل أي غرفة تحدٍّ علمية: اقرأ خلاصة الدرس والمعادلة، اختبر فهمك فوراً، واحصل على تشجيع إيجابي ونقاط تميّز وحل مفصّل خطوة بخطوة.
            </p>
          </div>

          <div
            className="glass-panel"
            style={{
              padding: '10px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              borderColor: 'var(--border-gold)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Flame size={18} style={{ color: 'var(--gold)' }} aria-hidden="true" />
              <strong className="mono" style={{ fontSize: '1.05rem', color: 'var(--gold)' }}>
                {totalXp} XP
              </strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', color: 'var(--aurora-teal)' }}>
              <Award size={17} aria-hidden="true" />
              <span>{solvedCount} / {CHALLENGE_ROOMS.length} غرف مكتملة</span>
            </div>
          </div>
        </div>

        {/* Room Selector Buttons */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {CHALLENGE_ROOMS.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`btn btn-sm ${r.id === room.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveId(r.id)}
            >
              <span>{r.title.replace('غرفة تحدي ', '')}</span>
              {solvedIds[r.id] && <CheckCircle2 size={15} aria-hidden="true" />}
            </button>
          ))}
        </div>

        {/* Active Challenge Room Card */}
        <div
          className="glass-card"
          style={{ padding: 24, display: 'grid', gap: 18, borderBlockStart: `3px solid ${room.accent}` }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <div>
              <span className="badge badge-purple">{room.badge}</span>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBlockStart: 8 }}>{room.title}</h3>
            </div>
            <span className="badge badge-gold mono">+{room.xp} XP</span>
          </div>

          {/* Mini Lesson + Equation */}
          <div className="grid-2" style={{ gap: 14, alignItems: 'center' }}>
            <div className="glass-panel" style={{ padding: 16, display: 'grid', gap: 8 }}>
              <strong style={{ fontSize: '0.86rem', color: 'var(--cyan-2050)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={15} aria-hidden="true" />
                <span>ملخص الدرس السريع قبل التحدي:</span>
              </strong>
              <p className="text-secondary" style={{ fontSize: '0.9rem', lineHeight: 1.75 }}>
                {room.miniLesson}
              </p>
            </div>
            <div className="glass-panel" style={{ padding: 16, display: 'grid', gap: 8 }}>
              <strong style={{ fontSize: '0.86rem', color: 'var(--gold)' }}>القانون الأساسي للغرفة:</strong>
              <MathFormula latex={room.equation} />
            </div>
          </div>

          {/* Interactive Challenge Question */}
          <div className="glass-panel" style={{ padding: 18, display: 'grid', gap: 14 }}>
            <div style={{ fontWeight: 800, fontSize: '1.02rem' }}>{room.question}</div>

            <div style={{ display: 'grid', gap: 10 }}>
              {room.options.map((opt, idx) => {
                const isSelected = picked === idx;
                const btnClass = !hasAnswered
                  ? 'btn btn-ghost'
                  : idx === room.correctIdx
                    ? 'btn btn-primary'
                    : isSelected
                      ? 'btn btn-danger'
                      : 'btn btn-ghost';
                return (
                  <button
                    key={opt}
                    type="button"
                    className={btnClass}
                    style={{ justifyContent: 'flex-start', textAlign: 'start', whiteSpace: 'normal', paddingBlock: 12 }}
                    onClick={() => handlePick(idx)}
                  >
                    <span className="mono" style={{ opacity: 0.8 }}>{idx + 1}.</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* Single Hint Button Only */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowHint((prev) => ({ ...prev, [room.id]: !prev[room.id] }))}
              >
                <Lightbulb size={15} aria-hidden="true" />
                <span>{showHint[room.id] ? 'إخفاء التلميح' : 'تلميح واحد'}</span>
              </button>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <Link href={room.labHref} className="btn btn-ghost btn-sm">
                  <FlaskConical size={15} aria-hidden="true" />
                  <span>جرّبها في المختبر</span>
                </Link>
                <Link href={room.quizHref} className="btn btn-primary btn-sm">
                  <Play size={15} aria-hidden="true" />
                  <span>الاختبار الكامل</span>
                </Link>
              </div>
            </div>

            {showHint[room.id] && (
              <div className="glass-panel" style={{ padding: 12, borderColor: 'var(--border-gold)', fontSize: '0.88rem' }}>
                <strong style={{ color: 'var(--gold)' }}>تلميح: </strong>
                <span className="text-secondary">{room.singleHint}</span>
              </div>
            )}

            {/* Instant Positive Reinforcement + Full Solution Steps */}
            {hasAnswered && (
              <div
                className="glass-panel"
                style={{
                  padding: 16,
                  display: 'grid',
                  gap: 10,
                  borderColor: isCorrect ? 'var(--aurora-teal)' : 'var(--gold)',
                  background: isCorrect ? 'rgba(45, 212, 191, 0.1)' : 'rgba(245, 196, 81, 0.08)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontWeight: 800,
                    color: isCorrect ? 'var(--aurora-teal)' : 'var(--gold)',
                  }}
                >
                  {isCorrect ? <CheckCircle2 size={19} aria-hidden="true" /> : <XCircle size={19} aria-hidden="true" />}
                  <span>
                    {isCorrect
                      ? room.positivePraise
                      : 'محاولة ممتازة ومشجّعة! التعلّم الحقيقي يبدأ بالتجربة — إليك خطوات الحل الدقيق:'}
                  </span>
                </div>
                <ol style={{ margin: 0, paddingInlineStart: 20, display: 'grid', gap: 6, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                  {room.solutionSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
