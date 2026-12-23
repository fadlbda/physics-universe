import React from 'react';
import { ScientificWhiteboard } from '@/components/ScientificWhiteboard';

export const metadata = {
  title: 'سبورة الفيزياء والرسم العلمي — الأستاذ Likardo | PHYSICS UNIVERSE',
  description:
    'سبورة تفاعلية مستوحاة من أسلوب الأستاذ Likardo (@likardo54) للرسم العلمي التوضيحي وكتابة المعادلات الفيزيائية والرياضية وحفظها كصور.',
};

export default function WhiteboardPage() {
  return (
    <section className="section">
      <div className="container" style={{ display: 'grid', gap: 20 }}>
        <div>
          <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
            LIKARDO SCIENTIFIC STUDIO • السبورة والرسم العلمي
          </span>
          <h1 className="section-title">السبورة التفاعلية للفيزياء والرياضيات والرسم العلمي</h1>
          <p className="section-sub">
            مستوحاة مباشرة من أسلوب الأستاذ Likardo (@likardo54) الذي يجمع بين فن الرسم التوضيحي واشتقاق المعادلات على السبورة.
          </p>
        </div>

        <ScientificWhiteboard />
      </div>
    </section>
  );
}
