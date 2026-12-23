'use client';

import React from 'react';

export interface SciIconProps {
  size?: number;
  className?: string;
}

const STROKE_MAIN = 'currentColor';
const STROKE_GOLD = '#C8A96B';
const STROKE_MUTED = '#A4A8AD';

/* 1. Atom */
export function AtomIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <ellipse cx="16" cy="16" rx="13" ry="5" transform="rotate(30 16 16)" stroke={STROKE_MAIN} strokeWidth="1.6" />
      <ellipse cx="16" cy="16" rx="13" ry="5" transform="rotate(-30 16 16)" stroke={STROKE_MUTED} strokeWidth="1.5" />
      <ellipse cx="16" cy="16" rx="13" ry="5" transform="rotate(90 16 16)" stroke={STROKE_GOLD} strokeWidth="1.5" />
      <circle cx="16" cy="16" r="2.6" fill={STROKE_GOLD} />
      <circle cx="26.5" cy="10" r="1.6" fill={STROKE_MAIN} />
    </svg>
  );
}

/* 2. Planet */
export function PlanetIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="7.5" stroke={STROKE_MAIN} strokeWidth="1.7" />
      <ellipse cx="16" cy="16" rx="14" ry="4.5" transform="rotate(-22 16 16)" stroke={STROKE_GOLD} strokeWidth="1.6" />
      <path d="M11.5 13.5c2.2 1.2 6.8 1.2 9 0" stroke={STROKE_MUTED} strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/* 3. Orbit */
export function OrbitIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <ellipse cx="16" cy="16" rx="13" ry="7.5" transform="rotate(-18 16 16)" stroke={STROKE_MUTED} strokeWidth="1.5" strokeDasharray="3 2.5" />
      <circle cx="13" cy="16" r="3" fill={STROKE_GOLD} />
      <circle cx="26.5" cy="12" r="2.4" stroke={STROKE_MAIN} strokeWidth="1.6" fill="#090B0E" />
    </svg>
  );
}

/* 4. Solar System */
export function SolarSystemIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="3.2" fill={STROKE_GOLD} />
      <circle cx="16" cy="16" r="7.5" stroke={STROKE_MUTED} strokeWidth="1.3" />
      <circle cx="16" cy="16" r="12.5" stroke={STROKE_MAIN} strokeWidth="1.4" strokeOpacity="0.7" />
      <circle cx="23.5" cy="16" r="1.6" fill={STROKE_MAIN} />
      <circle cx="9.5" cy="5.5" r="2" fill={STROKE_GOLD} />
      <circle cx="6.2" cy="24" r="1.5" fill={STROKE_MUTED} />
    </svg>
  );
}

/* 5. Galaxy */
export function GalaxyIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="2.6" fill={STROKE_GOLD} />
      <path d="M16 16c0-5 5-9 11-7M16 16c0 5-5 9-11 7M16 16c5 0 9 5 7 11M16 16c-5 0-9-5-7-11" stroke={STROKE_MAIN} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="26" cy="10" r="1.2" fill={STROKE_GOLD} />
      <circle cx="6" cy="22" r="1.2" fill={STROKE_MUTED} />
    </svg>
  );
}

/* 6. Telescope */
export function TelescopeIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M5 17l17-8 4 6-17 8-4-6z" stroke={STROKE_MAIN} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M22 9l4 6" stroke={STROKE_GOLD} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M15 18l-4 10M15 18l5 10M15 18v9" stroke={STROKE_MUTED} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/* 7. Gravity */
export function GravityIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M4 13c5 0 8 11 12 11s7-11 12-11" stroke={STROKE_GOLD} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M4 18c5 0 8 9 12 9s7-9 12-9" stroke={STROKE_MUTED} strokeWidth="1.3" strokeDasharray="2.5 2.5" />
      <circle cx="16" cy="11" r="4" stroke={STROKE_MAIN} strokeWidth="1.7" />
      <path d="M16 15v5M13.5 18l2.5 2.5 2.5-2.5" stroke={STROKE_GOLD} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* 8. Magnet */
export function MagnetIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M8 7v11a8 8 0 0 0 16 0V7" stroke={STROKE_MAIN} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M8 7v4.5M24 7v4.5" stroke={STROKE_GOLD} strokeWidth="2.8" strokeLinecap="round" />
      <path d="M5 13c-1.5-5 1.5-9 11-9s12.5 4 11 9" stroke={STROKE_MUTED} strokeWidth="1.3" strokeDasharray="2.5 2.5" />
    </svg>
  );
}

