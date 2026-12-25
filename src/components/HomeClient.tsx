'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  ClipboardCheck,
  Compass,
  FlaskConical,
  HelpCircle,
  Layers,
  Orbit,
  Settings,
  Sparkles,
  Users,
  Video,
} from 'lucide-react';
import { useApp } from './AppProvider';
import { PhysicsHeroCanvas } from './PhysicsHeroCanvas';
import { SmartSearchBar } from './SmartSearchBar';
import { DisciplineCountMap } from './ScienceExplorerSection';
import { PathLessonItem } from './LearningPathSection';
import { ProfessorCVSection } from './ProfessorCVSection';
import { ContactForm } from './ContactForm';
import { SettingsPanel } from './SettingsPanel';
import {
  MathematicsCard,
  MechanicsCard,
  PhysicsCard,
  PlanetCard,
  VideoCard,
} from './ui/Cards';

interface HomeCourse {
  id: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  titleTr: string;
  descriptionAr: string;
  thumbnailUrl: string;
  level: string;
  term: string;
  subject: { nameAr: string };
  _count: { lessons: number; enrollments: number };
}

interface HomeLesson {
  id: string;
  titleAr: string;
  titleEn: string;
  titleTr: string;
  description: string;
  equationLatex: string;
  isFree: boolean;
  viewCount: number;
  durationSec: number;
  difficulty: string;
  course: { slug: string; titleAr: string; titleEn: string; titleTr: string; thumbnailUrl: string };
  unit: { titleAr: string };
  _count?: { parts: number };
}

interface HomeBook {
  id: string;
  title: string;
  titleAr: string;
  author: string;
  year: number;
  field: string;
  coverUrl: string;
  description: string;
  legalUrl: string;
}

interface HomeTelescope {
  id: string;
  name: string;
  nameAr: string;
  type: string;
  agency: string;
  launchYear: number;
  wavelengths: string;
  imageUrl: string;
  technicalSpec: string;
}

interface HomeScientist {
  id: string;
  name: string;
  nameAr: string;
  field: string;
  bornYear: number;
  diedYear: number | null;
  portraitUrl: string;
  biography: string;
}

interface HomeQuestion {
  id: string;
  code: string;
  topic: string;
  difficulty: string;
  questionText: string;
  xpValue: number;
}

interface HomeProps {
  courses: HomeCourse[];
  latestLessons: HomeLesson[];
  pathLessons: PathLessonItem[];
  featuredBooks: HomeBook[];
  featuredTelescopes: HomeTelescope[];
  featuredScientists: HomeScientist[];
  featuredQuestions: HomeQuestion[];
  disciplineCounts: DisciplineCountMap;
  teacher: {
    title: string;
    bio: string;
    specialization: string;
    yearsExperience: number;
    photoUrl: string;
    socialLinksJson: string;
    user: { name: string; email: string };
  } | null;
  stats: {
    students: number;
    lessons: number;
    units: number;
    courses: number;
    books: number;
    questions: number;
    views: number;
  };
}

type HomePillar = 'intro' | 'sections' | 'settings';

const PILLARS: Array<{
  id: HomePillar;
  step: string;
  index: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}> = [
  {
    id: 'intro',
    step: '01',
    index: 0,
    title: 'المقدمة والشروحات',
    shortTitle: 'الشروحات',
    subtitle: 'العوالم الأربعة وأحدث الدروس',
    icon: Video,
  },
  {
    id: 'sections',
    step: '02',
    index: 1,
    title: 'الأقسام العلمية',
    shortTitle: 'الأقسام',
    subtitle: 'المختبر، المكتبة، المرصد والاختبارات',
    icon: Compass,
  },
  {
    id: 'settings',
    step: '03',
    index: 2,
    title: 'الإعدادات والأستاذ',
    shortTitle: 'الإعدادات',
    subtitle: 'التخصيص، السيرة الذاتية والتواصل',
    icon: Settings,
  },
];

