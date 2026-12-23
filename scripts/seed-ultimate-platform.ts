import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface GeneratedQ {
  code: string;
  field: string;
  topic: string;
  difficulty: string;
  type: string;
  questionText: string;
  optionsJson: string;
  correctAnswer: string;
  scientificExplanation: string;
  detailedSolution: string;
  equationLatex: string;
  units: string;
  hint: string;
  reference: string;
  estTimeSec: number;
  xpValue: number;
}

const LEVELS = ['LEVEL_1', 'LEVEL_2', 'LEVEL_3', 'LEVEL_4', 'LEVEL_5'] as const;
const XP_BY_LEVEL: Record<string, number> = {
  LEVEL_1: 15,
  LEVEL_2: 20,
  LEVEL_3: 30,
  LEVEL_4: 45,
  LEVEL_5: 60,
};

function round2(n: number): string {
  const r = Math.round(n * 100) / 100;
  return Number.isInteger(r) ? String(r) : r.toFixed(2).replace(/\.?0+$/, '');
}

function makeOptions(correct: string, distractors: string[]): string {
  const unique = Array.from(new Set([correct, ...distractors])).slice(0, 4);
  // deterministic rotation based on string hash
  let h = 0;
  for (let i = 0; i < correct.length; i++) h = (h * 31 + correct.charCodeAt(i)) % 997;
  const rot = h % unique.length;
  const ordered = [...unique.slice(rot), ...unique.slice(0, rot)];
  return JSON.stringify(ordered);
}

