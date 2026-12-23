'use client';

import React, { useEffect, useState } from 'react';
import { Award, BookOpen, Calendar, ExternalLink, History, Search, Sparkles } from 'lucide-react';

interface ScientistRecord {
  id: string;
  slug: string;
  name: string;
  nameAr: string;
  bornYear: number;
  diedYear: number | null;
  field: string;
  portraitUrl: string;
  biography: string;
  theories: string[];
  discoveries: string[];
  works: string[];
  modernImpact: string;
  sourceUrl: string;
}

const SCIENCE_TIMELINE_1900_2026 = [
  { year: 1900, title: 'فرضية الكم لماكس بلانك', field: 'ميكانيكا الكم', detail: 'تفسير إشعاع الجسم الأسود عبر تكميم الطاقة E = hν وميلاد الفيزياء الكمومية.' },
  { year: 1905, title: 'العام المعجزة لألبرت أينشتاين', field: 'النسبية والكم', detail: 'النسبية الخاصة وتكافؤ الكتلة والطاقة E = mc² وتفسير التأثير الكهروضوئي.' },
  { year: 1911, title: 'اكتشاف النواة الذرية ونوبل الكيمياء لماري كوري', field: 'الفيزياء النووية', detail: 'نموذج رذرفورد النووي وإثبات عزل الراديوم والبولونيوم.' },
  { year: 1915, title: 'معادلات النسبية العامة لأينشتاين', field: 'الجاذبية والزمكان', detail: 'وصف الجاذبية بوصفها انحناءً في نسيج الزمكان الرباعي الأبعاد.' },
  { year: 1918, title: 'مبرهنة إيمي نويثر (Noether Theorem)', field: 'الفيزياء الرياضية', detail: 'الربط الجوهري بين كل تناظر مستمر في الطبيعة وقانون حفظ فيزيائي.' },
  { year: 1926, title: 'معادلة شرودنغر وميكانيكا الموجات', field: 'ميكانيكا الكم', detail: 'الصياغة الموجية لميكانيكا الكم وتكميم مستويات طاقة الذرة.' },
  { year: 1929, title: 'قانون إدوين هابل لتوسع الكون', field: 'علم الكونيات', detail: 'رصد الانزياح نحو الأحمر للمجرات البعيدة وإثبات توسع الكون.' },
  { year: 1948, title: 'الكهروديناميكا الكمومية (QED)', field: 'فيزياء الجسيمات', detail: 'تطوير ريتشارد فاينمان وشوينغر وتوموناغا لنظرية QED ومخططات فاينمان.' },
  { year: 1962, title: 'حسابات المدارات الفضائية لكاثرين جونسون', field: 'الميكانيكا المدارية', detail: 'التحقق الرياضي من مسارات رحلة جون غلين المدارية وبرنامج أبولو.' },
  { year: 1964, title: 'اكتشاف إشعاع الخلفية الكونية الميكروي (CMB)', field: 'علم الكونيات', detail: 'دليل رصدي مباشر على نموذج الانفجار العظيم الحار.' },
  { year: 1970, title: 'دليل فيرا روبن على المادة المظلمة', field: 'الفيزياء الفلكية', detail: 'منحنيات دوران المجرات الحلزونية تكشف وجود كتلة غير مرئية هائلة.' },
  { year: 1974, title: 'تنبؤ إشعاع هوكينغ للثقوب السوداء', field: 'الجاذبية الكمومية', detail: 'الجمع بين النسبية العامة وميكانيكا الكم والديناميكا الحرارية للثقوب السوداء.' },
  { year: 1990, title: 'إطلاق تلسكوب هابل الفضائي', field: 'الفلك الرصدي', detail: 'ثورة في قياس ثابت هابل ورصد المجرات العميقة والكواكب الخارجية.' },
  { year: 2012, title: 'اكتشاف بوزون هيغز في CERN', field: 'فيزياء الجسيمات', detail: 'إكمال النموذج القياسي لفيزياء الجسيمات عبر مصادم الهادرونات الكبير LHC.' },
  { year: 2015, title: 'أول رصد مباشر للموجات الثقالية (LIGO)', field: 'النسبية العامة', detail: 'التقاط تموجات الزمكان الناتجة عن اندماج ثقبين أسودين.' },
  { year: 2019, title: 'أول صورة لأفق حدث ثقب أسود (EHT M87*)', field: 'الفيزياء الفلكية', detail: 'التصوير التداخلي العالمي لظل الثقب الأسود فائق الكتلة في مجرة M87.' },
  { year: 2022, title: 'أولى الصور العلمية لتلسكوب جيمس ويب (JWST)', field: 'علم الكونيات', detail: 'رصد أبعد المجرات المبكرة وتحليل أطياف أغلفة الكواكب الخارجية بالأشعة تحت الحمراء.' },
  { year: 2025, title: 'مسوحات الطاقة المظلمة الحديثة (Euclid & Rubin)', field: 'الكونيات الحديثة', detail: 'رسم خرائط ثلاثية الأبعاد للمجرات لدراسة طبيعة المادة والطاقة المظلمة حتى 2026.' },
];