/* 9. Electric Circuit */
export function ElectricCircuitIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="5" y="7" width="22" height="18" rx="2.5" stroke={STROKE_MUTED} strokeWidth="1.5" />
      <path d="M11 7l1.8-3 2.4 6 2.4-6 2.4 6 1.5-3" stroke={STROKE_GOLD} strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M14 21v8M18 23v4" stroke={STROKE_MAIN} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="5" cy="16" r="2" fill={STROKE_GOLD} />
      <circle cx="27" cy="16" r="2" fill={STROKE_MAIN} />
    </svg>
  );
}

/* 10. Gear */
export function GearIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="13" cy="14" r="5.5" stroke={STROKE_MAIN} strokeWidth="1.7" />
      <circle cx="13" cy="14" r="2" fill={STROKE_GOLD} />
      <path d="M13 6v2.5M13 19.5V22M5 14h2.5M18.5 14H21M7.3 8.3l1.8 1.8M16.9 17.9l1.8 1.8M18.7 8.3l-1.8 1.8M9.1 17.9l-1.8 1.8" stroke={STROKE_MAIN} strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="22.5" cy="22" r="4" stroke={STROKE_GOLD} strokeWidth="1.6" />
      <circle cx="22.5" cy="22" r="1.4" fill={STROKE_MAIN} />
    </svg>
  );
}

/* 11. Mechanical Engine / Piston */
export function MechanicalEngineIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="9" y="5" width="14" height="9" rx="2" stroke={STROKE_MAIN} strokeWidth="1.7" />
      <path d="M12 8.5h8" stroke={STROKE_GOLD} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M16 14v7" stroke={STROKE_MAIN} strokeWidth="2" strokeLinecap="round" />
      <circle cx="16" cy="23.5" r="4.2" stroke={STROKE_GOLD} strokeWidth="1.7" />
      <circle cx="16" cy="23.5" r="1.4" fill={STROKE_MAIN} />
    </svg>
  );
}

/* 12. Pendulum */
export function PendulumIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M6 6h20" stroke={STROKE_MAIN} strokeWidth="2" strokeLinecap="round" />
      <path d="M16 6l-6.5 16" stroke={STROKE_GOLD} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M16 6l6.5 16" stroke={STROKE_MUTED} strokeWidth="1.4" strokeDasharray="2.5 2.5" />
      <circle cx="9.5" cy="23" r="3.2" stroke={STROKE_GOLD} strokeWidth="1.7" fill="rgba(200,169,107,0.18)" />
      <path d="M8 28c3.2 2 12.8 2 16 0" stroke={STROKE_MUTED} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/* 13. Wave */
export function WaveIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M3 16h26" stroke={STROKE_MUTED} strokeWidth="1.2" strokeDasharray="2 2" />
      <path d="M3 16c3-9 6-9 9 0s6 9 9 0 5-9 8 0" stroke={STROKE_GOLD} strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

/* 14. Prism */
export function PrismIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <polygon points="16,5 6,25 26,25" stroke={STROKE_MAIN} strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M2.5 17.5l8.5-2" stroke={STROKE_MAIN} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M20.5 15.5l9-3M21 17.5h8.5M21.5 19.5l8 3" stroke={STROKE_GOLD} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/* 15. Microscope */
export function MicroscopeIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M13 5l5 2-4 11-5-2 4-11z" stroke={STROKE_MAIN} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M17 11a8 8 0 0 1 2 15H7" stroke={STROKE_GOLD} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M8 21h10" stroke={STROKE_MUTED} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M6 27h20" stroke={STROKE_MAIN} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/* 16. Calculator */
export function CalculatorIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="4" width="20" height="24" rx="3" stroke={STROKE_MAIN} strokeWidth="1.7" />
      <rect x="9.5" y="7.5" width="13" height="5" rx="1.2" stroke={STROKE_GOLD} strokeWidth="1.5" />
      <circle cx="11" cy="17" r="1.2" fill={STROKE_MUTED} />
      <circle cx="16" cy="17" r="1.2" fill={STROKE_MUTED} />
      <circle cx="21" cy="17" r="1.2" fill={STROKE_GOLD} />
      <circle cx="11" cy="22" r="1.2" fill={STROKE_MUTED} />
      <circle cx="16" cy="22" r="1.2" fill={STROKE_MUTED} />
      <circle cx="21" cy="22" r="1.2" fill={STROKE_GOLD} />
    </svg>
  );
}

