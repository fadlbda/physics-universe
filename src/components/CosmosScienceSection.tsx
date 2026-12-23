'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Compass,
  Gauge,
  HelpCircle,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  Axis3DIcon,
  ForceVectorIcon,
  MagnetFluxIcon,
  MechanicalGearsIcon,
  PendulumWaveIcon,
  PlanetOrbitIcon,
  PrismOpticsIcon,
  QuantumAtomIcon,
} from './PhysicsIcons';
import { MathFormula } from './MathFormula';

const SCIENCE_DISCIPLINES = [
  {
    icon: QuantumAtomIcon,
    title: 'ميكانيكا الكم والذرة',
    desc: 'الدوال الموجية، فضاء هيلبرت، النفق الكمومي، ومبدأ عدم اليقين.',
    formula: 'i\\hbar\\frac{\\partial\\psi}{\\partial t} = \\hat{H}\\psi',
  },
  {
    icon: MechanicalGearsIcon,
    title: 'الميكانيكا والتروس والعزم',
    desc: 'العزم الدوراني، عزم القصور الذاتي، التروس الدقيقة، وحفظ الزخم الزاوي.',
    formula: '\\vec{\\tau} = \\vec{r}\\times\\vec{F} = I\\vec{\\alpha}',
  },
  {
    icon: Axis3DIcon,
    title: 'المحاور ثلاثية الأبعاد والجيروسكوب',
    desc: 'الإحداثيات الكروية والأسطوانية، البدارية المحورية، وموترات الدوران.',
    formula: '\\vec{L} = I\\vec{\\omega},\\quad \\Omega_p = \\frac{\\tau}{L}',
  },
  {
    icon: PlanetOrbitIcon,
    title: 'الفضاء ودقة مدارات الكواكب',
    desc: 'قوانين كبلر الثلاثة، الشذوذ المداري، سرعة الإفلات، وحركة الأقمار.',
    formula: 'T^2 = \\frac{4\\pi^2}{GM}a^3,\\quad v_e = \\sqrt{\\frac{2GM}{R}}',
  },
  {
    icon: PendulumWaveIcon,
    title: 'الاهتزازات والموجات التوافقية',
    desc: 'البندول الفيزيائي، الرنين، المعادلات الموجية، وتحليل فورييه.',
    formula: '\\ddot{\\theta} + \\frac{g}{L}\\sin\\theta = 0',
  },
  {
    icon: MagnetFluxIcon,
    title: 'الكهرومغناطيسية والتدفق',
    desc: 'معادلات ماكسويل الأربع، قوة لورنتز، والحث الكهرومغناطيسي.',
    formula: '\\vec{F} = q(\\vec{E} + \\vec{v}\\times\\vec{B})',
  },
  {
    icon: PrismOpticsIcon,
    title: 'البصريات والفيزياء الرياضية',
    desc: 'التداخل، الحيود، تحليل الطيف، والانكسار الضوئي الدقيق.',
    formula: 'n_1\\sin\\theta_1 = n_2\\sin\\theta_2',
  },
  {
    icon: ForceVectorIcon,
    title: 'متجهات القوى وصياغة لاغرانج',
    desc: 'مبدأ الفعل الأقل، معادلات أويلر-لاغرانج، ونظرية نويثر للتناظر.',
    formula: '\\frac{d}{dt}\\frac{\\partial L}{\\partial \\dot{q}} - \\frac{\\partial L}{\\partial q} = 0',
  },
];

const MECHANICS_BRANCHES = [
  {
    code: 'M-01',
    title: 'الميكانيكا الكلاسيكية النيوتونية',
    detail: 'دراسة حركة الأجسام تحت تأثير القوى، الكتلة والقصور الذاتي، قوانين نيوتن الثلاثة، الشغل والطاقة والزخم الخطي.',
    latex: '\\vec{F} = \\frac{d\\vec{p}}{dt} = m\\vec{a}',
  },
  {
    code: 'M-02',
    title: 'ميكانيكا الأجسام الصلبة والتروس والعزم',
    detail: 'تحليل الدوران حول المحاور، عزم القصور الذاتي، نسب التروس الدقيقة لمضاعفة العزم، واستقرار الجيروسكوب والبدارية.',
    latex: '\\frac{\\tau_2}{\\tau_1} = \\frac{\\omega_1}{\\omega_2} = \\frac{N_2}{N_1},\\quad \\Omega_p = \\frac{Mgr}{I\\omega}',
  },
  {
    code: 'M-03',
    title: 'الميكانيكا التحليلية (لاغرانج وهاملتون)',
    detail: 'صياغة الحركة عبر الطاقة الكامنة والحركية ومبدأ الفعل الأقل بدلاً من القوى المباشرة، واشتقاق قوانين الحفظ بنظرية نويثر.',
    latex: 'L = T - V,\\quad \\frac{d}{dt}\\frac{\\partial L}{\\partial \\dot{q}_i} - \\frac{\\partial L}{\\partial q_i} = 0',
  },
  {
    code: 'M-04',
    title: 'الميكانيكا السماوية ودقة المدارات',
    detail: 'حساب مسارات الكواكب الإهليلجية، قوانين كبلر الثلاثة، نقاط لاغرانج، سرعة المدار الدائري، وسرعة الإفلات من الجاذبية.',
    latex: 'v_{\\text{orb}} = \\sqrt{\\frac{GM}{r}},\\quad v_e = \\sqrt{\\frac{2GM}{R}}',
  },
  {
    code: 'M-05',
    title: 'ميكانيكا الموائع والمرونة والاهتزازات',
    detail: 'جريان السوائل والغازات، معادلة برنولي، الإجهاد والانفعال المرن، البندول الفيزيائي، والرنين التوافقي.',
    latex: 'P + \\frac{1}{2}\\rho v^2 + \\rho gh = \\text{const}',
  },
  {
    code: 'M-06',
    title: 'ميكانيكا الكم والميكانيكا النسبية',
    detail: 'سلوك الجسيمات دون الذرية عبر الدوال الموجية والمؤثرات، وتصحيح الزخم والطاقة عند السرعات القريبة من سرعة الضوء.',
    latex: '\\vec{p} = \\gamma m_0\\vec{v},\\quad \\hat{p} = -i\\hbar\\nabla',
  },
];

