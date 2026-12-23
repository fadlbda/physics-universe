/**
 * Central Interaction & Route Registry for PHYSICS UNIVERSE
 * Documents every public, student, and professor route, API contract, and security guard.
 */

export interface InteractionRouteSpec {
  id: string;
  route: string;
  labelAr: string;
  access: 'PUBLIC' | 'STUDENT' | 'STAFF';
  primaryActions: string[];
  backingApis: string[];
}

export const PLATFORM_INTERACTIONS: InteractionRouteSpec[] = [
  {
    id: 'home',
    route: '/',
    labelAr: 'الرئيسية والمرصد الكوني',
    access: 'PUBLIC',
    primaryActions: ['Unified Scientific Search', '4 Cosmic Scenes', 'Science Explorer', 'Challenge Rooms', 'Learning Path'],
    backingApis: ['/api/search', '/api/videos/search', '/api/contact'],
  },
  {
    id: 'worlds',
    route: '/worlds',
    labelAr: 'عوالم المعرفة العلمية الأربعة (الفيزياء، الرياضيات، الميكانيكا، الفلك)',
    access: 'PUBLIC',
    primaryActions: ['Open Physics World', 'Open Mathematics World', 'Open Mechanical World', 'Open Astronomy World'],
    backingApis: ['/api/courses', '/api/question-bank', '/api/books'],
  },
  {
    id: 'question-bank',
    route: '/question-bank',
    labelAr: 'بنك الأسئلة العلمية (1500 سؤال + XP وتحليل الأخطاء)',
    access: 'PUBLIC',
    primaryActions: ['Filter by Field/Level/Type', 'Paginate Questions', 'Single Hint Reveal', 'Submit Answer & Earn XP', 'Bookmark Question'],
    backingApis: ['/api/question-bank', '/api/question-bank/attempt', '/api/student/library'],
  },
  {
    id: 'library',
    route: '/library',
    labelAr: 'المكتبة العلمية العالمية (1900–2026) وملفات PDF',
    access: 'PUBLIC',
    primaryActions: ['Filter Books by Era/Field/Language', 'Save Book to My Library', 'Rate Book (1-5)', 'Download Free PDFs'],
    backingApis: ['/api/books', '/api/books/[id]/rate', '/api/resources', '/api/student/library'],
  },
  {
    id: 'observatory',
    route: '/observatory',
    labelAr: 'المرصد الفضائي والتلسكوبات (Hubble, JWST, Chandra, VLT, EHT)',
    access: 'PUBLIC',
    primaryActions: ['Inspect Telescope Wavelengths & Discoveries', 'Browse Verified NASA/ESA/ESO Gallery'],
    backingApis: ['/api/observatory'],
  },
  {
    id: 'scientists',
    route: '/scientists',
    labelAr: 'مكتبة العلماء والخط الزمني للعلم (1900–2026)',
    access: 'PUBLIC',
    primaryActions: ['Explore Scientist Biographies & Theories', 'Filter Timeline 1900–2026'],
    backingApis: ['/api/scientists'],
  },
  {
    id: 'lab',
    route: '/lab',
    labelAr: 'المختبر العلمي التفاعلي (12 محاكاة رياضية)',
    access: 'PUBLIC',
    primaryActions: ['Adjust Physical Variables', 'Inspect Live Graphs & Readouts', 'Save Experiment Result'],
    backingApis: ['/api/experiments/results'],
  },
  {
    id: 'whiteboard',
    route: '/whiteboard',
    labelAr: 'السبورة العلمية التفاعلية بأسلوب الأستاذ Likardo',
    access: 'PUBLIC',
    primaryActions: ['Freehand/Line/Vector Draw', 'Stamp Physics/Cosmology Diagrams', 'Export PNG'],
    backingApis: [],
  },
  {
    id: 'videos',
    route: '/videos',
    labelAr: 'دروس الفيديو المقسّمة والمشغّل الذكي',
    access: 'PUBLIC',
    primaryActions: ['Search Video Parts by Timestamp', 'Stream 206 Byte-Range Video', 'Continue Learning'],
    backingApis: ['/api/videos/search', '/api/stream/[videoId]', '/api/progress'],
  },
  {
    id: 'quizzes',
    route: '/quizzes',
    labelAr: 'الاختبارات العلمية والتصحيح التلقائي',
    access: 'PUBLIC',
    primaryActions: ['Take Timed Quiz', 'Auto-Grade & View Explanations'],
    backingApis: ['/api/quizzes', '/api/quizzes/[id]/submit'],
  },
  {
    id: 'student',
    route: '/student',
    labelAr: 'لوحة الطالب ومكتبتي العلمية وخطة الدراسة',
    access: 'STUDENT',
    primaryActions: ['View XP & Weaknesses', 'Manage My Science Library', 'Create Weekly Study Plan', 'Update Preferences'],
    backingApis: ['/api/student/dashboard', '/api/student/library', '/api/student/study-plan'],
  },
  {
    id: 'admin',
    route: '/admin',
    labelAr: 'لوحة تحكم الأستاذ Likardo (@likardo54)',
    access: 'STAFF',
    primaryActions: ['Preview-Before-Save Bulk Importer (100 clips)', 'Manage Courses/Lessons/Quizzes/Books/Questions', 'Confirm Before Delete'],
    backingApis: ['/api/admin/overview', '/api/lessons/import', '/api/upload', '/api/books', '/api/question-bank'],
  },
];
