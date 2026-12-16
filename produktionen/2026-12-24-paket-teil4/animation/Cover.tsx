// Cover „Das Paket“ Teil 4 (Finale): das Paket, kurz vor dem Öffnen.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { Paket } from "../../basis/kulissen";
import { C, HEAD } from "../../basis/lib";

export const Cover: React.FC = () => (
  <CoverFrage zeilen={["WAS IST", "DRIN?"]} unten="FINALE · TEIL 4/4" objekt={
    <div style={{ position: "relative" }}>
      <svg width={760} height={560} style={{ overflow: "visible" }}>
        <circle cx={380} cy={280} r={300} fill={C.yellow} opacity={0.18} />
        <g transform="translate(380 320) scale(2.5) rotate(4)"><Paket offen={0.35} /></g>
      </svg>
      <div style={{ position: "absolute", left: 300, top: -40, fontFamily: HEAD, fontWeight: 900, fontSize: 170, color: C.yellow, WebkitTextStroke: `8px ${C.ink}`, paintOrder: "stroke" }}>?</div>
    </div>} />
);