/* 17. Geometry */
export function GeometryIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <polygon points="16,5 5,25 27,25" stroke={STROKE_MAIN} strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="16" cy="18.5" r="5" stroke={STROKE_GOLD} strokeWidth="1.5" />
      <path d="M16 5v20" stroke={STROKE_MUTED} strokeWidth="1.2" strokeDasharray="2.5 2.5" />
    </svg>
  );
}

/* 18. Graph */
export function GraphIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M5 5v22h22" stroke={STROKE_MAIN} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 23c4-1 6-12 10-12s4 7 9-4" stroke={STROKE_GOLD} strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="17" cy="11" r="2" fill={STROKE_GOLD} />
    </svg>
  );
}

/* 19. Equation */
export function EquationIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M5 10h8l-4 6 4 6H5" stroke={STROKE_GOLD} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 14h11M16 19h11" stroke={STROKE_MAIN} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/* 20. Integral */
export function IntegralIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M14 6c-2.5 0-3 2-3.5 5l-1 10c-.5 3-1 5-3.5 5" stroke={STROKE_GOLD} strokeWidth="2.1" strokeLinecap="round" />
      <path d="M17 12l6 10M23 12l-6 10" stroke={STROKE_MAIN} strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="14" cy="6" r="1.2" fill={STROKE_GOLD} />
      <circle cx="6" cy="26" r="1.2" fill={STROKE_GOLD} />
    </svg>
  );
}

/* 21. Vector */
export function VectorIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M6 26V7M6 7l-2.5 3.5M6 7l2.5 3.5" stroke={STROKE_MUTED} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 26h19M25 26l-3.5-2.5M25 26l-3.5 2.5" stroke={STROKE_MUTED} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 26L23 9M23 9h-5M23 9v5" stroke={STROKE_GOLD} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* 22. Thermometer */
export function ThermometerIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M13 6a3 3 0 0 1 6 0v12.2a5.2 5.2 0 1 1-6 0V6z" stroke={STROKE_MAIN} strokeWidth="1.7" />
      <circle cx="16" cy="22.5" r="2.6" fill={STROKE_GOLD} />
      <path d="M16 12v10" stroke={STROKE_GOLD} strokeWidth="2" strokeLinecap="round" />
      <path d="M22 9h3M22 13h2M22 17h3" stroke={STROKE_MUTED} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/* 23. Molecule */
export function MoleculeIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="3.4" stroke={STROKE_GOLD} strokeWidth="1.8" />
      <circle cx="8" cy="9" r="2.5" stroke={STROKE_MAIN} strokeWidth="1.6" />
      <circle cx="25" cy="10" r="2.5" stroke={STROKE_MAIN} strokeWidth="1.6" />
      <circle cx="10" cy="24" r="2.5" stroke={STROKE_MAIN} strokeWidth="1.6" />
      <circle cx="24" cy="23" r="2.2" stroke={STROKE_MUTED} strokeWidth="1.6" />
      <path d="M13.5 13.8l-3.5-3M18.8 14l4-2.6M13.8 18.5l-2.3 3.3M18.6 18.2l3.6 3.2" stroke={STROKE_MUTED} strokeWidth="1.5" />
    </svg>
  );
}

/* 24. Energy */
export function EnergyIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <polygon points="18,4 7,18 15.5,18 14,28 25,14 16.5,14" stroke={STROKE_GOLD} strokeWidth="1.8" strokeLinejoin="round" fill="rgba(200,169,107,0.14)" />
    </svg>
  );
}

/* 25. Rocket */
export function RocketIcon({ size = 24, className = '' }: SciIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M24 8c-6 0-11 3-14 8l6 6c5-3 8-8 8-14z" stroke={STROKE_MAIN} strokeWidth="1.7" strokeLinejoin="round" />
      <circle cx="18.5" cy="13.5" r="2" fill={STROKE_GOLD} />
      <path d="M10 16l-4 1 3 3M16 22l-1 4-3-3" stroke={STROKE_MUTED} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M7 25l3-3" stroke={STROKE_GOLD} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/* Backward-compatible exports used by existing components */
export const MechanicalGearsIcon = GearIcon;
export const Axis3DIcon = VectorIcon;
export const PlanetOrbitIcon = PlanetIcon;
export const PendulumWaveIcon = PendulumIcon;
export const QuantumAtomIcon = AtomIcon;
export const MagnetFluxIcon = MagnetIcon;
export const PrismOpticsIcon = PrismIcon;
export const ForceVectorIcon = VectorIcon;
