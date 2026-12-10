// Cover für „Abo-Trick“: Frage + Stapel Abbuchungen (gleiches Motiv wie im Hook).
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { C, HEAD, MONO } from "../../basis/lib";

const Zeile: React.FC<{ name: string; betrag: string; farbe: string; rot: number }> = ({ name, betrag, farbe, rot }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 26, width: 720, padding: "26px 32px", marginBottom: 22, borderRadius: 30, border: `7px solid ${C.ink}`,
    background: C.paper2, boxShadow: `10px 10px 0 ${C.ink}`, transform: `rotate(${rot}deg)` }}>
    <div style={{ width: 96, height: 96, borderRadius: 24, background: farbe, border: `6px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: HEAD, fontWeight: 900, fontSize: 56, color: "#fff" }}>{name[0]}</div>
    <div style={{ flex: 1, fontFamily: HEAD, fontWeight: 900, fontSize: 50, color: C.ink }}>{name}</div>
    <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 54, color: C.red, whiteSpace: "nowrap" }}>−{betrag}</div>
  </div>
);

const Objekt: React.FC = () => (
  <div>
    <Zeile name="StreamFlix" betrag="9,99 €" farbe={C.red} rot={-3} />
    <Zeile name="MusicBox" betrag="12,99 €" farbe={C.accent} rot={2} />
    <Zeile name="FitApp Pro" betrag="7,99 €" farbe={C.green} rot={-1} />
  </div>
);

export const Cover: React.FC = () => <CoverFrage zeilen={["DIESER", "ABO-TRICK"]} objekt={<Objekt />} unten="kostet dich Hunderte €" />;
