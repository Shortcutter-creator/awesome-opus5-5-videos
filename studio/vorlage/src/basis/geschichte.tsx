// Bausteine für Fortsetzungsgeschichten (Serie in Teilen). Szenen selbst: kulissen.tsx + figuren.tsx.
import React from "react";
import { C, HEAD, MONO, ease, pop } from "./lib";

/** „TEIL 1/4“ oben links, die ganze Zeit sichtbar (sagt nur, dass es eine Serie ist, nicht das Thema). */
export const SerienChip: React.FC<{ t: number; teil: number; von: number }> = ({ t, teil, von }) => (
  <div style={{ position: "absolute", left: 48, top: 190, transform: `scale(${pop(t, 0.1, 200, 14)})`, transformOrigin: "0 50%",
    background: C.ink, color: "#fff", fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: 4, padding: "10px 22px", borderRadius: 14,
    border: "4px solid #fff" }}>TEIL {teil}/{von}</div>
);

/** Kamera-Wackeln (px) zwischen a und b, klingt aus. Auf ein transform addieren. */
export const wackeln = (t: number, a: number, staerke = 14, dauer = 0.6) =>
  t < a || t > a + dauer ? { x: 0, y: 0 } : { x: Math.sin(t * 73) * staerke * (1 - (t - a) / dauer), y: Math.cos(t * 61) * staerke * (1 - (t - a) / dauer) };

/** Pulsierende dunkle Vignette (Herzschlag/Angst) über allem. puls = Schläge pro Sekunde. */
export const Angst: React.FC<{ t: number; a: number; b: number; puls?: number; farbe?: string }> = ({ t, a, b, puls = 1.6, farbe = "80,0,0" }) => {
  if (t < a || t > b + 0.3) return null;
  const k = ease(t, a, a + 0.4) * (t > b ? 1 - (t - b) / 0.3 : 1);
  const p = Math.pow(Math.max(0, Math.sin(t * puls * Math.PI * 2)), 8);
  return <div style={{ position: "absolute", inset: 0, pointerEvents: "none",
    background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) ${46 - 10 * p}%, rgba(${farbe},${(0.55 + 0.3 * p) * k}) 100%)` }} />;
};

/** Großes Geräuschwort im Bild (TICK, KNARR, KLICK …). */
export const Laut: React.FC<{ t: number; a: number; b?: number; text: string; x: number; y: number; size?: number; farbe?: string; rot?: number }> = ({ t, a, b = a + 1.2, text, x, y, size = 110, farbe = C.yellow, rot = -8 }) => {
  if (t < a || t > b + 0.25) return null;
  const o = t > b ? 1 - (t - b) / 0.25 : 1;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${pop(t, a, 260, 10)})`, opacity: o,
    fontFamily: HEAD, fontWeight: 900, fontSize: size, color: farbe, WebkitTextStroke: `6px ${C.ink}`, paintOrder: "stroke", letterSpacing: 2 }}>{text}</div>;
};

/** Schlusskarte eines Teils: „FORTSETZUNG FOLGT“ + wann der nächste Teil kommt. */
export const Fortsetzung: React.FC<{ t: number; a: number; zeile: string; frage?: string }> = ({ t, a, zeile, frage = "?" }) => {
  if (t < a - 0.05) return null;
  return (
    <div style={{ position: "absolute", inset: 0, background: `rgba(7,11,28,${0.92 * ease(t, a - 0.05, a + 0.35)})`, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 380 }}>
      <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 300, color: C.yellow, lineHeight: 1, transform: `scale(${pop(t, a, 180, 9)}) rotate(${Math.sin(t * 2) * 4}deg)`, WebkitTextStroke: `8px ${C.ink}`, paintOrder: "stroke" }}>{frage}</div>
      <div style={{ marginTop: 40, fontFamily: HEAD, fontWeight: 900, fontSize: 84, color: "#fff", letterSpacing: 2, transform: `scale(${pop(t, a + 0.3, 200, 12)})` }}>FORTSETZUNG FOLGT</div>
      <div style={{ marginTop: 30, transform: `scale(${pop(t, a + 0.6, 200, 12)})`, background: C.red, color: "#fff", fontFamily: MONO, fontWeight: 700, fontSize: 46, padding: "12px 28px", borderRadius: 16, border: `5px solid ${C.ink}` }}>{zeile}</div>
    </div>
  );
};