const PHYSICS_BRANCHES = [
  {
    code: 'P-01',
    title: 'الكهرومغناطيسية ومعادلات ماكسويل',
    detail: 'توحيد الكهرباء والمغناطيسية، الحث الكهرومغناطيسي، انتشار الموجات في الفراغ بسرعة الضوء الثابتة، وقوة لورنتز.',
    latex: '\\nabla \\times \\mathbf{E} = -\\frac{\\partial \\mathbf{B}}{\\partial t},\\quad c = \\frac{1}{\\sqrt{\\mu_0\\varepsilon_0}}',
  },
  {
    code: 'P-02',
    title: 'فيزياء الضوء والبصريات الدقيقة',
    detail: 'طبيعة الضوء المزدوجة (موجة وفوتون)، انكسار الضوء وتباطؤه الظاهري داخل الأوساط المادية، التداخل، الحيود والاستقطاب.',
    latex: 'v = \\frac{c}{n},\\quad E = hf = \\frac{hc}{\\lambda}',
  },
  {
    code: 'P-03',
    title: 'النسبية الخاصة والعامة وفيزياء الجاذبية',
    detail: 'ثبات سرعة الضوء لجميع المراقبين، تمدد الزمن وانكماش الطول، انحناء الزمكان بالكتلة، وانتشار موجات الجاذبية بسرعة c.',
    latex: 'G_{\\mu\\nu} = \\frac{8\\pi G}{c^4}T_{\\mu\\nu},\\quad \\gamma = \\frac{1}{\\sqrt{1 - v^2/c^2}}',
  },
  {
    code: 'P-04',
    title: 'الديناميكا الحرارية والفيزياء الإحصائية',
    detail: 'العلاقة بين الحرارة والشغل والطاقة الداخلية، الإنتروبيا وسهم الزمن، وكفاءة المحركات الحرارية وتوزيعات الجسيمات.',
    latex: 'dU = \\delta Q - \\delta W,\\quad S = k_B\\ln\\Omega',
  },
  {
    code: 'P-05',
    title: 'الفيزياء الذرية والنووية والجسيمات',
    detail: 'بنية الذرة وأطياف الانبعاث، طاقة الربط النووي، الاندماج والانشطار، والنفق الكمومي داخل قلب النجوم.',
    latex: 'E^2 = (pc)^2 + (m_0 c^2)^2',
  },
  {
    code: 'P-06',
    title: 'الفيزياء الفلكية والفيزياء الرياضية',
    detail: 'فيزياء النجوم والثقوب السوداء وأفق الحدث، إلى جانب التحليل الرياضي للمؤثرات التفاضلية، فورييه، وفضاءات هيلبرت.',
    latex: 'r_s = \\frac{2GM}{c^2},\\quad \\hat{f}(k) = \\int_{-\\infty}^{\\infty} f(x)e^{-ikx}\\,dx',
  },
];

const OPTICAL_MEDIA = [
  { id: 'vacuum', name: 'الفراغ التام (Vacuum)', n: 1.0, note: 'الحد الأقصى للسرعة في الكون (دقيق بالتعريف الدولي)' },
  { id: 'air', name: 'الهواء الجوي (STP)', n: 1.000293, note: 'تباطؤ ضئيل جداً بنسبة 0.029% فقط' },
  { id: 'water', name: 'الماء النقي (Water)', n: 1.333, note: 'ينخفض الطول الموجي وتصبح السرعة 75% من c' },
  { id: 'glass', name: 'الزجاج البصري (Crown Glass)', n: 1.52, note: 'مستخدم في العدسات الدقيقة والمناشير الطيفية' },
  { id: 'diamond', name: 'الألماس النقي (Diamond)', n: 2.417, note: 'أعلى معامل انكسار طبيعي شائع؛ تتباطأ الموجة إلى 41.4% من c' },
];

const PLANETS_DATA = [
  { id: 'mercury', name: 'عطارد (Mercury)', au: 0.387, period: '87.97 يوم', speed: 47.36, tilt: '0.03°', gravity: 3.70, escape: 4.25, ecc: '0.2056' },
  { id: 'venus', name: 'الزهرة (Venus)', au: 0.723, period: '224.70 يوم', speed: 35.02, tilt: '177.36°', gravity: 8.87, escape: 10.36, ecc: '0.0068' },
  { id: 'earth', name: 'الأرض (Earth)', au: 1.000, period: '365.256 يوم', speed: 29.78, tilt: '23.44°', gravity: 9.807, escape: 11.186, ecc: '0.0167' },
  { id: 'mars', name: 'المريخ (Mars)', au: 1.524, period: '686.98 يوم', speed: 24.07, tilt: '25.19°', gravity: 3.721, escape: 5.027, ecc: '0.0934' },
  { id: 'jupiter', name: 'المشتري (Jupiter)', au: 5.204, period: '11.86 سنة', speed: 13.07, tilt: '3.13°', gravity: 24.79, escape: 59.5, ecc: '0.0489' },
  { id: 'saturn', name: 'زحل (Saturn)', au: 9.582, period: '29.45 سنة', speed: 9.68, tilt: '26.73°', gravity: 10.44, escape: 35.5, ecc: '0.0565' },
  { id: 'uranus', name: 'أورانوس (Uranus)', au: 19.191, period: '84.02 سنة', speed: 6.80, tilt: '97.77°', gravity: 8.69, escape: 21.3, ecc: '0.0472' },
  { id: 'neptune', name: 'نبتون (Neptune)', au: 30.07, period: '164.79 سنة', speed: 5.43, tilt: '28.32°', gravity: 11.15, escape: 23.5, ecc: '0.0086' },
];

interface TrueFalseItem {
  id: string;
  topic: string;
  statement: string;
  isTrue: boolean;
  correction: string;
  latex: string;
}

