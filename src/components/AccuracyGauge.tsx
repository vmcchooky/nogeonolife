"use client";

import { useEffect, useId, useRef } from "react";

/**
 * Đồng hồ chính xác dạng chất lỏng theo mẫu Chooky gửi: vòng nét đứt,
 * sóng hai lớp trôi ngược pha (tổng hợp sin đa tần), số % trắng ở phần
 * ngập nước và sẫm ở phần khô. Vẽ bằng SVG + rAF cập nhật trực tiếp DOM
 * (không qua state React); tôn trọng prefers-reduced-motion.
 */
export function AccuracyGauge({ value, size = 40 }: { value: number; size?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const frontRef = useRef<SVGPathElement>(null);
  const backRef = useRef<SVGPathElement>(null);
  const maskRef = useRef<SVGPathElement>(null);
  const crestRef = useRef<SVGPathElement>(null);
  const numBaseRef = useRef<SVGTSpanElement>(null);
  const numWaveRef = useRef<SVGTSpanElement>(null);
  const targetRef = useRef(value);

  useEffect(() => {
    targetRef.current = value;
  }, [value]);

  useEffect(() => {
    const START_X = 24;
    const END_X = 196;
    const STEP_X = 4;
    const MIN_Y = 200;
    const MAX_Y = 20;

    const buildWavePaths = (baseY: number, t: number, ampScale: number) => {
      let dFront = "";
      let dCrest = "";
      let dBack = "";
      for (let x = START_X; x <= END_X; x += STEP_X) {
        const yFront = baseY + (Math.sin(x * 0.036 - t * 2.4) * 4.2 + Math.sin(x * 0.068 - t * 1.55 + 1.3) * 1.8) * ampScale;
        const yBack = baseY - 2.5 + (Math.sin(x * 0.032 + t * 1.85 + 2.1) * 4.0 + Math.cos(x * 0.058 - t * 1.15) * 1.6) * ampScale;
        const cmd = x === START_X ? "M" : "L";
        const xf = x.toFixed(1);
        dFront += `${cmd}${xf} ${yFront.toFixed(2)} `;
        dCrest += `${cmd}${xf} ${yFront.toFixed(2)} `;
        dBack += `${cmd}${xf} ${yBack.toFixed(2)} `;
      }
      const close = `L ${END_X} 215 L ${START_X} 215 Z`;
      return { front: dFront + close, back: dBack + close, crest: dCrest };
    };

    const draw = (percent: number, t: number) => {
      const baseY = MIN_Y - (percent / 100) * (MIN_Y - MAX_Y);
      const edgeDist = Math.min(percent, 100 - percent);
      const ampScale = Math.max(0, Math.min(1, edgeDist / 5));
      const paths = buildWavePaths(baseY, t, ampScale);
      frontRef.current?.setAttribute("d", paths.front);
      maskRef.current?.setAttribute("d", paths.front);
      backRef.current?.setAttribute("d", paths.back);
      crestRef.current?.setAttribute("d", paths.crest);
      const display = String(Math.round(percent));
      if (numBaseRef.current && numBaseRef.current.textContent !== display) {
        numBaseRef.current.textContent = display;
        if (numWaveRef.current) numWaveRef.current.textContent = display;
      }
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(targetRef.current, 0);
      return;
    }

    let raf = 0;
    let current = 0;
    let last = performance.now();
    const render = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const target = targetRef.current;
      current += (target - current) * (1 - Math.exp(-5.5 * dt));
      if (Math.abs(target - current) < 0.02) current = target;
      // Sóng vẫn trôi khi đứng yên, nhưng chỉ vẽ lại khi số hoặc sóng đổi nhịp.
      draw(current, now * 0.001);
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <span className="accuracy-gauge" style={{ width: size, height: size }} role="img" aria-label={`Độ chính xác ${value} phần trăm`}>
      <svg viewBox="0 0 220 220" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-ocean`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" className="liq-top" />
            <stop offset="45%" className="liq-mid" />
            <stop offset="100%" className="liq-deep" />
          </linearGradient>
          <radialGradient id={`${uid}-depth`} cx="50%" cy="40%" r="55%">
            <stop offset="70%" stopColor="transparent" />
            <stop offset="100%" stopColor="rgba(15, 23, 42, 0.07)" />
          </radialGradient>
          <clipPath id={`${uid}-bowl`}>
            <circle cx="110" cy="110" r="82" />
          </clipPath>
          <clipPath id={`${uid}-textmask`}>
            <path ref={maskRef} d="" />
          </clipPath>
        </defs>

        <circle cx="110" cy="110" r="98" className="gauge-card" />
        <circle cx="110" cy="110" r="94" fill="none" className="gauge-dash" strokeWidth="1.2" strokeDasharray="3.5 3.5" />
        <circle cx="110" cy="110" r="83" className="gauge-bowl" strokeWidth="1.5" />
        <circle cx="110" cy="110" r="82" fill={`url(#${uid}-depth)`} />

        <g textAnchor="middle">
          <text x="110" y="122">
            <tspan ref={numBaseRef} className="gauge-num gauge-num--base">0</tspan>
            <tspan className="gauge-pct gauge-pct--base" dx="2">%</tspan>
          </text>
        </g>

        <g clipPath={`url(#${uid}-bowl)`}>
          <path ref={backRef} className="gauge-wave-back" d="" />
          <path ref={frontRef} fill={`url(#${uid}-ocean)`} d="" />
          <path ref={crestRef} fill="none" className="gauge-crest" strokeWidth="1.4" d="" />
          <g clipPath={`url(#${uid}-textmask)`}>
            <circle className="gauge-bubble" cx="78" cy="175" r="2.4" />
            <circle className="gauge-bubble b2" cx="136" cy="182" r="3.2" />
            <circle className="gauge-bubble b3" cx="106" cy="188" r="2" />
            <g textAnchor="middle">
              <text x="110" y="122" fill="#FFFFFF">
                <tspan ref={numWaveRef} className="gauge-num">0</tspan>
                <tspan className="gauge-pct" fill="rgba(255,255,255,0.92)" dx="2">%</tspan>
              </text>
            </g>
          </g>
          <path d="M 48 62 A 76 76 0 0 1 172 62" fill="none" className="gauge-glare" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </svg>
    </span>
  );
}
