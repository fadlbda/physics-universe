'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Activity, BookmarkPlus, Flame, FlaskConical, Focus, Info, Magnet, Pause, Play, RotateCcw } from 'lucide-react';
import { MathFormula } from './MathFormula';
import { useApp } from './AppProvider';
import {
  ElectricCircuitIcon,
  GearIcon,
  GravityIcon,
  OrbitIcon,
  PendulumIcon,
  RocketIcon,
  VectorIcon,
  WaveIcon,
} from './PhysicsIcons';

type SimId =
  | 'kinematics'
  | 'freefall'
  | 'newton'
  | 'pendulum'
  | 'projectile'
  | 'collision'
  | 'circuit'
  | 'waves'
  | 'orbits'
  | 'emfield'
  | 'thermo'
  | 'optics'
  | 'shm';

const SIM_META: Array<{
  id: SimId;
  title: string;
  en: string;
  icon: React.ComponentType<{ size?: number }>;
  latex: string;
  assumptions: string;
}> = [
  {
    id: 'freefall',
    title: 'السقوط الحر',
    en: 'Free Fall',
    icon: GravityIcon,
    latex: 'y(t) = h_0 - \\frac{1}{2} g t^2,\\quad v_{\\text{impact}} = \\sqrt{2 g h_0}',
    assumptions: 'مجال جاذبية منتظم g قرب سطح الكوكب (h₀ ≪ R) مع إهمال مقاومة الغلاف الجوي والطفو.',
  },
  {
    id: 'projectile',
    title: 'حركة المقذوفات',
    en: 'Projectile Motion',
    icon: RocketIcon,
    latex: 'R = \\frac{v_0^2 \\sin(2\\theta)}{g},\\quad H_{\\max} = \\frac{v_0^2 \\sin^2\\theta}{2g}',
    assumptions: 'أرض مستوية، تسارع جاذبية ثابت g = 9.81 m/s²، وإهمال مقاومة الهواء وتأثير كوريوليس.',
  },
  {
    id: 'newton',
    title: 'قوانين نيوتن والاحتكاك',
    en: "Newton's Laws",
    icon: GearIcon,
    latex: 'a = \\frac{F - \\mu m g}{m},\\quad N = m g',
    assumptions: 'سطح أفقي مستوٍ ومعامل احتكاك حركي ثابت μ مع إهمال الدوران والانزلاق المرن (g = 9.81 m/s²).',
  },
  {
    id: 'pendulum',
    title: 'البندول الفيزيائي البسيط',
    en: 'Pendulum',
    icon: PendulumIcon,
    latex: '\\ddot{\\theta} + \\frac{g}{L}\\sin\\theta = 0,\\quad T_0 = 2\\pi\\sqrt{\\frac{L}{g}}',
    assumptions: 'تكامل عددي دقيق (RK4) بدون تقريب الزاوية الصغيرة؛ خيط عديم الكتلة وغير قابل للتمدد مع إهمال التخميد الهوائي.',
  },
  {
    id: 'collision',
    title: 'التصادمات المرنة وحفظ الزخم',
    en: 'Elastic Collisions',
    icon: GearIcon,
    latex: 'm_1 v_1 + m_2 v_2 = m_1 v_1\' + m_2 v_2\',\\quad e = \\frac{v_2\' - v_1\'}{v_1 - v_2}',
    assumptions: 'تصادم رأسي أحادي البعد معزول عن القوى الخارجية؛ e = 1 تصادم مرن تام، e = 0 غير مرن تام.',
  },
  {
    id: 'orbits',
    title: 'المدارات الكوكبية (كبلر)',
    en: 'Planetary Orbits',
    icon: OrbitIcon,
    latex: 'r(\\theta) = \\frac{a(1 - e^2)}{1 + e\\cos\\theta},\\quad T^2 \\propto a^3',
    assumptions: 'مسألة جسمين مثالية (كتلة الكوكب مهملة مقارنة بالنجم) مع إهمال الاضطرابات الكوكبية والنسبية العامة.',
  },
  {
    id: 'waves',
    title: 'الموجات والتداخل التراكبي',
    en: 'Wave Motion',
    icon: WaveIcon,
    latex: 'y(x,t) = A_1\\sin(kx - \\omega t) + A_2\\sin(kx + \\omega t)',
    assumptions: 'وسط خطي متجانس عديم التشتت يحقق مبدأ التراكب الخطي للموجات التوافقية.',
  },
  {
    id: 'circuit',
    title: 'الدوائر الكهربائية (أوم)',
    en: 'Electric Circuits',
    icon: ElectricCircuitIcon,
    latex: 'I = \\frac{V}{R_1 + R_2},\\quad V_1 = I R_1,\\quad P = V I = I^2 R_{\\text{eq}}',
    assumptions: 'مقاومات أومية خطية عند درجة حرارة ثابتة ومصدر جهد مستمر مثالي (مقاومة داخلية مهملة).',
  },
  {
    id: 'emfield',
    title: 'المجالات الكهرومغناطيسية (لورنتز)',
    en: 'Electromagnetic Fields',
    icon: Magnet,
    latex: '\\vec{F} = q(\\vec{v} \\times \\vec{B}),\\quad r_c = \\frac{m v}{|q| B},\\quad \\omega_c = \\frac{|q| B}{m}',
    assumptions: 'جسيم مشحون غير نسبي يتحرك عمودياً على مجال مغناطيسي منتظم B مع إهمال إشعاع السنكروترون.',
  },
  {
    id: 'thermo',
    title: 'الديناميكا الحرارية والغاز المثالي',
    en: 'Thermodynamics',
    icon: Flame,
    latex: 'P V = n R T,\\quad \\eta_{\\text{Carnot}} = 1 - \\frac{T_c}{T_h}',
    assumptions: 'غاز مثالي أحادي الذرة (R = 8.314 J/mol·K) مع تصادمات مرنة وحجم جزيئات مهمل.',
  },
  {
    id: 'optics',
    title: 'البصريات والعدسات الرقيقة',
    en: 'Optics & Lenses',
    icon: Focus,
    latex: '\\frac{1}{f} = \\frac{1}{d_o} + \\frac{1}{d_i},\\quad M = -\\frac{d_i}{d_o}',
    assumptions: 'تقريب العدسة الرقيقة والأشعة القريبة من المحور (Paraxial Approximation) في الهواء دون زيغ لوني.',
  },
  {
    id: 'shm',
    title: 'الحركة التوافقية البسيطة (النابض)',
    en: 'Simple Harmonic Motion',
    icon: Activity,
    latex: 'x(t) = A\\cos(\\omega t),\\quad \\omega = \\sqrt{\\frac{k}{m}},\\quad E = \\frac{1}{2}k A^2',
    assumptions: 'نابض مثالي يحقق قانون هوك F = -kx في مجال عديم الاحتكاك والتخميد.',
  },
  {
    id: 'kinematics',
    title: 'حركة الأجسام (الكينماتيكا)',
    en: 'Kinematics',
    icon: VectorIcon,
    latex: 'x(t) = v_0 t + \\frac{1}{2} a t^2,\\quad v(t) = v_0 + a t',
    assumptions: 'نموذج حركة خطية أحادية البعد بتسارع ثابت a مع إهمال مقاومة الهواء وتأثيرات النسبية (v ≪ c).',
  },
];

