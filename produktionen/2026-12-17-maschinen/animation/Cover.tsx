// Cover für „Maschinen-Rätsel“: Frage + Maschinenhalle (100 Maschinen) mit Stoppuhr und 100×-Stempel.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { C, HEAD } from "../../basis/lib";
import { Maschine, Stoppuhr } from "../../basis/kulissen";

const Objekt: React.FC = () => (
  <div style={{ position: "relative", width: 700, height: 480 }}>
    <svg width={700} height={480} viewBox="0 0 700 480">
      <rect x={10} y={10} width={680} height={460} rx={30} fill="#dfe6ee" stroke={C.ink} strokeWidth={8} />
      {Array.from({ length: 32 }, (_, i) => (
        <g key={i} transform={`translate(${70 + 80 * (i % 8)} ${140 + 100 * Math.floor(i / 8)})`}>
          <Maschine s={0.3} lauf={i * 0.37} fertig={(i * 0.29) % 1} farbe={i % 2 ? "#00a6d6" : "#2bb3a3"} />
        </g>
      ))}
      <g transform="translate(350 250)"><Stoppuhr anteil={0.75} text="? Min" s={1.1} /></g>
    </svg>
    <div style={{ position: "absolute", right: -24, top: -36, transform: "rotate(8deg)", background: C.red, border: `8px solid ${C.ink}`, borderRadius: 22, padding: "4px 26px",
      fontFamily: HEAD, fontWeight: 900, fontSize: 90, color: "#fff", boxShadow: `8px 8px 0 ${C.ink}` }}>100×</div>
  </div>
);

export const Cover: React.FC = () => <CoverFrage zeilen={["WIE", "LANGE?"]} objekt={<Objekt />} />;
