import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";

export const FPS = 30;
export const W = 480;
export const H = 852;

export const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const sec = (s: number) => Math.round(s * FPS);
const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const lin = (t: number) => t;

/** progress 0..1 between two times (seconds) */
export const p = (frame: number, a: number, b: number, easing: (t: number) => number = Easing.out(Easing.cubic)) =>
  interpolate(frame / FPS, [a, b], [0, 1], { ...clampOpt, easing });

export const shake = (frame: number, at: number, dur: number, amp: number) => {
  const t = frame / FPS;
  if (t < at || t > at + dur) return 0;
  return Math.sin(frame * 2.9) * amp * (1 - (t - at) / dur);
};

export const Scene: React.FC<{ frame: number; a: number; b: number; fade?: number; children: React.ReactNode }> = ({ frame, a, b, fade = 0.35, children }) => {
  const t = frame / FPS;
  if (t < a || t > b) return null;
  const op = interpolate(t, [a, a + fade, b - fade, b], [0, 1, 1, 0], clampOpt);
  return <AbsoluteFill style={{ opacity: op }}>{children}</AbsoluteFill>;
};

export const Win: React.FC<{
  x: number; y: number; w: number; h: number; title: string;
  dark?: number; scale?: number; opacity?: number; rot?: number; dx?: number; accent?: string; extra?: React.ReactNode;
}> = ({ x, y, w, h, title, dark = 0, scale = 1, opacity = 1, rot = 0, dx = 0, accent = "#3ee6c3", extra }) => (
  <div
    style={{
      position: "absolute", left: x, top: y, width: w, height: h, opacity,
      transform: `translateX(${dx}px) rotate(${rot}deg) scale(${scale})`,
      borderRadius: 12, overflow: "hidden", background: "#10163a",
      border: `2px solid ${dark > 0.5 ? "#555a78" : accent}`,
      boxShadow: `0 0 ${24 * (1 - dark)}px ${accent}77`,
      filter: `grayscale(${dark}) brightness(${1 - dark * 0.5})`,
    }}
  >
    <div style={{ height: 24, background: "#1a2150", display: "flex", alignItems: "center", padding: "0 8px", gap: 5 }}>
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
        <div key={c} style={{ width: 8, height: 8, borderRadius: 4, background: c }} />
      ))}
      <div style={{ flex: 1, marginLeft: 6, height: 14, borderRadius: 7, background: "#0b0f2b", color: "#8fa3ff", fontSize: 9, fontFamily: "monospace", lineHeight: "14px", padding: "0 8px", overflow: "hidden", whiteSpace: "nowrap" }}>
        {title}
      </div>
    </div>
    <div style={{ padding: 10 }}>
      {[0.8, 0.55, 0.7].map((wd, i) => (
        <div key={i} style={{ height: Math.max(5, h * 0.06), width: `${wd * 100}%`, borderRadius: 4, background: "#2a3470", marginBottom: Math.max(5, h * 0.05) }} />
      ))}
    </div>
    {extra}
  </div>
);

export const Stamp: React.FC<{ frame: number; at: number; cx: number; cy: number; text: string; rot?: number; color?: string; size?: number }> = ({ frame, at, cx, cy, text, rot = -10, color = "#ff3b4e", size = 40 }) => {
  const t = frame / FPS;
  if (t < at) return null;
  const s = interpolate(t, [at, at + 0.2], [2.6, 1], { ...clampOpt, easing: Easing.out(Easing.cubic) });
  const o = interpolate(t, [at, at + 0.08], [0, 1], clampOpt);
  return (
    <div
      style={{
        position: "absolute", left: cx, top: cy, opacity: o,
        transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`,
        border: `5px solid ${color}`, color, borderRadius: 8, padding: "2px 14px",
        fontFamily: "Courier New, monospace", fontWeight: 900, fontSize: size, letterSpacing: 4,
        background: "rgba(10,10,30,0.55)", whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};
