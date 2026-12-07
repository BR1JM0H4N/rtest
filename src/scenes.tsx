import React from "react";
import { Easing } from "remotion";
import { Graph, clusterPos, ringPos, spreadPos } from "./Graph";
import { Hydra } from "./Hydra";
import { FPS, H, W, Stamp, Win, lerp, lin, p, shake } from "./ui";

const back = Easing.out(Easing.back(2));
type F = { frame: number };

/* 0 - 8.3  one site gets seized, mirrors pop up */
export const IntroScene: React.FC<F> = ({ frame }) => {
  const pop = p(frame, 0.04, 0.7, Easing.out(Easing.back(1.7)));
  const dark = p(frame, 2.4, 2.9, lin);
  const sx = shake(frame, 2.4, 0.8, 12) + shake(frame, 6.8, 0.8, 9);
  const ghosts = [
    { x: 24, y: 110, at: 4.2, title: "mirror-1.net" },
    { x: 306, y: 110, at: 4.6, title: "mirror-2.org" },
    { x: 165, y: 480, at: 5.0, title: "mirror-3.io" },
  ];
  return (
    <>
      <Win
        x={60} y={240} w={360} h={190} title="pirate-site.com" scale={pop} dx={sx} dark={dark}
        extra={
          <div style={{ position: "absolute", right: 12, bottom: 8, fontFamily: "monospace", fontSize: 12, color: dark < 0.5 ? "#3ee6c3" : "#888" }}>
            ● {dark < 0.5 ? "LIVE" : "DOWN"}
          </div>
        }
      />
      <Stamp frame={frame} at={2.4} cx={240} cy={335} text="SEIZED" />
      {ghosts.map((g, i) => (
        <Win key={i} x={g.x} y={g.y} w={150} h={95} title={g.title} scale={p(frame, g.at, g.at + 0.45, back)} dx={shake(frame, 6.8, 0.8, 7)} />
      ))}
    </>
  );
};

/* 8.2 - 23.4  Z-Library / MP3 Skull seized, users migrate, archives survive */
export const MigrationScene: React.FC<F> = ({ frame }) => {
  const q = p(frame, 11.8, 12.4) * (1 - p(frame, 16.2, 16.8));
  const stream = p(frame, 16.6, 17.2);
  const alts = [0, 1, 2, 3].map((i) => ({
    x: 30 + i * 112,
    y: 455,
    pop: p(frame, 16.9 + i * 0.7, 17.5 + i * 0.7, back),
    done: p(frame, 20.0 + i * 0.4, 20.4 + i * 0.4),
  }));
  return (
    <>
      <Win x={60} y={95} w={360} h={115} title="z-library" dark={p(frame, 9.0, 9.4, lin)} dx={shake(frame, 9.0, 0.6, 8)} />
      <Win x={60} y={225} w={360} h={115} title="mp3skull" dark={p(frame, 9.9, 10.3, lin)} dx={shake(frame, 9.9, 0.6, 8)} />
      <Stamp frame={frame} at={9.0} cx={240} cy={152} text="SEIZED" size={32} rot={-8} />
      <Stamp frame={frame} at={9.9} cx={240} cy={282} text="SEIZED" size={32} rot={7} />
      <div style={{ position: "absolute", left: 0, width: W, top: 410, textAlign: "center", fontSize: 130, fontWeight: 900, fontFamily: "Georgia, serif", color: "#3ee6c3", opacity: q * 0.9, transform: `scale(${1 + 0.06 * Math.sin(frame / 6)})`, textShadow: "0 0 30px #3ee6c3" }}>
        ?
      </div>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        {alts.map((a, i) =>
          [0, 1, 2, 3, 4].map((k) => {
            const u = (frame / 50 + k / 5 + i * 0.17) % 1;
            return <circle key={`${i}-${k}`} cx={lerp(240, a.x + 39, u)} cy={lerp(345, a.y, u)} r={4} fill="#ffe98a" opacity={stream * Math.min(1, a.pop * 1.5)} />;
          })
        )}
      </svg>
      {alts.map((a, i) => (
        <React.Fragment key={i}>
          <Win x={a.x} y={a.y} w={78} h={64} title={`alt-${i + 1}`} scale={a.pop} />
          <div style={{ position: "absolute", left: a.x, width: 78, top: a.y + 72, textAlign: "center", fontFamily: "monospace", fontWeight: 700, fontSize: 11, color: "#7dffa8", opacity: a.done }}>
            ARCHIVED ✓
          </div>
        </React.Fragment>
      ))}
    </>
  );
};

