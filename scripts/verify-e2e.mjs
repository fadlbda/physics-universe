import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'http://localhost:3000';

class CookieJar {
  constructor() {
    this.cookies = new Map();
  }
  capture(res) {
    const raw = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
    for (const c of raw) {
      const [pair] = c.split(';');
      const eq = pair.indexOf('=');
      if (eq > 0) {
        const k = pair.slice(0, eq).trim();
        const v = pair.slice(eq + 1).trim();
        if (v) this.cookies.set(k, v);
        else this.cookies.delete(k);
      }
    }
  }
  header() {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
  }
  async fetch(url, opts = {}) {
    const headers = new Headers(opts.headers || {});
    const cookie = this.header();
    if (cookie) headers.set('cookie', cookie);
    const res = await fetch(`${BASE}${url}`, { ...opts, headers, redirect: 'manual' });
    this.capture(res);
    return res;
  }
}

async function run() {
  console.log('1. Testing SSR public pages & Worlds/Observatory/Scientists/QuestionBank routes...');
  const routes = [
    '/',
    '/worlds',
    '/worlds/physics',
    '/worlds/mathematics',
    '/worlds/mechanics',
    '/worlds/astronomy',
    '/question-bank',
    '/library',
    '/observatory',
    '/scientists',
    '/lab',
    '/explore',
    '/videos',
    '/courses',
    '/quizzes',
    '/whiteboard',
    '/login',
    '/register',
  ];
  for (const route of routes) {
    const t0 = Date.now();
    const res = await fetch(`${BASE}${route}`);
    const ms = Date.now() - t0;
    assert.equal(res.status, 200, `Expected 200 for ${route}, got ${res.status}`);
    const html = await res.text();
    assert.ok(html.length > 500, `Empty HTML on ${route}`);
    if (route === '/') {
      assert.ok(html.includes('Likardo'), 'Home page must display professor name Likardo');
      const visibleText = html
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ');
      assert.ok(!visibleText.includes('2050'), 'Home page must not display visible literal 2050 text');
    }
    if (ms > 3000) console.warn(`   ⚠ Slow route ${route}: ${ms}ms`);
  }
  console.log(`   ✓ All ${routes.length} routes returned HTTP 200 cleanly`);

  console.log('2. Testing RBAC protection & Student Registration...');
  const anonAdmin = await fetch(`${BASE}/api/admin/overview`);
  assert.equal(anonAdmin.status, 403, 'Anonymous must receive 403 on admin API');

  const studentJar = new CookieJar();
  const regEmail = `test.student.${Date.now()}@physicsacademy.edu`;
  const regRes = await studentJar.fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'طالب اختبار شامل',
      email: regEmail,
      password: 'TestPassword2026!',
      gradeLevel: 'جامعي',
    }),
  });
  assert.equal(regRes.status, 201, `Register failed: ${await regRes.clone().text()}`);
  const studentAdminRes = await studentJar.fetch('/api/admin/overview');
  assert.equal(studentAdminRes.status, 403, 'Student must receive 403 on admin API');
  console.log('   ✓ Student auth & RBAC 403 isolation verified');

  console.log('3. Testing 1,500 Non-Duplicate Question Bank Pagination & XP Grading...');
  const qbPage1 = await (await studentJar.fetch('/api/question-bank?page=1&limit=12')).json();
  assert.equal(qbPage1.total, 1500, `Expected exactly 1500 bank questions, got ${qbPage1.total}`);
  assert.equal(qbPage1.questions.length, 12, 'Pagination must return 12 questions per page, not all 1500');
  assert.equal(qbPage1.questions[0].correctAnswer, undefined, 'BankQuestion answers must never leak before submission');

  const firstQ = qbPage1.questions[0];
  const attemptRes = await studentJar.fetch('/api/question-bank/attempt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      questionId: firstQ.id,
      selectedAnswer: firstQ.options?.[0] || 'test',
      timeSpentSec: 25,
    }),
  });
  assert.equal(attemptRes.status, 200, 'Question bank attempt grading must return 200');
  const attemptJson = await attemptRes.json();
  assert.ok(typeof attemptJson.isCorrect === 'boolean', 'Grading must return boolean isCorrect');
  assert.ok(typeof attemptJson.correctAnswer === 'string' && attemptJson.correctAnswer.length > 0, 'Grading reveals correctAnswer after attempt');
  assert.ok(typeof attemptJson.detailedSolution === 'string', 'Grading reveals detailedSolution after attempt');
  console.log(`   ✓ 1,500 Question Bank verified (paginated 12/page, XP earned=${attemptJson.xpEarned}, level=${attemptJson.studentStats?.level})`);

  console.log('4. Testing Global Scientific Library (1900–2026 Books), Rating, Observatory & Scientists APIs...');
  const booksData = await (await fetch(`${BASE}/api/books`)).json();
  assert.ok(booksData.total >= 20, `Expected >=20 global books, got ${booksData.total}`);
  const classicBooks = await (await fetch(`${BASE}/api/books?era=CLASSIC_1900_1950`)).json();
  assert.ok(classicBooks.total >= 4, 'Expected Classic 1900–1950 books');

  const rateRes = await studentJar.fetch(`/api/books/${booksData.books[0].id}/rate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rating: 5, review: 'مرجع ممتاز للفيزياء' }),
  });
  assert.equal(rateRes.status, 200, 'Student book rating must return 200');

  const obsData = await (await fetch(`${BASE}/api/observatory`)).json();
  assert.ok(obsData.telescopes.length >= 6, 'Expected 6 telescopes in Cosmic Observatory');
  assert.ok(obsData.telescopes.some((t) => t.name.includes('Webb')), 'JWST must exist in Observatory');
  assert.ok(obsData.telescopes.some((t) => t.name.includes('Hubble')), 'Hubble must exist in Observatory');

  const sciData = await (await fetch(`${BASE}/api/scientists`)).json();
  assert.ok(sciData.scientists.length >= 12, 'Expected 12 scientists in archive');
  console.log(`   ✓ Books (${booksData.total}), Rating, Observatory (${obsData.telescopes.length} telescopes), Scientists (${sciData.scientists.length}) verified`);

  console.log('5. Testing Phase 10 Lab Experiment Save + Phase 11 My Science Library & Study Plan...');
  const expSaveRes = await studentJar.fetch('/api/experiments/results', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      experimentId: 'emfield',
      experimentTitle: 'المجالات الكهرومغناطيسية (لورنتز)',
      params: { B: 2.0, v_1e6: 10, q: 1 },
      metrics: [{ label: 'قوة لورنتز', val: '3.20 pN' }],
    }),
  });
  assert.equal(expSaveRes.status, 201, 'Saving experiment result must return 201');

  const bmRes = await studentJar.fetch('/api/student/library', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      itemType: 'BOOK',
      itemId: booksData.books[0].id,
      title: booksData.books[0].titleAr,
      subtitle: booksData.books[0].author,
      url: '/library',
    }),
  });
  assert.equal(bmRes.status, 201, 'Saving book to My Science Library must return 201');

  const noteRes = await studentJar.fetch('/api/student/library', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      kind: 'NOTE',
      title: 'ملاحظة اختبارية',
      content: 'قانون لورنتز F = q(v × B)',
    }),
  });
  assert.equal(noteRes.status, 201, 'Saving scientific note must return 201');

  const planRes = await studentJar.fetch('/api/student/study-plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      weekLabel: 'الأسبوع 1',
      goalTitle: 'إتقان الكهرومغناطيسية',
      targetMinutesPerDay: 60,
      tasks: [{ day: 'الأحد', topic: 'حل 10 مسائل', minutes: 60, done: true }],
    }),
  });
  assert.equal(planRes.status, 201, 'Saving weekly study plan must return 201');

  const myLibData = await (await studentJar.fetch('/api/student/library')).json();
  assert.ok(myLibData.bookmarks.length >= 1, 'My Science Library must persist bookmarks');
  assert.ok(myLibData.notes.length >= 1, 'My Science Library must persist notes');
  assert.ok(myLibData.experimentResults.length >= 1, 'My Science Library must persist lab results');
  assert.ok(myLibData.analytics.totalAttempts >= 1, 'Analytics must track bank question attempts');
  console.log('   ✓ Experiment Result Save, My Science Library, Notes, Weekly Study Plan & XP Analytics verified');

  console.log('6. Testing Phase 12 Unified Scientific Search Engine ("Newton")...');
  const newtonSearch = await (await fetch(`${BASE}/api/search?q=Newton`)).json();
  assert.ok(newtonSearch.totalCount >= 5, `Expected multi-entity results for Newton, got ${newtonSearch.totalCount}`);
  assert.ok(newtonSearch.scientists.length >= 1, 'Newton search must return Isaac Newton scientist');
  assert.ok(newtonSearch.experiments.length >= 1, 'Newton search must return Newton Lab simulation');
  assert.ok(newtonSearch.laws.length >= 1, 'Newton search must return Newton laws');
  assert.ok(newtonSearch.bankQuestions.length >= 1, 'Newton search must return Newton bank questions');
  console.log(`   ✓ Unified Search "Newton" returned ${newtonSearch.totalCount} cross-entity matches (Scientists, Laws, Lab, Questions, Books)`);

  console.log('7. Testing 100% Free Video 206 Streaming, WatchProgress, Quiz Auto-Grading & PDF Download...');
  const allLessonsData = await (await fetch(`${BASE}/api/lessons?limit=50`)).json();
  assert.ok(allLessonsData.lessons.every((l) => l.isFree), 'Every single lesson must be 100% free');
  const firstLesson = allLessonsData.lessons[0];
  const streamRes = await fetch(`${BASE}/api/stream/${firstLesson.video.id}?quality=720p`, {
    headers: { Range: 'bytes=0-1023' },
  });
  assert.equal(streamRes.status, 206, 'Free lesson must stream with HTTP 206 Partial Content');

  const progRes = await studentJar.fetch('/api/progress', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lessonId: firstLesson.id, positionSec: 12, durationSec: 18, incrementView: true }),
  });
  assert.equal(progRes.status, 200, 'Progress save should succeed');

  const quizzesData = await (await studentJar.fetch('/api/quizzes')).json();
  const q1 = quizzesData.quizzes[0];
  const qDetail = await (await studentJar.fetch(`/api/quizzes/${q1.id}`)).json();
  assert.equal(qDetail.quiz.questions[0].correctAnswer, undefined, 'Quiz answers must not leak');
  const submitRes = await studentJar.fetch(`/api/quizzes/${q1.id}/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      answers: { [qDetail.quiz.questions[0].id]: qDetail.quiz.questions[0].options?.[0] || '1' },
      timeTakenSec: 45,
    }),
  });
  assert.equal(submitRes.status, 200, 'Quiz auto-grading must return 200');

  const resList = await (await fetch(`${BASE}/api/resources`)).json();
  const dlRes = await fetch(`${BASE}/api/resources/${resList.resources[0].id}/download`);
  assert.equal(dlRes.status, 200, 'PDF download should return 200');
  const pdfHead = Buffer.from(await dlRes.arrayBuffer()).subarray(0, 5).toString('ascii');
  assert.equal(pdfHead, '%PDF-', 'Downloaded file must be a real PDF');
  console.log('   ✓ 206 Streaming, WatchProgress, Quiz Auto-Grading & PDF Download verified');

  console.log('8. Testing Phase 13 Professor Likardo Admin Upload, Dry-Run Preview Bulk Importer & Draft Safety...');
  const adminJar = new CookieJar();
  const adminLogin = await adminJar.fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'teacher@physicsacademy.edu', password: 'PhysicsAdmin2026!' }),
  });
  assert.equal(adminLogin.status, 200, 'Likardo admin login should succeed');

  // Dry-run preview must NOT write to DB
  const dryRunRes = await adminJar.fetch('/api/lessons/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      dryRun: true,
      publishImmediately: false,
      items: [{ titleAr: 'اختبار معاينة: الطاقة المظلمة ومعادلة فريدمان', sourceUrl: '/media/videos/sample-physics.mp4', durationSec: 300 }],
    }),
  });
  assert.equal(dryRunRes.status, 200, 'Dry-run preview must return 200');
  const dryJson = await dryRunRes.json();
  assert.equal(dryJson.dryRun, true, 'Dry-run response must confirm dryRun=true');
  assert.equal(dryJson.preview[0].willPublish, false, 'Default import must NOT auto-publish');

  // Actual save as draft (isPublished: false)
  const draftImportRes = await adminJar.fetch('/api/lessons/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      dryRun: false,
      publishImmediately: false,
      items: [{ titleAr: 'اختبار مسودة: الطاقة المظلمة ومعادلة فريدمان', sourceUrl: '/media/videos/sample-physics.mp4', durationSec: 300 }],
    }),
  });
  assert.equal(draftImportRes.status, 201, 'Draft bulk import must return 201');
  const draftJson = await draftImportRes.json();
  assert.equal(draftJson.imported[0].isPublished, false, 'Imported lesson must be saved as unpublished draft by default');

  // Cleanup draft lesson
  const cleanRes = await adminJar.fetch(`/api/lessons/${draftJson.imported[0].id}`, { method: 'DELETE' });
  assert.equal(cleanRes.status, 200, 'Cleanup of draft lesson should succeed');

  // Real MP4 upload check
  const sampleMp4 = fs.readFileSync(path.resolve(process.cwd(), 'storage/videos/quantum-intro-360p.mp4'));
  const fd = new FormData();
  fd.append('file', new Blob([sampleMp4], { type: 'video/mp4' }), 'e2e-upload-test.mp4');
  fd.append('kind', 'video');
  const uploadRes = await adminJar.fetch('/api/upload', { method: 'POST', body: fd });
  assert.equal(uploadRes.status, 201, 'MP4 upload should return 201');
  console.log('   ✓ Admin Dry-Run Preview Report, Draft Safety (isPublished=false), Upload & Cleanup verified');

  console.log('\nALL 8 COMPREHENSIVE E2E SUITES (17-POINT ACCEPTANCE) PASSED! ✅');
}

run().catch((err) => {
  console.error('E2E TEST FAILED:', err);
  process.exit(1);
});
