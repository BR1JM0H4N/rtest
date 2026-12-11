import React from "react";
import { interpolateColors } from "remotion";
import { lerp } from "./ui";

const INK = "#090c18";

/* ---------------- the man ---------------- */
export const manPoints = (crouch: number, reach: number, drop: number) => {
  const sy = 1 - 0.4 * crouch;
  const tn = Math.tan((12 * crouch * Math.PI) / 180);
  const carry = { x: 32 + 4 * crouch, y: -92 * sy };
  const ground = { x: 46, y: -9 };
  const hand = { x: lerp(carry.x, ground.x, drop), y: lerp(carry.y, ground.y, drop) };
  return { sy, tn, hand, lantern: { x: hand.x, y: hand.y + 13 }, head: { x: 158 * sy * tn, y: -158 * sy }, reach };
};

export const Man: React.FC<{
  frame: number; crouch: number; reach: number; drop: number; light: number; phase: number; redEyes: number; smoke: number;
}> = ({ frame, crouch, reach, drop, light, phase, redEyes, smoke }) => {
  const { sy, tn, hand, lantern, head } = manPoints(crouch, reach, drop);
  const lean = 12 * crouch;
  const sw = Math.sin(phase) * 16;
  const sh = (y: number) => -y * sy * tn; // sideways shift of a body point at height y
  const shR = { x: 14 + sh(-138), y: -138 * sy };
  const shL = { x: -14 + sh(-138), y: -138 * sy };
  const rest = { x: -24, y: -96 * sy };
  const rp = { x: 66 + head.x * 0.3, y: -150 * sy };
  const tremble = Math.sin(frame / 3) * 2 * reach;
  const free = { x: lerp(rest.x, rp.x, reach), y: lerp(rest.y, rp.y, reach) + tremble };
  const lit = Math.min(1, light);
  const glass = interpolateColors(lit, [0, 1], ["#2b3150", "#ffd27a"]);
  return (
    <g transform="translate(240 575)">
      <g stroke={INK} strokeWidth={11} strokeLinecap="round">
        <line x1={-7} y1={-70 * sy} x2={-7 + sw} y2={0} />
        <line x1={7} y1={-70 * sy} x2={7 - sw} y2={0} />
      </g>
      <g transform={`skewX(${-lean}) scale(1 ${sy})`}>
        <path d="M-24 -38 L-17 -140 Q0 -150 17 -140 L24 -38 Z" fill={INK} />
        <path d="M17 -140 L24 -38" stroke="#ffb060" strokeWidth={2} opacity={0.45 * lit} fill="none" />
      </g>
      <g stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none">
        <path d={`M${shR.x} ${shR.y} L${hand.x} ${hand.y}`} />
        <path d={`M${shL.x} ${shL.y} L${free.x} ${free.y}`} />
      </g>
      <ellipse cx={head.x} cy={head.y} rx={15} ry={17} fill={INK} />
      <path d={`M${head.x - 15} ${head.y + 2} Q${head.x} ${head.y - 26} ${head.x + 15} ${head.y + 2}`} fill={INK} />
      <ellipse cx={head.x + 4} cy={head.y} rx={13} ry={15} fill="none" stroke="#ffb060" strokeWidth={1.5} opacity={0.35 * lit} />
      {redEyes > 0.01 && (
        <g opacity={redEyes}>
          <circle cx={head.x + 7} cy={head.y + 1} r={6} fill="#ff2a2a" opacity={0.3} />
          <circle cx={head.x + 12} cy={head.y + 1} r={6} fill="#ff2a2a" opacity={0.3} />
          <circle cx={head.x + 7} cy={head.y + 1} r={2.2} fill="#ff4a4a" />
          <circle cx={head.x + 12} cy={head.y + 1} r={2.2} fill="#ff4a4a" />
        </g>
      )}
      <g transform={`translate(${lantern.x} ${lantern.y})`}>
        <line x1={0} y1={-13} x2={0} y2={-9} stroke="#2a2018" strokeWidth={2} />
        <rect x={-7} y={-9} width={14} height={18} rx={3} fill={glass} stroke="#2a2018" strokeWidth={2} />
        <rect x={-8} y={-11} width={16} height={3} fill="#2a2018" />
      </g>
      {smoke > 0.01 &&
        [0, 1, 2, 3].map((i) => {
          const age = ((frame * 0.5 + i * 12) % 48) / 48;
          return <circle key={i} cx={lantern.x + Math.sin(frame / 6 + i * 2) * 5 * age} cy={lantern.y - 12 - age * 44} r={3 + age * 6} fill="#8a90a8" opacity={smoke * (1 - age) * 0.35} />;
        })}
    </g>
  );
};

