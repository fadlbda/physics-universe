import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const SCIENTIFIC_LAWS = [
  {
    id: 'law-newton-2',
    titleAr: 'قانون نيوتن الثاني للحركة',
    titleEn: "Newton's Second Law",
    discipline: 'الميكانيكا',
    level: 'BEGINNER',
    latex: '\\vec{F} = \\frac{d\\vec{p}}{dt} = m\\vec{a}',
    summary: 'معدل تغير الزخم الخطي لجسم يساوي القوة المحصلة المؤثرة عليه.',
  },
  {
    id: 'law-light-speed',
    titleAr: 'ثبات سرعة الضوء في الفراغ والانكسار',
    titleEn: 'Speed of Light & Refraction',
    discipline: 'البصريات والضوء',
    level: 'INTERMEDIATE',
    latex: 'c = 299{,}792{,}458\\ \\text{m/s},\\quad v = \\frac{c}{n}',
    summary: 'سرعة الضوء في الفراغ ثابتة مطلقاً لجميع المراقبين وتنخفض ظاهرياً داخل الأوساط الشفافة بمعامل الانكسار n.',
  },
  {
    id: 'law-gravity',
    titleAr: 'قانون الجذب العام لنيوتن وسرعة الإفلات',
    titleEn: "Newton's Universal Gravitation & Escape Velocity",
    discipline: 'الفلك والجاذبية',
    level: 'INTERMEDIATE',
    latex: 'F = G\\frac{Mm}{r^2},\\quad v_e = \\sqrt{\\frac{2GM}{R}}',
    summary: 'يربط الجاذبية بين الكتلتين ومربع المسافة بين مركزيهما ويحدد سرعة الإفلات من أي كوكب.',
  },
  {
    id: 'law-maxwell',
    titleAr: 'معادلات ماكسويل وسرعة الموجة الكهرومغناطيسية',
    titleEn: 'Maxwell Equations & EM Wave Speed',
    discipline: 'الكهرباء والمغناطيسية',
    level: 'ADVANCED',
    latex: '\\nabla \\times \\mathbf{B} = \\mu_0\\mathbf{J} + \\mu_0\\varepsilon_0\\frac{\\partial \\mathbf{E}}{\\partial t},\\quad c = \\frac{1}{\\sqrt{\\mu_0\\varepsilon_0}}',
    summary: 'توحّد الكهرباء والمغناطيسية وتثبت أن الضوء موجة كهرومغناطيسية.',
  },
  {
    id: 'law-schrodinger',
    titleAr: 'معادلة شرودنغر المعتمدة على الزمن',
    titleEn: 'Time-Dependent Schrödinger Equation',
    discipline: 'ميكانيكا الكم',
    level: 'EXPERT',
    latex: 'i\\hbar\\frac{\\partial \\psi}{\\partial t} = \\left(-\\frac{\\hbar^2}{2m}\\nabla^2 + V\\right)\\psi',
    summary: 'المعادلة التأسيسية لتطور الدالة الموجية للأنظمة الكمومية عبر الزمن.',
  },
  {
    id: 'law-euler-lagrange',
    titleAr: 'معادلة أويلر–لاغرانج ومبدأ الفعل الأقل',
    titleEn: 'Euler-Lagrange Equation',
    discipline: 'الميكانيكا التحليلية',
    level: 'ADVANCED',
    latex: '\\frac{d}{dt}\\left(\\frac{\\partial L}{\\partial \\dot{q}_i}\\right) - \\frac{\\partial L}{\\partial q_i} = 0',
    summary: 'صياغة عامة للميكانيكا باستخدام الطاقة الحركية وطاقة الوضع L = T - V.',
  },
  {
    id: 'law-lorentz',
    titleAr: 'معامل لورنتز وتمدد الزمن النسبي (أينشتاين)',
    titleEn: 'Einstein Lorentz Factor & Time Dilation',
    discipline: 'النسبية الخاصة',
    level: 'EXPERT',
    latex: '\\gamma = \\frac{1}{\\sqrt{1 - v^2/c^2}},\\quad \\Delta t = \\gamma\\,\\Delta\\tau',
    summary: 'يحدد تمدد الزمن وانكماش الطول عند السرعات القريبة من سرعة الضوء.',
  },
  {
    id: 'law-thermo',
    titleAr: 'القانون الأول والثاني للديناميكا الحرارية',
    titleEn: 'Laws of Thermodynamics & Ideal Gas PV=nRT',
    discipline: 'الديناميكا الحرارية',
    level: 'ADVANCED',
    latex: 'P V = n R T,\\quad dU = \\delta Q - \\delta W,\\quad S = k_B\\ln\\Omega',
    summary: 'قانون الغاز المثالي وحفظ الطاقة الحرارية وتعريف الإنتروبيا الإحصائية لبولتزمان.',
  },
  {
    id: 'law-friedmann',
    titleAr: 'معادلة فريدمان للطاقة المظلمة والمادة المظلمة',
    titleEn: 'Friedmann Equation & Dark Energy',
    discipline: 'الفلك والكونيات',
    level: 'EXPERT',
    latex: 'H^2 = \\left(\\frac{\\dot{a}}{a}\\right)^2 = \\frac{8\\pi G}{3}\\rho + \\frac{\\Lambda c^2}{3}',
    summary: 'تصف معدل توسّع الكون ودور الثابت الكوني Λ (الطاقة المظلمة 68%) والمادة المظلمة (27%) وفق النسبية العامة.',
  },
  {
    id: 'law-drake',
    titleAr: 'معادلة دريك والفيزياء الفلكية للحياة الكونية',
    titleEn: 'Drake Equation & Astrobiology',
    discipline: 'الفلك والكونيات',
    level: 'INTERMEDIATE',
    latex: 'N = R_* \\cdot f_p \\cdot n_e \\cdot f_l \\cdot f_i \\cdot f_c \\cdot L',
    summary: 'إطار احتمالي علمي لتقدير عدد الحضارات التقنية القادرة على التواصل ضمن المجرة مقارنة بقيود سرعة الضوء c.',
  },
];

