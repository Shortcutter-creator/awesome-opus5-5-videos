// Cover „Das Paket“ Teil 2: Frau Kessler flüstert, das Paket daneben.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { Figur } from "../../basis/figuren";
import { Paket } from "../../basis/kulissen";

export const Cover: React.FC = () => (
  <CoverFrage zeilen={["WER", "WAR'S?"]} unten="TEIL 2/4" objekt={
    <svg width={900} height={640} style={{ overflow: "visible" }}>
      <Figur t={1.3} x={290} y={760} s={1.05} look="oma" pose="zeigen" gefuehl="zweifel" />
      <g transform="translate(680 520) scale(1.5) rotate(6)"><Paket /></g>
    </svg>} />
);
