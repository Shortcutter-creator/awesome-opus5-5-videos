// Video „Traktor“ – Durchschnittstempo-Rätsel (Wertheimer/Einstein). Aufbau wie Gewinner-Format Rätsel (Hook mit 5-s-Limit, Countdown, Falsch, Nachrechnen, Kommentarfrage).
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  C, Captions, EndCard, FPS, HEAD, SourceCard, Stage, Stamp,
  at, clamp, ease, endOf, makeChunks, pop, rgba, type Voice,
} from "../../basis/lib";
import { Figur, Sprechblase, type FigurProps } from "../../basis/figuren";
import { BODEN, Brief, Cabrio, Kirche, Klassenzimmer, Landstrasse, Rakete, Stoppuhr, Szene as Bild, Tacho, Traktor } from "../../basis/kulissen";
import { FigHost } from "../../basis/personen";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
const E = (w: string, n: number | { ab: number } = 1) => endOf(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 2.0) * FPS);

// Szenengrenzen (Satzanfänge)
const S2 = A("Bis");
const S3 = A("Die");
const S4 = A("Dann");
const S5 = A("Wie");
const CD = E("kommst", { ab: S5 }) + 0.25; // Countdown nach der Frage
const S6 = A("Tempo", { ab: CD });
const FA = A("Falsch");
const S7 = A("Es", { ab: FA });
const S8 = A("Glaubst");
const S9 = A("60", { ab: S8 });
const S10 = A("Deine");
const S11 = A("Für");
const S12 = A("Selbst");
const S13 = A("So");
const S14 = A("Sei");
const FOLG = A("Folg");

// Rechen-Prüfblock: Zeit = Strecke / Tempo
const PLAN = 60 / 60, TRAKTOR = 30 / 30, SCHNITT90 = 60 / (TRAKTOR + 30 / 90);
if (PLAN - TRAKTOR !== 0 || Math.round(SCHNITT90 * 1e6) / 1e6 !== 45) throw new Error("Tempo-Rechnung stimmt nicht");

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
const Tafel: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 84, style }) => (
  <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: -2, color: C.ink, textAlign: "center", background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 24, padding: "8px 34px", boxShadow: `8px 8px 0 ${C.ink}`, ...style }}>{children}</div>
);
const knall = (t: number, a: number) => interpolate(t, [a, a + 0.12, a + 0.22], [2.2, 0.94, 1], clamp);
const Rein: React.FC<{ t: number; a: number; children: React.ReactNode; y: number; b?: number }> = ({ t, a, b = Infinity, children, y }) =>
  t > a - 0.05 && t < b + 0.3 ? <Mitte y={y} style={{ transform: `scale(${pop(t, a - 0.05, 240, 12)})`, opacity: t > b ? 1 - ease(t, b, b + 0.25) : 1 }}>{children}</Mitte> : null;
const Knall: React.FC<{ t: number; a: number; children: React.ReactNode; y: number; b?: number }> = ({ t, a, b = Infinity, children, y }) =>
  t > a - 0.05 && t < b ? <Mitte y={y} style={{ transform: `scale(${knall(t, a - 0.05)})` }}>{children}</Mitte> : null;

