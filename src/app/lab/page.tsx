import React from 'react';
import { VirtualScienceLab } from '@/components/VirtualScienceLab';

export const metadata = {
  title: 'المختبر العلمي التفاعلي (13 محاكاة رياضية) — PHYSICS UNIVERSE',
  description:
    'مختبر افتراضي لتجربة السقوط الحر، المقذوفات، قوانين نيوتن، البندول، التصادمات، المدارات الكوكبية، الموجات، الدوائر الكهربائية، المجالات الكهرومغناطيسية، الديناميكا الحرارية، البصريات والعدسات، والحركة التوافقية البسيطة.',
};

export default function LabPage() {
  return (
    <section className="section">
      <div className="container" style={{ display: 'grid', gap: 24 }}>
        <div>
          <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
            VIRTUAL SCIENCE LAB • المختبر العلمي التفاعلي
          </span>
          <h1 className="section-title">المختبر الفيزيائي والميكانيكي التفاعلي</h1>
          <p className="section-sub">
            جرّب المعادلات الفيزيائية عملياً، غيّر المتغيرات وشاهد التغيرات الرياضية والرسوم البيانية الفورية مع توضيح افتراضات وحدود كل نموذج.
          </p>
        </div>

        <VirtualScienceLab />
      </div>
    </section>
  );
}
