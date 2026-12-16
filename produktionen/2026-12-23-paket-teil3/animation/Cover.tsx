// Cover „Das Paket“ Teil 3: verschlossene Dachbodentür, Licht darunter.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { C } from "../../basis/lib";

export const Cover: React.FC = () => (
  <CoverFrage zeilen={["WER IST", "DA OBEN?"]} unten="TEIL 3/4" objekt={
    <svg width={600} height={640}>
      <ellipse cx={300} cy={610} rx={300} ry={40} fill="#ffe27a" opacity={0.35} />
      <rect x={120} y={40} width={360} height={560} fill="#6e4528" stroke={C.ink} strokeWidth={10} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${120 + i * 90} 40 L ${120 + i * 90} 600`} stroke={C.ink} strokeWidth={5} opacity={0.6} />)}
      <path d="M120 200 L 480 200 M 120 440 L 480 440" stroke={C.ink} strokeWidth={8} />
      <rect x={120} y={588} width={360} height={14} fill="#ffe27a" />
      <rect x={370} y={300} width={80} height={86} rx={14} fill="#c9d3dc" stroke={C.ink} strokeWidth={6} />
      <path d="M382 300 Q 410 245 438 300" fill="none" stroke={C.ink} strokeWidth={14} />
    </svg>} />
);
