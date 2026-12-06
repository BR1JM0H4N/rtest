import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { cues } from "./subtitles";
import { Dragon } from "./Dragon";
import { FPS } from "./Root";

const W = 480;
const H = 854;
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const ridge = (w: number, base: number, amp: number, k: number) => {
  let d = `M0 ${H}`;
  for (let x = 0; x <= w; x += 20) {
    const y = base - amp * (Math.sin(x / (60 + k * 9)) + 0.5 * Math.sin(x / 23 + k));
    d += ` L${x} ${y.toFixed(1)}`;
  }
  return d + ` L${w} ${H} Z`;
};

const Mountains: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <svg width={W + 120} height={H} style={{ position: "absolute", left: -60 - frame * 0.08 + 0 }}>
      <path d={ridge(W + 120, 560, 70, 1)} fill="#2a2457" />
    </svg>
    <svg width={W + 280} height={H} style={{ position: "absolute", left: -140 - frame * 0.2 }}>
      <path d={ridge(W + 280, 650, 55, 4)} fill="#1b1a40" />
    </svg>
  </>
);

const Forest: React.FC<{ frame: number }> = ({ frame }) => {
  const wind = interpolate(frame, [f(2.5), f(4), f(6.7), f(8)], [1.5, 6, 6, 1.5], clamp);
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
      <rect x={0} y={760} width={W} height={H - 760} fill="#0b1a1c" />
      {Array.from({ length: 11 }).map((_, i) => {
        const x = i * 46 - 10;
        const h = 120 + rand(i) * 90;
        const sway = Math.sin(frame / 12 + i) * wind;
        return (
          <g key={i} transform={`rotate(${sway} ${x} 780)`}>
            {[0, 1, 2].map((t) => (
              <polygon
                key={t}
                points={`${x - 34 + t * 6},${780 - t * h * 0.28} ${x},${780 - h * (0.55 + t * 0.2)} ${x + 34 - t * 6},${780 - t * h * 0.28}`}
                fill={i % 2 ? "#10302b" : "#0d2825"}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
};

const Leaves: React.FC<{ frame: number }> = ({ frame }) => {
  const op = interpolate(frame, [f(2.5), f(3.2), f(6.5), f(7.5)], [0, 1, 1, 0], clamp);
  return (
    <>
      {Array.from({ length: 16 }).map((_, i) => {
        const sp = 2 + rand(i + 9) * 3;
        const x = W + 20 - ((frame * sp + rand(i) * 700) % (W + 60));
        const y = 420 + rand(i + 3) * 330 + Math.sin(frame / 8 + i) * 18;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 9,
              height: 5,
              borderRadius: "50%",
              background: i % 2 ? "#9fe3a8" : "#d8f2a0",
              opacity: op * 0.8,
              transform: `rotate(${frame * 6 + i * 40}deg)`,
            }}
          />
        );
      })}
    </>
  );
};

const Birds: React.FC<{ frame: number }> = ({ frame }) => {
  const perchT = interpolate(frame, [f(18.4), f(19.2)], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const alpha = interpolate(frame, [0, 20], [0, 1], clamp);
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: alpha }}>
      {Array.from({ length: 5 }).map((_, i) => {
        const flyX = W + 30 - ((frame * (1.6 + i * 0.25) + i * 140) % (W + 80));
        const flyY = 130 + i * 38 + Math.sin(frame / 15 + i) * 10;
        const perchX = 300 + i * 30;
        const perchY = 700 - (i % 2) * 8;
        const x = flyX + (perchX - flyX) * perchT;
        const y = flyY + (perchY - flyY) * perchT;
        const fl = Math.sin(frame / 3 + i * 2) * (1 - perchT) * 7 + 2;
        return (
          <path
            key={i}
            d={`M${x - 9} ${y} Q${x - 4} ${y - fl - 4} ${x} ${y} Q${x + 4} ${y - fl - 4} ${x + 9} ${y}`}
            stroke="#e9e4ff"
            strokeWidth={2}
            fill="none"
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

const Caption: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const cue = cues.find((c) => t >= c.start - 0.05 && t <= c.end + 0.2);
  if (!cue) return null;
  const s = f(cue.start);
  const e = f(cue.end);
  const op = interpolate(frame, [s, s + 7, e - 5, e + 5], [0, 1, 1, 0], clamp);
  const y = interpolate(frame, [s, s + 9], [14, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 105, display: "flex", justifyContent: "center", opacity: op, transform: `translateY(${y}px)` }}>
      <div
        style={{
          maxWidth: 400,
          padding: "14px 20px",
          borderRadius: 18,
          background: "rgba(10,8,30,0.62)",
          color: "#fff",
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 700,
          fontSize: 31,
          lineHeight: 1.25,
          textAlign: "center",
          whiteSpace: "pre-line",
          textShadow: "0 2px 6px rgba(0,0,0,0.6)",
        }}
      >
        {cue.text}
      </div>
    </div>
  );
};

export const Story: React.FC = () => {
  const frame = useCurrentFrame();
  const glow = interpolate(frame, [f(13.2), f(14), f(17), f(18)], [0, 1, 1, 0.35], clamp);
  const hue = interpolate(frame, [0, 660], [235, 275], clamp);

  const dx = interpolate(frame, [f(7.1), f(8.5)], [-420, 50], { ...clamp, easing: Easing.out(Easing.cubic) });
  const dy = 300 + Math.sin(frame / 18) * 14;

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, hsl(${hue},60%,10%) 0%, hsl(${hue + 20},45%,24%) 70%, #3a2b5e 100%)`, overflow: "hidden" }}>
      {Array.from({ length: 70 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: rand(i) * W,
            top: rand(i + 50) * 520,
            width: 2 + rand(i + 7) * (2 + glow * 2),
            height: 2 + rand(i + 7) * (2 + glow * 2),
            borderRadius: "50%",
            background: "#fff",
            opacity: (0.35 + 0.65 * Math.abs(Math.sin(frame / (14 + rand(i) * 20) + i))) * (0.7 + glow * 0.3),
          }}
        />
      ))}
      <div style={{ position: "absolute", left: 330, top: 100, width: 90, height: 90, borderRadius: "50%", background: "#fdf3d0", boxShadow: "0 0 60px 20px rgba(253,243,208,0.35)" }} />
      <Mountains frame={frame} />
      <Birds frame={frame} />
      <div style={{ position: "absolute", left: dx, top: dy }}>
        <Dragon frame={frame} glow={glow} />
      </div>
      <Forest frame={frame} />
      <Leaves frame={frame} />
      {Array.from({ length: 14 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: rand(i + 20) * W + Math.sin(frame / 25 + i) * 30,
            top: 560 + rand(i + 40) * 230 + Math.cos(frame / 20 + i) * 20,
            width: 5,
            height: 5,
            borderRadius: "50%",
            background: "#ffe98a",
            boxShadow: "0 0 10px 4px rgba(255,233,138,0.6)",
            opacity: 0.4 + 0.6 * Math.abs(Math.sin(frame / 17 + i * 3)),
          }}
        />
      ))}
      <Caption frame={frame} />
    </AbsoluteFill>
  );
};
