export interface KnowledgeWorld {
  slug: 'physics' | 'mathematics' | 'mechanics' | 'astronomy';
  code: string;
  nameAr: string;
  nameEn: string;
  tagline: string;
  description: string;
  accent: string;
  questionField: string;
  bookFields: string[];
  keyEquation: string;
  branches: Array<{ nameEn: string; nameAr: string; summary: string; equation: string }>;
}

export const KNOWLEDGE_WORLDS: KnowledgeWorld[] = [
  {
    slug: 'physics',
    code: 'WORLD A — PHYSICS',
    nameAr: 'عالم الفيزياء',
    nameEn: 'PHYSICS WORLD',
    tagline: 'من الميكانيكا الكلاسيكية إلى ميكانيكا الكم والنسبية والفيزياء الفلكية',
    description: 'استكشف القوانين التأسيسية التي تحكم المادة والطاقة والمجالات والزمكان عبر 11 فرعاً أكاديمياً متكاملاً.',
    accent: '#C9A66B',
    questionField: 'PHYSICS',
    bookFields: ['PHYSICS', 'QUANTUM', 'RELATIVITY'],
    keyEquation: 'i\\hbar\\frac{\\partial\\psi}{\\partial t} = \\hat{H}\\psi,\\quad G_{\\mu\\nu} + \\Lambda g_{\\mu\\nu} = \\frac{8\\pi G}{c^4}T_{\\mu\\nu}',
    branches: [
      { nameEn: 'Classical Mechanics', nameAr: 'الميكانيكا الكلاسيكية', summary: 'قوانين نيوتن ولاغرانج وهاملتون وحفظ الطاقة والزخم.', equation: '\\vec{F} = \\frac{d\\vec{p}}{dt}' },
      { nameEn: 'Quantum Mechanics', nameAr: 'ميكانيكا الكم', summary: 'الدالة الموجية، معادلة شرودنغر، مبدأ هايزنبرغ والتشابك.', equation: 'i\\hbar\\frac{\\partial\\psi}{\\partial t} = \\hat{H}\\psi' },
      { nameEn: 'Relativity', nameAr: 'النسبية الخاصة والعامة', summary: 'تمدد الزمن، تكافؤ الكتلة والطاقة، وانحناء الزمكان.', equation: 'E^2 = (pc)^2 + (m_0 c^2)^2' },
      { nameEn: 'Electromagnetism', nameAr: 'الكهرومغناطيسية', summary: 'معادلات ماكسويل الأربع والموجات الكهرومغناطيسية.', equation: '\\nabla \\times \\mathbf{E} = -\\frac{\\partial\\mathbf{B}}{\\partial t}' },
      { nameEn: 'Thermodynamics', nameAr: 'الديناميكا الحرارية', summary: 'الطاقة الداخلية، الإنتروبيا، ودورات كارنو الحرارية.', equation: 'dU = \\delta Q - \\delta W' },
      { nameEn: 'Optics', nameAr: 'البصريات والضوء', summary: 'الانكسار، العدسات، التداخل، والحيود الموجي.', equation: 'n_1\\sin\\theta_1 = n_2\\sin\\theta_2' },
      { nameEn: 'Wave Physics', nameAr: 'فيزياء الموجات', summary: 'معادلة الموجة، التراكب، الرنين وتأثير دوبلر.', equation: '\\frac{\\partial^2 u}{\\partial t^2} = v^2 \\nabla^2 u' },
      { nameEn: 'Nuclear Physics', nameAr: 'الفيزياء النووية', summary: 'طاقة الربط النووية، الاضمحلال الإشعاعي، والانشطار والاندماج.', equation: 'N(t) = N_0 e^{-\\lambda t}' },
      { nameEn: 'Particle Physics', nameAr: 'فيزياء الجسيمات', summary: 'النموذج القياسي: الكواركات واللبتونات والبوزونات الحاملة للقوى.', equation: '\\mathcal{L}_{\\text{QED}} = \\bar{\\psi}(i\\gamma^\\mu D_\\mu - m)\\psi' },
      { nameEn: 'Fluid Mechanics', nameAr: 'ميكانيكا الموائع', summary: 'معادلة برنولي، الاستمرارية، ومعادلات نافييه–ستوكس.', equation: 'P + \\frac{1}{2}\\rho v^2 + \\rho g h = \\text{const}' },
      { nameEn: 'Astrophysics', nameAr: 'الفيزياء الفلكية', summary: 'بنية النجوم، الثقوب السوداء، المادة المظلمة والطاقة المظلمة.', equation: 'H^2 = \\frac{8\\pi G}{3}\\rho + \\frac{\\Lambda c^2}{3}' },
    ],
  },
  {
    slug: 'mathematics',
    code: 'WORLD B — MATHEMATICS',
    nameAr: 'عالم الرياضيات',
    nameEn: 'MATHEMATICS WORLD',
    tagline: 'اللغة الدقيقة للكون: من الحساب والجبر إلى التفاضل والتحليل الرياضي',
    description: 'أتقن الأدوات الرياضية التي تُبنى عليها كل نظريات الفيزياء والهندسة وعلم الكونيات عبر 11 فرعاً.',
    accent: '#5EA9D6',
    questionField: 'MATHEMATICS',
    bookFields: ['MATHEMATICS'],
    keyEquation: '\\int_a^b f\'(x)\\,dx = f(b) - f(a),\\quad e^{i\\pi} + 1 = 0',
    branches: [
      { nameEn: 'Arithmetic', nameAr: 'الحساب والعمليات العددية', summary: 'خواص الأعداد، النسب، الأسس، والترميز العلمي.', equation: 'a^m \\cdot a^n = a^{m+n}' },
      { nameEn: 'Algebra', nameAr: 'الجبر والمعادلات', summary: 'المعادلات الخطية والتربيعية وكثيرات الحدود والدوال.', equation: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}' },
      { nameEn: 'Geometry', nameAr: 'الهندسة الإقليدية والتحليلية', summary: 'المساحات، الحجوم، المتجهات، والمخروطيات المدارية.', equation: 'a^2 + b^2 = c^2' },
      { nameEn: 'Trigonometry', nameAr: 'حساب المثلثات', summary: 'الدوال الدائرية والمتطابقات وتحليل المركبات المتجهية.', equation: '\\sin^2\\theta + \\cos^2\\theta = 1' },
      { nameEn: 'Calculus', nameAr: 'التفاضل والتكامل', summary: 'النهايات، المشتقات، التكاملات المحدودة، ومتسلسلات تايلور.', equation: '\\frac{d}{dx}\\int_a^x f(t)\\,dt = f(x)' },
      { nameEn: 'Differential Equations', nameAr: 'المعادلات التفاضلية', summary: 'المعادلات العادية والجزئية لوصف الحركة والموجات والحرارة.', equation: '\\ddot{x} + \\omega^2 x = 0' },
      { nameEn: 'Linear Algebra', nameAr: 'الجبر الخطي', summary: 'المصفوفات، المحددات، الفضاءات المتجهية والقيم الذاتية.', equation: 'A\\vec{v} = \\lambda\\vec{v}' },
      { nameEn: 'Statistics', nameAr: 'الإحصاء وتحليل البيانات', summary: 'التوزيع الطبيعي، التباين، والانحراف المعياري في التجارب.', equation: '\\sigma = \\sqrt{\\frac{1}{N}\\sum (x_i - \\mu)^2}' },
      { nameEn: 'Probability', nameAr: 'الاحتمالات', summary: 'قانون بايز، المتغيرات العشوائية، والفيزياء الإحصائية.', equation: 'P(A|B) = \\frac{P(B|A)P(A)}{P(B)}' },
      { nameEn: 'Number Theory', nameAr: 'نظرية الأعداد', summary: 'الأعداد الأولية، التطابقات المعيارية والتشفير الحديث.', equation: 'a^{p-1} \\equiv 1 \\pmod p' },
      { nameEn: 'Mathematical Analysis', nameAr: 'التحليل الرياضي', summary: 'تحليل فورييه، المتغيرات العقدية، والتقارب المنتظم.', equation: '\\hat{f}(\\omega) = \\int_{-\\infty}^{\\infty} f(t)e^{-i\\omega t}\\,dt' },
    ],
  },
  {
    slug: 'mechanics',
    code: 'WORLD C — MECHANICS',
    nameAr: 'عالم الميكانيكا',
    nameEn: 'MECHANICAL WORLD',
    tagline: 'الاستاتيكا والديناميكا والتروس والمحركات والاهتزازات والروبوتات',
    description: 'تعلّم هندسة القوى والحركة والآلات الدقيقة والمنظومات الميكانيكية عبر 10 فروع تطبيقية.',
    accent: '#49B394',
    questionField: 'MECHANICS',
    bookFields: ['MECHANICS', 'LABS'],
    keyEquation: '\\vec{\\tau} = I\\vec{\\alpha},\\quad \\frac{d}{dt}\\frac{\\partial L}{\\partial\\dot{q}} - \\frac{\\partial L}{\\partial q} = 0',
    branches: [
      { nameEn: 'Statics', nameAr: 'الاستاتيكا واتزان الأجسام', summary: 'تحليل القوى والعزوم واتزان الجسور والمنشآت.', equation: '\\sum\\vec{F} = 0,\\quad \\sum\\vec{\\tau} = 0' },
      { nameEn: 'Dynamics', nameAr: 'الديناميكا والحركة بالقوى', summary: 'استجابة الأجسام الصلبة للزخم والدفع والقوى المتغيرة.', equation: '\\vec{J} = \\int \\vec{F}\\,dt = \\Delta\\vec{p}' },
      { nameEn: 'Kinematics', nameAr: 'الكينماتيكا (وصف الحركة)', summary: 'الموضع، السرعة، والتسارع في المسارات الخطية والمنحنية.', equation: 's = ut + \\frac{1}{2}at^2' },
      { nameEn: 'Rotational Motion', nameAr: 'الحركة الدورانية', summary: 'عزم القصور الذاتي والزخم الزاوي والجيروسكوبات.', equation: 'L = I\\omega,\\quad K_{\\text{rot}} = \\frac{1}{2}I\\omega^2' },
      { nameEn: 'Mechanical Systems', nameAr: 'الأنظمة الميكانيكية', summary: 'الرافعات، البكرات، السيور، والكفاءة الميكانيكية.', equation: '\\eta = \\frac{P_{\\text{out}}}{P_{\\text{in}}}' },
      { nameEn: 'Gears', nameAr: 'التروس وصناديق السرعة', summary: 'نسب التخفيض، مضاعفة العزم، ونقل القدرة الدورانية.', equation: '\\frac{\\tau_2}{\\tau_1} = \\frac{\\omega_1}{\\omega_2} = \\frac{N_2}{N_1}' },
      { nameEn: 'Engines', nameAr: 'المحركات والدورات الحرارية', summary: 'دورات أوتو وديزل وكارنو وتحويل الطاقة الحرارية لشغل.', equation: 'W = \\oint P\\,dV' },
      { nameEn: 'Fluid Mechanics', nameAr: 'ميكانيكا الموائع الهندسية', summary: 'الهيدروليكا، قوى الرفع والجَرّ، وتدفق الأنابيب.', equation: 'F_D = \\frac{1}{2}\\rho v^2 C_D A' },
      { nameEn: 'Vibrations', nameAr: 'الاهتزازات والرنين', summary: 'الأنظمة المخمّدة وغير المخمّدة والتردد الطبيعي.', equation: 'm\\ddot{x} + c\\dot{x} + kx = F(t)' },
      { nameEn: 'Robotics Fundamentals', nameAr: 'أساسيات الروبوتات', summary: 'الكينماتيكا الأمامية والعكسية ومشغلات العزم والتحكم.', equation: 'T = T_1(\\theta_1) T_2(\\theta_2)' },
    ],
  },
  {
    slug: 'astronomy',
    code: 'WORLD D — ASTRONOMY',
    nameAr: 'عالم الفلك والفضاء',
    nameEn: 'ASTRONOMY WORLD',
    tagline: 'المجموعة الشمسية، النجوم، المجرات، الثقوب السوداء، وعلم الكونيات',
    description: 'انطلق في رحلة رصدية ونظرية عبر الكون من مدارات الكواكب إلى أفق الحدث وأعماق التلسكوبات.',
    accent: '#9D86CC',
    questionField: 'ASTRONOMY',
    bookFields: ['ASTRONOMY', 'COSMOLOGY'],
    keyEquation: 'T^2 = \\frac{4\\pi^2}{GM}a^3,\\quad v = H_0\\,d',
    branches: [
      { nameEn: 'Solar System', nameAr: 'المجموعة الشمسية', summary: 'الشمس، الكواكب الصخرية والغازية، الحلقات والأقمار.', equation: 'g = \\frac{GM}{R^2}' },
      { nameEn: 'Stars', nameAr: 'النجوم وتطورها', summary: 'الاندماج النووي، مخطط HR، الأقزام البيضاء والنجوم النيوترونية.', equation: 'L = 4\\pi R^2 \\sigma T^4' },
      { nameEn: 'Galaxies', nameAr: 'المجرات والمادة المظلمة', summary: 'المجرات الحلزونية والإهليلجية ومنحنيات الدوران.', equation: 'v(r) = \\sqrt{\\frac{GM(r)}{r}}' },
      { nameEn: 'Black Holes', nameAr: 'الثقوب السوداء', summary: 'أفق الحدث، نصف قطر شوارزشيلد، وإشعاع هوكينغ.', equation: 'R_s = \\frac{2GM}{c^2}' },
      { nameEn: 'Exoplanets', nameAr: 'الكواكب الخارجية', summary: 'طرق العبور والسرعة الشعاعية والنطاق الصالح للحياة.', equation: 'N = R_* f_p n_e f_l f_i f_c L' },
      { nameEn: 'Cosmology', nameAr: 'علم الكونيات والطاقة المظلمة', summary: 'الانفجار العظيم، إشعاع الخلفية الميكروي، وتوسّع الكون.', equation: 'H^2 = \\frac{8\\pi G}{3}\\rho + \\frac{\\Lambda c^2}{3}' },
      { nameEn: 'Orbital Mechanics', nameAr: 'ميكانيكا المدارات', summary: 'قوانين كبلر، انتقالات هوهمان، وسرعة الإفلات.', equation: 'v_e = \\sqrt{\\frac{2GM}{R}}' },
      { nameEn: 'Space Exploration', nameAr: 'استكشاف الفضاء', summary: 'معادلة الصاروخ لتسيولكوفسكي والبعثات الكوكبية.', equation: '\\Delta v = v_e \\ln\\frac{m_0}{m_f}' },
      { nameEn: 'Telescopes', nameAr: 'التلسكوبات الفضائية والأرضية', summary: 'هابل، جيمس ويب، شاندرا، VLT وتلسكوب أفق الحدث.', equation: '\\theta \\approx 1.22\\frac{\\lambda}{D}' },
      { nameEn: 'Observational Astronomy', nameAr: 'الفلك الرصدي والمطيافية', summary: 'القدر الظاهري والمطلق، الانزياح الأحمر، وتحليل الأطياف.', equation: 'z = \\frac{\\lambda_{\\text{obs}} - \\lambda_{\\text{emit}}}{\\lambda_{\\text{emit}}}' },
    ],
  },
];

export function getWorldBySlug(slug: string): KnowledgeWorld | undefined {
  return KNOWLEDGE_WORLDS.find((w) => w.slug === slug);
}
