// Cover für „Geburtstagsrätsel“: Frage + Partygäste, zwei davon mit Kringel, Torte dazwischen.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { C } from "../../basis/lib";
import { Essen, Gast } from "../../basis/kulissen";

const Objekt: React.FC = () => (
  <svg width={940} height={640} viewBox="0 0 940 640" style={{ overflow: "visible" }}>
    {Array.from({ length: 5 }, (_, i) => <g key={i} transform={`translate(${110 + i * 180} 150) scale(1.7)`}><Gast nr={i + 3} /></g>)}
    {[0, 1].map((i) => <g key={i} transform={`translate(${215 + i * 510} 400) scale(2.5)`}><circle r={62} fill={C.yellow} stroke={C.ink} strokeWidth={5} /><Gast nr={i ? 14 : 1} du={i === 0} hut koerper={false} /></g>)}
    <g transform="translate(470 560) scale(1.35)"><Essen art="torte" /></g>
  </svg>
);

export const Cover: React.FC = () => <CoverFrage zeilen={["23 GÄSTE.", "WETTE?"]} objekt={<Objekt />} />;