function build1500Questions(): GeneratedQ[] {
  const all: GeneratedQ[] = [];
  const seenTexts = new Set<string>();

  const pushQ = (q: GeneratedQ) => {
    if (seenTexts.has(q.questionText)) {
      throw new Error(`Duplicate question detected: ${q.questionText}`);
    }
    seenTexts.add(q.questionText);
    all.push(q);
  };

  // =========================================================================
  // 1. PHYSICS — 450 Unique Questions
  // =========================================================================
  let pIdx = 1;
  const nextPhyCode = () => `PHY-${String(pIdx++).padStart(4, '0')}`;

  // 1a. Newton's 2nd Law & Kinematics (90)
  for (let i = 0; i < 90; i++) {
    const m = 2 + (i % 15);
    const a = 1.5 + Math.floor(i / 15) * 1.2 + (i % 3) * 0.5;
    const F = m * a;
    const u = (i % 6) * 2;
    const t = 2 + (i % 5);
    const v = u + a * t;
    const lvl = LEVELS[i % 5];
    if (i % 2 === 0) {
      const ans = `${round2(F)} N`;
      pushQ({
        code: nextPhyCode(),
        field: 'PHYSICS',
        topic: 'قوانين نيوتن والحركة الخطية',
        difficulty: lvl,
        type: i % 4 === 0 ? 'MCQ' : 'NUMERICAL',
        questionText: `جسم كتلته ${m} kg يتحرك بتسارع خطي منتظم قدره ${round2(a)} m/s² على سطح أملس. ما مقدار القوة المحصلة المؤثرة عليه؟ (حالة #${i + 1})`,
        optionsJson: makeOptions(ans, [`${round2(F + m)} N`, `${round2(Math.max(1, F - a))} N`, `${round2(F * 2)} N`]),
        correctAnswer: ans,
        scientificExplanation: 'وفق قانون نيوتن الثاني، تتناسب القوة المحصلة طردياً مع كل من الكتلة والتسارع في اتجاه الحركة.',
        detailedSolution: `نعوّض مباشرة في F = m·a = ${m} × ${round2(a)} = ${round2(F)} N.`,
        equationLatex: 'F = m\\,a',
        units: 'N (kg·m/s²)',
        hint: 'اضرب الكتلة بوحدة الكيلوغرام في التسارع بوحدة م/ث².',
        reference: 'Halliday & Resnick — Fundamentals of Physics',
        estTimeSec: 45,
        xpValue: XP_BY_LEVEL[lvl],
      });
    } else {
      const ans = `${round2(v)} m/s`;
      pushQ({
        code: nextPhyCode(),
        field: 'PHYSICS',
        topic: 'معادلات الحركة بعجلة منتظمة',
        difficulty: lvl,
        type: i % 3 === 0 ? 'MCQ' : 'NUMERICAL',
        questionText: `انطلقت مركبة تجريبية بسرعة ابتدائية ${u} m/s وتسارعت بمعدل ثابت ${round2(a)} m/s² لمدة ${t} s. احسب سرعتها النهائية.`,
        optionsJson: makeOptions(ans, [`${round2(v + a)} m/s`, `${round2(u + a)} m/s`, `${round2(v * 0.5 + 1)} m/s`]),
        correctAnswer: ans,
        scientificExplanation: 'عند التسارع الثابت يزداد مقدار السرعة خطياً بمقدار a لكل ثانية زمنية.',
        detailedSolution: `نطبق v = u + a·t = ${u} + (${round2(a)} × ${t}) = ${round2(v)} m/s.`,
        equationLatex: 'v = u + a\\,t',
        units: 'm/s',
        hint: 'استخدم معادلة السرعة الأولى v = u + at.',
        reference: 'Serway — Physics for Scientists and Engineers',
        estTimeSec: 50,
        xpValue: XP_BY_LEVEL[lvl],
      });
    }
  }

  // 1b. Work, Kinetic & Potential Energy (90)
  for (let i = 0; i < 90; i++) {
    const idx = Math.floor(i / 2); // 0..44
    const m = 1 + (idx % 9); // 1..9
    const v = 4 + Math.floor(idx / 9) * 5 + (idx % 3); // distinct per (m, v)
    const h = 2 + Math.floor(idx / 9) * 6 + (idx % 5) + 1; // distinct per (m, h)
    const lvl = LEVELS[i % 5];
    if (i % 2 === 0) {
      const ke = 0.5 * m * v * v;
      const ans = `${round2(ke)} J`;
      pushQ({
        code: nextPhyCode(),
        field: 'PHYSICS',
        topic: 'الطاقة الحركية والشغل',
        difficulty: lvl,
        type: i % 6 === 0 ? 'EXPERIMENTAL' : 'MCQ',
        questionText: `يتحرك جسم كتلته ${m} kg بسرعة ثابتة مقدارها ${v} m/s في تجربة قياس الطاقة (#${idx + 1}). احسب طاقته الحركية.`,
        optionsJson: makeOptions(ans, [`${round2(ke * 2)} J`, `${round2(m * v)} J`, `${round2(ke + 10)} J`]),
        correctAnswer: ans,
        scientificExplanation: 'الطاقة الحركية تساوي نصف حاصل ضرب الكتلة في مربع السرعة، لذا تضاعف السرعة يضاعف الطاقة 4 مرات.',
        detailedSolution: `K = ½ m v² = 0.5 × ${m} × ${v}² = ${round2(ke)} J.`,
        equationLatex: 'K = \\frac{1}{2} m v^2',
        units: 'J (جول)',
        hint: 'ربّع السرعة أولاً ثم اضرب في نصف الكتلة.',
        reference: 'Feynman Lectures on Physics Vol. I',
        estTimeSec: 55,
        xpValue: XP_BY_LEVEL[lvl],
      });
    } else {
      const pe = m * 9.8 * h;
      const ans = `${round2(pe)} J`;
      pushQ({
        code: nextPhyCode(),
        field: 'PHYSICS',
        topic: 'طاقة الوضع الجاذبية وحفظ الطاقة',
        difficulty: lvl,
        type: i % 5 === 0 ? 'REASONING' : 'NUMERICAL',
        questionText: `رُفع جسم كتلته ${m} kg رأسياً إلى ارتفاع ${h} m فوق سطح الأرض (g = 9.8 m/s²، تجربة #${idx + 1}). ما طاقة الوضع الجاذبية المكتسبة؟`,
        optionsJson: makeOptions(ans, [`${round2(m * h)} J`, `${round2(pe * 0.5)} J`, `${round2(pe + 9.8)} J`]),
        correctAnswer: ans,
        scientificExplanation: 'الشغل المبذول ضد الجاذبية يُختزن كطاقة وضع جاذبية U = mgh.',
        detailedSolution: `U = m·g·h = ${m} × 9.8 × ${h} = ${round2(pe)} J.`,
        equationLatex: 'U = m\\,g\\,h',
        units: 'J (جول)',
        hint: 'اضرب الكتلة في تسارع الجاذبية g = 9.8 ثم في الارتفاع h.',
        reference: 'Halliday & Resnick — Conservation of Energy',
        estTimeSec: 50,
        xpValue: XP_BY_LEVEL[lvl],
      });
    }
  }

  // 1c. Relativity & Mass-Energy (90)
  for (let i = 0; i < 90; i++) {
    const lvl = LEVELS[Math.min(4, 2 + (i % 3))];
    if (i % 2 === 0) {
      const beta = 0.3 + (i % 13) * 0.05; // 0.30 to 0.90
      const tau = 2 + Math.floor(i / 13) * 2;
      const gamma = 1 / Math.sqrt(1 - beta * beta);
      const dt = gamma * tau;
      const ans = `${round2(dt)} سنة`;
      pushQ({
        code: nextPhyCode(),
        field: 'PHYSICS',
        topic: 'النسبية الخاصة وتمدد الزمن',
        difficulty: lvl,
        type: i % 4 === 0 ? 'DERIVATION' : 'MCQ',
        questionText: `تسافر مركبة بسرعة ${round2(beta)}c بالنسبة للأرض. إذا قاس روادها زمناً ذاتياً Δτ = ${tau} سنوات، فكم الزمن المقاس على الأرض؟`,
        optionsJson: makeOptions(ans, [`${round2(tau / gamma)} سنة`, `${round2(tau + beta * 5)} سنة`, `${round2(dt * 1.35)} سنة`]),
        correctAnswer: ans,
        scientificExplanation: 'يتمدد الزمن المقاس من الإطار الساكن بمعامل لورنتز γ > 1 عند السرعات النسبية.',
        detailedSolution: `γ = 1 / √(1 − ${round2(beta)}²) = ${round2(gamma)}، ومنه Δt = γ·Δτ = ${round2(gamma)} × ${tau} = ${round2(dt)} سنة.`,
        equationLatex: '\\Delta t = \\frac{\\Delta\\tau}{\\sqrt{1 - v^2/c^2}}',
        units: 'سنة',
        hint: 'احسب معامل لورنتز γ أولاً ثم اضربه في الزمن الذاتي Δτ.',
        reference: 'Albert Einstein — Relativity (1916)',
        estTimeSec: 80,
        xpValue: XP_BY_LEVEL[lvl],
      });
    } else {
      const mGram = 1 + (i % 45);
      const eTJ = (mGram * 1e-3 * 9e16) / 1e12; // in TJ = 90 * mGram TJ
      const ans = `${round2(eTJ)} TJ`;
      pushQ({
        code: nextPhyCode(),
        field: 'PHYSICS',
        topic: 'تكافؤ الكتلة والطاقة والفيزياء النووية',
        difficulty: lvl,
        type: i % 3 === 0 ? 'CRITICAL' : 'MCQ',
        questionText: `إذا تحوّلت كتلة سكونية مقدارها ${mGram} غرام بالكامل إلى طاقة إشعاعية (c ≈ 3×10⁸ m/s)، فكم الطاقة الناتجة بوحدة التيراجول (TJ = 10¹² J)؟`,
        optionsJson: makeOptions(ans, [`${round2(eTJ / 10)} TJ`, `${round2(eTJ * 3)} TJ`, `${round2(mGram * 9)} TJ`]),
        correctAnswer: ans,
        scientificExplanation: 'وفق معادلة أينشتاين E = mc² تحتوي أصغر كتلة على طاقة هائلة بسبب معامل c² = 9×10¹⁶ m²/s².',
        detailedSolution: `m = ${mGram}×10⁻³ kg، ومنه E = m·c² = ${mGram}×10⁻³ × 9×10¹⁶ = ${round2(eTJ)}×10¹² J = ${round2(eTJ)} TJ.`,
        equationLatex: 'E = m\\,c^2',
        units: 'TJ (تيراجول)',
        hint: 'حوّل الكتلة إلى كيلوغرام (اقسم على 1000) ثم اضرب في 9×10¹⁶ واقسم على 10¹².',
        reference: 'Einstein (1905) — Does the Inertia of a Body Depend upon its Energy Content?',
        estTimeSec: 75,
        xpValue: XP_BY_LEVEL[lvl],
      });
    }
  }

  // 1d. Waves, Sound & Fluids (90)
  for (let i = 0; i < 90; i++) {
    const lvl = LEVELS[i % 5];
    if (i % 2 === 0) {
      const f = 50 + (i % 20) * 25;
      const lam = 0.4 + Math.floor(i / 20) * 0.6;
      const vw = f * lam;
      const ans = `${round2(vw)} m/s`;
      pushQ({
        code: nextPhyCode(),
        field: 'PHYSICS',
        topic: 'فيزياء الموجات والتردد',
        difficulty: lvl,
        type: 'MCQ',
        questionText: `موجة دورية ترددها ${f} Hz وطولها الموجي ${round2(lam)} m تنتشر في وسط متجانس. احسب سرعة انتشار الموجة.`,
        optionsJson: makeOptions(ans, [`${round2(f / lam)} m/s`, `${round2(vw * 0.5)} m/s`, `${round2(vw + f)} m/s`]),
        correctAnswer: ans,
        scientificExplanation: 'ترتبط سرعة الموجة بترددها وطولها الموجي عبر العلاقة الأساسية v = f·λ.',
        detailedSolution: `v = f × λ = ${f} × ${round2(lam)} = ${round2(vw)} m/s.`,
        equationLatex: 'v = f\\,\\lambda',
        units: 'm/s',
        hint: 'اضرب التردد بوحدة الهيرتز في الطول الموجي بالمتر.',
        reference: 'French — Vibrations and Waves',
        estTimeSec: 45,
        xpValue: XP_BY_LEVEL[lvl],
      });
    } else {
      const depth = 2 + (i % 45);
      const pKpa = (1000 * 9.8 * depth) / 1000; // 9.8 * depth kPa
      const ans = `${round2(pKpa)} kPa`;
      pushQ({
        code: nextPhyCode(),
        field: 'PHYSICS',
        topic: 'ميكانيكا الموائع والضغط الهيدروستاتيكي',
        difficulty: lvl,
        type: i % 5 === 0 ? 'EXPERIMENTAL' : 'NUMERICAL',
        questionText: `احسب الضغط الهيدروستاتيكي الإضافي للماء العذب (ρ = 1000 kg/m³) على عمق ${depth} m تحت السطح بوحدة الكيلوباسكال (kPa).`,
        optionsJson: makeOptions(ans, [`${round2(pKpa * 10)} kPa`, `${round2(depth * 100)} kPa`, `${round2(pKpa / 2)} kPa`]),
        correctAnswer: ans,
        scientificExplanation: 'يزداد ضغط السائل الساكن خطياً مع العمق والكثافة وتسارع الجاذبية P = ρgh.',
        detailedSolution: `P = 1000 × 9.8 × ${depth} = ${round2(pKpa * 1000)} Pa = ${round2(pKpa)} kPa.`,
        equationLatex: 'P = \\rho\\,g\\,h',
        units: 'kPa',
        hint: 'احسب ρ·g·h بالباسكال ثم اقسم على 1000 للتحويل إلى كيلوباسكال.',
        reference: 'Munson — Fundamentals of Fluid Mechanics',
        estTimeSec: 50,
        xpValue: XP_BY_LEVEL[lvl],
      });
    }
  }

  // 1e. Conceptual & True/False Physics (90) -> Total Physics = 450
  const phyConcepts: Array<[string, string, boolean, string, string]> = [
    ['قوانين نيوتن', 'إذا انعدمت القوة المحصلة المؤثرة على جسم متحرك في الفراغ، فإنه يستمر في حركته بسرعة ثابتة وفي خط مستقيم.', true, '\\sum \\vec{F} = 0 \\implies \\vec{v} = \\text{const}', 'هذا هو نص قانون نيوتن الأول (القصور الذاتي).'],
    ['الجاذبية', 'تسارع السقوط الحر بالقرب من سطح الأرض في غياب مقاومة الهواء يعتمد على كتلة الجسم الساقط.', false, 'a = g = \\frac{GM}{R^2}', 'خطأ — الكتلة تُختصر من طرفي ma = GMm/R² فتسقط جميع الأجسام بنفس التسارع g.'],
    ['النسبية الخاصة', 'تتغير سرعة الضوء في الفراغ حسب سرعة المصدر الضوئي المتحرك.', false, 'c = 299{,}792{,}458\\ \\text{m/s}', 'خطأ — ثبات سرعة الضوء في الفراغ لكل المراقبين القصوريين هو المسلمة الثانية للنسبية الخاصة.'],
    ['الزخم الخطي', 'في أي تصادم معزول (مرن أو غير مرن) يبقى الزخم الخطي الكلي للنظام محفوظاً.', true, '\\vec{p}_{\\text{before}} = \\vec{p}_{\\text{after}}', 'صواب — حفظ الزخم ناتج مباشرة عن تماثل الفضاء الانتقالي وقانون نيوتن الثالث.'],
    ['الفيزياء النووية', 'طاقة الربط النووية تعني أن كتلة النواة المستقرة أقل قليلاً من مجموع كتل بروتوناتها ونيوتروناتها الحرة.', true, 'E_b = \\Delta m\\,c^2', 'صواب — فرق الكتلة (نقص الكتلة) يتحول إلى طاقة ربط تحفظ تماسك النواة.'],
    ['الموائع', 'وفق مبدأ برنولي، عندما تزداد سرعة مائع مثالي داخل أنبوب أفقي يزداد ضغطه الاستاتيكي.', false, 'P + \\frac{1}{2}\\rho v^2 = \\text{const}', 'خطأ — لحفظ الطاقة، زيادة السرعة تؤدي إلى انخفاض الضغط الاستاتيكي.'],
    ['الموجات', 'الموجات الصوتية في الهواء هي موجات طولية تحتاج إلى وسط مادي للانتشار ولا تنتقل في الفراغ.', true, 'v = \\sqrt{\\frac{B}{\\rho}}', 'صواب — الصوت ينتقل بتضاغطات وتخلخلات جزيئات الوسط.'],
    ['الحركة الدائرية', 'الجسم الذي يتحرك في دائرة بسرعة عددية ثابتة يكون تسارعه صفراً.', false, 'a_c = \\frac{v^2}{r}', 'خطأ — اتجاه السرعة يتغير باستمرار، لذا يوجد تسارع مركزي نحو مركز الدائرة.'],
    ['الطاقة', 'القوة العمودية دائماً على اتجاه الإزاحة تبذل شغلاً يساوي صفراً.', true, 'W = \\vec{F}\\cdot\\vec{d} = Fd\\cos 90^\\circ = 0', 'صواب — لأن cos(90°) = 0، مثل القوة المغناطيسية أو القوة المركزية.'],
  ];
  for (let i = 0; i < 90; i++) {
    const base = phyConcepts[i % phyConcepts.length];
    const variantNum = Math.floor(i / phyConcepts.length) + 1;
    const contextTags = [
      'في التحليل الفيزيائي النظري',
      'في المختبر الفيزيائي المعياري',
      'عند دراسة الأنظمة المعزولة',
      'في مسائل الفيزياء الجامعية',
      'وفق الميكانيكا الحديثة',
      'في التحقق التجريبي الدقيق',
      'ضمن إطار الفيزياء الكلاسيكية والحديثة',
      'عند غياب الاحتكاك والمقاومة الهوائية',
      'في تقييم المفاهيم الفيزيائية',
      'من منظور قوانين الحفظ الفيزيائية',
    ];
    const lvl = LEVELS[i % 5];
    const ans = base[2] ? 'صواب' : 'خطأ';
    pushQ({
      code: nextPhyCode(),
      field: 'PHYSICS',
      topic: base[0],
      difficulty: lvl,
      type: i % 2 === 0 ? 'TRUE_FALSE' : 'CONCEPTUAL',
      questionText: `${contextTags[(variantNum - 1) % contextTags.length]} (سؤال مفاهيمي #${variantNum}): ${base[1]}`,
      optionsJson: JSON.stringify(['صواب', 'خطأ']),
      correctAnswer: ans,
      scientificExplanation: base[4],
      detailedSolution: `${ans} — ${base[4]}`,
      equationLatex: base[3],
      units: 'مفهوم فيزيائي',
      hint: 'راجع القانون الفيزيائي المرتبط بالمفهوم وتحقق من شروط تطبيقه.',
      reference: 'Physics Universe Conceptual Archive',
      estTimeSec: 35,
      xpValue: XP_BY_LEVEL[lvl],
    });
  }

  // =========================================================================
  // 2. MATHEMATICS — 350 Unique Questions
  // =========================================================================
  let mIdx = 1;
  const nextMathCode = () => `MAT-${String(mIdx++).padStart(4, '0')}`;

  // 2a. Algebra & Quadratics (85)
  for (let i = 0; i < 85; i++) {
    const r1 = 1 + (i % 9);
    const r2 = 2 + Math.floor(i / 9);
    const b = -(r1 + r2);
    const c = r1 * r2;
    const lvl = LEVELS[i % 5];
    const ans = `x = ${r1}, ${r2}`;
    pushQ({
      code: nextMathCode(),
      field: 'MATHEMATICS',
      topic: 'الجبر والمعادلات التربيعية',
      difficulty: lvl,
      type: 'MCQ',
      questionText: `أوجد جذري المعادلة التربيعية: x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x + ${c} = 0 (مسألة جبر #${i + 1}).`,
      optionsJson: makeOptions(ans, [`x = ${r1 + 1}, ${r2}`, `x = -${r1}, -${r2}`, `x = ${r1}, ${r2 + 2}`]),
      correctAnswer: ans,
      scientificExplanation: 'بالتحليل إلى عاملين (x − r₁)(x − r₂) = 0 يكون مجموع الجذرين −b وحاصل ضربهما c.',
      detailedSolution: `نحلل المعادلة إلى (x − ${r1})(x − ${r2}) = 0، ومنه الجذران هما x = ${r1} وx = ${r2}.`,
      equationLatex: `x^2 - ${r1 + r2}x + ${c} = (x - ${r1})(x - ${r2}) = 0`,
      units: 'عددي',
      hint: 'ابحث عن عددين مجموعهما يساوي معامل x بإشارة معكوسة وحاصل ضربهما الحد الثابت.',
      reference: 'Spivak — Calculus & Algebra Foundations',
      estTimeSec: 50,
      xpValue: XP_BY_LEVEL[lvl],
    });
  }

  // 2b. Derivatives & Definite Integrals (100)
  for (let i = 0; i < 100; i++) {
    const lvl = LEVELS[Math.min(4, 1 + (i % 4))];
    if (i % 2 === 0) {
      const a = 2 + (i % 8);
      const n = 2 + Math.floor(i / 20);
      const xVal = 1 + (i % 5);
      const deriv = a * n * Math.pow(xVal, n - 1);
      const ans = `${deriv}`;
      pushQ({
        code: nextMathCode(),
        field: 'MATHEMATICS',
        topic: 'التفاضل والمشتقات',
        difficulty: lvl,
        type: i % 4 === 0 ? 'DERIVATION' : 'NUMERICAL',
        questionText: `إذا كانت الدالة f(x) = ${a}x^${n}، فاحسب قيمة المشتقة الأولى f'(${xVal}) عند x = ${xVal} (تمرين #${i + 1}).`,
        optionsJson: makeOptions(ans, [`${deriv + a}`, `${a * Math.pow(xVal, n)}`, `${Math.max(1, deriv - n)}`]),
        correctAnswer: ans,
        scientificExplanation: 'قاعدة القوة في التفاضل تنص على أن مشتقة a·xⁿ هي a·n·xⁿ⁻¹.',
        detailedSolution: `f'(x) = ${a * n}x^${n - 1} ⇒ f'(${xVal}) = ${a * n} × ${xVal}^${n - 1} = ${deriv}.`,
        equationLatex: `\\frac{d}{dx}(${a}x^{${n}}) = ${a * n}x^{${n - 1}}`,
        units: 'معدل تغيّر',
        hint: 'أنزل الأس n واضربه في المعامل a ثم اطرح 1 من الأس.',
        reference: 'Stewart — Calculus',
        estTimeSec: 55,
        xpValue: XP_BY_LEVEL[lvl],
      });
    } else {
      const k = 2 + (i % 9);
      const upper = 2 + Math.floor(i / 18);
      const val = k * (upper * upper) / 2;
      const ans = `${round2(val)}`;
      pushQ({
        code: nextMathCode(),
        field: 'MATHEMATICS',
        topic: 'التكامل المحدود والمساحات',
        difficulty: lvl,
        type: 'MCQ',
        questionText: `احسب قيمة التكامل المحدود ∫₀^${upper} (${k}x) dx (مسألة تكامل #${i + 1}).`,
        optionsJson: makeOptions(ans, [`${round2(val * 2)}`, `${round2(k * upper)}`, `${round2(val + k)}`]),
        correctAnswer: ans,
        scientificExplanation: 'التكامل المحدود للدالة الخطية kx من 0 إلى b يمثل مساحة المثلث ½·k·b².',
        detailedSolution: `∫₀^${upper} ${k}x dx = [${round2(k / 2)}x²]₀^${upper} = ${round2(k / 2)} × ${upper}² = ${round2(val)}.`,
        equationLatex: `\\int_0^{${upper}} ${k}x\\,dx = \\frac{${k}}{2}(${upper})^2 = ${round2(val)}`,
        units: 'وحدة مساحة',
        hint: 'الدالة الأصلية لـ kx هي (k/2)x²، ثم عوّض بالحد العلوي.',
        reference: 'Spivak — Calculus',
        estTimeSec: 60,
        xpValue: XP_BY_LEVEL[lvl],
      });
    }
  }

  // 2c. Linear Algebra 2x2 Determinants (85)
  for (let i = 0; i < 85; i++) {
    const a = 2 + (i % 7);
    const b = 1 + (i % 5);
    const c = 1 + Math.floor(i / 17);
    const d = 3 + (i % 9);
    const det = a * d - b * c;
    const lvl = LEVELS[Math.min(4, 2 + (i % 3))];
    const ans = `${det}`;
    pushQ({
      code: nextMathCode(),
      field: 'MATHEMATICS',
      topic: 'الجبر الخطي والمصفوفات',
      difficulty: lvl,
      type: 'MCQ',
      questionText: `احسب محدّدة المصفوفة A = [[${a}, ${b}], [${c}, ${d}]] (مسألة مصفوفات #${i + 1}).`,
      optionsJson: makeOptions(ans, [`${a * d + b * c}`, `${b * c - a * d}`, `${a + d}`]),
      correctAnswer: ans,
      scientificExplanation: 'محدّدة المصفوفة 2×2 تساوي حاصل ضرب القطر الرئيسي مطروحاً منه حاصل ضرب القطر الثانوي ad − bc.',
      detailedSolution: `det(A) = (${a} × ${d}) − (${b} × ${c}) = ${a * d} − ${b * c} = ${det}.`,
      equationLatex: `\\det\\begin{pmatrix}${a} & ${b}\\\\ ${c} & ${d}\\end{pmatrix} = ${a}\\cdot${d} - ${b}\\cdot${c} = ${det}`,
      units: 'عددي',
      hint: 'احسب (a×d) − (b×c).',
      reference: 'Gilbert Strang — Introduction to Linear Algebra',
      estTimeSec: 45,
      xpValue: XP_BY_LEVEL[lvl],
    });
  }

  // 2d. Geometry, Trigonometry & Probability (80) -> Total Math = 350
  for (let i = 0; i < 80; i++) {
    const lvl = LEVELS[i % 5];
    if (i % 2 === 0) {
      const s1 = 3 * (1 + (i % 10));
      const s2 = 4 * (1 + (i % 10));
      const hyp = 5 * (1 + (i % 10));
      const ans = `${hyp}`;
      pushQ({
        code: nextMathCode(),
        field: 'MATHEMATICS',
        topic: 'الهندسة وحساب المثلثات',
        difficulty: lvl,
        type: 'MCQ',
        questionText: `مثلث قائم الزاوية طولا ضلعيه القائمين ${s1} cm و${s2} cm (حالة هندسية #${i + 1}). ما طول الوتر؟`,
        optionsJson: makeOptions(ans, [`${s1 + s2}`, `${hyp + 2}`, `${Math.max(1, hyp - 3)}`]),
        correctAnswer: ans,
        scientificExplanation: 'وفق نظرية فيثاغورس مربع الوتر يساوي مجموع مربعي الضلعين القائمين.',
        detailedSolution: `c = √(${s1}² + ${s2}²) = √(${s1 * s1 + s2 * s2}) = ${hyp} cm.`,
        equationLatex: `c = \\sqrt{${s1}^2 + ${s2}^2} = ${hyp}`,
        units: 'cm',
        hint: 'طبّق نظرية فيثاغورس c = √(a² + b²).',
        reference: 'Courant & Robbins — What Is Mathematics?',
        estTimeSec: 40,
        xpValue: XP_BY_LEVEL[lvl],
      });
    } else {
      const red = 2 + (i % 8);
      const blue = 3 + Math.floor(i / 10);
      const total = red + blue;
      const prob = (red / total) * 100;
      const ans = `${round2(prob)}%`;
      pushQ({
        code: nextMathCode(),
        field: 'MATHEMATICS',
        topic: 'الاحتمالات والإحصاء',
        difficulty: lvl,
        type: 'MCQ',
        questionText: `صندوق يحتوي ${red} كرات حمراء و${blue} كرات زرقاء (تجربة احتمال #${i + 1}). ما احتمال سحب كرة حمراء عشوائياً بالنسبة المئوية؟`,
        optionsJson: makeOptions(ans, [`${round2((blue / total) * 100)}%`, `${round2(prob / 2)}%`, `${round2(Math.min(99, prob + 12))}%`]),
        correctAnswer: ans,
        scientificExplanation: 'الاحتمال الكلاسيكي لحدث يساوي عدد الحالات المواتية مقسوماً على العدد الكلي للحالات المتكافئة.',
        detailedSolution: `P(Red) = ${red} / (${red} + ${blue}) = ${red}/${total} = ${round2(prob)}%.`,
        equationLatex: `P(A) = \\frac{${red}}{${total}} \\approx ${round2(prob)}\\%`,
        units: '%',
        hint: 'اقسم عدد الكرات الحمراء على مجموع الكرات الكلي ثم اضرب في 100.',
        reference: 'Ross — A First Course in Probability',
        estTimeSec: 45,
        xpValue: XP_BY_LEVEL[lvl],
      });
    }
  }

  // =========================================================================
  // 3. MECHANICS — 250 Unique Questions
  // =========================================================================
  let mcIdx = 1;
  const nextMechCode = () => `MEC-${String(mcIdx++).padStart(4, '0')}`;

  // 3a. Gear Ratios & Torque (90)
  for (let i = 0; i < 90; i++) {
    const n1 = 10 + (i % 5) * 5; // 10,15,20,25,30
    const ratio = 2 + (i % 4); // 2..5
    const n2 = n1 * ratio;
    const t1 = 6 + Math.floor(i / 5) * 2;
    const t2 = t1 * ratio;
    const lvl = LEVELS[i % 5];
    const ans = `${t2} N·m`;
    pushQ({
      code: nextMechCode(),
      field: 'MECHANICS',
      topic: 'التروس ونقل العزم والقدرة',
      difficulty: lvl,
      type: 'MCQ',
      questionText: `صندوق تروس مثالي يتكون من ترس قائد (${n1} سناً) بعزم داخل ${t1} N·m وترس منقاد (${n2} سناً). ما العزم الناتج على الترس المنقاد؟ (منظومة #${i + 1})`,
      optionsJson: makeOptions(ans, [`${round2(t1 / ratio)} N·m`, `${t1 + ratio} N·m`, `${t2 + t1} N·m`]),
      correctAnswer: ans,
      scientificExplanation: 'نسبة التروس N₂/N₁ تضاعف العزم بنفس النسبة مع تخفيض السرعة الزاوية لحفظ القدرة.',
      detailedSolution: `i = N₂/N₁ = ${n2}/${n1} = ${ratio} ⇒ τ₂ = τ₁ × i = ${t1} × ${ratio} = ${t2} N·m.`,
      equationLatex: `\\tau_2 = \\tau_1 \\frac{N_2}{N_1} = ${t1} \\times ${ratio} = ${t2}\\ \\text{N\\cdot m}`,
      units: 'N·m',
      hint: 'احسب نسبة الأسنان N₂/N₁ واضربها في العزم الداخل τ₁.',
      reference: 'Hibbeler — Engineering Mechanics: Dynamics',
      estTimeSec: 55,
      xpValue: XP_BY_LEVEL[lvl],
    });
  }

  // 3b. Statics & Rotational Torque (80)
  for (let i = 0; i < 80; i++) {
    const F = 15 + (i % 20) * 5;
    const r = 0.5 + Math.floor(i / 20) * 0.5;
    const tau = F * r;
    const lvl = LEVELS[i % 5];
    const ans = `${round2(tau)} N·m`;
    pushQ({
      code: nextMechCode(),
      field: 'MECHANICS',
      topic: 'الاستاتيكا وعزم الدوران',
      difficulty: lvl,
      type: i % 3 === 0 ? 'NUMERICAL' : 'MCQ',
      questionText: `تؤثر قوة عمودية مقدارها ${F} N على ذراع رافعة طولها ${round2(r)} m حول محور ارتكاز ثابت (تمرين استاتيكا #${i + 1}). احسب عزم الدوران.`,
      optionsJson: makeOptions(ans, [`${round2(F / r)} N·m`, `${round2(tau * 2)} N·m`, `${round2(tau + 5)} N·m`]),
      correctAnswer: ans,
      scientificExplanation: 'عندما تكون القوة عمودية على ذراع العزم (θ = 90°) يكون العزم أعظمياً ويساوي τ = r·F.',
      detailedSolution: `τ = r·F·sin(90°) = ${round2(r)} × ${F} = ${round2(tau)} N·m.`,
      equationLatex: '\\tau = r\\,F\\sin\\theta',
      units: 'N·m',
      hint: 'اضرب طول ذراع القوة r في مقدار القوة العمودية F.',
      reference: 'Beer & Johnston — Vector Mechanics for Engineers',
      estTimeSec: 45,
      xpValue: XP_BY_LEVEL[lvl],
    });
  }

  // 3c. Vibrations, Pendulum & Harmonic Springs (80) -> Total Mechanics = 250
  for (let i = 0; i < 80; i++) {
    const k = 25 + (i % 16) * 25;
    const m = 1 + Math.floor(i / 16);
    const omega = Math.sqrt(k / m);
    const lvl = LEVELS[Math.min(4, 1 + (i % 4))];
    const ans = `${round2(omega)} rad/s`;
    pushQ({
      code: nextMechCode(),
      field: 'MECHANICS',
      topic: 'الاهتزازات والحركة التوافقية البسيطة',
      difficulty: lvl,
      type: 'MCQ',
      questionText: `نظام نابض وكتلة في منظومة اهتزاز ميكانيكية له ثابت مرونة k = ${k} N/m وكتلة m = ${m} kg (اختبار #${i + 1}). احسب التردد الزاوي الطبيعي ω.`,
      optionsJson: makeOptions(ans, [`${round2(k / m)} rad/s`, `${round2(omega * 2)} rad/s`, `${round2(Math.sqrt(m / k))} rad/s`]),
      correctAnswer: ans,
      scientificExplanation: 'التردد الزاوي الطبيعي لمهتز توافقي يساوي الجذر التربيعي لنسبة ثابت النابض إلى الكتلة.',
      detailedSolution: `ω = √(k / m) = √(${k} / ${m}) = ${round2(omega)} rad/s.`,
      equationLatex: `\\omega = \\sqrt{\\frac{k}{m}} = ${round2(omega)}\\ \\text{rad/s}`,
      units: 'rad/s',
      hint: 'اقسم ثابت النابض k على الكتلة m ثم خذ الجذر التربيعي.',
      reference: 'Goldstein — Classical Mechanics',
      estTimeSec: 55,
      xpValue: XP_BY_LEVEL[lvl],
    });
  }

  // =========================================================================
  // 4. ASTRONOMY — 200 Unique Questions
  // =========================================================================
  let aIdx = 1;
  const nextAstroCode = () => `AST-${String(aIdx++).padStart(4, '0')}`;

  // 4a. Kepler's 3rd Law (70)
  for (let i = 0; i < 70; i++) {
    const aAU = 1 + (i % 14) * 0.5 + Math.floor(i / 14) * 0.25;
    const periodYr = Math.pow(aAU, 1.5);
    const lvl = LEVELS[i % 5];
    const ans = `${round2(periodYr)} سنة`;
    pushQ({
      code: nextAstroCode(),
      field: 'ASTRONOMY',
      topic: 'ميكانيكا المدارات وقوانين كبلر',
      difficulty: lvl,
      type: 'MCQ',
      questionText: `كوكب يدور حول نجم مماثل للشمس على مسافة متوسطة a = ${round2(aAU)} AU (رصد مداري #${i + 1}). احسب زمن دورته المدارية T بالسنوات الأرضية.`,
      optionsJson: makeOptions(ans, [`${round2(aAU * aAU)} سنة`, `${round2(aAU)} سنة`, `${round2(periodYr * 1.4)} سنة`]),
      correctAnswer: ans,
      scientificExplanation: 'وفق قانون كبلر الثالث للنجم الشمسي T² = a³ (بالسنوات والوحدات الفلكية AU).',
      detailedSolution: `T = √(a³) = (${round2(aAU)})^1.5 = ${round2(periodYr)} سنة.`,
      equationLatex: 'T^2 = a^3 \\implies T = a^{3/2}',
      units: 'سنة أرضية',
      hint: 'كعّب المسافة a بالوحدة الفلكية ثم خذ الجذر التربيعي.',
      reference: 'Carroll & Ostlie — Modern Astrophysics',
      estTimeSec: 60,
      xpValue: XP_BY_LEVEL[lvl],
    });
  }

  // 4b. Black Holes Schwarzschild Radius (65)
  for (let i = 0; i < 65; i++) {
    const solarMasses = 3 + i * 2;
    const rsKm = 2.95 * solarMasses;
    const lvl = LEVELS[Math.min(4, 2 + (i % 3))];
    const ans = `${round2(rsKm)} km`;
    pushQ({
      code: nextAstroCode(),
      field: 'ASTRONOMY',
      topic: 'الثقوب السوداء وأفق الحدث',
      difficulty: lvl,
      type: i % 3 === 0 ? 'CRITICAL' : 'MCQ',
      questionText: `ثقب أسود غير دوّار كتلته ${solarMasses} كتلة شمسية (M☉). احسب نصف قطر شوارزشيلد لأفق الحدث علماً أن R_s(1 M☉) ≈ 2.95 km.`,
      optionsJson: makeOptions(ans, [`${round2(rsKm * 2)} km`, `${round2(rsKm / 2)} km`, `${round2(solarMasses * 9.8)} km`]),
      correctAnswer: ans,
      scientificExplanation: 'نصف قطر أفق الحدث يتناسب طردياً مع كتلة الثقب الأسود R_s = 2GM/c² ≈ 2.95 km × (M/M☉).',
      detailedSolution: `R_s = 2.95 × ${solarMasses} = ${round2(rsKm)} km.`,
      equationLatex: 'R_s = \\frac{2GM}{c^2} \\approx 2.95\\,\\frac{M}{M_\\odot}\\ \\text{km}',
      units: 'km',
      hint: 'اضرب عدد الكتل الشمسية في 2.95 كيلومتر.',
      reference: 'Kip Thorne — Black Holes and Time Warps',
      estTimeSec: 55,
      xpValue: XP_BY_LEVEL[lvl],
    });
  }

  // 4c. Cosmology, Hubble Law & Light Travel Time (65) -> Total Astronomy = 200
  for (let i = 0; i < 65; i++) {
    const dMpc = 10 + i * 5;
    const H0 = 70; // km/s/Mpc
    const vRec = H0 * dMpc;
    const lvl = LEVELS[Math.min(4, 1 + (i % 4))];
    const ans = `${vRec} km/s`;
    pushQ({
      code: nextAstroCode(),
      field: 'ASTRONOMY',
      topic: 'علم الكونيات وتوسّع الكون وقانون هابل',
      difficulty: lvl,
      type: 'MCQ',
      questionText: `مجرة بعيدة تقع على مسافة ${dMpc} Mpc من الأرض. بافتراض ثابت هابل H₀ = 70 km/s/Mpc، احسب سرعة ابتعادها الكونية.`,
      optionsJson: makeOptions(ans, [`${dMpc * 7} km/s`, `${vRec + 700} km/s`, `${Math.round(vRec / 2)} km/s`]),
      correctAnswer: ans,
      scientificExplanation: 'قانون هابل–لوميتر يربط سرعة تباعد المجرات بمسافتها عبر v = H₀·d نتيجة توسّع نسيج الزمكان.',
      detailedSolution: `v = H₀ × d = 70 × ${dMpc} = ${vRec} km/s.`,
      equationLatex: 'v = H_0\\,d',
      units: 'km/s',
      hint: 'اضرب ثابت هابل H₀ = 70 في المسافة d بالميغابارسك.',
      reference: 'NASA / ESA Hubble Space Telescope Key Project',
      estTimeSec: 50,
      xpValue: XP_BY_LEVEL[lvl],
    });
  }

  // =========================================================================
  // 5. QUANTUM PHYSICS — 100 Unique Questions
  // =========================================================================
  let qIdx = 1;
  const nextQuantumCode = () => `QTM-${String(qIdx++).padStart(4, '0')}`;

  // 5a. Photon Energy E = hc/λ (50)
  for (let i = 0; i < 50; i++) {
    const lamNm = 200 + i * 16; // 200nm to 984nm
    const eEv = 1240 / lamNm;
    const lvl = LEVELS[Math.min(4, 2 + (i % 3))];
    const ans = `${round2(eEv)} eV`;
    pushQ({
      code: nextQuantumCode(),
      field: 'QUANTUM',
      topic: 'الفوتونات والتأثير الكهروضوئي',
      difficulty: lvl,
      type: 'MCQ',
      questionText: `فوتون ضوئي طوله الموجي λ = ${lamNm} nm. احسب طاقته بوحدة الإلكترون-فولت (استخدم hc ≈ 1240 eV·nm).`,
      optionsJson: makeOptions(ans, [`${round2(eEv * 2)} eV`, `${round2(eEv / 2)} eV`, `${round2(lamNm / 124)} eV`]),
      correctAnswer: ans,
      scientificExplanation: 'طاقة الفوتون تتناسب عكسياً مع الطول الموجي E = hc/λ.',
      detailedSolution: `E = 1240 / ${lamNm} = ${round2(eEv)} eV.`,
      equationLatex: 'E = \\frac{h c}{\\lambda} \\approx \\frac{1240\\ \\text{eV}\\cdot\\text{nm}}{\\lambda}',
      units: 'eV',
      hint: 'اقسم الثابت 1240 على الطول الموجي بوحدة النانومتر.',
      reference: 'Griffiths — Introduction to Quantum Mechanics',
      estTimeSec: 55,
      xpValue: XP_BY_LEVEL[lvl],
    });
  }

  // 5b. Quantum Well Levels E_n = n² E_1 (50) -> Total Quantum = 100
  for (let i = 0; i < 50; i++) {
    const e1 = 1 + (i % 10);
    const ni = 2 + Math.floor(i / 10); // 2..6
    const nf = 1;
    const dE = (ni * ni - nf * nf) * e1;
    const lvl = LEVELS[Math.min(4, 3 + (i % 2))];
    const ans = `${dE} eV`;
    pushQ({
      code: nextQuantumCode(),
      field: 'QUANTUM',
      topic: 'معادلة شرودنغر وبئر الجهد الكمي',
      difficulty: lvl,
      type: i % 2 === 0 ? 'DERIVATION' : 'MCQ',
      questionText: `جسيم في بئر جهد كمي لا نهائي طاقته الأرضية E₁ = ${e1} eV. إذا هبط من المستوى n = ${ni} إلى الحالة الأرضية n = 1، فكم طاقة الفوتون المنبعث؟`,
      optionsJson: makeOptions(ans, [`${ni * e1} eV`, `${(ni * ni) * e1} eV`, `${(ni - 1) * e1} eV`]),
      correctAnswer: ans,
      scientificExplanation: 'مستويات الطاقة في البئر اللانهائي تتناسب مع n²، وطاقة الفوتون المنبعث تساوي الفرق E_i − E_f.',
      detailedSolution: `ΔE = (${ni}² − 1²) × ${e1} = ${ni * ni - 1} × ${e1} = ${dE} eV.`,
      equationLatex: `\\Delta E = (n_i^2 - n_f^2) E_1 = ${dE}\\ \\text{eV}`,
      units: 'eV',
      hint: 'احسب (n² − 1) ثم اضرب الناتج في الطاقة الأرضية E₁.',
      reference: 'Sakurai — Modern Quantum Mechanics',
      estTimeSec: 65,
      xpValue: XP_BY_LEVEL[lvl],
    });
  }

  // =========================================================================
  // 6. ELECTRICITY & MAGNETISM — 100 Unique Questions
  // =========================================================================
  let eIdx = 1;
  const nextEmCode = () => `ELM-${String(eIdx++).padStart(4, '0')}`;

  // 6a. Ohm's Law & Electrical Power (50)
  for (let i = 0; i < 50; i++) {
    const V = 6 + (i % 10) * 6;
    const R = 2 + Math.floor(i / 10) * 2;
    const I = V / R;
    const P = V * I;
    const lvl = LEVELS[i % 5];
    const ans = `${round2(P)} W`;
    pushQ({
      code: nextEmCode(),
      field: 'ELECTRICITY',
      topic: 'الدوائر الكهربائية وقانون أوم والقدرة',
      difficulty: lvl,
      type: 'MCQ',
      questionText: `مقاومة كهربائية قيمتها R = ${R} Ω موصولة بمصدر جهد مستمر V = ${V} V (دائرة #${i + 1}). احسب القدرة الكهربائية المستهلكة فيها.`,
      optionsJson: makeOptions(ans, [`${round2(I)} W`, `${round2(V * R)} W`, `${round2(P / 2)} W`]),
      correctAnswer: ans,
      scientificExplanation: 'بتعويض I = V/R في قانون القدرة P = VI نحصل على P = V²/R.',
      detailedSolution: `I = ${V}/${R} = ${round2(I)} A، ومنه P = V·I = ${V} × ${round2(I)} = ${round2(P)} W.`,
      equationLatex: 'P = V I = \\frac{V^2}{R}',
      units: 'W (واط)',
      hint: 'احسب التيار I = V/R أولاً ثم اضربه في الجهد V.',
      reference: 'Griffiths — Introduction to Electrodynamics',
      estTimeSec: 45,
      xpValue: XP_BY_LEVEL[lvl],
    });
  }

  // 6b. Lorentz Magnetic Force (50) -> Total Electricity & Magnetism = 100
  for (let i = 0; i < 50; i++) {
    const qMicro = 2 + (i % 10) * 2; // μC
    const vKms = 1 + Math.floor(i / 10); // km/s = 10^3 m/s
    const B = 0.5 + (i % 4) * 0.5;
    const Fmn = qMicro * 1e-6 * (vKms * 1e3) * B * 1e3; // in mN
    const lvl = LEVELS[Math.min(4, 2 + (i % 3))];
    const ans = `${round2(Fmn)} mN`;
    pushQ({
      code: nextEmCode(),
      field: 'ELECTRICITY',
      topic: 'المجالات المغناطيسية وقوة لورنتز',
      difficulty: lvl,
      type: 'MCQ',
      questionText: `شحنة q = ${qMicro} μC تتحرك عمودياً بسرعة ${vKms} km/s داخل مجال مغناطيسي منتظم B = ${round2(B)} T (مسألة #${i + 1}). احسب قوة لورنتز بوحدة الميلي نيوتن (mN).`,
      optionsJson: makeOptions(ans, [`${round2(Fmn * 10)} mN`, `${round2(Fmn / 2)} mN`, `${round2(qMicro * B)} mN`]),
      correctAnswer: ans,
      scientificExplanation: 'تؤثر القوة المغناطيسية عمودياً على السرعة والمجال بمقدار F = qvB sin(90°).',
      detailedSolution: `F = (${qMicro}×10⁻⁶) × (${vKms}×10³) × ${round2(B)} = ${round2(Fmn)}×10⁻³ N = ${round2(Fmn)} mN.`,
      equationLatex: '\\vec{F} = q(\\vec{v} \\times \\vec{B})',
      units: 'mN (ميلي نيوتن)',
      hint: 'اضرب q × v × B مع مراعاة التحويل من ميكروكولوم وكيلومتر/ث إلى ميلي نيوتن.',
      reference: 'Maxwell & Griffiths — Electrodynamics',
      estTimeSec: 60,
      xpValue: XP_BY_LEVEL[lvl],
    });
  }

  // =========================================================================
  // 7. THERMODYNAMICS & OPTICS — 50 Unique Questions
  // =========================================================================
  let tIdx = 1;
  const nextThCode = () => `THO-${String(tIdx++).padStart(4, '0')}`;

  // 7a. Carnot Thermal Efficiency (25)
  for (let i = 0; i < 25; i++) {
    const Tc = 250 + (i % 5) * 20; // 250..330 K
    const Th = 500 + Math.floor(i / 5) * 100; // 500..900 K
    const eff = (1 - Tc / Th) * 100;
    const lvl = LEVELS[Math.min(4, 2 + (i % 3))];
    const ans = `${round2(eff)}%`;
    pushQ({
      code: nextThCode(),
      field: 'THERMO_OPTICS',
      topic: 'الديناميكا الحرارية وكفاءة كارنو',
      difficulty: lvl,
      type: 'MCQ',
      questionText: `آلة كارنو حرارية مثالية تعمل بين مستودع ساخن T_H = ${Th} K ومستودع بارد T_C = ${Tc} K. احسب كفاءتها العظمى.`,
      optionsJson: makeOptions(ans, [`${round2((Tc / Th) * 100)}%`, `${round2(Math.min(99, eff + 15))}%`, `${round2(eff / 2)}%`]),
      correctAnswer: ans,
      scientificExplanation: 'تحدد دورة كارنو الحد الأعلى النظري لكفاءة أي آلة حرارية بالاعتماد على درجات الحرارة المطلقة بالكلفن.',
      detailedSolution: `η = (1 − T_C / T_H) × 100% = (1 − ${Tc}/${Th}) × 100% = ${round2(eff)}%.`,
      equationLatex: '\\eta = 1 - \\frac{T_C}{T_H}',
      units: '%',
      hint: 'اقسم درجة الحرارة الباردة T_C على الساخنة T_H ثم اطرح الناتج من 1 واضرب في 100.',
      reference: 'Schroeder — Thermal Physics',
      estTimeSec: 55,
      xpValue: XP_BY_LEVEL[lvl],
    });
  }

  // 7b. Optics & Thin Lens Equation (25) -> Total Thermo & Optics = 50
  for (let i = 0; i < 25; i++) {
    const f = 10 + (i % 5) * 5; // 10..30 cm
    const doVal = f * (2 + Math.floor(i / 5)); // 2f..6f
    const di = 1 / (1 / f - 1 / doVal);
    const lvl = LEVELS[Math.min(4, 1 + (i % 4))];
    const ans = `${round2(di)} cm`;
    pushQ({
      code: nextThCode(),
      field: 'THERMO_OPTICS',
      topic: 'البصريات والعدسات الرقيقة',
      difficulty: lvl,
      type: 'MCQ',
      questionText: `عدسة محدّبة بعدها البؤري f = ${f} cm، وُضع جسم أمامها على مسافة d_o = ${doVal} cm. احسب بعد الصورة المتكونة d_i.`,
      optionsJson: makeOptions(ans, [`${round2(doVal - f)} cm`, `${round2(f * 2)} cm`, `${round2(di + 5)} cm`]),
      correctAnswer: ans,
      scientificExplanation: 'تربط معادلة العدسة الرقيقة البعد البؤري ببعد الجسم وبعد الصورة عبر 1/f = 1/d_o + 1/d_i.',
      detailedSolution: `1/d_i = 1/${f} − 1/${doVal} ⇒ d_i = (${f}×${doVal})/(${doVal}−${f}) = ${round2(di)} cm.`,
      equationLatex: '\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i}',
      units: 'cm',
      hint: 'استخدم الصيغة المباشرة d_i = (f · d_o) / (d_o − f).',
      reference: 'Eugene Hecht — Optics',
      estTimeSec: 60,
      xpValue: XP_BY_LEVEL[lvl],
    });
  }

  if (all.length !== 1500) {
    throw new Error(`Expected exactly 1500 questions, got ${all.length}`);
  }
  return all;
}

