export type Locale = 'ar' | 'en' | 'tr';

export interface Dictionary {
  dir: 'rtl' | 'ltr';
  brand: string;
  brandSub: string;
  nav: {
    home: string;
    courses: string;
    quizzes: string;
    library: string;
    studentDashboard: string;
    adminDashboard: string;
    login: string;
    register: string;
    logout: string;
    menu: string;
  };
  hero: {
    headline: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    simAtom: string;
    simWave: string;
    simGravity: string;
    pauseAnim: string;
    playAnim: string;
  };
  stats: {
    students: string;
    lessons: string;
    courses: string;
    views: string;
  };
  sections: {
    professorTitle: string;
    professorBadge: string;
    coursesTitle: string;
    coursesSub: string;
    viewAllCourses: string;
    latestLessons: string;
    popularLessons: string;
    featuresTitle: string;
    testimonialsTitle: string;
    faqTitle: string;
    contactTitle: string;
    contactSub: string;
  };
  levels: {
    BEGINNER: string;
    INTERMEDIATE: string;
    ADVANCED: string;
  };
  badges: {
    free: string;
    paid: string;
    enrolled: string;
    published: string;
    draft: string;
  };
  common: {
    search: string;
    all: string;
    watchNow: string;
    startQuiz: string;
    download: string;
    loading: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    minutes: string;
    views: string;
    lessonsCount: string;
    studentsCount: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  ar: {
    dir: 'rtl',
    brand: 'أكاديمية الفيزياء',
    brandSub: 'PHYSICS ACADEMY',
    nav: {
      home: 'الرئيسية',
      courses: 'الدورات',
      quizzes: 'الاختبارات',
      library: 'المكتبة العلمية',
      studentDashboard: 'لوحة الطالب',
      adminDashboard: 'لوحة الأستاذ',
      login: 'تسجيل الدخول',
      register: 'إنشاء حساب',
      logout: 'تسجيل الخروج',
      menu: 'القائمة',
    },
    hero: {
      headline: 'اكتشف قوانين الكون، وافهم الفيزياء بطريقة مختلفة.',
      subtitle:
        'منصة تعليمية أكاديمية متكاملة للفيزياء النظرية والتطبيقية — من ميكانيكا الكم والنسبية إلى الكهرومغناطيسية والفيزياء الرياضية، بشرح عميق ومحاكاة تفاعلية واختبارات ذكية.',
      ctaPrimary: 'ابدأ رحلتك التعليمية',
      ctaSecondary: 'استكشف الدورات',
      simAtom: 'المدارات الكمومية',
      simWave: 'الموجات الكهرومغناطيسية',
      simGravity: 'انحناء الزمكان',
      pauseAnim: 'إيقاف الحركة',
      playAnim: 'تشغيل الحركة',
    },
    stats: {
      students: 'طالب وباحث',
      lessons: 'درس فيديو تفاعلي',
      courses: 'دورة متخصصة',
      views: 'مشاهدة تعليمية',
    },
    sections: {
      professorTitle: 'عن الأستاذ والمشرف العلمي',
      professorBadge: 'فيزيائي رياضي وباحث في الفيزياء النظرية',
      coursesTitle: 'الدورات التعليمية المتخصصة',
      coursesSub: 'مسارات أكاديمية منظمة تغطي أسس الفيزياء الحديثة والكلاسيكية بأسلوب رياضي دقيق وواضح.',
      viewAllCourses: 'عرض جميع الدورات',
      latestLessons: 'أحدث الدروس المضافة',
      popularLessons: 'الدروس الأكثر مشاهدة',
      featuresTitle: 'لماذا أكاديمية الفيزياء؟',
      testimonialsTitle: 'آراء الطلاب والباحثين',
      faqTitle: 'الأسئلة الشائعة',
      contactTitle: 'تواصل مباشرة مع الأستاذ',
      contactSub: 'لديك استفسار علمي أو سؤال حول الدورات والاشتراكات؟ أرسل رسالتك وسنرد عليك قريباً.',
    },
    levels: {
      BEGINNER: 'تأسيسي',
      INTERMEDIATE: 'متوسط',
      ADVANCED: 'متقدم',
    },
    badges: {
      free: 'مجاني',
      paid: 'مدفوع',
      enrolled: 'مسجل',
      published: 'منشور',
      draft: 'مخفي',
    },
    common: {
      search: 'ابحث عن درس، دورة، أو قانون فيزيائي...',
      all: 'الكل',
      watchNow: 'شاهد الدرس',
      startQuiz: 'ابدأ الاختبار',
      download: 'تنزيل الملف',
      loading: 'جارٍ التحميل...',
      save: 'حفظ',
      cancel: 'إلغاء',
      delete: 'حذف',
      edit: 'تعديل',
      minutes: 'دقيقة',
      views: 'مشاهدة',
      lessonsCount: 'درس',
      studentsCount: 'طالب',
    },
  },
  en: {
    dir: 'ltr',
    brand: 'PHYSICS ACADEMY',
    brandSub: 'أكاديمية الفيزياء',
    nav: {
      home: 'Home',
      courses: 'Courses',
      quizzes: 'Quizzes',
      library: 'Scientific Library',
      studentDashboard: 'Student Hub',
      adminDashboard: 'Instructor Studio',
      login: 'Sign In',
      register: 'Create Account',
      logout: 'Sign Out',
      menu: 'Menu',
    },
    hero: {
      headline: 'Discover the Laws of the Universe, Understand Physics Differently.',
      subtitle:
        'A rigorous academic learning platform for Theoretical & Mathematical Physics — from Quantum Mechanics and Relativity to Electromagnetism, built with deep derivations, interactive simulations, and adaptive quizzes.',
      ctaPrimary: 'Start Your Learning Journey',
      ctaSecondary: 'Explore Courses',
      simAtom: 'Quantum Orbitals',
      simWave: 'EM Waves',
      simGravity: 'Spacetime Curvature',
      pauseAnim: 'Pause motion',
      playAnim: 'Play motion',
    },
    stats: {
      students: 'Students & Researchers',
      lessons: 'Video Lessons',
      courses: 'Specialized Courses',
      views: 'Lesson Views',
    },
    sections: {
      professorTitle: 'About the Instructor',
      professorBadge: 'Mathematical Physicist & Theoretical Researcher',
      coursesTitle: 'Specialized Physics Courses',
      coursesSub: 'Structured academic tracks covering classical, quantum, and mathematical physics with crystal-clear rigor.',
      viewAllCourses: 'View All Courses',
      latestLessons: 'Latest Added Lessons',
      popularLessons: 'Most Watched Lessons',
      featuresTitle: 'Why Physics Academy?',
      testimonialsTitle: 'Student & Researcher Testimonials',
      faqTitle: 'Frequently Asked Questions',
      contactTitle: 'Contact the Professor',
      contactSub: 'Have a scientific inquiry or question about enrollments? Send a direct message.',
    },
    levels: {
      BEGINNER: 'Foundational',
      INTERMEDIATE: 'Intermediate',
      ADVANCED: 'Advanced',
    },
    badges: {
      free: 'Free',
      paid: 'Premium',
      enrolled: 'Enrolled',
      published: 'Published',
      draft: 'Hidden',
    },
    common: {
      search: 'Search lessons, courses, or physics laws...',
      all: 'All',
      watchNow: 'Watch Lesson',
      startQuiz: 'Start Quiz',
      download: 'Download File',
      loading: 'Loading...',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      minutes: 'min',
      views: 'views',
      lessonsCount: 'lessons',
      studentsCount: 'students',
    },
  },
  tr: {
    dir: 'ltr',
    brand: 'FİZİK AKADEMİSİ',
    brandSub: 'PHYSICS ACADEMY',
    nav: {
      home: 'Ana Sayfa',
      courses: 'Kurslar',
      quizzes: 'Sınavlar',
      library: 'Bilim Kütüphanesi',
      studentDashboard: 'Öğrenci Paneli',
      adminDashboard: 'Eğitmen Paneli',
      login: 'Giriş Yap',
      register: 'Kayıt Ol',
      logout: 'Çıkış Yap',
      menu: 'Menü',
    },
    hero: {
      headline: 'Evrenin Yasalarını Keşfet, Fiziği Farklı Bir Bakışla Anla.',
      subtitle:
        'Teorik ve Matematiksel Fizik için kapsamlı akademik platform — Kuantum Mekaniğinden Elektromanyetizmaya derin türetmeler, etkileşimli simülasyonlar ve akıllı sınavlar.',
      ctaPrimary: 'Eğitim Yolculuğuna Başla',
      ctaSecondary: 'Kursları Keşfet',
      simAtom: 'Kuantum Orbitalleri',
      simWave: 'EM Dalgaları',
      simGravity: 'Uzay-Zaman Eğriliği',
      pauseAnim: 'Hareketi duraklat',
      playAnim: 'Hareketi oynat',
    },
    stats: {
      students: 'Öğrenci & Araştırmacı',
      lessons: 'Video Ders',
      courses: 'Uzmanlık Kursu',
      views: 'Ders İzlenmesi',
    },
    sections: {
      professorTitle: 'Eğitmen Hakkında',
      professorBadge: 'Matematiksel Fizikçi ve Teorik Araştırmacı',
      coursesTitle: 'Uzmanlık Fizik Kursları',
      coursesSub: 'Modern ve klasik fiziğin temellerini matematiksel titizlikle sunan yapılandırılmış programlar.',
      viewAllCourses: 'Tüm Kursları Gör',
      latestLessons: 'En Son Eklenen Dersler',
      popularLessons: 'En Çok İzlenen Dersler',
      featuresTitle: 'Neden Fizik Akademisi?',
      testimonialsTitle: 'Öğrenci Yorumları',
      faqTitle: 'Sıkça Sorulan Sorular',
      contactTitle: 'Eğitmenle Doğrudan İletişim',
      contactSub: 'Kurslar veya fizik soruları hakkında mesajınızı doğrudan iletin.',
    },
    levels: {
      BEGINNER: 'Başlangıç',
      INTERMEDIATE: 'Orta',
      ADVANCED: 'İleri',
    },
    badges: {
      free: 'Ücretsiz',
      paid: 'Ücretli',
      enrolled: 'Kayıtlı',
      published: 'Yayında',
      draft: 'Gizli',
    },
    common: {
      search: 'Ders, kurs veya fizik yasası ara...',
      all: 'Tümü',
      watchNow: 'Dersi İzle',
      startQuiz: 'Sınava Başla',
      download: 'Dosyayı İndir',
      loading: 'Yükleniyor...',
      save: 'Kaydet',
      cancel: 'İptal',
      delete: 'Sil',
      edit: 'Düzenle',
      minutes: 'dk',
      views: 'izlenme',
      lessonsCount: 'ders',
      studentsCount: 'öğrenci',
    },
  },
};

export function pickLocalized(
  locale: Locale,
  ar: string,
  en?: string | null,
  tr?: string | null
): string {
  if (locale === 'en' && en) return en;
  if (locale === 'tr' && tr) return tr;
  return ar;
}
