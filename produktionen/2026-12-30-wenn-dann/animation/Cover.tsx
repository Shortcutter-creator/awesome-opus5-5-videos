// Cover „Wenn-dann“: Grabstein „Mein Vorsatz“, „du“ erschrocken daneben.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CoverZeile } from "../../basis/Cover";
import { Figur } from "../../basis/figuren";
import { Friedhof, Grabstein } from "../../basis/kulissen";
import { C } from "../../basis/lib";

export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "#6d6a9c" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <g transform="translate(-140 340)"><Friedhof /></g>
      <rect width={1080} height={800} fill="#6d6a9c" />
      <g transform="translate(690 1620)"><Grabstein s={1.35} zeilen={["MEHR", "SPORT"]} klein="1.1. – 4.1." /></g>
      <Figur t={1} x={215} y={1630} s={1.02} look="du" pose="schock" gefuehl="schock" blick={1} />
    </svg>
    <div style={{ position: "absolute", top: 280, left: 60, right: 60 }}>
      <CoverZeile text="VORSATZ" farbe="#ffffff" size={190} />
      <CoverZeile text="TOT?" farbe={C.yellow} size={230} />
    </div>
  </AbsoluteFill>
);
