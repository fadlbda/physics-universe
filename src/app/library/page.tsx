'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Bookmark, Download, FileText, Search, Sparkles } from 'lucide-react';
import { MathFormula } from '@/components/MathFormula';
import { GlobalBooksCatalog } from '@/components/GlobalBooksCatalog';
import { formatBytes } from '@/lib/format';
import { useApp } from '@/components/AppProvider';

interface LibraryResource {
  id: string;
  titleAr: string;
  description: string;
  category: string;
  fileName: string;
  fileSizeBytes: number;
  isFree: boolean;
  downloadCount: number;
  course?: { titleAr: string } | null;
}

type LibSection = 'books' | 'files' | 'physics_laws' | 'math_equations' | 'si_units' | 'constants' | 'saved';

const CATEGORIES = [
  { key: 'ALL', label: 'الكل' },
  { key: 'PDF', label: 'ملفات PDF' },
  { key: 'SUMMARY', label: 'ملخصات' },
  { key: 'FORMULAS', label: 'قوانين' },
  { key: 'TABLE', label: 'جداول' },
  { key: 'EXERCISE', label: 'تمارين' },
  { key: 'EXAM', label: 'نماذج امتحانية' },
];

const PHYSICS_LAWS = [
  { id: 'pl-1', name: 'قانون نيوتن الثاني', field: 'الميكانيكا', latex: '\\vec{F} = \\frac{d\\vec{p}}{dt} = m\\vec{a}' },
  { id: 'pl-2', name: 'معادلة أويلر–لاغرانج', field: 'الميكانيكا التحليلية', latex: '\\frac{d}{dt}\\frac{\\partial L}{\\partial \\dot{q}} - \\frac{\\partial L}{\\partial q} = 0' },
  { id: 'pl-3', name: 'قانون الجذب العام والإفلات', field: 'الفلك والجاذبية', latex: 'F = G\\frac{Mm}{r^2},\\quad v_e = \\sqrt{\\frac{2GM}{R}}' },
  { id: 'pl-4', name: 'معادلات ماكسويل وسرعة الضوء', field: 'الكهرومغناطيسية', latex: 'c = \\frac{1}{\\sqrt{\\mu_0\\varepsilon_0}} = 299{,}792{,}458\\ \\text{m/s}' },
  { id: 'pl-5', name: 'معادلة شرودنغر الكمومية', field: 'ميكانيكا الكم', latex: 'i\\hbar\\frac{\\partial \\psi}{\\partial t} = \\hat{H}\\psi' },
  { id: 'pl-6', name: 'متباينة هايزنبرغ', field: 'ميكانيكا الكم', latex: '\\Delta x \\cdot \\Delta p \\ge \\frac{\\hbar}{2}' },
  { id: 'pl-7', name: 'تكافؤ الطاقة والزخم النسبي', field: 'النسبية الخاصة', latex: 'E^2 = (pc)^2 + (m_0 c^2)^2' },
  { id: 'pl-8', name: 'إنتروبيا بولتزمان', field: 'الديناميكا الحرارية', latex: 'S = k_B \\ln \\Omega' },
];

const MATH_EQUATIONS = [
  { id: 'me-1', name: 'النظرية الأساسية للتفاضل والتكامل', field: 'التحليل الرياضي', latex: '\\int_a^b f\'(x)\\,dx = f(b) - f(a)' },
  { id: 'me-2', name: 'متطابقة أويلر الذهبية', field: 'التحليل العقدي', latex: 'e^{i\\pi} + 1 = 0' },
  { id: 'me-3', name: 'تحويل فورييه المستمر', field: 'الفيزياء الرياضية', latex: '\\hat{f}(\\omega) = \\int_{-\\infty}^{\\infty} f(t) e^{-i\\omega t}\\,dt' },
  { id: 'me-4', name: 'مبرهنة التباعد (غاوس)', field: 'التحليل المتجهي', latex: '\\iiint_V (\\nabla \\cdot \\mathbf{F})\\,dV = \\iint_{\\partial V} \\mathbf{F}\\cdot d\\mathbf{S}' },
  { id: 'me-5', name: 'متسلسلة تايلور', field: 'التحليل العددي', latex: 'f(x) = \\sum_{n=0}^{\\infty} \\frac{f^{(n)}(a)}{n!}(x - a)^n' },
  { id: 'me-6', name: 'المعادلة الموجية الجزئية', field: 'المعادلات التفاضلية', latex: '\\frac{\\partial^2 u}{\\partial t^2} = v^2 \\nabla^2 u' },
];