type Wer = Omit<FigurProps, "y"> & { y?: number };
/** Hauptfigur als Bräutigam: schwarze Fliege und Blume am Hemd. */
const Du: React.FC<Wer> = ({ y = BODEN, s = 0.8, ...p }) => (
  <g><Figur y={y} s={s} look="du" {...p} />
    <g transform={`translate(${p.x} ${y}) scale(${s})`}><path d="M0 -432 L -44 -458 L -44 -406 Z M 0 -432 L 44 -458 L 44 -406 Z" fill={C.ink} stroke="#fff" strokeWidth={4} /><circle cy={-432} r={11} fill={C.ink} stroke="#fff" strokeWidth={4} /></g></g>
);
/** Braut: Schleier hinter und Blumenkranz auf dem Kopf. */
const Braut: React.FC<Wer> = ({ y = BODEN, s = 0.8, ...p }) => (
  <g><g transform={`translate(${p.x} ${y}) scale(${s})`}><path d="M-120 -640 Q 0 -760 120 -640 L 190 -190 Q 0 -130 -190 -190 Z" fill="#fff" opacity={0.85} stroke={C.ink} strokeWidth={6} /></g>
    <Figur y={y} s={s} look="braut" {...p} />
    <g transform={`translate(${p.x} ${y}) scale(${s})`}>{[-76, -40, 0, 40, 76].map((x, i) => <circle key={x} cx={x} cy={-690 + Math.abs(x) * 0.42} r={22} fill={i % 2 ? C.yellow : "#ff9ec1"} stroke={C.ink} strokeWidth={5} />)}</g></g>
);
/** Cabrio mit „du“ am Steuer; wackelt beim Fahren leicht. */
const Wagen: React.FC<{ t: number; x: number; y?: number; s?: number; weg: number; du: Partial<Wer>; mit?: React.ReactNode }> = ({ t, x, y = BODEN + 20, s = 1, weg, du, mit }) => (
  <g transform={`translate(${x} ${y + Math.abs(Math.sin(t * 16)) * (weg ? -7 : 0)})`}><Cabrio s={s} weg={weg}>{mit}<Du t={t} x={-20} y={-70} s={0.72} pose="halten" {...du} /></Cabrio></g>
);
/** Strecke bis zur Kirche: links die erste Hälfte, rechts die zweite. `auto` 0..1 = Position. */
const Strecke: React.FC<{ y: number; erste: number; zweite?: React.ReactNode; farbe2?: string; auto?: number }> = ({ y, erste, zweite, farbe2 = "#e9e2d2", auto = 0 }) => (
  <div style={{ position: "absolute", left: 100, top: y, width: 880, height: 130 }}>
    <div style={{ position: "absolute", inset: 0, background: farbe2, border: `7px solid ${C.ink}`, borderRadius: 26, overflow: "hidden", boxShadow: `8px 8px 0 ${C.ink}` }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${50 * erste}%`, background: "#c99a5b", borderRight: `7px solid ${C.ink}` }} />
    </div>
    {[erste > 0.9 ? "Tempo 30" : "", zweite].map((x, i) => <div key={i} style={{ position: "absolute", left: i * 440, width: 440, top: 24, textAlign: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 72, letterSpacing: -2, color: C.ink }}>{x}</div>)}
    <div style={{ position: "absolute", left: 880 * auto - 22, top: -44, width: 0, height: 0, borderLeft: "22px solid transparent", borderRight: "22px solid transparent", borderTop: `40px solid ${C.accent}` }} />
  </div>
);
const Uhr: React.FC<{ x: number; y: number; s: number; anteil: number; text: string; farbe?: string }> = ({ x, y, s, ...p }) => <g transform={`translate(${x} ${y})`}><Stoppuhr s={s} {...p} /></g>;

// ---------------------------------------------------------------------------
// 1 · Hook: im Cabrio zur eigenen Hochzeit, die Braut wartet
// ---------------------------------------------------------------------------
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const aHo = A("Hochzeit"), aKa = A("Kannst"), aRe = A("retten"), a5 = A("5");
  const b = pop(t, aHo - 0.15, 220, 13) * (1 - ease(t, a5 - 0.3, a5 - 0.05));
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: a5, zoom: 1.1, y: -10 }}>
        <Landstrasse weg={t * 900} />
        {[0, 1, 2].map((i) => { const p = (t * 2.4 + i / 3) % 1; return <path key={i} d={`M${60 - p * 200} ${930 + i * 90} l -150 0`} stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.9 - p * 0.6} />; })}
        <Wagen t={t} x={interpolate(t, [0, 0.9], [330, 560], clamp)} s={1.18} weg={t * 900} du={{ vonPose: "halten", pose: t > a5 ? "schock" : t > aKa ? "schulter" : "halten", k: ease(t, t > a5 ? a5 : aKa, (t > a5 ? a5 : aKa) + 0.25), gefuehl: t > aKa && t < a5 ? "zweifel" : "schock", spricht: t > aKa && t < aRe + 0.3 }} />
      </Bild>
      {b > 0.01 ? <div style={{ position: "absolute", left: 540, top: 190, width: 440, height: 440, borderRadius: "50%", overflow: "hidden", border: `10px solid ${C.ink}`, background: "#ffd9e6", transform: `scale(${b})` }}>
        <svg width={440} height={440} viewBox="0 0 440 440"><g transform="translate(330 560)"><Kirche s={0.55} h={330} m={60 + t * 30} /></g><Braut t={t} x={190} y={590} s={0.66} pose="huefte" gefuehl="wuetend" /></svg>
      </div> : null}
      <Knall t={t} a={a5} y={250}><Tafel size={130} style={{ color: C.red }}>5 Sekunden!</Tafel></Knall>
    </>
  );
};

// ---------------------------------------------------------------------------
// 2 · 60 Kilometer bis zur Kirche
// ---------------------------------------------------------------------------
const Weg: React.FC<{ t: number }> = ({ t }) => {
  const aKi = A("Kirche"), a60 = A("60");
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: a60, zoom: 1.05, y: -10 }}>
        <Landstrasse />
        <g transform={`translate(790 1075) scale(${pop(t, aKi - 0.15, 220, 13)})`}><Kirche s={0.72} h={330} m={60 + t * 20} /></g>
        <Wagen t={t} x={270} s={0.78} weg={0} du={{ vonPose: "halten", pose: "zeigen", k: ease(t, aKi, aKi + 0.25), gefuehl: "zweifel" }} />
      </Bild>
      <Knall t={t} a={a60} y={215}><Tafel size={170} style={{ background: C.yellow }}>{Math.round(60 * ease(t, a60 - 0.05, a60 + 0.3))} km</Tafel></Knall>
    </>
  );
};

// ---------------------------------------------------------------------------
// 3 · Erste Hälfte hinter dem Traktor · 4 · freie Bahn
// ---------------------------------------------------------------------------
const Zockeln: React.FC<{ t: number }> = ({ t }) => {
  const aHa = A("Hälfte"), aTr = A("Traktor"), a30 = A("30");
  const weg = (t - S3) * 170;
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: a30, zoom: 1.07, y: -10 }}>
        <Landstrasse weg={weg} />
        <g transform={`translate(${1400 - 625 * ease(t, aHa, aTr + 0.1)} ${BODEN})`}><Traktor s={0.98} t={t} weg={weg}><Figur t={t} x={-100} y={-210} s={0.56} look="oma" pose="halten" gefuehl="froh" /></Traktor></g>
        <Wagen t={t} x={225} s={0.8} weg={weg} du={{ vonPose: "halten", pose: "schock", k: ease(t, aTr, aTr + 0.25), gefuehl: t > aTr ? "wuetend" : "zweifel" }} />
      </Bild>
      <Rein t={t} a={aHa} b={a30 - 0.25} y={215}><Tafel size={104}>1. Hälfte: 30 km</Tafel></Rein>
      <Sprechblase t={t} a={aTr + 0.3} b={a30 - 0.15} x={150} y={720} text="Fahr doch!" breite={430} art="rufen" />
      {t > a30 - 0.05 ? <div style={{ position: "absolute", left: 90, top: 200, width: 360, height: 360, borderRadius: "50%", background: "#fff", border: `44px solid ${C.red}`, outline: `7px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 190, letterSpacing: -6, color: C.ink, transform: `scale(${knall(t, a30 - 0.05)})`, boxSizing: "border-box" }}>30</div> : null}
    </>
  );
};
const Frei: React.FC<{ t: number }> = ({ t }) => {
  const aSt = A("Straße"), aFr = A("frei");
  const ab = ease(t, S4, aSt + 0.3), weg = 170 * Math.min(t - S4, 1) + 1500 * Math.max(0, t - aSt);
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aFr, zoom: 1.08, y: -10 }}>
        <Landstrasse weg={Math.max(0, weg)} />
        <g transform={`translate(${775 + 300 * ab} ${BODEN - 250 * ab}) scale(${1 - 0.55 * ab})`} opacity={1 - ease(t, aSt + 0.2, aSt + 0.5)}><Traktor t={t} weg={weg}><Figur t={t} x={-100} y={-210} s={0.56} look="oma" pose="winken" gefuehl="lachen" /></Traktor></g>
        <Wagen t={t} x={225 + 320 * ease(t, aSt - 0.1, aFr + 0.1)} s={0.8 + 0.32 * ease(t, aSt - 0.1, aFr + 0.1)} weg={weg} du={{ vonPose: "halten", pose: "jubeln", k: ease(t, aFr, aFr + 0.25), gefuehl: t > aSt ? "lachen" : "zweifel" }} />
      </Bild>
      <Knall t={t} a={aFr} y={215}><Tafel size={140} style={{ background: C.green, color: "#fff" }}>Freie Bahn!</Tafel></Knall>
    </>
  );
};

