// Cover für „Fünfmal Kopf“ (Spielerfehlschluss-Rätsel): Frage + fünf Kopf-Münzen in einer Reihe, die sechste mit Fragezeichen, große Münze darüber.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { C, HEAD } from "../../basis/lib";
import { Muenze } from "../../basis/kulissen";

const Objekt: React.FC = () => (
  <svg width={900} height={620} viewBox="0 0 900 620">
    <g transform="translate(450 230)"><Muenze s={1.7} kopf /></g>
    {Array.from({ length: 6 }, (_, i) => (
      <g key={i} transform={`translate(${100 + i * 140} 530)`}>
        <circle r={58} fill={i === 5 ? "#fff" : "#f2c14e"} stroke={C.ink} strokeWidth={8} strokeDasharray={i === 5 ? "16 10" : undefined} />
        <text x={0} y={24} textAnchor="middle" fontSize={68} fontWeight={900} fill={C.ink} fontFamily={HEAD}>{i === 5 ? "?" : "K"}</text>
      </g>
    ))}
  </svg>
);

export const Cover: React.FC = () => <CoverFrage zeilen={["5× KOPF.", "UND JETZT?"]} objekt={<Objekt />} />;