const BOOKS_SEED = [
  // CLASSIC BOOKS: 1900–1950
  {
    slug: 'einstein-relativity-1916',
    title: 'Relativity: The Special and the General Theory',
    titleAr: 'النسبية: النظرية الخاصة والعامة',
    author: 'Albert Einstein',
    year: 1916,
    era: 'CLASSIC_1900_1950',
    field: 'RELATIVITY',
    level: 'BEGINNER',
    language: 'English / العربية',
    pages: 168,
    isbn: '9780486417141',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780486417141-M.jpg',
    description: 'الكتاب التأسيسي الذي كتبه أينشتاين بنفسه لشرح النسبية الخاصة والعامة بلغة واضحة ودقيقة لغير المتخصصين والطلاب.',
    topicsJson: JSON.stringify(['تمدد الزمن', 'انكماش الطول', 'تكافؤ الكتلة والطاقة', 'انحناء الزمكان']),
    prerequisites: 'أساسيات الجبر والفيزياء الثانوية',
    whyRecommended: 'يمنح الطالب فهماً مباشراً من مؤسس النظرية دون تعقيد رياضي مفرط في البداية.',
    legalUrl: 'https://www.gutenberg.org/ebooks/5001',
    copyrightStatus: 'ملك عام (Public Domain — Project Gutenberg)',
    sourceName: 'Project Gutenberg / Open Library',
  },
  {
    slug: 'dirac-principles-quantum-mechanics-1930',
    title: 'The Principles of Quantum Mechanics',
    titleAr: 'مبادئ ميكانيكا الكم',
    author: 'Paul A. M. Dirac',
    year: 1930,
    era: 'CLASSIC_1900_1950',
    field: 'QUANTUM',
    level: 'EXPERT',
    language: 'English',
    pages: 314,
    isbn: '9780198520115',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780198520115-M.jpg',
    description: 'تحفة بول ديراك الرياضية التي قدّمت ترميز برا–كيت وصياغة فضاء هلبرت وميكانيكا الكم النسبية.',
    topicsJson: JSON.stringify(['ترميز Bra-Ket', 'المؤثرات الخطية', 'معادلة ديراك', 'التكميم الثاني']),
    prerequisites: 'الجبر الخطي والتحليل الرياضي والفيزياء الحديثة',
    whyRecommended: 'المرجع الكلاسيكي الأرقى لبناء صرامة رياضية عميقة في الفيزياء النظرية.',
    legalUrl: 'https://openlibrary.org/isbn/9780198520115',
    copyrightStatus: 'محمي بحقوق النشر — Oxford University Press / Open Library',
    sourceName: 'Open Library',
  },
  {
    slug: 'courant-robbins-what-is-mathematics-1941',
    title: 'What Is Mathematics?',
    titleAr: 'ما هي الرياضيات؟',
    author: 'Richard Courant & Herbert Robbins',
    year: 1941,
    era: 'CLASSIC_1900_1950',
    field: 'MATHEMATICS',
    level: 'INTERMEDIATE',
    language: 'English / العربية',
    pages: 592,
    isbn: '9780195105193',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780195105193-M.jpg',
    description: 'رحلة شاملة في نظرية الأعداد والهندسة والطوبولوجيا والتفاضل والتكامل بأسلوب برهاني بديع.',
    topicsJson: JSON.stringify(['نظرية الأعداد', 'الهندسة الإسقاطية', 'الطوبولوجيا', 'التفاضل والتكامل']),
    prerequisites: 'الرياضيات الثانوية',
    whyRecommended: 'يعلّم الطالب كيف يفكر كعالم رياضيات حقيقي لا مجرد حافظ للقوانين.',
    legalUrl: 'https://openlibrary.org/isbn/9780195105193',
    copyrightStatus: 'محمي بحقوق النشر — Oxford University Press',
    sourceName: 'Open Library',
  },
  {
    slug: 'schrodinger-what-is-life-1944',
    title: 'What Is Life?',
    titleAr: 'ما هي الحياة؟ من منظور الفيزياء',
    author: 'Erwin Schrödinger',
    year: 1944,
    era: 'CLASSIC_1900_1950',
    field: 'PHYSICS',
    level: 'BEGINNER',
    language: 'English / العربية',
    pages: 194,
    isbn: '9781107604667',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781107604667-M.jpg',
    description: 'محاضرات شرودنغر الشهيرة التي ربطت الديناميكا الحرارية وميكانيكا الكم ببنية الشيفرة الوراثية.',
    topicsJson: JSON.stringify(['الإنتروبيا السالبة', 'الفيزياء الإحصائية', 'البلورة اللادورية']),
    prerequisites: 'لا توجد متطلبات متقدمة',
    whyRecommended: 'يوسّع أفق الطالب في الربط بين الفيزياء النظرية والبيولوجيا الجزيئية.',
    legalUrl: 'https://openlibrary.org/isbn/9781107604667',
    copyrightStatus: 'محمي بحقوق النشر — Cambridge University Press',
    sourceName: 'Open Library',
  },
  {
    slug: 'eddington-expanding-universe-1933',
    title: 'The Expanding Universe',
    titleAr: 'الكون المتوسّع',
    author: 'Arthur Stanley Eddington',
    year: 1933,
    era: 'CLASSIC_1900_1950',
    field: 'COSMOLOGY',
    level: 'INTERMEDIATE',
    language: 'English',
    pages: 144,
    isbn: '9780521349765',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780521349765-M.jpg',
    description: 'عرض مبكر وملهم لاكتشاف توسّع الكون والثابت الكوني Λ في النسبية العامة.',
    topicsJson: JSON.stringify(['توسع الكون', 'الانزياح الأحمر', 'الثابت الكوني']),
    prerequisites: 'مبادئ الفلك والنسبية',
    whyRecommended: 'يمهّد تاريخياً وعلمياً لفهم سلسلة الطاقة المظلمة المعاصرة.',
    legalUrl: 'https://openlibrary.org/isbn/9780521349765',
    copyrightStatus: 'محمي بحقوق النشر — Cambridge University Press',
    sourceName: 'Open Library',
  },
  {
    slug: 'planck-eight-lectures-1915',
    title: 'Eight Lectures on Theoretical Physics',
    titleAr: 'ثماني محاضرات في الفيزياء النظرية',
    author: 'Max Planck',
    year: 1915,
    era: 'CLASSIC_1900_1950',
    field: 'PHYSICS',
    level: 'ADVANCED',
    language: 'English',
    pages: 144,
    isbn: '9780486697307',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780486697307-M.jpg',
    description: 'محاضرات ماكس بلانك حول الإشعاع الحراري وولادة فرضية الكم ومبدأ الفعل الأقل.',
    topicsJson: JSON.stringify(['إشعاع الجسم الأسود', 'الإنتروبيا', 'مبدأ الفعل الأقل', 'النسبية']),
    prerequisites: 'التفاضل والتكامل والفيزياء العامة',
    whyRecommended: 'يوثّق لحظة ميلاد ميكانيكا الكم بقلم مؤسسها.',
    legalUrl: 'https://www.gutenberg.org/ebooks/39017',
    copyrightStatus: 'ملك عام (Public Domain — Project Gutenberg)',
    sourceName: 'Project Gutenberg',
  },
  // MODERN SCIENCE: 1951–2000
  {
    slug: 'feynman-lectures-on-physics-1964',
    title: 'The Feynman Lectures on Physics',
    titleAr: 'محاضرات فاينمان في الفيزياء (المجلدات الثلاثة)',
    author: 'Richard P. Feynman, Robert B. Leighton, Matthew Sands',
    year: 1964,
    era: 'MODERN_1951_2000',
    field: 'PHYSICS',
    level: 'INTERMEDIATE',
    language: 'English / متاح قانونياً أونلاين',
    pages: 1552,
    isbn: '9780465023820',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780465023820-M.jpg',
    description: 'أشهر سلسلة محاضرات فيزياء في القرن العشرين، تغطي الميكانيكا والكهرومغناطيسية وميكانيكا الكم بحدس فيزيائي عبقري.',
    topicsJson: JSON.stringify(['الميكانيكا والإشعاع', 'الكهرومغناطيسية والمادة', 'ميكانيكا الكم']),
    prerequisites: 'التفاضل والتكامل الأساسي',
    whyRecommended: 'متاح مجاناً وقانونياً بالكامل للقراءة من معهد كالتك Caltech ويصنع حدساً فيزيائياً عميقاً.',
    legalUrl: 'https://www.feynmanlectures.caltech.edu/',
    copyrightStatus: 'قراءة إلكترونية مجانية قانونية — Caltech',
    sourceName: 'Caltech Feynman Lectures',
  },
  {
    slug: 'goldstein-classical-mechanics-1980',
    title: 'Classical Mechanics',
    titleAr: 'الميكانيكا الكلاسيكية التحليلية',
    author: 'Herbert Goldstein',
    year: 1980,
    era: 'MODERN_1951_2000',
    field: 'MECHANICS',
    level: 'ADVANCED',
    language: 'English',
    pages: 672,
    isbn: '9780201657029',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780201657029-M.jpg',
    description: 'المرجع الجامعي الأول في صياغة لاغرانج وهاملتون والأجسام الصلبة والمدارات المركزية.',
    topicsJson: JSON.stringify(['معادلات لاغرانج', 'مبدأ هاملتون', 'حركة الأجسام الصلبة', 'التحويلات القانونية']),
    prerequisites: 'الميكانيكا العامة والمعادلات التفاضلية',
    whyRecommended: 'أساسي لكل من يريد الانتقال من ميكانيكا نيوتن إلى ميكانيكا الكم والنظرية الحقلية.',
    legalUrl: 'https://openlibrary.org/isbn/9780201657029',
    copyrightStatus: 'محمي بحقوق النشر — Pearson / Addison-Wesley',
    sourceName: 'Open Library',
  },
  {
    slug: 'griffiths-electrodynamics-1981',
    title: 'Introduction to Electrodynamics',
    titleAr: 'مقدمة في الديناميكا الكهربائية',
    author: 'David J. Griffiths',
    year: 1981,
    era: 'MODERN_1951_2000',
    field: 'PHYSICS',
    level: 'ADVANCED',
    language: 'English',
    pages: 620,
    isbn: '9781108420419',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781108420419-M.jpg',
    description: 'أوضح كتاب أكاديمي في تحليل المتجهات ومعادلات ماكسويل والموجات الكهرومغناطيسية والنسبية.',
    topicsJson: JSON.stringify(['تحليل المتجهات', 'الكهرباء الساكنة', 'المغناطيسية', 'معادلات ماكسويل']),
    prerequisites: 'التفاضل والتكامل متعدد المتغيرات',
    whyRecommended: 'يشتهر بوضوحه الفائق ومسائله التي تبني فهماً حقيقياً لمعادلات ماكسويل.',
    legalUrl: 'https://openlibrary.org/isbn/9781108420419',
    copyrightStatus: 'محمي بحقوق النشر — Cambridge University Press',
    sourceName: 'Open Library',
  },
  {
    slug: 'hawking-brief-history-of-time-1988',
    title: 'A Brief History of Time',
    titleAr: 'تاريخ موجز للزمن',
    author: 'Stephen Hawking',
    year: 1988,
    era: 'MODERN_1951_2000',
    field: 'COSMOLOGY',
    level: 'BEGINNER',
    language: 'English / العربية',
    pages: 256,
    isbn: '9780553380163',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780553380163-M.jpg',
    description: 'الكتاب الكوني الأشهر حول الانفجار العظيم والثقوب السوداء وإشعاع هوكينغ وسهم الزمن.',
    topicsJson: JSON.stringify(['الانفجار العظيم', 'الثقوب السوداء', 'إشعاع هوكينغ', 'سهم الزمن']),
    prerequisites: 'ثقافة علمية عامة',
    whyRecommended: 'يشعل شغف الطالب بعلم الكونيات والفيزياء النظرية بأسلوب سلس.',
    legalUrl: 'https://openlibrary.org/isbn/9780553380163',
    copyrightStatus: 'محمي بحقوق النشر — Bantam Books',
    sourceName: 'Open Library',
  },
  {
    slug: 'sagan-cosmos-1980',
    title: 'Cosmos',
    titleAr: 'الكون — كارل ساغان',
    author: 'Carl Sagan',
    year: 1980,
    era: 'MODERN_1951_2000',
    field: 'ASTRONOMY',
    level: 'BEGINNER',
    language: 'English / العربية',
    pages: 384,
    isbn: '9780345539434',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780345539434-M.jpg',
    description: 'تحفة علم الفلك التي تجمع تاريخ العلم والكواكب والنجوم والحياة في الكون بلغة أدبية علمية رفيعة.',
    topicsJson: JSON.stringify(['المجموعة الشمسية', 'تطور النجوم', 'تاريخ الفلك', 'معادلة دريك']),
    prerequisites: 'مناسب لجميع المستويات',
    whyRecommended: 'يربط المعرفة العلمية بالمنهج النقدي والتمييز بين العلم والخرافة.',
    legalUrl: 'https://openlibrary.org/isbn/9780345539434',
    copyrightStatus: 'محمي بحقوق النشر — Random House',
    sourceName: 'Open Library',
  },
  {
    slug: 'strang-linear-algebra-1993',
    title: 'Introduction to Linear Algebra',
    titleAr: 'مقدمة في الجبر الخطي',
    author: 'Gilbert Strang',
    year: 1993,
    era: 'MODERN_1951_2000',
    field: 'MATHEMATICS',
    level: 'INTERMEDIATE',
    language: 'English',
    pages: 584,
    isbn: '9780980232776',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780980232776-M.jpg',
    description: 'مرجع معهد MIT الشهير في المصفوفات والفضاءات المتجهية والقيم الذاتية وتطبيقاتها في الفيزياء الكمومية.',
    topicsJson: JSON.stringify(['الفضاءات المتجهية', 'المحددات', 'القيم والمتجهات الذاتية', 'تحليل SVD']),
    prerequisites: 'الجبر الأساسي',
    whyRecommended: 'الجبر الخطي هو اللغة الأم لميكانيكا الكم، وهذا أفضل كتاب لفهمه هندسياً.',
    legalUrl: 'https://math.mit.edu/~gs/linearalgebra/',
    copyrightStatus: 'محمي بحقوق النشر — Wellesley-Cambridge Press / MIT OCW',
    sourceName: 'MIT / Open Library',
  },
  {
    slug: 'spivak-calculus-1967',
    title: 'Calculus',
    titleAr: 'التفاضل والتكامل التحليلي',
    author: 'Michael Spivak',
    year: 1967,
    era: 'MODERN_1951_2000',
    field: 'MATHEMATICS',
    level: 'ADVANCED',
    language: 'English',
    pages: 670,
    isbn: '9780914098911',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780914098911-M.jpg',
    description: 'معيار الذهب لتعلم البراهين الدقيقة في النهايات والاتصال والتفاضل والتكامل والمتسلسلات.',
    topicsJson: JSON.stringify(['النهايات', 'الاستمرارية', 'المشتقات', 'تكامل ريمان', 'المتسلسلات']),
    prerequisites: 'الجبر وحساب المثلثات',
    whyRecommended: 'يحوّل الطالب من حل التمارين الآلي إلى إتقان البرهان الرياضي.',
    legalUrl: 'https://openlibrary.org/isbn/9780914098911',
    copyrightStatus: 'محمي بحقوق النشر — Publish or Perish',
    sourceName: 'Open Library',
  },
  {
    slug: 'sakurai-modern-quantum-mechanics-1985',
    title: 'Modern Quantum Mechanics',
    titleAr: 'ميكانيكا الكم الحديثة',
    author: 'J. J. Sakurai & Jim Napolitano',
    year: 1985,
    era: 'MODERN_1951_2000',
    field: 'QUANTUM',
    level: 'EXPERT',
    language: 'English',
    pages: 566,
    isbn: '9781108473224',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781108473224-M.jpg',
    description: 'الكتاب المعتمد للدراسات العليا في ميكانيكا الكم: اللف المغزلي، التماثلات، نظرية الاضطراب والتشتت.',
    topicsJson: JSON.stringify(['تجربة شتيرن–غيرلاخ', 'الزخم الزاوي', 'نظرية الاضطراب', 'التشابك الكمي']),
    prerequisites: 'ميكانيكا الكم الجامعية والجبر الخطي',
    whyRecommended: 'يقدّم ميكانيكا الكم الحديثة بوضوح رياضي استثنائي من البداية.',
    legalUrl: 'https://openlibrary.org/isbn/9781108473224',
    copyrightStatus: 'محمي بحقوق النشر — Cambridge University Press',
    sourceName: 'Open Library',
  },
  // CONTEMPORARY SCIENCE: 2001–2026
  {
    slug: 'carroll-spacetime-and-geometry-2004',
    title: 'Spacetime and Geometry: An Introduction to General Relativity',
    titleAr: 'الزمكان والهندسة: مقدمة في النسبية العامة',
    author: 'Sean M. Carroll',
    year: 2004,
    era: 'CONTEMPORARY_2001_2026',
    field: 'RELATIVITY',
    level: 'EXPERT',
    language: 'English',
    pages: 528,
    isbn: '9781108488396',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781108488396-M.jpg',
    description: 'أفضل مرجع معاصر في الهندسة الريمانية وموترات أينشتاين والثقوب السوداء ومعادلات فريدمان للكونيات.',
    topicsJson: JSON.stringify(['المتنوعات والموترات', 'معادلة أينشتاين للمجال', 'الثقوب السوداء', 'علم الكونيات والطاقة المظلمة']),
    prerequisites: 'النسبية الخاصة والتفاضل المتقدم',
    whyRecommended: 'يربط مباشرة بالفيزياء النظرية المعاصرة وأبحاث الطاقة المظلمة والموجات الثقالية.',
    legalUrl: 'https://openlibrary.org/isbn/9781108488396',
    copyrightStatus: 'محمي بحقوق النشر — Cambridge University Press',
    sourceName: 'Open Library',
  },
  {
    slug: 'penrose-road-to-reality-2004',
    title: 'The Road to Reality',
    titleAr: 'الطريق إلى الواقع: دليل شامل لقوانين الكون',
    author: 'Roger Penrose',
    year: 2004,
    era: 'CONTEMPORARY_2001_2026',
    field: 'PHYSICS',
    level: 'EXPERT',
    language: 'English',
    pages: 1136,
    isbn: '9780679776314',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780679776314-M.jpg',
    description: 'موسوعة روجر بنروز (الحائز على نوبل) التي تغطي البنية الرياضية والفيزيائية الكاملة للكون.',
    topicsJson: JSON.stringify(['التحليل العقدي', 'النسبية العامة', 'نظرية الحقل الكمي', 'الجاذبية الكمومية']),
    prerequisites: 'شغف عميق بالرياضيات والفيزياء النظرية',
    whyRecommended: 'يقدم رؤية شاملة للصلة العميقة بين الرياضيات البحتة وقوانين الطبيعة.',
    legalUrl: 'https://openlibrary.org/isbn/9780679776314',
    copyrightStatus: 'محمي بحقوق النشر — Vintage Books',
    sourceName: 'Open Library',
  },
  {
    slug: 'taylor-classical-mechanics-2005',
    title: 'Classical Mechanics',
    titleAr: 'الميكانيكا الكلاسيكية الحديثة',
    author: 'John R. Taylor',
    year: 2005,
    era: 'CONTEMPORARY_2001_2026',
    field: 'MECHANICS',
    level: 'INTERMEDIATE',
    language: 'English',
    pages: 786,
    isbn: '9781891389221',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781891389221-M.jpg',
    description: 'مدخل جامعي رائع يجمع نيوتن ولاغرانج وهاملتون والفوضى الحتمية بوضوح وتمارين متدرجة.',
    topicsJson: JSON.stringify(['الديناميكا النيوتونية', 'ميكانيكا لاغرانج', 'الاهتزازات المقترنة', 'الأجسام الصلبة']),
    prerequisites: 'الفيزياء العامة والتفاضل والتكامل',
    whyRecommended: 'أفضل جسر تدريجي قبل دراسة كتاب غولدشتاين المتقدم.',
    legalUrl: 'https://openlibrary.org/isbn/9781891389221',
    copyrightStatus: 'محمي بحقوق النشر — University Science Books',
    sourceName: 'Open Library',
  },
  {
    slug: 'griffiths-quantum-mechanics-2018',
    title: 'Introduction to Quantum Mechanics (3rd Edition)',
    titleAr: 'مقدمة في ميكانيكا الكم (الطبعة الثالثة)',
    author: 'David J. Griffiths & Darrell F. Schroeter',
    year: 2018,
    era: 'CONTEMPORARY_2001_2026',
    field: 'QUANTUM',
    level: 'ADVANCED',
    language: 'English',
    pages: 508,
    isbn: '9781107189638',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781107189638-M.jpg',
    description: 'الكتاب الجامعي الأشهر عالمياً في تدريس معادلة شرودنغر وذرة الهيدروجين والجسيمات المتماثلة.',
    topicsJson: JSON.stringify(['الدالة الموجية', 'المهتز التوافقي الكمي', 'ذرة الهيدروجين', 'اللف المغزلي']),
    prerequisites: 'التفاضل والتكامل والجبر الخطي',
    whyRecommended: 'يعلّم مهارة حل المسائل الكمومية بوضوح خطوة بخطوة.',
    legalUrl: 'https://openlibrary.org/isbn/9781107189638',
    copyrightStatus: 'محمي بحقوق النشر — Cambridge University Press',
    sourceName: 'Open Library',
  },
  {
    slug: 'susskind-theoretical-minimum-2013',
    title: 'The Theoretical Minimum: What You Need to Know to Start Doing Physics',
    titleAr: 'الحد الأدنى النظري لممارسة الفيزياء',
    author: 'Leonard Susskind & George Hrabovsky',
    year: 2013,
    era: 'CONTEMPORARY_2001_2026',
    field: 'PHYSICS',
    level: 'INTERMEDIATE',
    language: 'English',
    pages: 256,
    isbn: '9780465075683',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780465075683-M.jpg',
    description: 'سلسلة جامعة ستانفورد المختصرة لإتقان الميكانيكا التحليلية والتماثلات ومبرهنة نويثر.',
    topicsJson: JSON.stringify(['فضاء الطور', 'مبدأ الفعل الأقل', 'التماثلات ومبرهنة نويثر', 'معادلات هاملتون']),
    prerequisites: 'أساسيات التفاضل والتكامل',
    whyRecommended: 'مثالي لمتعلمي المنصة الراغبين في الانتقال السريع إلى الفيزياء النظرية الحقيقية.',
    legalUrl: 'https://openlibrary.org/isbn/9780465075683',
    copyrightStatus: 'محمي بحقوق النشر — Basic Books',
    sourceName: 'Open Library',
  },
  {
    slug: 'hibbeler-engineering-mechanics-dynamics-2016',
    title: 'Engineering Mechanics: Dynamics (14th Edition)',
    titleAr: 'الميكانيكا الهندسية: الديناميكا',
    author: 'R. C. Hibbeler',
    year: 2016,
    era: 'CONTEMPORARY_2001_2026',
    field: 'MECHANICS',
    level: 'INTERMEDIATE',
    language: 'English',
    pages: 768,
    isbn: '9780133915389',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780133915389-M.jpg',
    description: 'المرجع الهندسي العالمي في الكينماتيكا والكينتيكا والأجسام الصلبة والتروس والاهتزازات.',
    topicsJson: JSON.stringify(['الكينماتيكا', 'الشغل والطاقة', 'الدفع والزخم', 'ديناميكا الأجسام الصلبة']),
    prerequisites: 'الاستاتيكا والتفاضل والتكامل',
    whyRecommended: 'يزخر بالرسوم الميكانيكية الدقيقة والتطبيقات الهندسية الواقعية.',
    legalUrl: 'https://openlibrary.org/isbn/9780133915389',
    copyrightStatus: 'محمي بحقوق النشر — Pearson',
    sourceName: 'Open Library',
  },
  {
    slug: 'mack-end-of-everything-2020',
    title: 'The End of Everything (Astrophysically Speaking)',
    titleAr: 'نهاية كل شيء (من منظور الفيزياء الفلكية)',
    author: 'Katie Mack',
    year: 2020,
    era: 'CONTEMPORARY_2001_2026',
    field: 'COSMOLOGY',
    level: 'BEGINNER',
    language: 'English / العربية',
    pages: 240,
    isbn: '9781982103545',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781982103545-M.jpg',
    description: 'استكشاف حديث ودقيق لسيناريوهات مصير الكون: الطاقة المظلمة، الموت الحراري، التمزق العظيم، واضمحلال الفراغ.',
    topicsJson: JSON.stringify(['الطاقة المظلمة', 'الموت الحراري', 'التمزق العظيم', 'اضمحلال الفراغ الكمي']),
    prerequisites: 'اهتمام بعلم الكونيات',
    whyRecommended: 'يجمع أحدث أبحاث الكونيات في العقد الحالي بأسلوب ممتع ودقيق.',
    legalUrl: 'https://openlibrary.org/isbn/9781982103545',
    copyrightStatus: 'محمي بحقوق النشر — Scribner',
    sourceName: 'Open Library',
  },
  {
    slug: 'rovelli-seven-brief-lessons-2014',
    title: 'Seven Brief Lessons on Physics',
    titleAr: 'سبعة دروس مختصرة في الفيزياء',
    author: 'Carlo Rovelli',
    year: 2014,
    era: 'CONTEMPORARY_2001_2026',
    field: 'PHYSICS',
    level: 'BEGINNER',
    language: 'English / العربية',
    pages: 96,
    isbn: '9780399184413',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780399184413-M.jpg',
    description: 'سبع مقالات مركّزة تشرح النسبية العامة وميكانيكا الكم وبنية الكون والجاذبية الكمومية الحلقية.',
    topicsJson: JSON.stringify(['النسبية العامة', 'الكم', 'الكونيات', 'الحرارة والزمن']),
    prerequisites: 'مناسب للمبتدئين',
    whyRecommended: 'بداية سريعة وملهمة جداً لفهم الصورة الكبرى للفيزياء الحديثة.',
    legalUrl: 'https://openlibrary.org/isbn/9780399184413',
    copyrightStatus: 'محمي بحقوق النشر — Riverhead Books',
    sourceName: 'Open Library',
  },
  {
    slug: 'openstax-university-physics-2024',
    title: 'University Physics (Volumes 1–3)',
    titleAr: 'الفيزياء الجامعية المفتوحة — OpenStax (المجلدات 1–3)',
    author: 'Samuel J. Ling, Jeff Sanny, William Moebs',
    year: 2024,
    era: 'CONTEMPORARY_2001_2026',
    field: 'LABS',
    level: 'BEGINNER',
    language: 'English (رخصة مفتوحة CC BY)',
    pages: 1950,
    isbn: '9781938168277',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781938168277-M.jpg',
    description: 'منهج فيزياء جامعي مفتوح المصدر ومجاني بالكامل بترخيص CC BY 4.0 من جامعة رايس، يشمل الميكانيكا والكهرباء والفيزياء الحديثة.',
    topicsJson: JSON.stringify(['الميكانيكا', 'الديناميكا الحرارية', 'الكهرومغناطيسية', 'البصريات', 'الفيزياء الحديثة']),
    prerequisites: 'التفاضل والتكامل الأساسي',
    whyRecommended: 'مجاني وقانوني 100% للتنزيل والقراءة مع مئات الأمثلة المحلولة.',
    legalUrl: 'https://openstax.org/details/books/university-physics-volume-1',
    copyrightStatus: 'رخصة مفتوحة قانونية مجانية (CC BY 4.0 — OpenStax)',
    sourceName: 'OpenStax (Rice University)',
  },
  {
    slug: 'atkins-physical-chemistry-2023',
    title: "Atkins' Physical Chemistry (12th Edition)",
    titleAr: 'الكيمياء الفيزيائية — أتكينز',
    author: 'Peter Atkins, Julio de Paula, James Keeler',
    year: 2023,
    era: 'CONTEMPORARY_2001_2026',
    field: 'CHEMISTRY',
    level: 'ADVANCED',
    language: 'English',
    pages: 960,
    isbn: '9780198847816',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780198847816-M.jpg',
    description: 'المرجع الأشهر الذي يجمع الديناميكا الحرارية وميكانيكا الكم لفهم الروابط الكيميائية وأطياف الذرات والجزيئات.',
    topicsJson: JSON.stringify(['الديناميكا الحرارية الكيميائية', 'الميكانيكا الكمومية للذرات', 'المطيافية', 'الحركية الكيميائية']),
    prerequisites: 'الكيمياء العامة والتفاضل والتكامل',
    whyRecommended: 'يربط بين الفيزياء الكمومية وبنية الذرات الكيميائية ثلاثية الأبعاد.',
    legalUrl: 'https://openlibrary.org/isbn/9780198847816',
    copyrightStatus: 'محمي بحقوق النشر — Oxford University Press',
    sourceName: 'Open Library',
  },
];