/* 23.2 - 35.9  mesh of mirrors, Anna's Archive, hub fades but network lives */
export const NetworkScene: React.FC<F> = ({ frame }) => {
  const t = frame / FPS;
  const alive = (i: number) => (i === 0 ? p(frame, 26.6, 27.2) : p(frame, 23.2 + (i - 1) * 0.3, 23.7 + (i - 1) * 0.3, back));
  const hub = 1 - p(frame, 34.5, 35.3, lin);
  const pos = (i: number) => {
    const r = ringPos(i);
    return { x: r.x + Math.sin(frame / 35 + i) * 5, y: r.y + Math.cos(frame / 41 + i * 1.3) * 5 };
  };
  const glow = 0.25 + 0.75 * p(frame, 30.3, 32);
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        {[23.9, 24.7].map((k) => {
          if (t < k) return null;
          const u = p(frame, k, k + 1.4);
          return <circle key={k} cx={240} cy={330} r={u * 300} fill="none" stroke="#3ee6c3" strokeWidth={3} opacity={(1 - u) * 0.6} />;
        })}
      </svg>
      <Graph frame={frame} pos={pos} alive={alive} hub={hub} glow={glow} />
      <div style={{ position: "absolute", left: 0, width: W, top: 78, display: "flex", justifyContent: "center", opacity: p(frame, 26.6, 27.1) }}>
        <div style={{ padding: "6px 16px", borderRadius: 20, border: "2px solid #3ee6c3", background: "rgba(62,230,195,.15)", color: "#bffff0", fontFamily: "Helvetica, Arial, sans-serif", fontWeight: 700, fontSize: 20 }}>
          Anna’s Archive
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, width: W, top: 122, display: "flex", justifyContent: "center", opacity: p(frame, 34.7, 35.2) }}>
        <div style={{ padding: "4px 12px", borderRadius: 16, border: "1.5px solid #ff6b6b", color: "#ff9a9a", fontFamily: "monospace", fontSize: 13 }}>
          ✕ no single point of failure
        </div>
      </div>
    </>
  );
};

/* 35.8 - 41.3 and 56.1 - end  hydra */
export const HydraScene: React.FC<F & { aura?: boolean }> = ({ frame, aura }) => {
  const glow = aura ? 0.6 + 0.4 * Math.sin(frame / 8) : 0.2;
  return (
    <>
      {aura && (
        <>
          <Graph frame={frame} pos={spreadPos} alive={() => 1} hub={0} glow={0.6} fade={0.3} />
          <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
            {[0, 0.5].map((o) => {
              const u = (frame / 90 + o) % 1;
              return <circle key={o} cx={240} cy={330} r={u * 320} fill="none" stroke="#3ee6c3" strokeWidth={3} opacity={(1 - u) * 0.5} />;
            })}
          </svg>
        </>
      )}
      <Hydra frame={frame} glow={glow} />
    </>
  );
};

/* 41.2 - 46.9  pressure squeezes the network, it bursts outward */
export const PressureScene: React.FC<F> = ({ frame }) => {
  const t = frame / FPS;
  const appear = p(frame, 41.25, 41.8);
  const squeeze = p(frame, 41.5, 43.2, Easing.in(Easing.quad));
  const burst = p(frame, 43.3, 44.7);
  const pos = (i: number) => {
    const a = clusterPos(i);
    const b = spreadPos(i);
    return { x: lerp(a.x, b.x, burst), y: lerp(a.y, b.y, burst) };
  };
  const dH = lerp(210, 62, squeeze);
  const dV = lerp(250, 80, squeeze);
  const arrowOp = (1 - burst) * appear;
  const red = "#ff5a5f";
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <g fill={red} opacity={arrowOp}>
          <polygon points={`${240 - dH - 30},312 ${240 - dH + 6},330 ${240 - dH - 30},348`} />
          <polygon points={`${240 + dH + 30},312 ${240 + dH - 6},330 ${240 + dH + 30},348`} />
          <polygon points={`222,${330 - dV - 30} 258,${330 - dV - 30} 240,${330 - dV + 6}`} />
          <polygon points={`222,${330 + dV + 30} 258,${330 + dV + 30} 240,${330 + dV - 6}`} />
        </g>
        <circle cx={240} cy={330} r={lerp(70, 34, squeeze)} fill="none" stroke={red} strokeWidth={3} opacity={arrowOp * (0.5 + 0.4 * Math.sin(frame / 3))} />
        {t >= 43.3 && <circle cx={240} cy={330} r={burst * 300} fill="none" stroke="#3ee6c3" strokeWidth={4} opacity={1 - burst} />}
      </svg>
      <Graph frame={frame} pos={pos} alive={() => appear} hub={0} glow={0.3 + burst * 0.7} />
    </>
  );
};

