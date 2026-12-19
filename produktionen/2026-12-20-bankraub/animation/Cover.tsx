// Cover „Bankraub“: du mit dem Geldbündel im Dunkeln, Geld fliegt.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { Figur } from "../../basis/figuren";
import { Geldschein } from "../../basis/kulissen";
import { C } from "../../basis/lib";

export const Cover: React.FC = () => (
  <CoverFrage zeilen={["120 MIO.", "GERAUBT."]} unten="WARTE AUFS ENDE" objekt={
    <svg width={760} height={620} style={{ overflow: "visible" }}>
      <circle cx={380} cy={330} r={300} fill={C.yellow} opacity={0.16} />
      <g transform="translate(380 650) scale(0.8)"><Figur t={0} x={0} y={0} look="du" pose="jubeln" gefuehl="stolz" /></g>
      {[[90, 120, -25], [640, 90, 20], [120, 420, 15], [650, 400, -15], [380, 40, 5]].map(([x, y, r], i) =>
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(1.1)`}><Geldschein /></g>)}
    </svg>} />
);
