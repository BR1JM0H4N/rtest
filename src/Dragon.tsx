import React from "react";

export const Dragon: React.FC<{ frame: number; glow: number }> = ({ frame, glow }) => {
  const flap = Math.sin(frame / 9) * 14;
  const tail = Math.sin(frame / 14) * 6;
  return (
    <svg width={380} height={250} viewBox="-40 -10 280 190">
      <g transform={`rotate(${-12 + flap} 95 95)`}>
        <path d="M95 95 C70 30 20 5 -25 20 C5 38 15 60 25 80 C40 70 55 80 60 95 Z" fill="#256e5c" />
      </g>
      <g transform={`rotate(${tail} 60 115)`}>
        <path d="M60 122 C25 145 5 105 -35 125 C-10 98 25 100 60 106 Z" fill="#3fa58a" />
      </g>
      <ellipse cx={85} cy={140} rx={9} ry={15} fill="#2f8a74" />
      <ellipse cx={138} cy={140} rx={9} ry={15} fill="#2f8a74" />
      <ellipse cx={110} cy={112} rx={58} ry={30} fill="#3fa58a" />
      <ellipse cx={115} cy={126} rx={44} ry={14} fill="#8fd9b8" />
      <path d="M150 100 C185 95 180 62 195 50" stroke="#3fa58a" strokeWidth={26} strokeLinecap="round" fill="none" />
      <ellipse cx={205} cy={46} rx={24} ry={15} fill="#3fa58a" transform="rotate(-10 205 46)" />
      <ellipse cx={225} cy={52} rx={14} ry={9} fill="#3fa58a" />
      <polygon points="192,36 178,14 200,32" fill="#e8d9a0" />
      <polygon points="202,34 198,10 210,32" fill="#e8d9a0" />
      <circle cx={210} cy={42} r={7 + glow * 12} fill="#ffd76a" opacity={0.28 * glow} />
      <circle cx={210} cy={42} r={4.5} fill="#ffd76a" />
      <circle cx={211} cy={42} r={1.6} fill="#2a1a00" />
      <g transform={`rotate(${-4 + flap * 0.9} 100 100)`}>
        <path d="M105 100 C85 40 40 25 5 40 C30 52 38 68 46 90 C62 82 78 90 82 102 Z" fill="#4fc2a3" opacity={0.92} />
      </g>
    </svg>
  );
};
