import React from 'react';
import { VideoPartsSearchHub } from '@/components/VideoPartsSearchHub';

export const metadata = {
  title: 'قسم الفيديوهات وأجزاء الشرح — أكاديمية الفيزياء مع الأستاذ Likardo',
  description: 'ابحث في جميع فيديوهات الأستاذ Likardo وأجزاء الشرح المقسّمة والوصول المباشر إلى كل فكرة ومعادلة مجاناً 100%.',
};

export default function VideosPage() {
  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="badge badge-purple" style={{ marginBlockEnd: '0.5rem' }}>
              مكتبة الشرح المرئي — الأستاذ Likardo
            </span>
            <h1 className="section-title">قسم الفيديوهات المقسّمة ومحرك بحث أجزاء الشرح</h1>
            <p className="section-sub">
              جميع الفيديوهات مرتبة ومقسمة إلى أجزاء شرح واضحة — ابحث بأي عنوان أو قانون للوصول الفوري إلى الجزء المطلوب ومشاهدته مجاناً بالكامل.
            </p>
          </div>
        </div>

        <VideoPartsSearchHub />
      </div>
    </section>
  );
}
