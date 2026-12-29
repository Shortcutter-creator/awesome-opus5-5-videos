// Cover „Kartoffeln“: riesiger Haufen auf der Waage, Anzeige „? kg“, „du“ erschrocken daneben.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CoverZeile } from "../../basis/Cover";
import { Figur } from "../../basis/figuren";
import { Kartoffelhaufen, Waage } from "../../basis/kulissen";
import { C } from "../../basis/lib";

export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "#0f5b4a" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <circle cx={600} cy={1150} r={560} fill="#1b7a63" />
      <g transform="translate(660 1600)"><Waage text="? kg" farbe={C.yellow} s={1.08}><Kartoffelhaufen s={1.02} gesicht="schock" /></Waage></g>
      <Figur t={1} x={222} y={1620} s={1.02} look="du" pose="schock" gefuehl="schock" blick={1} />
    </svg>
    <div style={{ position: "absolute", top: 290, left: 60, right: 60 }}>
      <CoverZeile text="WIE VIEL" farbe="#ffffff" size={190} />
      <CoverZeile text="KILO?" farbe={C.yellow} size={230} />
    </div>
  </AbsoluteFill>
);
