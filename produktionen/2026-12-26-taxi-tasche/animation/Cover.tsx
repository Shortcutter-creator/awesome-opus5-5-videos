// Cover „Tasche im Taxi“: du mit offener Geldtasche, daneben A und B – die Entscheidung bleibt offen.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CoverZeile } from "../../basis/Cover";
import { Figur } from "../../basis/figuren";
import { Geldtasche, TaxiInnen } from "../../basis/kulissen";
import { C } from "../../basis/lib";

export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "#3a3550" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <g transform="translate(0 330)"><TaxiInnen weg={300} /></g>
      <linearGradient id="oben" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stopColor="#141a3c" /><stop offset="1" stopColor="#141a3c" stopOpacity="0" /></linearGradient>
      <rect y={0} width={1080} height={900} fill="url(#oben)" />
      <Figur t={1} x={330} y={1830} s={1.45} look="du" pose="schock" gefuehl="schock" blick={1} />
      <g transform="translate(735 1560)"><Geldtasche s={1.55} offen={1} /></g>
    </svg>
    <div style={{ position: "absolute", top: 300, left: 60, right: 60 }}>
      <CoverZeile text="50.000 €" farbe={C.yellow} size={205} />
      <CoverZeile text="behalten?" farbe="#ffffff" size={162} />
    </div>
  </AbsoluteFill>
);
