'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useApp } from './AppProvider';

type SceneMode = 'deep' | 'solar' | 'atomic' | 'spacetime';

const SCENE_ORDER: SceneMode[] = ['deep', 'solar', 'atomic', 'spacetime'];

const SCENE_META: Record<SceneMode, { label: string; hud: string; eq: string }> = {
  deep: {
    label: 'Deep Universe • الكون العميق',
    hud: 'DEEP UNIVERSE • GALAXY, BLACK HOLE & COMETS',
    eq: 'R_s = 2GM / c²  •  H² = (8πG/3)ρ + Λc²/3',
  },
  solar: {
    label: 'Solar System • المجموعة الشمسية',
    hud: 'SOLAR SYSTEM • SATURN RINGS & PLANETARY ORBITS',
    eq: 'T² = (4π² / GM) a³  •  vₑ = √(2GM / R)',
  },
  atomic: {
    label: 'Atomic Universe • الكون الذري 3D',
    hud: 'ATOMIC UNIVERSE • 3D QUANTUM & CHEMICAL ORBITALS',
    eq: 'iℏ ∂ψ/∂t = (−ℏ²/2m ∇² + V) ψ  •  Δx·Δp ≥ ℏ/2',
  },
  spacetime: {
    label: 'Spacetime • نسيج الزمكان',
    hud: 'SPACETIME VISUALIZATION • CURVATURE & GRAVITY WAVES',
    eq: 'G_μν + Λg_μν = (8πG/c⁴) T_μν',
  },
};