/* ---------------- the people he protected ---------------- */
export const Person: React.FC<{ x: number; kind: "child" | "woman" | "elder"; warm: number; dir: number; bob: number }> = ({ x, kind, warm, dir, bob }) => {
  const fill = interpolateColors(warm, [0, 1], ["#131833", "#3a2d3a"]);
  const rim = { stroke: "#ffb060", strokeWidth: 1.5, strokeOpacity: 0.5 * warm };
  return (
    <g transform={`translate(${x} ${580 + bob}) scale(${dir} 1)`}>
      {kind === "child" && (
        <g fill={fill} {...rim}>
          <circle cx={0} cy={-78} r={10} />
          <path d="M-11 -66 Q0 -72 11 -66 L15 -22 L-15 -22 Z" />
          <rect x={-8} y={-22} width={5} height={22} />
          <rect x={3} y={-22} width={5} height={22} />
        </g>
      )}
      {kind === "woman" && (
        <g fill={fill} {...rim}>
          <circle cx={0} cy={-137} r={12} />
          <circle cx={-5} cy={-148} r={6} />
          <path d="M-14 -122 Q0 -128 14 -122 L27 -30 L-27 -30 Z" />
          <rect x={-9} y={-30} width={6} height={30} />
          <rect x={3} y={-30} width={6} height={30} />
        </g>
      )}
      {kind === "elder" && (
        <g fill={fill} {...rim} transform="rotate(9)">
          <circle cx={4} cy={-116} r={11} />
          <path d="M-13 -104 Q0 -110 13 -104 L19 -28 L-19 -28 Z" />
          <rect x={-9} y={-28} width={6} height={28} />
          <rect x={3} y={-28} width={6} height={28} />
          <line x1={24} y1={-74} x2={28} y2={0} stroke="#2a2438" strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

export const Heart: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <path d="M0 6 C-10 -2 -8 -10 0 -5 C8 -10 10 -2 0 6 Z" transform={`translate(${x} ${y}) scale(${s})`} fill="#ff9aa8" opacity={o} />
);

/* ---------------- the crowd ---------------- */
export const crowdList = [
  { x: 36, y: 592, s: 0.95 }, { x: 92, y: 602, s: 1.05 }, { x: 152, y: 566, s: 0.85 },
  { x: 328, y: 566, s: 0.85 }, { x: 388, y: 602, s: 1.05 }, { x: 444, y: 592, s: 0.95 },
  { x: 22, y: 548, s: 0.7 }, { x: 120, y: 540, s: 0.65 }, { x: 360, y: 540, s: 0.65 }, { x: 458, y: 548, s: 0.7 },
];
export const torchPos = (i: number, off: number) => {
  const m = crowdList[i];
  const dir = m.x < 240 ? 1 : -1;
  return { x: m.x + off + -dir * 20 * m.s, y: m.y - 172 * m.s, dir };
};

export const CrowdMember: React.FC<{ frame: number; i: number; alpha: number; off: number }> = ({ frame, i, alpha, off }) => {
  const m = crowdList[i];
  const dir = m.x < 240 ? 1 : -1;
  const jab = 5 * Math.sin(frame / 5 + i);
  const fl = 1 + 0.25 * Math.sin(frame * 0.8 + i * 3) * Math.cos(frame * 0.37 + i);
  const rim = { stroke: "#ff9a4a", strokeWidth: 1.4, strokeOpacity: 0.45 };
  return (
    <g transform={`translate(${m.x + off} ${m.y}) scale(${m.s})`} opacity={alpha}>
      <g fill="#07080f">
        <circle cx={0} cy={-136} r={11} />
        <path d="M-16 -32 L-12 -118 Q0 -126 12 -118 L16 -32 Z" {...rim} />
        <rect x={-9} y={-32} width={7} height={32} />
        <rect x={3} y={-32} width={7} height={32} />
      </g>
      <g stroke="#07080f" strokeWidth={8} strokeLinecap="round" fill="none">
        <path d={`M${-dir * 10} -114 L${-dir * 20} -150`} />
        <path d={`M${dir * 10} -114 L${dir * (36 + jab)} -104`} />
      </g>
      <line x1={-dir * 20} y1={-150} x2={-dir * 20} y2={-168} stroke="#2a1a10" strokeWidth={3} />
      <ellipse cx={-dir * 20} cy={-176} rx={6 * fl} ry={10 * fl} fill="#ffb347" />
      <ellipse cx={-dir * 20} cy={-174} rx={3} ry={6} fill="#fff3b0" />
    </g>
  );
};

/* ---------------- the monster the world makes ---------------- */
export const Monster: React.FC<{ frame: number; sc: number; op: number; eyes: number }> = ({ frame, sc, op, eyes }) => {
  const breathe = 1 + 0.012 * Math.sin(frame / 14);
  return (
    <g transform={`translate(240 592) scale(${sc * breathe}) translate(-100 -300)`} opacity={op}>
      <g fill="#04050a">
        <path d="M100 300 L40 300 C30 220 40 160 70 130 C60 110 62 85 78 70 L68 30 L88 55 C95 50 105 50 112 55 L132 30 L122 70 C138 85 140 110 130 130 C160 160 170 220 160 300 Z" />
        <path d="M65 150 C30 190 5 230 8 285 L20 275 L24 290 L34 272 L42 285 C45 240 60 200 80 175 Z" />
        <path d="M135 150 C170 190 195 230 192 285 L180 275 L176 290 L166 272 L158 285 C155 240 140 200 120 175 Z" />
      </g>
      <g opacity={eyes}>
        <ellipse cx={88} cy={96} rx={9} ry={5} fill="#ff2a2a" opacity={0.25} />
        <ellipse cx={112} cy={96} rx={9} ry={5} fill="#ff2a2a" opacity={0.25} />
        <path d="M82 94 L95 98 L82 99 Z" fill="#ff5a4a" />
        <path d="M118 94 L105 98 L118 99 Z" fill="#ff5a4a" />
      </g>
    </g>
  );
};
