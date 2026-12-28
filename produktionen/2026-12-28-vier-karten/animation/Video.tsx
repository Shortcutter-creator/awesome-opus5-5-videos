// Video „Vier Karten“ – Wason-Aufgabe erst mit Buchstaben, dann als Türsteher. Aufbau wie Gewinner-Format Rätsel (Hook mit 5-s-Limit, Countdown, Falsch, Auflösung, Kommentarfrage).
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  C, Captions, EndCard, FPS, HEAD, SourceCard, Stage, Stamp,
  at, clamp, ease, endOf, makeChunks, pop, rgba, type Voice,
} from "../../basis/lib";
import { Figur, Sprechblase, type Gefuehl, type Look } from "../../basis/figuren";
import { BODEN, Club, Gast, Getraenk, Logikkarte, Szene as Bild } from "../../basis/kulissen";
import { FigHost } from "../../basis/personen";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
const E = (w: string, n: number | { ab: number } = 1) => endOf(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 2.0) * FPS);

// Szenengrenzen (Satzanfänge)
const S2 = A("Vier");
const S3 = A("Regel", 1) - 0.12;
const CD = E("prüfen") + 0.25; // Countdown nach der Frage
const S5 = A("A", { ab: CD + 4 });
const S6 = A("4", { ab: A("Falsch") }) - 0.15; // Stempel FALSCH bekommt so knapp eine Sekunde
const S7 = A("Originalstudie") - 0.28;
const S8 = A("Jetzt");
const S9 = A("Wen");
const S10 = A("Klar");
const S11 = A("Mit", { ab: S10 + 2.5 });
const S12 = A("Also");
const S13 = A("Gleiche");
const S14 = A("Sei");
const FOLG = A("Folg");

// Logik-Prüfblock: umdrehen muss man genau die Karten, deren Rückseite die Regel „Vokal → gerade Zahl“ brechen könnte.
const KARTEN = ["A", "7", "K", "4"];
const bricht = (buchstabe: string, zahl: number) => "AEIOU".includes(buchstabe) && zahl % 2 === 1;
const NOETIG = KARTEN.filter((k) => (/[0-9]/.test(k) ? [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].some((b) => bricht(b, +k)) : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].some((z) => bricht(k, z))));
if (NOETIG.join("") !== "A7") throw new Error("Kartenlogik stimmt nicht");

const Teil: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) => {
  if (t < a - 0.25 || t > b + 0.4) return null;
  const rein = a <= 0 ? 1 : pop(t, a - 0.25, 200, 15);
  const raus = ease(t, b - 0.25, b + 0.05);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, rein * 1.4) * (1 - raus), transform: `translateY(${-160 * raus}px) scale(${0.9 + 0.1 * rein})` }}>
      {children}
    </div>
  );
};
const Mitte: React.FC<{ y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ y, children, style }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", alignItems: "center", ...style }}>{children}</div>
);
const Gross: React.FC<{ children: React.ReactNode; size?: number; farbe?: string; style?: React.CSSProperties }> = ({ children, size = 96, farbe = C.ink, style }) => (
  <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: -2, color: farbe, textAlign: "center", ...style }}>{children}</div>
);
const Tafel: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 84, style }) => (
  <Gross size={size} style={{ background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 24, padding: "8px 34px", boxShadow: `8px 8px 0 ${C.ink}`, ...style }}>{children}</Gross>
);
const knall = (t: number, a: number) => interpolate(t, [a, a + 0.12, a + 0.22], [2.2, 0.94, 1], clamp);
const Rein: React.FC<{ t: number; a: number; children: React.ReactNode; y: number; b?: number }> = ({ t, a, b = Infinity, children, y }) =>
  t > a - 0.05 && t < b + 0.3 ? <Mitte y={y} style={{ transform: `scale(${pop(t, a - 0.05, 240, 12)})`, opacity: t > b ? 1 - ease(t, b, b + 0.25) : 1 }}>{children}</Mitte> : null;