export function PhysicsHeroCanvas() {
  const { prefs } = useApp();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const [modeIndex, setModeIndex] = useState(0);
  const mode = SCENE_ORDER[modeIndex];

  useEffect(() => {
    const interval = setInterval(() => {
      setModeIndex((prev) => (prev + 1) % SCENE_ORDER.length);
    }, 5200);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion =
      prefs.reducedMotion ||
      (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    let frameId = 0;
    let t = 0;

    const starPalette = ['#F4F1E9', '#C9A66B', '#5EA9D6', '#9D86CC', '#49B394'];
    const stars = Array.from({ length: 90 }, (_, i) => ({
      x: ((i * 73.13) % 100) / 100,
      y: ((i * 41.77) % 100) / 100,
      r: 0.65 + ((i * 17) % 10) * 0.14,
      depth: 0.35 + ((i * 29) % 10) * 0.08,
      twinkle: (i * 1.37) % (Math.PI * 2),
      color: starPalette[i % starPalette.length],
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(280, Math.floor(rect.width));
      const h = Math.max(280, Math.floor(rect.height));
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(280, rect.width);
      const h = Math.max(280, rect.height);
      const ptr = pointerRef.current;
      ptr.x += (ptr.tx - ptr.x) * 0.07;
      ptr.y += (ptr.ty - ptr.y) * 0.07;

      const cx = w * 0.5 + ptr.x * 12;
      const cy = h * 0.5 + ptr.y * 9;

      // Deep Observatory Space Backdrop (#080A0D)
      const bgGrad = ctx.createLinearGradient(0, 0, w, h);
      bgGrad.addColorStop(0, '#06080B');
      bgGrad.addColorStop(0.5, '#0B1018');
      bgGrad.addColorStop(1, '#080A0D');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Subtle Nebula Clouds
      const neb1 = ctx.createRadialGradient(cx - w * 0.2, cy - h * 0.15, 10, cx - w * 0.1, cy, w * 0.55);
      neb1.addColorStop(0, 'rgba(94, 169, 214, 0.18)');
      neb1.addColorStop(0.45, 'rgba(157, 134, 204, 0.1)');
      neb1.addColorStop(1, 'transparent');
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, w, h);

      const neb2 = ctx.createRadialGradient(cx + w * 0.22, cy + h * 0.18, 8, cx + w * 0.15, cy + h * 0.1, w * 0.45);
      neb2.addColorStop(0, 'rgba(201, 166, 107, 0.16)');
      neb2.addColorStop(1, 'transparent');
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, w, h);

      // Starfield
      for (const s of stars) {
        const sx = (s.x * w + ptr.x * 16 * s.depth + w) % w;
        const sy = (s.y * h + ptr.y * 12 * s.depth + h) % h;
        const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.2 + s.twinkle));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (mode === 'deep') {
        // 1. Deep Universe: Spiral Galaxy + Black Hole Accretion Disk + Shooting Comet
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.12);
        for (let arm = 0; arm < 3; arm++) {
          const baseA = (arm * Math.PI * 2) / 3;
          for (let j = 6; j < 42; j++) {
            const r = j * (Math.min(w, h) * 0.0082);
            const theta = baseA + j * 0.22;
            const gx = Math.cos(theta) * r * 1.35;
            const gy = Math.sin(theta) * r * 0.58;
            ctx.fillStyle = j % 3 === 0 ? 'rgba(201,166,107,0.75)' : j % 2 === 0 ? 'rgba(94,169,214,0.65)' : 'rgba(244,241,233,0.55)';
            ctx.beginPath();
            ctx.arc(gx, gy, 1.3 + (j % 3) * 0.45, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();

        // Central Black Hole & Golden Accretion Ring
        const bhR = Math.min(w, h) * 0.095;
        const acc = ctx.createRadialGradient(cx, cy, bhR * 0.85, cx, cy, bhR * 2.2);
        acc.addColorStop(0, 'rgba(201, 166, 107, 0.92)');
        acc.addColorStop(0.38, 'rgba(217, 130, 72, 0.45)');
        acc.addColorStop(1, 'transparent');
        ctx.fillStyle = acc;
        ctx.beginPath();
        ctx.arc(cx, cy, bhR * 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#030406';
        ctx.beginPath();
        ctx.arc(cx, cy, bhR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(244, 241, 233, 0.72)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Shooting Comet across top sky
        const cometP = (t * 0.28) % 1.4;
        const cometX = w * (1.1 - cometP * 0.95);
        const cometY = h * (0.14 + cometP * 0.32);
        const tailGrad = ctx.createLinearGradient(cometX, cometY, cometX + 68, cometY - 24);
        tailGrad.addColorStop(0, 'rgba(244, 241, 233, 0.92)');
        tailGrad.addColorStop(0.4, 'rgba(94, 169, 214, 0.5)');
        tailGrad.addColorStop(1, 'transparent');
        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(cometX, cometY);
        ctx.lineTo(cometX + 68, cometY - 24);
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(cometX, cometY, 2.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (mode === 'solar') {
        // 2. Solar System: Luminous Sun + 3D Shaded Planets + Detailed Ringed Saturn
        const sun = ctx.createRadialGradient(cx, cy, 4, cx, cy, 28);
        sun.addColorStop(0, '#FFF8DF');
        sun.addColorStop(0.42, '#C9A66B');
        sun.addColorStop(0.75, 'rgba(201, 166, 107, 0.25)');
        sun.addColorStop(1, 'transparent');
        ctx.fillStyle = sun;
        ctx.beginPath();
        ctx.arc(cx, cy, 28, 0, Math.PI * 2);
        ctx.fill();

        const planets = [
          { rx: w * 0.13, ry: h * 0.11, spd: 1.75, r: 4.5, col: '#B5B8C0', ring: false },
          { rx: w * 0.22, ry: h * 0.18, spd: 1.15, r: 6.8, col: '#5EA9D6', ring: false },
          { rx: w * 0.31, ry: h * 0.26, spd: 0.78, r: 8.5, col: '#D6B67D', ring: true },
          { rx: w * 0.41, ry: h * 0.34, spd: 0.52, r: 6.5, col: '#9D86CC', ring: false },
        ];
        for (const p of planets) {
          ctx.strokeStyle = 'rgba(201, 166, 107, 0.22)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(cx, cy, p.rx, p.ry, 0, 0, Math.PI * 2);
          ctx.stroke();

          const px = cx + Math.cos(t * p.spd) * p.rx;
          const py = cy + Math.sin(t * p.spd) * p.ry;
          const pg = ctx.createRadialGradient(px - p.r * 0.3, py - p.r * 0.3, 1, px, py, p.r);
          pg.addColorStop(0, '#FFFFFF');
          pg.addColorStop(0.4, p.col);
          pg.addColorStop(1, '#10141A');
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fill();

          if (p.ring) {
            ctx.strokeStyle = 'rgba(201, 166, 107, 0.85)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(px, py, p.r * 2.2, p.r * 0.72, -0.32, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      } else if (mode === 'atomic') {
        // 3. Atomic Universe 3D: Multi-Shell Quantum Orbitals & Proton/Neutron Nucleus
        const shells = [
          { rx: w * 0.36, ry: h * 0.14, rot: 0.45, spd: 1.4, col: '#5EA9D6' },
          { rx: w * 0.36, ry: h * 0.14, rot: -0.45, spd: -1.2, col: '#C9A66B' },
          { rx: w * 0.34, ry: h * 0.14, rot: Math.PI / 2, spd: 1.05, col: '#9D86CC' },
          { rx: w * 0.24, ry: h * 0.1, rot: 0.08, spd: -1.55, col: '#49B394' },
        ];
        for (const sh of shells) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(sh.rot + t * 0.14);
          ctx.strokeStyle = sh.col;
          ctx.globalAlpha = 0.48;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(0, 0, sh.rx, sh.ry, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;

          const px = Math.cos(t * sh.spd) * sh.rx;
          const py = Math.sin(t * sh.spd) * sh.ry;
          const glow = ctx.createRadialGradient(px, py, 1, px, py, 13);
          glow.addColorStop(0, '#FFFFFF');
          glow.addColorStop(0.45, sh.col);
          glow.addColorStop(1, 'transparent');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(px, py, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        const nucPts = [
          { dx: -6, dy: -5, col: '#D96B6B' },
          { dx: 6, dy: -4, col: '#5EA9D6' },
          { dx: -5, dy: 6, col: '#5EA9D6' },
          { dx: 5, dy: 6, col: '#C9A66B' },
          { dx: 0, dy: 0, col: '#F4F1E9' },
        ];
        for (const np of nucPts) {
          const rx = np.dx * Math.cos(t) - np.dy * Math.sin(t);
          const ry = np.dx * Math.sin(t) + np.dy * Math.cos(t);
          ctx.fillStyle = np.col;
          ctx.beginPath();
          ctx.arc(cx + rx, cy + ry, 5.4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // 4. Spacetime Visualization: Warped 3D Gravity Well + Gravitational Wave Ripples
        const planetR = Math.min(w, h) * 0.18;
        ctx.strokeStyle = 'rgba(201, 166, 107, 0.24)';
        ctx.lineWidth = 1.1;
        for (let r = 0; r <= 9; r++) {
          ctx.beginPath();
          for (let c = 0; c <= 18; c++) {
            const gx = (c / 18) * w;
            const gyBase = h * 0.28 + (r / 9) * (h * 0.65);
            const dist = Math.hypot(gx - cx, gyBase - cy);
            const dip = 56 * Math.exp(-(dist * dist) / (planetR * planetR * 4.2));
            const ripple = Math.sin(dist * 0.08 - t * 2.8) * 3.2;
            const gy = gyBase + dip + ripple;
            if (c === 0) ctx.moveTo(gx, gy);
            else ctx.lineTo(gx, gy);
          }
          ctx.stroke();
        }
        // Central Massive Sphere warping spacetime
        const sg = ctx.createRadialGradient(cx - planetR * 0.3, cy - planetR * 0.3, 3, cx, cy, planetR);
        sg.addColorStop(0, '#F4F1E9');
        sg.addColorStop(0.32, '#C9A66B');
        sg.addColorStop(0.7, '#283240');
        sg.addColorStop(1, '#080A0D');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(cx, cy - 8, planetR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Precision Observatory Frame Brackets
      ctx.strokeStyle = 'rgba(201, 166, 107, 0.5)';
      ctx.lineWidth = 1.5;
      const bLen = 14;
      ctx.beginPath();
      ctx.moveTo(12, 12 + bLen); ctx.lineTo(12, 12); ctx.lineTo(12 + bLen, 12);
      ctx.moveTo(w - 12 - bLen, 12); ctx.lineTo(w - 12, 12); ctx.lineTo(w - 12, 12 + bLen);
      ctx.moveTo(12, h - 12 - bLen); ctx.lineTo(12, h - 12); ctx.lineTo(12 + bLen, h - 12);
      ctx.moveTo(w - 12 - bLen, h - 12); ctx.lineTo(w - 12, h - 12); ctx.lineTo(w - 12, h - 12 - bLen);
      ctx.stroke();

      ctx.fillStyle = 'rgba(244, 241, 233, 0.85)';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(SCENE_META[mode].hud, 22, 26);

      if (!reduceMotion) {
        t += 0.018;
        frameId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, [mode, prefs.reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    pointerRef.current.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  return (
    <div
      className="glass-card"
      style={{ padding: 16, display: 'grid', gap: 12 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        pointerRef.current.tx = 0;
        pointerRef.current.ty = 0;
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
        {SCENE_ORDER.map((key, idx) => (
          <button
            key={key}
            type="button"
            className={`btn btn-sm ${modeIndex === idx ? 'btn-primary' : 'btn-ghost'}`}
            style={{ minBlockSize: 38, paddingInline: 11, fontSize: '0.78rem' }}
            onClick={() => setModeIndex(idx)}
          >
            {SCENE_META[key].label}
          </button>
        ))}
      </div>

      <div
        style={{
          borderRadius: 14,
          overflow: 'hidden',
          border: '1px solid var(--border-subtle)',
          background: '#080A0D',
        }}
      >
        <canvas
          ref={canvasRef}
          aria-label="المشهد الفضائي التفاعلي للمنصة: الكون العميق، المجموعة الشمسية، الكون الذري، ونسيج الزمكان"
          style={{ inlineSize: '100%', blockSize: 'clamp(265px, 34vw, 340px)' }}
        />
      </div>

      <div
        className="formula-box mono"
        style={{ fontSize: '0.82rem', color: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
      >
        <Sparkles size={14} style={{ color: 'var(--gold)', flexShrink: 0 }} aria-hidden="true" />
        <span>{SCENE_META[mode].eq}</span>
      </div>
    </div>
  );
}
