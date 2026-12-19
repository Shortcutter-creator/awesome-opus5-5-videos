// Cover für „Drei Türen“ (Monty-Hall-Rätsel): Frage + drei Show-Türen, Tür 3 offen mit Ziege, Pfeil von Tür 1 zu Tür 2.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { C } from "../../basis/lib";
import { Tuer } from "../../basis/kulissen";

const Objekt: React.FC = () => (
  <svg width={900} height={620} viewBox="0 0 900 620">
    {[150, 450, 750].map((x, i) => (
      <g key={i} transform={`translate(${x} 600)`}>
        <Tuer nr={i + 1} s={0.95} offen={i === 2 ? 1 : 0} inhalt={i === 2 ? "ziege" : null} markiert={i === 0 ? C.accent : undefined} farbe={["#ff8a3d", "#00a6d6", "#8e6cc7"][i]} />
      </g>
    ))}
    <path d="M150 70 Q 300 -10 430 60" fill="none" stroke="#fff" strokeWidth={26} strokeLinecap="round" />
    <path d="M150 70 Q 300 -10 430 60" fill="none" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
    <path d="M380 30 L 436 62 L 384 96" fill="none" stroke={C.ink} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Cover: React.FC = () => <CoverFrage zeilen={["TÜR", "WECHSELN?"]} objekt={<Objekt />} />;