/* 46.8 - 48.9  million-dollar question */
export const CoinScene: React.FC<F> = ({ frame }) => {
  const s = p(frame, 46.85, 47.4, back);
  const spin = Math.max(0.12, Math.abs(Math.cos(frame / 10)));
  return (
    <>
      <div
        style={{
          position: "absolute", left: 145, top: 215, width: 190, height: 190, borderRadius: "50%",
          transform: `scaleX(${spin}) scale(${s})`,
          background: "radial-gradient(circle at 35% 30%,#fff3b0,#ffc83d 55%,#b8860b)",
          border: "6px solid #ffe08a", boxShadow: "0 0 60px 20px rgba(255,200,61,.35)",
          display: "flex", justifyContent: "center", alignItems: "center",
          fontSize: 120, fontWeight: 900, color: "#9a6a00", fontFamily: "Georgia, serif",
        }}
      >
        $
      </div>
      <div style={{ position: "absolute", left: 0, width: W, top: 450, textAlign: "center", fontFamily: "Helvetica, Arial, sans-serif", fontWeight: 900, fontSize: 46, color: "#ffd76a", opacity: s, textShadow: "0 0 20px rgba(255,200,61,.6)" }}>
        $1,000,000?
      </div>
    </>
  );
};

const FileIcon: React.FC<{ x: number; y: number; s: number; c: string }> = ({ x, y, s, c }) => (
  <svg width={44} height={56} viewBox="0 0 44 56" style={{ position: "absolute", left: x - 22, top: y - 28, transform: `scale(${s})` }}>
    <path d="M2 2 H30 L42 14 V54 H2 Z" fill="#17306a" stroke={c} strokeWidth={2.5} />
    <path d="M30 2 V14 H42" fill="none" stroke={c} strokeWidth={2.5} />
    <path d="M9 26 H35 M9 34 H35 M9 42 H26" stroke={c} strokeWidth={2.5} strokeLinecap="round" />
  </svg>
);

/* 48.8 - 56.2  site shut down, but copies multiply and survive the erase */
export const CopyScene: React.FC<F> = ({ frame }) => {
  const t = frame / FPS;
  const ey = lerp(100, 560, p(frame, 54.5, 55.6, lin));
  const sweeping = t >= 54.5 && t <= 55.7;
  return (
    <>
      <Win
        x={60} y={240} w={360} h={190} title="the-website" dark={p(frame, 49.5, 49.9, lin)}
        dx={shake(frame, 49.5, 0.8, 10)} opacity={1 - p(frame, 50.7, 51.3)}
      />
      <Stamp frame={frame} at={49.6} cx={240} cy={335} text="OFFLINE" />
      {Array.from({ length: 16 }).map((_, i) => {
        const gx = 90 + (i % 4) * 100;
        const gy = 150 + Math.floor(i / 4) * 105;
        const st = 51.4 + i * 0.14;
        const g = p(frame, st, st + 0.45);
        if (g <= 0.01) return null;
        const hit = sweeping && Math.abs(gy - ey) < 38;
        const passed = t > 55.0 && ey > gy;
        const c = hit ? "#ff5a5f" : passed ? "#7dffa8" : "#3ee6c3";
        return <FileIcon key={i} x={lerp(240, gx, g)} y={lerp(330, gy, g)} s={g} c={c} />;
      })}
      {sweeping && (
        <>
          <div style={{ position: "absolute", left: 0, width: W, top: ey - 3, height: 6, background: "#ff5a5f", boxShadow: "0 0 24px 8px rgba(255,90,95,.6)" }} />
          <div style={{ position: "absolute", left: 14, top: ey - 24, fontFamily: "monospace", fontWeight: 900, fontSize: 14, color: "#ff8a8f" }}>DELETE</div>
        </>
      )}
    </>
  );
};
