import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const LESSON_PARTS: Array<{ matchTitle: string; parts: Array<{ titleAr: string; summary: string; startSec: number; endSec: number }> }> = [
  {
    matchTitle: 'شرودنغر',
    parts: [
      { titleAr: 'الجزء 1: ثنائية الموجة والجسيم وعلاقة دي برولي', summary: 'مدخل فيزيائي لفهم الانتقال من الميكانيكا الكلاسيكية إلى الموجات المادية.', startSec: 0, endSec: 6 },
      { titleAr: 'الجزء 2: اشتقاق معادلة شرودنغر المعتمدة على الزمن', summary: 'صياغة المؤثر الهاملتوني وربط الطاقة والتردد في الدالة الموجية.', startSec: 6, endSec: 12 },
      { titleAr: 'الجزء 3: التفسير الاحتمالي لبورن وشرط المعايرة', summary: 'معنى |ψ|² وكيفية التحقق من معايرة الدالة الموجية في الفضاء.', startSec: 12, endSec: 18 },
    ],
  },
  {
    matchTitle: 'هايزنبرغ',
    parts: [
      { titleAr: 'الجزء 1: مفهوم المؤثرات غير المتبادلة [x̂, p̂]', summary: 'لماذا يؤثر ترتيب القياس الكمومي على النتيجة الفيزيائية.', startSec: 0, endSec: 6 },
      { titleAr: 'الجزء 2: برهان متباينة عدم اليقين لهايزنبرغ', summary: 'الاشتقاق الرياضي الكامل باستخدام متباينة كوشي-شفارز.', startSec: 6, endSec: 12 },
      { titleAr: 'الجزء 3: تطبيقات عملية على الحزم الموجية والذرة', summary: 'لماذا لا يسقط الإلكترون داخل النواة وفق مبدأ عدم اليقين.', startSec: 12, endSec: 18 },
    ],
  },
  {
    matchTitle: 'بئر جهد',
    parts: [
      { titleAr: 'الجزء 1: إعداد الشروط الحدية لبئر الجهد اللانهائي', summary: 'انعدام الدالة الموجية عند جدران البئر x=0 و x=L.', startSec: 0, endSec: 6 },
      { titleAr: 'الجزء 2: إثبات تكميم مستويات الطاقة E_n', summary: 'ظهور العدد الكمي n وطاقة نقطة الصفر غير الصفرية.', startSec: 6, endSec: 12 },
      { titleAr: 'الجزء 3: تعامد الدوال الذاتية وحساب الاحتمالات', summary: 'تمثيل العقد والبطون للمستويات الأولى n=1,2,3.', startSec: 12, endSec: 18 },
    ],
  },
  {
    matchTitle: 'غاوس',
    parts: [
      { titleAr: 'الجزء 1: مفهوم التدفق الكهربائي والسطوح المغلقة', summary: 'تمثيل خطوط المجال الكهربائي وحساب التدفق عبر سطح غاوسي.', startSec: 0, endSec: 6 },
      { titleAr: 'الجزء 2: مؤثر التباعد ∇·E ومبرهنة التباعد', summary: 'الانتقال من الصيغة التكاملية إلى الصيغة التفاضلية لقانون غاوس.', startSec: 6, endSec: 12 },
      { titleAr: 'الجزء 3: حل مسألة الكرة المشحونة بانتظام', summary: 'حساب المجال داخل وخارج الكرة خطوة بخطوة.', startSec: 12, endSec: 18 },
    ],
  },
  {
    matchTitle: 'الإزاحة',
    parts: [
      { titleAr: 'الجزء 1: تناقض قانون أمبير في المكثف المشحون', summary: 'لماذا كان قانون أمبير ناقصاً عند تغير المجال الكهربائي مع الزمن.', startSec: 0, endSec: 6 },
      { titleAr: 'الجزء 2: إضافة تيار الإزاحة لماكسويل', summary: 'توحيد الكهرباء والمغناطيسية وحفظ الشحنة الكهربائية.', startSec: 6, endSec: 12 },
      { titleAr: 'الجزء 3: اشتقاق معادلة الموجة وسرعة الضوء c', summary: 'استنتاج c = 1/√(μ₀ε₀) وإثبات الطبيعة الكهرومغناطيسية للضوء.', startSec: 12, endSec: 18 },
    ],
  },
  {
    matchTitle: 'لاغرانج',
    parts: [
      { titleAr: 'الجزء 1: الإحداثيات المعممة ودالة لاغرانج L = T - V', summary: 'التحرر من قوى التقييد والانتقال إلى الصياغة الطاقية.', startSec: 0, endSec: 6 },
      { titleAr: 'الجزء 2: مبدأ الفعل الأقل ومعادلات أويلر-لاغرانج', summary: 'اشتقاق معادلة الحركة من حساب التغيرات.', startSec: 6, endSec: 12 },
      { titleAr: 'الجزء 3: نظرية نويثر للتناظر وقوانين الحفظ', summary: 'كيف يولّد التناظر الزمني حفظ الطاقة والتناظر المكاني حفظ الزخم.', startSec: 12, endSec: 18 },
    ],
  },
  {
    matchTitle: 'أينشتاين',
    parts: [
      { titleAr: 'الجزء 1: مبدأ التكافؤ والزمكان رباعي الأبعاد', summary: 'لماذا تكافئ الجاذبية تسارع المرجع في النسبية العامة.', startSec: 0, endSec: 6 },
      { titleAr: 'الجزء 2: الموتر المتري g_μν وانحناء الزمكان', summary: 'فهم المسافة الهندسية في الفضاءات المنحنية.', startSec: 6, endSec: 12 },
      { titleAr: 'الجزء 3: قراءة فيزيائية لمعادلات أينشتاين للمجال', summary: 'العلاقة بين موتر الطاقة-الزخم وانحناء هندسة الكون.', startSec: 12, endSec: 18 },
    ],
  },
  {
    matchTitle: 'فورييه',
    parts: [
      { titleAr: 'الجزء 1: تحليل الإشارات الدورية بسلاسل فورييه', summary: 'تفكيك أي دالة موجية إلى توافقيات جيبية أساسية.', startSec: 0, endSec: 6 },
      { titleAr: 'الجزء 2: الانتقال إلى تحويل فورييه المستمر', summary: 'الربط بين فضاء الموضع x وفضاء العدد الموجي k.', startSec: 6, endSec: 12 },
      { titleAr: 'الجزء 3: بناء الحزمة الموجية وتطبيقها في ميكانيكا الكم', summary: 'تفسير الحزم الموجية الغاوسية وسرعة المجموعة.', startSec: 12, endSec: 18 },
    ],
  },
];

