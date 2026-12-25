import React from 'react';
import { SettingsPanel } from '@/components/SettingsPanel';

export const metadata = {
  title: 'الإعدادات — PHYSICS UNIVERSE',
  description: 'إعدادات المظهر واللغة والقراءة ومشغّل الشروحات والحساب في منصة PHYSICS UNIVERSE.',
};

export default function SettingsPage() {
  return (
    <section className="section">
      <div className="container">
        <SettingsPanel />
      </div>
    </section>
  );
}