const SI_UNITS = [
  { qty: 'الطول (Length)', unit: 'المتر (m)', symbol: 'm', dim: 'L' },
  { qty: 'الكتلة (Mass)', unit: 'الكيلوغرام (kg)', symbol: 'kg', dim: 'M' },
  { qty: 'الزمن (Time)', unit: 'الثانية (s)', symbol: 's', dim: 'T' },
  { qty: 'التيار الكهربائي', unit: 'الأمبير (A)', symbol: 'A', dim: 'I' },
  { qty: 'درجة الحرارة المطلقة', unit: 'الكلفن (K)', symbol: 'K', dim: 'Θ' },
  { qty: 'القوة (Force)', unit: 'النيوتن (N)', symbol: 'kg·m·s⁻²', dim: 'M L T⁻²' },
  { qty: 'الطاقة والشغل', unit: 'الجول (J)', symbol: 'kg·m²·s⁻²', dim: 'M L² T⁻²' },
  { qty: 'القدرة (Power)', unit: 'الواط (W)', symbol: 'J·s⁻¹', dim: 'M L² T⁻³' },
];

const CODATA_CONSTANTS = [
  { name: 'سرعة الضوء في الفراغ', sym: 'c', val: '299,792,458 m·s⁻¹', note: 'دقيق بالتعريف' },
  { name: 'ثابت بلانك', sym: 'h', val: '6.62607015 × 10⁻³⁴ J·s', note: 'دقيق بالتعريف' },
  { name: 'ثابت بلانك المختزل', sym: 'ℏ', val: '1.054571817 × 10⁻³⁴ J·s', note: 'h / 2π' },
  { name: 'ثابت الجذب العام', sym: 'G', val: '6.67430 × 10⁻¹¹ m³·kg⁻¹·s⁻²', note: 'CODATA 2022' },
  { name: 'شحنة الإلكترون الأولية', sym: 'e', val: '1.602176634 × 10⁻¹⁹ C', note: 'دقيق بالتعريف' },
  { name: 'ثابت بولتزمان', sym: 'k_B', val: '1.380649 × 10⁻²³ J·K⁻¹', note: 'دقيق بالتعريف' },
  { name: 'سماحية الفراغ الكهربائية', sym: 'ε₀', val: '8.8541878188 × 10⁻¹² F·m⁻¹', note: 'الكهرومغناطيسية' },
  { name: 'نفاذية الفراغ المغناطيسية', sym: 'μ₀', val: '1.25663706127 × 10⁻⁶ N·A⁻²', note: 'الكهرومغناطيسية' },
];