export function VirtualScienceLab() {
  const { user, notify } = useApp();
  const [activeSim, setActiveSim] = useState<SimId>('projectile');
  const [running, setRunning] = useState(true);
  const [resetNonce, setResetNonce] = useState(0);
  const [savingResult, setSavingResult] = useState(false);

  // Simulation parameters
  const [kinV0, setKinV0] = useState(4);
  const [kinA, setKinA] = useState(2.5);

  const [ffHeight, setFfHeight] = useState(80);
  const [ffG, setFfG] = useState(9.81);

  const [newtMass, setNewtMass] = useState(6);
  const [newtForce, setNewtForce] = useState(42);
  const [newtMu, setNewtMu] = useState(0.2);

  const [pendLen, setPendLen] = useState(2.0);
  const [pendAngleDeg, setPendAngleDeg] = useState(40);

  const [projV0, setProjV0] = useState(26);
  const [projAngleDeg, setProjAngleDeg] = useState(45);

  const [colM1, setColM1] = useState(4);
  const [colM2, setColM2] = useState(2);
  const [colV1, setColV1] = useState(6);
  const [colE, setColE] = useState(1.0);

  const [circV, setCircV] = useState(12);
  const [circR1, setCircR1] = useState(4);
  const [circR2, setCircR2] = useState(8);

  const [waveA1, setWaveA1] = useState(1.0);
  const [waveA2, setWaveA2] = useState(1.0);
  const [waveFreq, setWaveFreq] = useState(2.0);

  const [orbitEcc, setOrbitEcc] = useState(0.55);
  const [orbitA, setOrbitA] = useState(1.4);

  // New Phase 10 simulations state
  const [emB, setEmB] = useState(1.5); // Tesla
  const [emV, setEmV] = useState(8.0); // x10^6 m/s
  const [emQ, setEmQ] = useState(1); // Elementary charge multiple

  const [thermoT, setThermoT] = useState(350); // Kelvin
  const [thermoV, setThermoV] = useState(10); // Liters
  const [thermoN, setThermoN] = useState(2); // Moles

  const [optF, setOptF] = useState(15); // Focal length cm
  const [optDo, setOptDo] = useState(30); // Object distance cm

  const [shmK, setShmK] = useState(40); // Spring constant N/m
  const [shmM, setShmM] = useState(2); // Mass kg
  const [shmA, setShmA] = useState(0.8); // Amplitude m

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const meta = SIM_META.find((m) => m.id === activeSim) || SIM_META[0];

  // Computed live analytical readouts
  const readouts = (() => {
    switch (activeSim) {
      case 'kinematics': {
        const tRef = 5;
        return [
          { label: 'الإزاحة عند t=5s', val: `${(kinV0 * tRef + 0.5 * kinA * tRef * tRef).toFixed(2)} m` },
          { label: 'السرعة عند t=5s', val: `${(kinV0 + kinA * tRef).toFixed(2)} m/s` },
          { label: 'التسارع a', val: `${kinA.toFixed(2)} m/s²` },
        ];
      }
      case 'freefall': {
        const tFall = Math.sqrt((2 * ffHeight) / ffG);
        const vImp = Math.sqrt(2 * ffG * ffHeight);
        return [
          { label: 'زمن الوصول للأرض', val: `${tFall.toFixed(2)} s` },
          { label: 'سرعة الاصطدام', val: `${vImp.toFixed(2)} m/s` },
          { label: 'تسارع الجاذبية g', val: `${ffG.toFixed(2)} m/s²` },
        ];
      }
      case 'newton': {
        const fk = newtMu * newtMass * 9.81;
        const netF = Math.max(0, newtForce - fk);
        const acc = netF / newtMass;
        return [
          { label: 'قوة الاحتكاك f_k', val: `${fk.toFixed(2)} N` },
          { label: 'القوة المحصلة ΣF', val: `${netF.toFixed(2)} N` },
          { label: 'التسارع الناتج a', val: `${acc.toFixed(2)} m/s²` },
        ];
      }
      case 'pendulum': {
        const th0 = (pendAngleDeg * Math.PI) / 180;
        const tSmall = 2 * Math.PI * Math.sqrt(pendLen / 9.81);
        const tCorr = tSmall * (1 + (th0 * th0) / 16);
        return [
          { label: 'الدور (تقريب صغير)', val: `${tSmall.toFixed(3)} s` },
          { label: 'الدور الدقيق (مصحّح)', val: `${tCorr.toFixed(3)} s` },
          { label: 'التردد f', val: `${(1 / tCorr).toFixed(3)} Hz` },
        ];
      }
      case 'projectile': {
        const rad = (projAngleDeg * Math.PI) / 180;
        const tFlight = (2 * projV0 * Math.sin(rad)) / 9.81;
        const maxH = (projV0 * projV0 * Math.sin(rad) ** 2) / (2 * 9.81);
        const range = (projV0 * projV0 * Math.sin(2 * rad)) / 9.81;
        return [
          { label: 'المدى الأفقي R', val: `${range.toFixed(2)} m` },
          { label: 'أقصى ارتفاع H', val: `${maxH.toFixed(2)} m` },
          { label: 'زمن الطيران T', val: `${tFlight.toFixed(2)} s` },
        ];
      }
      case 'collision': {
        const v2Init = 0;
        const v1After = ((colM1 - colE * colM2) * colV1 + (1 + colE) * colM2 * v2Init) / (colM1 + colM2);
        const v2After = ((colM2 - colE * colM1) * v2Init + (1 + colE) * colM1 * colV1) / (colM1 + colM2);
        const pTot = colM1 * colV1;
        const keBefore = 0.5 * colM1 * colV1 * colV1;
        const keAfter = 0.5 * colM1 * v1After * v1After + 0.5 * colM2 * v2After * v2After;
        return [
          { label: "سرعة الكتلة 1 بعد التصادم v₁'", val: `${v1After.toFixed(2)} m/s` },
          { label: "سرعة الكتلة 2 بعد التصادم v₂'", val: `${v2After.toFixed(2)} m/s` },
          { label: 'الزخم الكلي / حفظ الطاقة', val: `${pTot.toFixed(1)} kg·m/s • ${((keAfter / Math.max(0.01, keBefore)) * 100).toFixed(0)}% KE` },
        ];
      }
      case 'circuit': {
        const req = circR1 + circR2;
        const I = circV / req;
        const P = circV * I;
        return [
          { label: 'التيار الكلي I', val: `${I.toFixed(3)} A` },
          { label: 'جهد R₁ / جهد R₂', val: `${(I * circR1).toFixed(2)} V / ${(I * circR2).toFixed(2)} V` },
          { label: 'القدرة المستهلكة P', val: `${P.toFixed(2)} W` },
        ];
      }
      case 'waves': {
        const maxAmp = waveA1 + waveA2;
        const minAmp = Math.abs(waveA1 - waveA2);
        return [
          { label: 'أقصى سعة تداخل بنّاء', val: `${maxAmp.toFixed(2)} وحدة` },
          { label: 'أدنى سعة تداخل هدّام', val: `${minAmp.toFixed(2)} وحدة` },
          { label: 'التردد الزاوي ω', val: `${(2 * Math.PI * waveFreq).toFixed(2)} rad/s` },
        ];
      }
      case 'orbits': {
        const rPeri = orbitA * (1 - orbitEcc);
        const rAph = orbitA * (1 + orbitEcc);
        const periodYr = Math.pow(orbitA, 1.5);
        return [
          { label: 'الحضيض / الأوج', val: `${rPeri.toFixed(2)} AU / ${rAph.toFixed(2)} AU` },
          { label: 'الدور المداري T (كبلر 3)', val: `${periodYr.toFixed(2)} سنة` },
          { label: 'نسبة السرعة v_p / v_a', val: `${((1 + orbitEcc) / Math.max(0.05, 1 - orbitEcc)).toFixed(2)}×` },
        ];
      }
      case 'emfield': {
        // Proton reference m = 1.6726e-27 kg, q = emQ * 1.602e-19 C, v = emV * 1e6 m/s
        const m = 1.6726e-27;
        const q = Math.abs(emQ) * 1.6022e-19;
        const v = emV * 1e6;
        const F = q * v * emB;
        const rcCm = ((m * v) / Math.max(1e-30, q * emB)) * 100;
        const freqMHz = (q * emB) / (2 * Math.PI * m) / 1e6;
        return [
          { label: 'قوة لورنتز المغناطيسية F', val: `${(F * 1e12).toFixed(2)} pN` },
          { label: 'نصف قطر السيكلوترون r_c', val: `${rcCm.toFixed(2)} cm` },
          { label: 'تردد السيكلوترون f_c', val: `${freqMHz.toFixed(2)} MHz` },
        ];
      }
      case 'thermo': {
        const R = 8.314;
        const vM3 = thermoV / 1000;
        const P_kPa = (thermoN * R * thermoT) / vM3 / 1000;
        const U_kJ = (1.5 * thermoN * R * thermoT) / 1000;
        const carnotPct = Math.max(0, (1 - 273 / Math.max(274, thermoT)) * 100);
        return [
          { label: 'الضغط P = nRT/V', val: `${P_kPa.toFixed(1)} kPa` },
          { label: 'الطاقة الداخلية U = 3/2 nRT', val: `${U_kJ.toFixed(2)} kJ` },
          { label: 'كفاءة كارنو (مقابل 273K)', val: `${carnotPct.toFixed(1)}%` },
        ];
      }
      case 'optics': {
        const invDi = 1 / optF - 1 / optDo;
        const isInf = Math.abs(invDi) < 1e-4;
        const di = isInf ? Infinity : 1 / invDi;
        const mag = isInf ? Infinity : -di / optDo;
        return [
          { label: 'بُعد الصورة d_i', val: isInf ? 'في اللانهاية ∞' : `${di.toFixed(2)} cm` },
          { label: 'التكبير الخطي M', val: isInf ? '∞' : `${mag.toFixed(2)}×` },
          { label: 'طبيعة الصورة', val: isInf ? 'أشعة متوازية' : di > 0 ? 'حقيقية مقلوبة' : 'تقديرية معتدلة' },
        ];
      }
      case 'shm': {
        const omegaShm = Math.sqrt(shmK / shmM);
        const period = (2 * Math.PI) / omegaShm;
        const totalE = 0.5 * shmK * shmA * shmA;
        return [
          { label: 'التردد الزاوي ω = √(k/m)', val: `${omegaShm.toFixed(2)} rad/s` },
          { label: 'الزمن الدوري T', val: `${period.toFixed(3)} s` },
          { label: 'الطاقة الكلية E = ½kA²', val: `${totalE.toFixed(2)} J` },
        ];
      }
    }
  })();

  const handleSaveExperiment = async () => {
    if (!user) {
      notify('سجّل الدخول لحفظ نتائج تجارب المختبر في مكتبتك العلمية', 'info');
      return;
    }
    setSavingResult(true);
    try {
      const paramsMap: Record<SimId, Record<string, number>> = {
        kinematics: { v0: kinV0, a: kinA },
        freefall: { h0: ffHeight, g: ffG },
        newton: { mass: newtMass, force: newtForce, mu: newtMu },
        pendulum: { L: pendLen, theta0Deg: pendAngleDeg },
        projectile: { v0: projV0, angleDeg: projAngleDeg },
        collision: { m1: colM1, m2: colM2, v1: colV1, e: colE },
        circuit: { V: circV, R1: circR1, R2: circR2 },
        waves: { A1: waveA1, A2: waveA2, freq: waveFreq },
        orbits: { e: orbitEcc, a: orbitA },
        emfield: { B: emB, v_1e6: emV, q: emQ },
        thermo: { T_K: thermoT, V_L: thermoV, n_mol: thermoN },
        optics: { f_cm: optF, do_cm: optDo },
        shm: { k: shmK, m: shmM, A: shmA },
      };
      const res = await fetch('/api/experiments/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          experimentId: activeSim,
          experimentTitle: meta.title,
          params: paramsMap[activeSim],
          metrics: readouts,
        }),
      });
      if (!res.ok) throw new Error();
      notify(`حُفظت نتائج تجربة «${meta.title}» في لوحة الطالب ومكتبتك العلمية`, 'success');
    } catch {
      notify('تعذر حفظ نتيجة التجربة', 'error');
    } finally {
      setSavingResult(false);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId = 0;
    let simT = 0;
    // Pendulum RK4 state
    let theta = (pendAngleDeg * Math.PI) / 180;
    let omega = 0;
    // Collision state
    let cX1 = 0.18;
    let cX2 = 0.56;
    let collided = false;
    let cv1 = colV1;
    let cv2 = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, Math.floor(rect.width));
      const h = Math.max(280, Math.floor(rect.height));
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const drawGrid = (w: number, h: number) => {
      ctx.fillStyle = '#090B0E';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(43, 49, 57, 0.55)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < w; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 40; gy < h; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }
    };

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, rect.width);
      const h = Math.max(280, rect.height);
      drawGrid(w, h);

      if (activeSim === 'kinematics') {
        const tMax = 6;
        const curT = simT % tMax;
        const maxDist = Math.max(10, kinV0 * tMax + 0.5 * kinA * tMax * tMax);
        const curX = kinV0 * curT + 0.5 * kinA * curT * curT;

        // Track
        const trackY = h * 0.28;
        ctx.strokeStyle = '#2B3139';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(32, trackY);
        ctx.lineTo(w - 32, trackY);
        ctx.stroke();

        const px = 32 + (curX / maxDist) * (w - 64);
        ctx.fillStyle = '#C8A96B';
        ctx.fillRect(px - 18, trackY - 22, 36, 20);
        ctx.fillStyle = '#F3F1EA';
        ctx.font = '12px monospace';
        ctx.fillText(`x=${curX.toFixed(1)}m  v=${(kinV0 + kinA * curT).toFixed(1)}m/s  t=${curT.toFixed(1)}s`, 24, 24);

        // x(t) curve graph in bottom half
        const gx0 = 36, gy0 = h - 28, gw = w - 72, gh = h * 0.44;
        ctx.strokeStyle = '#A4A8AD';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(gx0, gy0 - gh);
        ctx.lineTo(gx0, gy0);
        ctx.lineTo(gx0 + gw, gy0);
        ctx.stroke();

        ctx.strokeStyle = '#C8A96B';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) {
          const ti = (i / 60) * tMax;
          const xi = kinV0 * ti + 0.5 * kinA * ti * ti;
          const cx = gx0 + (ti / tMax) * gw;
          const cy = gy0 - (xi / maxDist) * gh;
          if (i === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(cx, cy);
        }
        ctx.stroke();

        const dotX = gx0 + (curT / tMax) * gw;
        const dotY = gy0 - (curX / maxDist) * gh;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(dotX, dotY, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (activeSim === 'freefall') {
        const tFall = Math.sqrt((2 * ffHeight) / ffG);
        const curT = simT % (tFall + 1.2);
        const effT = Math.min(curT, tFall);
        const yMeters = Math.max(0, ffHeight - 0.5 * ffG * effT * effT);
        const groundY = h - 36;
        const topY = 36;
        const ballY = topY + (1 - yMeters / ffHeight) * (groundY - topY);

        ctx.strokeStyle = '#C8A96B';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(30, groundY);
        ctx.lineTo(w - 30, groundY);
        ctx.stroke();

        // Tower & falling sphere
        ctx.strokeStyle = '#2B3139';
        ctx.strokeRect(w * 0.25 - 12, topY, 24, groundY - topY);
        ctx.fillStyle = '#C8A96B';
        ctx.beginPath();
        ctx.arc(w * 0.25 + 36, ballY, 11, 0, Math.PI * 2);
        ctx.fill();

        // Live y(t) graph on right side
        const gx0 = w * 0.52, gy0 = groundY, gw = w * 0.42, gh = groundY - topY;
        ctx.strokeStyle = '#A4A8AD';
        ctx.beginPath();
        ctx.moveTo(gx0, topY);
        ctx.lineTo(gx0, gy0);
        ctx.lineTo(gx0 + gw, gy0);
        ctx.stroke();

        ctx.strokeStyle = '#6B9EC8';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i <= 50; i++) {
          const ti = (i / 50) * tFall;
          const yi = ffHeight - 0.5 * ffG * ti * ti;
          const px = gx0 + (ti / tFall) * gw;
          const py = gy0 - (yi / ffHeight) * gh;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.fillStyle = '#F3F1EA';
        ctx.font = '12px monospace';
        ctx.fillText(`h=${yMeters.toFixed(1)}m  v=${(ffG * effT).toFixed(1)}m/s`, 24, 24);
      } else if (activeSim === 'newton') {
        const fk = newtMu * newtMass * 9.81;
        const netF = Math.max(0, newtForce - fk);
        const acc = netF / newtMass;
        const cycleT = simT % 5;
        const dist = 0.5 * acc * cycleT * cycleT;
        const groundY = h * 0.65;

        ctx.strokeStyle = '#2B3139';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(24, groundY);
        ctx.lineTo(w - 24, groundY);
        ctx.stroke();

        const bx = 60 + ((dist * 12) % Math.max(120, w - 160));
        ctx.fillStyle = '#171C22';
        ctx.strokeStyle = '#C8A96B';
        ctx.lineWidth = 2;
        ctx.fillRect(bx, groundY - 48, 64, 48);
        ctx.strokeRect(bx, groundY - 48, 64, 48);
        ctx.fillStyle = '#F3F1EA';
        ctx.font = '12px monospace';
        ctx.fillText(`${newtMass}kg`, bx + 14, groundY - 20);

        // Applied Force arrow (Gold)
        const fLen = Math.min(110, newtForce * 1.4);
        ctx.strokeStyle = '#C8A96B';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(bx + 64, groundY - 24);
        ctx.lineTo(bx + 64 + fLen, groundY - 24);
        ctx.stroke();
        ctx.fillText(`F=${newtForce}N`, bx + 68, groundY - 32);

        // Friction arrow (Crimson)
        const frLen = Math.min(90, fk * 1.4);
        if (frLen > 4) {
          ctx.strokeStyle = '#CF5B5B';
          ctx.beginPath();
          ctx.moveTo(bx, groundY - 12);
          ctx.lineTo(bx - frLen, groundY - 12);
          ctx.stroke();
          ctx.fillStyle = '#CF5B5B';
          ctx.fillText(`f=${fk.toFixed(1)}N`, Math.max(16, bx - frLen), groundY - 18);
        }
        ctx.fillStyle = '#F3F1EA';
        ctx.fillText(`a = ${acc.toFixed(2)} m/s²`, 24, 24);
      } else if (activeSim === 'pendulum') {
        const dt = 0.016;
        if (running) {
          // 4th-order Runge-Kutta integration for exact nonlinear pendulum
          const gL = 9.81 / pendLen;
          const k1t = omega;
          const k1w = -gL * Math.sin(theta);
          const k2t = omega + 0.5 * dt * k1w;
          const k2w = -gL * Math.sin(theta + 0.5 * dt * k1t);
          const k3t = omega + 0.5 * dt * k2w;
          const k3w = -gL * Math.sin(theta + 0.5 * dt * k2t);
          const k4t = omega + dt * k3w;
          const k4w = -gL * Math.sin(theta + dt * k3t);
          theta += (dt / 6) * (k1t + 2 * k2t + 2 * k3t + k4t);
          omega += (dt / 6) * (k1w + 2 * k2w + 2 * k3w + k4w);
        }

        const pivotX = w * 0.5;
        const pivotY = 44;
        const armPx = Math.min(h - 90, 72 + pendLen * 36);
        const bobX = pivotX + Math.sin(theta) * armPx;
        const bobY = pivotY + Math.cos(theta) * armPx;

        ctx.strokeStyle = '#A4A8AD';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(pivotX - 48, pivotY);
        ctx.lineTo(pivotX + 48, pivotY);
        ctx.stroke();

        // Equilibrium dashed line
        ctx.strokeStyle = 'rgba(164, 168, 173, 0.25)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(pivotX, pivotY);
        ctx.lineTo(pivotX, pivotY + armPx + 18);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = '#F3F1EA';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(pivotX, pivotY);
        ctx.lineTo(bobX, bobY);
        ctx.stroke();

        ctx.fillStyle = '#C8A96B';
        ctx.beginPath();
        ctx.arc(bobX, bobY, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#F3F1EA';
        ctx.font = '12px monospace';
        ctx.fillText(`θ=${((theta * 180) / Math.PI).toFixed(1)}°  ω=${omega.toFixed(2)} rad/s`, 24, 24);
      } else if (activeSim === 'projectile') {
        const rad = (projAngleDeg * Math.PI) / 180;
        const tFlight = Math.max(0.2, (2 * projV0 * Math.sin(rad)) / 9.81);
        const range = Math.max(1, (projV0 * projV0 * Math.sin(2 * rad)) / 9.81);
        const maxH = Math.max(1, (projV0 * projV0 * Math.sin(rad) ** 2) / (2 * 9.81));

        const ox = 36;
        const oy = h - 32;
        const scaleX = (w - 72) / Math.max(range, 10);
        const scaleY = (h - 76) / Math.max(maxH * 1.15, 5);
        const scale = Math.min(scaleX, scaleY);

        ctx.strokeStyle = '#2B3139';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(24, oy);
        ctx.lineTo(w - 24, oy);
        ctx.stroke();

        // Full parabolic trajectory
        ctx.strokeStyle = 'rgba(200, 169, 107, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i <= 70; i++) {
          const ti = (i / 70) * tFlight;
          const x = projV0 * Math.cos(rad) * ti;
          const y = projV0 * Math.sin(rad) * ti - 0.5 * 9.81 * ti * ti;
          const px = ox + x * scale;
          const py = oy - y * scale;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        const curT = simT % (tFlight + 0.8);
        const effT = Math.min(curT, tFlight);
        const cx = ox + projV0 * Math.cos(rad) * effT * scale;
        const cy = oy - Math.max(0, projV0 * Math.sin(rad) * effT - 0.5 * 9.81 * effT * effT) * scale;

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(cx, cy, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F3F1EA';
        ctx.font = '12px monospace';
        ctx.fillText(`R=${range.toFixed(1)}m  H=${maxH.toFixed(1)}m  t=${effT.toFixed(2)}s`, 24, 24);
      } else if (activeSim === 'collision') {
        const trackY = h * 0.55;
        if (running) {
          cX1 += cv1 * 0.0045;
          cX2 += cv2 * 0.0045;
          if (!collided && cX1 + 0.075 >= cX2) {
            collided = true;
            const nv1 = ((colM1 - colE * colM2) * cv1 + (1 + colE) * colM2 * cv2) / (colM1 + colM2);
            const nv2 = ((colM2 - colE * colM1) * cv2 + (1 + colE) * colM1 * cv1) / (colM1 + colM2);
            cv1 = nv1;
            cv2 = nv2;
          }
          if (cX2 > 0.94 || cX1 < 0.04 || cX1 > 0.94) {
            cX1 = 0.16;
            cX2 = 0.54;
            collided = false;
            cv1 = colV1;
            cv2 = 0;
          }
        }
        ctx.strokeStyle = '#2B3139';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(24, trackY + 24);
        ctx.lineTo(w - 24, trackY + 24);
        ctx.stroke();

        const x1 = cX1 * w;
        const x2 = cX2 * w;
        ctx.fillStyle = '#C8A96B';
        ctx.fillRect(x1 - 24, trackY - 24, 48, 48);
        ctx.fillStyle = '#6B9EC8';
        ctx.fillRect(x2 - 20, trackY - 20, 40, 44);

        ctx.fillStyle = '#090B0E';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(`${colM1}kg`, x1 - 14, trackY + 4);
        ctx.fillText(`${colM2}kg`, x2 - 12, trackY + 4);

        ctx.fillStyle = '#F3F1EA';
        ctx.font = '12px monospace';
        ctx.fillText(
          `${collided ? 'POST-COLLISION' : 'PRE-COLLISION'}  v₁=${cv1.toFixed(2)}m/s  v₂=${cv2.toFixed(2)}m/s  e=${colE.toFixed(2)}`,
          24,
          24
        );
      } else if (activeSim === 'circuit') {
        const req = circR1 + circR2;
        const I = circV / req;
        const left = w * 0.18, right = w * 0.82, top = 54, bottom = h - 46;

        // Wire loop
        ctx.strokeStyle = '#A4A8AD';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(left, top, right - left, bottom - top);

        // Battery on left edge
        ctx.fillStyle = '#171C22';
        ctx.fillRect(left - 24, (top + bottom) / 2 - 24, 48, 48);
        ctx.strokeStyle = '#C8A96B';
        ctx.strokeRect(left - 24, (top + bottom) / 2 - 24, 48, 48);
        ctx.fillStyle = '#C8A96B';
        ctx.font = 'bold 12px monospace';
        ctx.fillText(`${circV}V`, left - 14, (top + bottom) / 2 + 4);

        // Resistor R1 (top) & R2 (right)
        ctx.fillStyle = '#171C22';
        ctx.fillRect((left + right) / 2 - 36, top - 16, 72, 32);
        ctx.strokeStyle = '#6B9EC8';
        ctx.strokeRect((left + right) / 2 - 36, top - 16, 72, 32);
        ctx.fillStyle = '#F3F1EA';
        ctx.fillText(`R1=${circR1}Ω`, (left + right) / 2 - 24, top + 4);

        ctx.fillStyle = '#171C22';
        ctx.fillRect(right - 34, (top + bottom) / 2 - 18, 68, 36);
        ctx.strokeStyle = '#4DA885';
        ctx.strokeRect(right - 34, (top + bottom) / 2 - 18, 68, 36);
        ctx.fillStyle = '#F3F1EA';
        ctx.fillText(`R2=${circR2}Ω`, right - 24, (top + bottom) / 2 + 4);

        // Moving charge dots proportional to current I
        const perim = 2 * (right - left + bottom - top);
        const speed = Math.min(2.6, 0.3 + I * 0.65);
        for (let k = 0; k < 14; k++) {
          const s = ((k / 14) * perim + simT * 45 * speed) % perim;
          let px = left, py = top;
          const rw = right - left, rh = bottom - top;
          if (s < rw) { px = left + s; py = top; }
          else if (s < rw + rh) { px = right; py = top + (s - rw); }
          else if (s < 2 * rw + rh) { px = right - (s - rw - rh); py = bottom; }
          else { px = left; py = bottom - (s - 2 * rw - rh); }
          ctx.fillStyle = '#C8A96B';
          ctx.beginPath();
          ctx.arc(px, py, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#F3F1EA';
        ctx.font = '12px monospace';
        ctx.fillText(`I = ${I.toFixed(3)} A   P = ${(circV * I).toFixed(2)} W`, 24, 24);
      } else if (activeSim === 'waves') {
        const midY = h * 0.52;
        const ampScale = h * 0.16;
        // Wave 1 (subtle blue)
        ctx.strokeStyle = 'rgba(107, 158, 200, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const x = 20 + (i / 120) * (w - 40);
          const y = midY - waveA1 * Math.sin((i / 120) * Math.PI * 4 * waveFreq - simT * 3) * ampScale;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Wave 2 (subtle muted)
        ctx.strokeStyle = 'rgba(164, 168, 173, 0.45)';
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const x = 20 + (i / 120) * (w - 40);
          const y = midY - waveA2 * Math.sin((i / 120) * Math.PI * 4 * waveFreq + simT * 3) * ampScale;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Superposition Resultant (Gold)
        ctx.strokeStyle = '#C8A96B';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const x = 20 + (i / 120) * (w - 40);
          const y1 = waveA1 * Math.sin((i / 120) * Math.PI * 4 * waveFreq - simT * 3);
          const y2 = waveA2 * Math.sin((i / 120) * Math.PI * 4 * waveFreq + simT * 3);
          const y = midY - (y1 + y2) * ampScale;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (activeSim === 'orbits') {
        // Keplerian Orbits
        const cx = w * 0.5;
        const cy = h * 0.52;
        const aPx = Math.min(w * 0.36, h * 0.38) * (0.65 + (orbitA / 2.5) * 0.45);
        const bPx = aPx * Math.sqrt(Math.max(0.05, 1 - orbitEcc * orbitEcc));
        const cFocus = aPx * orbitEcc;
        const sunX = cx - cFocus;

        ctx.strokeStyle = 'rgba(200, 169, 107, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(cx, cy, aPx, bPx, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Sun at focus
        const sg = ctx.createRadialGradient(sunX, cy, 2, sunX, cy, 18);
        sg.addColorStop(0, '#FFFFFF');
        sg.addColorStop(0.45, '#C8A96B');
        sg.addColorStop(1, 'transparent');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sunX, cy, 18, 0, Math.PI * 2);
        ctx.fill();

        const M = simT * 1.1;
        let E = M;
        for (let it = 0; it < 4; it++) E = E - (E - orbitEcc * Math.sin(E) - M) / (1 - orbitEcc * Math.cos(E));
        const px = cx + aPx * Math.cos(E);
        const py = cy + bPx * Math.sin(E);

        ctx.strokeStyle = 'rgba(243, 241, 234, 0.35)';
        ctx.beginPath();
        ctx.moveTo(sunX, cy);
        ctx.lineTo(px, py);
        ctx.stroke();

        ctx.fillStyle = '#6B9EC8';
        ctx.beginPath();
        ctx.arc(px, py, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.textAlign = 'left';
        ctx.fillStyle = '#F3F1EA';
        ctx.font = '12px monospace';
        ctx.fillText(`e = ${orbitEcc.toFixed(2)}  a = ${orbitA.toFixed(2)} AU`, 24, 24);
      } else if (activeSim === 'emfield') {
        // Electromagnetic Fields: Uniform B-field into page (×) + Cyclotron circular orbit r = mv/(qB)
        const cx = w * 0.5;
        const cy = h * 0.52;
        ctx.strokeStyle = 'rgba(107, 158, 200, 0.32)';
        ctx.lineWidth = 1.2;
        for (let gx = 48; gx < w - 30; gx += 48) {
          for (let gy = 48; gy < h - 30; gy += 48) {
            ctx.beginPath();
            ctx.moveTo(gx - 5, gy - 5);
            ctx.lineTo(gx + 5, gy + 5);
            ctx.moveTo(gx + 5, gy - 5);
            ctx.lineTo(gx - 5, gy + 5);
            ctx.stroke();
          }
        }
        const rVisual = Math.min(h * 0.38, Math.max(26, (emV / Math.max(0.4, emB * Math.abs(emQ))) * 14));
        const omegaVis = (emB * Math.abs(emQ)) * 1.1;
        const angle = simT * omegaVis * (emQ >= 0 ? 1 : -1);

        ctx.strokeStyle = 'rgba(200, 169, 107, 0.5)';
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rVisual, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        const px = cx + Math.cos(angle) * rVisual;
        const py = cy + Math.sin(angle) * rVisual;

        // Centripetal Lorentz force arrow toward center
        ctx.strokeStyle = '#CF5B5B';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + (cx - px) * 0.42, py + (cy - py) * 0.42);
        ctx.stroke();

        ctx.fillStyle = emQ >= 0 ? '#C9A66B' : '#38BDF8';
        ctx.beginPath();
        ctx.arc(px, py, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#F3F1EA';
        ctx.font = '12px monospace';
        ctx.fillText(`B=${emB.toFixed(1)}T (into page ×)  v=${emV.toFixed(1)}×10⁶ m/s  q=${emQ > 0 ? '+' : ''}${emQ}e`, 24, 24);
      } else if (activeSim === 'thermo') {
        // Ideal Gas Chamber with piston width scaling with Volume V and kinetic speed scaling with √T
        const chamberLeft = 40;
        const chamberTop = 48;
        const chamberH = h - 88;
        const maxChamberW = w - 90;
        const chamberW = Math.max(110, (thermoV / 25) * maxChamberW);
        const speedScale = Math.sqrt(thermoT / 300);

        ctx.strokeStyle = '#C9A66B';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(chamberLeft, chamberTop, chamberW, chamberH);

        // Movable piston on right wall
        ctx.fillStyle = '#202832';
        ctx.fillRect(chamberLeft + chamberW, chamberTop, 18, chamberH);
        ctx.strokeStyle = '#A8ADB5';
        ctx.strokeRect(chamberLeft + chamberW, chamberTop, 18, chamberH);

        // Deterministic bouncing gas particles
        const count = Math.min(48, Math.round(thermoN * 10));
        const heatRatio = Math.min(1, Math.max(0, (thermoT - 200) / 600));
        const pColor = heatRatio > 0.6 ? '#E07A5F' : heatRatio > 0.3 ? '#C9A66B' : '#6B9EC8';
        ctx.fillStyle = pColor;
        for (let i = 0; i < count; i++) {
          const sx = (i * 37.3 + 17) % 100;
          const sy = (i * 53.7 + 29) % 100;
          const vx = (Math.cos(i * 1.7) * 55 + 20) * speedScale;
          const vy = (Math.sin(i * 2.3) * 55 + 15) * speedScale;
          const rawX = Math.abs(((sx + simT * vx) % (2 * (chamberW - 16)) + 2 * (chamberW - 16)) % (2 * (chamberW - 16)));
          const rawY = Math.abs(((sy + simT * vy) % (2 * (chamberH - 16)) + 2 * (chamberH - 16)) % (2 * (chamberH - 16)));
          const px = chamberLeft + 8 + (rawX > chamberW - 16 ? 2 * (chamberW - 16) - rawX : rawX);
          const py = chamberTop + 8 + (rawY > chamberH - 16 ? 2 * (chamberH - 16) - rawY : rawY);
          ctx.beginPath();
          ctx.arc(px, py, 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.textAlign = 'left';
        ctx.fillStyle = '#F3F1EA';
        ctx.font = '12px monospace';
        ctx.fillText(`T=${thermoT}K  V=${thermoV}L  n=${thermoN}mol  P=${((thermoN * 8.314 * thermoT) / thermoV).toFixed(1)}kPa`, 24, 24);
      } else if (activeSim === 'optics') {
        // Thin Converging Lens Ray Diagram: 1/f = 1/do + 1/di
        const cx = w * 0.5;
        const cy = h * 0.54;
        const pxPerCm = Math.min(w / 110, 4.6);

        // Optical Axis
        ctx.strokeStyle = 'rgba(168, 173, 181, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(20, cy);
        ctx.lineTo(w - 20, cy);
        ctx.stroke();

        // Thin Convex Lens
        ctx.strokeStyle = '#6B9EC8';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 8, h * 0.34, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Focal points F & F'
        const fPx = optF * pxPerCm;
        ctx.fillStyle = '#C9A66B';
        [cx - fPx, cx + fPx].forEach((fx) => {
          ctx.beginPath();
          ctx.arc(fx, cy, 4, 0, Math.PI * 2);
          ctx.fill();
        });

        // Object arrow on left
        const objX = Math.max(30, cx - optDo * pxPerCm);
        const objH = 54;
        ctx.strokeStyle = '#F4F1E9';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(objX, cy);
        ctx.lineTo(objX, cy - objH);
        ctx.stroke();

        const invDi = 1 / optF - 1 / optDo;
        if (Math.abs(invDi) > 1e-4) {
          const di = 1 / invDi;
          const mag = -di / optDo;
          const imgX = Math.max(24, Math.min(w - 24, cx + di * pxPerCm));
          const imgTopY = cy - objH * Math.max(-2.2, Math.min(2.2, mag));

          // Ray 1: parallel then through F'
          ctx.strokeStyle = '#C9A66B';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(objX, cy - objH);
          ctx.lineTo(cx, cy - objH);
          ctx.lineTo(imgX, imgTopY);
          ctx.stroke();

          // Ray 2: straight through optical center
          ctx.strokeStyle = 'rgba(77, 168, 133, 0.85)';
          ctx.beginPath();
          ctx.moveTo(objX, cy - objH);
          ctx.lineTo(cx, cy);
          ctx.lineTo(imgX, imgTopY);
          ctx.stroke();

          // Image Arrow
          ctx.strokeStyle = di > 0 ? '#C9A66B' : '#38BDF8';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(imgX, cy);
          ctx.lineTo(imgX, imgTopY);
          ctx.stroke();
        }
        ctx.textAlign = 'left';
        ctx.fillStyle = '#F3F1EA';
        ctx.font = '12px monospace';
        ctx.fillText(`f=${optF}cm  d_o=${optDo}cm`, 24, 24);
      } else {
        // Simple Harmonic Motion (Spring-Mass + live x(t) graph)
        const omegaShm = Math.sqrt(shmK / shmM);
        const xMeters = shmA * Math.cos(omegaShm * simT);
        const wallX = 36;
        const eqX = w * 0.52;
        const springY = h * 0.3;
        const massX = eqX + xMeters * Math.min(w * 0.28, 120);

        // Wall
        ctx.fillStyle = '#303945';
        ctx.fillRect(wallX - 8, springY - 34, 8, 68);

        // Zigzag Spring
        ctx.strokeStyle = '#A8ADB5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(wallX, springY);
        const coils = 14;
        const span = Math.max(30, massX - 24 - wallX);
        for (let c = 1; c < coils; c++) {
          const sx = wallX + (c / coils) * span;
          const sy = springY + (c % 2 === 0 ? -12 : 12);
          ctx.lineTo(sx, sy);
        }
        ctx.lineTo(massX - 24, springY);
        ctx.stroke();

        // Mass block
        ctx.fillStyle = '#C9A66B';
        ctx.fillRect(massX - 24, springY - 22, 48, 44);
        ctx.fillStyle = '#080A0D';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(`${shmM}kg`, massX - 14, springY + 4);

        // Live x(t) wave plot in lower half
        const gx0 = 36, gyMid = h * 0.74, gw = w - 72, gh = h * 0.16;
        ctx.strokeStyle = 'rgba(168, 173, 181, 0.35)';
        ctx.beginPath();
        ctx.moveTo(gx0, gyMid);
        ctx.lineTo(gx0 + gw, gyMid);
        ctx.stroke();

        ctx.strokeStyle = '#C9A66B';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i <= 100; i++) {
          const dtPlot = (i / 100) * 6;
          const val = shmA * Math.cos(omegaShm * (simT - (6 - dtPlot)));
          const px = gx0 + (i / 100) * gw;
          const py = gyMid - (val / 1.5) * gh;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#F3F1EA';
        ctx.font = '12px monospace';
        ctx.fillText(`x=${xMeters.toFixed(2)}m  ω=${omegaShm.toFixed(2)}rad/s  k=${shmK}N/m`, 24, 24);
      }

      if (running) {
        simT += 0.018;
        frameId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, [
    activeSim,
    running,
    resetNonce,
    kinV0,
    kinA,
    ffHeight,
    ffG,
    newtMass,
    newtForce,
    newtMu,
    pendLen,
    pendAngleDeg,
    projV0,
    projAngleDeg,
    colM1,
    colM2,
    colV1,
    colE,
    circV,
    circR1,
    circR2,
    waveA1,
    waveA2,
    waveFreq,
    orbitEcc,
    orbitA,
    emB,
    emV,
    emQ,
    thermoT,
    thermoV,
    thermoN,
    optF,
    optDo,
    shmK,
    shmM,
    shmA,
  ]);

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      {/* Simulation Selector Tabs (All 12 Core Scientific Simulations + Kinematics) */}
      <div className="glass-card" style={{ padding: 18, display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FlaskConical size={20} style={{ color: 'var(--gold)' }} aria-hidden="true" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>اختر التجربة العلمية ({SIM_META.length} محاكاة رياضية تفاعلية)</h2>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={savingResult}
              onClick={handleSaveExperiment}
            >
              <BookmarkPlus size={15} aria-hidden="true" />
              <span>{savingResult ? 'جارٍ الحفظ...' : 'حفظ نتائج التجربة'}</span>
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setRunning((r) => !r)}>
              {running ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
              <span>{running ? 'إيقاف مؤقت' : 'تشغيل'}</span>
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setResetNonce((n) => n + 1)}>
              <RotateCcw size={15} aria-hidden="true" />
              <span>إعادة الضبط</span>
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {SIM_META.map((item) => {
            const Icon = item.icon;
            const active = activeSim === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`btn btn-sm ${active ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => {
                  setActiveSim(item.id);
                  setResetNonce((n) => n + 1);
                }}
              >
                <Icon size={16} />
                <span>{item.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Simulation Stage + Controls */}
      <div className="course-detail-layout">
        <div className="glass-card" style={{ padding: 20, display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <span className="badge badge-gold mono">{meta.en}</span>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBlockStart: 6 }}>{meta.title}</h3>
            </div>
          </div>

          <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid var(--border-subtle)', background: '#090B0E' }}>
            <canvas
              ref={canvasRef}
              aria-label={`محاكاة تفاعلية: ${meta.title}`}
              style={{ inlineSize: '100%', blockSize: 'clamp(280px, 38vw, 380px)' }}
            />
          </div>

          {/* Live Analytical Readouts */}
          <div className="grid-3">
            {readouts.map((r) => (
              <div key={r.label} className="glass-panel" style={{ padding: 14, display: 'grid', gap: 4 }}>
                <span className="text-muted" style={{ fontSize: '0.78rem' }}>{r.label}</span>
                <strong className="mono" style={{ fontSize: '1.04rem', color: 'var(--gold)' }}>{r.val}</strong>
              </div>
            ))}
          </div>

          <MathFormula latex={meta.latex} />

          {/* Model Assumptions & Limits */}
          <div className="glass-panel" style={{ padding: 14, display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <Info size={18} style={{ color: 'var(--gold)', flexShrink: 0, marginBlockStart: 2 }} aria-hidden="true" />
            <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              <strong style={{ color: 'var(--text-primary)' }}>افتراضات وحدود النموذج العلمي: </strong>
              {meta.assumptions}
            </div>
          </div>
        </div>

        {/* Variable Controls Sidebar */}
        <aside className="glass-card" style={{ padding: 20, display: 'grid', gap: 16 }}>
          <h3 style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--gold)' }}>
            أدوات التحكم بالمتغيرات الفيزيائية
          </h3>

          {activeSim === 'kinematics' && (
            <>
              <ControlSlider label="السرعة الابتدائية v₀" value={kinV0} unit="m/s" min={0} max={20} step={0.5} onChange={setKinV0} />
              <ControlSlider label="التسارع الثابت a" value={kinA} unit="m/s²" min={0} max={10} step={0.5} onChange={setKinA} />
            </>
          )}

          {activeSim === 'freefall' && (
            <>
              <ControlSlider label="الارتفاع الابتدائي h₀" value={ffHeight} unit="m" min={10} max={200} step={5} onChange={setFfHeight} />
              <ControlSlider label="تسارع الجاذبية g" value={ffG} unit="m/s²" min={1.62} max={24.8} step={0.1} onChange={setFfG} />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {[
                  { n: 'القمر', g: 1.62 },
                  { n: 'المريخ', g: 3.72 },
                  { n: 'الأرض', g: 9.81 },
                  { n: 'المشتري', g: 24.79 },
                ].map((p) => (
                  <button key={p.n} type="button" className="btn btn-ghost btn-sm" onClick={() => setFfG(p.g)}>
                    {p.n} ({p.g})
                  </button>
                ))}
              </div>
            </>
          )}

          {activeSim === 'newton' && (
            <>
              <ControlSlider label="الكتلة m" value={newtMass} unit="kg" min={1} max={25} step={1} onChange={setNewtMass} />
              <ControlSlider label="القوة المؤثرة F" value={newtForce} unit="N" min={0} max={120} step={2} onChange={setNewtForce} />
              <ControlSlider label="معامل الاحتكاك μ" value={newtMu} unit="" min={0} max={0.8} step={0.05} onChange={setNewtMu} />
            </>
          )}

          {activeSim === 'pendulum' && (
            <>
              <ControlSlider label="طول الخيط L" value={pendLen} unit="m" min={0.5} max={4} step={0.1} onChange={setPendLen} />
              <ControlSlider label="زاوية الإزاحة الابتدائية θ₀" value={pendAngleDeg} unit="°" min={5} max={85} step={1} onChange={setPendAngleDeg} />
            </>
          )}

          {activeSim === 'projectile' && (
            <>
              <ControlSlider label="سرعة الإطلاق v₀" value={projV0} unit="m/s" min={8} max={50} step={1} onChange={setProjV0} />
              <ControlSlider label="زاوية الإطلاق θ" value={projAngleDeg} unit="°" min={10} max={80} step={1} onChange={setProjAngleDeg} />
            </>
          )}

          {activeSim === 'collision' && (
            <>
              <ControlSlider label="كتلة الجسم الأول m₁" value={colM1} unit="kg" min={1} max={12} step={0.5} onChange={setColM1} />
              <ControlSlider label="كتلة الجسم الثاني m₂" value={colM2} unit="kg" min={1} max={12} step={0.5} onChange={setColM2} />
              <ControlSlider label="سرعة الجسم الأول v₁" value={colV1} unit="m/s" min={1} max={12} step={0.5} onChange={setColV1} />
              <ControlSlider label="معامل الارتداد e (0 غير مرن، 1 مرن)" value={colE} unit="" min={0} max={1} step={0.05} onChange={setColE} />
            </>
          )}

          {activeSim === 'circuit' && (
            <>
              <ControlSlider label="جهد المصدر V" value={circV} unit="V" min={1} max={36} step={1} onChange={setCircV} />
              <ControlSlider label="المقاومة الأولى R₁" value={circR1} unit="Ω" min={1} max={30} step={1} onChange={setCircR1} />
              <ControlSlider label="المقاومة الثانية R₂" value={circR2} unit="Ω" min={1} max={30} step={1} onChange={setCircR2} />
            </>
          )}

          {activeSim === 'waves' && (
            <>
              <ControlSlider label="سعة الموجة الأولى A₁" value={waveA1} unit="" min={0} max={1.5} step={0.1} onChange={setWaveA1} />
              <ControlSlider label="سعة الموجة الثانية A₂" value={waveA2} unit="" min={0} max={1.5} step={0.1} onChange={setWaveA2} />
              <ControlSlider label="التردد النسبي f" value={waveFreq} unit="Hz" min={0.5} max={4} step={0.25} onChange={setWaveFreq} />
            </>
          )}

          {activeSim === 'orbits' && (
            <>
              <ControlSlider label="الشذوذ المداري e" value={orbitEcc} unit="" min={0} max={0.82} step={0.02} onChange={setOrbitEcc} />
              <ControlSlider label="نصف المحور الأكبر a" value={orbitA} unit="AU" min={0.5} max={2.5} step={0.1} onChange={setOrbitA} />
            </>
          )}

          {activeSim === 'emfield' && (
            <>
              <ControlSlider label="شدة المجال المغناطيسي B" value={emB} unit="T" min={0.5} max={5.0} step={0.1} onChange={setEmB} />
              <ControlSlider label="سرعة الجسيم v (×10⁶)" value={emV} unit="m/s" min={2} max={20} step={0.5} onChange={setEmV} />
              <ControlSlider label="الشحنة q (مضاعفات e)" value={emQ} unit="e" min={-3} max={3} step={1} onChange={(v) => setEmQ(v === 0 ? 1 : v)} />
            </>
          )}

          {activeSim === 'thermo' && (
            <>
              <ControlSlider label="درجة الحرارة المطلقة T" value={thermoT} unit="K" min={200} max={800} step={10} onChange={setThermoT} />
              <ControlSlider label="حجم الغاز V" value={thermoV} unit="L" min={4} max={25} step={1} onChange={setThermoV} />
              <ControlSlider label="عدد المولات n" value={thermoN} unit="mol" min={1} max={5} step={0.5} onChange={setThermoN} />
            </>
          )}

          {activeSim === 'optics' && (
            <>
              <ControlSlider label="البعد البؤري للعدسة f" value={optF} unit="cm" min={6} max={30} step={1} onChange={setOptF} />
              <ControlSlider label="بُعد الجسم عن العدسة d_o" value={optDo} unit="cm" min={8} max={60} step={1} onChange={setOptDo} />
            </>
          )}

          {activeSim === 'shm' && (
            <>
              <ControlSlider label="ثابت النابض k" value={shmK} unit="N/m" min={10} max={120} step={5} onChange={setShmK} />
              <ControlSlider label="الكتلة المتذبذبة m" value={shmM} unit="kg" min={0.5} max={10} step={0.5} onChange={setShmM} />
              <ControlSlider label="سعة الاهتزاز A" value={shmA} unit="m" min={0.2} max={1.4} step={0.1} onChange={setShmA} />
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

function ControlSlider({
  label,
  value,
  unit,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  const id = `slider-${label.replace(/\s+/g, '-')}`;
  return (
    <div style={{ display: 'grid', gap: 6 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <label htmlFor={id} style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          {label}
        </label>
        <span className="badge badge-gold mono">
          {value} {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ inlineSize: '100%', accentColor: '#C8A96B', cursor: 'pointer' }}
      />
    </div>
  );
}