export default function ScientistsPage() {
  const [scientists, setScientists] = useState<ScientistRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [view, setView] = useState<'scientists' | 'timeline'>('scientists');
  const [brokenPortraits, setBrokenPortraits] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch('/api/scientists')
      .then((r) => r.json())
      .then((d) => setScientists(d.scientists || []))
      .finally(() => setLoading(false));
  }, []);

  const ql = q.trim().toLowerCase();
  const filteredScientists = scientists.filter(
    (s) =>
      !ql ||
      `${s.name} ${s.nameAr} ${s.field} ${s.biography} ${s.theories.join(' ')} ${s.discoveries.join(' ')}`
        .toLowerCase()
        .includes(ql)
  );

  const filteredTimeline = SCIENCE_TIMELINE_1900_2026.filter(
    (item) => !ql || `${item.year} ${item.title} ${item.field} ${item.detail}`.toLowerCase().includes(ql)
  );

  return (
    <section className="section">
      <div className="container" style={{ display: 'grid', gap: 26 }}>
        {/* Header */}
        <div className="glass-card" style={{ padding: 26, display: 'grid', gap: 14 }}>
          <span className="badge badge-gold" style={{ justifySelf: 'start' }}>
            <Sparkles size={13} aria-hidden="true" /> SCIENTISTS &amp; SCIENTIFIC HISTORY • مكتبة العلماء وتاريخ العلوم
          </span>
          <h1 className="section-title" style={{ margin: 0 }}>
            روّاد الفيزياء والرياضيات والخط الزمني للعلوم (1900–2026)
          </h1>
          <p className="section-sub" style={{ margin: 0 }}>
            تعرّف على السير العلمية الموثّقة لأبرز علماء الفيزياء والرياضيات والفلك، وأهم نظرياتهم ومؤلفاتهم، مع خط زمني تفاعلي لأهم محطات تطور العلم الحديث من 1900 حتى 2026.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn btn-sm ${view === 'scientists' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setView('scientists')}
              >
                <Award size={15} aria-hidden="true" />
                <span>العلماء ({scientists.length})</span>
              </button>
              <button
                type="button"
                className={`btn btn-sm ${view === 'timeline' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setView('timeline')}
              >
                <History size={15} aria-hidden="true" />
                <span>الخط الزمني للعلوم (1900–2026)</span>
              </button>
            </div>

            <div style={{ display: 'flex', gap: 8, flex: '1 1 260px', maxInlineSize: 420 }}>
              <label htmlFor="sci-search" className="visually-hidden">ابحث في العلماء أو الخط الزمني</label>
              <input
                id="sci-search"
                type="search"
                className="input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="ابحث عن عالم، نظرية، أو سنة (مثل 1915 أو Newton)..."
              />
              <span className="btn btn-secondary" aria-hidden="true">
                <Search size={16} />
              </span>
            </div>
          </div>
        </div>

        {/* Scientists Directory */}
        {view === 'scientists' && (
          loading ? (
            <div className="glass-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
              جارٍ تحميل مكتبة العلماء...
            </div>
          ) : (
            <div className="grid-2">
              {filteredScientists.map((s) => {
                const initials = s.name
                  .split(' ')
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join('');
                return (
                  <article key={s.id} className="glass-card" style={{ padding: 22, display: 'grid', gap: 14 }}>
                    <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                      <div
                        style={{
                          width: 72,
                          height: 72,
                          borderRadius: '50%',
                          overflow: 'hidden',
                          border: '2px solid var(--border-gold)',
                          background: 'var(--bg-elevated)',
                          flexShrink: 0,
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        {!brokenPortraits[s.id] && s.portraitUrl ? (
                          <img
                            src={s.portraitUrl}
                            alt={s.nameAr}
                            loading="lazy"
                            width={72}
                            height={72}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={() => setBrokenPortraits((prev) => ({ ...prev, [s.id]: true }))}
                          />
                        ) : (
                          <span className="mono text-gold" style={{ fontWeight: 800, fontSize: '1.1rem' }}>
                            {initials}
                          </span>
                        )}
                      </div>

                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBlockEnd: 4 }}>
                          <span className="badge badge-gold mono">
                            <Calendar size={12} aria-hidden="true" /> {s.bornYear} – {s.diedYear ?? 'الحاضر'}
                          </span>
                          <span className="badge badge-cyan">{s.field}</span>
                        </div>
                        <h2 style={{ fontSize: '1.15rem', margin: 0 }}>{s.nameAr}</h2>
                        <div className="text-muted mono" style={{ fontSize: '0.8rem' }} dir="ltr">{s.name}</div>
                      </div>
                    </div>

                    <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.75 }}>{s.biography}</p>

                    <div className="glass-panel" style={{ padding: 14, display: 'grid', gap: 8 }}>
                      <div>
                        <strong className="text-gold" style={{ fontSize: '0.82rem' }}>أهم النظريات والاكتشافات:</strong>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBlockStart: 6 }}>
                          {[...s.theories, ...s.discoveries].map((item) => (
                            <span key={item} className="badge badge-gold">{item}</span>
                          ))}
                        </div>
                      </div>

                      {s.works.length > 0 && (
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                          <BookOpen size={14} className="text-gold" style={{ flexShrink: 0, marginBlockStart: 3 }} aria-hidden="true" />
                          <span>أبرز المؤلفات والأبحاث: {s.works.join(' • ')}</span>
                        </div>
                      )}
                    </div>

                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', lineHeight: 1.65 }}>
                      <strong style={{ color: 'var(--text-primary)' }}>التأثير على العلم الحديث: </strong>
                      {s.modernImpact}
                    </div>

                    <div>
                      <a
                        href={s.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary btn-sm"
                      >
                        <ExternalLink size={14} aria-hidden="true" />
                        <span>المصدر التاريخي الموثّق</span>
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        )}

        {/* Interactive Science Timeline 1900–2026 */}
        {view === 'timeline' && (
          <div className="glass-card" style={{ padding: 24, display: 'grid', gap: 16 }}>
            <h2 style={{ fontSize: '1.2rem', margin: 0 }}>الخط الزمني لتطور الفيزياء والعلوم (1900–2026)</h2>
            <div style={{ display: 'grid', gap: 12 }}>
              {filteredTimeline.map((m) => (
                <div
                  key={`${m.year}-${m.title}`}
                  className="glass-panel"
                  style={{
                    padding: 16,
                    display: 'grid',
                    gridTemplateColumns: '84px minmax(0, 1fr)',
                    gap: 14,
                    alignItems: 'center',
                  }}
                >
                  <div
                    className="mono text-gold"
                    style={{
                      fontSize: '1.15rem',
                      fontWeight: 800,
                      textAlign: 'center',
                      paddingBlock: 8,
                      borderRadius: 10,
                      border: '1px solid var(--border-gold)',
                      background: 'var(--bg-secondary)',
                    }}
                  >
                    {m.year}
                  </div>
                  <div style={{ display: 'grid', gap: 4 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                      <strong style={{ fontSize: '1rem' }}>{m.title}</strong>
                      <span className="badge badge-cyan">{m.field}</span>
                    </div>
                    <p className="text-muted" style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.65 }}>
                      {m.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
