import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/security';

const prisma = new PrismaClient();

function createRealPdf(filePath: string, title: string, lines: string[]) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  // Clean ASCII-safe PDF text content with physics formulas and structure
  const safeLines = [title, '==================================================', ...lines].map((l) =>
    l.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
  );

  let y = 760;
  const textOps = safeLines
    .map((line, idx) => {
      const fontSize = idx === 0 ? 16 : 11;
      const op = `BT /F1 ${fontSize} Tf 50 ${y} Td (${line}) Tj ET`;
      y -= idx === 0 ? 28 : 20;
      return op;
    })
    .join('\n');

  const stream = textOps + '\n';
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}endstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  fs.writeFileSync(filePath, pdf, 'utf8');
  return fs.statSync(filePath).size;
}

function createVttCaption(filePath: string, cues: Array<{ start: string; end: string; text: string }>) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const body =
    'WEBVTT\n\n' +
    cues.map((c, i) => `${i + 1}\n${c.start} --> ${c.end}\n${c.text}\n`).join('\n');
  fs.writeFileSync(filePath, body, 'utf8');
}

function ensureSampleVideos() {
  const videoDir = path.resolve(process.cwd(), 'storage/videos');
  if (!fs.existsSync(videoDir)) fs.mkdirSync(videoDir, { recursive: true });

  const specs = [
    { name: 'quantum-intro-360p.mp4', size: '640x360', img: 'public/images/course-quantum.jpg', freq: 220 },
    { name: 'quantum-intro-720p.mp4', size: '1280x720', img: 'public/images/course-quantum.jpg', freq: 220 },
    { name: 'quantum-intro-1080p.mp4', size: '1280x720', img: 'public/images/course-quantum.jpg', freq: 240 },
    { name: 'em-waves-720p.mp4', size: '1280x720', img: 'public/images/course-electromagnetism.jpg', freq: 261 },
    { name: 'mechanics-spacetime-720p.mp4', size: '1280x720', img: 'public/images/course-mechanics.jpg', freq: 293 },
    { name: 'math-physics-720p.mp4', size: '1280x720', img: 'public/images/course-math-physics.jpg', freq: 329 },
  ];

  for (const s of specs) {
    const outPath = path.join(videoDir, s.name);
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 20000) continue;
    const imgPath = path.resolve(process.cwd(), s.img);
    try {
      // Generate a smooth 18-second real H.264 MP4 lecture preview with gentle zoom & ambient sine tone
      const [w, h] = s.size.split('x');
      execSync(
        `ffmpeg -y -loop 1 -i "${imgPath}" -f lavfi -i "sine=frequency=${s.freq}:duration=18" ` +
          `-vf "scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:color=#050914,format=yuv420p" ` +
          `-c:v libx264 -preset ultrafast -tune stillimage -t 18 -c:a aac -b:a 64k -af "volume=0.04" -movflags +faststart "${outPath}"`,
        { stdio: 'ignore' }
      );
    } catch (err) {
      console.warn(`Warning: ffmpeg failed for ${s.name}:`, err);
    }
  }
}

