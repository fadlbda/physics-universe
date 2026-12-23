'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, HelpCircle, Lightbulb, RotateCcw, Sparkles } from 'lucide-react';
import { MathFormula } from './MathFormula';

type DifficultyKey = 'EASY' | 'MEDIUM' | 'ADVANCED' | 'EXPERT';

interface DeepQuestion {
  id: string;
  difficulty: DifficultyKey;
  diffLabel: string;
  questionType: string;
  field: string;
  prompt: string;
  given: string[];
  required: string;
  lawsLatex: string;
  hint1: string;
  hint2: string;
  steps: string[];
  finalResult: string;
  scientificExplanation: string;
}

const DEEP_QUESTIONS: DeepQuestion[] = [
  {
    id: 'dq-1',
    difficulty: 'EASY',
    diffLabel: 'EASY — سهل مباشر',
    questionType: 'تطبيق القوانين',
    field: 'الميكانيكا',
    prompt: 'تؤثر قوة أفقية محصلة ثابتة على جسم ساكن موضوع على سطح أملس عديم الاحتكاك. احسب تسارع الجسم وسرعته بعد 4 ثوانٍ.',
    given: ['الكتلة m = 5 kg', 'القوة المحصلة F = 20 N', 'السرعة الابتدائية v₀ = 0 m/s', 'الزمن t = 4 s'],
    required: 'حساب التسارع الخطي a والسرعة النهائية v بعد 4 ثوانٍ.',
    lawsLatex: 'F = m a,\\quad v = v_0 + a t',
    hint1: 'استخدم قانون نيوتن الثاني لإيجاد التسارع أولاً من قسمة القوة على الكتلة.',
    hint2: 'بعد الحصول على التسارع a = F/m، عوّض في معادلة الحركة الأولى v = v₀ + a·t.',
    steps: [
      'نحسب التسارع: a = F / m = 20 / 5 = 4 m/s².',
      'نحسب السرعة النهائية: v = 0 + (4)(4) = 16 m/s.',
    ],
    finalResult: 'a = 4 m/s²  ،  v = 16 m/s',
    scientificExplanation: 'في غياب الاحتكاك تتحول القوة المحصلة بالكامل إلى معدل تغيّر منتظم في الزخم الخطي، فينمو مقدار السرعة خطياً مع الزمن.',
  },
  {
    id: 'dq-2',
    difficulty: 'EASY',
    diffLabel: 'EASY — سهل مباشر',
    questionType: 'تعريفية وفهم المفاهيم',
    field: 'البصريات والضوء',
    prompt: 'ينتقل شعاع ضوء أحادي اللون من الفراغ إلى وسط من الألماس النقي. احسب سرعة الضوء داخل الألماس، وبيّن ماذا يحدث لتردده وطوله الموجي.',
    given: ['سرعة الضوء في الفراغ c = 299,792,458 m/s ≈ 3.00×10⁸ m/s', 'معامل انكسار الألماس n = 2.417'],
    required: 'سرعة الضوء v داخل الألماس وتحديد سلوك التردد f والطول الموجي λ.',
    lawsLatex: 'v = \\frac{c}{n},\\quad \\lambda = \\frac{\\lambda_0}{n},\\quad f = \\text{const}',
    hint1: 'معامل الانكسار n هو نسبة سرعة الضوء في الفراغ إلى سرعته في الوسط.',
    hint2: 'اقسم c على 2.417، وتذكّر أن التردد تحدده ذبذبة المصدر الضوئي فقط ولا يتغير بعبور الحد الفاصل.',
    steps: [
      'v = 299,792,458 / 2.417 ≈ 1.240 × 10⁸ m/s (نحو 124,035 km/s).',
      'يبقى التردد f ثابتاً تماماً، بينما ينقص الطول الموجي بنسبة 1/2.417.',
    ],
    finalResult: 'v ≈ 1.24 × 10⁸ m/s (تردد ثابت، طول موجي أقل)',
    scientificExplanation: 'تتفاعل الموجة الكهرومغناطيسية مع إلكترونات ذرات الألماس فتتأخر طورياً، مما يقلل سرعة الطور والطول الموجي مع بقاء التردد محفوظاً.',
  },
  {
    id: 'dq-3',
    difficulty: 'MEDIUM',
    diffLabel: 'MEDIUM — متوسط متعدد الخطوات',
    questionType: 'مسألة حسابية',
    field: 'الميكانيكا والتروس',
    prompt: 'في صندوق تروس دقيق، يدير ترس قائد صغير ترساً منقاداً أكبر منه. إذا كان المحرك يزود الترس القائد بعزم 12 N·m وبسرعة دوران 900 rpm، احسب السرعة الزاوية والعزم الناتج عند الترس المنقاد (بافتراض كفاءة مثالية 100%).',
    given: ['عدد أسنان الترس القائد N₁ = 20', 'عدد أسنان الترس المنقاد N₂ = 60', 'العزم الداخل τ₁ = 12 N·m', 'السرعة ω₁ = 900 rpm'],
    required: 'حساب سرعة الدوران ω₂ (بوحدة rpm) والعزم الناتج τ₂ (بوحدة N·m).',
    lawsLatex: '\\frac{\\tau_2}{\\tau_1} = \\frac{\\omega_1}{\\omega_2} = \\frac{N_2}{N_1}',
    hint1: 'احسب أولاً نسبة التروس الميكانيكية (Gear Ratio) وهي N₂ / N₁.',
    hint2: 'الترس الأكبر يدور أبطأ بنسبة النسبة نفسها، بينما يتضاعف العزم بنفس النسبة لحفظ القدرة P = τ·ω.',
    steps: [
      'نسبة التروس: i = N₂ / N₁ = 60 / 20 = 3.',
      'السرعة الزاوية الناتجة: ω₂ = ω₁ / 3 = 900 / 3 = 300 rpm.',
      'العزم الدوراني الناتج: τ₂ = τ₁ × 3 = 12 × 3 = 36 N·m.',
    ],
    finalResult: 'ω₂ = 300 rpm  ،  τ₂ = 36 N·m',
    scientificExplanation: 'التروس لا تخلق طاقة جديدة؛ بل تُبادل السرعة الزاوية بالعزم مع بقاء القدرة الميكانيكية P = τ₁ω₁ = τ₂ω₂ ثابتة.',
  },
  {
    id: 'dq-4',
    difficulty: 'MEDIUM',
    diffLabel: 'MEDIUM — متوسط متعدد الخطوات',
    questionType: 'تفسير الظواهر وتطبيق',
    field: 'الفلك والجاذبية',
    prompt: 'احسب الزمن الذي يستغرقه ضوء الشمس للوصول إلى كوكب المريخ، وقارن تسارع الجاذبية السطحية عليه بجاذبية الأرض.',
    given: ['بعد المريخ عن الشمس d = 1.524 AU (حيث 1 AU = 1.496×10¹¹ m)', 'c = 2.998×10⁸ m/s', 'g_Mars = 3.721 m/s²', 'g_Earth = 9.807 m/s²'],
    required: 'زمن رحلة الضوء بالدقائق والثواني، ونسبة جاذبية المريخ إلى الأرض.',
    lawsLatex: 't = \\frac{d}{c},\\quad \\frac{g_{\\text{Mars}}}{g_{\\text{Earth}}}',
    hint1: 'حوّل المسافة من الوحدة الفلكية AU إلى المتر أولاً ثم اقسم على سرعة الضوء c.',
    hint2: 'ستحصل على الزمن بالثواني (حوالي 760 ثانية)؛ اقسمه على 60 لتحويله إلى دقائق وثوانٍ.',
    steps: [
      'المسافة بالمتر: d = 1.524 × 1.496 × 10¹¹ ≈ 2.280 × 10¹¹ m.',
      'الزمن بالثواني: t = 2.280 × 10¹¹ / 2.998 × 10⁸ ≈ 760.5 s = 12 دقيقة و41 ثانية.',
      'نسبة الجاذبية: 3.721 / 9.807 ≈ 0.379 (نحو 38% من جاذبية الأرض).',
    ],
    finalResult: 't ≈ 12 دقيقة و41 ثانية  ،  g_Mars ≈ 0.38 g_Earth',
    scientificExplanation: 'لهذا السبب يوجد تأخير اتصالات لاسلكي لا يقل عن 12 دقيقة في اتجاه واحد مع مركبات المريخ؛ لأن إشارات الراديو تنتقل بسرعة الضوء c.',
  },
  {
    id: 'dq-5',
    difficulty: 'ADVANCED',
    diffLabel: 'ADVANCED — متقدم تحليلي',
    questionType: 'مسألة تحليلية',
    field: 'الميكانيكا التحليلية',
    prompt: 'استنتج معادلة حركة بندول بسيط كتلته m وطول خيطه L باستخدام صياغة لاغرانج، ثم بيّن متى يؤول النظام إلى حركة توافقية بسيطة.',
    given: ['الإحداثي المعمم هو الزاوية θ', 'طول الخيط الثابت L', 'تسارع الجاذبية g'],
    required: 'كتابة دالة لاغرانج L = T - V واشتقاق المعادلة التفاضلية للحركة.',
    lawsLatex: 'L = \\frac{1}{2}mL^2\\dot{\\theta}^2 + mgL\\cos\\theta,\\quad \\frac{d}{dt}\\frac{\\partial L}{\\partial \\dot{\\theta}} - \\frac{\\partial L}{\\partial \\theta} = 0',
    hint1: 'سرعة الكتلة المماسية هي v = L·θ̇، وارتفاعها بالنسبة لنقطة التعليق هو y = −L·cos θ.',
    hint2: 'احسب ∂L/∂θ̇ = mL²θ̇ ومشتقتها الزمنية mL²θ̈، ثم احسب ∂L/∂θ = −mgL sin θ.',
    steps: [
      'الطاقة الحركية T = ½ m L² θ̇²، وطاقة الوضع V = −m g L cos θ.',
      'دالة لاغرانج: L = ½ m L² θ̇² + m g L cos θ.',
      'بالتعويض في أويلر-لاغرانج: m L² θ̈ + m g L sin θ = 0 ⇒ θ̈ + (g/L) sin θ = 0.',
      'عند الزوايا الصغيرة (θ ≪ 1 rad) يكون sin θ ≈ θ فتصبح حركة توافقية بسيطة بدور T = 2π√(L/g).',
    ],
    finalResult: 'θ̈ + (g / L) sin θ = 0',
    scientificExplanation: 'تُغني صياغة لاغرانج عن حساب قوة الشد في الخيط كقوة تقييد، وتنتج المعادلة الدقيقة للزوايا الكبيرة والصغيرة معاً.',
  },
  {
    id: 'dq-6',
    difficulty: 'ADVANCED',
    diffLabel: 'ADVANCED — متقدم تحليلي',
    questionType: 'استنتاج وربط قوانين',
    field: 'الكهرباء والمغناطيسية',
    prompt: 'يدخل بروتون بسرعة v عمودياً على مجال مغناطيسي منتظم B. استنتج نصف قطر المسار الدائري r والزمن الدوري لدورة كاملة T، وبيّن لماذا لا يعتمد التردد الدوراني على سرعة البروتون.',
    given: ['شحنة البروتون q', 'كتلته m', 'سرعته العمودية v', 'شدة المجال المغناطيسي B'],
    required: 'اشتقاق r وT وإثبات استقلال التردد الدوراني (تردد السيكلوترون) عن v.',
    lawsLatex: 'q v B = \\frac{m v^2}{r},\\quad T = \\frac{2\\pi r}{v}',
    hint1: 'القوة المغناطيسية عمودية دائماً على السرعة، لذا تعمل كقوة مركزية صافية دون بذل شغل.',
    hint2: 'اختصر v من طرفي qvB = mv²/r للحصول على r، ثم عوّض r في T = 2πr/v.',
    steps: [
      'بمساواة قوة لورنتز بالقوة المركزية: q v B = m v² / r ⇒ r = m v / (q B).',
      'بالتعويض في الزمن الدوري: T = 2π (m v / q B) / v = 2π m / (q B).',
      'التردد الدوراني f = q B / (2π m) مستقل تماماً عن v في النظام غير النسبي.',
    ],
    finalResult: 'r = mv / (qB)  ،  T = 2πm / (qB)',
    scientificExplanation: 'زيادة السرعة تضاعف نصف قطر الدائرة بنفس النسبة فتظل مدة إتمام الدورة ثابتة؛ وهو المبدأ الفيزيائي لعمل معجلات السيكلوترون.',
  },
  {
    id: 'dq-7',
    difficulty: 'EXPERT',
    diffLabel: 'EXPERT — تحدي علمي متخصص',
    questionType: 'تحدي علمي وربط مفاهيم',
    field: 'النسبية الخاصة',
    prompt: 'تتحرك مركبة فضائية بسرعة v = 0.80c بالنسبة للأرض. إذا رصد رواد المركبة مرور 6 سنوات على ساعاتهم الذاتية، فكم سنة مرّت على ساعات المراقبين على الأرض؟ وما الطاقة الحركية النسبية لجسيم كتلته السكونية m₀؟',
    given: ['v = 0.80 c', 'الزمن الذاتي Δτ = 6 سنوات'],
    required: 'حساب معامل لورنتز γ، الزمن الأرضي Δt، والطاقة الحركية النسبية K بدلالة m₀c².',
    lawsLatex: '\\gamma = \\frac{1}{\\sqrt{1 - v^2/c^2}},\\quad \\Delta t = \\gamma\\,\\Delta\\tau,\\quad K = (\\gamma - 1)m_0 c^2',
    hint1: 'احسب 1 − (0.8)² = 1 − 0.64 = 0.36 وجذره التربيعي هو 0.6.',
    hint2: 'ستجد γ = 1 / 0.6 = 5/3 ≈ 1.667؛ اضربها في Δτ ثم احسب (γ − 1) m₀c².',
    steps: [
      'γ = 1 / √(1 − 0.64) = 1 / 0.6 = 5/3 ≈ 1.667.',
      'الزمن على الأرض: Δt = (5/3) × 6 = 10 سنوات أرضية كاملة.',
      'الطاقة الحركية النسبية: K = (5/3 − 1) m₀ c² = (2/3) m₀ c² ≈ 0.667 m₀ c².',
    ],
    finalResult: 'γ = 5/3  ،  Δt = 10 سنوات  ،  K = (2/3) m₀c²',
    scientificExplanation: 'عند 80% من سرعة الضوء تفشل الصيغة الكلاسيكية ½mv² (التي تعطي 0.32 m₀c² فقط — أي أقل من نصف القيمة الحقيقية)، ويتمدد الزمن بنسبة 66.7%.',
  },
  {
    id: 'dq-8',
    difficulty: 'EXPERT',
    diffLabel: 'EXPERT — تحدي علمي متخصص',
    questionType: 'مسألة مركبة كمومية',
    field: 'فيزياء الكم',
    prompt: 'جسيم كتلته m محصور في بئر جهد لا نهائي أحادي البعد عرضه L. إذا انتقل الجسيم من المستوى الثالث (n = 3) إلى المستوى الأول (n = 1) وبعث فوتوناً، احسب طاقة الفوتون المنبعث بدلالة طاقة الحالة الأرضية E₁.',
    given: ['مستوى البداية n_i = 3', 'مستوى النهاية n_f = 1', 'E_n = n² E₁ حيث E₁ = π²ℏ² / (2mL²)'],
    required: 'حساب طاقة الفوتون ΔE = E₃ − E₁ وتوضيح لماذا لا يمكن أن تكون طاقة الجسيم صفراً.',
    lawsLatex: 'E_n = \\frac{n^2 \\pi^2 \\hbar^2}{2 m L^2} = n^2 E_1,\\quad \\Delta E = (n_i^2 - n_f^2) E_1',
    hint1: 'طاقة كل مستوى تتناسب طردياً مع مربع العدد الكمي n².',
    hint2: 'احسب E₃ = 9E₁ وE₁ = 1E₁ ثم اطرحهما لإيجاد طاقة الفوتون المنبعث.',
    steps: [
      'E₃ = 3² E₁ = 9 E₁.',
      'طاقة الفوتون المنبعث: ΔE = E₃ − E₁ = (9 − 1) E₁ = 8 E₁.',
      'لا تنعدم الطاقة (E₁ > 0) لأن انعدامها يعني p = 0 بدقة مطلقة داخل حيز محدود L مما يناقض متباينة هايزنبرغ Δx·Δp ≥ ℏ/2.',
    ],
    finalResult: 'ΔE = 8 E₁  (طاقة نقطة الصفر E₁ > 0 حتمية كمومياً)',
    scientificExplanation: 'تكميم الطاقة وطاقة نقطة الصفر هما نتيجة مباشرة للشروط الحدية للدالة الموجية ومبدأ عدم اليقين لهايزنبرغ.',
  },
  {
    id: 'dq-9',
    difficulty: 'ADVANCED',
    diffLabel: 'ADVANCED — متقدم كوني (@likardo54)',
    questionType: 'تفسير ظاهرة كونية وحساب',
    field: 'الطاقة والمادة المظلمة',
    prompt: 'وفق قوانين نيوتن والجاذبية للكتلة المرئية وحدها، يفترض أن تتناقص السرعة المدارية للنجوم البعيدة عن مركز المجرة حسب العلاقة v(r) ∝ 1/√r، لكن الرصد الفلكي لفيرا روبن أظهر بقاء السرعة ثابتة تقريباً v(r) ≈ const. استنتج كيف يجب أن تتوزع الكتلة المتراكمة M(r) داخل المجرة لتفسير هذا السلوك.',
    given: ['قوة الجذب المركزية F = G M(r) m / r² = m v² / r', 'الرصد التجريبي: v(r) = v₀ ثابتة عند الأطراف البعيدة للمجرة'],
    required: 'اشتقاق علاقة الكتلة M(r) بدلالة نصف القطر r وتفسير دلالتها على وجود هالة المادة المظلمة.',
    lawsLatex: 'v(r) = \\sqrt{\\frac{G M(r)}{r}} \\implies M(r) = \\frac{v_0^2}{G}\\,r',
    hint1: 'اربط السرعة المدارية بالكتلة المحتواة داخل نصف القطر r من خلال المساواة G M(r)/r² = v²/r.',
    hint2: 'إذا بقيت v = v₀ ثابتة مع تزايد r، فهذا يفرض أن تنمو الكتلة M(r) خطياً مع r (أي M(r) ∝ r).',
    steps: [
      'من اتزان الجاذبية مع التسارع المركزي: v² = G M(r) / r.',
      'بإعادة الترتيب: M(r) = (v₀² / G) · r، أي أن الكتلة تزداد طردياً مع البعد عن المركز حتى خارج القرص المرئي.',
      'وبما أن كثافة النجوم والغاز المرئي تنخفض بشدة في الأطراف، نستنتج وجود هالة كروية ضخمة غير مرئية من المادة المظلمة (≈ 27% من الكون).',
    ],
    finalResult: 'M(r) = (v₀² / G) r  ⇒  دليل رياضي مباشر على هالة المادة المظلمة',
    scientificExplanation: 'منحنيات دوران المجرات المسطّحة تُعد من أقوى الأدلة الفيزيائية الرياضية على وجود المادة المظلمة التي لا تتفاعل كهرومغناطيسياً لكنها تمارس جاذبية حقيقية.',
  },
  {
    id: 'dq-10',
    difficulty: 'EXPERT',
    diffLabel: 'EXPERT — تحدي كوني (@likardo54)',
    questionType: 'تحليل معادلات النسبية والكونيات',
    field: 'الطاقة المظلمة والكونيات',
    prompt: 'في معادلة فريدمان الثانية لتسارع توسّع الكون ä/a = -(4πG/3)(ρ + 3P/c²) + Λc²/3، ما الشرط الرياضي على معادلة الحالة w = P/(ρc²) لكي تسبب الطاقة المظلمة توسّعاً متسارعاً (ä > 0)؟',
    given: ['معادلة فريدمان للتسارع', 'معادلة الحالة للمائع الكوني P = w ρ c²'],
    required: 'إيجاد الحد الأعلى لقيمة المعامل w الذي يؤدي إلى تسارع كوني موجب وتحديد قيمة w للثابت الكوني Λ.',
    lawsLatex: '\\frac{\\ddot{a}}{a} = -\\frac{4\\pi G}{3}\\rho(1 + 3w) > 0 \\iff w < -\\frac{1}{3}',
    hint1: 'تجاهل أولاً الحد المستقل للثابت الكوني وأدمجه في كثافة وضغط الطاقة المظلمة بحيث تكون ρ + 3P/c² < 0.',
    hint2: 'عوّض P = w ρ c² في المتباينة ρ(1 + 3w) < 0 وحلها لإيجاد w.',
    steps: [
      'لكي يكون التسارع موجباً (ä > 0) يجب أن يكون المقدار (ρ + 3P/c²) سالباً.',
      'بالتعويض عن P = w ρ c² نحصل على 1 + 3w < 0 ⇒ w < -1/3.',
      'في حالة الثابت الكوني Λ (طاقة الفراغ) يكون الضغط سالباً تماماً P = -ρc²، أي w = -1 < -1/3 مما يولّد تسارعاً كونياً دائماً.',
    ],
    finalResult: 'w < -1/3  (وللثابت الكوني Λ تكون w = -1)',
    scientificExplanation: 'في النسبية العامة يسهم الضغط أيضاً في توليد الجاذبية؛ لذا فإن الضغط السالب القوي للطاقة المظلمة (w = -1) يعمل كـ «جاذبية طاردة» تدفع نسيج الزمكان للتوسّع المتسارع.',
  },
];