export function HomeClient({
  latestLessons,
  teacher,
  stats,
}: HomeProps) {
  const { locale } = useApp();
  const [activePillar, setActivePillar] = useState<HomePillar>('intro');
  const trackerRef = useRef<HTMLDivElement | null>(null);
  const ArrowIcon = locale === 'ar' ? ArrowLeft : ArrowRight;

  const activeMeta = PILLARS.find((p) => p.id === activePillar) || PILLARS[0];
  const progressPercent = ((activeMeta.index + 1) / PILLARS.length) * 100;

  const selectPillar = (id: HomePillar, shouldScroll = false) => {
    setActivePillar(id);
    if (shouldScroll && trackerRef.current) {
      trackerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const sectionModules = [
    {
      title: 'العوالم العلمية الأربعة',
      badge: '42 فرعاً',
      accent: 'var(--gold)',
      description: 'الفيزياء، الرياضيات، الميكانيكا، وعلم الفلك مقسّمة بصفحة مخصصة لكل عالم علمي.',
      href: '/worlds',
      cta: 'فتح العوالم العلمية',
      icon: Compass,
    },
    {
      title: 'الفيديوهات والشروحات المقسّمة',
      badge: `${stats.lessons} درس`,
      accent: 'var(--cyan-2050)',
      description: 'شروحات الأستاذ Likardo مقسّمة إلى أجزاء زمنية واضحة مع المعادلات والملخصات.',
      href: '/videos',
      cta: 'تصفح الشروحات',
      icon: Video,
    },
    {
      title: 'المختبر العلمي التفاعلي',
      badge: '13 محاكاة',
      accent: 'var(--aurora-teal)',
      description: 'جرّب قوانين الحركة والمقذوفات والكهرباء والعدسات والمدارات بمحاكاة رياضية حقيقية.',
      href: '/lab',
      cta: 'دخول المختبر',
      icon: FlaskConical,
    },
    {
      title: 'المكتبة العلمية العالمية',
      badge: `${stats.books} كتاباً`,
      accent: 'var(--gold)',
      description: 'كتب علمية موثّقة (1900–2026)، جداول وحدات SI، الثوابت الفيزيائية، وملفات PDF.',
      href: '/library',
      cta: 'فتح المكتبة',
      icon: BookOpen,
    },
    {
      title: 'المرصد الفضائي والتلسكوبات',
      badge: 'NASA / ESA',
      accent: 'var(--cyan-2050)',
      description: 'تلسكوبات جيمس ويب وهابل وشاندرا والمراصد الأرضية ببيانات علمية رسمية.',
      href: '/observatory',
      cta: 'دخول المرصد',
      icon: Orbit,
    },
    {
      title: 'العلماء وتاريخ العلوم',
      badge: '1900–2026',
      accent: 'var(--violet-2050)',
      description: 'سِيَر روّاد الفيزياء والرياضيات والخط الزمني التاريخي للاكتشافات العلمية.',
      href: '/scientists',
      cta: 'استعراض العلماء',
      icon: Award,
    },
    {
      title: 'بنك الأسئلة العلمي (قسم مستقل)',
      badge: `${stats.questions.toLocaleString('en-US')} سؤال`,
      accent: 'var(--violet-2050)',
      description: 'أسئلة ومسائل متدرجة بـ 5 مستويات مع التلميح والحلول المفصلة ونقاط XP في صفحتها المستقلة.',
      href: '/question-bank',
      cta: 'فتح بنك الأسئلة',
      icon: HelpCircle,
    },
    {
      title: 'الاختبارات والتقييم (قسم مستقل)',
      badge: 'تقييم فوري',
      accent: 'var(--aurora-teal)',
      description: 'الاختبارات الموقّتة والتصحيح التلقائي ومتابعة مستوى الطالب في قسمها المستقل.',
      href: '/quizzes',
      cta: 'دخول الاختبارات',
      icon: ClipboardCheck,
    },
  ];

  return (
    <div>
      {/* TOP LUMINOUS SMART SEARCH STRIP */}
      <section className="section-tight search-strip-bar">
        <div className="container">
          <SmartSearchBar />
        </div>
      </section>

      {/* CLEAN HERO INTRODUCTION + INTERACTIVE COSMIC SCENE */}
      <section className="hero-shell">
        <div className="container" style={{ marginBlockEnd: 18 }}>
          <div className="hud-2050-strip">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
              <span className="badge badge-gold">
                <Sparkles size={14} aria-hidden="true" />
                <span>المرصد العلمي المتقدم • OBSERVATORY EDITION</span>
              </span>
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                أكاديمية الفيزياء النظرية وميكانيكا الكم — الأستاذ Likardo (@likardo54)
              </span>
            </div>
            <div className="mono" style={{ fontSize: '0.8rem', color: 'var(--cyan-2050)', display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <span>● QUANTUM CORE ONLINE</span>
              <span style={{ color: 'var(--aurora-teal)' }}>100% مجاني للجميع</span>
            </div>
          </div>
        </div>

        <div className="container hero-grid">
          <div style={{ display: 'grid', gap: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <span className="badge badge-gold">
                PHYSICS UNIVERSE • عالم الفيزياء والعلوم والميكانيكا
              </span>
              <span className="badge badge-purple">
                رسام علمي • فيزيائي رياضي • @likardo54
              </span>
            </div>

            <h1 className="hero-title">
              افهم الكون... <span className="hero-title-accent">واكتشف القوانين التي تحكمه.</span>
            </h1>

            <p className="text-secondary" style={{ fontSize: '1.02rem', maxInlineSize: '56ch', lineHeight: 1.8 }}>
              منصة علمية منظّمة بإشراف الأستاذ Likardo: ابدأ بالمقدمة والشروحات، ثم تنقّل بين الأقسام العلمية المستقلة والإعدادات المخصّصة بسلاسة عبر أزرار التتبع الثلاثة أدناه دون ازدحام.
            </p>

            {/* 3 Clear Hero Action Buttons synced with the 3-Button Tracker */}
            <div className="hero-cta-3-grid">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => selectPillar('intro', true)}
              >
                <Video size={19} aria-hidden="true" />
                <span>المقدمة والشروحات</span>
                <ArrowIcon size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => selectPillar('sections', true)}
              >
                <Compass size={18} aria-hidden="true" />
                <span>الأقسام العلمية</span>
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => selectPillar('settings', true)}
              >
                <Settings size={18} aria-hidden="true" />
                <span>الإعدادات والأستاذ</span>
              </button>
            </div>
          </div>

          <PhysicsHeroCanvas />
        </div>
      </section>

      {/* TRACKED 3-BUTTON SECTION NAVIGATOR (أقسام أقسام مع تتبع الثلاث أزرار) */}
      <div ref={trackerRef} className="section-tracker-bar" id="sections-tracker">
        <div className="container" style={{ display: 'grid', gap: 10 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Layers size={16} className="text-gold" aria-hidden="true" />
              <span style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                تصفح الواجهة قسمًا بقسم — القسم النشط: {activeMeta.title}
              </span>
            </div>
            <span className="badge badge-gold mono">
              {activeMeta.index + 1} / {PILLARS.length}
            </span>
          </div>

          {/* Live Progress Tracker Line */}
          <div className="tracker-progress-track" aria-hidden="true">
            <div className="tracker-progress-fill" style={{ inlineSize: `${progressPercent}%` }} />
          </div>

          {/* The 3 Tracked Section Buttons */}
          <div className="tracker-3-grid" role="tablist" aria-label="أقسام الواجهة الرئيسية">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const isActive = activePillar === pillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`tracker-btn ${isActive ? 'tracker-btn-active' : ''}`}
                  onClick={() => selectPillar(pillar.id, false)}
                >
                  <div className="tracker-btn-top">
                    <span className="tracker-step-pill mono">{pillar.step}</span>
                    <Icon size={18} />
                    <span className="tracker-btn-title">{pillar.title}</span>
                  </div>
                  <span className="tracker-btn-sub">{pillar.subtitle}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ONLY THE ACTIVE SECTION RENDERS BELOW — ZERO ENDLESS BOTTOM DUMP! */}
      <section className="section" aria-live="polite">
        <div className="container" style={{ display: 'grid', gap: 32 }}>
          {/* PILLAR 01: INTRODUCTION & EXPLANATIONS (المقدمة والشروحات فقط) */}
          {activePillar === 'intro' && (
            <>
              <div style={{ display: 'grid', gap: 20 }}>
                <div className="section-header" style={{ marginBlockEnd: 0 }}>
                  <div>
                    <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
                      <Compass size={14} aria-hidden="true" /> القسم 01 • مقدمة التخصصات العلمية
                    </span>
                    <h2 className="section-title">العوالم العلمية الأربعة في المنصة</h2>
                    <p className="section-sub">
                      اختر عالمك العلمي لتنتقل مباشرة إلى شروحاته وفروعه المنظّمة دون تشتيت.
                    </p>
                  </div>
                  <Link href="/worlds" className="btn btn-secondary">
                    عرض كل الفروع (42 فرعاً)
                  </Link>
                </div>

                <div className="grid-4">
                  <PhysicsCard
                    title="عالم الفيزياء"
                    subtitle="PHYSICS WORLD"
                    countLabel="11 فرعاً"
                    description="الميكانيكا الكلاسيكية، ميكانيكا الكم، النسبية، الكهرومغناطيسية، البصريات، والفيزياء النووية."
                  />
                  <MathematicsCard
                    title="عالم الرياضيات"
                    subtitle="MATHEMATICS WORLD"
                    countLabel="11 فرعاً"
                    description="الجبر، الهندسة، التفاضل والتكامل، المعادلات التفاضلية، الجبر الخطي، والتحليل الرياضي."
                  />
                  <MechanicsCard
                    title="عالم الميكانيكا"
                    subtitle="MECHANICAL WORLD"
                    countLabel="10 فروع"
                    description="الإستاتيكا، الديناميكا، الحركة الدورانية، التروس، المحركات، ميكانيكا الموائع، والروبوتات."
                  />
                  <PlanetCard
                    title="عالم الفلك والكون"
                    subtitle="ASTRONOMY WORLD"
                    countLabel="10 فروع"
                    description="المجموعة الشمسية، النجوم، المجرات، الثقوب السوداء، الميكانيكا المدارية، وعلم الكونيات."
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gap: 20 }}>
                <div className="section-header" style={{ marginBlockEnd: 0 }}>
                  <div>
                    <span className="badge badge-cyan" style={{ marginBlockEnd: 8 }}>
                      <Video size={14} aria-hidden="true" /> الشروحات والدروس المصوّرة
                    </span>
                    <h2 className="section-title">أحدث الشروحات المقسّمة بالزمن</h2>
                    <p className="section-sub">
                      شاهد الشروحات خطوة بخطوة مع المعادلات والملخصات، أو تصفح مسار الدورات الكامل.
                    </p>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    <Link href="/courses" className="btn btn-outline">
                      مسار الدورات
                    </Link>
                    <Link href="/videos" className="btn btn-primary">
                      كل الفيديوهات ({stats.lessons})
                    </Link>
                  </div>
                </div>

                <div className="grid-4">
                  {latestLessons.map((lesson) => (
                    <VideoCard
                      key={lesson.id}
                      id={lesson.id}
                      title={lesson.titleAr}
                      courseTitle={lesson.course.titleAr}
                      unitTitle={lesson.unit.titleAr}
                      thumbnailUrl={lesson.course.thumbnailUrl}
                      durationSec={lesson.durationSec}
                      viewCount={lesson.viewCount}
                      difficulty={lesson.difficulty}
                      partsCount={lesson._count?.parts}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          {/* PILLAR 02: ORGANIZED SCIENTIFIC SECTIONS (أقسام مقطّعة بدون عرض الاختبارات هنا) */}
          {activePillar === 'sections' && (
            <div style={{ display: 'grid', gap: 22 }}>
              <div className="section-header" style={{ marginBlockEnd: 0 }}>
                <div>
                  <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
                    <Compass size={14} aria-hidden="true" /> القسم 02 • خريطة أقسام المنصة
                  </span>
                  <h2 className="section-title">كل قسم علمي في صفحته المستقلة المنظّمة</h2>
                  <p className="section-sub">
                    تم فصل المختبر والمكتبة والمرصد والعلماء وبنك الأسئلة والاختبارات في صفحات مخصصة لكل قسم حتى تبقى الواجهة الرئيسية هادئة وسريعة وواضحة.
                  </p>
                </div>
                <Link href="/explore" className="btn btn-secondary">
                  مركز الاستكشاف الشامل
                </Link>
              </div>

              <div className="grid-4">
                {sectionModules.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <article
                      key={mod.href}
                      className="glass-card glass-card-interactive sci-card"
                      style={{ borderBlockStart: `2px solid ${mod.accent}` }}
                    >
                      <div className="sci-card-body">
                        <div className="sci-card-head">
                          <span className="sci-card-icon-wrap" style={{ color: mod.accent }} aria-hidden="true">
                            <Icon size={22} />
                          </span>
                          <span className="badge badge-gold mono">{mod.badge}</span>
                        </div>
                        <h3 className="sci-card-title">{mod.title}</h3>
                        <p className="text-muted sci-card-desc">{mod.description}</p>
                        <Link href={mod.href} className="btn btn-secondary btn-sm" style={{ marginBlockStart: 'auto' }}>
                          <span>{mod.cta}</span>
                          <ArrowIcon size={16} aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* PILLAR 03: DEDICATED SETTINGS + PROFESSOR LIKARDO + CONTACT */}
          {activePillar === 'settings' && (
            <div style={{ display: 'grid', gap: 28 }}>
              <div className="section-header" style={{ marginBlockEnd: 0 }}>
                <div>
                  <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
                    <Settings size={14} aria-hidden="true" /> القسم 03 • الإعدادات والتخصيص والأستاذ
                  </span>
                  <h2 className="section-title">قسم الإعدادات المخصّص ومعلومات الأكاديمية</h2>
                  <p className="section-sub">
                    اضبط المظهر واللغة وحجم الخط ومشغّل الدروس، أو تعرّف على الأستاذ Likardo وتواصل مباشرة.
                  </p>
                </div>
                <Link href="/settings" className="btn btn-primary">
                  <Settings size={17} aria-hidden="true" />
                  <span>صفحة الإعدادات المستقلة</span>
                </Link>
              </div>

              <SettingsPanel compact />

              {teacher && (
                <div style={{ marginInline: '-16px' }}>
                  <ProfessorCVSection teacherName={teacher.user.name} photoUrl={teacher.photoUrl} />
                </div>
              )}

              <div className="glass-card" style={{ padding: 24, display: 'grid', gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Users size={22} className="text-gold" aria-hidden="true" />
                  <h3 style={{ fontSize: '1.2rem', margin: 0 }}>تواصل مباشرة مع الأستاذ Likardo</h3>
                </div>
                <ContactForm />
              </div>
            </div>
          )}

          {/* CLEAN SECTION-BY-SECTION STEPPER FOOTER */}
          <div className="section-stepper-footer glass-panel">
            {activeMeta.index > 0 ? (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => selectPillar(PILLARS[activeMeta.index - 1].id, true)}
              >
                <span>السابق: {PILLARS[activeMeta.index - 1].title}</span>
              </button>
            ) : (
              <span className="text-muted" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                بداية الواجهة • القسم 1 من 3
              </span>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {PILLARS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-label={`الانتقال إلى ${p.title}`}
                  className={`stepper-dot ${activePillar === p.id ? 'stepper-dot-active' : ''}`}
                  onClick={() => selectPillar(p.id, true)}
                />
              ))}
            </div>

            {activeMeta.index < PILLARS.length - 1 ? (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => selectPillar(PILLARS[activeMeta.index + 1].id, true)}
              >
                <span>التالي: {PILLARS[activeMeta.index + 1].title}</span>
                <ArrowIcon size={16} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => selectPillar('intro', true)}
              >
                <span>العودة إلى المقدمة والشروحات</span>
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
