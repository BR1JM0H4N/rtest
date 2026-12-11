import { Easing, interpolate } from "remotion";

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
/** progress 0..1 between two times (seconds) */
export const p = (frame: number, a: number, b: number, easing: (t: number) => number = Easing.out(Easing.cubic)) =>
  interpolate(frame / FPS, [a, b], [0, 1], { ...clampOpt, easing });
/** keyframes in seconds */
export const kf = (t: number, ts: number[], vs: number[]) => interpolate(t, ts, vs, clampOpt);
