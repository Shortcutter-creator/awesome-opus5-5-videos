// Cover „Abschied“: du mit Koffer, die Tochter klammert sich an dein Bein – kurz vor dem Abschied.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { Figur } from "../../basis/figuren";
import { Koffer } from "../../basis/kulissen";
import { C, HEAD } from "../../basis/lib";

export const Cover: React.FC = () => (
  <CoverFrage zeilen={["WOHIN", "GEHST DU?"]} objekt={
    <div style={{ position: "relative" }}>
      <svg width={760} height={620} style={{ overflow: "visible" }}>
        <circle cx={380} cy={330} r={300} fill={C.yellow} opacity={0.18} />
        <g transform="translate(150 600)"><Koffer s={1.2} /></g>
        <Figur t={0} x={360} y={600} s={0.82} look="du" pose="halten" gefuehl="traurig" blick={1} />
        <Figur t={0} x={520} y={600} s={0.52} look="kind" pose="halten" gefuehl="traurig" richtung={-1} blick={-1} />
      </svg>
      <div style={{ position: "absolute", left: 600, top: -30, fontFamily: HEAD, fontWeight: 900, fontSize: 170, color: C.yellow, WebkitTextStroke: `8px ${C.ink}`, paintOrder: "stroke" }}>?</div>
    </div>} />
);