// ---------------------------------------------------------------------------
// 5 · Die Frage auf der Showbühne · Countdown 5–1 (Sprecher schweigt)
// ---------------------------------------------------------------------------
const Frage: React.FC<{ t: number }> = ({ t }) => {
  const aJe = A("jetzt"), aSc = A("Schnitt"), a60 = A("60", { ab: S5 });
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: a60, zoom: 1.06, y: -10 }}>
        <Du t={t} x={250} vonPose="huefte" pose="denken" k={ease(t, aJe, aJe + 0.3)} gefuehl={t > aJe ? "zweifel" : "froh"} blick={0.7} />
        <FigHost x={800} y={BODEN} s={1.1} blick={-0.6} greif={ease(t, S5, S5 + 0.3)} atem={Math.sin(t * 3)} />
      </Bild>
      <Strecke y={480} erste={ease(t, S5, S5 + 0.3)} zweite={t > aJe - 0.05 ? <span style={{ display: "inline-block", transform: `scale(${knall(t, aJe - 0.05)})`, color: C.red }}>Tempo ?</span> : ""} farbe2={t > aJe ? "#fff" : undefined} auto={0.5} />
      <Rein t={t} a={aSc} y={235}><Tafel size={100}>Im Schnitt: {t > a60 - 0.05 ? <span style={{ color: C.accent }}>60</span> : "…"}</Tafel></Rein>
    </>
  );
};
const Countdown: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.max(0, Math.min(4, Math.floor(t - CD)));
  const z = 5 - k;
  const f = t - CD - k;
  const s = interpolate(f, [0, 0.12, 0.3, 1], [1.6, 0.95, 1, 0.92], clamp);
  const ring = Math.max(0, 1 - Math.max(0, t - CD) / 5);
  const farbe = z <= 2 ? C.red : C.accent;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, background: rgba(farbe, 0.18 * Math.max(0, 1 - f * 3)) }} />
      <Mitte y={190}><Tafel size={80}>Ziel: im Schnitt <span style={{ color: C.accent }}>60</span></Tafel></Mitte>
      <Strecke y={370} erste={1} zweite={<span style={{ color: C.red }}>Tempo ?</span>} farbe2="#fff" auto={0.5} />
      <Mitte y={530}>
        <svg width={480} height={480} viewBox="-380 -380 760 760">
          <circle r={300} fill={C.paper2} stroke={C.line} strokeWidth={30} />
          <circle r={300} fill="none" stroke={farbe} strokeWidth={30} strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 300 * ring} ${2 * Math.PI * 300}`} transform="rotate(-90)" />
        </svg>
      </Mitte>
      <Mitte y={530} style={{ height: 480 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 290, lineHeight: 1, color: z <= 2 ? C.red : C.ink, transform: `scale(${s})` }}>{z}</div>
      </Mitte>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <Wagen t={t} x={540} y={1480} s={0.86} weg={t * 300} du={{ pose: "denken", gefuehl: z <= 2 ? "schock" : "zweifel" }} />
      </svg>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 6 · Bauchantwort 90 → Falsch · 7 · Es geht gar nicht, auch nicht mit Rakete
// ---------------------------------------------------------------------------
const Falsch: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Bild t={t} kulisse="leer" kamera={{ a: FA, zoom: 1.12, y: -30 }}>
      <Landstrasse weg={(t - S6) * 1100} />
      <Wagen t={t} x={540} s={1.15} weg={(t - S6) * 1100} du={{ vonPose: "halten", pose: t > FA ? "schock" : "zeigen", k: ease(t, t > FA ? FA : S6, (t > FA ? FA : S6) + 0.25), gefuehl: t > FA ? "schock" : "stolz", spricht: t < FA - 0.5 }} />
    </Bild>
    <Sprechblase t={t} a={A("90") - 0.1} b={FA - 0.1} x={290} y={560} text="Tempo 90!" breite={500} art="rufen" />
    {t > FA - 0.05 ? <Stamp t={t} a={FA} text="FALSCH" x={540} y={420} size={190} rot={-8} /> : null}
  </>
);
const Gehtnicht: React.FC<{ t: number }> = ({ t }) => {
  const aNi = A("nicht", { ab: S7 }), aMal = A("Nicht", { ab: aNi + 0.5 }), aRa = A("Rakete");
  const los = ease(t, aRa + 0.25, aRa + 0.95), weg = (t - S7) * 300 + 2600 * Math.max(0, t - aRa);
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aMal, zoom: 1.07, y: -10 }}>
        <Landstrasse weg={weg} />
        <g transform={`translate(${900 * los} ${-260 * los}) rotate(${-10 * los} 540 1200)`}>
          <Wagen t={t} x={560} s={0.98} weg={weg} du={{ vonPose: "schulter", pose: t > aRa ? "schock" : "schulter", k: ease(t, aRa, aRa + 0.2), gefuehl: t > aRa ? "schock" : "traurig" }} />
          <g transform={`translate(${-500 + 850 * ease(t, aMal - 0.1, aMal + 0.35)} 1150)`}><Rakete s={0.92} t={t} feuer={ease(t, aRa - 0.1, aRa + 0.15)} /></g>
        </g>
        {t > aRa ? Array.from({ length: 7 }, (_, i) => { const p = Math.min(1, Math.max(0, (t - aRa - i * 0.07) * 1.3)); return p > 0 && p < 1 ? <circle key={i} cx={260 - i * 40} cy={1190 - (i % 3) * 60} r={50 + 120 * p} fill="#fff" stroke={C.ink} strokeWidth={5} opacity={1 - p} /> : null; }) : null}
      </Bild>
      {t > aNi - 0.4 && t < aRa - 0.1 ? <Stamp t={t} a={aNi - 0.25} text="UNMÖGLICH" x={540} y={400} size={140} rot={-6} /> : null}
      <Knall t={t} a={aRa} y={250}><Tafel size={116} style={{ color: C.red }}>Auch so nicht!</Tafel></Knall>
    </>
  );
};

// ---------------------------------------------------------------------------
// 8 · „Glaubst du nicht?“ · 9 · Rechnung mit zwei Uhren
// ---------------------------------------------------------------------------
const Zweifel: React.FC<{ t: number }> = ({ t }) => {
  const aRe = A("Rechnen");
  return (
    <>
      <Bild t={t} kulisse="strasse" kamera={{ a: aRe, zoom: 1.08, y: -10 }}>
        <Du t={t} x={280} s={0.95} vonPose="schulter" pose="zeigen" k={ease(t, aRe, aRe + 0.3)} gefuehl={t > aRe ? "stolz" : "zweifel"} />
        <Figur t={t} x={810} y={BODEN} s={0.95} look="kumpel" richtung={-1} vonPose="huefte" pose="schulter" k={ease(t, aRe, aRe + 0.3)} gefuehl="zweifel" />
      </Bild>
      <Sprechblase t={t} a={S8 + 0.05} b={aRe - 0.1} x={800} y={500} text="Niemals!" breite={430} links art="rufen" />
      <Rein t={t} a={aRe} y={270}><Tafel size={120} style={{ background: C.yellow }}>Nachrechnen!</Tafel></Rein>
    </>
  );
};
const Rechnung: React.FC<{ t: number }> = ({ t }) => {
  const a60 = A("60", { ab: S9 + 0.5 }), aSt = A("Stunde"), aAb = A("Aber"), aHi = A("Traktor", { ab: aAb }), aSt2 = A("Stunde", { ab: aAb });
  const zeile = (y: number, a: number, titel: React.ReactNode, aUhr: number, aFertig: number, farbe: string) => t > a - 0.1 ? (
    <div style={{ position: "absolute", left: 90, top: y, width: 900, height: 330, background: "#fff", border: `8px solid ${C.ink}`, borderRadius: 30, transform: `translateX(${(1 - pop(t, a - 0.1, 200, 16)) * -1000}px)`, boxShadow: `8px 8px 0 ${C.ink}` }}>
      <div style={{ position: "absolute", left: 36, top: 36, fontFamily: HEAD, fontWeight: 900, fontSize: 64, lineHeight: 1.08, letterSpacing: -2, color: C.ink }}>{titel}</div>
      {t > aFertig - 0.05 ? <div style={{ position: "absolute", left: 36, bottom: 28, fontFamily: HEAD, fontWeight: 900, fontSize: 86, letterSpacing: -2, color: farbe, transform: `scale(${knall(t, aFertig - 0.05)})`, transformOrigin: "20% 50%" }}>= 1 Stunde</div> : null}
      <svg width={300} height={310} viewBox="-150 -165 300 310" style={{ position: "absolute", right: 14, top: 4 }}><Stoppuhr s={0.98} anteil={ease(t, aUhr, aFertig)} text={t > aFertig ? "1 h" : ""} farbe={farbe} /></svg>
    </div>) : null;
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aAb, zoom: 1.04, y: -10 }}>
        <Du t={t} x={230} s={0.5} vonPose="zeigen" pose={t > aSt2 ? "schock" : "zeigen"} k={ease(t, aSt2, aSt2 + 0.25)} gefuehl={t > aSt2 ? "schock" : "froh"} />
        <Figur t={t} x={540} y={BODEN} s={0.5} look="kumpel" vonPose="denken" pose="schulter" k={ease(t, aHi, aHi + 0.3)} gefuehl="zweifel" />
        {t > aHi - 0.2 ? <g transform={`translate(${1400 - 560 * ease(t, aHi - 0.2, aHi + 0.25)} ${BODEN})`}><Traktor s={0.5} t={t} weg={t * 100}><Figur t={t} x={-100} y={-210} s={0.56} look="oma" pose="halten" gefuehl="lachen" /></Traktor></g> : null}
      </Bild>
      {zeile(190, S9, <>60 km{t > a60 - 0.3 ? <>, Tempo 60</> : null}</>, a60, aSt, C.green)}
      {zeile(560, aAb, <>30 km{t > aHi - 0.1 ? <>, Tempo 30</> : null}</>, aHi, aSt2, C.red)}
    </>
  );
};

// ---------------------------------------------------------------------------
// 10 · Zeit weg auf halber Strecke · 11 · null Sekunden · 12 · Tempo 90 ergibt Schnitt 45
// ---------------------------------------------------------------------------
const Halb: React.FC<{ t: number }> = ({ t }) => {
  const aWe = A("weg"), aHa = A("Hälfte", { ab: S10 });
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aHa, zoom: 1.07, y: -10 }}>
        <Landstrasse weg={(t - S10) * 120} />
        <Uhr x={790} y={800} s={1.3} anteil={1 - ease(t, S10, aWe)} text={t > aWe ? "0" : ""} farbe={C.red} />
        <Wagen t={t} x={360} s={0.95} weg={(t - S10) * 120} du={{ vonPose: "halten", pose: "schock", k: ease(t, aWe, aWe + 0.25), gefuehl: t > aWe ? "schock" : "zweifel" }} />
      </Bild>
      <Strecke y={290} erste={1} zweite={t > aHa - 0.05 ? "noch 30 km" : ""} auto={0.5 * ease(t, S10, aHa)} />
      <Rein t={t} a={aWe} b={aHa - 0.2} y={450}><Tafel size={100} style={{ color: C.red }}>Zeit weg!</Tafel></Rein>
    </>
  );
};
const Null: React.FC<{ t: number }> = ({ t }) => {
  const aNu = A("null");
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aNu, zoom: 1.08, y: -10 }}>
        <Landstrasse />
        <g transform="translate(640 1075)"><Kirche s={0.95} h={0} m={0} /></g>
        <Braut t={t} x={300} s={0.98} vonPose="huefte" pose="schulter" k={ease(t, aNu, aNu + 0.25)} gefuehl={t > aNu ? "traurig" : "wuetend"} />
        <Figur t={t} x={820} y={BODEN} s={0.9} look="oma" richtung={-1} vonPose="stehen" pose="denken" k={ease(t, S11, S11 + 0.3)} gefuehl="zweifel" />
      </Bild>
      <Rein t={t} a={S11 + 0.1} b={aNu - 0.1} y={215}><Tafel size={100}>Noch 30 km …</Tafel></Rein>
      <Knall t={t} a={aNu} y={205}><Tafel size={144} style={{ color: C.red }}>0 Sekunden</Tafel></Knall>
    </>
  );
};
const Neunzig: React.FC<{ t: number }> = ({ t }) => {
  const a90 = A("90", { ab: S12 }), aSc = A("Schnitt", { ab: S12 }), a45 = A("45");
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: a45, zoom: 1.07, y: -10 }}>
        <g transform={`translate(540 590) scale(${pop(t, S12 - 0.15, 220, 14)})`}><Tacho s={1.05} wert={30 + 60 * ease(t, a90 - 0.3, a90 + 0.15) - 45 * ease(t, a45 - 0.25, a45 + 0.15)} /></g>
        <Du t={t} x={220} s={0.68} vonPose="jubeln" pose="schock" k={ease(t, a45 - 0.1, a45 + 0.2)} gefuehl={t > a45 ? "schock" : "lachen"} />
        <FigHost x={870} y={BODEN} s={0.95} blick={-0.6} greif={ease(t, aSc, aSc + 0.3)} atem={Math.sin(t * 3)} />
      </Bild>
      <Rein t={t} a={a90} b={aSc - 0.2} y={1120}><Tafel size={100}>Tempo 90</Tafel></Rein>
      <Knall t={t} a={a45} y={1120}><Tafel size={104} style={{ background: C.yellow }}>Schnitt: nur 45</Tafel></Knall>
    </>
  );
};

// ---------------------------------------------------------------------------
// 13 · Einstein bekommt den Brief · 14 · Kommentarfrage · 15 · Schlussbild = Hook-Bild
// ---------------------------------------------------------------------------
const Einstein: React.FC<{ t: number }> = ({ t }) => {
  const a19 = A("1934"), aEi = A("Einstein"), aBr = A("Brief"), aUn = A("Und", { ab: aBr }), aRe = A("rein");
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aUn, zoom: 1.1, y: -20 }}>
        <Klassenzimmer><text x={790} y={580} textAnchor="middle" fontSize={86} fontWeight={800} fill="#fff" fontFamily={HEAD}>E = mc²</text></Klassenzimmer>
        <Figur t={t} x={400} y={BODEN} s={1.15} look="einstein" vonPose={t > aUn ? "denken" : "stehen"} pose={t > aRe ? "schock" : "denken"} k={ease(t, t > aRe ? aRe : a19, (t > aRe ? aRe : a19) + 0.3)} gefuehl={t > aRe - 0.1 ? "schock" : t > aUn ? "stolz" : t > aEi ? "froh" : "neutral"} blick={0.6} />
        <g transform={`translate(${1400 - 610 * ease(t, S13 - 0.1, S13 + 0.5)} ${920 - 40 * Math.sin(Math.PI * ease(t, aBr - 0.1, aBr + 0.4))}) rotate(${8 - 14 * ease(t, S13, S13 + 0.5)})`}><Brief s={0.95} text={t > a19 - 0.05 ? "1934" : ""} /></g>
      </Bild>
      <SourceCard t={t} a={a19 + 0.2} b={aUn} meta="Wertheimer an Einstein · 1934" text="Nach Gigerenzer, Risk Savvy" top={215} />
      <Sprechblase t={t} a={aUn + 0.1} b={aRe - 0.1} x={560} y={430} text="Ist doch leicht!" breite={450} denken />
      {t > aRe - 0.05 ? <Stamp t={t} a={aRe} text="REINGEFALLEN" x={540} y={330} size={108} rot={-5} /> : null}
    </>
  );
};
const Ehrlich: React.FC<{ t: number }> = ({ t }) => {
  const aWa = A("Was", { ab: S14 }), aGe = A("getippt");
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aGe, zoom: 1.06, y: -20 }}>
        <Landstrasse />
        <g transform="translate(560 1075)"><Kirche s={0.9} h={60} m={0} /></g>
        <Du t={t} x={290} s={0.92} vonPose="schulter" pose="zeigen" k={ease(t, aWa, aWa + 0.3)} gefuehl="lachen" />
        <Braut t={t} x={790} s={0.92} richtung={-1} vonPose="huefte" pose="schulter" k={ease(t, aWa, aWa + 0.3)} gefuehl={t > aWa ? "zweifel" : "froh"} />
      </Bild>
      <Sprechblase t={t} a={S14} b={aWa - 0.1} x={330} y={580} text="Sei ehrlich!" breite={430} />
      {["60?", "90?", "120?"].map((z, i) => t > aWa - 0.05 + i * 0.2 ? <div key={z} style={{ position: "absolute", left: 130 + i * 270, top: 260 + (i % 2) * 90, transform: `scale(${pop(t, aWa - 0.05 + i * 0.2, 240, 12)}) rotate(${[-5, 3, -3][i]}deg)` }}><Tafel size={110}>{z}</Tafel></div> : null)}
      <Rein t={t} a={aGe} y={1150}><Tafel size={70} style={{ background: C.accent, color: "#fff" }}>Ab in die Kommentare</Tafel></Rein>
    </>
  );
};
const Schluss: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Bild t={t} kulisse="leer">
      <Landstrasse weg={(t - FOLG) * 500} />
      <Wagen t={t} x={560} s={1.18} weg={(t - FOLG) * 500} du={{ x: 50, s: 0.66, pose: "winken", gefuehl: "lachen" }} mit={<Braut t={t} x={-130} y={-70} s={0.66} pose="jubeln" gefuehl="lachen" />} />
    </Bild>
    <Mitte y={215}><Tafel size={76}>Schnitt 60? <span style={{ color: C.red }}>Unmöglich!</span></Tafel></Mitte>
  </>
);

// ---------------------------------------------------------------------------
const STOSS = [A("Hochzeit"), A("5"), A("60"), A("30"), A("frei"), FA, A("gar"), A("Rakete"), A("Rechnen"), A("Stunde"), A("Stunde", 2), A("weg"), A("null"), A("45"), A("1934"), A("rein")];
const stoss = (t: number) => STOSS.reduce((m, a) => Math.max(m, t < a ? 0 : t < a + 0.12 ? (t - a) / 0.12 : Math.max(0, 1 - (t - a - 0.12) / 0.5)), 0);

const TEILE: [number, React.FC<{ t: number }>][] = [
  [0, Hook], [S2, Weg], [S3, Zockeln], [S4, Frei], [S5, Frage], [CD, Countdown], [S6, Falsch], [S7, Gehtnicht], [S8, Zweifel], [S9, Rechnung],
  [S10, Halb], [S11, Null], [S12, Neunzig], [S13, Einstein], [S14, Ehrlich], [FOLG, Schluss], [9999, () => null],
];

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = stoss(t);
  const cdEnde = Math.min(CD + 5, S6);
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.04 * k}) translateY(${-10 * k}px)`, transformOrigin: "50% 40%" }}>
        {TEILE.slice(0, -1).map(([a, Inhalt], i) => <Teil key={i} t={t} a={a} b={TEILE[i + 1][0]}><Inhalt t={t} /></Teil>)}
      </div>
      <EndCard t={t} a={FOLG + 0.2} top={370} />
      {t < CD || t > cdEnde ? <Captions t={t} chunks={CHUNKS} /> : null}
    </Stage>
  );
};
