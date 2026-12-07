import React from "react";
import { Easing } from "remotion";
import { FPS, H, W, lerp, p } from "./ui";

const BASE = 575;
export const CUT_AT = 38.55;
const CUT_Y = 410;

type Head = { id: string; bx: number; hx: number; hy: number; start: number; dur: number; phase: number; fromY: number };
const heads: Head[] = [
  { id: "L", bx: 205, hx: 105, hy: 255, start: 35.95, dur: 1.3, phase: 0, fromY: BASE - 40 },
  { id: "C", bx: 240, hx: 240, hy: 170, start: 36.15, dur: 1.3, phase: 1.7, fromY: BASE - 40 },
  { id: "R", bx: 275, hx: 375, hy: 265, start: 36.35, dur: 1.3, phase: 3.1, fromY: BASE - 40 },
  { id: "C1", bx: 240, hx: 160, hy: 150, start: 39.5, dur: 1.2, phase: 4.2, fromY: CUT_Y },
  { id: "C2", bx: 240, hx: 320, hy: 140, start: 39.7, dur: 1.2, phase: 5.5, fromY: CUT_Y },
];

const headPos = (h: Head, frame: number) => {
  const g = p(frame, h.start, h.start + h.dur);
  return {
    g,
    x: lerp(h.bx, h.hx, g) + Math.sin(frame / 20 + h.phase) * 9 * g,
    y: lerp(h.fromY, h.hy, g) + Math.cos(frame / 26 + h.phase) * 6 * g,
  };
};

const HeadShape: React.FC<{ x: number; y: number; dir: number; glow: number }> = ({ x, y, dir, glow }) => (
  <g transform={`translate(${x} ${y}) scale(${dir} 1)`}>
    <polygon points="-14,-12 -28,-36 -4,-16" fill="#e8d9a0" />
    <ellipse cx={0} cy={0} rx={28} ry={18} fill="#3fa58a" />
    <ellipse cx={26} cy={5} rx={17} ry={10} fill="#3fa58a" />
    <path d="M10 11 Q28 19 42 9" stroke="#1e5e4c" strokeWidth={2} fill="none" />
    <circle cx={8} cy={-5} r={6 + glow * 7} fill="#ffb347" opacity={0.22 + 0.3 * glow} />
    <circle cx={8} cy={-5} r={4.5} fill="#ffd76a" />
    <circle cx={9} cy={-5} r={1.6} fill="#2a1a00" />
  </g>
);

const NeckHead: React.FC<{ h: Head; frame: number; glow: number; clip?: string }> = ({ h, frame, glow, clip }) => {
  const { x, y, g } = headPos(h, frame);
  if (g <= 0.01) return null;
  const d = `M${h.bx} ${BASE} C${h.bx} ${BASE - (BASE - y) * 0.55} ${x} ${y + (BASE - y) * 0.4} ${x} ${y}`;
  return (
    <g clipPath={clip ? `url(#${clip})` : undefined}>
      <path d={d} stroke="#1f5e4c" strokeWidth={36} strokeLinecap="round" fill="none" />
      <path d={d} stroke="#3fa58a" strokeWidth={29} strokeLinecap="round" fill="none" />
      <HeadShape x={x} y={y} dir={h.hx >= h.bx ? 1 : -1} glow={glow} />
    </g>
  );
};

export const Hydra: React.FC<{ frame: number; glow: number }> = ({ frame, glow }) => {
  const t = frame / FPS;
  const cut = t >= CUT_AT;
  const fall = p(frame, CUT_AT + 0.1, CUT_AT + 1.1, Easing.in(Easing.quad));
  const slash = p(frame, CUT_AT - 0.05, CUT_AT + 0.2, (x) => x);
  const slashOp = 1 - p(frame, CUT_AT + 0.2, CUT_AT + 0.5, (x) => x);
  const C = heads[1];
  const rip = (frame / 50) % 1;
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <clipPath id="hyLow"><rect x={0} y={CUT_Y} width={W} height={H} /></clipPath>
        <clipPath id="hyUp"><rect x={0} y={0} width={W} height={CUT_Y} /></clipPath>
      </defs>
      {heads.map((h) => (h.id === "C" ? null : <NeckHead key={h.id} h={h} frame={frame} glow={glow} />))}
      {!cut && <NeckHead h={C} frame={frame} glow={glow} />}
      {cut && (
        <>
          <NeckHead h={C} frame={frame} glow={glow} clip="hyLow" />
          {fall < 1 && (
            <g
              opacity={1 - fall}
              transform={`translate(240 ${CUT_Y}) translate(${50 * fall} ${260 * fall}) rotate(${40 * fall}) translate(-240 ${-CUT_Y})`}
            >
              <NeckHead h={C} frame={frame} glow={glow} clip="hyUp" />
            </g>
          )}
          <ellipse cx={240} cy={CUT_Y} rx={15} ry={6} fill="#ff8a65" opacity={0.85 * (1 - p(frame, CUT_AT + 0.2, CUT_AT + 1.2))} />
        </>
      )}
      <ellipse cx={240} cy={BASE + 12} rx={150} ry={32} fill="#10304a" />
      <ellipse cx={240} cy={BASE + 14} rx={120 + rip * 80} ry={18 + rip * 14} fill="none" stroke="#3ee6c3" strokeOpacity={(1 - rip) * 0.4} strokeWidth={2} />
      {t >= CUT_AT - 0.05 && t <= CUT_AT + 0.5 && (
        <>
          <line x1={150} y1={CUT_Y + 55} x2={lerp(150, 330, slash)} y2={lerp(CUT_Y + 55, CUT_Y - 55, slash)} stroke="#fff" strokeOpacity={0.35 * slashOp} strokeWidth={14} strokeLinecap="round" />
          <line x1={150} y1={CUT_Y + 55} x2={lerp(150, 330, slash)} y2={lerp(CUT_Y + 55, CUT_Y - 55, slash)} stroke="#fff" strokeOpacity={slashOp} strokeWidth={4} strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};
