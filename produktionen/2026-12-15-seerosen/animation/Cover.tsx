// Cover für „Seerosen-Rätsel“: Frage + See voller Seerosen mit Fragezeichen und Countdown-Chip.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { C, HEAD } from "../../basis/lib";

const PADS = Array.from({ length: 60 }, (_, i) => {
  const a = i * 2.399, r = 200 * Math.sqrt((i + 0.5) / 60);
  return { x: Math.cos(a) * r * 1.25, y: Math.sin(a) * r * 0.62, rot: (i * 73) % 360 };
});

const Objekt: React.FC = () => (
  <div style={{ position: "relative", width: 640, height: 460 }}>
    <svg width={640} height={460} viewBox="-320 -230 640 460">
      <ellipse rx={300} ry={190} fill="#d8c79a" stroke={C.ink} strokeWidth={8} />
      <ellipse rx={280} ry={172} fill="#4fb3e8" stroke={C.ink} strokeWidth={8} />
      {PADS.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`}>
          <path d="M0 0 L 26 -8 A 27 27 0 1 1 26 8 Z" fill={i % 3 ? "#3fb57a" : "#2e9e66"} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
          {i % 5 === 0 ? <circle r={9} fill="#ff9ec4" stroke={C.ink} strokeWidth={3} /> : null}
        </g>
      ))}
    </svg>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 300, color: C.ink, WebkitTextStroke: "10px #fff" }}>?</div>
    <div style={{ position: "absolute", right: -20, top: -30, transform: "rotate(8deg)", background: C.red, border: `8px solid ${C.ink}`, borderRadius: 22, padding: "4px 26px",
      fontFamily: HEAD, fontWeight: 900, fontSize: 90, color: "#fff", boxShadow: `8px 8px 0 ${C.ink}` }}>5 s</div>
  </div>
);

export const Cover: React.FC = () => <CoverFrage zeilen={["WANN HALB", "VOLL?"]} objekt={<Objekt />} />;