const TRUE_FALSE_ITEMS: TrueFalseItem[] = [
  {
    id: 'tf-1',
    topic: 'سرعة الجاذبية',
    statement: 'تنتشر التغيرات في مجال الجاذبية (موجات الجاذبية) بشكل لحظي وبسرعة لا نهائية في الفضاء.',
    isTrue: false,
    correction:
      'عبارة خاطئة! وفق النسبية العامة لأينشتاين وأرصاد مرصدي LIGO وVirgo (حدث GW170817)، تنتشر موجات الجاذبية بسرعة تساوي تماماً سرعة الضوء c = 299,792,458 m/s وليس بشكل لحظي.',
    latex: 'c_g = c = 299{,}792{,}458\\ \\text{m/s}',
  },
  {
    id: 'tf-2',
    topic: 'سرعة الضوء',
    statement: 'تبقى سرعة الضوء في الفراغ ثابتة تماماً لجميع المراقبين بغض النظر عن سرعة المصدر أو سرعة المراقب.',
    isTrue: true,
    correction:
      'عبارة صحيحة 100%! ثبات سرعة الضوء في الفراغ هو المسلّمة الثانية في النسبية الخاصة لأينشتاين وأثبتته تجربة مايكلسون-مورلي ومعادلات ماكسويل بدقة مطلقة.',
    latex: 'c = \\frac{1}{\\sqrt{\\mu_0\\varepsilon_0}} = 299{,}792{,}458\\ \\text{m/s}',
  },
  {
    id: 'tf-3',
    topic: 'دقة الكواكب والجاذبية',
    statement: 'تعتمد سرعة الإفلات من جاذبية أي كوكب على كتلة الصاروخ المنطلق؛ فالصاروخ الأثقل يحتاج سرعة إفلات أكبر.',
    isTrue: false,
    correction:
      'عبارة خاطئة! كتلة الصاروخ m تُختصر من طرفي معادلة الطاقة؛ لذلك تعتمد سرعة الإفلات فقط على كتلة الكوكب M ونصف قطره R (تساوي 11.186 km/s للأرض لكل الأجسام).',
    latex: '\\frac{1}{2}\\cancel{m}v_e^2 = \\frac{GM\\cancel{m}}{R} \\implies v_e = \\sqrt{\\frac{2GM}{R}}',
  },
  {
    id: 'tf-4',
    topic: 'الميكانيكا والتروس',
    statement: 'عندما يُدير ترس صغير (20 سناً) ترساً كبيراً (60 سناً)، ينخفض عدد الدورات إلى الثلث لكن يتضاعف العزم الدوراني 3 مرات (في النظام المثالي).',
    isTrue: true,
    correction:
      'عبارة صحيحة 100%! بحفظ القدرة الميكانيكية P = τ·ω، نسبة التروس 60/20 = 3 تعني انخفاض السرعة الزاوية للثلث وتضاعف العزم 3 أضعاف.',
    latex: '\\frac{\\tau_2}{\\tau_1} = \\frac{\\omega_1}{\\omega_2} = \\frac{N_2}{N_1} = \\frac{60}{20} = 3',
  },
  {
    id: 'tf-5',
    topic: 'الضوء والأوساط المادية',
    statement: 'عندما يدخل شعاع ضوئي من الهواء إلى الزجاج أو الماء، يتغير تردد الضوء (f) بينما يبقى طوله الموجي ثابتاً.',
    isTrue: false,
    correction:
      'عبارة خاطئة! عند انتقال الضوء إلى وسط شفاف معامل انكساره n، يبقى التردد f ثابتاً تماماً (يحدده المصدر)، بينما تنقص السرعة إلى v = c/n وينقص الطول الموجي إلى λ = λ₀/n.',
    latex: 'f = \\text{const},\\quad v = \\frac{c}{n},\\quad \\lambda = \\frac{\\lambda_0}{n}',
  },
  {
    id: 'tf-6',
    topic: 'المدارات الفلكية',
    statement: 'يصل ضوء الشمس إلى كوكب الأرض خلال حوالي 8 دقائق و19 ثانية، بينما يستغرق أكثر من 4 ساعات للوصول إلى نبتون.',
    isTrue: true,
    correction:
      'عبارة صحيحة 100%! لأن بعد الأرض 1 AU ≈ 149.6 مليون كم (t ≈ 499 ثانية = 8د 19ث)، وبعد نبتون 30.07 AU أي نحو 4 ساعات و10 دقائق ضوئية.',
    latex: 't_{\\oplus} = \\frac{1\\ \\text{AU}}{c} \\approx 499.005\\ \\text{s} = 8\\text{m }19\\text{s}',
  },
  {
    id: 'tf-7',
    topic: 'السقوط الحر والجاذبية',
    statement: 'في الفراغ التام (بدون مقاومة هواء)، يسقط الجسم الأثقل بسرعة أكبر من الجسم الأخف عند إسقاطهما من نفس الارتفاع.',
    isTrue: false,
    correction:
      'عبارة خاطئة! وفق مبدأ التكافؤ وتجارب غاليليو وتجربة أبولو 15 على القمر، تتساوى الكتلة القصورية مع الكتلة الجاذبية، فتتسارع جميع الأجسام بنفس التسارع g = GM/R² بغض النظر عن كتلتها.',
    latex: 'm a = \\frac{GM m}{R^2} \\implies a = g = \\frac{GM}{R^2}',
  },
  {
    id: 'tf-8',
    topic: 'الجيروسكوب والمحاور',
    statement: 'كلما زادت سرعة دوران الجيروسكوب ω حول محوره، زاد زخمه الزاوي L وأصبح أكثر استقراراً وأبطأ في حركة البدارية.',
    isTrue: true,
    correction:
      'عبارة صحيحة 100%! لأن معدل البدارية Ω_p = Mgr / (I·ω) يتناسب عكسياً مع سرعة الدوران ω، وهذا مبدأ تثبيت المحاور في الأقمار الصناعية والطائرات.',
    latex: '\\Omega_p = \\frac{Mgr}{I\\omega}',
  },
];

const VISUAL_GALLERY = [
  {
    img: '/images/planets-precision.jpg',
    badge: 'الفضاء ودقة الكواكب',
    title: 'دقة مدارات الكواكب وقوانين كبلر المدارية',
    desc: 'تصور علمي ثلاثي الأبعاد لمدارات الكواكب الإهليلجية حول الشمس مع ميل المحور القطبي وخطوط القياس الفلكية الدقيقة.',
    latex: 'r(\\theta) = \\frac{a(1 - e^2)}{1 + e\\cos\\theta}',
  },
  {
    img: '/images/axis-space.jpg',
    badge: 'المحاور والفضاء الفضي',
    title: 'المحاور الدورانية والفضاء ثلاثي الأبعاد والجيروسكوب',
    desc: 'تمثيل دقيق لمحور الدوران الفضي ومتجهات الوحدة المتعامدة (X, Y, Z) وحركة البدارية المحورية في الفضاء.',
    latex: '\\frac{d\\vec{L}}{dt} = \\vec{\\Omega}_p \\times \\vec{L}',
  },
  {
    img: '/images/mechanics-gears.jpg',
    badge: 'الميكانيكا الدقيقة والعزوم',
    title: 'التروس الفلكية، العزم الدوراني، والبندول التوافقي',
    desc: 'نموذج ميكانيكي فضي يجمع التروس المدارية دقيقة التسنين مع مسارات البندول ومتجهات القوة والعزم.',
    latex: 'P = \\vec{\\tau} \\cdot \\vec{\\omega},\\quad \\frac{\\omega_1}{\\omega_2} = \\frac{N_2}{N_1}',
  },
];

interface QAItem {
  id: string;
  category: 'SPACE' | 'MECHANICS' | 'QUANTUM' | 'EM';
  catLabel: string;
  question: string;
  answer: string;
  latex?: string;
}

