import React from "react";
import { lerp, W, H } from "./ui";

export type Pt = { x: number; y: number };
const ang = (i: number) => ((i - 1) / 13) * Math.PI * 2 - Math.PI / 2;
export const ringPos = (i: number): Pt =>
  i === 0 ? { x: 240, y: 330 } : { x: 240 + Math.cos(ang(i)) * (i % 2 ? 185 : 105), y: 330 + Math.sin(ang(i)) * (i % 2 ? 215 : 125) };
export const clusterPos = (i: number): Pt =>
  i === 0 ? { x: 240, y: 330 } : { x: 240 + Math.cos(ang(i)) * (14 + (i % 3) * 9), y: 330 + Math.sin(ang(i)) * (14 + (i % 3) * 9) };
export const spreadPos = (i: number): Pt =>
  i === 0 ? { x: 240, y: 330 } : { x: 240 + Math.cos(ang(i) + 0.25) * (195 + (i % 3) * 12), y: 330 + Math.sin(ang(i) + 0.25) * (222 + (i % 2) * 14) };

const edges: [number, number][] = [];
for (let i = 1; i <= 13; i++) {
  edges.push([i, (i % 13) + 1]);
  edges.push([i, ((i + 1) % 13) + 1]);
  if (i % 2 === 1) edges.push([0, i]);
}

export const Graph: React.FC<{
  frame: number; pos: (i: number) => Pt; alive: (i: number) => number; hub: number; glow: number; color?: string; packets?: boolean; fade?: number;
}> = ({ frame, pos, alive, hub, glow, color = "#3ee6c3", packets = true, fade = 1 }) => (
  <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: fade }}>
    {edges.map(([a, b], k) => {
      const pa = pos(a);
      const pb = pos(b);
      const al = Math.min(alive(a), alive(b), 1) * (a === 0 || b === 0 ? hub : 1);
      if (al <= 0.01) return null;
      const tt = (frame / 42 + k * 0.37) % 1;
      const u = k % 2 ? 1 - tt : tt;
      return (
        <g key={k}>
          <line x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke={color} strokeOpacity={0.35 * al} strokeWidth={1.5} />
          {packets && <circle cx={lerp(pa.x, pb.x, u)} cy={lerp(pa.y, pb.y, u)} r={3} fill="#fff" opacity={0.9 * al} />}
        </g>
      );
    })}
    {Array.from({ length: 14 }).map((_, i) => {
      const pt = pos(i);
      const a = alive(i) * (i === 0 ? hub : 1);
      if (a <= 0.01) return null;
      const r = (i === 0 ? 17 : 9) * a;
      return (
        <g key={i}>
          <circle cx={pt.x} cy={pt.y} r={r * 2.4} fill={color} opacity={(0.1 + 0.2 * glow) * Math.min(a, 1)} />
          <circle cx={pt.x} cy={pt.y} r={r} fill="#0b1230" stroke={color} strokeWidth={2.5} />
          <circle cx={pt.x} cy={pt.y} r={r * 0.45} fill={color} />
        </g>
      );
    })}
  </svg>
);