const LAB_EXPERIMENTS = [
  { id: 'freefall', titleAr: 'محاكاة السقوط الحر والجاذبية', titleEn: 'Free Fall Simulation Gravity', field: 'الفيزياء والميكانيكا', equation: 'y = h₀ - ½gt²' },
  { id: 'projectile', titleAr: 'محاكاة حركة المقذوفات', titleEn: 'Projectile Motion Simulation', field: 'الميكانيكا', equation: 'R = v₀² sin(2θ)/g' },
  { id: 'newton', titleAr: 'محاكاة قوانين نيوتن والاحتكاك', titleEn: "Newton's Laws Force Friction Simulation", field: 'الميكانيكا', equation: 'a = (F - μmg)/m' },
  { id: 'pendulum', titleAr: 'محاكاة البندول الفيزيائي البسيط', titleEn: 'Pendulum RK4 Simulation', field: 'الميكانيكا', equation: 'T = 2π√(L/g)' },
  { id: 'collision', titleAr: 'محاكاة التصادمات المرنة وحفظ الزخم', titleEn: 'Elastic Collisions Momentum Simulation', field: 'الميكانيكا', equation: 'm₁v₁ + m₂v₂ = const' },
  { id: 'orbits', titleAr: 'محاكاة المدارات الكوكبية وقوانين كبلر', titleEn: 'Planetary Orbits Kepler Planets Simulation', field: 'الفلك والجاذبية', equation: 'T² ∝ a³' },
  { id: 'waves', titleAr: 'محاكاة الموجات والتداخل التراكبي', titleEn: 'Wave Motion Superposition Simulation', field: 'الموجات', equation: 'y = A₁sin(kx-ωt)+A₂sin(kx+ωt)' },
  { id: 'circuit', titleAr: 'محاكاة الدوائر الكهربائية وقانون أوم', titleEn: 'Electric Circuits Ohm Law Simulation', field: 'الكهرباء', equation: 'V = IR, P = VI' },
  { id: 'emfield', titleAr: 'محاكاة المجالات الكهرومغناطيسية وقوة لورنتز', titleEn: 'Electromagnetic Fields Lorentz Cyclotron Simulation', field: 'الكهرومغناطيسية', equation: 'F = q(v × B)' },
  { id: 'thermo', titleAr: 'محاكاة الديناميكا الحرارية والغاز المثالي', titleEn: 'Thermodynamics Ideal Gas Carnot Simulation', field: 'الديناميكا الحرارية', equation: 'PV = nRT' },
  { id: 'optics', titleAr: 'محاكاة البصريات والعدسات الرقيقة', titleEn: 'Optics Thin Lenses Ray Tracing Simulation', field: 'البصريات', equation: '1/f = 1/do + 1/di' },
  { id: 'shm', titleAr: 'محاكاة الحركة التوافقية البسيطة والنابض', titleEn: 'Simple Harmonic Motion Hooke Spring Simulation', field: 'الميكانيكا', equation: 'ω = √(k/m)' },
];