const TELESCOPES_SEED = [
  {
    slug: 'james-webb-space-telescope',
    name: 'James Webb Space Telescope (JWST)',
    nameAr: 'تلسكوب جيمس ويب الفضائي (JWST)',
    type: 'SPACE',
    agency: 'NASA / ESA / CSA',
    launchYear: 2021,
    observationType: 'رصد فضائي بالأشعة تحت الحمراء (نقطة لاغرانج L2)',
    wavelengths: '0.6 – 28.5 ميكرومتر (الأشعة تحت الحمراء القريبة والمتوسطة)',
    imageUrl: '/images/planets-precision.jpg',
    technicalSpec: 'مرآة رئيسية مطلية بالذهب بقطر 6.5 متر تتكون من 18 شريحة سداسية من البريليوم، مع درع شمسي من 5 طبقات.',
    howItWorks: 'يلتقط الضوء المنزاح نحو الأحمر من أقدم المجرات والنجوم الأولى بعد الانفجار العظيم، ويحلّل أطياف الأغلفة الجوية للكواكب الخارجية بدقة غير مسبوقة.',
    discoveriesJson: JSON.stringify([
      'رصد أقدم المجرات المكتشفة مثل JADES-GS-z14-0 بعد أقل من 300 مليون سنة من الانفجار العظيم',
      'كشف بخار الماء وثاني أكسيد الكربون والميثان في أغلفة كواكب خارجية مثل WASP-39b وK2-18b',
      'تصوير تفاصيل دقيقة لسديم القاعدة وأعمدة الخلق عبر اختراق سحب الغبار الكوني',
    ]),
    galleryJson: JSON.stringify([
      { title: 'الحقل العميق الأول لـ JWST (SMACS 0723 — عدسة جاذبية)', source: 'NASA / ESA / CSA / STScI', url: 'https://science.nasa.gov/mission/webb/' },
      { title: 'المنحدرات الكونية في سديم القاعدة', source: 'NASA / ESA / CSA / STScI', url: 'https://esawebb.org/images/' },
    ]),
    sourceUrl: 'https://science.nasa.gov/mission/webb/',
    sourceName: 'NASA / ESA / CSA Official',
    lastUpdated: '2026-12',
  },
  {
    slug: 'hubble-space-telescope',
    name: 'Hubble Space Telescope (HST)',
    nameAr: 'تلسكوب هابل الفضائي (HST)',
    type: 'SPACE',
    agency: 'NASA / ESA',
    launchYear: 1990,
    observationType: 'رصد فضائي في مدار أرضي منخفض (~535 km)',
    wavelengths: '115 نانومتر – 2.5 ميكرومتر (فوق بنفسجي، مرئي، وتحت أحمر قريب)',
    imageUrl: '/images/axis-space.jpg',
    technicalSpec: 'مرآة رئيسية بقطر 2.4 متر بدقة زاوية تصل إلى 0.05 ثانية قوسية خارج تشويش الغلاف الجوي.',
    howItWorks: 'يدور فوق الغلاف الجوي الأرضي فيلتقط صوراً فائقة الوضوح في الطيف المرئي وفوق البنفسجي دون اضطراب جوي.',
    discoveriesJson: JSON.stringify([
      'تحديد عمر الكون بدقة (~13.8 مليار سنة) وقياس معدل توسّع هابل',
      'الإسهام الحاسم في اكتشاف تسارع توسّع الكون والطاقة المظلمة عبر المستعرات العظمى',
      'تصوير حقل هابل فائق العمق (HUDF) الذي كشف آلاف المجرات في بقعة ضئيلة من السماء',
    ]),
    galleryJson: JSON.stringify([
      { title: 'حقل هابل فائق العمق (HUDF)', source: 'NASA / ESA', url: 'https://science.nasa.gov/mission/hubble/' },
      { title: 'سديم النسر — أعمدة الخلق (الطيف المرئي)', source: 'NASA / ESA / STScI', url: 'https://esahubble.org/images/' },
    ]),
    sourceUrl: 'https://science.nasa.gov/mission/hubble/',
    sourceName: 'NASA / ESA Official',
    lastUpdated: '2026-12',
  },
  {
    slug: 'chandra-xray-observatory',
    name: 'Chandra X-ray Observatory',
    nameAr: 'مرصد شاندرا للأشعة السينية (Chandra)',
    type: 'SPACE',
    agency: 'NASA / SAO',
    launchYear: 1999,
    observationType: 'رصد فضائي عالي الطاقة للأشعة السينية',
    wavelengths: '0.1 – 10 نانومتر (0.1 – 10 keV الأشعة السينية)',
    imageUrl: '/images/quantum.jpg',
    technicalSpec: 'أربعة أزواج من المرايا الأسطوانية المتداخلة فائقة النعومة بزاوية سقوط مماسية لتركيز فوتونات الأشعة السينية.',
    howItWorks: 'يرصد الغازات فائقة السخونة (ملايين الدرجات) حول الثقوب السوداء وبقايا المستعرات العظمى وعناقيد المجرات.',
    discoveriesJson: JSON.stringify([
      'تقديم دليل رصدي مباشر على المادة المظلمة في عنقود الرصاصة (Bullet Cluster) بالتعاون مع الرصد البصري',
      'رصد النفاثات والقرص التراكمي للثقوب السوداء فائقة الكتلة وبقايا كاسيوبيا A',
      'قياس توزيع الغاز الساخن في عناقيد المجرات لحساب كتلة المادة المظلمة',
    ]),
    galleryJson: JSON.stringify([
      { title: 'عنقود الرصاصة (Bullet Cluster — دليل المادة المظلمة)', source: 'NASA / CXC / CfA', url: 'https://chandra.harvard.edu/photo/' },
    ]),
    sourceUrl: 'https://chandra.harvard.edu/',
    sourceName: 'NASA / Chandra X-ray Center',
    lastUpdated: '2026-12',
  },
  {
    slug: 'eso-very-large-telescope',
    name: 'Very Large Telescope (VLT)',
    nameAr: 'التلسكوب الكبير جداً (ESO VLT — تشيلي)',
    type: 'GROUND',
    agency: 'ESO (المرصد الأوروبي الجنوبي)',
    launchYear: 1998,
    observationType: 'مرصد أرضي بصري وتحت أحمر (جبل بارانال — صحراء أتاكاما)',
    wavelengths: '300 نانومتر – 20 ميكرومتر (فوق بنفسجي قريب حتى تحت أحمر متوسط)',
    imageUrl: '/images/mechanics-cosmos.jpg',
    technicalSpec: 'أربعة تلسكوبات رئيسية بقطر 8.2 متر لكل منها + 4 تلسكوبات مساعدة قابلة للتشغيل كمقياس تداخل بصري (VLTI).',
    howItWorks: 'يستخدم البصريات التكيفية بالليزر لإلغاء تشويش الغلاف الجوي ودمج الضوء من عدة تلسكوبات لتحقيق دقة فائقة.',
    discoveriesJson: JSON.stringify([
      'تتبع مدارات النجوم حول الثقب الأسود Sagittarius A* في مركز مجرة درب التبانة (جائزة نوبل 2020)',
      'التقاط أول صورة مباشرة لكوكب خارجي (2M1207b)',
      'قياس الانزياح الأحمر الجاذبي الناتج عن النسبية العامة للنجم S2 قرب مركز المجرة',
    ]),
    galleryJson: JSON.stringify([
      { title: 'مرصد بارانال وأشعة الليزر للبصريات التكيفية', source: 'ESO', url: 'https://www.eso.org/public/teles-instr/paranal-observatory/vlt/' },
    ]),
    sourceUrl: 'https://www.eso.org/public/teles-instr/paranal-observatory/vlt/',
    sourceName: 'ESO Official',
    lastUpdated: '2026-12',
  },
  {
    slug: 'event-horizon-telescope',
    name: 'Event Horizon Telescope (EHT)',
    nameAr: 'تلسكوب أفق الحدث (EHT)',
    type: 'GROUND',
    agency: 'تعاون دولي (أكثر من 8 مراصد راديوية عالمية)',
    launchYear: 2017,
    observationType: 'مصفوفة تداخل راديوي بحجم كوكب الأرض (VLBI)',
    wavelengths: '1.3 مليمتر (230 GHz موجات راديوية مليمترية)',
    imageUrl: '/images/planets-precision.jpg',
    technicalSpec: 'شبكة عالمية متزامنة بساعات ذرية تشكّل تلسكوباً افتراضياً بقطر يعادل قطر الأرض (~12,000 km).',
    howItWorks: 'يجمع إشارات راديوية من مراصد موزعة عبر القارات ويُعيد بناء صور ظل أفق الحدث باستخدام تحويلات فورييه الحاسوبية.',
    discoveriesJson: JSON.stringify([
      'التقاط أول صورة تاريخية لظل الثقب الأسود فائق الكتلة في مركز مجرة M87 (أبريل 2019)',
      'تصوير الثقب الأسود Sagittarius A* في مركز مجرتنا درب التبانة (مايو 2022)',
      'رسم خريطة استقطاب المجالات المغناطيسية القريبة من حافة أفق الحدث',
    ]),
    galleryJson: JSON.stringify([
      { title: 'صورة ظل الثقب الأسود M87* وSagittarius A*', source: 'Event Horizon Telescope Collaboration', url: 'https://eventhorizontelescope.org/' },
    ]),
    sourceUrl: 'https://eventhorizontelescope.org/',
    sourceName: 'EHT Collaboration Official',
    lastUpdated: '2026-12',
  },
  {
    slug: 'alma-observatory',
    name: 'ALMA — Atacama Large Millimeter Array',
    nameAr: 'مصفوفة أتاكاما المليمترية الكبرى (ALMA)',
    type: 'GROUND',
    agency: 'ESO / NRAO / NAOJ',
    launchYear: 2013,
    observationType: 'مرصد راديوي أرضي على ارتفاع 5,000 متر في تشيلي',
    wavelengths: '0.32 – 3.6 مليمتر (موجات مليمترية وتحت مليمترية)',
    imageUrl: '/images/electromagnetism.jpg',
    technicalSpec: '66 هوائياً عالي الدقة (54 بقطر 12 متراً و12 بقطر 7 أمتار) تعمل معاً كمقياس تداخل واحد.',
    howItWorks: 'يرصد الانبعاثات الباردة للغبار والغاز الجزيئي في مناطق تشكّل النجوم والأقراص الكوكبية الوليدة.',
    discoveriesJson: JSON.stringify([
      'التقاط الصورة الأيقونية لقرص تشكّل الكواكب حول النجم HL Tauri',
      'اكتشاف جزيئات عضوية معقدة في سحب تشكّل النجوم والأقراص الكوكبية',
      'تشكيل الركيزة الأكثر حساسية ضمن شبكة تلسكوب أفق الحدث EHT',
    ]),
    galleryJson: JSON.stringify([
      { title: 'قرص تشكّل الكواكب حول النجم HL Tauri', source: 'ALMA (ESO/NAOJ/NRAO)', url: 'https://www.almaobservatory.org/en/images/' },
    ]),
    sourceUrl: 'https://www.almaobservatory.org/',
    sourceName: 'ALMA / ESO / NRAO',
    lastUpdated: '2026-12',
  },
];

