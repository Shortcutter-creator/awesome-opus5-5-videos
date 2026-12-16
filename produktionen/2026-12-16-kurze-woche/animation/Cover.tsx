// Cover für „Kurze Woche vor Weihnachten“: Frage + rasende Wanduhr mit Kalender-Chip „FR?!“.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { C, HEAD } from "../../basis/lib";

const Objekt: React.FC = () => {
  const r = 230;
  return (
    <div style={{ position: "relative", width: 640, height: 520 }}>
      <svg width={640} height={520} viewBox="-320 -260 640 520">
        {[-1, 1].map((s) => [0, 1, 2].map((i) => (
          <line key={`${s}${i}`} x1={s * (r + 20)} y1={-90 + i * 90} x2={s * (r + 70 + 10 * i)} y2={-90 + i * 90} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
        )))}
        <circle r={r} fill={C.red} stroke={C.ink} strokeWidth={14} />
        <circle r={r * 0.84} fill="#fff" stroke={C.ink} strokeWidth={8} />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1={0} y1={-r * 0.72} x2={0} y2={-r * (i % 3 ? 0.66 : 0.6)} stroke={C.ink} strokeWidth={i % 3 ? 6 : 10} strokeLinecap="round" transform={`rotate(${i * 30})`} />
        ))}
        <path d={`M0 0 L ${-r * 0.6} ${-r * 0.2} A ${r * 0.64} ${r * 0.64} 0 0 1 ${r * 0.05} ${-r * 0.64} Z`} fill={C.accent} opacity={0.25} />
        <line x1={0} y1={0} x2={0} y2={-r * 0.42} stroke={C.ink} strokeWidth={16} strokeLinecap="round" transform="rotate(-70)" />
        <line x1={0} y1={0} x2={0} y2={-r * 0.64} stroke={C.accent} strokeWidth={11} strokeLinecap="round" transform="rotate(5)" />
        <circle r={16} fill={C.ink} />
      </svg>
      <div style={{ position: "absolute", right: 0, top: 10, transform: "rotate(8deg)", background: C.red, border: `8px solid ${C.ink}`, borderRadius: 22, padding: "4px 26px",
        fontFamily: HEAD, fontWeight: 900, fontSize: 86, color: "#fff", boxShadow: `8px 8px 0 ${C.ink}` }}>FR?!</div>
    </div>
  );
};

export const Cover: React.FC = () => <CoverFrage zeilen={["WOCHE SO", "KURZ?"]} objekt={<Objekt />} />;
