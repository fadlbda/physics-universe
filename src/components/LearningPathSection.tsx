'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Clock, Layers, Play } from 'lucide-react';
import { formatDuration } from '@/lib/format';

export interface PathLessonItem {
  id: string;
  titleAr: string;
  difficulty: string;
  durationSec: number;
  course: { titleAr: string; slug: string };
  unit: { titleAr: string };
}

const LEVELS = [
  {
    key: 'BEGINNER',
    code: 'LEVEL 01',
    en: 'FOUNDATION',
    ar: 'المستوى الأساسي',
    summary: 'بناء الأساس العلمي المتين قبل الانتقال إلى المعادلات المتقدمة.',
    topics: ['المفاهيم الأولية', 'وحدات القياس (SI)', 'الكميات الفيزيائية', 'أساسيات الرياضيات', 'المبادئ العلمية'],
  },
  {
    key: 'INTERMEDIATE',
    code: 'LEVEL 02',
    en: 'INTERMEDIATE',
    ar: 'المستوى المتوسط',
    summary: 'تطبيق قوانين الحركة والقوة والطاقة في مسائل الميكانيكا والفيزياء.',
    topics: ['الحركة والسرعة', 'القوة والكتلة', 'الطاقة والشغل', 'قوانين نيوتن', 'المعادلات الرياضية', 'الميكانيكا الأساسية'],
  },
  {
    key: 'ADVANCED',
    code: 'LEVEL 03',
    en: 'ADVANCED',
    ar: 'المستوى المتقدم',
    summary: 'التعمق في الديناميكا، المجالات الكهرومغناطيسية، الموجات، والتحليل الرياضي.',
    topics: ['الديناميكا التحليلية', 'الكهرباء والمغناطيسية', 'الموجات والبصريات', 'التفاضل والتكامل', 'التطبيقات الميكانيكية'],
  },
  {
    key: 'EXPERT',
    code: 'LEVEL 04',
    en: 'EXPERT',
    ar: 'المستوى العميق والمتخصص',
    summary: 'أعمق نظريات الفيزياء الحديثة والمعادلات التفاضلية والمسائل المركبة.',
    topics: ['النسبية الخاصة والعامة', 'ميكانيكا الكم', 'الديناميكا الحرارية المتقدمة', 'المعادلات التفاضلية', 'التحليل الرياضي', 'المسائل العلمية المركبة'],
  },
];

export function LearningPathSection({ lessons }: { lessons: PathLessonItem[] }) {
  const [selectedLevel, setSelectedLevel] = useState<string>('ALL');

  const visibleLevels = selectedLevel === 'ALL' ? LEVELS : LEVELS.filter((l) => l.key === selectedLevel);

  return (
    <section className="section" id="learning-path">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
              <Layers size={14} aria-hidden="true" />
              <span>SCIENCE LEARNING PATH • نظام مستويات التعلم</span>
            </span>
            <h2 className="section-title">مسار التعلم العلمي المتدرّج (4 مستويات مضبوطة من الأستاذ)</h2>
            <p className="section-sub">
              لا تُعرض الدروس بشكل عشوائي؛ كل درس مرتبط بمستوى صعوبة يحدده الأستاذ Likardo فعلياً من لوحة التحكم لضمان التدرّج الأكاديمي الصحيح.
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button
              type="button"
              className={`btn btn-sm ${selectedLevel === 'ALL' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setSelectedLevel('ALL')}
            >
              كل المستويات
            </button>
            {LEVELS.map((lv) => (
              <button
                key={lv.key}
                type="button"
                className={`btn btn-sm ${selectedLevel === lv.key ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setSelectedLevel(lv.key)}
              >
                {lv.code}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gap: 20 }}>
          {visibleLevels.map((lv) => {
            const matchedLessons = lessons.filter((item) => item.difficulty.toUpperCase() === lv.key);
            return (
              <article
                key={lv.key}
                className="glass-card"
                style={{ padding: 24, display: 'grid', gap: 18 }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{ display: 'grid', gap: 6 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                      <span className="badge badge-gold mono">{lv.code} — {lv.en}</span>
                      <span className="badge">{matchedLessons.length} دروس مصنّفة في قاعدة البيانات</span>
                    </div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{lv.ar}</h3>
                    <p className="text-muted" style={{ fontSize: '0.9rem' }}>{lv.summary}</p>
                  </div>
                </div>

                {/* Core Topics Checklist */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {lv.topics.map((topic) => (
                    <span
                      key={topic}
                      className="glass-panel"
                      style={{
                        padding: '6px 12px',
                        fontSize: '0.82rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <CheckCircle2 size={14} style={{ color: 'var(--gold)', flexShrink: 0 }} aria-hidden="true" />
                      <span>{topic}</span>
                    </span>
                  ))}
                </div>

                {/* Actual Database Lessons Assigned by Teacher to This Level */}
                {matchedLessons.length > 0 ? (
                  <div className="grid-3">
                    {matchedLessons.map((lesson) => (
                      <Link
                        key={lesson.id}
                        href={`/lessons/${lesson.id}`}
                        className="glass-panel"
                        style={{
                          padding: 14,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        <span className="text-muted" style={{ fontSize: '0.76rem' }}>{lesson.course.titleAr}</span>
                        <strong style={{ fontSize: '0.92rem', lineHeight: 1.45, color: 'var(--text-primary)' }}>
                          {lesson.titleAr}
                        </strong>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBlockStart: 'auto', paddingBlockStart: 6, fontSize: '0.78rem', color: 'var(--gold)' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)' }}>
                            <Clock size={13} aria-hidden="true" /> {formatDuration(lesson.durationSec)}
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
                            <Play size={13} aria-hidden="true" /> ابدأ الدرس
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="glass-panel" style={{ padding: 16, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <span className="text-muted" style={{ fontSize: '0.88rem' }}>
                      لا توجد دروس مسندة إلى {lv.code} حالياً — يستطيع الأستاذ Likardo إسناد أي درس لهذا المستوى من لوحة التحكم.
                    </span>
                    <Link href="/courses" className="btn btn-secondary btn-sm">
                      <span>تصفح الدورات</span>
                      <ArrowLeft size={15} aria-hidden="true" />
                    </Link>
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
