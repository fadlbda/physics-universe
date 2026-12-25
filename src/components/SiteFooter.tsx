'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, Phone, Send } from 'lucide-react';
import { PlanetIcon } from './PhysicsIcons';

export function SiteFooter() {
  return (
    <footer
      style={{
        borderBlockStart: '1px solid var(--border-subtle)',
        background: 'var(--bg-secondary)',
        paddingBlock: '40px 28px',
        marginBlockStart: 48,
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 32,
            marginBlockEnd: 32,
          }}
        >
          <div>
            <div className="brand-lockup" style={{ marginBlockEnd: 12 }}>
              <span className="brand-emblem" aria-hidden="true">
                <PlanetIcon size={24} />
              </span>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.05rem', letterSpacing: '0.02em' }}>
                  PHYSICS UNIVERSE
                </div>
                <div className="mono text-gold" style={{ fontSize: '0.72rem' }}>
                  عالم الفيزياء • الأستاذ Likardo
                </div>
              </div>
            </div>
            <p className="text-muted" style={{ fontSize: '0.88rem', maxInlineSize: '36ch', lineHeight: 1.75 }}>
              منصة PHYSICS UNIVERSE العلمية المجانية بإشراف الأستاذ Likardo للفيزياء والميكانيكا والرياضيات والفلك — تضم 1,500 سؤال علمي، مكتبة كتب 1900–2026، مرصداً فضائياً، ومختبراً من 13 محاكاة تفاعلية.
            </p>
          </div>

          <div>
            <h3 style={{ fontSize: '0.96rem', marginBlockEnd: 12 }}>أقسام المنصة العلمية</h3>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              <li><Link href="/worlds">العوالم العلمية الأربعة (42 فرعاً)</Link></li>
              <li><Link href="/question-bank">بنك الأسئلة العلمي (1,500 سؤال + XP)</Link></li>
              <li><Link href="/library">المكتبة العالمية للكتب العلمية (1900–2026)</Link></li>
              <li><Link href="/observatory">المرصد الفضائي والتلسكوبات (NASA/ESA/ESO)</Link></li>
              <li><Link href="/scientists">مكتبة العلماء والخط الزمني للعلوم</Link></li>
              <li><Link href="/lab">المختبر العلمي التفاعلي (13 محاكاة)</Link></li>
              <li><Link href="/videos">الفيديوهات المقسّمة ومحرك البحث</Link></li>
              <li><Link href="/quizzes">الاختبارات والتقييم الذكي</Link></li>
              <li><Link href="/settings">إعدادات الموقع والتجربة الشخصية</Link></li>
            </ul>
          </div>

          <div>
            <h3 style={{ fontSize: '0.96rem', marginBlockEnd: 12 }}>التواصل الأكاديمي</h3>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Mail size={15} className="text-gold" aria-hidden="true" />
                <span className="mono">teacher@physicsacademy.edu</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Phone size={15} className="text-gold" aria-hidden="true" />
                <span className="mono" dir="ltr">+90 555 123 4567</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Send size={15} className="text-gold" aria-hidden="true" />
                <a href="https://www.tiktok.com/@likardo54" target="_blank" rel="noopener noreferrer" className="mono text-gold">
                  TikTok: @likardo54
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div
          style={{
            borderBlockStart: '1px solid var(--border-subtle)',
            paddingBlockStart: 18,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 12,
            color: 'var(--text-muted)',
            fontSize: '0.82rem',
          }}
        >
          <span>© {new Date().getFullYear()} PHYSICS UNIVERSE — الأستاذ Likardo. مجاني 100% للجميع.</span>
          <span className="mono">c = 299,792,458 m/s • G = 6.67430×10⁻¹¹ • iℏ ∂ψ/∂t = Ĥψ</span>
        </div>
      </div>
    </footer>
  );
}
