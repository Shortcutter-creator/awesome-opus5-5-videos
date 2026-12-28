// Cover für „Vier Karten“: Frage + die vier Karten, „du“ grübelt darunter.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { Figur } from "../../basis/figuren";
import { Logikkarte } from "../../basis/kulissen";

const Objekt: React.FC = () => (
  <svg width={940} height={640} viewBox="0 0 940 640" style={{ overflow: "visible" }}>
    {["A", "7", "K", "4"].map((k, i) => <g key={k} transform={`translate(${110 + i * 240} ${i % 3 ? 130 : 165}) rotate(${[-7, -2, 3, 8][i]}) scale(1.12)`}><Logikkarte vorn={k} /></g>)}
    <Figur t={1} x={470} y={830} s={0.8} look="du" pose="schulter" gefuehl="zweifel" />
  </svg>
);

export const Cover: React.FC = () => <CoverFrage zeilen={["WELCHE", "UMDREHEN?"]} objekt={<Objekt />} />;
