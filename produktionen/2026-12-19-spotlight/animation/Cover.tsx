// Cover für „Spotlight-Effekt“: Frage „ALLE GESEHEN?“ + du stolpert im Scheinwerfer, Augen-Chips drumherum.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { C } from "../../basis/lib";
import { Figur } from "../../basis/figuren";

const Objekt: React.FC = () => (
  <div style={{ position: "relative", width: 700, height: 600 }}>
    <svg width={700} height={600} viewBox="120 540 840 720">
      <path d="M500 560 L 580 560 L 800 1240 L 280 1240 Z" fill="#fff6c2" opacity={0.5} />
      <ellipse cx={540} cy={1200} rx={260} ry={34} fill="#fff6c2" opacity={0.8} />
      <g transform="rotate(16 540 1200)">
        <Figur t={0.4} x={540} y={1200} s={1.0} look="du" pose="schock" gefuehl="schock" />
      </g>
    </svg>
    {[[30, 120, -10], [560, 70, 8], [80, 400, 6]].map(([x, y, r], i) => (
      <div key={i} style={{ position: "absolute", left: x, top: y, transform: `rotate(${r}deg)`, background: "#fff", border: `7px solid ${C.ink}`, borderRadius: 60,
        padding: "10px 18px", boxShadow: `6px 6px 0 ${C.ink}` }}>
        <svg width={110} height={56} viewBox="0 0 110 56">{[28, 82].map((cx) => <g key={cx}><ellipse cx={cx} cy={28} rx={24} ry={24} fill="#fff" stroke={C.ink} strokeWidth={6} /><circle cx={cx + 6} cy={32} r={10} fill={C.ink} /></g>)}</svg>
      </div>
    ))}
  </div>
);

export const Cover: React.FC = () => <CoverFrage zeilen={["ALLE", "GESEHEN?"]} objekt={<Objekt />} />;
