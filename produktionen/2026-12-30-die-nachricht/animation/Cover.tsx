// Cover „Die Nachricht“: das leuchtende Handy, du davor – was drinsteht, bleibt offen.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CoverZeile } from "../../basis/Cover";
import { Figur } from "../../basis/figuren";
import { ChatGross } from "../../basis/kulissen";
import { C } from "../../basis/lib";

export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "#2a1f5c" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <circle cx={660} cy={1180} r={620} fill="#4a37a0" /><circle cx={660} cy={1180} r={460} fill="#6b52c9" />
      <g transform="translate(690 1300) rotate(8) scale(1.45)"><ChatGross name="Lena" blasen={[{ text: "Sag ihm bloß|nichts davon!" }]} /></g>
      <Figur t={1} x={270} y={1800} s={1.4} look="du" pose="schock" gefuehl="schock" blick={1} />
    </svg>
    <div style={{ position: "absolute", top: 270, left: 40, right: 40 }}>
      <CoverZeile text="LIEST DU" farbe="#ffffff" size={190} />
      <CoverZeile text="MIT?" farbe={C.yellow} size={230} />
    </div>
  </AbsoluteFill>
);