/** Vier Rätselkarten in einer Reihe; Funktionen je Karte für Drehung, Rand, Abblenden und Höhe. */
type Je<T> = (i: number) => T;
const Reihe: React.FC<{ y: number; x0?: number; dx?: number; s?: number; auf?: Je<number>; rand?: Je<string | undefined>; matt?: Je<number>; hoch?: Je<number>; rein?: Je<number>; schief?: Je<number> }> = ({ y, x0 = 171, dx = 246, s = 1, auf = () => 1, rand, matt, hoch, rein, schief }) => (
  <g>
    {KARTEN.map((k, i) => (
      <g key={k} transform={`translate(${x0 + i * dx} ${y - (hoch?.(i) ?? 0)}) rotate(${schief?.(i) ?? 0}) scale(${s * (rein?.(i) ?? 1)})`}>
        <Logikkarte vorn="?" hinten={k} dreh={auf(i)} rand={rand?.(i)} matt={matt?.(i)} />
      </g>
    ))}
  </g>
);
const REGEL = <>Vokal → <span style={{ color: C.accent }}>gerade Zahl</span></>;
const Haken: React.FC<{ x: number; y: number; ok: boolean; p: number }> = ({ x, y, ok, p }) => (
  <g transform={`translate(${x} ${y}) scale(${p})`}><circle r={44} fill={ok ? C.green : C.red} stroke={C.ink} strokeWidth={7} />
    <path d={ok ? "M-20 2 L -5 18 L 22 -16" : "M-16 -16 L 16 16 M 16 -16 L -16 16"} stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" /></g>
);

// ---------------------------------------------------------------------------
// 1 · Hook: verdeckte Karten, eine dreht sich fast um, „5 Sekunden!“
// ---------------------------------------------------------------------------
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const aFa = A("falsche"), aWe = A("Wetten"), a5 = A("5");
  const kipp = 0.42 * ease(t, aFa - 0.25, aFa + 0.35) - 0.42 * ease(t, aWe, aWe + 0.3);
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: a5, zoom: 1.07, y: -20 }}>
        <Figur t={t} x={270} y={BODEN} s={0.8} look="du" vonPose="zeigen" pose="schock" k={ease(t, a5, a5 + 0.3)} gefuehl={t > a5 ? "schock" : t > aFa ? "zweifel" : "froh"} />
        <FigHost x={800} y={BODEN} s={1.14} blick={-0.6} greif={ease(t, aWe - 0.1, aWe + 0.25)} atem={Math.sin(t * 3)} />
        <Reihe y={520} auf={(i) => (i === 3 ? kipp : 0)} rein={(i) => (0.75 + 0.25 * pop(t, -0.12 + i * 0.1)) * (i === 3 ? 1 + 0.35 * (kipp / 0.42) : 1)} schief={(i) => Math.sin(t * 2.4 + i * 1.4) * 4} />
      </Bild>
      <Rein t={t} a={aWe} b={a5 - 0.15} y={1000}><Tafel size={110}>Wetten?</Tafel></Rein>
      {t > a5 - 0.05 ? <Mitte y={1000} style={{ transform: `scale(${knall(t, a5 - 0.05)})` }}><Tafel size={110} style={{ color: C.red }}>5 Sekunden!</Tafel></Mitte> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 2 · Die Karten drehen sich auf ihre Wörter auf, dann das Beispiel „vorne Buchstabe, hinten Zahl“
// ---------------------------------------------------------------------------
const Vier: React.FC<{ t: number }> = ({ t }) => {
  const an = KARTEN.map((k) => A(k, { ab: S2 }));
  const aVo = A("Vorne"), aHi = A("hinten", { ab: aVo }), aUm = A("umgekehrt");
  const weg = ease(t, aVo - 0.2, aVo + 0.1);
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: aVo, zoom: 1.08, y: -20 }}>
        <Figur t={t} x={250} y={BODEN} s={0.8} look="du" vonPose="stehen" pose={t > aHi ? "zeigen" : "huefte"} k={ease(t, t > aHi ? aHi : S2, (t > aHi ? aHi : S2) + 0.3)} gefuehl={t > aHi ? "stolz" : "froh"} />
        <FigHost x={840} y={BODEN} s={1.14} blick={-0.4} greif={0.5 + 0.5 * Math.sin(t * 4)} atem={Math.sin(t * 3)} />
        {weg < 1 ? <g opacity={1 - weg}><Reihe y={500} auf={(i) => ease(t, an[i] - 0.12, an[i] + 0.18)} hoch={(i) => 50 * Math.sin(Math.PI * ease(t, an[i] - 0.12, an[i] + 0.4))} /></g> : null}
        {t > aVo - 0.15 ? <g transform={`translate(540 560) scale(${1.65 * pop(t, aVo - 0.12, 240, 13)})`}><Logikkarte vorn="B" hinten="3" dreh={ease(t, aHi - 0.1, aHi + 0.3) - ease(t, aUm - 0.05, aUm + 0.35)} /></g> : null}
      </Bild>
      <Rein t={t} a={aVo + 0.05} b={aHi - 0.15} y={1030}><Tafel size={84}>Buchstabe</Tafel></Rein>
      <Rein t={t} a={aHi} y={1030}><Tafel size={84} style={{ color: C.accent }}>{t < aUm ? "Zahl" : "oder andersrum"}</Tafel></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 3 · Regel und Frage
