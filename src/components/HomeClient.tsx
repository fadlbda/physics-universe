'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Compass,
  FlaskConical,
  HelpCircle,
  Layers,
  Orbit,
  Sparkles,
  Users,
  Video,
} from 'lucide-react';
import { useApp } from './AppProvider';
import { PhysicsHeroCanvas } from './PhysicsHeroCanvas';
import { SmartSearchBar } from './SmartSearchBar';
import { ScienceExplorerSection, DisciplineCountMap } from './ScienceExplorerSection';
import { LearningPathSection, PathLessonItem } from './LearningPathSection';
import { ChallengeRoomsSection } from './ChallengeRoomsSection';
import { ProfessorCVSection } from './ProfessorCVSection';
import { ContactForm } from './ContactForm';
import {
  BookCard,
  ExperimentCard,
  MathematicsCard,
  MechanicsCard,
  PhysicsCard,
  PlanetCard,
  QuestionCard,
  ScientistCard,
  TelescopeCard,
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

const FEATURED_LABS = [
  {
    title: 'حركة المقذوفات والمدى',
    en: 'Projectiles',
    equation: 'R = v₀² sin(2θ) / g',
    description: 'غيّر سرعة الإطلاق والزاوية وشاهد المسار المكافئ وأقصى ارتفاع وزمن الطيران لحظياً.',
  },
  {
    title: 'قوة لورنتز والمجال المغناطيسي',
    en: 'EM Fields',
    equation: 'F = q(v × B),  r = mv / qB',
    description: 'محاكاة حركة جسيم مشحون داخل مجال مغناطيسي منتظم مع حساب تردد ونصف قطر السيكلوترون.',
  },
  {
    title: 'الديناميكا الحرارية والغاز المثالي',
    en: 'Thermodynamics',
    equation: 'P V = n R T,  η = 1 - Tc/Th',
    description: 'تحكم بالحرارة والحجم والمولات وراقب حركة الجزيئات والضغط وكفاءة كارنو.',
  },
  {
    title: 'البصريات والعدسات الرقيقة',
    en: 'Optics & Lenses',
    equation: '1/f = 1/do + 1/di',
    description: 'تتبع الأشعة الضوئية عبر العدسة المحدبة واكتشف موقع وتكبير وطبيعة الصورة المتكوّنة.',
  },
];

export function HomeClient({
  latestLessons,
  pathLessons,
  featuredBooks,
  featuredTelescopes,
  featuredScientists,
  featuredQuestions,
  disciplineCounts,
  teacher,
  stats,
}: HomeProps) {
  const { locale } = useApp();
  const ArrowIcon = locale === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div>
      {/* PROMINENT LUMINOUS SMART SEARCH STRIP (Signature final_step_143 Top Entry) */}
      <section className="section-tight search-strip-bar">
        <div className="container">
          <SmartSearchBar />
        </div>
      </section>

      {/* SECTIONS 1, 2, 3: LUMINOUS OBSERVATORY STATUS CARD + COSMIC HERO SCENE + TITLE + EXPLORE BUTTONS */}
      <section className="hero-shell">
        <div className="container" style={{ marginBlockEnd: 20 }}>
          <div className="hud-2050-strip">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
              <span className="badge badge-gold">
                <Sparkles size={14} aria-hidden="true" />
                <span>المرصد العلمي المتقدم • OBSERVATORY EDITION</span>
              </span>
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                أكاديمية الفيزياء النظرية وميكانيكا الكم — بإشراف الأستاذ Likardo (@likardo54)
              </span>
            </div>
            <div className="mono" style={{ fontSize: '0.8rem', color: 'var(--cyan-2050)', display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <span>● QUANTUM CORE ONLINE</span>
              <span style={{ color: 'var(--aurora-teal)' }}>100% مجاني للجميع</span>
            </div>
          </div>
        </div>

        <div className="container hero-grid">
          <div style={{ display: 'grid', gap: 18 }}>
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

            <p className="text-secondary" style={{ fontSize: '1.04rem', maxInlineSize: '56ch', lineHeight: 1.8 }}>
              تجربة علمية فضائية مشرقة بإشراف الأستاذ Likardo تجمع الفيزياء والميكانيكا والرياضيات وعلم الفلك، مع بنك 1,500 سؤال غير مكرر، ومكتبة الكتب العلمية (1900–2026)، والمرصد الفضائي، ومختبر من 13 محاكاة رياضية حقيقية.
            </p>

            {/* Section 3: Science Exploration Action Buttons (Symmetrical on Mobile & Desktop) */}
            <div className="hero-cta-grid">
              <Link href="#learning-path" className="btn btn-primary btn-lg">
                <span>ابدأ رحلتك العلمية</span>
                <ArrowIcon size={20} aria-hidden="true" />
              </Link>
              <Link href="/worlds" className="btn btn-secondary">
                <Compass size={18} aria-hidden="true" />
                <span>العوالم الأربعة</span>
              </Link>
              <Link href="/lab" className="btn btn-outline">
                <FlaskConical size={18} aria-hidden="true" />
                <span>المختبر العلمي</span>
              </Link>
              <Link href="/question-bank" className="btn btn-outline">
                <HelpCircle size={18} aria-hidden="true" />
                <span>بنك الأسئلة</span>
              </Link>
              <Link href="/library" className="btn btn-outline">
                <BookOpen size={18} aria-hidden="true" />
                <span>المكتبة العلمية</span>
              </Link>
            </div>
          </div>

          {/* Section 1: Main Cosmic Scene (4 Auto-Cycling Scenes) */}
          <PhysicsHeroCanvas />
        </div>
      </section>

      {/* SECTION 5: SCIENTIFIC DISCIPLINES (4 UNIFIED WORLD CARDS + 8-DISCIPLINE EXPLORER) */}
      <section className="section">
        <div className="container" style={{ display: 'grid', gap: 28 }}>
          <div className="section-header" style={{ marginBlockEnd: 0 }}>
            <div>
              <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
                <Compass size={14} aria-hidden="true" /> التخصصات العلمية الأربعة
              </span>
              <h2 className="section-title">اختر عالمك العلمي وابدأ التعمّق المنظّم</h2>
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
      </section>
      <ScienceExplorerSection counts={disciplineCounts} />

      {/* SECTION 6: SCIENCE LEARNING PATH (4 LEVELS) */}
      <LearningPathSection lessons={pathLessons} />

      {/* SECTION 7: LATEST LESSONS (UNIFIED 16:9 VIDEO CARDS) */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
                <Video size={14} aria-hidden="true" /> أحدث الدروس المضافة
              </span>
              <h2 className="section-title">أحدث دروس الفيديو والشروحات المقسّمة</h2>
            </div>
            <Link href="/videos" className="btn btn-secondary">
              تصفح كل الفيديوهات
            </Link>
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
      </section>

      {/* SECTION 8: RECOMMENDED SCIENTIFIC BOOKS (1900–2026 — UNIFIED 2:3 BOOK CARDS) */}
      <section className="section" style={{ background: 'var(--bg-secondary)', borderBlock: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
                <BookOpen size={14} aria-hidden="true" /> المكتبة العالمية للكتب (1900–2026)
              </span>
              <h2 className="section-title">الكتب العلمية الموصى بها للطالب والباحث</h2>
            </div>
            <Link href="/library" className="btn btn-secondary">
              تصفح المكتبة ({stats.books} كتاباً)
            </Link>
          </div>
          <div className="grid-2">
            {featuredBooks.map((book) => (
              <BookCard
                key={book.id}
                titleAr={book.titleAr}
                titleEn={book.title}
                author={book.author}
                year={book.year}
                field={book.field}
                coverUrl={book.coverUrl}
                description={book.description}
                legalUrl={book.legalUrl}
              />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 9: EXPLORE TELESCOPES & COSMIC OBSERVATORY (UNIFIED 16:10 TELESCOPE CARDS) */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="badge badge-cyan" style={{ marginBlockEnd: 8 }}>
                <Orbit size={14} aria-hidden="true" /> COSMIC OBSERVATORY • NASA / ESA / ESO
              </span>
              <h2 className="section-title">استكشاف التلسكوبات الفضائية والمراصد العالمية</h2>
            </div>
            <Link href="/observatory" className="btn btn-secondary">
              افتح المرصد الكامل (6 مراصد)
            </Link>
          </div>
          <div className="grid-3">
            {featuredTelescopes.map((tel) => (
              <TelescopeCard
                key={tel.id}
                nameAr={tel.nameAr}
                nameEn={tel.name}
                agency={tel.agency}
                launchYear={tel.launchYear}
                type={tel.type}
                wavelengths={tel.wavelengths}
                imageUrl={tel.imageUrl}
                summary={tel.technicalSpec}
              />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10: CHALLENGES & SCIENTIFIC QUESTION BANK */}
      <section className="section" style={{ background: 'var(--bg-secondary)', borderBlock: '1px solid var(--border-subtle)' }}>
        <div className="container" style={{ display: 'grid', gap: 28 }}>
          <div className="section-header" style={{ marginBlockEnd: 0 }}>
            <div>
              <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
                <HelpCircle size={14} aria-hidden="true" /> بنك الأسئلة العلمي ({stats.questions} سؤال)
              </span>
              <h2 className="section-title">التحديات والمسائل العلمية المتدرجة</h2>
            </div>
            <Link href="/question-bank" className="btn btn-primary">
              دخول بنك 1,500 سؤال + XP
            </Link>
          </div>

          <div className="grid-3">
            {featuredQuestions.map((q) => (
              <QuestionCard
                key={q.id}
                code={q.code}
                topic={q.topic}
                difficulty={q.difficulty}
                questionText={q.questionText}
                xpValue={q.xpValue}
                href={`/question-bank?q=${encodeURIComponent(q.code)}`}
              />
            ))}
          </div>
        </div>
      </section>
      <ChallengeRoomsSection />

      {/* SECTION 11: INTERACTIVE SCIENCE LAB (UNIFIED EXPERIMENT CARDS) */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="badge badge-emerald" style={{ marginBlockEnd: 8 }}>
                <FlaskConical size={14} aria-hidden="true" /> المختبر التفاعلي • 13 محاكاة رياضية
              </span>
              <h2 className="section-title">جرّب القوانين الفيزيائية بالمعادلات والرسوم البيانية</h2>
            </div>
            <Link href="/lab" className="btn btn-primary">
              تشغيل المختبر الكامل
            </Link>
          </div>
          <div className="grid-4">
            {FEATURED_LABS.map((lab) => (
              <ExperimentCard
                key={lab.en}
                title={lab.title}
                en={lab.en}
                equation={lab.equation}
                description={lab.description}
              />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 12: SCIENTISTS & DISCOVERIES + PROFESSOR LIKARDO CV */}
      <section className="section" style={{ background: 'var(--bg-secondary)', borderBlock: '1px solid var(--border-subtle)' }}>
        <div className="container" style={{ display: 'grid', gap: 28 }}>
          <div className="section-header" style={{ marginBlockEnd: 0 }}>
            <div>
              <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
                <Award size={14} aria-hidden="true" /> العلماء وتاريخ العلوم (1900–2026)
              </span>
              <h2 className="section-title">روّاد الفيزياء والرياضيات والخط الزمني للاكتشافات</h2>
            </div>
            <Link href="/scientists" className="btn btn-secondary">
              مكتبة العلماء الكاملة (12 عالماً)
            </Link>
          </div>

          <div className="grid-4">
            {featuredScientists.map((sci) => (
              <ScientistCard
                key={sci.id}
                nameAr={sci.nameAr}
                nameEn={sci.name}
                field={sci.field}
                bornYear={sci.bornYear}
                diedYear={sci.diedYear}
                portraitUrl={sci.portraitUrl}
                biography={sci.biography}
              />
            ))}
          </div>
        </div>
      </section>

      {teacher && <ProfessorCVSection teacherName={teacher.user.name} photoUrl={teacher.photoUrl} />}

      {/* SECTION 13: PLATFORM LIVE STATISTICS & ACADEMIC CONTACT */}
      <section className="section">
        <div className="container" style={{ display: 'grid', gap: 28 }}>
          <div className="section-header" style={{ marginBlockEnd: 0 }}>
            <div>
              <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
                إحصائيات المنصة الحقيقية من قاعدة البيانات
              </span>
              <h2 className="section-title">منظومة تعليمية شاملة ومجانية بالكامل</h2>
            </div>
          </div>

          <div className="grid-4">
            {[
              { label: 'سؤال علمي غير مكرر', value: stats.questions.toLocaleString('en-US'), icon: HelpCircle, href: '/question-bank', cta: 'افتح بنك الأسئلة' },
              { label: 'درس فيديو مجاني', value: stats.lessons, icon: Video, href: '/videos', cta: 'شاهد الدروس' },
              { label: 'كتاب علمي (1900–2026)', value: stats.books, icon: BookOpen, href: '/library', cta: 'تصفح المكتبة' },
              { label: 'وحدة تعليمية وطالب', value: `${stats.units} / ${stats.students}`, icon: Layers, href: '/courses', cta: 'استعرض الدورات' },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <Link key={s.label} href={s.href} className="glass-card glass-card-interactive" style={{ padding: 22, display: 'grid', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Icon size={24} className="text-gold" aria-hidden="true" />
                    <span className="badge badge-gold mono">LIVE DB</span>
                  </div>
                  <strong className="mono" style={{ fontSize: '1.8rem', color: 'var(--text-primary)' }}>
                    {s.value}
                  </strong>
                  <span className="text-muted" style={{ fontSize: '0.86rem' }}>{s.label}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--cyan-2050)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <span>{s.cta}</span>
                    <ArrowIcon size={14} aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="glass-card" style={{ padding: 24, display: 'grid', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={22} className="text-gold" aria-hidden="true" />
              <h2 style={{ fontSize: '1.25rem', margin: 0 }}>تواصل مباشرة مع الأستاذ Likardo</h2>
            </div>
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