const SCIENTISTS_SEED = [
  {
    slug: 'isaac-newton',
    name: 'Isaac Newton',
    nameAr: 'إسحاق نيوتن',
    bornYear: 1643,
    diedYear: 1727,
    field: 'الفيزياء والميكانيكا والرياضيات',
    biography: 'فيزيائي ورياضي إنجليزي أسّس الميكانيكا الكلاسيكية وقانون الجذب العام وشارك في ابتكار علم التفاضل والتكامل.',
    theoriesJson: JSON.stringify(['قوانين الحركة الثلاثة', 'قانون الجذب العام', 'التفاضل والتكامل', 'تحليل الطيف الضوئي']),
    discoveriesJson: JSON.stringify(['إثبات أن قوة واحدة تحكم سقوط الأجسام وحركة الكواكب', 'اختراع التلسكوب العاكس النيوتوني']),
    worksJson: JSON.stringify(['Philosophiæ Naturalis Principia Mathematica (1687)', 'Opticks (1704)']),
    modernImpact: 'ما تزال قوانينه أساس الهندسة الميكانيكية والطيران والملاحة الفضائية في السرعات غير النسبية.',
    sourceUrl: 'https://royalsociety.org/',
  },
  {
    slug: 'albert-einstein',
    name: 'Albert Einstein',
    nameAr: 'ألبرت أينشتاين',
    bornYear: 1879,
    diedYear: 1955,
    field: 'الفيزياء النظرية والنسبية والكم',
    biography: 'أعظم منظّري القرن العشرين، صاغ النسبية الخاصة والعامة وفسّر التأثير الكهروضوئي الذي نال عليه جائزة نوبل 1921.',
    theoriesJson: JSON.stringify(['النسبية الخاصة (1905)', 'النسبية العامة (1915)', 'تكميم الضوء والتأثير الكهروضوئي', 'الحركة البراونية']),
    discoveriesJson: JSON.stringify(['تكافؤ الكتلة والطاقة E = mc²', 'الجاذبية كانحناء في نسيج الزمكان', 'الانبعاث المحفّز (أساس الليزر)']),
    worksJson: JSON.stringify(['أوراق عام المعجزات 1905', 'Relativity: The Special and the General Theory (1916)']),
    modernImpact: 'تعتمد عليه أنظمة GPS، فيزياء الثقوب السوداء، علم الكونيات، وأجهزة الليزر.',
    sourceUrl: 'https://www.nobelprize.org/prizes/physics/1921/einstein/biographical/',
  },
  {
    slug: 'marie-curie',
    name: 'Marie Curie',
    nameAr: 'ماري كوري',
    bornYear: 1867,
    diedYear: 1934,
    field: 'الفيزياء النووية والكيمياء',
    biography: 'رائدة أبحاث النشاط الإشعاعي وأول شخص في التاريخ يفوز بجائزتي نوبل في مجالين علميين مختلفين (الفيزياء 1903 والكيمياء 1911).',
    theoriesJson: JSON.stringify(['النشاط الإشعاعي كخاصية ذرية داخلية']),
    discoveriesJson: JSON.stringify(['اكتشاف عنصري البولونيوم والراديوم', 'تطوير وحدات الأشعة السينية الميدانية']),
    worksJson: JSON.stringify(['أطروحة أبحاث المواد المشعة (1903)', 'Traité de Radioactivité (1910)']),
    modernImpact: 'أرست أسس الفيزياء النووية والطب الإشعاعي وعلاج الأورام.',
    sourceUrl: 'https://www.nobelprize.org/prizes/physics/1903/marie-curie/biographical/',
  },
  {
    slug: 'galileo-galilei',
    name: 'Galileo Galilei',
    nameAr: 'غاليليو غاليلي',
    bornYear: 1564,
    diedYear: 1642,
    field: 'الفلك والميكانيكا التجريبية',
    biography: 'أبو الفيزياء التجريبية الحديثة والفلك الرصدي؛ أثبت قانون السقوط الحر ورصد أقمار المشتري الأربعة.',
    theoriesJson: JSON.stringify(['مبدأ النسبية الغاليلية', 'قانون السقوط الحر وتساوي التسارع', 'تزامن البندول']),
    discoveriesJson: JSON.stringify(['أقمار المشتري الأربعة (1610)', 'أطوار كوكب الزهرة', 'فوهات القمر وجباله']),
    worksJson: JSON.stringify(['Sidereus Nuncius (1610)', 'Two New Sciences (1638)']),
    modernImpact: 'رسّخ المنهج العلمي القائم على التجربة والقياس الرياضي.',
    sourceUrl: 'https://www.esa.int/',
  },
  {
    slug: 'nikola-tesla',
    name: 'Nikola Tesla',
    nameAr: 'نيكولا تسلا',
    bornYear: 1856,
    diedYear: 1943,
    field: 'الكهرومغناطيسية والهندسة الكهربائية',
    biography: 'مخترع وفيزيائي ومهندس كهربائي صمّم نظام التيار المتردد متعدد الأطوار والمحرك الحثي وملف تسلا.',
    theoriesJson: JSON.stringify(['المجال المغناطيسي الدوّار', 'الرنين الكهرومغناطيسي عالي التردد']),
    discoveriesJson: JSON.stringify(['المحرك الحثي بالتيار المتردد (AC)', 'نظام نقل الطاقة الكهربائية بعيد المدى', 'ملف تسلا']),
    worksJson: JSON.stringify(['براءات اختراع نظام التيار المتردد متعدد الأطوار (1888)']),
    modernImpact: 'شبكة الكهرباء العالمية الحديثة كلها تعمل على نظام التيار المتردد الذي أسّسه، وتُقاس شدة المجال المغناطيسي بوحدة التسلا (T).',
    sourceUrl: 'https://www.ieee.org/',
  },
  {
    slug: 'james-clerk-maxwell',
    name: 'James Clerk Maxwell',
    nameAr: 'جيمس كليرك ماكسويل',
    bornYear: 1831,
    diedYear: 1879,
    field: 'الكهرومغناطيسية والفيزياء الإحصائية',
    biography: 'فيزيائي رياضي اسكتلندي وحّد الكهرباء والمغناطيسية والضوء في أربع معادلات خالدة وأسّس النظرية الحركية للغازات.',
    theoriesJson: JSON.stringify(['معادلات ماكسويل الأربع', 'الطبيعة الكهرومغناطيسية للضوء', 'توزيع ماكسويل–بولتزمان']),
    discoveriesJson: JSON.stringify(['إثبات أن c = 1/√(μ₀ε₀)', 'أول صورة فوتوغرافية ملونة (1861)']),
    worksJson: JSON.stringify(['A Treatise on Electricity and Magnetism (1873)']),
    modernImpact: 'كل الاتصالات اللاسلكية والرادار والإنترنت والبصريات الحديثة تقوم على معادلاته.',
    sourceUrl: 'https://royalsociety.org/',
  },
  {
    slug: 'richard-feynman',
    name: 'Richard Feynman',
    nameAr: 'ريتشارد فاينمان',
    bornYear: 1918,
    diedYear: 1988,
    field: 'ميكانيكا الكم والإلكتروديناميكا الكمية',
    biography: 'فيزيائي نظري أمريكي حائز على نوبل 1965 لإسهاماته في الإلكتروديناميكا الكمية (QED)، واشتهر بمخططات فاينمان ومحاضراته التعليمية.',
    theoriesJson: JSON.stringify(['الإلكتروديناميكا الكمية QED', 'صياغة تكامل المسار Path Integral', 'مخططات فاينمان']),
    discoveriesJson: JSON.stringify(['تفسير السيولة الفائقة للهيليوم السائل', 'نموذج البارتونات داخل البروتون', 'إرساء فكرة الحوسبة الكمومية وتقنية النانو']),
    worksJson: JSON.stringify(['The Feynman Lectures on Physics (1964)', 'QED: The Strange Theory of Light and Matter (1985)']),
    modernImpact: 'أدواته الرياضية هي العمود الفقري لفيزياء الجسيمات والحوسبة الكمومية الحديثة.',
    sourceUrl: 'https://www.nobelprize.org/prizes/physics/1965/feynman/biographical/',
  },
  {
    slug: 'niels-bohr',
    name: 'Niels Bohr',
    nameAr: 'نيلز بور',
    bornYear: 1885,
    diedYear: 1962,
    field: 'الفيزياء الذرية وميكانيكا الكم',
    biography: 'فيزيائي دنماركي حائز على نوبل 1922 لوضعه النموذج الكمي للذرة ومبدأ التكامل وتأسيس مدرسة كوبنهاغن.',
    theoriesJson: JSON.stringify(['نموذج بور الكمي لذرة الهيدروجين (1913)', 'مبدأ التكامل', 'مبدأ التطابق']),
    discoveriesJson: JSON.stringify(['تفسير أطياف انبعاث الهيدروجين بالقفزات الكمومية', 'نموذج القطرة السائلة للانشطار النووي']),
    worksJson: JSON.stringify(['On the Constitution of Atoms and Molecules (1913)']),
    modernImpact: 'أسّس الفهم الحديث للبنية الذرية والمطيافية والكيمياء الكمومية.',
    sourceUrl: 'https://www.nobelprize.org/prizes/physics/1922/bohr/biographical/',
  },
  {
    slug: 'emmy-noether',
    name: 'Emmy Noether',
    nameAr: 'إيمي نويثر',
    bornYear: 1882,
    diedYear: 1935,
    field: 'الفيزياء الرياضية والجبر المجرد',
    biography: 'عالمة رياضيات ألمانية أثبتت مبرهنة نويثر (1918) التي تربط كل تماثل مستمر في الطبيعة بقانون حفظ فيزيائي.',
    theoriesJson: JSON.stringify(['مبرهنة نويثر للتماثلات وقوانين الحفظ', 'نظرية الحلقات والمثاليات في الجبر المجرد']),
    discoveriesJson: JSON.stringify(['تماثل الزمن ⇔ حفظ الطاقة', 'تماثل الفضاء ⇔ حفظ الزخم', 'تماثل الدوران ⇔ حفظ الزخم الزاوي']),
    worksJson: JSON.stringify(['Invariante Variationsprobleme (1918)']),
    modernImpact: 'تُعد مبرهنتها حجر الأساس في النموذج القياسي لفيزياء الجسيمات والنسبية العامة.',
    sourceUrl: 'https://mathshistory.st-andrews.ac.uk/Biographies/Noether_Emmy/',
  },
  {
    slug: 'stephen-hawking',
    name: 'Stephen Hawking',
    nameAr: 'ستيفن هوكينغ',
    bornYear: 1942,
    diedYear: 2018,
    field: 'علم الكونيات وفيزياء الثقوب السوداء',
    biography: 'فيزيائي نظري بريطاني جمع بين النسبية العامة وميكانيكا الكم ليكتشف أن الثقوب السوداء تُشع إشعاعاً حرارياً (إشعاع هوكينغ).',
    theoriesJson: JSON.stringify(['إشعاع هوكينغ وتبخر الثقوب السوداء (1974)', 'مبرهنات التفرد الزمكاني مع بنروز', 'إنتروبيا بيكنشتاين–هوكينغ']),
    discoveriesJson: JSON.stringify(['الربط العميق بين الجاذبية والكم والديناميكا الحرارية عند أفق الحدث']),
    worksJson: JSON.stringify(['The Large Scale Structure of Space-Time (1973)', 'A Brief History of Time (1988)']),
    modernImpact: 'فتح باب أبحاث الجاذبية الكمومية ومفارقة معلومات الثقب الأسود.',
    sourceUrl: 'https://www.cam.ac.uk/',
  },
  {
    slug: 'katherine-johnson',
    name: 'Katherine Johnson',
    nameAr: 'كاثرين جونسون',
    bornYear: 1918,
    diedYear: 2020,
    field: 'ميكانيكا المدارات والرياضيات التطبيقية',
    biography: 'عالمة رياضيات في وكالة ناسا أجرت الحسابات المدارية الدقيقة لرحلات ميركوري وأبولو 11 إلى القمر وبرنامج مكوك الفضاء.',
    theoriesJson: JSON.stringify(['تحليل مسارات الالتقاء المداري القمري', 'نوافذ الإطلاق المدارية الدقيقة']),
    discoveriesJson: JSON.stringify(['التحقق اليدوي الحاسم من حسابات الحاسوب لمدار جون غلين (1962)', 'مسار عودة أبولو 11 الآمن']),
    worksJson: JSON.stringify(['NASA Technical Note D-233 (1960)']),
    modernImpact: 'أرست معايير الدقة الرياضية في الملاحة الفضائية والهندسة المدارية.',
    sourceUrl: 'https://www.nasa.gov/content/katherine-johnson-biography',
  },
  {
    slug: 'vera-rubin',
    name: 'Vera Rubin',
    nameAr: 'فيرا روبن',
    bornYear: 1928,
    diedYear: 2016,
    field: 'علم الفلك والكونيات والمادة المظلمة',
    biography: 'عالمة فلك أمريكية قدّمت أقوى دليل رصدي مباشر على وجود المادة المظلمة من خلال قياس منحنيات دوران المجرات الحلزونية.',
    theoriesJson: JSON.stringify(['منحنيات دوران المجرات المسطحة وهالات المادة المظلمة']),
    discoveriesJson: JSON.stringify(['إثبات أن النجوم في أطراف المجرات تدور بنفس سرعة النجوم الداخلية تقريباً']),
    worksJson: JSON.stringify(['Rotation of the Andromeda Nebula (1970)']),
    modernImpact: 'غيّرت فهمنا لكتلة الكون وأُطلق اسمها على مرصد Vera C. Rubin الفلكي العملاق.',
    sourceUrl: 'https://rubinobservatory.org/',
  },
];

