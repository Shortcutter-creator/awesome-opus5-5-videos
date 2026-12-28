// Cover „Ein Tag zurück“: du vor der riesigen Taschenuhr – welcher Tag, bleibt offen.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CoverZeile } from "../../basis/Cover";
import { Figur } from "../../basis/figuren";
import { Taschenuhr, Zeitstrudel } from "../../basis/kulissen";
import { C } from "../../basis/lib";

export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "#2a1f5c" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <g transform="translate(0 340)"><Zeitstrudel dreh={-20} /></g>
      <rect width={1080} height={200} fill="#3d2c85" />
      <g transform="translate(650 1190) rotate(8)"><Taschenuhr s={2.05} h={-30} m={-52} glut={1} /></g>
      <Figur t={1} x={300} y={1800} s={1.45} look="du" pose="schock" gefuehl="schock" blick={1} />
    </svg>
    <div style={{ position: "absolute", top: 290, left: 60, right: 60 }}>
      <CoverZeile text="1 TAG" farbe={C.yellow} size={230} />
      <CoverZeile text="zurück?" farbe="#ffffff" size={190} />
    </div>
  </AbsoluteFill>
);