const SUGGESTED_KEYWORDS = [
  'Newton',
  'نيوتن',
  'Einstein',
  'أينشتاين',
  'جيمس ويب',
  'ميكانيكا الكم',
  'سرعة الضوء',
  'ماكسويل',
  'الطاقة المظلمة',
  'الجاذبية',
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get('q') || '').trim();
    const subjectFilter = (searchParams.get('subject') || 'ALL').trim().toLowerCase();
    const levelFilter = (searchParams.get('level') || 'ALL').trim().toUpperCase();
    const typeFilter = (searchParams.get('type') || 'ALL').trim().toUpperCase();
    const durationFilter = (searchParams.get('duration') || 'ALL').trim().toUpperCase();
    const sort = (searchParams.get('sort') || 'latest').trim().toLowerCase();

    const ql = q.toLowerCase();
    // Bilingual synonym bridge for common scientific searches (e.g., Newton <-> نيوتن, Einstein <-> أينشتاين)
    const synonyms: string[] = [ql];
    if (ql.includes('newton') || ql.includes('نيوتن')) synonyms.push('newton', 'نيوتن');
    if (ql.includes('einstein') || ql.includes('أينشتاين') || ql.includes('اينشتاين')) synonyms.push('einstein', 'أينشتاين');
    if (ql.includes('quantum') || ql.includes('كم')) synonyms.push('quantum', 'كم', 'شرودنغر');
    if (ql.includes('hubble') || ql.includes('هابل')) synonyms.push('hubble', 'هابل');
    if (ql.includes('webb') || ql.includes('ويب') || ql.includes('jwst')) synonyms.push('webb', 'ويب', 'jwst');
    if (ql.includes('maxwell') || ql.includes('ماكسويل')) synonyms.push('maxwell', 'ماكسويل');
    if (ql.includes('gravity') || ql.includes('جاذبية')) synonyms.push('gravity', 'جاذبية', 'جذب');

    const matchesQuery = (text: string) => {
      if (!ql) return true;
      const lower = text.toLowerCase();
      return synonyms.some((term) => term && lower.includes(term));
    };

    const [lessonsRaw, resourcesRaw, quizzesRaw, booksRaw, scientistsRaw, telescopesRaw, bankQuestionsRaw] =
      await Promise.all([
        prisma.lesson.findMany({
          where: { isPublished: true },
          orderBy: sort === 'popular' ? { viewCount: 'desc' } : { createdAt: 'desc' },
          include: {
            course: {
              select: {
                id: true,
                slug: true,
                titleAr: true,
                titleEn: true,
                thumbnailUrl: true,
                level: true,
                subject: { select: { slug: true, nameAr: true, nameEn: true } },
              },
            },
            unit: { select: { titleAr: true } },
            parts: { orderBy: { sortOrder: 'asc' } },
          },
        }),
        prisma.resource.findMany({
          orderBy: { createdAt: 'desc' },
          include: { course: { select: { titleAr: true, subject: { select: { slug: true, nameAr: true } } } } },
        }),
        prisma.quiz.findMany({
          where: { isPublished: true },
          orderBy: { createdAt: 'desc' },
          include: {
            course: { select: { titleAr: true, level: true, subject: { select: { slug: true, nameAr: true } } } },
            _count: { select: { questions: true } },
          },
        }),
        prisma.book.findMany({ orderBy: { year: 'desc' } }),
        prisma.scientist.findMany({ orderBy: { bornYear: 'asc' } }),
        prisma.telescope.findMany({ orderBy: { launchYear: 'desc' } }),
        ql
          ? prisma.bankQuestion.findMany({
              where: {
                OR: synonyms
                  .filter(Boolean)
                  .slice(0, 3)
                  .flatMap((term) => [
                    { questionText: { contains: term } },
                    { topic: { contains: term } },
                    { scientificExplanation: { contains: term } },
                    { field: { contains: term.toUpperCase() } },
                  ]),
              },
              take: 12,
              select: {
                id: true,
                code: true,
                field: true,
                topic: true,
                difficulty: true,
                questionText: true,
                equationLatex: true,
              },
            })
          : prisma.bankQuestion.findMany({
              take: 6,
              select: {
                id: true,
                code: true,
                field: true,
                topic: true,
                difficulty: true,
                questionText: true,
                equationLatex: true,
              },
            }),
      ]);

    const matchesSubject = (haystack: string) => {
      if (subjectFilter === 'all' || !subjectFilter) return true;
      const h = haystack.toLowerCase();
      if (subjectFilter === 'physics') return h.includes('فيزياء') || h.includes('physics') || h.includes('كم') || h.includes('ضوء');
      if (subjectFilter === 'mechanics') return h.includes('ميكانيكا') || h.includes('mechanics') || h.includes('تروس') || h.includes('حركة') || h.includes('نيوتن');
      if (subjectFilter === 'math') return h.includes('رياض') || h.includes('math') || h.includes('فورييه') || h.includes('لاغرانج') || h.includes('تفاضل');
      if (subjectFilter === 'quantum') return h.includes('كم') || h.includes('quantum') || h.includes('شرودنغر');
      if (subjectFilter === 'electricity') return h.includes('كهرومغناطيس') || h.includes('كهرباء') || h.includes('ماكسويل') || h.includes('electrom');
      if (subjectFilter === 'astronomy')
        return h.includes('فلك') || h.includes('كواكب') || h.includes('جاذبية') || h.includes('فضاء') || h.includes('كون') || h.includes('astronomy') || h.includes('cosmology');
      if (subjectFilter === 'optics') return h.includes('ضوء') || h.includes('بصر') || h.includes('optics');
      if (subjectFilter === 'thermodynamics') return h.includes('حرار') || h.includes('thermo') || h.includes('إنتروبيا');
      return h.includes(subjectFilter);
    };

    const matchesDuration = (sec: number) => {
      if (durationFilter === 'ALL') return true;
      if (durationFilter === 'SHORT') return sec <= 300;
      if (durationFilter === 'MEDIUM') return sec > 300 && sec <= 1200;
      if (durationFilter === 'LONG') return sec > 1200;
      return true;
    };

    const lessons =
      typeFilter === 'ALL' || typeFilter === 'LESSON'
        ? lessonsRaw.filter((l) => {
            if (levelFilter !== 'ALL' && l.difficulty.toUpperCase() !== levelFilter) return false;
            if (!matchesDuration(l.durationSec)) return false;
            const subjectBlob = `${l.course.subject.slug} ${l.course.subject.nameAr} ${l.course.subject.nameEn} ${l.course.titleAr} ${l.titleAr}`;
            if (!matchesSubject(subjectBlob)) return false;
            return matchesQuery(
              [
                l.titleAr,
                l.titleEn,
                l.description,
                l.summary,
                l.equationLatex,
                l.course.titleAr,
                l.course.subject.nameAr,
                l.unit.titleAr,
                ...l.parts.map((p) => `${p.titleAr} ${p.summary}`),
              ].join(' ')
            );
          })
        : [];

    const videoParts =
      typeFilter === 'ALL' || typeFilter === 'LESSON'
        ? lessons
            .flatMap((l) =>
              l.parts
                .filter((p) => matchesQuery(`${p.titleAr} ${p.summary} ${l.titleAr}`))
                .map((p) => ({
                  id: p.id,
                  lessonId: l.id,
                  lessonTitleAr: l.titleAr,
                  subjectNameAr: l.course.subject.nameAr,
                  titleAr: p.titleAr,
                  summary: p.summary,
                  startSec: p.startSec,
                  endSec: p.endSec,
                }))
            )
            .slice(0, 12)
        : [];

    const books =
      typeFilter === 'ALL' || typeFilter === 'BOOK'
        ? booksRaw
            .filter((b) => {
              if (levelFilter !== 'ALL' && b.level.toUpperCase() !== levelFilter) return false;
              if (!matchesSubject(`${b.field} ${b.titleAr} ${b.title}`)) return false;
              return matchesQuery(`${b.title} ${b.titleAr} ${b.author} ${b.description} ${b.field} ${b.year} ${b.topicsJson}`);
            })
            .slice(0, 8)
            .map((b) => ({
              id: b.id,
              titleAr: b.titleAr,
              title: b.title,
              author: b.author,
              year: b.year,
              field: b.field,
              legalUrl: b.legalUrl,
            }))
        : [];

    const scientists =
      typeFilter === 'ALL' || typeFilter === 'SCIENTIST'
        ? scientistsRaw
            .filter((s) => {
              if (!matchesSubject(`${s.field} ${s.nameAr} ${s.name}`)) return false;
              return matchesQuery(`${s.name} ${s.nameAr} ${s.field} ${s.biography} ${s.theoriesJson} ${s.discoveriesJson}`);
            })
            .slice(0, 6)
            .map((s) => ({
              id: s.id,
              nameAr: s.nameAr,
              name: s.name,
              field: s.field,
              bornYear: s.bornYear,
              diedYear: s.diedYear,
            }))
        : [];

    const telescopes =
      typeFilter === 'ALL' || typeFilter === 'TELESCOPE'
        ? telescopesRaw
            .filter((t) => {
              if (!matchesSubject(`astronomy فلك ${t.nameAr} ${t.name}`)) return false;
              return matchesQuery(`${t.name} ${t.nameAr} ${t.agency} ${t.observationType} ${t.discoveriesJson}`);
            })
            .slice(0, 6)
            .map((t) => ({
              id: t.id,
              nameAr: t.nameAr,
              name: t.name,
              agency: t.agency,
              launchYear: t.launchYear,
            }))
        : [];

    const experiments =
      typeFilter === 'ALL' || typeFilter === 'EXPERIMENT'
        ? LAB_EXPERIMENTS.filter((e) => {
            if (!matchesSubject(`${e.field} ${e.titleAr} ${e.titleEn}`)) return false;
            return matchesQuery(`${e.titleAr} ${e.titleEn} ${e.field} ${e.equation}`);
          }).slice(0, 6)
        : [];

    const bankQuestions =
      typeFilter === 'ALL' || typeFilter === 'QUESTION'
        ? bankQuestionsRaw.filter((bq) => matchesSubject(`${bq.field} ${bq.topic}`)).slice(0, 8)
        : [];

    const resources =
      typeFilter === 'ALL' || typeFilter === 'RESOURCE'
        ? resourcesRaw.filter((r) => {
            const subjectBlob = `${r.course?.subject.slug || ''} ${r.course?.subject.nameAr || ''} ${r.titleAr} ${r.description}`;
            if (!matchesSubject(subjectBlob)) return false;
            return matchesQuery(`${r.titleAr} ${r.description} ${r.category} ${r.course?.titleAr || ''}`);
          })
        : [];

    const quizzes =
      typeFilter === 'ALL' || typeFilter === 'QUIZ'
        ? quizzesRaw.filter((qz) => {
            if (levelFilter !== 'ALL' && qz.course.level.toUpperCase() !== levelFilter) return false;
            const subjectBlob = `${qz.course.subject.slug} ${qz.course.subject.nameAr} ${qz.titleAr}`;
            if (!matchesSubject(subjectBlob)) return false;
            return matchesQuery(`${qz.titleAr} ${qz.description} ${qz.course.titleAr}`);
          })
        : [];

    const laws =
      typeFilter === 'ALL' || typeFilter === 'LAW'
        ? SCIENTIFIC_LAWS.filter((law) => {
            if (levelFilter !== 'ALL' && law.level !== levelFilter) return false;
            if (!matchesSubject(`${law.discipline} ${law.titleAr} ${law.titleEn}`)) return false;
            return matchesQuery(`${law.titleAr} ${law.titleEn} ${law.discipline} ${law.summary} ${law.latex}`);
          })
        : [];

    const totalCount =
      lessons.length +
      books.length +
      scientists.length +
      bankQuestions.length +
      telescopes.length +
      experiments.length +
      resources.length +
      quizzes.length +
      laws.length;

    return NextResponse.json({
      query: q,
      totalCount,
      lessons: lessons.slice(0, 12),
      videoParts,
      books,
      scientists,
      bankQuestions,
      telescopes,
      experiments,
      resources: resources.slice(0, 10),
      quizzes: quizzes.slice(0, 8),
      laws: laws.slice(0, 8),
      suggestions: SUGGESTED_KEYWORDS,
    });
  } catch (err) {
    console.error('GET /api/search error:', err);
    return NextResponse.json({ error: 'تعذر تنفيذ البحث العلمي' }, { status: 500 });
  }
}