const SOURCES_SEED = [
  { name: 'Open Library', url: 'https://openlibrary.org', category: 'BOOKS', licenseNote: 'بيانات ببليوغرافية وأغلفة أصلية عبر ISBN' },
  { name: 'Project Gutenberg', url: 'https://www.gutenberg.org', category: 'BOOKS', licenseNote: 'كتب علمية كلاسيكية في الملك العام (Public Domain)' },
  { name: 'Caltech Feynman Lectures', url: 'https://www.feynmanlectures.caltech.edu', category: 'BOOKS', licenseNote: 'قراءة إلكترونية مجانية قانونية من معهد كالتك' },
  { name: 'OpenStax (Rice University)', url: 'https://openstax.org', category: 'BOOKS', licenseNote: 'كتب جامعية مفتوحة المصدر بترخيص CC BY 4.0' },
  { name: 'NASA Science', url: 'https://science.nasa.gov', category: 'OBSERVATORY', licenseNote: 'بيانات رسمية لمهام هابل وجيمس ويب وشاندرا' },
  { name: 'ESA — European Space Agency', url: 'https://www.esa.int', category: 'OBSERVATORY', licenseNote: 'بيانات وصور علمية رسمية لوكالة الفضاء الأوروبية' },
  { name: 'ESO — European Southern Observatory', url: 'https://www.eso.org', category: 'OBSERVATORY', licenseNote: 'معلومات التلسكوب VLT ومصفوفة ALMA (CC BY 4.0)' },
  { name: 'Nobel Prize Archive', url: 'https://www.nobelprize.org', category: 'SCIENTISTS', licenseNote: 'سير وتواريخ موثّقة للحائزين على جائزة نوبل' },
];

