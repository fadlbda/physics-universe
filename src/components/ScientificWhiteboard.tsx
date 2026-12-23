'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Download, Eraser, Grid, Minus, PenTool, RotateCcw, Trash2 } from 'lucide-react';

type PenColor = '#F3F1EA' | '#C8A96B' | '#6B9EC8' | '#CF5B5B' | '#4DA885';
type DrawTool = 'pen' | 'line' | 'vector' | 'eraser';

const COLORS: Array<{ hex: PenColor; label: string }> = [
  { hex: '#F3F1EA', label: 'طباشير أبيض علمي' },
  { hex: '#C8A96B', label: 'ذهبي نجمي' },
  { hex: '#6B9EC8', label: 'أزرق فيزيائي' },
  { hex: '#4DA885', label: 'أخضر طيفي' },
  { hex: '#CF5B5B', label: 'أحمر متجهات' },
];

export function ScientificWhiteboard() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const startPtRef = useRef<{ x: number; y: number } | null>(null);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const snapshotRef = useRef<ImageData | null>(null);
  const historyRef = useRef<ImageData[]>([]);

  const [color, setColor] = useState<PenColor>('#F3F1EA');
  const [lineWidth, setLineWidth] = useState(2.5);
  const [tool, setTool] = useState<DrawTool>('pen');
  const [showAxes, setShowAxes] = useState(true);

  const drawBackdrop = (ctx: CanvasRenderingContext2D, w: number, h: number, axes: boolean) => {
    ctx.fillStyle = '#0B0E13';
    ctx.fillRect(0, 0, w, h);

    // Subtle scientific graph grid
    ctx.strokeStyle = 'rgba(43, 49, 57, 0.52)';
    ctx.lineWidth = 1;
    for (let x = 32; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 32; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    if (axes) {
      const cx = Math.floor(w / 2);
      const cy = Math.floor(h / 2);
      ctx.strokeStyle = 'rgba(200, 169, 107, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(16, cy);
      ctx.lineTo(w - 16, cy);
      ctx.moveTo(cx, 16);
      ctx.lineTo(cx, h - 16);
      ctx.stroke();

      ctx.fillStyle = 'rgba(200, 169, 107, 0.72)';
      ctx.font = '12px monospace';
      ctx.fillText('+X', w - 34, cy - 8);
      ctx.fillText('+Y', cx + 8, 26);
      ctx.fillText('O (0,0)', cx + 6, cy + 16);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect.width));
    const h = 440;
    canvas.width = w;
    canvas.height = h;
    drawBackdrop(ctx, w, h, showAxes);
    historyRef.current = [ctx.getImageData(0, 0, w, h)];
  }, [showAxes]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const drawVectorArrow = (
    ctx: CanvasRenderingContext2D,
    from: { x: number; y: number },
    to: { x: number; y: number },
    withHead: boolean
  ) => {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();

    if (withHead) {
      const angle = Math.atan2(to.y - from.y, to.x - from.x);
      const headLen = Math.max(10, lineWidth * 4.2);
      ctx.beginPath();
      ctx.moveTo(to.x, to.y);
      ctx.lineTo(to.x - headLen * Math.cos(angle - Math.PI / 6), to.y - headLen * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(to.x - headLen * Math.cos(angle + Math.PI / 6), to.y - headLen * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    historyRef.current.push(snap);
    if (historyRef.current.length > 25) historyRef.current.shift();
    snapshotRef.current = snap;
    drawingRef.current = true;
    const pt = getPoint(e);
    startPtRef.current = pt;
    lastPtRef.current = pt;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !canvasRef.current || !lastPtRef.current || !startPtRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);

    if (tool === 'line' || tool === 'vector') {
      if (snapshotRef.current) {
        ctx.putImageData(snapshotRef.current, 0, 0);
      }
      drawVectorArrow(ctx, startPtRef.current, pt, tool === 'vector');
      lastPtRef.current = pt;
      return;
    }

    ctx.strokeStyle = tool === 'eraser' ? '#0B0E13' : color;
    ctx.lineWidth = tool === 'eraser' ? lineWidth * 6 : lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPtRef.current = pt;
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    startPtRef.current = null;
    lastPtRef.current = null;
    snapshotRef.current = null;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || historyRef.current.length <= 1) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const prev = historyRef.current.pop();
    if (prev) ctx.putImageData(prev, 0, 0);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    drawBackdrop(ctx, canvas.width, canvas.height, showAxes);
  };

  const stampDiagram = (kind: 'atom' | 'orbit' | 'wave' | 'rotation' | 'lensing' | 'formula') => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    ctx.save();
    if (kind === 'atom') {
      ctx.strokeStyle = '#C8A96B';
      ctx.lineWidth = 1.8;
      [0.45, -0.45, Math.PI / 2].forEach((rot) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, 88, 30, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
      ctx.fillStyle = '#F3F1EA';
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'orbit') {
      ctx.strokeStyle = '#6B9EC8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 130, 74, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#C8A96B';
      ctx.beginPath();
      ctx.arc(cx - 70, cy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F3F1EA';
      ctx.beginPath();
      ctx.arc(cx + 92, cy - 52, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'wave') {
      ctx.strokeStyle = '#C8A96B';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const x = 40 + (i / 140) * (canvas.width - 80);
        const y = cy - Math.sin((i / 140) * Math.PI * 6) * 58;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else if (kind === 'rotation') {
      // Galaxy Dark Matter Rotation Curve (Observed flat vs Newtonian drop)
      const ox = 64;
      const oy = canvas.height - 64;
      const gx = Math.min(340, canvas.width - 120);
      ctx.strokeStyle = '#A4A8AD';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(ox, oy - 160);
      ctx.lineTo(ox, oy);
      ctx.lineTo(ox + gx, oy);
      ctx.stroke();

      // Observed flat curve (Dark Matter halo)
      ctx.strokeStyle = '#C8A96B';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.quadraticCurveTo(ox + gx * 0.16, oy - 130, ox + gx * 0.35, oy - 125);
      ctx.lineTo(ox + gx, oy - 122);
      ctx.stroke();

      // Expected Keplerian drop (Visible matter only)
      ctx.strokeStyle = '#6B9EC8';
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.quadraticCurveTo(ox + gx * 0.18, oy - 125, ox + gx * 0.32, oy - 108);
      ctx.quadraticCurveTo(ox + gx * 0.62, oy - 65, ox + gx, oy - 36);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#C8A96B';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('Observed v(r) ≈ const (Dark Matter 27%)', ox + 82, oy - 134);
      ctx.fillStyle = '#6B9EC8';
      ctx.fillText('Expected v(r) ∝ 1/√r (Visible Only)', ox + 96, oy - 22);
    } else if (kind === 'lensing') {
      // Gravitational Lensing ray bending around massive cluster
      const leftX = Math.max(44, cx - 190);
      const rightX = Math.min(canvas.width - 44, cx + 190);
      ctx.fillStyle = '#C8A96B';
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(200, 169, 107, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#F3F1EA';
      ctx.lineWidth = 2;
      [-72, 72].forEach((offset) => {
        ctx.beginPath();
        ctx.moveTo(leftX, cy);
        ctx.quadraticCurveTo(cx, cy + offset, rightX, cy);
        ctx.stroke();
      });
      ctx.fillStyle = '#6B9EC8';
      ctx.beginPath();
      ctx.arc(leftX, cy, 7, 0, Math.PI * 2);
      ctx.arc(rightX, cy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F3F1EA';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('θ = 4GM / (c²b)  — Gravitational Lensing', leftX, cy - 86);
    } else {
      ctx.fillStyle = '#F3F1EA';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('iℏ ∂ψ/∂t = Ĥψ   |   H² = (8πG/3)ρ + Λc²/3', 28, 48);
      ctx.fillStyle = '#C8A96B';
      ctx.font = 'bold 15px monospace';
      ctx.fillText('v(r) = √(GM(r)/r)   |   c = 299,792,458 m/s', 28, 78);
    }
    ctx.restore();
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `likardo-physics-board-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="glass-card" style={{ padding: 20, display: 'grid', gap: 14 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div>
          <span className="badge badge-gold">أسلوب الأستاذ Likardo (@likardo54) • الرسام والفيزيائي الرياضي</span>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBlockStart: 6 }}>
            السبورة الفيزيائية والرسم العلمي التفاعلي
          </h2>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowAxes((v) => !v)}>
            <Grid size={15} aria-hidden="true" />
            <span>{showAxes ? 'إخفاء المحاور' : 'إظهار المحاور'}</span>
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleUndo}>
            <RotateCcw size={15} aria-hidden="true" />
            <span>تراجع</span>
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleClear}>
            <Trash2 size={15} aria-hidden="true" />
            <span>مسح السبورة</span>
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleDownload}>
            <Download size={15} aria-hidden="true" />
            <span>حفظ الرسم PNG</span>
          </button>
        </div>
      </div>

      {/* Classic Rock-Solid Drawing Toolbar */}
      <div className="glass-panel" style={{ padding: 12, display: 'grid', gap: 10 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                className={`btn btn-sm ${tool !== 'eraser' && color === c.hex ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => {
                  if (tool === 'eraser') setTool('pen');
                  setColor(c.hex);
                }}
                aria-label={c.label}
                style={{ minInlineSize: 40, paddingInline: 10 }}
              >
                <span
                  style={{
                    inlineSize: 14,
                    blockSize: 14,
                    borderRadius: 2,
                    background: c.hex,
                    border: '1px solid #090B0E',
                    display: 'inline-block',
                  }}
                />
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn btn-sm ${tool === 'pen' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setTool('pen')}
            >
              <PenTool size={15} aria-hidden="true" />
              <span>قلم حر</span>
            </button>
            <button
              type="button"
              className={`btn btn-sm ${tool === 'line' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setTool('line')}
            >
              <Minus size={15} aria-hidden="true" />
              <span>خط مستقيم</span>
            </button>
            <button
              type="button"
              className={`btn btn-sm ${tool === 'vector' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setTool('vector')}
            >
              <ArrowUpRight size={15} aria-hidden="true" />
              <span>متجه قوة/سرعة</span>
            </button>
            <button
              type="button"
              className={`btn btn-sm ${tool === 'eraser' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setTool('eraser')}
            >
              <Eraser size={15} aria-hidden="true" />
              <span>ممحاة</span>
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginInlineStart: 'auto' }}>
            <label htmlFor="wb-size" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>السماكة:</label>
            <input
              id="wb-size"
              type="range"
              min={1}
              max={8}
              step={0.5}
              value={lineWidth}
              onChange={(e) => setLineWidth(Number(e.target.value))}
              style={{ inlineSize: 90, accentColor: '#C8A96B' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, paddingBlockStart: 8, borderBlockStart: '1px solid var(--border-subtle)' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => stampDiagram('atom')}>+ رسم ذرة</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => stampDiagram('orbit')}>+ مدار كبلر</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => stampDiagram('wave')}>+ موجة</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => stampDiagram('rotation')}>+ منحنى المادة المظلمة</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => stampDiagram('lensing')}>+ عدسة الجاذبية</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => stampDiagram('formula')}>+ معادلات السبورة</button>
        </div>
      </div>

      {/* Drawing Canvas */}
      <div style={{ border: '1px solid var(--border-subtle)', borderRadius: 4, overflow: 'hidden' }}>
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label="سبورة الفيزياء والرسم العلمي التفاعلي"
          style={{
            inlineSize: '100%',
            blockSize: 440,
            cursor: tool === 'eraser' ? 'cell' : 'crosshair',
            touchAction: 'none',
          }}
        />
      </div>
    </div>
  );
}
