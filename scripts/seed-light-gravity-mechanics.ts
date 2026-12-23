import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // 1. Enrich Professor Likardo's full Academic CV in Teacher profile
  await prisma.teacher.updateMany({
    data: {
      title: 'الأستاذ Likardo — فيزيائي رياضي وباحث في الفيزياء النظرية وميكانيكا الكم والميكانيكا الفلكية',
      bio: 'الأستاذ Likardo، باحث ومتخصص في الفيزياء النظرية والرياضية وميكانيكا الكم والميكانيكا التحليلية. يجمع في منهجه بين الدقة الرياضية الصارمة والحدس الهندسي العميق لتبسيط قوانين سرعة الضوء، الجاذبية، دقة مدارات الكواكب، والميكانيكا الكلاسيكية والكمومية مجاناً لجميع الطلاب.',
      specialization: 'ميكانيكا الكم • فيزياء الجاذبية والضوء • الميكانيكا التحليلية والتروس • الفيزياء الرياضية',
      yearsExperience: 14,
    },
  });

  const mechCourse = await prisma.course.findFirst({
    where: { slug: 'analytical-mechanics-relativity' },
    include: { units: { orderBy: { sortOrder: 'asc' } } },
  });
  const emCourse = await prisma.course.findFirst({
    where: { slug: 'electromagnetism-maxwell' },
    include: { units: { orderBy: { sortOrder: 'asc' } } },
  });

  if (emCourse && emCourse.units[0]) {
    const existsLight = await prisma.lesson.findFirst({
      where: { titleAr: { contains: 'ثبات سرعة الضوء' } },
    });
    if (!existsLight) {
      await prisma.lesson.create({
        data: {
          courseId: emCourse.id,
          unitId: emCourse.units[0].id,
          titleAr: 'ثبات سرعة الضوء c (299,792,458 m/s) وتمدد الزمن في النسبية الخاصة',
          titleEn: 'Constancy of Speed of Light c & Relativistic Time Dilation',
          titleTr: 'Işık Hızı c Sabitliği ve Zaman Genişlemesi',
          description:
            'شرح دقيق لمعنى ثبات سرعة الضوء في الفراغ c = 299,792,458 m/s بغض النظر عن حركة المصدر أو الراصد، وكيف ينتج عنها معامل لورنتز γ وتمدد الزمن وانكماش الطول وتغير سرعة الضوء في الأوساط الشفافة v = c/n.',
          summary:
            'سرعة الضوء في الفراغ هي الحد الأقصى لانتقال الطاقة والمعلومات والتأثير الجاذبي في الكون (c = 299,792,458 m/s تماماً).',
          teacherNotes:
            'ركّز في هذا الدرس على التمييز بين سرعة الضوء الثابتة في الفراغ c وسرعته الظاهرية داخل الزجاج أو الماء v = c/n.',
          equationLatex: 'c = 299{,}792{,}458\\;\\text{m/s},\\quad \\gamma = \\frac{1}{\\sqrt{1 - v^2/c^2}},\\quad \\Delta t = \\gamma \\Delta t_0',
          term: 'الفصل الدراسي الأول',
          difficulty: 'INTERMEDIATE',
          sortOrder: 3,
          isFree: true,
          isPublished: true,
          viewCount: 1320,
          durationSec: 18,
          video: {
            create: {
              provider: 'LOCAL',
              sourceUrl: 'videos/em-waves-720p.mp4',
              sourcesJson: JSON.stringify({
                '360p': 'videos/quantum-intro-360p.mp4',
                '480p': 'videos/em-waves-720p.mp4',
                '720p': 'videos/em-waves-720p.mp4',
                '1080p': 'videos/quantum-intro-1080p.mp4',
              }),
              thumbnailUrl: '/images/course-electromagnetism.jpg',
              captionsUrl: 'captions/quantum-ar.vtt',
              durationSec: 18,
              mimeType: 'video/mp4',
            },
          },
          parts: {
            create: [
              { titleAr: 'الجزء 1: القياس الدقيق لسرعة الضوء c = 299,792,458 m/s', summary: 'تاريخ القياس وتعريف المتر بدلالة سرعة الضوء.', startSec: 0, endSec: 6, sortOrder: 1 },
              { titleAr: 'الجزء 2: معامل لورنتز وتمدد الزمن عند السرعات العالية', summary: 'اشتقاق γ = 1/√(1 - v²/c²) ومثال الساعة الضوئية.', startSec: 6, endSec: 12, sortOrder: 2 },
              { titleAr: 'الجزء 3: سرعة الضوء في الأوساط المادية v = c/n', summary: 'لماذا يتباطأ الضوء في الماء والزجاج مع بقاء c ثابتاً في الفراغ.', startSec: 12, endSec: 18, sortOrder: 3 },
            ],
          },
        },
      });
    }
  }

  if (mechCourse && mechCourse.units[0]) {
    const existsGravity = await prisma.lesson.findFirst({
      where: { titleAr: { contains: 'سرعة الجاذبية' } },
    });
    if (!existsGravity) {
      await prisma.lesson.create({
        data: {
          courseId: mechCourse.id,
          unitId: mechCourse.units[0].id,
          titleAr: 'سرعة الجاذبية، تسارع السقوط الحر، وسرعة الإفلات المدارية للكواكب',
          titleEn: 'Speed of Gravity, Free-Fall Acceleration & Planetary Escape Velocity',
          titleTr: 'Yerçekimi Hızı, Serbest Düşme ve Kaçış Hızı',
          description:
            'شرح علمي دقيق للفرق بين تسارع الجاذبية السطحية g = GM/R²، سرعة انتشار موجات الجاذبية التي تساوي سرعة الضوء c، وسرعة الإفلات المدارية للكواكب والأقمار الصناعية.',
          summary:
            'تنتشر التغيرات في حقل الجاذبية (الموجات الثقالية) بسرعة الضوء c تماماً، بينما يحدد g = GM/R² شدة الجاذبية على سطح كل كوكب.',
          teacherNotes:
            'جرّب حاسبة الجاذبية والضوء التفاعلية في صفحة الكواكب لمقارنة الأرض بالمريخ والمشتري.',
          equationLatex: 'g = \\frac{GM}{R^2},\\quad v_{\\text{orb}} = \\sqrt{\\frac{GM}{r}},\\quad v_e = \\sqrt{\\frac{2GM}{R}},\\quad c_g = c',
          term: 'الفصل الدراسي الثاني',
          difficulty: 'INTERMEDIATE',
          sortOrder: 3,
          isFree: true,
          isPublished: true,
          viewCount: 1185,
          durationSec: 18,
          video: {
            create: {
              provider: 'LOCAL',
              sourceUrl: 'videos/mechanics-spacetime-720p.mp4',
              sourcesJson: JSON.stringify({
                '360p': 'videos/quantum-intro-360p.mp4',
                '480p': 'videos/mechanics-spacetime-720p.mp4',
                '720p': 'videos/mechanics-spacetime-720p.mp4',
                '1080p': 'videos/quantum-intro-1080p.mp4',
              }),
              thumbnailUrl: '/images/planets-precision.jpg',
              captionsUrl: 'captions/quantum-ar.vtt',
              durationSec: 18,
              mimeType: 'video/mp4',
            },
          },
          parts: {
            create: [
              { titleAr: 'الجزء 1: سرعة انتشار الجاذبية (c_g = c) والموجات الثقالية', summary: 'لماذا لو اختفت الشمس فجأة لن تتأثر الأرض إلا بعد 8 دقائق و20 ثانية.', startSec: 0, endSec: 6, sortOrder: 1 },
              { titleAr: 'الجزء 2: تسارع الجاذبية g = GM/R² ومقارنة الكواكب', summary: 'حساب g للأرض (9.807) والمريخ (3.721) والمشتري (24.79).', startSec: 6, endSec: 12, sortOrder: 2 },
              { titleAr: 'الجزء 3: السرعة المدارية وسرعة الإفلات من الكوكب', summary: 'الفرق بين v_orb و v_e = √2 · v_orb لإطلاق الصواريخ.', startSec: 12, endSec: 18, sortOrder: 3 },
            ],
          },
        },
      });
    }

    const existsGears = await prisma.lesson.findFirst({
      where: { titleAr: { contains: 'التروس والعزم' } },
    });
    if (!existsGears) {
      await prisma.lesson.create({
        data: {
          courseId: mechCourse.id,
          unitId: mechCourse.units[0].id,
          titleAr: 'الميكانيكا الدقيقة: التروس، العزم الدوراني، والمحاور الجيروسكوبية',
          titleEn: 'Precision Mechanics: Gears, Torque & Gyroscopic Axes',
          titleTr: 'Hassas Mekanik: Dişliler, Tork ve Jiroskop Eksenleri',
          description:
            'تحليل ميكانيكي دقيق للعزم الدوراني τ = r × F، عزم القصور الذاتي I، نسب التروس الميكانيكية ونقل القدرة، واستقرار المحور الجيروسكوبي وحركة البدارية.',
          summary:
            'الميكانيكا الدورانية هي النظير المباشر لقوانين نيوتن: الكتلة يقابلها عزم القصور الذاتي I، والقوة يقابلها العزم τ.',
          teacherNotes: 'هذا الدرس يربط مباشرة بين الميكانيكا الهندسية والميكانيكا الفلكية لدوران الكواكب حول محاورها.',
          equationLatex: '\\vec{\\tau} = \\vec{r}\\times\\vec{F} = I\\vec{\\alpha},\\quad \\frac{\\tau_2}{\\tau_1} = \\frac{N_2}{N_1},\\quad \\Omega_p = \\frac{Mgr}{I\\omega}',
          term: 'الفصل الدراسي الثاني',
          difficulty: 'BEGINNER',
          sortOrder: 4,
          isFree: true,
          isPublished: true,
          viewCount: 980,
          durationSec: 18,
          video: {
            create: {
              provider: 'LOCAL',
              sourceUrl: 'videos/mechanics-spacetime-720p.mp4',
              sourcesJson: JSON.stringify({
                '360p': 'videos/quantum-intro-360p.mp4',
                '720p': 'videos/mechanics-spacetime-720p.mp4',
                '1080p': 'videos/quantum-intro-1080p.mp4',
              }),
              thumbnailUrl: '/images/mechanics-gears.jpg',
              captionsUrl: 'captions/quantum-ar.vtt',
              durationSec: 18,
              mimeType: 'video/mp4',
            },
          },
          parts: {
            create: [
              { titleAr: 'الجزء 1: العزم الدوراني τ = r × F وذراع القوة', summary: 'تحديد اتجاه العزم بقاعدة اليد اليمنى وحساب التوازن الدوراني.', startSec: 0, endSec: 6, sortOrder: 1 },
              { titleAr: 'الجزء 2: التروس الميكانيكية ومضاعفة العزم والقدرة', summary: 'اشتقاق نسبة النقل N₂/N₁ في التروس الفلكية والآلات.', startSec: 6, endSec: 12, sortOrder: 2 },
              { titleAr: 'الجزء 3: استقرار المحور الجيروسكوبي والبدارية', summary: 'تطبيق حفظ الزخم الزاوي على الجيروسكوب ومحور الأرض.', startSec: 12, endSec: 18, sortOrder: 3 },
            ],
          },
        },
      });
    }

    // Add dedicated Quiz for Speed of Light, Gravity & Mechanics (True/False + Numeric + MCQ)
    const existsQuiz = await prisma.quiz.findFirst({
      where: { titleAr: { contains: 'سرعة الضوء والجاذبية' } },
    });
    if (!existsQuiz) {
      await prisma.quiz.create({
        data: {
          courseId: mechCourse.id,
          titleAr: 'اختبار دقة سرعة الضوء والجاذبية والميكانيكا (صح / خطأ ومسائل)',
          titleEn: 'Precision Quiz: Speed of Light, Gravity & Mechanics',
          titleTr: 'Işık Hızı, Yerçekimi ve Mekanik Sınavı',
          description:
            'اختبر دقتك العلمية في التمييز بين الصواب والخطأ في قوانين سرعة الضوء، سرعة الجاذبية، مدارات الكواكب، والتروس الميكانيكية مع شرح تصحيحي فوري.',
          timeLimitMin: 15,
          passingScore: 60,
          isPublished: true,
          questions: {
            create: [
              {
                type: 'TRUE_FALSE',
                prompt: 'تنتشر التغيرات في الجاذبية (الموجات الثقالية) لحظياً بسرعة لا نهائية أسرع من الضوء.',
                equationLatex: 'c_g = c = 299{,}792{,}458\\;\\text{m/s}',
                optionsJson: JSON.stringify(['صح', 'خطأ']),
                correctAnswer: 'خطأ',
                explanation:
                  'خطأ! وفق النسبية العامة وأرصاد مرصد LIGO، تنتشر الجاذبية بسرعة الضوء c بالضبط، ولا تنتقل أي إشارة فيزيائية أسرع من الضوء.',
                points: 20,
                sortOrder: 1,
              },
              {
                type: 'TRUE_FALSE',
                prompt: 'في الفراغ، تسقط الأجسام المختلفة في الكتلة بنفس التسارع g = GM/R² عند إهمال مقاومة الهواء.',
                equationLatex: 'a = \\frac{F}{m} = \\frac{GMm/R^2}{m} = \\frac{GM}{R^2}',
                optionsJson: JSON.stringify(['صح', 'خطأ']),
                correctAnswer: 'صح',
                explanation:
                  'صحيح! لأن كتلة الجسم الساقط m تختصر من طرفي معادلة نيوتن (مبدأ التكافؤ بين كتلة القصور وكتلة الجاذبية).',
                points: 20,
                sortOrder: 2,
              },
              {
                type: 'TRUE_FALSE',
                prompt: 'إذا أدار ترس صغير (10 أسنان) ترساً كبيراً (40 سناً)، تزداد السرعة الزاوية للترس الكبير أربع مرات.',
                equationLatex: '\\frac{\\omega_2}{\\omega_1} = \\frac{N_1}{N_2} = \\frac{10}{40} = \\frac{1}{4}',
                optionsJson: JSON.stringify(['صح', 'خطأ']),
                correctAnswer: 'خطأ',
                explanation:
                  'خطأ! تنخفض السرعة الزاوية إلى الربع (1/4) بينما يتضاعف العزم الدوراني أربع مرات (4×) مع بقاء القدرة ثابتة.',
                points: 20,
                sortOrder: 3,
              },
              {
                type: 'NUMERIC',
                prompt: 'ينتشر الضوء في زجاج معامل انكساره n = 1.5 (باعتبار c = 3 × 10⁸ m/s). احسب سرعة الضوء داخل الزجاج بوحدة (10⁸ m/s).',
                equationLatex: 'v = \\frac{c}{n}',
                optionsJson: '[]',
                correctAnswer: '2',
                tolerance: 0.05,
                explanation: 'v = (3 × 10⁸) / 1.5 = 2 × 10⁸ m/s، إذن الإجابة الرقمية الدقيقة هي 2.',
                points: 20,
                sortOrder: 4,
              },
              {
                type: 'MCQ',
                prompt: 'ما العلاقة الدقيقة بين سرعة الإفلات v_e والسرعة المدارية الدائرية v_orb عند نفس نصف القطر؟',
                equationLatex: 'v_e = \\sqrt{\\frac{2GM}{R}},\\quad v_{\\text{orb}} = \\sqrt{\\frac{GM}{R}}',
                optionsJson: JSON.stringify([
                  'v_e = √2 · v_orb',
                  'v_e = 2 · v_orb',
                  'v_e = v_orb / 2',
                  'v_e = v_orb²',
                ]),
                correctAnswer: 'v_e = √2 · v_orb',
                explanation: 'بقسمة معادلتي سرعة الإفلات والسرعة المدارية نجد أن v_e = √2 × v_orb ≈ 1.414 × v_orb.',
                points: 20,
                sortOrder: 5,
              },
            ],
          },
        },
      });
    }
  }

  console.log('Seeded new Speed of Light, Gravity, Mechanics lessons + True/False Precision Quiz successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
