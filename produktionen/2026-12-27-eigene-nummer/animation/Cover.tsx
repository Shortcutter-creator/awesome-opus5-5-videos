// Cover „Eigene Nummer“: das klingelnde Handy mit deinem eigenen Gesicht, du erschrocken daneben.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CoverZeile } from "../../basis/Cover";
import { Figur } from "../../basis/figuren";
import { HandyGross } from "../../basis/kulissen";
import { C } from "../../basis/lib";

export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 65% 62%, #4a5bb0, #0b1030 70%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <Figur t={1} x={280} y={1900} s={1.5} look="du" pose="schock" gefuehl="schock" blick={1} />
      <g transform="translate(755 1230) rotate(8) scale(1.02)"><HandyGross art="anruf"><g transform="translate(0 480)"><Figur t={1} x={0} y={0} s={0.82} look="du" gefuehl="lachen" /></g></HandyGross></g>
    </svg>
    <div style={{ position: "absolute", top: 290, left: 60, right: 60 }}>
      <CoverZeile text="Du rufst" farbe="#ffffff" size={190} />
      <CoverZeile text="an?!" farbe={C.yellow} size={190} />
    </div>
  </AbsoluteFill>
);