export default function LibraryPage() {
  const { notify } = useApp();
  const [section, setSection] = useState<LibSection>('books');
  const [resources, setResources] = useState<LibraryResource[]>([]);
  const [category, setCategory] = useState('ALL');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('pu_saved_library');
      if (raw) setSavedIds(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  const toggleSave = (id: string, title: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem('pu_saved_library', JSON.stringify(next));
      } catch {
        // ignore
      }
      notify(exists ? `أُزيل «${title}» من المفضلة` : `حُفظ «${title}» في مكتبتك المفضلة`, 'info');
      return next;
    });
  };

  const loadResources = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== 'ALL') params.set('category', category);
      if (q.trim()) params.set('q', q.trim());
      const res = await fetch(`/api/resources?${params.toString()}`);
      const data = await res.json();
      setResources(data.resources || []);
    } finally {
      setLoading(false);
    }
  }, [category, q]);

  useEffect(() => {
    loadResources();
  }, [loadResources]);

  const ql = q.trim().toLowerCase();

  return (
    <section className="section">
      <div className="container" style={{ display: 'grid', gap: 24 }}>
        <div className="section-header" style={{ marginBlockEnd: 0 }}>
          <div>
            <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
              <Sparkles size={13} aria-hidden="true" /> GLOBAL SCIENTIFIC LIBRARY • المكتبة العلمية العالمية (1900–2026)
            </span>
            <h1 className="section-title">المكتبة العلمية: الكتب العالمية (1900–2026)، القوانين، الثوابت، وملفات PDF</h1>
            <p className="section-sub">
              استكشف الكتب العلمية الموثّقة (كلاسيكية، حديثة، ومعاصرة)، قوانين الفيزياء، معادلات الرياضيات، جداول وحدات SI، الثوابت الفيزيائية CODATA، وملفات الدروس والتمارين.
            </p>
          </div>
        </div>

        {/* Section Tabs + Search */}
        <div className="glass-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[
              { id: 'books', label: 'الكتب العالمية (1900–2026)' },
              { id: 'files', label: 'ملفات PDF والملخصات' },
              { id: 'physics_laws', label: 'قوانين الفيزياء' },
              { id: 'math_equations', label: 'معادلات الرياضيات' },
              { id: 'si_units', label: 'جداول الوحدات (SI)' },
              { id: 'constants', label: 'الثوابت الفيزيائية' },
              { id: 'saved', label: `المحفوظة (${savedIds.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`btn btn-sm ${section === tab.id ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setSection(tab.id as LibSection)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {section !== 'books' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 10 }}>
              <label htmlFor="lib-search" className="visually-hidden">البحث في المكتبة العلمية</label>
              <input
                id="lib-search"
                type="search"
                className="input"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="ابحث عن ملف PDF، قانون، معادلة رياضية، وحدة SI، أو ثابت فيزيائي..."
              />
              <button type="button" className="btn btn-secondary" onClick={loadResources}>
                <Search size={17} aria-hidden="true" />
                <span>بحث</span>
              </button>
            </div>
          )}
        </div>

        {/* SECTION 0: GLOBAL BOOKS (1900-2026) */}
        {section === 'books' && <GlobalBooksCatalog />}

        {/* SECTION 1: REAL DB FILES & PDFs */}
        {section === 'files' && (
          <div style={{ display: 'grid', gap: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  className={`btn btn-sm ${category === cat.key ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setCategory(cat.key)}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="glass-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
                جارٍ تحميل ملفات المكتبة...
              </div>
            ) : resources.length === 0 ? (
              <div className="glass-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
                لا توجد ملفات مطابقة لهذا البحث أو التصنيف.
              </div>
            ) : (
              <div className="grid-3">
                {resources.map((res) => {
                  const isSaved = savedIds.includes(res.id);
                  return (
                    <article key={res.id} className="glass-card glass-card-interactive" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <span className="badge badge-gold">{CATEGORIES.find((c) => c.key === res.category)?.label || res.category}</span>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          style={{ minBlockSize: 38, minInlineSize: 38, padding: 6 }}
                          onClick={() => toggleSave(res.id, res.titleAr)}
                          aria-label={isSaved ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
                        >
                          <Bookmark size={17} style={{ color: isSaved ? 'var(--gold)' : 'var(--text-muted)' }} fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                        <FileText size={20} style={{ color: 'var(--gold)', flexShrink: 0, marginBlockStart: 2 }} aria-hidden="true" />
                        <h2 style={{ fontSize: '1.04rem', fontWeight: 700 }}>{res.titleAr}</h2>
                      </div>
                      <p className="text-muted" style={{ fontSize: '0.86rem', flex: 1 }}>{res.description}</p>
                      <div className="text-muted mono" style={{ fontSize: '0.78rem', display: 'flex', justifyContent: 'space-between' }}>
                        <span>{formatBytes(res.fileSizeBytes)}</span>
                        <span>{res.downloadCount} تنزيل</span>
                      </div>
                      <a href={`/api/resources/${res.id}/download`} className="btn btn-secondary btn-sm">
                        <Download size={16} aria-hidden="true" /> تنزيل الملف
                      </a>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* SECTION 2: PHYSICS LAWS */}
        {section === 'physics_laws' && (
          <div className="grid-2">
            {PHYSICS_LAWS.filter((l) => !ql || `${l.name} ${l.field}`.toLowerCase().includes(ql)).map((law) => {
              const isSaved = savedIds.includes(law.id);
              return (
                <article key={law.id} className="glass-card" style={{ padding: 20, display: 'grid', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div>
                      <span className="badge badge-gold">{law.field}</span>
                      <h2 style={{ fontSize: '1.08rem', fontWeight: 800, marginBlockStart: 6 }}>{law.name}</h2>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ minBlockSize: 40, minInlineSize: 40, padding: 6 }}
                      onClick={() => toggleSave(law.id, law.name)}
                      aria-label="حفظ القانون في المفضلة"
                    >
                      <Bookmark size={18} style={{ color: isSaved ? 'var(--gold)' : 'var(--text-muted)' }} fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <MathFormula latex={law.latex} />
                </article>
              );
            })}
          </div>
        )}

        {/* SECTION 3: MATH EQUATIONS */}
        {section === 'math_equations' && (
          <div className="grid-2">
            {MATH_EQUATIONS.filter((m) => !ql || `${m.name} ${m.field}`.toLowerCase().includes(ql)).map((eq) => {
              const isSaved = savedIds.includes(eq.id);
              return (
                <article key={eq.id} className="glass-card" style={{ padding: 20, display: 'grid', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div>
                      <span className="badge badge-gold">{eq.field}</span>
                      <h2 style={{ fontSize: '1.08rem', fontWeight: 800, marginBlockStart: 6 }}>{eq.name}</h2>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ minBlockSize: 40, minInlineSize: 40, padding: 6 }}
                      onClick={() => toggleSave(eq.id, eq.name)}
                      aria-label="حفظ المعادلة في المفضلة"
                    >
                      <Bookmark size={18} style={{ color: isSaved ? 'var(--gold)' : 'var(--text-muted)' }} fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <MathFormula latex={eq.latex} />
                </article>
              );
            })}
          </div>
        )}

        {/* SECTION 4: SI UNITS TABLE */}
        {section === 'si_units' && (
          <div className="glass-card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: '1.15rem', marginBlockEnd: 14 }}>جدول الوحدات الدولية (SI) والأبعاد الفيزيائية</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">الكمية الفيزيائية</th>
                    <th scope="col">الوحدة الدولية</th>
                    <th scope="col">الرمز / التعبير</th>
                    <th scope="col">البُعد الفيزيائي</th>
                  </tr>
                </thead>
                <tbody>
                  {SI_UNITS.map((u) => (
                    <tr key={u.qty}>
                      <td><strong>{u.qty}</strong></td>
                      <td>{u.unit}</td>
                      <td className="mono text-gold">{u.symbol}</td>
                      <td className="mono text-muted">{u.dim}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SECTION 5: CODATA CONSTANTS */}
        {section === 'constants' && (
          <div className="glass-card" style={{ padding: 20 }}>
            <h2 style={{ fontSize: '1.15rem', marginBlockEnd: 14 }}>جدول الثوابت الفيزيائية الأساسية (CODATA)</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">الثابت الفيزيائي</th>
                    <th scope="col">الرمز</th>
                    <th scope="col">القيمة الدقيقة</th>
                    <th scope="col">ملاحظة</th>
                  </tr>
                </thead>
                <tbody>
                  {CODATA_CONSTANTS.map((c) => (
                    <tr key={c.sym}>
                      <td><strong>{c.name}</strong></td>
                      <td className="mono text-gold">{c.sym}</td>
                      <td className="mono">{c.val}</td>
                      <td className="text-muted">{c.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SECTION 6: SAVED BOOKMARKS */}
        {section === 'saved' && (
          <div className="glass-card" style={{ padding: 24, display: 'grid', gap: 14 }}>
            <h2 style={{ fontSize: '1.15rem' }}>العناصر المحفوظة في مكتبتي المفضلة</h2>
            {savedIds.length === 0 ? (
              <p className="text-muted">لم تحفظ أي قانون أو ملف بعد — اضغط أيقونة الحفظ (Bookmark) على أي عنصر لإضافته هنا.</p>
            ) : (
              <div className="grid-2">
                {[...PHYSICS_LAWS, ...MATH_EQUATIONS]
                  .filter((item) => savedIds.includes(item.id))
                  .map((item) => (
                    <div key={item.id} className="glass-panel" style={{ padding: 14, display: 'grid', gap: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>{item.name}</strong>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => toggleSave(item.id, item.name)}>
                          إزالة
                        </button>
                      </div>
                      <MathFormula latex={item.latex} />
                    </div>
                  ))}
                {resources
                  .filter((r) => savedIds.includes(r.id))
                  .map((r) => (
                    <div key={r.id} className="glass-panel" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <div>
                        <strong>{r.titleAr}</strong>
                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>{r.fileName}</div>
                      </div>
                      <a href={`/api/resources/${r.id}/download`} className="btn btn-secondary btn-sm">
                        تنزيل
                      </a>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
