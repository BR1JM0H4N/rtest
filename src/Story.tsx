import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, interpolateColors, staticFile, useCurrentFrame } from "remotion";
import { cues } from "./subtitles";
import { sfx } from "./sfxdata";
import { CrowdMember, Heart, Man, Monster, Person, crowdList, manPoints, torchPos } from "./Figures";
import { FPS, H, W, kf, lerp, p, rand, sec } from "./ui";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const MX = 240;
const GY = 575;

const ridge = (w: number, base: number, amp: number, k: number) => {
  let d = `M0 ${H}`;
  for (let x = 0; x <= w; x += 20) {
    const y = base - amp * (Math.sin(x / (60 + k * 9)) + 0.5 * Math.sin(x / 23 + k));
    d += ` L${x} ${y.toFixed(1)}`;
  }
  return d + ` L${w} ${H} Z`;
};

const Glow: React.FC<{ x: number; y: number; r: number; ry?: number; color: string; op: number }> = ({ x, y, r, ry = 1, color, op }) =>
  op <= 0.005 ? null : (
    <div
      style={{
        position: "absolute", left: x - r, top: y - r * ry, width: r * 2, height: r * 2 * ry, opacity: Math.min(1, op),
        background: `radial-gradient(ellipse at center, ${color} 0%, rgba(0,0,0,0) 70%)`, mixBlendMode: "screen", pointerEvents: "none",
      }}
    />
  );

const Pine: React.FC<{ x: number; s: number; fill: string }> = ({ x, s, fill }) => (
  <g transform={`translate(${x} 528) scale(${s})`} fill={fill}>
    <rect x={-4} y={-10} width={8} height={14} />
    <polygon points="-30,-8 0,-70 30,-8" />
    <polygon points="-24,-44 0,-100 24,-44" />
    <polygon points="-18,-80 0,-130 18,-80" />
  </g>
);

const Caption: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const cue = cues.find((c) => t >= c.start - 0.05 && t <= c.end + 0.25);
  if (!cue) return null;
  const s = sec(cue.start);
  const e = sec(cue.end);
  const op = interpolate(frame, [s, s + 10, e - 6, e + 7], [0, 1, 1, 0], clamp);
  const y = interpolate(frame, [s, s + 12], [10, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 84, display: "flex", justifyContent: "center", opacity: op, transform: `translateY(${y}px)` }}>
      <div
        style={{
          maxWidth: 410, padding: "0 14px", color: "#f6efe4", fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 29, lineHeight: 1.3,
          textAlign: "center", letterSpacing: 0.3, textShadow: "0 2px 10px rgba(0,0,0,0.9), 0 0 3px rgba(0,0,0,0.8)",
        }}
      >
        {cue.text}
      </div>
    </div>
  );
};

