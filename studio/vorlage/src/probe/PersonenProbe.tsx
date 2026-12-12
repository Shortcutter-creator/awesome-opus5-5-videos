import React from "react";
import { AbsoluteFill } from "remotion";
import { C } from "../basis/lib";
import { Arzt, Brustbild, ComicFigur, Du, DuKopf, EmojiKopf, FigDenker, FigGestalt, FigHost, FigurBueste, FigurKlein, Frau, Gefangener, KopfProfil, PersonIcon, Werfer } from "../basis/personen";

const L: React.FC<{ x: number; y: number; t: string }> = ({ x, y, t }) => <div style={{ position: "absolute", left: x - 150, top: y, width: 300, textAlign: "center", fontFamily: "monospace", fontSize: 26, fontWeight: 700, color: C.ink }}>{t}</div>;
export const PersonenProbe: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Du x={180} y={560} s={1.1} />
      <FigDenker x={540} y={560} s={1.1} kinn={1} />
      <FigHost x={900} y={560} s={1.1} greif={0.4} />
      <FigGestalt x={180} y={1100} s={1.1} />
      <ComicFigur typ="vater" x={470} y={1100} s={1.1} />
      <ComicFigur typ="mutter" x={660} y={1100} s={1.1} />
      <Werfer x={920} y={1100} s={0.75} hand={{ x: 120, y: -560 }} blick={0} front={0.5} grins={0.5} />
      <Gefangener x={180} y={1660} s={1.3} f={1} hut="w" />
      <DuKopf x={480} y={1500} r={110} gefuehl="staunen" />
    </svg>
    <L x={180} y={580} t="Du" /><L x={540} y={580} t="FigDenker" /><L x={900} y={580} t="FigHost" />
    <L x={180} y={1120} t="FigGestalt" /><L x={565} y={1120} t="ComicFigur" /><L x={920} y={1120} t="Werfer" />
    <L x={180} y={1680} t="Gefangener" /><L x={480} y={1680} t="DuKopf" />
    <div style={{ position: "absolute", left: 640, top: 1330, display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap", width: 430 }}>
      <PersonIcon size={90} /><FigurKlein size={150} arm="vor" /><Frau size={70} /><Arzt size={100} arm={0.6} />
      <Brustbild size={110} /><FigurBueste size={100} haar="lang" /><EmojiKopf size={90} laune={1} /><KopfProfil size={110} />
    </div>
    <L x={850} y={1680} t="Icons (HTML)" />
  </AbsoluteFill>
);
