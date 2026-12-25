// Cover „Nachtisch trotz Sättigung“: Frage „NOCH PLATZ?“ + du mit rundem Bauch, daneben riesiger Pudding.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { Figur } from "../../basis/figuren";
import { Bauch, Essen, Muetze } from "../../basis/kulissen";

const Objekt: React.FC = () => (
  <svg width={900} height={700} viewBox="0 0 900 700" overflow="visible">
    <Figur t={0.4} x={270} y={840} s={1} look="du" pose="schock" gefuehl="verliebt" />
    <Muetze x={274} y={840 - 655 * 1} s={1} />
    <Bauch x={270} y={840} s={1} dick={1.3} knopf={false} />
    <g transform="translate(660 840)"><Essen art="pudding" s={2} /></g>
  </svg>
);

export const Cover: React.FC = () => <CoverFrage zeilen={["NOCH", "PLATZ?"]} objekt={<Objekt />} />;
