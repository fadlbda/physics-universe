'use client';

import React from 'react';
import Link from 'next/link';
import {
  Bell,
  BookOpen,
  ClipboardCheck,
  Eye,
  Gauge,
  Globe,
  HelpCircle,
  Monitor,
  Moon,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
  Type,
  User,
  Video,
} from 'lucide-react';
import { ColorSchemePref, FontSizePref, useApp } from './AppProvider';
import { Locale } from '@/lib/i18n';

export function SettingsPanel({ compact = false }: { compact?: boolean }) {
  const { user, locale, setLocale, prefs, updatePrefs, notify } = useApp();
  const isStaff = user && (user.role === 'ADMIN' || user.role === 'TEACHER');

  const handleReset = () => {
    setLocale('ar');
    updatePrefs({
      colorScheme: 'dark',
      fontSize: 'normal',
      reducedMotion: false,
      highContrast: false,
      notificationsEnabled: true,
      defaultPlaybackRate: 1,
      defaultVideoQuality: '1080p',
    });
    notify('تمت استعادة الإعدادات الافتراضية بنجاح', 'success');
  };

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      {!compact && (
        <div className="section-header" style={{ marginBlockEnd: 0 }}>
          <div>
            <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
              <Settings size={14} aria-hidden="true" />
              <span>مركز الإعدادات المخصّص • SETTINGS CENTER</span>
            </span>
            <h1 className="section-title">إعدادات الموقع والتجربة الشخصية</h1>
            <p className="section-sub">
              تحكم بالمظهر واللغة والقراءة ومشغّل الشروحات وإعدادات حسابك من مكان واحد مقسّم ومنظّم.
            </p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleReset}>
            <RotateCcw size={16} aria-hidden="true" />
            <span>استعادة الافتراضي</span>
          </button>
        </div>
      )}

      <div className="grid-2">
        {/* Card 1: Theme & Language */}
        <article className="glass-card" style={{ padding: 20, display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="sci-card-icon-wrap" aria-hidden="true">
                <Sun size={20} />
              </span>
              <div>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>المظهر واللغة</h3>
                <p className="text-muted" style={{ fontSize: '0.82rem' }}>
                  اختر وضع الألوان المريح ولغة الواجهة
                </p>
              </div>
            </div>
            <span className="badge badge-gold mono">01</span>
          </div>

          <div style={{ display: 'grid', gap: 8 }}>
            <span className="text-secondary" style={{ fontSize: '0.84rem', fontWeight: 700 }}>
              وضع الألوان
            </span>
            <div className="settings-option-row">
              {(
                [
                  { id: 'dark', label: 'ليلي', icon: Moon },
                  { id: 'light', label: 'نهاري', icon: Sun },
                  { id: 'system', label: 'تلقائي', icon: Monitor },
                ] as Array<{ id: ColorSchemePref; label: string; icon: React.ComponentType<{ size?: number }> }>
              ).map((item) => {
                const Icon = item.icon;
                const active = prefs.colorScheme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`btn btn-sm ${active ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => {
                      updatePrefs({ colorScheme: item.id });
                      notify(`تم تفعيل الوضع: ${item.label}`, 'info');
                    }}
                  >
                    <Icon size={15} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'grid', gap: 8 }}>
            <span className="text-secondary" style={{ fontSize: '0.84rem', fontWeight: 700 }}>
              لغة المنصة
            </span>
            <div className="settings-option-row">
              {(
                [
                  { id: 'ar', label: 'العربية (AR)' },
                  { id: 'en', label: 'English (EN)' },
                  { id: 'tr', label: 'Türkçe (TR)' },
                ] as Array<{ id: Locale; label: string }>
              ).map((item) => {
                const active = locale === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`btn btn-sm ${active ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => {
                      setLocale(item.id);
                      notify(`تم تغيير اللغة إلى ${item.label}`, 'info');
                    }}
                  >
                    <Globe size={15} aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </article>

        {/* Card 2: Reading & Accessibility */}
        <article className="glass-card" style={{ padding: 20, display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="sci-card-icon-wrap" style={{ color: 'var(--cyan-2050)' }} aria-hidden="true">
                <Type size={20} />
              </span>
              <div>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>القراءة وإمكانية الوصول</h3>
                <p className="text-muted" style={{ fontSize: '0.82rem' }}>
                  حجم الخط، التباين العالي، وحركة الرسوم
                </p>
              </div>
            </div>
            <span className="badge badge-cyan mono">02</span>
          </div>

          <div style={{ display: 'grid', gap: 8 }}>
            <span className="text-secondary" style={{ fontSize: '0.84rem', fontWeight: 700 }}>
              حجم النص
            </span>
            <div className="settings-option-row">
              {(
                [
                  { id: 'normal', label: 'عادي' },
                  { id: 'large', label: 'كبير' },
                  { id: 'xl', label: 'كبير جداً' },
                ] as Array<{ id: FontSizePref; label: string }>
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`btn btn-sm ${prefs.fontSize === item.id ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => {
                    updatePrefs({ fontSize: item.id });
                    notify(`تم ضبط حجم الخط: ${item.label}`, 'info');
                  }}
                >
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
            <button
              type="button"
              className={`btn btn-sm ${prefs.highContrast ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => {
                updatePrefs({ highContrast: !prefs.highContrast });
                notify(prefs.highContrast ? 'تم إيقاف التباين العالي' : 'تم تفعيل التباين العالي', 'info');
              }}
            >
              <Eye size={15} aria-hidden="true" />
              <span>تباين عالٍ: {prefs.highContrast ? 'مفعّل' : 'إيقاف'}</span>
            </button>
            <button
              type="button"
              className={`btn btn-sm ${prefs.reducedMotion ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => {
                updatePrefs({ reducedMotion: !prefs.reducedMotion });
                notify(prefs.reducedMotion ? 'تم تفعيل الحركة الكاملة' : 'تم تفعيل تقليل الحركة', 'info');
              }}
            >
              <Sparkles size={15} aria-hidden="true" />
              <span>تقليل الحركة: {prefs.reducedMotion ? 'مفعّل' : 'إيقاف'}</span>
            </button>
          </div>
        </article>

        {/* Card 3: Video Player & Notifications */}
        <article className="glass-card" style={{ padding: 20, display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="sci-card-icon-wrap" style={{ color: 'var(--aurora-teal)' }} aria-hidden="true">
                <Sliders size={20} />
              </span>
              <div>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>مشغّل الشروحات والتنبيهات</h3>
                <p className="text-muted" style={{ fontSize: '0.82rem' }}>
                  الجودة الافتراضية وسرعة تشغيل الدروس
                </p>
              </div>
            </div>
            <span className="badge badge-green mono">03</span>
          </div>

          <div style={{ display: 'grid', gap: 8 }}>
            <span className="text-secondary" style={{ fontSize: '0.84rem', fontWeight: 700 }}>
              جودة الفيديو الافتراضية
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }}>
              {(['360p', '480p', '720p', '1080p'] as const).map((q) => (
                <button
                  key={q}
                  type="button"
                  className={`btn btn-sm mono ${prefs.defaultVideoQuality === q ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => {
                    updatePrefs({ defaultVideoQuality: q });
                    notify(`الجودة الافتراضية: ${q}`, 'info');
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                const rates = [1, 1.25, 1.5, 2];
                const next = rates[(rates.indexOf(prefs.defaultPlaybackRate) + 1) % rates.length];
                updatePrefs({ defaultPlaybackRate: next });
                notify(`سرعة التشغيل الافتراضية: ${next}x`, 'info');
              }}
            >
              <Gauge size={15} aria-hidden="true" />
              <span>السرعة: {prefs.defaultPlaybackRate}x</span>
            </button>
            <button
              type="button"
              className={`btn btn-sm ${prefs.notificationsEnabled ? 'btn-secondary' : 'btn-ghost'}`}
              onClick={() => {
                updatePrefs({ notificationsEnabled: !prefs.notificationsEnabled });
                notify(prefs.notificationsEnabled ? 'تم كتم التنبيهات' : 'تم تفعيل التنبيهات', 'info');
              }}
            >
              <Bell size={15} aria-hidden="true" />
              <span>التنبيهات: {prefs.notificationsEnabled ? 'مفعّلة' : 'مغلقة'}</span>
            </button>
          </div>
        </article>

        {/* Card 4: Account & Separated Modules */}
        <article className="glass-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="sci-card-icon-wrap" style={{ color: 'var(--violet-2050)' }} aria-hidden="true">
                <User size={20} />
              </span>
              <div>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>الحساب والأقسام المستقلة</h3>
                <p className="text-muted" style={{ fontSize: '0.82rem' }}>
                  الدخول السريع للوحات وبنك الأسئلة والاختبارات
                </p>
              </div>
            </div>
            <span className="badge badge-purple mono">04</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
            <Link href={user ? '/student' : '/login'} className="btn btn-secondary btn-sm">
              <User size={15} aria-hidden="true" />
              <span>{user ? 'لوحة الطالب' : 'تسجيل الدخول'}</span>
            </Link>
            {isStaff ? (
              <Link href="/admin" className="btn btn-primary btn-sm">
                <ShieldCheck size={15} aria-hidden="true" />
                <span>لوحة الأستاذ</span>
              </Link>
            ) : (
              <Link href="/videos" className="btn btn-outline btn-sm">
                <Video size={15} aria-hidden="true" />
                <span>كل الشروحات</span>
              </Link>
            )}
            <Link href="/question-bank" className="btn btn-outline btn-sm">
              <HelpCircle size={15} aria-hidden="true" />
              <span>بنك الأسئلة</span>
            </Link>
            <Link href="/quizzes" className="btn btn-outline btn-sm">
              <ClipboardCheck size={15} aria-hidden="true" />
              <span>قسم الاختبارات</span>
            </Link>
          </div>

          {compact && (
            <div style={{ display: 'flex', gap: 8, marginBlockStart: 'auto' }}>
              <Link href="/settings" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                <Settings size={15} aria-hidden="true" />
                <span>فتح صفحة الإعدادات الكاملة</span>
              </Link>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleReset} aria-label="استعادة الافتراضي">
                <RotateCcw size={15} aria-hidden="true" />
              </button>
            </div>
          )}

          {!compact && (
            <Link href="/library" className="btn btn-secondary btn-sm">
              <BookOpen size={15} aria-hidden="true" />
              <span>الانتقال إلى المكتبة العلمية</span>
            </Link>
          )}
        </article>
      </div>
    </div>
  );
}
