'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark, ExternalLink, Globe, Orbit, Radio, Sparkles, Telescope as TelescopeIcon } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { SecondaryButton } from '@/components/ui/Buttons';

interface TelescopeRecord {
  id: string;
  slug: string;
  name: string;
  nameAr: string;
  type: string;
  agency: string;
  launchYear: number;
  observationType: string;
  wavelengths: string;
  imageUrl: string;
  technicalSpec: string;
  howItWorks: string;
  discoveries: string[];
  gallery: Array<{ title: string; source: string; url: string }>;
  sourceUrl: string;
  sourceName: string;
  lastUpdated: string;
}

interface ContentSourceRecord {
  id: string;
  name: string;
  url: string;
  licenseNote: string;
}

export default function ObservatoryPage() {
  const { user, notify } = useApp();
  const [telescopes, setTelescopes] = useState<TelescopeRecord[]>([]);
  const [sources, setSources] = useState<ContentSourceRecord[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'SPACE' | 'GROUND'>('ALL');
  const [loading, setLoading] = useState(true);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch('/api/observatory')
      .then((r) => r.json())
      .then((data) => {
        setTelescopes(data.telescopes || []);
        setSources(data.sources || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = telescopes.filter((t) => filter === 'ALL' || t.type === filter);

  const saveGalleryItem = async (title: string, source: string, url: string, id: string) => {
    if (!user) {
      notify('سجّل الدخول لحفظ الصور والاكتشافات الفلكية في مكتبتك', 'info');
      return;
    }
    const res = await fetch('/api/student/library', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        itemType: 'IMAGE',
        itemId: id,
        title,
        subtitle: source,
        url,
      }),
    });
    if (res.ok) notify(`حُفظ «${title}» في مكتبتك العلمية`, 'success');
  };

  return (
    <section className="section">
      <div className="container" style={{ display: 'grid', gap: 28 }}>
        {/* Header */}
        <div className="glass-card" style={{ padding: 26, display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <span className="badge badge-gold">
              <Sparkles size={13} aria-hidden="true" /> COSMIC OBSERVATORY • المرصد الفضائي والتلسكوبات العالمية
            </span>
            <Link href="/worlds/astronomy" className="btn btn-secondary btn-sm">
              عالم الفلك والكونيات
            </Link>
          </div>
          <h1 className="section-title" style={{ margin: 0 }}>
            التلسكوبات الفضائية والمراصد الأرضية الموثّقة
          </h1>
          <p className="section-sub" style={{ margin: 0 }}>
            استكشف تلسكوب جيمس ويب وهابل ومرصد شاندرا للأشعة السينية والتلسكوب العملاق ESO VLT وتلسكوب أفق الحدث EHT ومصفوفة ALMA — ببيانات تقنية موثّقة من NASA وESA وESO مع روابط المصادر الرسمية وتواريخ التحديث.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[
              { id: 'ALL', label: `جميع المراصد (${telescopes.length})` },
              { id: 'SPACE', label: 'تلسكوبات فضائية (Space)' },
              { id: 'GROUND', label: 'مراصد أرضية (Ground)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`btn btn-sm ${filter === tab.id ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setFilter(tab.id as 'ALL' | 'SPACE' | 'GROUND')}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Telescopes Grid */}
        {loading ? (
          <div className="glass-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            جارٍ تحميل بيانات المراصد الفلكية...
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 22 }}>
            {filtered.map((t) => (
              <article key={t.id} className="glass-card" style={{ padding: 24, display: 'grid', gap: 18 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20, alignItems: 'start' }}>
                  {/* Authentic Official Image with Graceful Fallback */}
                  <div
                    style={{
                      borderRadius: 14,
                      overflow: 'hidden',
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-secondary)',
                      aspectRatio: '16 / 10',
                      display: 'grid',
                      placeItems: 'center',
                      position: 'relative',
                    }}
                  >
                    {!brokenImages[t.id] && t.imageUrl ? (
                      <img
                        src={t.imageUrl}
                        alt={`${t.nameAr} — ${t.agency}`}
                        loading="lazy"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={() => setBrokenImages((prev) => ({ ...prev, [t.id]: true }))}
                      />
                    ) : (
                      <div style={{ textAlign: 'center', padding: 20, display: 'grid', gap: 8, justifyItems: 'center' }}>
                        {t.type === 'SPACE' ? (
                          <Orbit size={42} className="text-gold" aria-hidden="true" />
                        ) : (
                          <Radio size={42} className="text-gold" aria-hidden="true" />
                        )}
                        <div className="mono text-gold" style={{ fontWeight: 700 }}>{t.name}</div>
                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>{t.agency} • {t.launchYear}</div>
                      </div>
                    )}
                    <span
                      className="badge badge-gold mono"
                      style={{ position: 'absolute', insetBlockStart: 12, insetInlineStart: 12 }}
                    >
                      {t.type === 'SPACE' ? 'فضائي' : 'أرضي'} • {t.launchYear}
                    </span>
                  </div>

                  {/* Core Technical Specs */}
                  <div style={{ display: 'grid', gap: 12 }}>
                    <div>
                      <h2 style={{ fontSize: '1.3rem', margin: 0 }}>{t.nameAr}</h2>
                      <div className="mono text-muted" style={{ fontSize: '0.82rem', marginBlockStart: 3 }} dir="ltr">
                        {t.name} — {t.agency}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      <span className="badge badge-cyan">{t.observationType}</span>
                      <span className="badge badge-emerald mono">{t.wavelengths}</span>
                    </div>

                    <div className="glass-panel" style={{ padding: 14, display: 'grid', gap: 6 }}>
                      <strong style={{ fontSize: '0.86rem', color: 'var(--gold)' }}>المواصفات التقنية</strong>
                      <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.7 }}>{t.technicalSpec}</p>
                    </div>

                    <div className="glass-panel" style={{ padding: 14, display: 'grid', gap: 6 }}>
                      <strong style={{ fontSize: '0.86rem', color: 'var(--gold)' }}>كيف يعمل هذا المرصد؟</strong>
                      <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.7 }}>{t.howItWorks}</p>
                    </div>
                  </div>
                </div>

                {/* Verified Discoveries + Gallery */}
                <div className="grid-2">
                  <div className="glass-panel" style={{ padding: 16 }}>
                    <h3 style={{ fontSize: '0.96rem', marginBlockEnd: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <TelescopeIcon size={16} className="text-gold" aria-hidden="true" />
                      أهم الاكتشافات العلمية الموثّقة
                    </h3>
                    <ul style={{ margin: 0, paddingInlineStart: 18, display: 'grid', gap: 6, fontSize: '0.88rem', lineHeight: 1.65 }}>
                      {t.discoveries.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="glass-panel" style={{ padding: 16, display: 'grid', gap: 10 }}>
                    <h3 style={{ fontSize: '0.96rem', margin: 0 }}>معرض الصور والبيانات الرسمية</h3>
                    {t.gallery.map((g, idx) => (
                      <div
                        key={g.url}
                        style={{
                          padding: 10,
                          borderRadius: 10,
                          border: '1px solid var(--border-subtle)',
                          background: 'var(--bg-secondary)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 10,
                          flexWrap: 'wrap',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{g.title}</div>
                          <div className="text-muted" style={{ fontSize: '0.76rem' }}>المصدر: {g.source}</div>
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ minBlockSize: 36, minInlineSize: 36, padding: 6 }}
                            onClick={() => saveGalleryItem(g.title, `${t.nameAr} — ${g.source}`, g.url, `${t.id}-g-${idx}`)}
                            aria-label="حفظ في مكتبتي"
                          >
                            <Bookmark size={15} className="text-gold" />
                          </button>
                          <a href={g.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                            <ExternalLink size={14} aria-hidden="true" /> فتح المصدر
                          </a>
                        </div>
                      </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, paddingBlockStart: 6, borderBlockStart: '1px solid var(--border-subtle)' }}>
                      <span className="text-muted mono" style={{ fontSize: '0.76rem' }}>
                        تاريخ التحديث: {t.lastUpdated}
                      </span>
                      <a href={t.sourceUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                        <Globe size={14} aria-hidden="true" /> {t.sourceName}
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Official Sources Registry */}
        {sources.length > 0 && (
          <div className="glass-card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: '1.08rem', marginBlockEnd: 12 }}>سجل المصادر الفلكية الرسمية المعتمدة</h2>
            <div className="grid-3">
              {sources.map((s) => (
                <div key={s.id} className="glass-panel" style={{ padding: 14, display: 'grid', gap: 6 }}>
                  <strong>{s.name}</strong>
                  <p className="text-muted" style={{ fontSize: '0.8rem', margin: 0 }}>{s.licenseNote}</p>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-gold" style={{ fontSize: '0.8rem' }}>
                    زيارة البوابة الرسمية ↗
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Link href="/lab">
            <SecondaryButton>جرّب محاكاة المدارات الكوكبية في المختبر التفاعلي</SecondaryButton>
          </Link>
        </div>
      </div>
    </section>
  );
}
