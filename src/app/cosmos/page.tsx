import React from 'react';
import { CosmosScienceSection } from '@/components/CosmosScienceSection';
import { ProfessorCVSection } from '@/components/ProfessorCVSection';

export const metadata = {
  title: 'السيرة الذاتية وعلوم الفضاء والميكانيكا والضوء والجاذبية — الأستاذ Likardo',
  description: 'السيرة الذاتية الأكاديمية للأستاذ Likardo، أقسام الميكانيكا والفيزياء، مختبر سرعة الضوء والجاذبية، اختبار الصواب والخطأ، وأيقونات العلوم.',
};

export default function CosmosPage() {
  return (
    <div style={{ paddingBlock: '1.5rem 3rem', display: 'grid', gap: '2.5rem' }}>
      <ProfessorCVSection />
      <CosmosScienceSection />
    </div>
  );
}

