import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FPS } from "../basis/lib";
import { Figur, Sprechblase, type Gefuehl, type Pose } from "../basis/figuren";
import { BODEN, Stuhl, Einkaufswagen, Geschenk, Handy, Szene, Tasse, type KulissenName } from "../basis/kulissen";

export const FigurenProbe: React.FC<{ nr: number }> = ({ nr }) => {
  const t = useCurrentFrame() / FPS + 1.0;
  const sets: { k: KulissenName; f: [string, Pose, Gefuehl, number, React.ReactNode?][]; blase?: string }[] = [
    { k: "supermarkt", f: [["du", "gehen", "froh", 330], ["verkaeuferin", "zeigen", "lachen", 760]], blase: "Milch ist ganz hinten!" },
    { k: "kueche", f: [["du", "denken", "zweifel", 330], ["oma", "huefte", "wuetend", 760, undefined]] },
    { k: "wohnzimmer", f: [["freundin", "handy", "schock", 330, <Handy key="h" />], ["kumpel", "schulter", "neutral", 760]], blase: "Wie, 39 € im Monat?!" },
    { k: "weihnachten", f: [["kind", "jubeln", "lachen", 330], ["du", "halten", "verliebt", 720, <Geschenk key="g" s={0.8} />]] },
    { k: "buero", f: [["chef", "winken", "stolz", 330], ["du", "sitzen", "muede", 760, <Tasse key="t" />]] },
    { k: "strasse", f: [["du", "gehen", "neutral", 540]] },
  ];
  const S = sets[nr];
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <Szene t={t} kulisse={S.k} drueber={S.blase ? <Sprechblase t={t} a={0} x={700} y={560} text={S.blase} breite={460} links /> : null}>
        {S.k === "buero" && <Stuhl x={760 - 20} y={BODEN} s={0.95} />}
        {S.k === "supermarkt" && <Einkaufswagen x={560} y={BODEN} s={0.8} voll={0.7} t={t} />}
        {S.f.map(([l, p, g, x, h], i) => <Figur key={i} t={t + i} x={x} y={BODEN} s={0.95} look={l} pose={p} gefuehl={g} haelt={h} richtung={x > 540 ? -1 : 1} spricht={i === 1 && !!S.blase} />)}
      </Szene>
    </AbsoluteFill>
  );
};
