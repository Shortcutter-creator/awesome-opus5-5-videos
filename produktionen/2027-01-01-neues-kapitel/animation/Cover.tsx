// Cover „Neues Kapitel“: das alte Ich steht mit Koffer in der Tür, „du“ erschrocken daneben.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CoverZeile } from "../../basis/Cover";
import { Figur } from "../../basis/figuren";
import { Koffer, WohnungsTuer } from "../../basis/kulissen";
import { C } from "../../basis/lib";

export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: "#5a4a8c" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <g transform="translate(0 360)">
        <WohnungsTuer offen={1}>
          <Figur t={1} x={720} y={1240} s={0.98} look="altesich" pose="winken" gefuehl="traurig" blick={-1} /><g transform="translate(545 1244)"><Koffer s={1.05} farbe="#8a8fa0" /></g>
        </WohnungsTuer>
      </g>
      <rect width={1080} height={700} fill="#5a4a8c" />
      <Figur t={1} x={225} y={1640} s={1.05} look="du" pose="schock" gefuehl="schock" blick={1} />
    </svg>
    <div style={{ position: "absolute", top: 270, left: 60, right: 60 }}>
      <CoverZeile text="ALTES ICH" farbe="#ffffff" size={185} />
      <CoverZeile text="WEG?" farbe={C.yellow} size={230} />
    </div>
  </AbsoluteFill>
);
