import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { cues } from "./subtitles";
import { sfx } from "./sfxdata";
import { FPS, Scene, W, rand, sec } from "./ui";
import { CoinScene, CopyScene, HydraScene, IntroScene, MigrationScene, NetworkScene, PressureScene } from "./scenes";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Background: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#070b22 0%,#111a46 60%,#1a1040 100%)" }} />
    <AbsoluteFill
      style={{
        backgroundImage: "linear-gradient(rgba(120,160,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(120,160,255,.07) 1px,transparent 1px)",
        backgroundSize: "40px 40px",
        backgroundPosition: `0 ${frame * 0.25}px`,
      }}
    />
    {Array.from({ length: 26 }).map((_, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: rand(i) * W,
          top: (rand(i + 30) * 900 - frame * (0.2 + rand(i + 9) * 0.4) + 900) % 900,
          width: 3, height: 3, borderRadius: "50%", background: "#8fa3ff",
          opacity: 0.15 + 0.25 * Math.abs(Math.sin(frame / 30 + i)),
        }}
      />
    ))}
  </>
);

const Caption: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / FPS;
  const cue = cues.find((c) => t >= c.start - 0.05 && t <= c.end + 0.2);
  if (!cue) return null;
  const s = sec(cue.start);
  const e = sec(cue.end);
  const op = interpolate(frame, [s, s + 7, e - 5, e + 5], [0, 1, 1, 0], clamp);
  const y = interpolate(frame, [s, s + 9], [14, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 90, display: "flex", justifyContent: "center", opacity: op, transform: `translateY(${y}px)` }}>
      <div
        style={{
          maxWidth: 410, padding: "14px 20px", borderRadius: 18, background: "rgba(6,8,26,0.72)", color: "#fff",
          fontFamily: "Helvetica, Arial, sans-serif", fontWeight: 700, fontSize: 27, lineHeight: 1.25, textAlign: "center",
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
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Background frame={frame} />
      <Scene frame={frame} a={0} b={8.3}><IntroScene frame={frame} /></Scene>
      <Scene frame={frame} a={8.2} b={23.4}><MigrationScene frame={frame} /></Scene>
      <Scene frame={frame} a={23.2} b={35.9}><NetworkScene frame={frame} /></Scene>
      <Scene frame={frame} a={35.8} b={41.3}><HydraScene frame={frame} /></Scene>
      <Scene frame={frame} a={41.2} b={46.9}><PressureScene frame={frame} /></Scene>
      <Scene frame={frame} a={46.8} b={48.9}><CoinScene frame={frame} /></Scene>
      <Scene frame={frame} a={48.8} b={56.2}><CopyScene frame={frame} /></Scene>
      <Scene frame={frame} a={56.1} b={999} fade={0.5}><HydraScene frame={frame} aura /></Scene>
      <Caption frame={frame} />
      {sfx.items.map((s, i) => (
        <Sequence key={i} from={sec(s.at)}>
          <Audio src={staticFile(`${sfx.dir}/${s.file}`)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
