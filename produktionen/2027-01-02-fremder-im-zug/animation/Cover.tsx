// Cover „Der Fremde im Zug“: der Fremde mit Hut beugt sich zu dir.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CoverZeile } from "../../basis/Cover";
import { Figur } from "../../basis/figuren";
import { Dunkel, ZugInnen } from "../../basis/kulissen";
import { C } from "../../basis/lib";
import { Fremder } from "./Video";

export const Cover: React.FC = () => (
  <AbsoluteFill>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <g transform="translate(0 260)"><ZugInnen weg={300} /></g>
      <Dunkel id="cover" staerke={0.72} licht={[{ x: 300, y: 1130, r: 430 }, { x: 740, y: 1100, r: 460 }]} />
      <Figur t={1} x={270} y={2030} s={1.55} look="du" pose="schulter" gefuehl="schock" blick={1} />
      <Fremder t={1} x={830} y={2060} s={1.55} neig={-8} blick={-1} gefuehl="neutral" />
    </svg>
    <div style={{ position: "absolute", top: 270, left: 50, right: 50 }}>
      <CoverZeile text="Kennst du" farbe="#ffffff" size={170} />
      <CoverZeile text="ihn?!" farbe={C.yellow} size={210} />
    </div>
  </AbsoluteFill>
);
