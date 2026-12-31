// Cover „Knall“: frecher Riesenböller mit brennender Lunte, „du“ erschrocken daneben.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CoverZeile } from "../../basis/Cover";
import { Figur } from "../../basis/figuren";
import { Boeller, Feuerwerk, Silvester } from "../../basis/kulissen";
import { C } from "../../basis/lib";

export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "#1d2350" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <g transform="translate(0 350)"><Silvester /></g><rect width={1080} height={600} fill="#1d2350" />
      <Feuerwerk t={0.7} a={0} x={150} y={760} farbe="#ff3d7f" r={150} />
      <Figur t={1} x={235} y={1630} s={1.02} look="du" pose="schock" gefuehl="schock" blick={1} />
      <g transform="translate(720 1640)"><Boeller t={1} s={1.12} lunte={0.9} gesicht /></g>
    </svg>
    <div style={{ position: "absolute", top: 270, left: 50, right: 50 }}>
      <CoverZeile text="ZUCKST" farbe="#ffffff" size={215} />
      <CoverZeile text="DU?" farbe={C.yellow} size={250} />
    </div>
  </AbsoluteFill>
);
