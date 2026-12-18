// Cover für „Doppelrabatt-Rätsel“: Frage + Jacke mit Preisschild 100 € und den Aufklebern −50 % / −20 % (Auflösung bleibt verborgen).
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { C } from "../../basis/lib";
import { Aufkleber, Jacke, Schild } from "./Video";

const Objekt: React.FC = () => (
  <svg width={760} height={640} viewBox="0 0 760 640">
    <g transform="translate(380 40)"><Jacke s={1.05} /></g>
    <Schild x={380} y={300} neu="100 €" />
    <Aufkleber x={600} y={210} text="−50 %" sc={1.25} />
    <Aufkleber x={160} y={210} text="−20 %" sc={1.25} rot={10} farbe={C.accent} />
  </svg>
);

export const Cover: React.FC = () => <CoverFrage zeilen={["WIE VIEL", "GESPART?"]} objekt={<Objekt />} />;
