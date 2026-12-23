'use client';

import React from 'react';
import Link from 'next/link';
import { Award, BookOpen, Compass, ExternalLink, Globe, GraduationCap, Mail, PenTool, Sparkles } from 'lucide-react';
import { Axis3DIcon, MechanicalGearsIcon, PlanetOrbitIcon, QuantumAtomIcon } from './PhysicsIcons';

const CV_TIMELINE = [
  {
    period: 'الهوية العلمية والفنية (@likardo54)',
    title: 'رسام علمي • فيزيائي رياضي • باحث في الفيزياء النظرية وميكانيكا الكم',
    detail:
      'أسلوب فريد يجمع بين الرسم التوضيحي والكتابة اليدوية للمعادلات على السبورة لتقريب أعمق المفاهيم: فضاءات هيلبرت، ميكانيكا الكم، والتحليل الفيزيائي الرياضي.',
  },
  {
    period: 'سلسلة المواضيع الكونية والفلكية',
    title: 'الطاقة المظلمة والمادة المظلمة، ودقة الكواكب والفيزياء الفلكية',
    detail:
      'تقديم سلاسل علمية متسلسلة (الجزء 1، الجزء 2...) حول الطاقة والمادة المظلمة، سرعة الضوء (299,792,458 m/s)، سرعة الجاذبية، والتمييز العلمي بين الفيزياء الفلكية والخرافة.',
  },
  {
    period: 'التعليم الرقمي المجاني',
    title: 'تأسيس منصة PHYSICS UNIVERSE — أكاديمية الفيزياء المجانية',
    detail:
      'منصة علمية متقدمة ومجانية 100% تقسّم كل درس وفيديو إلى أجزاء شرح واضحة مع محرك بحث فوري، مختبر بـ 9 محاكيات، وسبورة رسم علمي تفاعلية.',
  },
];

const RESEARCH_AREAS = [
  { icon: QuantumAtomIcon, label: 'ميكانيكا الكم والفيزياء النظرية' },
  { icon: PlanetOrbitIcon, label: 'الطاقة والمادة المظلمة وعلم الكونيات' },
  { icon: MechanicalGearsIcon, label: 'الميكانيكا التحليلية والتروس والعزم' },
  { icon: Axis3DIcon, label: 'التحليل الفيزيائي الرياضي والرسم العلمي' },
];

export function ProfessorCVSection({
  teacherName = 'الأستاذ Likardo',
  photoUrl = '/images/professor.jpg',
}: {
  teacherName?: string;
  photoUrl?: string;
}) {
  return (
    <section className="section-tight" id="professor-cv">
      <div className="container">
        <div className="glass-card" style={{ padding: 'clamp(20px, 3vw, 36px)', display: 'grid', gap: 24 }}>
          <div className="professor-grid">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  inlineSize: 'min(270px, 100%)',
                  aspectRatio: '1 / 1',
                  borderRadius: 6,
                  overflow: 'hidden',
                  border: '2px solid var(--gold)',
                }}
              >
                <img
                  src={photoUrl}
                  alt={teacherName}
                  style={{ inlineSize: '100%', blockSize: '100%', objectFit: 'cover' }}
                />
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
                <span className="badge badge-gold mono">@likardo54 • 14.2K+</span>
                <span className="badge badge-green">مجاني 100%</span>
                <span className="badge">
                  <Globe size={12} aria-hidden="true" /> AR • TR • EN
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gap: 14, minInlineSize: 0 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <span className="badge badge-gold">
                  <GraduationCap size={14} aria-hidden="true" /> السيرة الذاتية الأكاديمية (CV)
                </span>
                <span className="badge">
                  <Sparkles size={13} aria-hidden="true" /> رسام + فيزيائي رياضي
                </span>
              </div>

              <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.25rem)', fontWeight: 800 }}>
                {teacherName}
              </h2>

              <p className="text-gold" style={{ fontWeight: 700, fontSize: '1rem' }}>
                رسام علمي • فيزيائي رياضي • باحث في الفيزياء النظرية وميكانيكا الكم ومحلل فيزيائي رياضي
              </p>

              <p className="text-secondary" style={{ lineHeight: 1.85, fontSize: '0.95rem' }}>
                يجمع <strong>{teacherName}</strong> (<span className="mono text-gold">@likardo54</span>) بين دقة التحليل الفيزيائي الرياضي على السبورة وموهبة الرسم العلمي التوضيحي، لتقديم سلاسل معمّقة ومبسّطة حول <strong>الطاقة المظلمة والمادة المظلمة</strong>، <strong>ميكانيكا الكم</strong>، <strong>دقة الكواكب والجاذبية والضوء</strong>، و<strong>الميكانيكا التحليلية</strong> — مقسّمة لأجزاء شرح واضحة ومتاحة مجاناً للجميع.
              </p>

              <div className="grid-2" style={{ gap: 10 }}>
                {RESEARCH_AREAS.map((area) => {
                  const Icon = area.icon;
                  return (
                    <div
                      key={area.label}
                      className="glass-panel"
                      style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}
                    >
                      <Icon size={24} />
                      <span style={{ fontSize: '0.86rem', fontWeight: 700 }}>{area.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div style={{ borderBlockStart: '1px solid var(--border-subtle)', paddingBlockStart: 20 }}>
            <h3 style={{ fontSize: '1.12rem', marginBlockEnd: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Award size={18} className="text-gold" aria-hidden="true" />
              <span>المسار العلمي وأسلوب الشرح في السيرة الذاتية</span>
            </h3>
            <div className="grid-3">
              {CV_TIMELINE.map((item) => (
                <div key={item.title} className="glass-panel" style={{ padding: 16, display: 'grid', gap: 8 }}>
                  <span className="badge badge-gold" style={{ justifySelf: 'start' }}>{item.period}</span>
                  <h4 style={{ fontSize: '0.96rem', fontWeight: 800 }}>{item.title}</h4>
                  <p className="text-muted" style={{ fontSize: '0.86rem', lineHeight: 1.75 }}>{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between', borderBlockStart: '1px solid var(--border-subtle)', paddingBlockStart: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <Link href="/whiteboard" className="btn btn-primary btn-sm">
                <PenTool size={15} aria-hidden="true" /> سبورة الأستاذ Likardo للرسم العلمي
              </Link>
              <a href="https://www.tiktok.com/@likardo54" target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                <ExternalLink size={15} aria-hidden="true" /> حساب تيك توك @likardo54
              </a>
              <a href="#branches-map" className="btn btn-ghost btn-sm">
                <BookOpen size={15} aria-hidden="true" /> أقسام الميكانيكا والفيزياء
              </a>
              <a href="#light-gravity-lab" className="btn btn-ghost btn-sm">
                <Compass size={15} aria-hidden="true" /> مختبر الضوء والجاذبية
              </a>
              <a href="#contact-section" className="btn btn-ghost btn-sm">
                <Mail size={15} aria-hidden="true" /> تواصل
              </a>
            </div>
            <span className="mono text-muted" style={{ fontSize: '0.8rem' }}>
              c = 299,792,458 m/s • H² = (8πG/3)ρ + Λc²/3
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