async function main() {
  console.log('Generating sample media files (MP4 videos, WebVTT captions, PDF resources)...');
  ensureSampleVideos();

  const captionPath = path.resolve(process.cwd(), 'storage/captions/quantum-ar.vtt');
  createVttCaption(captionPath, [
    { start: '00:00:00.500', end: '00:00:05.500', text: 'مرحباً بكم في أكاديمية الفيزياء — الدرس التأسيسي في معادلة شرودنغر' },
    { start: '00:00:05.800', end: '00:00:11.500', text: 'تمثل الدالة الموجية ψ(x,t) سعة الاحتمال للجسيم الكمومي في الفضاء والزمن' },
    { start: '00:00:11.800', end: '00:00:17.500', text: 'ومربع القيمة المطلقة |ψ|² يعطي كثافة احتمال وجود الجسيم عند الموضع x' },
  ]);

  const pdfSpecs = [
    {
      file: 'quantum-formulas.pdf',
      title: 'PHYSICS ACADEMY - Quantum Mechanics Formula Sheet',
      lines: [
        '1. Time-Dependent Schrodinger Equation: i*hbar * d(psi)/dt = H * psi',
        '2. Heisenberg Uncertainty Principle: Delta(x) * Delta(p) >= hbar / 2',
        '3. De Broglie Wavelength: lambda = h / p',
        '4. Planck Energy Quantization: E = h * nu = hbar * omega',
        '5. Infinite Potential Well Energies: E_n = (n^2 * pi^2 * hbar^2) / (2 * m * L^2)',
        '6. Commutation Relation: [x, p_x] = i * hbar',
      ],
    },
    {
      file: 'maxwell-summary.pdf',
      title: 'PHYSICS ACADEMY - Maxwell Equations & EM Waves Summary',
      lines: [
        '1. Gauss Law (Electric): div(E) = rho / epsilon_0',
        '2. Gauss Law (Magnetic): div(B) = 0',
        '3. Faraday Law of Induction: curl(E) = -dB/dt',
        '4. Ampere-Maxwell Law: curl(B) = mu_0*J + mu_0*epsilon_0*(dE/dt)',
        '5. Speed of Light in Vacuum: c = 1 / sqrt(mu_0 * epsilon_0) = 2.998e8 m/s',
        '6. Poynting Vector (Energy Flux): S = (1 / mu_0) * (E x B)',
      ],
    },
    {
      file: 'lagrangian-exercises.pdf',
      title: 'PHYSICS ACADEMY - Analytical Mechanics Problem Set',
      lines: [
        'Problem 1: Derive the Euler-Lagrange equation for a spherical pendulum.',
        'L = T - V = (1/2)*m*r^2*(theta_dot^2 + sin^2(theta)*phi_dot^2) + m*g*r*cos(theta)',
        'Problem 2: Show conservation of generalized momentum using Noether Theorem.',
        'Problem 3: Compute the Hamiltonian H = sum(p_i * q_i_dot) - L for a harmonic oscillator.',
        'Problem 4: Find the Lorentz factor gamma for v = 0.8c (Answer: gamma = 1.667).',
      ],
    },
    {
      file: 'constants-table.pdf',
      title: 'PHYSICS ACADEMY - Fundamental Physical Constants Table',
      lines: [
        'Speed of light in vacuum (c)          = 2.99792458 x 10^8 m/s',
        'Planck constant (h)                   = 6.62607015 x 10^-34 J*s',
        'Reduced Planck constant (hbar)        = 1.054571817 x 10^-34 J*s',
        'Gravitational constant (G)            = 6.67430 x 10^-11 m^3 kg^-1 s^-2',
        'Elementary charge (e)                 = 1.602176634 x 10^-19 C',
        'Electron mass (m_e)                   = 9.1093837015 x 10^-31 kg',
        'Boltzmann constant (k_B)              = 1.380649 x 10^-23 J/K',
      ],
    },
    {
      file: 'midterm-exam-model.pdf',
      title: 'PHYSICS ACADEMY - Comprehensive Physics Midterm Model',
      lines: [
        'Section A: Conceptual & Theoretical Derivations (40 pts)',
        'Q1: Prove that eigenvalues of a Hermitian operator are always real.',
        'Q2: Derive the wave equation for E(r,t) from Maxwell equations in vacuum.',
        'Section B: Quantitative Calculations (60 pts)',
        'Q3: Calculate the ground state energy of an electron in a 1 nm box.',
        'Q4: Determine the electric field inside and outside a uniformly charged sphere.',
      ],
    },
    {
      file: 'math-methods-worksheet.pdf',
      title: 'PHYSICS ACADEMY - Fourier & Hilbert Spaces Worksheet',
      lines: [
        'Exercise 1: Compute the Fourier transform of a Gaussian wave packet.',
        'Exercise 2: Verify Parseval Identity for f(x) = exp(-a|x|).',
        'Exercise 3: Solve the Laplace equation in spherical coordinates.',
        'Exercise 4: Demonstrate orthogonality of Legendre polynomials P_n(x).',
      ],
    },
  ];

  const pdfSizes: Record<string, number> = {};
  for (const spec of pdfSpecs) {
    const outPath = path.resolve(process.cwd(), 'storage/pdfs', spec.file);
    pdfSizes[spec.file] = createRealPdf(outPath, spec.title, spec.lines);
  }

  // 1. Seed Users (Teacher/Admin + Students)
  const teacherUser = await prisma.user.upsert({
    where: { email: 'teacher@physicsacademy.edu' },
    update: {},
    create: {
      name: 'أ. د. طارق المنصور',
      email: 'teacher@physicsacademy.edu',
      passwordHash: hashPassword('PhysicsAdmin2026!'),
      role: 'ADMIN',
      avatarUrl: '/images/professor.jpg',
      bio: 'فيزيائي رياضي وباحث في الفيزياء النظرية وميكانيكا الكم، مؤسس أكاديمية الفيزياء.',
      locale: 'ar',
    },
  });

  const teacher = await prisma.teacher.upsert({
    where: { userId: teacherUser.id },
    update: {},
    create: {
      userId: teacherUser.id,
      title: 'فيزيائي رياضي وباحث في الفيزياء النظرية وميكانيكا الكم',
      bio: 'حاصل على الدكتوراه في الفيزياء الرياضية والنظرية، بخبرة تتجاوز 14 عاماً في تدريس ميكانيكا الكم، الكهرومغناطيسية، والميكانيكا التحليلية للطلاب والباحثين. أؤمن بأن الفيزياء ليست حفظ قوانين، بل بناء حدس رياضي وهندسي عميق يكشف جمال بنية الكون.',
      specialization: 'ميكانيكا الكم • الفيزياء الرياضية • النسبية العامة • الكهرومغناطيسية',
      yearsExperience: 14,
      photoUrl: '/images/professor.jpg',
      socialLinksJson: JSON.stringify({
        email: 'teacher@physicsacademy.edu',
        youtube: 'https://youtube.com/@physicsacademy',
        telegram: 'https://t.me/physicsacademy',
        whatsapp: '+905551234567',
      }),
    },
  });

  const studentUser = await prisma.user.upsert({
    where: { email: 'student@physicsacademy.edu' },
    update: {},
    create: {
      name: 'سارة العلي',
      email: 'student@physicsacademy.edu',
      passwordHash: hashPassword('Student2026!'),
      role: 'STUDENT',
      bio: 'طالبة فيزياء متقدمة مهتمة بميكانيكا الكم والفيزياء الرياضية.',
      locale: 'ar',
    },
  });

  const student1 = await prisma.student.upsert({
    where: { userId: studentUser.id },
    update: {},
    create: {
      userId: studentUser.id,
      gradeLevel: 'البكالوريوس — السنة الثالثة',
      country: 'تركيا',
      totalWatchSec: 4820,
      completedLessons: 3,
    },
  });

  const studentUser2 = await prisma.user.upsert({
    where: { email: 'omar.khaled@physicsacademy.edu' },
    update: {},
    create: {
      name: 'عمر خالد',
      email: 'omar.khaled@physicsacademy.edu',
      passwordHash: hashPassword('Student2026!'),
      role: 'STUDENT',
      bio: 'طالب هندسة فيزيائية وباحث في البصريات الموجية.',
      locale: 'ar',
    },
  });

  const student2 = await prisma.student.upsert({
    where: { userId: studentUser2.id },
    update: {},
    create: {
      userId: studentUser2.id,
      gradeLevel: 'الثانوي المتقدم / الأولمبياد',
      country: 'الأردن',
      totalWatchSec: 3150,
      completedLessons: 2,
    },
  });

  // 2. Seed Subjects
  const subjectsData = [
    {
      slug: 'quantum-mechanics',
      nameAr: 'ميكانيكا الكم',
      nameEn: 'Quantum Mechanics',
      nameTr: 'Kuantum Mekaniği',
      description: 'الدوال الموجية، فضاء هيلبرت، المؤثرات الهرميتية، ومبدأ عدم اليقين.',
      icon: 'atom',
      sortOrder: 1,
    },
    {
      slug: 'electromagnetism',
      nameAr: 'الكهرومغناطيسية والموجات',
      nameEn: 'Electromagnetism & Waves',
      nameTr: 'Elektromanyetizma ve Dalgalar',
      description: 'معادلات ماكسويل، المجالات الكهربائية والمغناطيسية، وانتشار الموجات.',
      icon: 'zap',
      sortOrder: 2,
    },
    {
      slug: 'analytical-mechanics',
      nameAr: 'الميكانيكا التحليلية والنسبية',
      nameEn: 'Analytical Mechanics & Relativity',
      nameTr: 'Analitik Mekanik ve Görelilik',
      description: 'صياغة لاغرانج وهاملتون، مبدأ الفعل الأقل، وانحناء الزمكان.',
      icon: 'orbit',
      sortOrder: 3,
    },
    {
      slug: 'mathematical-physics',
      nameAr: 'الفيزياء الرياضية والبصريات',
      nameEn: 'Mathematical Physics & Optics',
      nameTr: 'Matematiksel Fizik ve Optik',
      description: 'تحويلات فورييه، الدوال الخاصة، التداخل والحيود، والتحليل المتجهي.',
      icon: 'sigma',
      sortOrder: 4,
    },
  ];

  const subjects: Record<string, { id: string }> = {};
  for (const s of subjectsData) {
    subjects[s.slug] = await prisma.subject.upsert({
      where: { slug: s.slug },
      update: s,
      create: s,
    });
  }

  // 3. Seed Courses
  const coursesSeed = [
    {
      slug: 'quantum-mechanics-foundations',
      titleAr: 'أسس ميكانيكا الكم والتحليل الموجي',
      titleEn: 'Foundations of Quantum Mechanics & Wave Analysis',
      titleTr: 'Kuantum Mekaniğinin Temelleri ve Dalga Analizi',
      descriptionAr:
        'رحلة منهجية من أزمة الفيزياء الكلاسيكية إلى صياغة شرودنغر وهايزنبرغ وفضاء هيلبرت، مع اشتقاقات رياضية كاملة وحلول تفصيلية لأنظمة الجهد الكمومي.',
      descriptionEn:
        'A rigorous path from classical anomalies to Schrodinger and Heisenberg formalisms, Hilbert spaces, and exact solutions of quantum potentials.',
      descriptionTr:
        'Klasik fizik krizinden Schrödinger ve Heisenberg formülasyonlarına, Hilbert uzaylarına ve kuantum potansiyellerine derin bir yolculuk.',
      thumbnailUrl: '/images/course-quantum.jpg',
      level: 'ADVANCED',
      term: 'الفصل الدراسي الأول',
      subjectId: subjects['quantum-mechanics'].id,
      teacherId: teacher.id,
      isPaid: false,
      price: 0,
      isPublished: true,
      isFeatured: true,
    },
    {
      slug: 'electromagnetism-maxwell',
      titleAr: 'الكهرومغناطيسية المتقدمة ومعادلات ماكسويل',
      titleEn: 'Advanced Electromagnetism & Maxwell Equations',
      titleTr: 'İleri Elektromanyetizma ve Maxwell Denklemleri',
      descriptionAr:
        'بناء الفهم العميق للحقول الكهربائية والمغناطيسية باستخدام التحليل المتجهي، اشتقاق معادلة الموجة الكهرومغناطيسية، ومتجه بوينتنج لنقل الطاقة.',
      descriptionEn:
        'Master electric and magnetic fields through vector calculus, derive electromagnetic wave propagation, and analyze energy transport via Poynting vectors.',
      descriptionTr:
        'Vektör analizi ile elektrik ve manyetik alanları, elektromanyetik dalga denklemlerini ve enerji akışını derinlemesine kavrayın.',
      thumbnailUrl: '/images/course-electromagnetism.jpg',
      level: 'INTERMEDIATE',
      term: 'الفصل الدراسي الأول',
      subjectId: subjects['electromagnetism'].id,
      teacherId: teacher.id,
      isPaid: true,
      price: 49,
      isPublished: true,
      isFeatured: true,
    },
    {
      slug: 'analytical-mechanics-relativity',
      titleAr: 'الميكانيكا التحليلية: لاغرانج وهاملتون والنسبية',
      titleEn: 'Analytical Mechanics: Lagrange, Hamilton & Relativity',
      titleTr: 'Analitik Mekanik: Lagrange, Hamilton ve Görelilik',
      descriptionAr:
        'انتقل من قوانين نيوتن إلى مبدأ الفعل الأقل، معادلات أويلر-لاغرانج، نظرية نويثر للتناظر، ومقدمة هندسية للزمكان في النسبية الخاصة والعامة.',
      descriptionEn:
        'Move beyond Newtonian mechanics to the Principle of Least Action, Euler-Lagrange equations, Noether symmetries, and relativistic spacetime geometry.',
      descriptionTr:
        'En Az Eylem İlkesi, Euler-Lagrange denklemleri, Noether teoremi ve uzay-zaman geometrisine kapsamlı bir bakış.',
      thumbnailUrl: '/images/course-mechanics.jpg',
      level: 'INTERMEDIATE',
      term: 'الفصل الدراسي الثاني',
      subjectId: subjects['analytical-mechanics'].id,
      teacherId: teacher.id,
      isPaid: true,
      price: 59,
      isPublished: true,
      isFeatured: true,
    },
    {
      slug: 'mathematical-methods-physics',
      titleAr: 'طرق الفيزياء الرياضية والتحليل الطيفي',
      titleEn: 'Mathematical Methods for Physicists',
      titleTr: 'Fizikçiler için Matematiksel Yöntemler',
      descriptionAr:
        'الأدوات الرياضية الجوهرية لكل فيزيائي: المعادلات التفاضلية الجزئية، سلاسل وتحويلات فورييه، الموترات (Tensors)، والدوال الخاصة في المسائل الفيزيائية.',
      descriptionEn:
        'Essential mathematical toolkit for physicists: PDEs, Fourier transforms, tensor calculus, complex analysis, and special functions.',
      descriptionTr:
        'Fizikçiler için temel matematiksel araçlar: kısmi diferansiyel denklemler, Fourier dönüşümleri ve tensör analizi.',
      thumbnailUrl: '/images/course-math-physics.jpg',
      level: 'BEGINNER',
      term: 'الفصل الدراسي الثاني',
      subjectId: subjects['mathematical-physics'].id,
      teacherId: teacher.id,
      isPaid: false,
      price: 0,
      isPublished: true,
      isFeatured: true,
    },
  ];

  const courses: Record<string, { id: string }> = {};
  for (const c of coursesSeed) {
    courses[c.slug] = await prisma.course.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
  }

  // Only seed units/lessons/quizzes/resources if empty so re-runs stay idempotent
  const existingLessons = await prisma.lesson.count();
  let firstLessonId = '';
  let secondLessonId = '';

  if (existingLessons === 0) {
    // Course 1 Units & Lessons (Quantum Mechanics)
    const qUnit1 = await prisma.unit.create({
      data: {
        courseId: courses['quantum-mechanics-foundations'].id,
        titleAr: 'الوحدة الأولى: نشأة الفيزياء الكمومية والدالة الموجية',
        titleEn: 'Unit 1: Quantum Origins & Wavefunction',
        titleTr: 'Ünite 1: Kuantum Kökenleri ve Dalga Fonksiyonu',
        sortOrder: 1,
      },
    });
    const qUnit2 = await prisma.unit.create({
      data: {
        courseId: courses['quantum-mechanics-foundations'].id,
        titleAr: 'الوحدة الثانية: المؤثرات وفضاء هيلبرت والجهد البئري',
        titleEn: 'Unit 2: Operators, Hilbert Space & Potential Wells',
        titleTr: 'Ünite 2: Operatörler, Hilbert Uzayı ve Potansiyel Kuyuları',
        sortOrder: 2,
      },
    });

    const qLesson1 = await prisma.lesson.create({
      data: {
        courseId: courses['quantum-mechanics-foundations'].id,
        unitId: qUnit1.id,
        titleAr: 'معادلة شرودنغر المعتمدة على الزمن والتفسير الاحتمالي لبورن',
        titleEn: 'Time-Dependent Schrodinger Equation & Born Interpretation',
        titleTr: 'Zamana Bağlı Schrödinger Denklemi ve Born Yorumu',
        description:
          'نشتق معادلة شرودنغر من ثنائية الموجة والجسيم لعلاقة دي برولي وبلانك، ونوضح معنى كثافة الاحتمال وشرط المعايرة الفيزيائية للدالة الموجية.',
        summary:
          'الدالة الموجية ψ(x,t) تحتوي على كامل المعلومات الفيزيائية للنظام الكمومي. شرط المعايرة يضمن أن مجموع احتمالات وجود الجسيم في كامل الفضاء يساوي 1.',
        teacherNotes:
          'تأكد من مراجعة التكاملات الغاوسية وخواص الأعداد المركبة قبل الانتقال للدرس الثاني. حاول حل التمرين المرفق في ملف PDF.',
        equationLatex: 'i\\hbar \\frac{\\partial \\psi(x,t)}{\\partial t} = -\\frac{\\hbar^2}{2m}\\frac{\\partial^2 \\psi}{\\partial x^2} + V(x)\\psi',
        term: 'الفصل الدراسي الأول',
        difficulty: 'INTERMEDIATE',
        sortOrder: 1,
        isFree: true,
        isPublished: true,
        viewCount: 1480,
        durationSec: 18,
      },
    });
    firstLessonId = qLesson1.id;

    await prisma.video.create({
      data: {
        lessonId: qLesson1.id,
        provider: 'LOCAL',
        sourceUrl: 'videos/quantum-intro-720p.mp4',
        sourcesJson: JSON.stringify({
          '360p': 'videos/quantum-intro-360p.mp4',
          '480p': 'videos/quantum-intro-360p.mp4',
          '720p': 'videos/quantum-intro-720p.mp4',
          '1080p': 'videos/quantum-intro-1080p.mp4',
        }),
        thumbnailUrl: '/images/course-quantum.jpg',
        captionsUrl: 'captions/quantum-ar.vtt',
        durationSec: 18,
        fileSizeBytes: fs.existsSync('storage/videos/quantum-intro-720p.mp4')
          ? fs.statSync('storage/videos/quantum-intro-720p.mp4').size
          : 0,
        mimeType: 'video/mp4',
      },
    });

    const qLesson2 = await prisma.lesson.create({
      data: {
        courseId: courses['quantum-mechanics-foundations'].id,
        unitId: qUnit1.id,
        titleAr: 'مبدأ عدم اليقين لهايزنبرغ وعلاقات التبديل الجبرية',
        titleEn: 'Heisenberg Uncertainty Principle & Commutators',
        titleTr: 'Heisenberg Belirsizlik İlkesi ve Komütatörler',
        description:
          'برهان رياضي دقيق لمتباينة هايزنبرغ انطلاقاً من متباينة كوشي-شفارز وعلاقة التبديل القانونية بين مؤثر الموضع ومؤثر الزخم.',
        summary:
          'عدم اليقين ليس قصوراً في أجهزة القياس، بل خاصية بنيوية ناتجة عن عدم تبادل المؤثرين [x, p] = iħ.',
        teacherNotes: 'ركز على العلاقة بين عرض الحزمة الموجية في فضاء الموضع وعرضها في فضاء الزخم عبر تحويل فورييه.',
        equationLatex: '\\Delta x \\cdot \\Delta p_x \\ge \\frac{\\hbar}{2}, \\quad [\\hat{x}, \\hat{p}_x] = i\\hbar',
        term: 'الفصل الدراسي الأول',
        difficulty: 'ADVANCED',
        sortOrder: 2,
        isFree: true,
        isPublished: true,
        viewCount: 1120,
        durationSec: 18,
      },
    });
    secondLessonId = qLesson2.id;

    await prisma.video.create({
      data: {
        lessonId: qLesson2.id,
        provider: 'LOCAL',
        sourceUrl: 'videos/quantum-intro-720p.mp4',
        sourcesJson: JSON.stringify({
          '360p': 'videos/quantum-intro-360p.mp4',
          '720p': 'videos/quantum-intro-720p.mp4',
          '1080p': 'videos/quantum-intro-1080p.mp4',
        }),
        thumbnailUrl: '/images/course-quantum.jpg',
        captionsUrl: 'captions/quantum-ar.vtt',
        durationSec: 18,
        mimeType: 'video/mp4',
      },
    });

    const qLesson3 = await prisma.lesson.create({
      data: {
        courseId: courses['quantum-mechanics-foundations'].id,
        unitId: qUnit2.id,
        titleAr: 'الجسيم في بئر جهد لا نهائي وتكميم مستويات الطاقة',
        titleEn: 'Particle in an Infinite Potential Well & Quantization',
        titleTr: 'Sonsuz Potansiyel Kuyusunda Parçacık ve Kuantizasyon',
        description:
          'تطبيق الشروط الحدية على معادلة شرودنغر المستقلة عن الزمن لإثبات تكميم الطاقة وحساب الدوال الذاتية المتعامدة.',
        summary: 'تفرض الشروط الحدية أن تكون مستويات الطاقة متقطعة وتزداد مع مربع العدد الكمي n².',
        teacherNotes: 'لاحظ أن طاقة الحالة الأرضية E₁ لا تساوي صفراً (طاقة نقطة الصفر).',
        equationLatex: 'E_n = \\frac{n^2 \\pi^2 \\hbar^2}{2 m L^2}, \\quad \\psi_n(x) = \\sqrt{\\frac{2}{L}}\\sin\\left(\\frac{n\\pi x}{L}\\right)',
        term: 'الفصل الدراسي الأول',
        difficulty: 'INTERMEDIATE',
        sortOrder: 3,
        isFree: true,
        isPublished: true,
        viewCount: 930,
        durationSec: 18,
      },
    });

    await prisma.video.create({
      data: {
        lessonId: qLesson3.id,
        provider: 'LOCAL',
        sourceUrl: 'videos/quantum-intro-720p.mp4',
        sourcesJson: JSON.stringify({ '360p': 'videos/quantum-intro-360p.mp4', '720p': 'videos/quantum-intro-720p.mp4' }),
        thumbnailUrl: '/images/course-quantum.jpg',
        captionsUrl: 'captions/quantum-ar.vtt',
        durationSec: 18,
        mimeType: 'video/mp4',
      },
    });

    // Course 2 Units & Lessons (Electromagnetism - includes PAID lesson for RBAC testing!)
    const emUnit1 = await prisma.unit.create({
      data: {
        courseId: courses['electromagnetism-maxwell'].id,
        titleAr: 'الوحدة الأولى: صياغة معادلات ماكسويل التفاضلية والتكاملية',
        titleEn: 'Unit 1: Differential & Integral Maxwell Equations',
        titleTr: 'Ünite 1: Diferansiyel ve İntegral Maxwell Denklemleri',
        sortOrder: 1,
      },
    });

    const emLesson1 = await prisma.lesson.create({
      data: {
        courseId: courses['electromagnetism-maxwell'].id,
        unitId: emUnit1.id,
        titleAr: 'قانون غاوس والتباعد الكهربائي في الفضاء ثلاثي الأبعاد',
        titleEn: 'Gauss Law & Electric Divergence in 3D Space',
        titleTr: '3B Uzayda Gauss Yasası ve Elektrik Diverjansı',
        description:
          'شرح هندسي عميق لمؤثر التباعد (Divergence) وكيف يربط قانون غاوس بين تدفق المجال الكهربائي وكثافة الشحنة الداخلية.',
        summary: 'التباعد يقيس شدة المصادر والمصارف النقطية للمجال الكهربائي عند كل نقطة في الفضاء.',
        teacherNotes: 'درس تمهيدي مجاني يوضح أسلوب الشرح في دورة الكهرومغناطيسية.',
        equationLatex: '\\nabla \\cdot \\mathbf{E} = \\frac{\\rho}{\\varepsilon_0}, \\quad \\oint_S \\mathbf{E}\\cdot d\\mathbf{A} = \\frac{Q_{\\text{enc}}}{\\varepsilon_0}',
        term: 'الفصل الدراسي الأول',
        difficulty: 'INTERMEDIATE',
        sortOrder: 1,
        isFree: true,
        isPublished: true,
        viewCount: 1640,
        durationSec: 18,
      },
    });

    await prisma.video.create({
      data: {
        lessonId: emLesson1.id,
        provider: 'LOCAL',
        sourceUrl: 'videos/em-waves-720p.mp4',
        sourcesJson: JSON.stringify({ '480p': 'videos/em-waves-720p.mp4', '720p': 'videos/em-waves-720p.mp4' }),
        thumbnailUrl: '/images/course-electromagnetism.jpg',
        durationSec: 18,
        mimeType: 'video/mp4',
      },
    });

    const emLesson2 = await prisma.lesson.create({
      data: {
        courseId: courses['electromagnetism-maxwell'].id,
        unitId: emUnit1.id,
        titleAr: 'تيار الإزاحة لماكسويل واشتقاق سرعة الضوء c (درس مدفوع)',
        titleEn: 'Maxwell Displacement Current & Speed of Light Derivation',
        titleTr: 'Maxwell Yer Değiştirme Akımı ve Işık Hızının Türetilmesi',
        description:
          'كيف أصلح ماكسويل قانون أمبير بإضافة تيار الإزاحة، مما قاد لأعظم توحيد في تاريخ الفيزياء: الضوء موجة كهرومغناطيسية.',
        summary: 'بأخذ الدوران (Curl) لمعادلتي فاراداي وأمبير-ماكسويل نحصل على معادلة الموجة بسرعة c = 1/√(μ₀ε₀).',
        teacherNotes: 'هذا الدرس حصري للمسجلين في دورة الكهرومغناطيسية المتقدمة.',
        equationLatex: '\\nabla \\times \\mathbf{B} = \\mu_0 \\mathbf{J} + \\mu_0\\varepsilon_0 \\frac{\\partial \\mathbf{E}}{\\partial t}, \\quad c = \\frac{1}{\\sqrt{\\mu_0 \\varepsilon_0}}',
        term: 'الفصل الدراسي الأول',
        difficulty: 'ADVANCED',
        sortOrder: 2,
        isFree: false,
        isPublished: true,
        viewCount: 845,
        durationSec: 18,
      },
    });

    await prisma.video.create({
      data: {
        lessonId: emLesson2.id,
        provider: 'LOCAL',
        sourceUrl: 'videos/em-waves-720p.mp4',
        sourcesJson: JSON.stringify({ '720p': 'videos/em-waves-720p.mp4' }),
        thumbnailUrl: '/images/course-electromagnetism.jpg',
        durationSec: 18,
        mimeType: 'video/mp4',
      },
    });

    // Course 3 Units & Lessons (Analytical Mechanics & Relativity)
    const mechUnit1 = await prisma.unit.create({
      data: {
        courseId: courses['analytical-mechanics-relativity'].id,
        titleAr: 'الوحدة الأولى: مبدأ الفعل الأقل وصياغة لاغرانج',
        titleEn: 'Unit 1: Principle of Least Action & Lagrangian Formalism',
        titleTr: 'Ünite 1: En Az Eylem İlkesi ve Lagrange Formülasyonu',
        sortOrder: 1,
      },
    });

    const mechLesson1 = await prisma.lesson.create({
      data: {
        courseId: courses['analytical-mechanics-relativity'].id,
        unitId: mechUnit1.id,
        titleAr: 'معادلات أويلر-لاغرانج ونظرية نويثر للتناظر وحفظ الطاقة',
        titleEn: 'Euler-Lagrange Equations & Noether Symmetry Theorem',
        titleTr: 'Euler-Lagrange Denklemleri ve Noether Simetri Teoremi',
        description:
          'كيف تشتق قوانين الحركة من حساب التغيرات، ولماذا يؤدي التناظر الزمني إلى حفظ الطاقة والتناظر المكاني إلى حفظ الزخم.',
        summary: 'كل تناظر مستمر في دالة لاغرانج يقابله قانون حفظ فيزيائي أساسي وفق نظرية إيمي نويثر.',
        teacherNotes: 'درس مفتوح يوضح جمال الربط بين الهندسة التناظرية وقوانين الحفظ.',
        equationLatex: '\\frac{d}{dt}\\left(\\frac{\\partial L}{\\partial \\dot{q}_i}\\right) - \\frac{\\partial L}{\\partial q_i} = 0, \\quad S = \\int_{t_1}^{t_2} L(q, \\dot{q}, t)\\,dt',
        term: 'الفصل الدراسي الثاني',
        difficulty: 'INTERMEDIATE',
        sortOrder: 1,
        isFree: true,
        isPublished: true,
        viewCount: 1290,
        durationSec: 18,
      },
    });

    await prisma.video.create({
      data: {
        lessonId: mechLesson1.id,
        provider: 'LOCAL',
        sourceUrl: 'videos/mechanics-spacetime-720p.mp4',
        sourcesJson: JSON.stringify({ '720p': 'videos/mechanics-spacetime-720p.mp4' }),
        thumbnailUrl: '/images/course-mechanics.jpg',
        durationSec: 18,
        mimeType: 'video/mp4',
      },
    });

    const mechLesson2 = await prisma.lesson.create({
      data: {
        courseId: courses['analytical-mechanics-relativity'].id,
        unitId: mechUnit1.id,
        titleAr: 'هندسة الزمكان ومقدمة في معادلات أينشتاين للمجال (درس مدفوع)',
        titleEn: 'Spacetime Geometry & Introduction to Einstein Field Equations',
        titleTr: 'Uzay-Zaman Geometrisi ve Einstein Alan Denklemlerine Giriş',
        description:
          'استكشاف الموتر المتري g_μν وانحناء ريتشي وكيف تخبر المادة الزمكان كيف ينحني ويخبر الزمكان المادة كيف تتحرك.',
        summary: 'الجاذبية في النسبية العامة ليست قوة بالمعنى النيوتوني بل انحناء هندسي في نسيج الزمكان رباعي الأبعاد.',
        teacherNotes: 'يتطلب فهماً أساسياً لجمع أينشتاين والموترات.',
        equationLatex: 'R_{\\mu\\nu} - \\frac{1}{2} R g_{\\mu\\nu} + \\Lambda g_{\\mu\\nu} = \\frac{8\\pi G}{c^4} T_{\\mu\\nu}',
        term: 'الفصل الدراسي الثاني',
        difficulty: 'ADVANCED',
        sortOrder: 2,
        isFree: false,
        isPublished: true,
        viewCount: 740,
        durationSec: 18,
      },
    });

    await prisma.video.create({
      data: {
        lessonId: mechLesson2.id,
        provider: 'LOCAL',
        sourceUrl: 'videos/mechanics-spacetime-720p.mp4',
        sourcesJson: JSON.stringify({ '720p': 'videos/mechanics-spacetime-720p.mp4' }),
        thumbnailUrl: '/images/course-mechanics.jpg',
        durationSec: 18,
        mimeType: 'video/mp4',
      },
    });

    // Course 4 Units & Lessons (Mathematical Physics)
    const mathUnit1 = await prisma.unit.create({
      data: {
        courseId: courses['mathematical-methods-physics'].id,
        titleAr: 'الوحدة الأولى: تحليل فورييه والمعادلات الموجية',
        titleEn: 'Unit 1: Fourier Analysis & Wave Equations',
        titleTr: 'Ünite 1: Fourier Analizi ve Dalga Denklemleri',
        sortOrder: 1,
      },
    });

    const mathLesson1 = await prisma.lesson.create({
      data: {
        courseId: courses['mathematical-methods-physics'].id,
        unitId: mathUnit1.id,
        titleAr: 'تحويل فورييه وبناء الحزم الموجية في الفيزياء النظرية',
        titleEn: 'Fourier Transform & Wave Packets in Theoretical Physics',
        titleTr: 'Teorik Fizikte Fourier Dönüşümü ve Dalga Paketleri',
        description:
          'كيف نحلل أي إشارة أو موجة فيزيائية إلى تردداتها الأساسية باستخدام تحويل فورييه، وتطبيقه المباشر في البصريات وميكانيكا الكم.',
        summary: 'تحويل فورييه يربط بين فضاء الموضع وفضاء العدد الموجي k بطريقة ثنائية متكاملة.',
        teacherNotes: 'ابدأ بهذا الدرس إذا كنت ترغب بتقوية الأساس الرياضي قبل ميكانيكا الكم.',
        equationLatex: '\\hat{f}(k) = \\frac{1}{\\sqrt{2\\pi}} \\int_{-\\infty}^{\\infty} f(x) e^{-ikx}\\,dx',
        term: 'الفصل الدراسي الثاني',
        difficulty: 'BEGINNER',
        sortOrder: 1,
        isFree: true,
        isPublished: true,
        viewCount: 1050,
        durationSec: 18,
      },
    });

    await prisma.video.create({
      data: {
        lessonId: mathLesson1.id,
        provider: 'LOCAL',
        sourceUrl: 'videos/math-physics-720p.mp4',
        sourcesJson: JSON.stringify({ '720p': 'videos/math-physics-720p.mp4' }),
        thumbnailUrl: '/images/course-math-physics.jpg',
        durationSec: 18,
        mimeType: 'video/mp4',
      },
    });

    // 4. Enrollments & WatchProgress for demo students
    await prisma.enrollment.createMany({
      data: [
        {
          studentId: student1.id,
          courseId: courses['quantum-mechanics-foundations'].id,
          status: 'ACTIVE',
          progressPct: 67,
        },
        {
          studentId: student1.id,
          courseId: courses['electromagnetism-maxwell'].id,
          status: 'ACTIVE',
          progressPct: 50,
        },
        {
          studentId: student1.id,
          courseId: courses['mathematical-methods-physics'].id,
          status: 'COMPLETED',
          progressPct: 100,
        },
        {
          studentId: student2.id,
          courseId: courses['quantum-mechanics-foundations'].id,
          status: 'ACTIVE',
          progressPct: 33,
        },
      ],
    });

    await prisma.watchProgress.createMany({
      data: [
        {
          userId: studentUser.id,
          lessonId: qLesson1.id,
          positionSec: 18,
          durationSec: 18,
          completed: true,
        },
        {
          userId: studentUser.id,
          lessonId: qLesson2.id,
          positionSec: 9,
          durationSec: 18,
          completed: false,
        },
        {
          userId: studentUser.id,
          lessonId: mathLesson1.id,
          positionSec: 18,
          durationSec: 18,
          completed: true,
        },
      ],
    });

    await prisma.favorite.create({
      data: {
        userId: studentUser.id,
        lessonId: qLesson1.id,
      },
    });

    // 5. Seed Quizzes with MCQ, True/False, and Numeric calculation problems
    const quiz1 = await prisma.quiz.create({
      data: {
        courseId: courses['quantum-mechanics-foundations'].id,
        lessonId: qLesson1.id,
        titleAr: 'اختبار تأسيسي: معادلة شرودنغر ومبدأ عدم اليقين',
        titleEn: 'Foundations Quiz: Schrodinger Equation & Uncertainty',
        titleTr: 'Temel Sınav: Schrödinger Denklemi ve Belirsizlik',
        description: 'اختبر فهمك للمفاهيم الرياضية والفيزيائية في الوحدة الأولى من ميكانيكا الكم.',
        timeLimitMin: 15,
        passingScore: 60,
        isPublished: true,
      },
    });

    await prisma.question.createMany({
      data: [
        {
          quizId: quiz1.id,
          type: 'MCQ',
          prompt: 'وفق التفسير الاحتمالي لماكس بورن، ماذا يمثل المقدار |ψ(x, t)|²؟',
          equationLatex: 'P(a \\le x \\le b) = \\int_a^b |\\psi(x,t)|^2\\,dx',
          optionsJson: JSON.stringify([
            'كثافة احتمال إيجاد الجسيم عند الموضع x في اللحظة t',
            'الطاقة الحركية اللحظية للجسيم',
            'السرعة الزاوية للإلكترون في مداره',
            'شدة المجال الكهربائي المصاحب للجسيم',
          ]),
          correctAnswer: 'كثافة احتمال إيجاد الجسيم عند الموضع x في اللحظة t',
          explanation: 'يمثل مربع القيمة المطلقة للدالة الموجية كثافة الاحتمال المكانية، وبمكاملتها على مجال محدد نحصل على احتمال وجود الجسيم فيه.',
          points: 20,
          sortOrder: 1,
        },
        {
          quizId: quiz1.id,
          type: 'TRUE_FALSE',
          prompt: 'يمكن قياس موضع جسيم كمومي وزخمه بدقة مطلقة في اللحظة نفسها إذا توفرت أجهزة قياس فائقة التطور.',
          equationLatex: '\\Delta x \\cdot \\Delta p_x \\ge \\frac{\\hbar}{2}',
          optionsJson: JSON.stringify(['صح', 'خطأ']),
          correctAnswer: 'خطأ',
          explanation: 'مبدأ عدم اليقين لهايزنبرغ مبدأ جوهري في طبيعة الدوال الموجية والمؤثرات غير المتبادلة ولا يتعلق بدقة أدوات القياس.',
          points: 20,
          sortOrder: 2,
        },
        {
          quizId: quiz1.id,
          type: 'NUMERIC',
          prompt: 'إذا كانت طاقة الحالة الأرضية (n = 1) لجسيم في بئر جهد لا نهائي تساوي 3 eV، فما هي طاقة المستوى الثالث (n = 3) بوحدة eV؟',
          equationLatex: 'E_n = n^2 E_1',
          optionsJson: '[]',
          correctAnswer: '27',
          tolerance: 0.1,
          explanation: 'بما أن الطاقة تتناسب طردياً مع مربع العدد الكمي n²، فإن E₃ = 3² × E₁ = 9 × 3 = 27 eV.',
          points: 30,
          sortOrder: 3,
        },
        {
          quizId: quiz1.id,
          type: 'MCQ',
          prompt: 'ما قيمة المبدل القانوني [x̂, p̂ₓ] بين مؤثر الموضع ومؤثر الزخم؟',
          equationLatex: '[\\hat{x}, \\hat{p}_x]\\psi = \\hat{x}\\hat{p}_x\\psi - \\hat{p}_x\\hat{x}\\psi',
          optionsJson: JSON.stringify(['iħ', '0', '-ħ²', '2πħ']),
          correctAnswer: 'iħ',
          explanation: 'بتطبيق المؤثر p̂ₓ = -iħ ∂/∂x على x·ψ وباستخدام قاعدة الضرب في التفاضل نحصل على [x̂, p̂ₓ] = iħ.',
          points: 30,
          sortOrder: 4,
        },
      ],
    });

    const quiz2 = await prisma.quiz.create({
      data: {
        courseId: courses['electromagnetism-maxwell'].id,
        lessonId: emLesson1.id,
        titleAr: 'اختبار الكهرومغناطيسية ومعادلات ماكسويل',
        titleEn: 'Electromagnetism & Maxwell Equations Assessment',
        titleTr: 'Elektromanyetizma ve Maxwell Denklemleri Sınavı',
        description: 'مسائل مفاهيمية وحسابية حول قانون غاوس، فاراداي، وسرعة الموجات الكهرومغناطيسية.',
        timeLimitMin: 12,
        passingScore: 60,
        isPublished: true,
      },
    });

    await prisma.question.createMany({
      data: [
        {
          quizId: quiz2.id,
          type: 'TRUE_FALSE',
          prompt: 'تباعد المجال المغناطيسي ∇·B يساوي صفراً دائماً مما يعني عدم وجود أقطاب مغناطيسية منفردة مرصودة.',
          equationLatex: '\\nabla \\cdot \\mathbf{B} = 0',
          optionsJson: JSON.stringify(['صح', 'خطأ']),
          correctAnswer: 'صح',
          explanation: 'معادلة غاوس للمغناطيسية تؤكد أن خطوط المجال المغناطيسي مغلقة دائماً ولا تنبع من قطب منفرد.',
          points: 30,
          sortOrder: 1,
        },
        {
          quizId: quiz2.id,
          type: 'NUMERIC',
          prompt: 'موجة كهرومغناطيسية تنتشر في الفراغ بتردد 3 × 10¹⁴ Hz (حيث c = 3 × 10⁸ m/s). احسب الطول الموجي λ بوحدة الميكرومتر (µm).',
          equationLatex: '\\lambda = \\frac{c}{\\nu}',
          optionsJson: '[]',
          correctAnswer: '1',
          tolerance: 0.05,
          explanation: 'λ = (3×10⁸) / (3×10¹⁴) = 10⁻⁶ m = 1 µm (في نطاق الأشعة تحت الحمراء القريبة).',
          points: 40,
          sortOrder: 2,
        },
        {
          quizId: quiz2.id,
          type: 'MCQ',
          prompt: 'ما الحد الذي أضافه ماكسويل إلى قانون أمبير لتوحيد الكهرباء والمغناطيسية؟',
          equationLatex: '\\nabla \\times \\mathbf{B} = \\mu_0 \\mathbf{J} + \\text{?}',
          optionsJson: JSON.stringify([
            'تيار الإزاحة μ₀ε₀ ∂E/∂t',
            'قوة لورنتز q(v × B)',
            'ثابت بلانك المخفض ħ',
            'معامل الانكسار n',
          ]),
          correctAnswer: 'تيار الإزاحة μ₀ε₀ ∂E/∂t',
          explanation: 'إضافة تيار الإزاحة جعلت المعادلات متسقة مع حفظ الشحنة الكهربائية وتنبأت بالموجات الكهرومغناطيسية.',
          points: 30,
          sortOrder: 3,
        },
      ],
    });

    // Seed a sample past quiz attempt for student1
    await prisma.quizAttempt.create({
      data: {
        quizId: quiz1.id,
        userId: studentUser.id,
        answersJson: JSON.stringify({}),
        score: 80,
        maxScore: 100,
        percentage: 80,
        passed: true,
        timeTakenSec: 420,
      },
    });

    // 6. Seed Library Resources
    await prisma.resource.createMany({
      data: [
        {
          titleAr: 'ورقة القوانين الأساسية في ميكانيكا الكم',
          titleEn: 'Quantum Mechanics Essential Formula Sheet',
          titleTr: 'Kuantum Mekaniği Temel Formül Kağıdı',
          description: 'ملخص مركز لمعادلة شرودنغر، المؤثرات، متباينة هايزنبرغ، ومستويات الطاقة.',
          category: 'FORMULAS',
          fileUrl: 'pdfs/quantum-formulas.pdf',
          fileName: 'quantum-formulas.pdf',
          fileSizeBytes: pdfSizes['quantum-formulas.pdf'] || 1200,
          courseId: courses['quantum-mechanics-foundations'].id,
          lessonId: qLesson1.id,
          isFree: true,
          downloadCount: 342,
        },
        {
          titleAr: 'ملخص معادلات ماكسويل والموجات الكهرومغناطيسية',
          titleEn: 'Maxwell Equations & EM Waves Summary',
          titleTr: 'Maxwell Denklemleri Özeti',
          description: 'الصيغ التفاضلية والتكاملية لمعادلات ماكسويل مع اشتقاق سرعة الضوء ومتجه بوينتنج.',
          category: 'SUMMARY',
          fileUrl: 'pdfs/maxwell-summary.pdf',
          fileName: 'maxwell-summary.pdf',
          fileSizeBytes: pdfSizes['maxwell-summary.pdf'] || 1200,
          courseId: courses['electromagnetism-maxwell'].id,
          lessonId: emLesson1.id,
          isFree: true,
          downloadCount: 289,
        },
        {
          titleAr: 'مجموعة تمارين محلولة: صياغة لاغرانج وهاملتون',
          titleEn: 'Analytical Mechanics Solved Exercises',
          titleTr: 'Analitik Mekanik Çözümlü Alıştırmalar',
          description: 'مسائل متدرجة الصعوبة على البندول الكروي ونظرية نويثر والهاملتونيان.',
          category: 'EXERCISE',
          fileUrl: 'pdfs/lagrangian-exercises.pdf',
          fileName: 'lagrangian-exercises.pdf',
          fileSizeBytes: pdfSizes['lagrangian-exercises.pdf'] || 1200,
          courseId: courses['analytical-mechanics-relativity'].id,
          lessonId: mechLesson1.id,
          isFree: true,
          downloadCount: 196,
        },
        {
          titleAr: 'جدول الثوابت الفيزيائية العالمية (CODATA)',
          titleEn: 'Fundamental Physical Constants Table',
          titleTr: 'Temel Fiziksel Sabitler Tablosu',
          description: 'أدق القيم المعتمدة لسرعة الضوء وثابت بلانك وثابت الجذب العام وشحنة الإلكترون.',
          category: 'TABLE',
          fileUrl: 'pdfs/constants-table.pdf',
          fileName: 'constants-table.pdf',
          fileSizeBytes: pdfSizes['constants-table.pdf'] || 1200,
          isFree: true,
          downloadCount: 518,
        },
        {
          titleAr: 'نموذج امتحان نصفي شامل في الفيزياء النظرية',
          titleEn: 'Comprehensive Theoretical Physics Midterm Exam',
          titleTr: 'Teorik Fizik Ara Sınav Örneği',
          description: 'نموذج امتحاني معياري يجمع بين الاشتقاقات النظرية والمسائل الحسابية.',
          category: 'EXAM',
          fileUrl: 'pdfs/midterm-exam-model.pdf',
          fileName: 'midterm-exam-model.pdf',
          fileSizeBytes: pdfSizes['midterm-exam-model.pdf'] || 1200,
          courseId: courses['quantum-mechanics-foundations'].id,
          isFree: true,
          downloadCount: 224,
        },
        {
          titleAr: 'ورقة عمل: تحويلات فورييه وفضاء هيلبرت',
          titleEn: 'Worksheet: Fourier Transforms & Hilbert Spaces',
          titleTr: 'Çalışma Kağıdı: Fourier Dönüşümleri',
          description: 'تطبيقات عملية على الحزم الموجية الغاوسية ومتطابقة بارسيفال وكثيرات حدود لوجندر.',
          category: 'WORKSHEET',
          fileUrl: 'pdfs/math-methods-worksheet.pdf',
          fileName: 'math-methods-worksheet.pdf',
          fileSizeBytes: pdfSizes['math-methods-worksheet.pdf'] || 1200,
          courseId: courses['mathematical-methods-physics'].id,
          lessonId: mathLesson1.id,
          isFree: true,
          downloadCount: 164,
        },
      ],
    });

    // 7. Seed Notifications
    await prisma.notification.createMany({
      data: [
        {
          userId: null,
          title: 'مرحباً بكم في الفصل الأكاديمي الجديد بأكاديمية الفيزياء',
          body: 'تم إضافة سلسلة دروس ميكانيكا الكم ومعادلات ماكسويل مع أوراق القوانين التفاعلية والاختبارات التقييمية.',
          type: 'ANNOUNCEMENT',
        },
        {
          userId: studentUser.id,
          title: 'تهانينا على إتمام دورة طرق الفيزياء الرياضية!',
          body: 'أصبحت شهادتك الأكاديمية متاحة الآن للعرض والطباعة من لوحة الطالب.',
          type: 'SYSTEM',
        },
      ],
    });
  }

  // 8. Seed Website Settings
  const defaultSettings: Record<string, string> = {
    siteNameAr: 'أكاديمية الفيزياء',
    siteNameEn: 'PHYSICS ACADEMY',
    heroTitleAr: 'اكتشف قوانين الكون، وافهم الفيزياء بطريقة مختلفة.',
    heroSubtitleAr:
      'منصة تعليمية أكاديمية متكاملة للفيزياء النظرية والرياضية — من ميكانيكا الكم والنسبية إلى الكهرومغناطيسية، بشرح عميق ومحاكاة تفاعلية واختبارات ذكية.',
    certificatesEnabled: 'true',
    registrationEnabled: 'true',
    contactEmail: 'teacher@physicsacademy.edu',
    contactPhone: '+90 555 123 4567',
    contactTelegram: 'https://t.me/physicsacademy',
    contactYoutube: 'https://youtube.com/@physicsacademy',
  };

  for (const [key, value] of Object.entries(defaultSettings)) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: {},
      create: { key, value },
    });
  }

  console.log('Database seeded successfully!', {
    teacher: teacherUser.email,
    student: studentUser.email,
    firstLessonId,
    secondLessonId,
  });
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