// ---------------------------------------------------------------------------
const Regel: React.FC<{ t: number }> = ({ t }) => {
  const aVok = A("Vokal", 1), aGe = A("gerade"), aWe = A("Welche", 1), aUm = A("umdrehen");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aWe, zoom: 1.06, y: -10 }}>
        <Figur t={t} x={540} y={BODEN} s={0.8} look="du" vonPose="stehen" pose="denken" k={ease(t, aWe, aWe + 0.3)} gefuehl={t > aWe ? "zweifel" : "neutral"} blick={Math.sin(t * 2)} />
        <Reihe y={520} rein={(i) => pop(t, S3 - 0.3 + i * 0.05, 240, 14)} schief={(i) => (t > aUm ? Math.sin((t - aUm) * 9 + i) * 5 * (1 - ease(t, aUm + 0.4, aUm + 1)) : 0)} hoch={(i) => 40 * Math.sin(Math.PI * ease(t, aUm + i * 0.1, aUm + 0.35 + i * 0.1))} />
      </Bild>
      <Mitte y={220}>
        <Tafel size={76} style={{ transform: `scale(${pop(t, S3 - 0.05, 240, 12) * (1 + 0.12 * Math.sin(Math.PI * ease(t, aGe, aGe + 0.35)))})` }}>
          {t < aVok - 0.05 ? "Die Regel" : t < aGe - 0.05 ? "Vokal → ?" : REGEL}
        </Tafel>
      </Mitte>
      <Rein t={t} a={aVok} b={aWe - 0.15} y={1120}><Tafel size={76}>Vokale: A E I O U</Tafel></Rein>
      <Rein t={t} a={aWe} y={1120}><Tafel size={84} style={{ background: C.yellow }}>Welche umdrehen?</Tafel></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 4 · Countdown 5–1 (Sprecher schweigt)