export function DeepQuestionBank() {
  const [diffFilter, setDiffFilter] = useState<'ALL' | DifficultyKey>('ALL');
  const [revealStage, setRevealStage] = useState<Record<string, number>>({});
  const [attempts, setAttempts] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    if (diffFilter === 'ALL') return DEEP_QUESTIONS;
    return DEEP_QUESTIONS.filter((q) => q.difficulty === diffFilter);
  }, [diffFilter]);

  const setStage = (id: string, stage: number) => {
    setRevealStage((prev) => ({ ...prev, [id]: Math.max(prev[id] || 0, stage) }));
  };

  return (
    <section className="section" id="deep-question-bank">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
              <HelpCircle size={14} aria-hidden="true" />
              <span>DEEP QUESTION BANK • بنك الأسئلة العلمية المتدرّج</span>
            </span>
            <h2 className="section-title">مسائل علمية عميقة بتدرّج ذكي (تلميح واحد ← الحل الكامل)</h2>
            <p className="section-sub">
              لا نكشف الحل مباشرة قبل تفكيرك: اقرأ المعطيات والمطلوب، اكتب محاولتك، ثم استخدم التلميح الوحيد قبل إظهار الاشتقاق والحل الكامل.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {[
              { k: 'ALL', l: 'جميع المستويات' },
              { k: 'EASY', l: 'EASY' },
              { k: 'MEDIUM', l: 'MEDIUM' },
              { k: 'ADVANCED', l: 'ADVANCED' },
              { k: 'EXPERT', l: 'EXPERT' },
            ].map((f) => (
              <button
                key={f.k}
                type="button"
                className={`btn btn-sm ${diffFilter === f.k ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setDiffFilter(f.k as 'ALL' | DifficultyKey)}
              >
                {f.l}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gap: 20 }}>
          {filtered.map((q) => {
            const stage = revealStage[q.id] || 0;
            return (
              <article key={q.id} className="glass-card" style={{ padding: 24, display: 'grid', gap: 16 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    <span className="badge badge-gold mono">{q.diffLabel}</span>
                    <span className="badge">{q.field}</span>
                    <span className="badge">{q.questionType}</span>
                  </div>
                  {stage > 0 && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ minBlockSize: 36 }}
                      onClick={() => setRevealStage((prev) => ({ ...prev, [q.id]: 0 }))}
                    >
                      <RotateCcw size={14} aria-hidden="true" />
                      <span>إخفاء الحل</span>
                    </button>
                  )}
                </div>

                <h3 style={{ fontSize: '1.08rem', fontWeight: 700, lineHeight: 1.7 }}>{q.prompt}</h3>

                {/* Given Data & Required */}
                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="glass-panel" style={{ padding: 14, display: 'grid', gap: 6 }}>
                    <strong style={{ fontSize: '0.84rem', color: 'var(--gold)' }}>البيانات المعطاة:</strong>
                    <ul style={{ margin: 0, paddingInlineStart: 18, display: 'grid', gap: 4, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                      {q.given.map((g) => (
                        <li key={g}>{g}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="glass-panel" style={{ padding: 14, display: 'grid', gap: 8, alignContent: 'start' }}>
                    <strong style={{ fontSize: '0.84rem', color: 'var(--gold)' }}>المطلوب:</strong>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>{q.required}</p>
                    <div>
                      <label htmlFor={`attempt-${q.id}`} className="visually-hidden">سجّل محاولتك قبل عرض الحل</label>
                      <input
                        id={`attempt-${q.id}`}
                        type="text"
                        className="input"
                        style={{ minBlockSize: 42, fontSize: '0.86rem' }}
                        value={attempts[q.id] || ''}
                        onChange={(e) => setAttempts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                        placeholder="اكتب إجابتك أو خطوتك الأولى هنا قبل فتح الحل..."
                      />
                    </div>
                  </div>
                </div>

                {/* Single Hint + Full Solution Buttons */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${stage >= 1 ? 'btn-secondary' : 'btn-ghost'}`}
                    onClick={() => setStage(q.id, 1)}
                  >
                    <Lightbulb size={16} aria-hidden="true" />
                    <span>تلميح</span>
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${stage >= 2 ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setStage(q.id, 2)}
                  >
                    <Eye size={16} aria-hidden="true" />
                    <span>إظهار الحل الكامل</span>
                  </button>
                </div>

                {/* Stage 1: Single Hint Only */}
                {stage >= 1 && (
                  <div className="glass-panel" style={{ padding: 14, borderColor: 'var(--border-gold)' }}>
                    <strong style={{ fontSize: '0.84rem', color: 'var(--gold)' }}>تلميح: </strong>
                    <span className="text-secondary" style={{ fontSize: '0.88rem' }}>{q.hint1}</span>
                  </div>
                )}

                {/* Stage 2: Full Verified Solution + Laws */}
                {stage >= 2 && (
                  <div
                    className="glass-panel"
                    style={{
                      padding: 18,
                      display: 'grid',
                      gap: 12,
                      borderColor: 'var(--emerald)',
                      background: 'rgba(77, 168, 133, 0.07)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--emerald)', fontWeight: 800 }}>
                      <CheckCircle2 size={18} aria-hidden="true" />
                      <span>أحسنت على التفكير العلمي! إليك القانون وخطوات الحل المراجعة:</span>
                    </div>
                    <MathFormula latex={q.lawsLatex} />
                    <ol style={{ margin: 0, paddingInlineStart: 20, display: 'grid', gap: 6, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                      {q.steps.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                    <div
                      className="formula-box"
                      style={{ direction: 'rtl', fontFamily: 'var(--font-arabic)', color: 'var(--gold)', fontWeight: 800 }}
                    >
                      النتيجة النهائية: {q.finalResult}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                      <Sparkles size={16} style={{ color: 'var(--gold)', flexShrink: 0, marginBlockStart: 3 }} aria-hidden="true" />
                      <p><strong>التفسير العلمي: </strong>{q.scientificExplanation}</p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