const QA_BANK: QAItem[] = [
  {
    id: 'qa-1',
    category: 'SPACE',
    catLabel: 'الفضاء ودقة الكواكب',
    question: 'لماذا تتحرك الكواكب بسرعة أكبر عند اقترابها من الشمس (الحضيض) وأبطأ عند ابتعادها (الأوج)؟',
    answer:
      'بسبب قانون حفظ الزخم الزاوي وقانون كبلر الثاني (قانون المساحات المتساوية). بما أن قوة الجاذبية الشمسية قوة مركزية، فإن عزمها يساوي صفراً، فيبقى الزخم الزاوي L = m·r·v ثابتاً؛ وعندما تنقص المسافة r تزداد السرعة المدارية v تلقائياً.',
    latex: 'L = m r v_{\\perp} = \\text{const},\\quad \\frac{dA}{dt} = \\frac{L}{2m}',
  },
  {
    id: 'qa-2',
    category: 'SPACE',
    catLabel: 'الفضاء ودقة الكواكب',
    question: 'ما هي أهمية ميل محور دوران الأرض البالغ 23.44° بالضبط؟',
    answer:
      'ميل محور الأرض بالنسبة لمستوى مدارها حول الشمس هو السبب المباشر لتعاقب الفصول الأربعة وتوازن توزيع الطاقة الشمسية على الكوكب. ولولا استقرار هذا المحور بفضل جاذبية القمر، لتعرض مناخ الأرض لتقلبات عنيفة.',
    latex: '\\theta_{\\text{axial}} \\approx 23.439^\\circ',
  },
  {
    id: 'qa-3',
    category: 'SPACE',
    catLabel: 'الفضاء ودقة الكواكب',
    question: 'كيف نحسب سرعة الإفلات اللازمة لمغادرة جاذبية أي كوكب؟',
    answer:
      'تُحسب بمساواة الطاقة الحركية مع طاقة الوضع الجاذبية بحيث تصبح الطاقة الكلية صفراً عند اللانهاية. للأرض تساوي 11.186 km/s وللمشتري 59.5 km/s.',
    latex: '\\frac{1}{2}mv_e^2 = \\frac{GMm}{R} \\implies v_e = \\sqrt{\\frac{2GM}{R}}',
  },
  {
    id: 'qa-4',
    category: 'MECHANICS',
    catLabel: 'المحاور والميكانيكا',
    question: 'لماذا لا يسقط الجيروسكوب الدوّار بسرعة عالية رغم تأثير الجاذبية؟',
    answer:
      'لأن الجيروسكوب يمتلك زخماً زاوياً كبيراً L على طول محوره الدوراني. عزم الجاذبية τ لا يُسقط المحور مباشرة، بل يُحدث تغيراً عمودياً في اتجاه متجه الزخم الزاوي يؤدي إلى حركة دورانية مستقرة تُعرف بالبدارية (Precession).',
    latex: '\\vec{\\tau} = \\frac{d\\vec{L}}{dt} \\implies \\Omega_p = \\frac{Mgr}{I\\omega}',
  },
  {
    id: 'qa-5',
    category: 'MECHANICS',
    catLabel: 'المحاور والميكانيكا',
    question: 'كيف تضاعف التروس الميكانيكية (Gears) العزم الدوراني وما علاقتها بالسرعة؟',
    answer:
      'في نظام تروس مثالي تبقى القدرة ثابتة (P = τ·ω). عندما يدير ترس صغير (N₁ سن) ترساً كبيراً (N₂ سن)، تنخفض السرعة الزاوية بنسبة N₁/N₂ لكن يتضاعف العزم الدوراني بنفس النسبة N₂/N₁.',
    latex: '\\frac{\\tau_2}{\\tau_1} = \\frac{\\omega_1}{\\omega_2} = \\frac{N_2}{N_1}',
  },
  {
    id: 'qa-6',
    category: 'MECHANICS',
    catLabel: 'المحاور والميكانيكا',
    question: 'ما الفرق الجوهري بين ميكانيكا نيوتن وميكانيكا لاغرانج؟',
    answer:
      'تعتمد ميكانيكا نيوتن على المتجهات والقوى بما فيها قوى التقييد المعقدة، بينما تستخدم ميكانيكا لاغرانج كمية قياسية واحدة هي الطاقة L = T - V في أي نظام إحداثيات معمم، مما يجعل حل الأنظمة الدوارة والكوكبية أبسط وأعمق.',
    latex: 'L = T - V,\\quad \\frac{d}{dt}\\left(\\frac{\\partial L}{\\partial \\dot{q}_i}\\right) - \\frac{\\partial L}{\\partial q_i} = 0',
  },
  {
    id: 'qa-7',
    category: 'QUANTUM',
    catLabel: 'ميكانيكا الكم',
    question: 'لماذا لا يسقط الإلكترون داخل النواة في الذرة وفق ميكانيكا الكم؟',
    answer:
      'وفق مبدأ عدم اليقين لهايزنبرغ، إذا حُصر الإلكترون في حيز صغير جداً بحجم النواة (Δx صغير جداً)، فإن عدم اليقين في زخمه Δp وبالتالي طاقته الحركية ترتفع بشكل هائل يمنعه من الانهيار، فيستقر عند نصف قطر بور.',
    latex: '\\Delta x \\cdot \\Delta p \\ge \\frac{\\hbar}{2}',
  },
  {
    id: 'qa-8',
    category: 'QUANTUM',
    catLabel: 'ميكانيكا الكم',
    question: 'ما المقصود بظاهرة النفق الكمومي (Quantum Tunneling)؟',
    answer:
      'هي قدرة الجسيم الكمومي على عبور حاجز جهد طاقته أعلى من طاقة الجسيم الكلاسيكية؛ لأن الدالة الموجية لا تنعدم فجأة عند الحاجز بل تتناقص أسياً، وهذه الظاهرة هي السبب في استمرار الاندماج النووي داخل الشمس.',
    latex: 'T \\approx e^{-2\\kappa a},\\quad \\kappa = \\frac{\\sqrt{2m(V_0 - E)}}{\\hbar}',
  },
  {
    id: 'qa-9',
    category: 'EM',
    catLabel: 'الكهرومغناطيسية والنسبية',
    question: 'كيف تنبأت معادلات ماكسويل بسرعة الضوء قبل قياسها بدقة؟',
    answer:
      'عند دمج قانون فاراداي مع قانون أمبير-ماكسويل في الفراغ تظهر معادلة موجة سرعتها c = 1/√(μ₀ε₀) ≈ 2.998×10⁸ m/s، وهي مطابقة تماماً لسرعة الضوء، مما أثبت أن الضوء موجة كهرومغناطيسية.',
    latex: '\\nabla^2\\mathbf{E} = \\mu_0\\varepsilon_0\\frac{\\partial^2\\mathbf{E}}{\\partial t^2},\\quad c = \\frac{1}{\\sqrt{\\mu_0\\varepsilon_0}}',
  },
  {
    id: 'qa-10',
    category: 'EM',
    catLabel: 'الكهرومغناطيسية والنسبية',
    question: 'كيف تتباطأ الساعات بالقرب من الكواكب والنجوم الضخمة في النسبية العامة؟',
    answer:
      'وفق معادلات أينشتاين، تُحني الكتلة نسيج الزمكان فينشأ تمدد زمني جاذبي؛ لذلك تعمل ساعات أقمار GPS المدارية أسرع بـ 38 ميكروثانية يومياً مقارنة بساعات الأرض ويجب تصحيحها نسبياً للحفاظ على دقة المواقع.',
    latex: 'd\\tau = dt\\sqrt{1 - \\frac{2GM}{rc^2}}',
  },
];

const C_EXACT = 299792458; // m/s

function formatLightTime(au: number): string {
  const totalSec = Math.round(au * 499.005);
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hours > 0) return `${hours} س ${mins} د ${secs} ث`;
  return `${mins} دقيقة و ${secs} ثانية`;
}