// ---------------------------------------------------------------------------
const Countdown: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.max(0, Math.min(4, Math.floor(t - CD)));
  const z = 5 - k;
  const f = t - CD - k;
  const s = interpolate(f, [0, 0.12, 0.3, 1], [1.6, 0.95, 1, 0.92], clamp);
  const ring = Math.max(0, 1 - Math.max(0, t - CD) / 5);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, background: rgba(z <= 2 ? C.red : C.accent, 0.18 * Math.max(0, 1 - f * 3)) }} />
      <Mitte y={250}><Tafel size={70}>Vokal → gerade Zahl</Tafel></Mitte>
      <Mitte y={330}>
        <svg width={700} height={700} viewBox="-380 -380 760 760">
          <circle r={300} fill={C.paper2} stroke={C.line} strokeWidth={26} />
          <circle r={300} fill="none" stroke={z <= 2 ? C.red : C.accent} strokeWidth={26} strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 300 * ring} ${2 * Math.PI * 300}`} transform="rotate(-90)" />
        </svg>
      </Mitte>
      <Mitte y={330} style={{ height: 700 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 400, lineHeight: 1, color: z <= 2 ? C.red : C.ink, transform: `scale(${s})` }}>{z}</div>
      </Mitte>
      <Mitte y={1020} style={{ transform: "scale(0.86)" }}><svg width={1000} height={320}><Reihe x0={120} dx={253} y={155} /></svg></Mitte>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 5 · Die Bauch-Antwort: A und 4 → Falsch
// ---------------------------------------------------------------------------
const Falsch: React.FC<{ t: number }> = ({ t }) => {
  const a4 = A("4", { ab: S5 }), aF = A("Falsch");
  const wahl = (i: number) => (i === 0 ? ease(t, S5, S5 + 0.2) : i === 3 ? ease(t, a4, a4 + 0.2) : 0);
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aF, zoom: 1.12, y: -30 }}>
        <Figur t={t} x={540} y={BODEN} s={0.8} look="du" vonPose="zeigen" pose={t > aF ? "schock" : "zeigen"} k={ease(t, aF, aF + 0.25)} gefuehl={t > aF ? "schock" : "stolz"} spricht={t < aF - 0.4} />
        <Reihe y={500} hoch={(i) => 60 * wahl(i)} rand={(i) => (wahl(i) > 0.5 ? (t > aF ? C.red : C.accent) : undefined)} matt={(i) => (wahl(i) > 0 ? 0 : ease(t, S5, S5 + 0.3))} />
      </Bild>
      {t > aF - 0.05 ? <Stamp t={t} a={aF} text="FALSCH" x={540} y={620} size={170} rot={-8} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 6 · Warum die 4 egal ist
// ---------------------------------------------------------------------------
const Egal: React.FC<{ t: number }> = ({ t }) => {
  const a4 = A("4", { ab: S6 - 0.1 }), aK = A("K", { ab: S6 }), aKa = A("Karte", { ab: S6 }), aEg = A("egal");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aKa, zoom: 1.06, y: -20 }}>
        <Figur t={t} x={190} y={BODEN} s={0.8} look="du" vonPose="denken" pose="schulter" k={ease(t, aKa, aKa + 0.3)} gefuehl={t > aEg ? "lachen" : "zweifel"} />
        <g transform={`translate(${600} ${640}) rotate(${-10 * ease(t, aEg, aEg + 0.3)}) scale(${2.3 * pop(t, S6 - 0.3, 220, 14)})`}>
          <Logikkarte vorn="4" hinten="K" dreh={ease(t, aK - 0.2, aK + 0.15)} matt={ease(t, aEg, aEg + 0.3) * 0.5} />
        </g>
        {t > aK + 0.2 ? <Haken x={840} y={350} ok p={1.7 * pop(t, aK + 0.2, 240, 12)} /> : null}
      </Bild>
      <Rein t={t} a={a4} b={aK - 0.2} y={1020}><Tafel size={76}>Was steckt dahinter?</Tafel></Rein>
      <Rein t={t} a={aK + 0.1} b={aEg - 0.15} y={1020}><Tafel size={84}>Regel <span style={{ color: C.green }}>nicht verletzt</span></Tafel></Rein>
      {t > aEg - 0.05 ? <Stamp t={t} a={aEg} text="EGAL" x={600} y={640} size={170} rot={-10} farbe={C.ink} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 7 · Beleg: nicht mal jeder Zehnte
// ---------------------------------------------------------------------------
const Studie: React.FC<{ t: number }> = ({ t }) => {
  const aNi = A("nicht", { ab: S7 }), aZe = A("Zehnte");
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aZe, zoom: 1.06 }}>
        <rect x={60} y={490} width={960} height={620} rx={30} fill="#fff" stroke={C.ink} strokeWidth={8} />
        {Array.from({ length: 10 }, (_, i) => {
          const x = 162 + (i % 5) * 189, y = 625 + Math.floor(i / 5) * 285, a = aNi - 0.15 + i * 0.07;
          return <g key={i} transform={`translate(${x} ${y}) scale(${1.35 * pop(t, S7 - 0.3 + i * 0.035, 240, 14)})`}><Gast nr={i + 1} hut={false} froh={t < a} />{t > a && i < 9 ? <Haken x={44} y={-34} ok={false} p={0.62 * pop(t, a, 260, 13)} /> : null}
            {i === 9 && t > aZe - 0.1 ? <text x={40} y={-26} fontSize={90} fontWeight={900} fontFamily={HEAD} fill={C.accent} stroke={C.ink} strokeWidth={4} textAnchor="middle" transform={`scale(${pop(t, aZe - 0.1, 240, 12)})`}>?</text> : null}</g>;
        })}
        <Figur t={t} x={540} y={BODEN + 120} s={0.5} look="du" pose={t > aZe ? "schulter" : "zeigen"} gefuehl={t > aZe ? "schock" : "zweifel"} />
      </Bild>
      <SourceCard t={t} a={S7 + 0.1} meta="Peter Wason · Logikaufgabe von 1966" text="Unter 10 % fanden die richtige Lösung" top={230} />
    </>
  );
};

// ---------------------------------------------------------------------------
// 8–11 · Türsteher: dieselbe Regel mit Bier und Alter
// ---------------------------------------------------------------------------
const Brille: React.FC<{ x: number; s: number; t: number; an?: number }> = ({ x, s, t, an = 1 }) => (
  <g transform={`translate(${x - 4 * s} ${BODEN - s * (564 - Math.sin(t * 2.4) * 3) - 900 * (1 - an)}) scale(${s})`} stroke={C.ink} strokeWidth={6} strokeLinejoin="round">
    <path d="M-112 -14 L 112 -14" strokeWidth={10} /><path d="M-78 -20 L -6 -20 Q -6 30 -42 32 Q -78 30 -78 -20 Z M 6 -20 L 78 -20 Q 78 30 42 32 Q 6 30 6 -20 Z" fill="#15131f" /><path d="M-62 -8 l 18 0 M 22 -8 l 18 0" stroke="#fff" />
  </g>
);
const JUNGE: Look = { haut: "#f5cfae", haare: "#7a3b2a", frisur: "kurz", oberteil: "#ffd23f", hose: "#3d6fb5", schuhe: "#ff3b30" };
type Person = { x: number; s: number; look: Look | string; schild: "bier" | "cola" | string; glas: "bier" | "cola" | "verdeckt" };
const LEUTE: Person[] = [
  { x: 345, s: 0.62, look: "kumpel", schild: "bier", glas: "bier" },
  { x: 540, s: 0.62, look: "freundin", schild: "cola", glas: "cola" },
  { x: 735, s: 0.62, look: "verkaeuferin", schild: "25", glas: "verdeckt" },
  { x: 925, s: 0.5, look: JUNGE, schild: "14", glas: "verdeckt" },
];
const Schild: React.FC<{ art: string; rand?: string; matt?: number }> = ({ art, rand, matt }) =>
  art === "bier" || art === "cola" ? <g><Logikkarte vorn="" rand={rand} matt={matt} /><g opacity={1 - 0.6 * (matt ?? 0)} transform="translate(-4 20)"><Getraenk art={art} s={1.5} /></g></g> : <Logikkarte vorn={art} rand={rand} matt={matt} />;
const Schlange: React.FC<{ t: number; da: Je<number>; schild: Je<number>; wahl: Je<number>; matt: number; gefuehl: Je<Gefuehl> }> = ({ t, da, schild, wahl, matt, gefuehl }) => (
  <g>
    {LEUTE.map((p, i) => (
      <g key={i} transform={`translate(${(1 - da(i)) * 700} 0)`}>
        <Figur t={t} x={p.x} y={BODEN} s={p.s} look={p.look} richtung={-1} pose={da(i) < 0.98 ? "gehen" : wahl(i) > 0.5 ? "schock" : "halten"} gefuehl={gefuehl(i)} haelt={<Getraenk art={p.glas} s={1.05} />} />
        {schild(i) > 0.01 ? <g transform={`translate(${p.x} ${690 - 40 * wahl(i)}) scale(${0.86 * schild(i) * (1 + 0.12 * wahl(i))})`}><Schild art={p.schild} rand={wahl(i) > 0.5 ? C.red : undefined} matt={wahl(i) > 0 ? 0 : matt} /></g> : null}
      </g>
    ))}
  </g>
);
const Tuersteher: React.FC<{ t: number }> = ({ t }) => {
  const aDu = A("Du", { ab: S8 }), aTu = A("Türsteher"), aBi = A("Bier", 1), a16 = A("16");
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aTu, zoom: 1.08, y: 10 }}>
        <Club t={t} />
        <Figur t={t} x={540} y={BODEN} s={1.02} look="du" vonPose="stehen" pose="huefte" k={ease(t, aTu - 0.1, aTu + 0.2)} gefuehl={t > aTu ? "stolz" : "froh"} />
        <Brille x={540} s={1.02} t={t} an={ease(t, aDu, aTu + 0.1)} />
        {t > aBi - 0.1 ? <g transform={`translate(850 800) rotate(${Math.sin(t * 3) * 6})`}><Getraenk art="bier" s={2.3 * pop(t, aBi - 0.1, 240, 12)} /></g> : null}
      </Bild>
      <Rein t={t} a={S8 + 0.05} b={aTu - 0.15} y={240}><Tafel size={84}>Dasselbe Rätsel!</Tafel></Rein>
      <Rein t={t} a={aTu} b={aBi - 0.25} y={240}><Tafel size={96} style={{ background: C.yellow }}>Türsteher</Tafel></Rein>
      {t > aBi - 0.1 ? <Mitte y={240} style={{ transform: `scale(${pop(t, aBi - 0.1, 240, 12)})` }}><Tafel size={100}>Bier → {t < a16 - 0.05 ? "?" : <span style={{ color: C.accent }}>ab 16</span>}</Tafel></Mitte> : null}
    </>
  );
};
const Kontrolle: React.FC<{ t: number }> = ({ t }) => {
  const an = [A("Bier", { ab: S9 }), A("Cola"), A("25"), A("14", { ab: S9 })];
  const aB = A("Bier", { ab: S10 }), aJ = A("Jungen"), a14 = A("14", { ab: S10 });
  const wahl = (i: number) => (i === 0 ? ease(t, aB, aB + 0.2) : i === 3 ? ease(t, aJ, aJ + 0.2) : 0);
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: a14, zoom: 1.05, y: -20 }}>
        <Club t={t} schrift={false} />
        <Schlange t={t} da={(i) => ease(t, S9 - 0.25 + i * 0.1, S9 + 0.75 + i * 0.1)} schild={(i) => pop(t, an[i] - 0.08, 260, 13)} wahl={wahl} matt={ease(t, aB, aB + 0.3)} gefuehl={(i) => (wahl(i) > 0.5 ? "schock" : i === 1 || i === 2 ? "lachen" : "froh")} />
        <Figur t={t} x={115} y={BODEN} s={0.7} look="du" vonPose="huefte" pose="winken" k={ease(t, S10, S10 + 0.3)} gefuehl="stolz" />
        <Brille x={115} s={0.7} t={t} />
      </Bild>
      <Mitte y={225}><Tafel size={88}>Bier → <span style={{ color: C.accent }}>ab 16</span></Tafel></Mitte>
      <Rein t={t} a={S9} b={an[0] - 0.1} y={390}><Tafel size={84} style={{ background: C.yellow }}>Wen kontrollieren?</Tafel></Rein>
      <Rein t={t} a={a14 + 0.1} y={352}><Tafel size={72} style={{ background: C.red, color: "#fff" }}>Diese zwei!</Tafel></Rein>
    </>
  );
};
const DreiVonVier: React.FC<{ t: number }> = ({ t }) => {
  const aDr = A("drei"), aVi = A("vier", { ab: S11 });
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aVi, zoom: 1.05 }}>
        <Club t={t} />
        {[0, 1, 2, 3].map((i) => {
          const an = i < 3 ? ease(t, aDr + i * 0.1, aDr + 0.15 + i * 0.1) : 0;
          return <g key={i} transform={`translate(${165 + i * 250} ${730 - 40 * an}) scale(${1.9 * pop(t, S11 - 0.3 + i * 0.07, 240, 14)})`}><circle r={60} fill={an > 0.5 ? C.yellow : "#ffffff30"} stroke={C.ink} strokeWidth={4} /><Gast nr={[9, 7, 8, 6][i]} hut={false} froh={i < 3 || t < aVi} />
            {an > 0.5 ? <Haken x={42} y={-44} ok p={0.6} /> : i === 3 && t > aVi ? <Haken x={42} y={-44} ok={false} p={0.6 * pop(t, aVi, 240, 12)} /> : null}</g>;
        })}
        <Figur t={t} x={540} y={BODEN} s={0.5} look="du" vonPose="huefte" pose="jubeln" k={ease(t, aVi, aVi + 0.25)} gefuehl="lachen" />
      </Bild>
      <SourceCard t={t} a={S11 + 0.05} meta="Griggs & Cox · 1982" text="Bier-Regel: rund 3 von 4 lagen richtig" top={260} />
    </>
  );
};

// ---------------------------------------------------------------------------
// 12 · Auflösung: A und 7
// ---------------------------------------------------------------------------
const Loesung: React.FC<{ t: number }> = ({ t }) => {
  const aA = A("A", { ab: S12 }), a7 = A("7", { ab: S12 }), aDe = A("Denn"), aVo = A("Vokal", { ab: S12 });
  const wahl = (i: number) => (i === 0 ? ease(t, aA, aA + 0.2) : i === 1 ? ease(t, a7, a7 + 0.2) : 0);
  const nah = t > aDe - 0.1;
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: aVo, zoom: 1.08, y: -20 }}>
        <Figur t={t} x={250} y={BODEN} s={0.8} look="du" vonPose="denken" pose={t > aVo ? "schock" : "jubeln"} k={ease(t, a7, a7 + 0.3)} gefuehl={t > aVo ? "schock" : t > aA ? "lachen" : "zweifel"} />
        <FigHost x={840} y={BODEN} s={1.14} blick={-0.5} greif={ease(t, S12, S12 + 0.3)} atem={Math.sin(t * 3)} />
        {!nah ? <Reihe y={510} hoch={(i) => 60 * wahl(i)} rand={(i) => (wahl(i) > 0.5 ? C.green : undefined)} matt={(i) => (wahl(i) > 0 ? 0 : ease(t, aA, aA + 0.3))} rein={(i) => pop(t, S12 - 0.32 + i * 0.05, 240, 14)} />
          : <g transform={`translate(540 570) scale(${1.9 * pop(t, aDe - 0.12, 230, 14)})`}><Logikkarte vorn="7" hinten="E" rand={t > aVo ? C.red : C.green} dreh={ease(t, aVo - 0.2, aVo + 0.12)} /></g>}
      </Bild>
      <Rein t={t} a={a7 + 0.05} b={aDe - 0.2} y={1020}><Tafel size={110} style={{ color: C.green }}>A + 7</Tafel></Rein>
      {t > aVo + 0.1 ? <Stamp t={t} a={aVo + 0.15} text="REGEL KAPUTT" x={540} y={1040} size={112} rot={-5} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 13 · Gleiche Logik: Karten über den Gästen
// ---------------------------------------------------------------------------
const Gleich: React.FC<{ t: number }> = ({ t }) => {
  const aNur = A("nur", { ab: S13 }), aGe = A("Geschichte");
  const gruen = (i: number) => (i < 2 ? C.green : undefined);
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aGe, zoom: 1.05 }}>
        <Club t={t} schrift={false} />
        {[LEUTE[0], LEUTE[3], LEUTE[1], LEUTE[2]].map((p, i) => (
          <g key={i}>
            <path d={`M${171 + i * 246} 560 L ${171 + i * 246} ${560 + 150 * ease(t, aNur + i * 0.06, aNur + 0.2 + i * 0.06)}`} stroke={C.yellow} strokeWidth={16} strokeLinecap="round" />
            <g transform={`translate(${171 + i * 246} 780) scale(${0.85 * pop(t, aNur + i * 0.08, 240, 13)})`}><Schild art={p.schild} rand={gruen(i)} matt={gruen(i) ? 0 : 0.5} /></g>
          </g>
        ))}
        <Reihe y={430} s={0.95} rein={(i) => pop(t, S13 - 0.3 + i * 0.05, 240, 14)} rand={gruen} matt={(i) => (gruen(i) ? 0 : 0.5)} />
        <Figur t={t} x={540} y={BODEN} s={0.5} look="du" vonPose="huefte" pose="jubeln" k={ease(t, aGe, aGe + 0.25)} gefuehl="lachen" />
      </Bild>
    </>
  );
};

// ---------------------------------------------------------------------------
// 14 · Kommentarfrage, 15 · Schlussbild = Hook-Bild, jetzt durchschaut
// ---------------------------------------------------------------------------
const Frage: React.FC<{ t: number }> = ({ t }) => {
  const aWe = A("Welche", { ab: S14 });
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aWe, zoom: 1.06, y: -20 }}>
        <Figur t={t} x={300} y={BODEN} s={0.8} look="du" vonPose="schulter" pose="zeigen" k={ease(t, aWe, aWe + 0.3)} gefuehl="lachen" />
        <Figur t={t} x={790} y={BODEN} s={0.8} look="freundin" richtung={-1} vonPose="huefte" pose="schulter" k={ease(t, aWe, aWe + 0.3)} gefuehl={t > aWe ? "zweifel" : "froh"} />
        <Reihe y={440} x0={216} dx={216} s={0.85} rein={(i) => pop(t, S14 - 0.3 + i * 0.05, 240, 14)} hoch={(i) => 50 * Math.sin(Math.PI * ease(t, aWe + i * 0.18, aWe + 0.4 + i * 0.18))} />
      </Bild>
      <Sprechblase t={t} a={S14} b={aWe - 0.1} x={360} y={760} text="Sei ehrlich!" breite={430} />
      <Rein t={t} a={aWe + 0.1} y={1140}><Tafel size={70} style={{ background: C.accent, color: "#fff" }}>Ab in die Kommentare</Tafel></Rein>
    </>
  );
};
const Schluss: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Bild t={t} kulisse="show">
      <Figur t={t} x={270} y={BODEN} s={0.8} look="du" pose="jubeln" gefuehl="lachen" />
      <FigHost x={800} y={BODEN} s={1.14} blick={-0.6} greif={1} atem={Math.sin(t * 3)} />
      <Reihe y={520} rand={(i) => (i < 2 ? C.green : undefined)} matt={(i) => (i < 2 ? 0 : 0.6)} schief={(i) => Math.sin(t * 2.4 + i * 1.4) * 4} />
    </Bild>
    <Mitte y={215}><Tafel size={72}>{REGEL}</Tafel></Mitte>
  </>
);

// ---------------------------------------------------------------------------
const STOSS = [A("5"), A("gerade"), A("Falsch"), A("egal"), A("Zehnte"), A("Türsteher"), A("16"), A("Jungen"), A("drei"), A("7", { ab: S12 }), A("Vokal", { ab: S12 }), A("Geschichte")];
const stoss = (t: number) => STOSS.reduce((m, a) => Math.max(m, t < a ? 0 : t < a + 0.12 ? (t - a) / 0.12 : Math.max(0, 1 - (t - a - 0.12) / 0.5)), 0);

const TEILE: [number, React.FC<{ t: number }>][] = [
  [0, Hook], [S2, Vier], [S3, Regel], [CD, Countdown], [S5, Falsch], [S6, Egal], [S7, Studie], [S8, Tuersteher], [S9, Kontrolle],
  [S11, DreiVonVier], [S12, Loesung], [S13, Gleich], [S14, Frage], [FOLG, Schluss], [9999, () => null],
];

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = stoss(t);
  const cdEnde = Math.min(CD + 5, S5);
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.04 * k}) translateY(${-10 * k}px)`, transformOrigin: "50% 40%" }}>
        {TEILE.slice(0, -1).map(([a, Inhalt], i) => <Teil key={i} t={t} a={a} b={TEILE[i + 1][0]}><Inhalt t={t} /></Teil>)}
      </div>
      <EndCard t={t} a={FOLG + 0.2} top={1170} />
      {t < CD || t > cdEnde ? <Captions t={t} chunks={CHUNKS} /> : null}
    </Stage>
  );
};
