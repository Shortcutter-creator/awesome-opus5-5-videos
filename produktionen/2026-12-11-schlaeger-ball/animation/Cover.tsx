// Cover für „Schläger und Ball“: Frage + Schläger, Ball, Preisschild.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { C, HEAD, MONO } from "../../basis/lib";

const Objekt: React.FC = () => (
  <div style={{ position: "relative", width: 820, height: 600 }}>
    <svg width={360} height={600} viewBox="0 0 300 520" style={{ position: "absolute", left: 60, top: 0, transform: "rotate(-14deg)" }}>
      <ellipse cx={150} cy={170} rx={120} ry={155} fill={C.paper2} stroke={C.ink} strokeWidth={12} />
      {[-80, -40, 0, 40, 80].map((x) => <line key={`v${x}`} x1={150 + x} y1={40} x2={150 + x} y2={300} stroke={C.line} strokeWidth={5} />)}
      {[-100, -50, 0, 50, 100].map((y) => <line key={`h${y}`} x1={40} y1={170 + y} x2={260} y2={170 + y} stroke={C.line} strokeWidth={5} />)}
      <ellipse cx={150} cy={170} rx={120} ry={155} fill="none" stroke={C.ink} strokeWidth={12} />
      <rect x={132} y={320} width={36} height={190} rx={14} fill={C.red} stroke={C.ink} strokeWidth={10} />
    </svg>
    <svg width={240} height={240} viewBox="0 0 200 200" style={{ position: "absolute", left: 500, top: 300 }}>
      <circle cx={100} cy={100} r={88} fill={C.yellow} stroke={C.ink} strokeWidth={12} />
      <path d="M30 50 q70 50 0 100 M170 50 q-70 50 0 100" fill="none" stroke={C.paper2} strokeWidth={10} />
    </svg>
    <div style={{ position: "absolute", left: 470, top: 120, transform: "rotate(6deg)", background: C.paper2, border: `8px solid ${C.ink}`, borderRadius: 22, padding: "10px 30px", boxShadow: `8px 8px 0 ${C.ink}` }}>
      <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 80, color: C.ink }}>1,10 €</span>
    </div>
    <div style={{ position: "absolute", left: 560, top: 500, fontFamily: HEAD, fontWeight: 900, fontSize: 120, color: C.paper2 }}>?</div>
  </div>
);

export const Cover: React.FC = () => <CoverFrage zeilen={["NUR 10 %", "LÖSEN DAS"]} objekt={<Objekt />} unten="Du hast 5 Sekunden" />;
