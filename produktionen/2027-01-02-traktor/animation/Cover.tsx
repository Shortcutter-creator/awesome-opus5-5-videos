// Cover „Traktor“: Cabrio klebt hinter dem Traktor, „du“ genervt. Auflösung bleibt offen.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CoverZeile } from "../../basis/Cover";
import { Figur } from "../../basis/figuren";
import { Cabrio, Traktor } from "../../basis/kulissen";
import { C } from "../../basis/lib";

export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "#14406b" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <circle cx={560} cy={1180} r={560} fill="#1f5f99" /><rect x={-10} y={1560} width={1100} height={400} fill="#565c6b" stroke={C.ink} strokeWidth={10} />
      <g transform="translate(790 1560)"><Traktor t={1.1} s={1.0}><Figur t={1} x={-100} y={-210} s={0.56} look="oma" pose="halten" gefuehl="lachen" /></Traktor></g>
      <g transform="translate(330 1650)"><Cabrio s={0.95}><Figur t={1} x={-20} y={-70} s={0.86} look="du" pose="schock" gefuehl="wuetend" /></Cabrio></g>
    </svg>
    <div style={{ position: "absolute", top: 285, left: 60, right: 60 }}>
      <CoverZeile text="WIE SCHNELL" farbe="#ffffff" size={158} />
      <CoverZeile text="JETZT?" farbe={C.yellow} size={230} />
    </div>
  </AbsoluteFill>
);
