// Cover „Das Paket“ Teil 1: Paket mit Aufschrift, es tickt.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { Paket } from "../../basis/kulissen";
import { C, HEAD } from "../../basis/lib";

export const Cover: React.FC = () => (
  <CoverFrage zeilen={["ES", "TICKT."]} unten="TEIL 1/4" objekt={
    <div style={{ position: "relative" }}>
      <svg width={760} height={560} style={{ overflow: "visible" }}><g transform="translate(380 300) scale(2.6) rotate(-5)"><Paket /></g></svg>
      {[["TICK", -40, -30, -10], ["TACK", 560, -60, 10]].map(([w, x, y, r]) => <div key={w as string} style={{ position: "absolute", left: x as number, top: y as number, transform: `rotate(${r}deg)`,
        fontFamily: HEAD, fontWeight: 900, fontSize: 90, color: C.yellow, WebkitTextStroke: `6px ${C.ink}`, paintOrder: "stroke" }}>{w}</div>)}
    </div>} />
);
