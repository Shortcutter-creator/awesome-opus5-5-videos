// Cover für „Rabatt-Anker“: Frage + Preisschild „Statt 99 € – 49 €“ mit Anker am alten Preis.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { C } from "../../basis/lib";
import { Anker, Preisschild } from "./Video";

const Objekt: React.FC = () => (
  <div style={{ position: "relative", transform: "rotate(-4deg)" }}>
    <Preisschild t={10} strichA={0} neuA={0} s={1.05} />
    <svg width={260} height={300} style={{ position: "absolute", left: -170, top: -60, overflow: "visible" }}>
      <line x1={190} y1={150} x2={130} y2={20} stroke={C.darkText} strokeWidth={8} strokeDasharray="16 12" />
      <g transform="translate(120 110) rotate(-15)"><Anker r={70} farbe={C.accent} /></g>
    </svg>
  </div>
);

export const Cover: React.FC = () => <CoverFrage zeilen={["ECHT", "BILLIG?"]} objekt={<Objekt />} />;