export const Story: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  /* ---- story state ---- */
  const offset = 190 * p(frame, 0, 3.8, Easing.out(Easing.quad));
  const phase = offset / 10;
  const crouch = kf(t, [0, 7.3, 8.9, 10.0, 14, 32, 34], [0, 0, 0.45, 0.9, 0.95, 0.9, 0.78]);
  const reach = kf(t, [0, 8.0, 9.2, 11.4, 12.2], [0, 0, 1, 1, 0]);
  const drop = kf(t, [0, 8.4, 11.5], [0, 0, 1]);
  const lanternBase = kf(t, [0, 1, 3.8, 5.6, 7.4, 9.5, 11.5, 13.8, 14], [0, 0.7, 0.75, 1, 0.95, 0.55, 0.45, 0, 0]);
  const erratic = t > 8.2 && t < 13.8 ? 0.72 + 0.28 * Math.abs(Math.sin(frame * 0.5) * Math.sin(frame * 1.1)) : 1;
  const light = lanternBase * (0.93 + 0.07 * Math.sin(frame * 0.85) * Math.cos(frame * 0.31)) * erratic;
  const menace = kf(t, [0, 13.5, 15.5, 17.2, 19, 23, 27, 30, 34], [0, 0, 0.5, 0.7, 0.6, 1, 0.6, 0.1, 0]);
  const darkness = kf(t, [0, 1.1, 11.5, 14, 26, 32, 34.4, 35.9], [1, 0, 0.12, 0.45, 0.45, 0.4, 0.5, 1]);
  const smoke = kf(t, [13.8, 14.0, 15.6], [0, 1, 0]);
  const redEyes = kf(t, [22, 23, 28, 30], [0, 1, 1, 0]);
  const beat = t > 17.14 && t < 19.3 ? Math.pow(Math.max(0, Math.sin((t - 17.14) * Math.PI * 2 * 1.2)), 6) : 0;
  const cam = kf(t, [0, 26, 31, 35.9], [1, 1.05, 1.12, 1.5]) * (1 + 0.012 * beat);

  const mp = manPoints(crouch, reach, drop);
  const lx = MX + mp.lantern.x;
  const ly = GY + mp.lantern.y;
  const lightR = lerp(50, 120, Math.min(1, light)) + 130 * kf(t, [3.8, 5.6, 7.4, 9.5], [0, 1, 1, 0]) * Math.min(1, light);

  /* people */
  const walkKf = (ts: number[], vs: number[]) => kf(t, ts, vs);
  const people = [
    { kind: "child" as const, x: walkKf([3.8, 5.0, 10.1, 12.8], [-40, 172, 172, -70]), dir: t < 10.1 ? 1 : -1, mv: (t > 3.8 && t < 5) || (t > 10.1 && t < 12.8) },
    { kind: "woman" as const, x: walkKf([4.4, 5.6, 10.2, 13.0], [540, 312, 312, 560]), dir: t < 10.2 ? -1 : 1, mv: (t > 4.4 && t < 5.6) || (t > 10.2 && t < 13) },
    { kind: "elder" as const, x: walkKf([5.0, 6.2, 10.3, 13.4], [580, 358, 358, 600]), dir: t < 10.3 ? -1 : 1, mv: (t > 5 && t < 6.2) || (t > 10.3 && t < 13.4) },
  ];
  const warm = kf(t, [3.8, 5.6, 9.0, 11.5], [0, 1, 0.6, 0]);

  /* colors */
  const skyTop = interpolateColors(menace, [0, 1], ["#0a1330", "#1c0a14"]);
  const skyMid = interpolateColors(menace, [0, 1], ["#1b2c58", "#2c1220"]);
  const skyBot = interpolateColors(menace, [0, 1], ["#3b4f86", "#4a2230"]);
  const hillFar = interpolateColors(menace, [0, 1], ["#1a2552", "#2a1424"]);
  const hillMid = interpolateColors(menace, [0, 1], ["#111a3c", "#1d0f1b"]);
  const tree = interpolateColors(menace, [0, 1], ["#0b1230", "#140a14"]);
  const g1 = interpolateColors(menace, [0, 1], ["#8f9fc8", "#7a6272"]);
  const g2 = interpolateColors(menace, [0, 1], ["#5f6f9e", "#4d3a4a"]);
  const g3 = interpolateColors(menace, [0, 1], ["#35406a", "#2a1f2e"]);

  /* monster */
  const mSc = kf(t, [14.9, 16.9, 19.2, 23, 25, 27.2, 30], [0.2, 1.15, 1.2, 1.5, 1.75, 1.5, 1.0]);
  const mOp = kf(t, [14.9, 16.0, 27.3, 30.2], [0, 0.88, 0.88, 0]);
  const mEyes = kf(t, [16.4, 17.0, 29, 30], [0, 1, 1, 0]) * (t > 25.2 && t < 25.6 ? 1.6 : 1);
  const ashOp = kf(t, [27.4, 28, 30.4], [0, 1, 0]);

  /* ember */
  const emberI = kf(t, [30.8, 31.8, 35.4, 35.8], [0, 1, 1, 0]) * (0.9 + 0.1 * Math.sin(frame * 0.7) * Math.cos(frame * 0.23));
  const emberX = 268;
  const emberY = 545;

  /* snow */
  const snowN = Math.round(kf(t, [0, 10, 15, 30, 36], [0.35, 0.5, 0.8, 0.6, 0.5]) * 90);

  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `scale(${cam})`, transformOrigin: "260px 545px" }}>
        {/* sky */}
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${skyTop} 0%, ${skyMid} 50%, ${skyBot} 100%)` }} />
        {Array.from({ length: 45 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: rand(i) * W, top: rand(i + 40) * 330, width: 2, height: 2, borderRadius: 1, background: "#dfe7ff", opacity: (0.25 + 0.5 * Math.abs(Math.sin(frame / 25 + i))) * (1 - menace * 0.9) }} />
        ))}
        <div style={{ position: "absolute", left: 335, top: 85, width: 60, height: 60, borderRadius: "50%", background: "#eef2ff", opacity: 0.85 * (1 - 0.7 * menace), boxShadow: "0 0 50px 18px rgba(200,215,255,0.25)" }} />

        {/* far world (parallax) */}
        <svg width={W + 260} height={H} style={{ position: "absolute", left: -offset * 0.12, top: 0 }}>
          <path d={ridge(W + 260, 440, 38, 2)} fill={hillFar} />
        </svg>
        <svg width={W + 260} height={H} style={{ position: "absolute", left: -offset * 0.3, top: 0 }}>
          <path d={ridge(W + 260, 490, 30, 5)} fill={hillMid} />
        </svg>
        <svg width={W + 260} height={H} style={{ position: "absolute", left: -offset * 0.7, top: 0 }}>
          <Pine x={30} s={0.8} fill={tree} />
          <Pine x={150} s={1.0} fill={tree} />
          <Pine x={320} s={0.7} fill={tree} />
          <Pine x={520} s={1.1} fill={tree} />
          <Pine x={640} s={0.85} fill={tree} />
        </svg>
        <div style={{ position: "absolute", left: 0, top: 520, width: W, height: H - 520, background: `linear-gradient(180deg, ${g1} 0%, ${g2} 45%, ${g3} 100%)` }} />
        {/* footprints */}
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
          {[0, 1, 2, 3, 4, 5].map((k) => {
            const wx = MX + (k + 1) * 31;
            if (wx > MX + offset - 14) return null;
            return <ellipse key={k} cx={wx - offset} cy={GY + 2 + (k % 2) * 7} rx={9} ry={3.5} fill="#2a3560" opacity={0.45} />;
          })}
        </svg>

        {/* monster behind everyone */}
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
          <Monster frame={frame} sc={mSc} op={mOp} eyes={mEyes} />
        </svg>

        {/* people he protected */}
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
          {people.map((pe, i) => (
            <Person key={i} kind={pe.kind} x={pe.x} warm={warm} dir={pe.dir} bob={pe.mv ? Math.sin(frame / 4 + i) * 2 : 0} />
          ))}
          {t > 5.4 && t < 9
            ? [0, 1, 2, 3, 4, 5].map((i) => {
                const age = ((frame * 0.5 + i * 26) % 80) / 80;
                return <Heart key={i} x={150 + i * 34 + Math.sin(frame / 15 + i) * 6} y={500 - age * 90} s={0.9 + (i % 3) * 0.25} o={(1 - age) * kf(t, [5.4, 6.2, 8, 9], [0, 0.8, 0.8, 0])} />;
              })
            : null}
        </svg>

        {/* crowd */}
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
          {[...crowdList.keys()]
            .sort((a, b) => crowdList[a].y - crowdList[b].y)
            .map((i) => {
              const alpha = p(frame, 14.3 + i * 0.12, 15.0 + i * 0.12) * (1 - p(frame, 26.9, 29.0));
              if (alpha <= 0.01) return null;
              const dir = crowdList[i].x < 240 ? 1 : -1;
              const off = -dir * (20 * (1 - p(frame, 14.3 + i * 0.12, 15.2 + i * 0.12))) - dir * 14 * p(frame, 25.2, 25.45) * (1 - p(frame, 25.9, 26.6));
              return <CrowdMember key={i} frame={frame} i={i} alpha={alpha} off={off} />;
            })}
          {/* dark threads flowing into him */}
          {[...crowdList.keys()].map((i) => {
            const a = p(frame, 19.4, 20.5) * (1 - p(frame, 25.5, 26.5)) * (1 - p(frame, 26.9, 29.0));
            if (a <= 0.01) return null;
            const tp = torchPos(i, 0);
            return (
              <path
                key={i}
                d={`M${tp.x} ${tp.y} Q${(tp.x + MX) / 2} ${tp.y + 120} ${MX} ${GY - 110}`}
                stroke="#8a1228" strokeWidth={2.5} fill="none" strokeDasharray="6 9" strokeDashoffset={-frame * 2.4} opacity={a * 0.7}
              />
            );
          })}
        </svg>

        {/* the man */}
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
          <Man frame={frame} crouch={crouch} reach={reach} drop={drop} light={light} phase={phase} redEyes={redEyes} smoke={smoke} />
        </svg>

        {/* lantern sparks */}
        {t < 8.5 && light > 0.3 &&
          Array.from({ length: 10 }).map((_, i) => {
            const age = ((frame * 0.6 + i * 17) % 90) / 90;
            return <div key={i} style={{ position: "absolute", left: lx + Math.sin(frame / 12 + i * 2) * 14, top: ly - age * 110, width: 3, height: 3, borderRadius: "50%", background: "#ffcf70", opacity: (1 - age) * 0.7 * Math.min(1, light) }} />;
          })}

        {/* ash from the dissolving monster */}
        {ashOp > 0.01 &&
          Array.from({ length: 40 }).map((_, i) => {
            const rise = (t - 27.4) * (20 + rand(i + 5) * 30);
            return <div key={i} style={{ position: "absolute", left: 240 + (rand(i) - 0.5) * 300 + Math.sin(frame / 20 + i) * 8, top: 590 - rand(i + 9) * 480 - rise, width: 3, height: 3, borderRadius: "50%", background: "#9aa0bc", opacity: ashOp * 0.55 }} />;
          })}

        {/* lights */}
        <Glow x={lx} y={ly} r={lightR} color="rgba(255,185,95,0.8)" op={Math.min(1, light) * 0.9} />
        <Glow x={MX} y={GY + 10} r={lightR * 1.3} ry={0.35} color="rgba(255,170,80,0.55)" op={Math.min(1, light)} />
        {[...crowdList.keys()].map((i) => {
          const a = p(frame, 14.3 + i * 0.12, 15.0 + i * 0.12) * (1 - p(frame, 26.9, 29.0));
          const tp = torchPos(i, 0);
          const fl = 0.85 + 0.15 * Math.sin(frame * 0.8 + i * 3);
          return <Glow key={i} x={tp.x} y={tp.y - 4} r={80 * crowdList[i].s} color="rgba(255,140,50,0.65)" op={a * fl} />;
        })}

        {/* snow */}
        {Array.from({ length: snowN }).map((_, i) => {
          const sp = 0.8 + rand(i + 7) * 1.8;
          return (
            <div
              key={i}
              style={{
                position: "absolute", left: (rand(i) * (W + 40) + Math.sin(frame / 40 + i) * 14 + frame * 0.25) % (W + 40) - 20,
                top: (rand(i + 20) * H + frame * sp) % H, width: 2 + rand(i + 3) * 2.5, height: 2 + rand(i + 3) * 2.5,
                borderRadius: "50%", background: "#fff", opacity: 0.35 + rand(i + 11) * 0.45,
              }}
            />
          );
        })}

        {/* mood */}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.75) 100%)", opacity: 0.55 + 0.25 * menace + 0.2 * beat }} />
        <AbsoluteFill style={{ background: "#000", opacity: darkness }} />

        {/* ember lives above the darkness */}
        <Glow x={emberX} y={emberY} r={lerp(30, 75, Math.min(1, emberI))} color="rgba(255,170,70,0.9)" op={emberI} />
        {emberI > 0.01 && <div style={{ position: "absolute", left: emberX - 4, top: emberY - 4, width: 8, height: 8, borderRadius: "50%", background: "#ffd88a", boxShadow: "0 0 14px 6px rgba(255,180,80,0.8)", opacity: emberI }} />}
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 280, background: "linear-gradient(0deg, rgba(0,0,0,0.7), rgba(0,0,0,0))" }} />
      <Caption frame={frame} />

      {sfx.items.map((s, i) => (
        <Sequence key={i} from={sec(s.at)}>
          <Audio src={staticFile(`${sfx.dir}/${s.file}`)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