export function CosmosScienceSection() {
  const [qaQuery, setQaQuery] = useState('');
  const [qaCat, setQaCat] = useState<'ALL' | QAItem['category']>('ALL');

  // Light & Gravity Lab interactive state
  const [mediumId, setMediumId] = useState('vacuum');
  const [betaPct, setBetaPct] = useState(60); // 0..99 (% of c)
  const [selectedPlanetId, setSelectedPlanetId] = useState('earth');
  const [massKg, setMassKg] = useState(70);

  // Instant True/False checker state
  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean>>({});

  const selectedMedium = OPTICAL_MEDIA.find((m) => m.id === mediumId) || OPTICAL_MEDIA[0];
  const lightSpeedInMediumKms = (C_EXACT / selectedMedium.n / 1000).toFixed(1);
  const lightPctOfC = ((1 / selectedMedium.n) * 100).toFixed(2);

  const beta = betaPct / 100;
  const gamma = 1 / Math.sqrt(Math.max(0.0001, 1 - beta * beta));
  const lengthRatio = (1 / gamma) * 100;

  const selectedPlanet = PLANETS_DATA.find((p) => p.id === selectedPlanetId) || PLANETS_DATA[2];
  const weightNewtons = (massKg * selectedPlanet.gravity).toFixed(1);
  const relativeEarthG = (selectedPlanet.gravity / 9.807).toFixed(2);

  const tfAnsweredCount = Object.keys(tfAnswers).length;
  const tfCorrectCount = TRUE_FALSE_ITEMS.filter(
    (item) => tfAnswers[item.id] !== undefined && tfAnswers[item.id] === item.isTrue
  ).length;

  const filteredQA = useMemo(() => {
    const q = qaQuery.trim().toLowerCase();
    return QA_BANK.filter((item) => {
      if (qaCat !== 'ALL' && item.category !== qaCat) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.catLabel.toLowerCase().includes(q)
      );
    });
  }, [qaQuery, qaCat]);

  return (
    <div style={{ display: 'grid', gap: '3.5rem' }}>
      {/* 1. Structured Mechanics vs Physics Academic Map */}
      <section className="section-tight" id="branches-map">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="badge badge-blue" style={{ marginBlockEnd: '0.5rem' }}>
                <Layers size={13} aria-hidden="true" />
                <span>التصنيف العلمي الدقيق — الميكانيكا والفيزياء</span>
              </span>
              <h2 className="section-title">أقسام الميكانيكا وأقسام الفيزياء بدقة أكاديمية كاملة</h2>
              <p className="section-sub">
                خريطة منهجية واضحة تفصل فروع الميكانيكا الستة عن فروع الفيزياء الستة مع شرح كل قسم ومعادلته التأسيسية الدقيقة بإشراف الأستاذ Likardo.
              </p>
            </div>
          </div>

          <div className="grid-2" style={{ alignItems: 'start', gap: '1.5rem' }}>
            {/* Mechanics Track */}
            <div className="glass-card" style={{ padding: 'clamp(1.15rem, 2.5vw, 1.65rem)', display: 'grid', gap: '1rem', minInlineSize: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.6rem', borderBlockEnd: '1px solid var(--border-subtle)', paddingBlockEnd: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <MechanicalGearsIcon size={34} />
                  <div>
                    <h3 style={{ fontSize: '1.22rem', fontWeight: 900 }}>أولاً: أقسام الميكانيكا (6 فروع)</h3>
                    <p className="text-muted" style={{ fontSize: '0.83rem' }}>الحركة، القوى، التروس، المدارات، والأنظمة التحليلية</p>
                  </div>
                </div>
                <span className="badge badge-purple">MECHANICS</span>
              </div>

              <div style={{ display: 'grid', gap: '0.85rem' }}>
                {MECHANICS_BRANCHES.map((branch) => (
                  <article key={branch.code} className="glass-panel" style={{ padding: '1rem', display: 'grid', gap: '0.45rem', minInlineSize: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <h4 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#ffffff' }}>{branch.title}</h4>
                      <span className="badge badge-purple mono">{branch.code}</span>
                    </div>
                    <p className="text-secondary" style={{ fontSize: '0.86rem', lineHeight: 1.75 }}>{branch.detail}</p>
                    <div style={{ minInlineSize: 0 }}>
                      <MathFormula latex={branch.latex} />
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Physics Track */}
            <div className="glass-card" style={{ padding: 'clamp(1.15rem, 2.5vw, 1.65rem)', display: 'grid', gap: '1rem', minInlineSize: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.6rem', borderBlockEnd: '1px solid var(--border-subtle)', paddingBlockEnd: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <QuantumAtomIcon size={34} />
                  <div>
                    <h3 style={{ fontSize: '1.22rem', fontWeight: 900 }}>ثانياً: أقسام الفيزياء (6 فروع)</h3>
                    <p className="text-muted" style={{ fontSize: '0.83rem' }}>الضوء، الكهرومغناطيسية، الجاذبية، النسبية، الذرة، والكون</p>
                  </div>
                </div>
                <span className="badge badge-blue">PHYSICS</span>
              </div>

              <div style={{ display: 'grid', gap: '0.85rem' }}>
                {PHYSICS_BRANCHES.map((branch) => (
                  <article key={branch.code} className="glass-panel" style={{ padding: '1rem', display: 'grid', gap: '0.45rem', minInlineSize: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <h4 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#ffffff' }}>{branch.title}</h4>
                      <span className="badge badge-blue mono">{branch.code}</span>
                    </div>
                    <p className="text-secondary" style={{ fontSize: '0.86rem', lineHeight: 1.75 }}>{branch.detail}</p>
                    <div style={{ minInlineSize: 0 }}>
                      <MathFormula latex={branch.latex} />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Speed of Light & Gravity Precision Lab */}
      <section className="section-tight" id="light-gravity-lab">
        <div className="container">
          <div className="glass-card" style={{ padding: 'clamp(1.2rem, 3vw, 2rem)', display: 'grid', gap: '1.5rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.85rem' }}>
              <div>
                <span className="badge badge-green" style={{ marginBlockEnd: '0.45rem' }}>
                  <Zap size={13} aria-hidden="true" />
                  <span>ثوابت CODATA الدقيقة • حاسبة تفاعلية مباشرة</span>
                </span>
                <h2 style={{ fontSize: 'clamp(1.35rem, 2.6vw, 1.95rem)', fontWeight: 900 }}>
                  مختبر دقة سرعة الضوء وسرعة الجاذبية والمدارات
                </h2>
                <p className="text-secondary" style={{ fontSize: '0.9rem', marginBlockStart: '0.25rem' }}>
                  استكشف بدقة رقمية ثبات سرعة الضوء في الفراغ والأوساط المادية، تمدد الزمن النسبي، وسرعة الجاذبية والإفلات لكل كوكب.
                </p>
              </div>
            </div>

            {/* Exact Universal Constants Strip */}
            <div className="grid-4">
              <div className="glass-panel" style={{ padding: '0.95rem', display: 'grid', gap: '0.25rem' }}>
                <span className="text-muted" style={{ fontSize: '0.78rem' }}>سرعة الضوء في الفراغ (c)</span>
                <strong className="mono text-electric" style={{ fontSize: '1.08rem' }}>299,792,458 m/s</strong>
                <span className="text-muted" style={{ fontSize: '0.74rem' }}>قيمة دقيقة بالتعريف الدولي</span>
              </div>
              <div className="glass-panel" style={{ padding: '0.95rem', display: 'grid', gap: '0.25rem' }}>
                <span className="text-muted" style={{ fontSize: '0.78rem' }}>سرعة موجات الجاذبية (c_g)</span>
                <strong className="mono" style={{ fontSize: '1.08rem', color: '#c4b5fd' }}>299,792,458 m/s</strong>
                <span className="text-muted" style={{ fontSize: '0.74rem' }}>تساوي c بدقة 10⁻¹⁵ (LIGO)</span>
              </div>
              <div className="glass-panel" style={{ padding: '0.95rem', display: 'grid', gap: '0.25rem' }}>
                <span className="text-muted" style={{ fontSize: '0.78rem' }}>ثابت الجذب العام (G)</span>
                <strong className="mono" style={{ fontSize: '1.08rem', color: '#6ee7b7' }}>6.67430×10⁻¹¹</strong>
                <span className="text-muted" style={{ fontSize: '0.74rem' }}>m³ · kg⁻¹ · s⁻²</span>
              </div>
              <div className="glass-panel" style={{ padding: '0.95rem', display: 'grid', gap: '0.25rem' }}>
                <span className="text-muted" style={{ fontSize: '0.78rem' }}>تسارع جاذبية الأرض (g₀)</span>
                <strong className="mono" style={{ fontSize: '1.08rem', color: '#fcd34d' }}>9.80665 m/s²</strong>
                <span className="text-muted" style={{ fontSize: '0.74rem' }}>سرعة الإفلات: 11.186 km/s</span>
              </div>
            </div>

            <div className="grid-2" style={{ gap: '1.35rem', alignItems: 'start' }}>
              {/* Panel A: Light Speed & Relativity Calculator */}
              <div className="glass-panel" style={{ padding: '1.25rem', display: 'grid', gap: '1rem', minInlineSize: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Gauge size={20} className="text-electric" aria-hidden="true" />
                  <h3 style={{ fontSize: '1.08rem', fontWeight: 800 }}>حاسبة سرعة الضوء في الأوساط ومعامل لورنتز</h3>
                </div>

                <div>
                  <span style={{ display: 'block', fontSize: '0.84rem', color: 'var(--text-secondary)', marginBlockEnd: '0.5rem', fontWeight: 600 }}>
                    1. اختر الوسط البصري لحساب سرعة الضوء الدقيقة (v = c / n):
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {OPTICAL_MEDIA.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        className={`btn btn-sm ${mediumId === m.id ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setMediumId(m.id)}
                      >
                        {m.name.split(' (')[0]} (n={m.n})
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    padding: '0.95rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(56, 189, 248, 0.08)',
                    border: '1px solid rgba(56, 189, 248, 0.25)',
                    display: 'grid',
                    gap: '0.35rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <span className="text-secondary" style={{ fontSize: '0.86rem' }}>السرعة في {selectedMedium.name}:</span>
                    <strong className="mono text-electric" style={{ fontSize: '1.08rem' }}>
                      {Number(lightSpeedInMediumKms).toLocaleString('en-US')} km/s ({lightPctOfC}% من c)
                    </strong>
                  </div>
                  <p className="text-muted" style={{ fontSize: '0.82rem' }}>{selectedMedium.note}</p>
                </div>

                <div style={{ display: 'grid', gap: '0.45rem', borderBlockStart: '1px solid var(--border-subtle)', paddingBlockStart: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
                    <label htmlFor="relativity-speed-slider" style={{ fontSize: '0.86rem', fontWeight: 700 }}>
                      2. سرعة المركبة النسبية (v/c):
                    </label>
                    <span className="badge badge-purple mono">{beta.toFixed(2)} c ({Math.round(beta * C_EXACT / 1000).toLocaleString('en-US')} km/s)</span>
                  </div>
                  <input
                    id="relativity-speed-slider"
                    type="range"
                    min={0}
                    max={99}
                    value={betaPct}
                    onChange={(e) => setBetaPct(Number(e.target.value))}
                    style={{ inlineSize: '100%', accentColor: '#38bdf8', cursor: 'pointer' }}
                  />
                  <div className="grid-2" style={{ gap: '0.6rem', marginBlockStart: '0.35rem' }}>
                    <div className="glass-panel" style={{ padding: '0.7rem 0.85rem' }}>
                      <div className="text-muted" style={{ fontSize: '0.76rem' }}>معامل لورنتز (γ)</div>
                      <div className="mono text-electric" style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                        {gamma.toFixed(3)}×
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.74rem' }}>سنة بالمركبة = {gamma.toFixed(2)} سنة أرضية</div>
                    </div>
                    <div className="glass-panel" style={{ padding: '0.7rem 0.85rem' }}>
                      <div className="text-muted" style={{ fontSize: '0.76rem' }}>انكماش الطول النسبي</div>
                      <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 800, color: '#c4b5fd' }}>
                        {lengthRatio.toFixed(1)}%
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.74rem' }}>من الطول الأصلي الساكن L₀</div>
                    </div>
                  </div>
                </div>

                <div style={{ minInlineSize: 0 }}>
                  <MathFormula latex="v = \frac{c}{n},\quad \Delta t = \gamma\,\Delta\tau = \frac{\Delta\tau}{\sqrt{1 - v^2/c^2}}" />
                </div>
              </div>

              {/* Panel B: Planetary Gravity, Escape Velocity & Light Travel Time */}
              <div className="glass-panel" style={{ padding: '1.25rem', display: 'grid', gap: '1rem', minInlineSize: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Compass size={20} style={{ color: '#c4b5fd' }} aria-hidden="true" />
                  <h3 style={{ fontSize: '1.08rem', fontWeight: 800 }}>حاسبة الجاذبية وزمن وصول الضوء للكواكب</h3>
                </div>

                <div>
                  <span style={{ display: 'block', fontSize: '0.84rem', color: 'var(--text-secondary)', marginBlockEnd: '0.5rem', fontWeight: 600 }}>
                    اختر الكوكب لمقارنة جاذبيته وسرعة الإفلات وزمن رحلة ضوء الشمس إليه:
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {PLANETS_DATA.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className={`btn btn-sm ${selectedPlanetId === p.id ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setSelectedPlanetId(p.id)}
                      >
                        {p.name.split(' (')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <label htmlFor="mass-input-kg" style={{ fontSize: '0.86rem', fontWeight: 700 }}>
                    كتلة الجسم (kg):
                  </label>
                  <input
                    id="mass-input-kg"
                    type="number"
                    min={1}
                    max={10000}
                    className="input mono"
                    style={{ maxInlineSize: 130, paddingBlock: '0.45rem' }}
                    value={massKg}
                    onChange={(e) => setMassKg(Math.max(1, Number(e.target.value) || 1))}
                  />
                  <span className="text-muted" style={{ fontSize: '0.82rem' }}>
                    الوزن على {selectedPlanet.name.split(' (')[0]}: <strong className="mono text-electric">{weightNewtons} N</strong>
                  </span>
                </div>

                <div className="grid-2" style={{ gap: '0.65rem' }}>
                  <div className="glass-panel" style={{ padding: '0.75rem 0.9rem' }}>
                    <div className="text-muted" style={{ fontSize: '0.76rem' }}>شدة الجاذبية السطحية (g)</div>
                    <div className="mono text-electric" style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                      {selectedPlanet.gravity} m/s²
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.74rem' }}>({relativeEarthG}× جاذبية الأرض)</div>
                  </div>
                  <div className="glass-panel" style={{ padding: '0.75rem 0.9rem' }}>
                    <div className="text-muted" style={{ fontSize: '0.76rem' }}>سرعة الإفلات من الجاذبية (v_e)</div>
                    <div className="mono" style={{ fontSize: '1.15rem', fontWeight: 800, color: '#6ee7b7' }}>
                      {selectedPlanet.escape} km/s
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.74rem' }}>السرعة المدارية: {selectedPlanet.speed} km/s</div>
                  </div>
                  <div className="glass-panel" style={{ padding: '0.75rem 0.9rem' }}>
                    <div className="text-muted" style={{ fontSize: '0.76rem' }}>زمن وصول ضوء الشمس</div>
                    <div style={{ fontSize: '1rem', fontWeight: 800, color: '#fcd34d' }}>
                      {formatLightTime(selectedPlanet.au)}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.74rem' }}>البعد المداري: {selectedPlanet.au} AU</div>
                  </div>
                  <div className="glass-panel" style={{ padding: '0.75rem 0.9rem' }}>
                    <div className="text-muted" style={{ fontSize: '0.76rem' }}>ميل المحور والشذوذ</div>
                    <div className="mono" style={{ fontSize: '1.05rem', fontWeight: 800, color: '#e9d5ff' }}>
                      {selectedPlanet.tilt} • e={selectedPlanet.ecc}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.74rem' }}>الدور المداري: {selectedPlanet.period}</div>
                  </div>
                </div>

                <div style={{ minInlineSize: 0 }}>
                  <MathFormula latex="g = \frac{GM}{R^2},\quad W = m g,\quad t_{\text{light}} = \frac{d}{c}" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Instant True / False Right-or-Wrong Scientific Verifier */}
      <section className="section-tight" id="true-false-checker">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="badge badge-purple" style={{ marginBlockEnd: '0.5rem' }}>
                <CheckCircle2 size={13} aria-hidden="true" />
                <span>تحقق فوري: هل العبارة صحيحة أم خاطئة؟</span>
              </span>
              <h2 className="section-title">اختبار الصواب والخطأ في الضوء والجاذبية والميكانيكا</h2>
              <p className="section-sub">
                اختر «صحيح ✓» أو «خطأ ✗» لكل عبارة فيزيائية؛ سيكشف النظام فوراً إذا كانت إجابتك صحيحة أم خطأ مع التصحيح العلمي والمعادلة الرياضية.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <span className="badge badge-green mono" style={{ fontSize: '0.9rem', padding: '0.45rem 0.9rem' }}>
                النتيجة: {tfCorrectCount} / {TRUE_FALSE_ITEMS.length}
              </span>
              {tfAnsweredCount > 0 && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setTfAnswers({})}
                >
                  <RotateCcw size={15} aria-hidden="true" />
                  <span>إعادة الاختبار</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid-2" style={{ gap: '1.1rem' }}>
            {TRUE_FALSE_ITEMS.map((item, idx) => {
              const userChoice = tfAnswers[item.id];
              const isAnswered = userChoice !== undefined;
              const isRight = isAnswered && userChoice === item.isTrue;

              return (
                <article
                  key={item.id}
                  className="glass-card"
                  style={{
                    padding: '1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.85rem',
                    minInlineSize: 0,
                    borderColor: !isAnswered
                      ? 'var(--border-subtle)'
                      : isRight
                      ? 'rgba(16, 185, 129, 0.55)'
                      : 'rgba(239, 68, 68, 0.55)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span className="badge badge-blue">{item.topic}</span>
                    <span className="mono text-muted" style={{ fontSize: '0.8rem' }}>سؤال {idx + 1} / {TRUE_FALSE_ITEMS.length}</span>
                  </div>

                  <h3 style={{ fontSize: '1.02rem', fontWeight: 700, lineHeight: 1.7 }}>
                    {item.statement}
                  </h3>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                    <button
                      type="button"
                      className={`btn btn-sm ${userChoice === true ? 'btn-primary' : 'btn-secondary'}`}
                      aria-pressed={userChoice === true}
                      onClick={() => setTfAnswers((prev) => ({ ...prev, [item.id]: true }))}
                      style={{
                        borderColor:
                          isAnswered && item.isTrue
                            ? 'rgba(16, 185, 129, 0.7)'
                            : userChoice === true && !item.isTrue
                            ? 'rgba(239, 68, 68, 0.75)'
                            : undefined,
                      }}
                    >
                      <CheckCircle2 size={16} aria-hidden="true" />
                      <span>صحيح ✓</span>
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${userChoice === false ? 'btn-primary' : 'btn-secondary'}`}
                      aria-pressed={userChoice === false}
                      onClick={() => setTfAnswers((prev) => ({ ...prev, [item.id]: false }))}
                      style={{
                        borderColor:
                          isAnswered && !item.isTrue
                            ? 'rgba(16, 185, 129, 0.7)'
                            : userChoice === false && item.isTrue
                            ? 'rgba(239, 68, 68, 0.75)'
                            : undefined,
                      }}
                    >
                      <XCircle size={16} aria-hidden="true" />
                      <span>خطأ ✗</span>
                    </button>
                  </div>

                  {isAnswered && (
                    <div
                      role="status"
                      style={{
                        padding: '0.9rem 1rem',
                        borderRadius: 'var(--radius-sm)',
                        background: isRight ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                        border: `1px solid ${isRight ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'}`,
                        display: 'grid',
                        gap: '0.55rem',
                        minInlineSize: 0,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 800, color: isRight ? '#6ee7b7' : '#fca5a5' }}>
                        {isRight ? <CheckCircle2 size={18} aria-hidden="true" /> : <XCircle size={18} aria-hidden="true" />}
                        <span>
                          {isRight
                            ? `أحسنت! إجابتك صحيحة (العبارة فعلاً ${item.isTrue ? 'صحيحة' : 'خاطئة'})`
                            : `إجابتك خاطئة — الصواب أن العبارة ${item.isTrue ? 'صحيحة ✓' : 'خاطئة ✗'}`}
                        </span>
                      </div>
                      <p className="text-secondary" style={{ fontSize: '0.86rem', lineHeight: 1.75 }}>
                        {item.correction}
                      </p>
                      <div style={{ minInlineSize: 0 }}>
                        <MathFormula latex={item.latex} />
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Custom Physics & Mechanical SVG Icons Showcase */}
      <section className="section-tight" id="physics-icons-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="badge badge-blue" style={{ marginBlockEnd: '0.5rem' }}>
                <Sparkles size={13} aria-hidden="true" />
                <span>أيقونات الفيزياء والميكانيكا والفضاء</span>
              </span>
              <h2 className="section-title">أيقونات وعلوم الفيزياء والميكانيكا الدقيقة</h2>
              <p className="section-sub">
                تغطية شاملة لمحاور الفيزياء النظرية، الميكانيكا الكلاسيكية والتروس، المحاور الدورانية، والفضاء ومدارات الكواكب بإشراف الأستاذ Likardo.
              </p>
            </div>
          </div>

          <div className="grid-4">
            {SCIENCE_DISCIPLINES.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="glass-card glass-card-interactive" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', minInlineSize: 0 }}>
                  <div
                    style={{
                      inlineSize: 54,
                      blockSize: 54,
                      borderRadius: 14,
                      background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.16), rgba(168, 85, 247, 0.16))',
                      border: '1px solid rgba(56, 189, 248, 0.34)',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <Icon size={32} />
                  </div>
                  <h3 style={{ fontSize: '1.04rem', fontWeight: 800 }}>{item.title}</h3>
                  <p className="text-secondary" style={{ fontSize: '0.86rem', flex: 1 }}>{item.desc}</p>
                  <div style={{ minInlineSize: 0 }}>
                    <MathFormula latex={item.formula} />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. 3D Visual Gallery: Planetary Precision, 3D Axes & Space, Silver Mechanics */}
      <section className="section-tight" id="space-axes-gallery">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="badge badge-purple" style={{ marginBlockEnd: '0.5rem' }}>
                الفضاء • المحاور الفضية • دقة الكواكب والميكانيكا
              </span>
              <h2 className="section-title">معرض المحاور الفضائية ودقة الكواكب والميكانيكا ثلاثية الأبعاد</h2>
              <p className="section-sub">
                تصورات علمية ثلاثية الأبعاد للمحاور الدورانية الفضية، دقة المدارات الإهليلجية للكواكب، وآليات التروس والعزوم الميكانيكية.
              </p>
            </div>
          </div>

          <div className="grid-3">
            {VISUAL_GALLERY.map((card) => (
              <article key={card.title} className="glass-card glass-card-interactive" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', minInlineSize: 0 }}>
                <div className="media-thumb">
                  <img src={card.img} alt={card.title} loading="lazy" />
                  <div style={{ position: 'absolute', insetBlockStart: '0.75rem', insetInlineStart: '0.75rem' }}>
                    <span className="badge badge-blue">{card.badge}</span>
                  </div>
                </div>
                <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.7rem', flex: 1, minInlineSize: 0 }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{card.title}</h3>
                  <p className="text-secondary" style={{ fontSize: '0.89rem', flex: 1 }}>{card.desc}</p>
                  <div style={{ minInlineSize: 0 }}>
                    <MathFormula latex={card.latex} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Planetary Orbital Precision Atlas */}
      <section className="section-tight" id="planetary-precision">
        <div className="container">
          <div className="glass-card" style={{ padding: 'clamp(1.2rem, 3vw, 1.85rem)', display: 'grid', gap: '1.15rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <PlanetOrbitIcon size={34} />
                <div>
                  <h2 style={{ fontSize: 'clamp(1.25rem, 2.4vw, 1.65rem)', fontWeight: 800 }}>
                    أطلس دقة الكواكب والمدارات الفلكية (المجموعة الشمسية)
                  </h2>
                  <p className="text-muted" style={{ fontSize: '0.86rem' }}>
                    البيانات الفيزيائية الدقيقة للبعد المداري، السرعة المدارية، ميل المحور، الجاذبية، وسرعة الإفلات
                  </p>
                </div>
              </div>
              <span className="badge badge-green">بيانات فلكية دقيقة</span>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">الكوكب</th>
                    <th scope="col">البعد (AU)</th>
                    <th scope="col">الدور المداري</th>
                    <th scope="col">السرعة (km/s)</th>
                    <th scope="col">ميل المحور</th>
                    <th scope="col">الجاذبية (m/s²)</th>
                    <th scope="col">سرعة الإفلات (km/s)</th>
                    <th scope="col">زمن الضوء من الشمس</th>
                    <th scope="col">الشذوذ (e)</th>
                  </tr>
                </thead>
                <tbody>
                  {PLANETS_DATA.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.name}</strong></td>
                      <td className="mono text-electric">{p.au.toFixed(3)}</td>
                      <td>{p.period}</td>
                      <td className="mono">{p.speed.toFixed(2)}</td>
                      <td className="mono" style={{ color: '#e9d5ff' }}>{p.tilt}</td>
                      <td className="mono">{p.gravity}</td>
                      <td className="mono" style={{ color: '#6ee7b7' }}>{p.escape}</td>
                      <td style={{ color: '#fcd34d', fontSize: '0.84rem' }}>{formatLightTime(p.au)}</td>
                      <td className="mono text-muted">{p.ecc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Interactive Physics & Cosmos Q&A Knowledge Bank */}
      <section className="section-tight" id="physics-qa-bank">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="badge badge-green" style={{ marginBlockEnd: '0.5rem' }}>
                <HelpCircle size={13} aria-hidden="true" />
                <span>بنك الأسئلة والأجوبة العلمية — مجاني 100%</span>
              </span>
              <h2 className="section-title">أسئلة وأجوبة دقيقة في الفيزياء والميكانيكا والفضاء</h2>
              <p className="section-sub">
                أهم الأسئلة المعمّقة التي يطرحها الطلاب مع إجابات فيزيائية ورياضية دقيقة بإشراف الأستاذ Likardo.
              </p>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '1.2rem', marginBlockEnd: '1.25rem', display: 'grid', gap: '0.85rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: '0.6rem' }}>
              <label htmlFor="qa-search" className="visually-hidden">ابحث في بنك الأسئلة والأجوبة</label>
              <input
                id="qa-search"
                type="search"
                className="input"
                value={qaQuery}
                onChange={(e) => setQaQuery(e.target.value)}
                placeholder="ابحث عن سؤال (مثل: الجيروسكوب، الكواكب، التروس، النفق الكمومي، ماكسويل، المحور)..."
              />
              <button type="button" className="btn btn-primary" onClick={() => setQaQuery('')}>
                <Search size={16} aria-hidden="true" />
                <span>{qaQuery ? 'مسح' : 'بحث'}</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {[
                { key: 'ALL', label: 'جميع العلوم' },
                { key: 'SPACE', label: 'الفضاء ودقة الكواكب' },
                { key: 'MECHANICS', label: 'المحاور والميكانيكا' },
                { key: 'QUANTUM', label: 'ميكانيكا الكم' },
                { key: 'EM', label: 'الكهرومغناطيسية والنسبية' },
              ].map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  className={`btn btn-sm ${qaCat === cat.key ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setQaCat(cat.key as 'ALL' | QAItem['category'])}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gap: '0.85rem' }}>
            {filteredQA.map((item, i) => (
              <details key={item.id} className="faq-item" open={i < 2}>
                <summary>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.55rem' }}>
                    <span className="badge badge-blue">{item.catLabel}</span>
                    <span>{item.question}</span>
                  </div>
                  <ChevronDown size={18} className="text-electric" style={{ flexShrink: 0 }} aria-hidden="true" />
                </summary>
                <div className="faq-answer" style={{ display: 'grid', gap: '0.75rem' }}>
                  <p>{item.answer}</p>
                  {item.latex && <MathFormula latex={item.latex} />}
                </div>
              </details>
            ))}
            {filteredQA.length === 0 && (
              <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                لا توجد أسئلة مطابقة لبحثك — جرّب كلمة أخرى أو اختر "جميع العلوم".
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