async function main() {
  console.log('1. Seeding ContentSources...');
  for (const s of SOURCES_SEED) {
    await prisma.contentSource.upsert({ where: { name: s.name }, update: s, create: s });
  }

  console.log('2. Seeding Global Scientific Library (Books 1900-2026)...');
  for (const b of BOOKS_SEED) {
    await prisma.book.upsert({ where: { slug: b.slug }, update: b, create: b });
  }

  console.log('3. Seeding Cosmic Observatory (Telescopes)...');
  for (const t of TELESCOPES_SEED) {
    await prisma.telescope.upsert({ where: { slug: t.slug }, update: t, create: t });
  }

  console.log('4. Seeding Scientists Archive...');
  for (const sc of SCIENTISTS_SEED) {
    await prisma.scientist.upsert({ where: { slug: sc.slug }, update: sc, create: sc });
  }

  console.log('5. Seeding 1,500 Unique Non-Duplicate Scientific BankQuestions...');
  const existingBankCount = await prisma.bankQuestion.count();
  if (existingBankCount < 1500) {
    const questions = build1500Questions();
    await prisma.bankQuestion.deleteMany();
    const chunkSize = 150;
    for (let i = 0; i < questions.length; i += chunkSize) {
      await prisma.bankQuestion.createMany({ data: questions.slice(i, i + chunkSize) });
    }
  }

  const summary = {
    books: await prisma.book.count(),
    telescopes: await prisma.telescope.count(),
    scientists: await prisma.scientist.count(),
    bankQuestions: await prisma.bankQuestion.count(),
    byField: await prisma.bankQuestion.groupBy({ by: ['field'], _count: { id: true } }),
  };
  console.log('SEED SUMMARY:', JSON.stringify(summary, null, 2));
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