async function main() {
  // 1. Update professor name to Likardo
  await prisma.user.updateMany({
    where: { email: 'teacher@physicsacademy.edu' },
    data: {
      name: 'الأستاذ Likardo',
      bio: 'الأستاذ Likardo — فيزيائي رياضي وباحث في الفيزياء النظرية وميكانيكا الكم، مؤسس أكاديمية الفيزياء المجانية.',
    },
  });

  await prisma.teacher.updateMany({
    data: {
      title: 'الأستاذ Likardo — فيزيائي رياضي وباحث في الفيزياء النظرية وميكانيكا الكم',
      bio: 'أنا الأستاذ Likardo، باحث في الفيزياء النظرية والرياضية وميكانيكا الكم. أسّست أكاديمية الفيزياء لتكون منصة مجانية 100% تقدم شروحات عميقة ومقسمة إلى أجزاء واضحة تُمكّن كل طالب من فهم قوانين الكون بأسلوب رياضي حديث وممتع.',
      specialization: 'ميكانيكا الكم • الفيزياء الرياضية • النسبية العامة • الكهرومغناطيسية',
    },
  });

  // 2. Make EVERY course, lesson, and resource 100% FREE
  await prisma.course.updateMany({
    data: { isPaid: false, price: 0 },
  });
  await prisma.lesson.updateMany({
    data: { isFree: true },
  });
  await prisma.resource.updateMany({
    data: { isFree: true },
  });

  // Remove "(درس مدفوع)" from any seeded lesson titles
  const allLessons = await prisma.lesson.findMany({ include: { parts: true } });
  for (const lesson of allLessons) {
    if (lesson.titleAr.includes('(درس مدفوع)')) {
      await prisma.lesson.update({
        where: { id: lesson.id },
        data: { titleAr: lesson.titleAr.replace(/\s*\(درس مدفوع\)/g, '').trim() },
      });
    }

    // 3. Seed organized VideoParts (explanation chapters) if none exist
    if (lesson.parts.length === 0) {
      const matched = LESSON_PARTS.find((p) => lesson.titleAr.includes(p.matchTitle));
      const partsToCreate = matched
        ? matched.parts
        : [
            { titleAr: 'الجزء 1: المقدمة والمفاهيم الأساسية', summary: 'تأصيل المفهوم الفيزيائي قبل الاشتقاق.', startSec: 0, endSec: 6 },
            { titleAr: 'الجزء 2: الاشتقاق الرياضي والشرح التفصيلي', summary: 'خطوات البرهان والمعادلات المحورية.', startSec: 6, endSec: 12 },
            { titleAr: 'الجزء 3: أمثلة تطبيقية وخلاصة الدرس', summary: 'تطبيقات ومسائل لتثبيت الفهم.', startSec: 12, endSec: 18 },
          ];

      await prisma.videoPart.createMany({
        data: partsToCreate.map((p, idx) => ({
          lessonId: lesson.id,
          titleAr: p.titleAr,
          summary: p.summary,
          startSec: p.startSec,
          endSec: p.endSec,
          sortOrder: idx + 1,
        })),
      });
    }
  }

  // Update Hero Subtitle setting to highlight 100% free & Likardo
  await prisma.siteSetting.upsert({
    where: { key: 'heroSubtitleAr' },
    update: {
      value:
        'منصة الأستاذ Likardo التعليمية المجانية 100% للفيزياء النظرية والرياضية وميكانيكا الكم — دروس فيديو مقسمة إلى أجزاء شرح منظمة، محرك بحث فوري يصل بك إلى الجزء المطلوب، محاكاة تفاعلية، واختبارات ذكية.',
    },
    create: {
      key: 'heroSubtitleAr',
      value:
        'منصة الأستاذ Likardo التعليمية المجانية 100% للفيزياء النظرية والرياضية وميكانيكا الكم — دروس فيديو مقسمة إلى أجزاء شرح منظمة، محرك بحث فوري يصل بك إلى الجزء المطلوب، محاكاة تفاعلية، واختبارات ذكية.',
    },
  });

  console.log('Migrated DB to Professor Likardo, 100% Free access, and VideoParts chapters successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
