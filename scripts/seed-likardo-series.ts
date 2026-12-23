import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const teacher = await prisma.teacher.findFirst({ include: { user: true } });
  if (!teacher) {
    throw new Error('Teacher profile not found');
  }

  // Enrich Professor Likardo's authentic @likardo54 identity (Artist + Mathematical & Theoretical Physicist)
  await prisma.teacher.update({
    where: { id: teacher.id },
    data: {
      title: 'رسام علمي • فيزيائي رياضي • باحث في الفيزياء النظرية وميكانيكا الكم (@likardo54)',
      specialization:
        'الفيزياء النظرية • ميكانيكا الكم • التحليل الفيزيائي الرياضي • الطاقة والمادة المظلمة • الرسم العلمي التوضيحي',
      bio: 'الأستاذ Likardo (@likardo54) — رسام، فيزيائي رياضي، باحث في الفيزياء النظرية وميكانيكا الكم ومحلل فيزيائي رياضي. يجمع بين الشرح الحي على السبورة بالمعادلات اليدوية والرسم العلمي التوضيحي لتبسيط أعمق أسرار الكون: الطاقة المظلمة والمادة المظلمة، ميكانيكا الكم، دقة الكواكب والفضاء، والميكانيكا الدقيقة.',
      socialLinksJson: JSON.stringify({
        tiktok: 'https://www.tiktok.com/@likardo54',
        handle: '@likardo54',
      }),
    },
  });

  // Ensure Astrophysics & Cosmology subject exists
  const astroSubject = await prisma.subject.upsert({
    where: { slug: 'cosmology-dark-universe' },
    update: {},
    create: {
      slug: 'cosmology-dark-universe',
      nameAr: 'علم الكونيات والطاقة المظلمة والفلك',
      nameEn: 'Cosmology & Dark Universe',
      nameTr: 'Kozmoloji ve Karanlık Evren',
      description: 'الطاقة المظلمة، المادة المظلمة، توسّع الكون، والفيزياء الفلكية والحياة خارج الأرض.',
      icon: 'Planet',
    },
  });

  // Course 1: Dark Energy & Dark Matter Series (inspired by @likardo54 playlist)
  const darkCourse = await prisma.course.upsert({
    where: { slug: 'dark-energy-dark-matter-series' },
    update: { isPublished: true, isPaid: false, price: 0 },
    create: {
      slug: 'dark-energy-dark-matter-series',
      titleAr: 'سلسلة المواضيع الكونية: الطاقة المظلمة والمادة المظلمة',
      titleEn: 'Cosmic Series: Dark Energy & Dark Matter',
      titleTr: 'Kozmik Seri: Karanlık Enerji ve Karanlık Madde',
      descriptionAr:
        'سلسلة متكاملة بأسلوب الأستاذ Likardo (@likardo54) تجمع الرسم التوضيحي والمعادلات الرياضية لفهم 95% المجهولة من الكون: منحنيات دوران المجرات، عدسة الجاذبية، وتوسّع الزمكان المتسارع.',
      descriptionEn:
        'A structured series by Prof. Likardo exploring dark matter, galaxy rotation curves, gravitational lensing, and dark energy.',
      descriptionTr:
        'Prof. Likardo ile karanlık madde, galaksi dönme eğrileri ve karanlık enerji serisi.',
      thumbnailUrl: '/images/planets-precision.jpg',
      level: 'EXPERT',
      term: 'سلسلة المواضيع الكونية',
      isPaid: false,
      price: 0,
      isPublished: true,
      isFeatured: true,
      teacherId: teacher.id,
      subjectId: astroSubject.id,
    },
  });

  const darkUnit =
    (await prisma.unit.findFirst({ where: { courseId: darkCourse.id } })) ||
    (await prisma.unit.create({
      data: {
        courseId: darkCourse.id,
        titleAr: 'الوحدة الأولى: أسرار الطاقة المظلمة والمادة المظلمة',
        titleEn: 'Unit 1: Mysteries of Dark Energy & Dark Matter',
        titleTr: 'Ünite 1: Karanlık Enerji ve Karanlık Madde',
        sortOrder: 1,
      },
    }));

  const existingDarkLesson = await prisma.lesson.findFirst({
    where: { courseId: darkCourse.id, titleAr: { contains: 'الطاقة المظلمة والمادة المظلمة' } },
  });

  if (!existingDarkLesson) {
    const sampleVid = await prisma.video.findFirst();
    const fallbackSrc = sampleVid?.sourceUrl || '/media/videos/sample-physics.mp4';
    const fallbackSources =
      sampleVid?.sourcesJson ||
      JSON.stringify({
        '360p': fallbackSrc,
        '480p': fallbackSrc,
        '720p': fallbackSrc,
        '1080p': fallbackSrc,
      });

    await prisma.lesson.create({
      data: {
        courseId: darkCourse.id,
        unitId: darkUnit.id,
        titleAr: 'الطاقة المظلمة والمادة المظلمة — الجزء (1): لماذا يتسارع توسّع الكون؟',
        titleEn: 'Dark Energy & Dark Matter — Part 1',
        titleTr: 'Karanlık Enerji ve Karanlık Madde — Bölüm 1',
        description:
          'تحليل فيزيائي رياضي بأسلوب الأستاذ Likardo على السبورة: كيف أثبتت منحنيات دوران المجرات وجود المادة المظلمة (27%) وكيف يفسّر الثابت الكوني Λ الطاقة المظلمة (68%) التي تدفع الكون للتوسّع المتسارع.',
        summary:
          'المادة العادية تمثل نحو 5% فقط من طاقة الكون، بينما تشكل المادة المظلمة 27% والطاقة المظلمة 68% وفق معادلات فريدمان النسبية.',
        teacherNotes:
          'جاهز لاستبدال ملف الفيديو مباشرة بمقطع الأستاذ Likardo الأصلي (الجزء 1) من لوحة الإدارة أو أداة الاستيراد الذكي.',
        equationLatex: 'H^2 = \\left(\\frac{\\dot{a}}{a}\\right)^2 = \\frac{8\\pi G}{3}\\rho + \\frac{\\Lambda c^2}{3}',
        term: 'سلسلة المواضيع الكونية',
        difficulty: 'EXPERT',
        sortOrder: 1,
        isFree: true,
        isPublished: true,
        durationSec: 420,
        video: {
          create: {
            provider: 'LOCAL',
            sourceUrl: fallbackSrc,
            sourcesJson: fallbackSources,
            thumbnailUrl: '/images/planets-precision.jpg',
            durationSec: 420,
          },
        },
        parts: {
          create: [
            {
              titleAr: 'الجزء 1: ميزانية طاقة الكون (5% عادية، 27% مادة مظلمة، 68% طاقة مظلمة)',
              summary: 'توزيع مكونات الكون بالرسم البياني الدقيق.',
              startSec: 0,
              endSec: 140,
              sortOrder: 1,
            },
            {
              titleAr: 'الجزء 2: منحنى دوران المجرات ودليل فيرا روبن على المادة المظلمة',
              summary: 'لماذا لا تتباطأ النجوم البعيدة عن مركز المجرة؟',
              startSec: 140,
              endSec: 280,
              sortOrder: 2,
            },
            {
              titleAr: 'الجزء 3: معادلة فريدمان والثابت الكوني Λ وتسارع التوسّع',
              summary: 'التفسير الرياضي للطاقة المظلمة في النسبية العامة.',
              startSec: 280,
              endSec: 420,
              sortOrder: 3,
            },
          ],
        },
      },
    });
  }

  // Course 2: Astrobiology & Exoplanets Series (inspired by @likardo54 playlist)
  const astroLifeCourse = await prisma.course.upsert({
    where: { slug: 'astrobiology-science-vs-myth' },
    update: { isPublished: true, isPaid: false, price: 0 },
    create: {
      slug: 'astrobiology-science-vs-myth',
      titleAr: 'الفيزياء الفلكية والكون: الكائنات الفضائية بين الحقيقة العلمية والخرافة',
      titleEn: 'Astrophysics & Exoplanets: Extraterrestrial Life — Science vs Myth',
      titleTr: 'Astrofizik ve Evren: Uzaylı Yaşam — Bilim ve Mit',
      descriptionAr:
        'تحليل علمي رصين بأسلوب الأستاذ Likardo (@likardo54) حول الكواكب الخارجية، النطاق الصالح للحياة، معادلة دريك، ومفارقة فيرمي، والتمييز الدقيق بين الفيزياء الفلكية والخيال.',
      descriptionEn:
        'Rigorous astrophysics perspective on exoplanets, habitable zones, Drake equation, and Fermi paradox.',
      descriptionTr:
        'Ötegezegenler, yaşanabilir bölge, Drake denklemi ve Fermi paradoksu üzerine bilimsel analiz.',
      thumbnailUrl: '/images/axis-space.jpg',
      level: 'INTERMEDIATE',
      term: 'سلسلة الفيزياء الفلكية',
      isPaid: false,
      price: 0,
      isPublished: true,
      isFeatured: false,
      teacherId: teacher.id,
      subjectId: astroSubject.id,
    },
  });

  const astroLifeUnit =
    (await prisma.unit.findFirst({ where: { courseId: astroLifeCourse.id } })) ||
    (await prisma.unit.create({
      data: {
        courseId: astroLifeCourse.id,
        titleAr: 'الوحدة الأولى: النطاق الصالح للحياة ومفارقة فيرمي',
        titleEn: 'Unit 1: Habitable Zones & The Fermi Paradox',
        titleTr: 'Ünite 1: Yaşanabilir Bölge ve Fermi Paradoksu',
        sortOrder: 1,
      },
    }));

  const existingAliensLesson = await prisma.lesson.findFirst({
    where: { courseId: astroLifeCourse.id, titleAr: { contains: 'الكائنات الفضائية' } },
  });

  if (!existingAliensLesson) {
    const sampleVid = await prisma.video.findFirst();
    const fallbackSrc = sampleVid?.sourceUrl || '/media/videos/sample-physics.mp4';
    const fallbackSources =
      sampleVid?.sourcesJson ||
      JSON.stringify({
        '360p': fallbackSrc,
        '480p': fallbackSrc,
        '720p': fallbackSrc,
        '1080p': fallbackSrc,
      });

    await prisma.lesson.create({
      data: {
        courseId: astroLifeCourse.id,
        unitId: astroLifeUnit.id,
        titleAr: 'الكائنات الفضائية: هل هي حقيقة أم خرافة؟ — الجزء (2): معادلة دريك وسرعة الضوء',
        titleEn: 'Extraterrestrial Life: Fact or Myth — Part 2',
        titleTr: 'Uzaylılar: Gerçek mi Mit mi — Bölüm 2',
        description:
          'تحليل فيزيائي رياضي للمسافات النجمية الهائلة، قيود سرعة الضوء c، النطاق الصالح للحياة حول النجوم، ولماذا يعتمد العلم على الدليل القابل للرصد والقياس الطيفي.',
        summary:
          'معادلة دريك تقدّر احتمالات الحضارات التقنية، لكن المسافات بالسنين الضوئية وسقف سرعة الضوء c يفرض قيوداً فيزيائية صارمة على السفر والاتصال.',
        teacherNotes:
          'جاهز لربط مقطع الأستاذ Likardo الأصلي (الجزء 2) مباشرة من لوحة الاستيراد الذكي.',
        equationLatex: 'N = R_* \\cdot f_p \\cdot n_e \\cdot f_l \\cdot f_i \\cdot f_c \\cdot L',
        term: 'سلسلة الفيزياء الفلكية',
        difficulty: 'INTERMEDIATE',
        sortOrder: 1,
        isFree: true,
        isPublished: true,
        durationSec: 360,
        video: {
          create: {
            provider: 'LOCAL',
            sourceUrl: fallbackSrc,
            sourcesJson: fallbackSources,
            thumbnailUrl: '/images/axis-space.jpg',
            durationSec: 360,
          },
        },
        parts: {
          create: [
            {
              titleAr: 'الجزء 1: النطاق الصالح للحياة والكواكب الخارجية (Exoplanets)',
              summary: 'شروط وجود الماء السائل واستقرار الغلاف الجوي.',
              startSec: 0,
              endSec: 120,
              sortOrder: 1,
            },
            {
              titleAr: 'الجزء 2: معادلة دريك ومفارقة فيرمي بالتحليل الرياضي',
              summary: 'كيف نحلل احتمال وجود حياة كونية بأسلوب علمي لا خرافي.',
              startSec: 120,
              endSec: 240,
              sortOrder: 2,
            },
            {
              titleAr: 'الجزء 3: قيود المسافات الفلكية وسرعة الضوء c على التواصل الكوني',
              summary: 'لماذا تستغرق الإشارات اللاسلكية سنوات وقروناً بين النجوم؟',
              startSec: 240,
              endSec: 360,
              sortOrder: 3,
            },
          ],
        },
      },
    });
  }

  // Seed an official Likardo @likardo54 Cosmology & Dark Energy Quiz if not present
  const existingDarkQuiz = await prisma.quiz.findFirst({
    where: { courseId: darkCourse.id, titleAr: { contains: 'الطاقة المظلمة' } },
  });

  if (!existingDarkQuiz) {
    await prisma.quiz.create({
      data: {
        courseId: darkCourse.id,
        titleAr: 'اختبار سلسلة الأستاذ Likardo: الطاقة المظلمة والمادة المظلمة والكون',
        description: 'تقييم علمي دقيق يغطي منحنيات دوران المجرات، الثابت الكوني Λ، معادلة فريدمان، وحدود سرعة الضوء c في السفر الكوني.',
        timeLimitMin: 12,
        passingScore: 70,
        isPublished: true,
        questions: {
          create: [
            {
              type: 'MCQ',
              prompt: 'وفق قياسات مرصد بلانك للكونيات، ما النسبة التقريبية للمادة العادية (الباريونية) مقارنة بالمادة المظلمة والطاقة المظلمة؟',
              equationLatex: '\\Omega_b + \\Omega_{\\text{DM}} + \\Omega_{\\Lambda} \\approx 1',
              optionsJson: JSON.stringify([
                '5% مادة عادية، 27% مادة مظلمة، 68% طاقة مظلمة',
                '50% مادة عادية، 30% مادة مظلمة، 20% طاقة مظلمة',
                '80% مادة عادية، 15% مادة مظلمة، 5% طاقة مظلمة',
                '27% مادة عادية، 68% مادة مظلمة، 5% طاقة مظلمة',
              ]),
              correctAnswer: '5% مادة عادية، 27% مادة مظلمة، 68% طاقة مظلمة',
              explanation: 'تشير أرصاد إشعاع الخلفية الكونية الميكروي إلى أن 95% من محتوى طاقة الكون غير مرئي: نحو 68% طاقة مظلمة و27% مادة مظلمة و5% فقط مادة عادية.',
              points: 20,
              sortOrder: 1,
            },
            {
              type: 'TRUE_FALSE',
              prompt: 'صواب أم خطأ: بقاء السرعة المدارية للنجوم ثابتة عند الأطراف البعيدة للمجرات يُعد دليلاً رياضياً مباشراً على وجود هالة من المادة المظلمة.',
              equationLatex: 'v(r) = \\sqrt{\\frac{G M(r)}{r}} \\approx \\text{const}',
              optionsJson: JSON.stringify(['صواب', 'خطأ']),
              correctAnswer: 'صواب',
              explanation: 'صواب — لو كانت الكتلة محصورة في النجوم المرئية فقط لتناقصت السرعة حسب 1/√r، أما ثباتها فيثبت نمو الكتلة M(r) خطياً مع r بفعل هالة المادة المظلمة.',
              points: 25,
              sortOrder: 2,
            },
            {
              type: 'MCQ',
              prompt: 'ما الشرط الرياضي لمعامل معادلة الحالة w = P/(ρc²) حتى تسبّب الطاقة المظلمة توسّعاً كونياً متسارعاً؟',
              equationLatex: '\\frac{\\ddot{a}}{a} = -\\frac{4\\pi G}{3}\\rho(1 + 3w) > 0',
              optionsJson: JSON.stringify(['w < -1/3', 'w > 0', 'w = +1', 'w = 0']),
              correctAnswer: 'w < -1/3',
              explanation: 'لكي يكون التسارع الكوني موجباً يجب أن يكون 1 + 3w < 0 أي w < -1/3، وللثابت الكوني Λ تكون القيمة w = -1.',
              points: 30,
              sortOrder: 3,
            },
            {
              type: 'TRUE_FALSE',
              prompt: 'صواب أم خطأ: يمكن لإشارة لاسلكية من حضارة تبعد 100 سنة ضوئية أن تصل إلى الأرض خلال دقيقة واحدة عبر الفراغ.',
              equationLatex: 't = \\frac{d}{c}',
              optionsJson: JSON.stringify(['صواب', 'خطأ']),
              correctAnswer: 'خطأ',
              explanation: 'خطأ — تنتقل الموجات اللاسلكية بسرعة الضوء c في الفراغ، وبالتالي تستغرق الإشارة القادمة من مسافة 100 سنة ضوئية 100 سنة أرضية كاملة للوصول.',
              points: 25,
              sortOrder: 4,
            },
          ],
        },
      },
    });
  }

  console.log('Seeded Likardo @likardo54 series, quiz, and updated teacher profile successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
