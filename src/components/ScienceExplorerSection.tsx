'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import {
  AtomIcon,
  ElectricCircuitIcon,
  GalaxyIcon,
  IntegralIcon,
  MechanicalEngineIcon,
  MoleculeIcon,
  PrismIcon,
  ThermometerIcon,
} from './PhysicsIcons';

export interface DisciplineCountMap {
  physics: number;
  mechanics: number;
  math: number;
  astronomy: number;
  electricity: number;
  thermodynamics: number;
  optics: number;
  quantum: number;
}

const DISCIPLINES = [
  {
    key: 'physics' as const,
    code: 'PHYSICS',
    nameAr: 'الفيزياء العامة والنظرية',
    desc: 'الذرة والإلكترونات والمدارات، القوانين الكونية الأساسية، وبنية المادة والطاقة.',
    levelLabel: 'من LEVEL 01 إلى 04',
    icon: AtomIcon,
  },
  {
    key: 'mechanics' as const,
    code: 'MECHANICS',
    nameAr: 'الميكانيكا والتروس والحركة',
    desc: 'التروس الميكانيكية والمكابس، العزم الدوراني، قوانين نيوتن، وصياغة لاغرانج وهاملتون.',
    levelLabel: 'LEVEL 01 — 03',
    icon: MechanicalEngineIcon,
  },
  {
    key: 'math' as const,
    code: 'MATHEMATICS',
    nameAr: 'الرياضيات والفيزياء الرياضية',
    desc: 'المعادلات والرموز الهندسية، التفاضل والتكامل، تحويلات فورييه، والمعادلات التفاضلية.',
    levelLabel: 'LEVEL 01 — 04',
    icon: IntegralIcon,
  },
  {
    key: 'astronomy' as const,
    code: 'ASTRONOMY',
    nameAr: 'علم الفلك والكواكب والفضاء',
    desc: 'دقة مدارات الكواكب، قوانين كبلر، الجاذبية الكونية، سرعة الإفلات، وحركة المجرات.',
    levelLabel: 'LEVEL 02 — 04',
    icon: GalaxyIcon,
  },
  {
    key: 'electricity' as const,
    code: 'ELECTRICITY',
    nameAr: 'الكهرباء والمغناطيسية',
    desc: 'الدوائر الكهربائية، المجال المغناطيسي، الحث الكهرومغناطيسي، ومعادلات ماكسويل الأربع.',
    levelLabel: 'LEVEL 02 — 03',
    icon: ElectricCircuitIcon,
  },
  {
    key: 'thermodynamics' as const,
    code: 'THERMODYNAMICS',
    nameAr: 'الديناميكا الحرارية',
    desc: 'الحرارة وحركة الجزيئات، القوانين الحرارية الأربعة، الإنتروبيا، والفيزياء الإحصائية.',
    levelLabel: 'LEVEL 02 — 04',
    icon: ThermometerIcon,
  },
  {
    key: 'optics' as const,
    code: 'OPTICS',
    nameAr: 'البصريات وفيزياء الضوء',
    desc: 'العدسات والأشعة الضوئية، ثبات سرعة الضوء c، الانكسار v = c/n، التداخل والحيود.',
    levelLabel: 'LEVEL 02 — 03',
    icon: PrismIcon,
  },
  {
    key: 'quantum' as const,
    code: 'QUANTUM PHYSICS',
    nameAr: 'فيزياء الكم',
    desc: 'التمثيل الاحتمالي للدالة الموجية، الجسيمات الذرية، معادلة شرودنغر، والنفق الكمومي.',
    levelLabel: 'LEVEL 04 — EXPERT',
    icon: MoleculeIcon,
  },
];

export function ScienceExplorerSection({
  counts,
  activeSubject,
  onSelectSubject,
}: {
  counts: DisciplineCountMap;
  activeSubject?: string;
  onSelectSubject?: (key: string) => void;
}) {
  return (
    <section className="section" id="science-explorer">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="badge badge-gold" style={{ marginBlockEnd: 8 }}>
              SCIENCE EXPLORER • مركز استكشاف العلوم
            </span>
            <h2 className="section-title">استكشف التخصصات العلمية الثمانية</h2>
            <p className="section-sub">
              منهج علمي مترابط يجمع بين الفيزياء، الميكانيكا، الرياضيات، الفلك، الكهرباء، الحرارة، البصريات، وفيزياء الكم بأعداد الدروس الفعلية من قاعدة البيانات.
            </p>
          </div>
          <Link href="/explore" className="btn btn-secondary">
            <span>مركز الاستكشاف الكامل</span>
            <ArrowLeft size={18} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid-4">
          {DISCIPLINES.map((item) => {
            const Icon = item.icon;
            const count = counts[item.key] ?? 0;
            const isActive = activeSubject === item.key;

            return (
              <article
                key={item.key}
                className="glass-card glass-card-interactive"
                style={{
                  padding: 20,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  borderColor: isActive ? 'var(--gold)' : undefined,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div
                    style={{
                      inlineSize: 48,
                      blockSize: 48,
                      borderRadius: 14,
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-gold)',
                      display: 'grid',
                      placeItems: 'center',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <Icon size={26} />
                  </div>
                  <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--gold)', letterSpacing: '0.06em', fontWeight: 700 }}>
                    {item.code}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.04rem', fontWeight: 800 }}>{item.nameAr}</h3>

                <p className="text-muted" style={{ fontSize: '0.85rem', lineHeight: 1.7, flex: 1 }}>
                  {item.desc}
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingBlockStart: 8, borderBlockStart: '1px solid var(--border-subtle)', fontSize: '0.78rem' }}>
                  <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>
                    {count} {count === 1 ? 'درس فعلي' : 'دروس فعلية'}
                  </span>
                  <span className="text-muted mono">{item.levelLabel}</span>
                </div>

                {onSelectSubject ? (
                  <button
                    type="button"
                    className={`btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => onSelectSubject(item.key)}
                  >
                    <span>استكشاف التخصص</span>
                    <ArrowLeft size={16} aria-hidden="true" />
                  </button>
                ) : (
                  <Link href={`/explore?subject=${item.key}`} className="btn btn-secondary btn-sm">
                    <span>استكشاف التخصص</span>
                    <ArrowLeft size={16} aria-hidden="true" />
                  </Link>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
