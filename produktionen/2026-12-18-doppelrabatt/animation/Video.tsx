// Video „Doppelrabatt-Rätsel“ – 50 % und dann nochmal 20 %: Wie viel sparst du? (Chen & Rao 2007). Aufbau wie Gewinner Schläger-Ball + Figuren-Rhythmus Maschinen-Rätsel.
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  C, Captions, Chip, EndCard, FPS, HEAD, MONO, SourceCard, Stage, Stamp,
  at, clamp, countUp, ease, endOf, makeChunks, pop, rgba, type Voice,
} from "../../basis/lib";
import { Figur, Sprechblase } from "../../basis/figuren";
import { BODEN, Szene as Bild, Tuete } from "../../basis/kulissen";
import { FigHost } from "../../basis/personen";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
const E = (w: string, n: number | { ab: number } = 1) => endOf(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 2.0) * FPS);

// Szenengrenzen (Satzanfänge)
const S2 = A("Klingt");
const S3 = A("Eine");
const CD = E("insgesamt") + 0.25; // Countdown nach „Wie viel Prozent sparst du insgesamt?“
const S5 = A("70");
const S6 = A("Nach");
const S7 = A("richtige") - 0.16; // „Die richtige Antwort lautet:“
const S8 = A("Zwei");
const S8b = A("Und", { ab: S8 });
const S9 = A("Merk");
const S10 = A("Bonusfrage");
const FOLG = A("Folg");

// Mathe-Prüfblock: 100 € − 50 % = 50 €; 50 € − 20 % = 40 € → 60 % gespart (nicht 70 %). Bonus 30 % + 30 % → 51 %.
const nach = (preis: number, ...rabatte: number[]) => rabatte.reduce((p, r) => (p * (100 - r)) / 100, preis);
if (nach(100, 50) !== 50 || nach(100, 50, 20) !== 40 || 100 - nach(100, 50, 20) !== 60 || 50 + 20 !== 70 || Math.round(100 - nach(100, 30, 30)) !== 51)
  throw new Error("Rabatt-Rechnung stimmt nicht");

const Teil: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) => {
  if (t < a - 0.25 || t > b + 0.4) return null;
  const rein = a <= 0 ? pop(t, a, 170, 15) : pop(t, a - 0.25, 200, 15);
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
const Fragezeichen: React.FC<{ t: number; a: number; y?: number }> = ({ t, a, y = 560 }) =>
  t > a - 0.05 ? (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}>
      <Gross size={300} farbe={C.ink} style={{ transform: `scale(${knall(t, a)})`, WebkitTextStroke: `10px #fff` }}>?</Gross>
    </div>
  ) : null;

// ---------------------------------------------------------------------------
// Requisiten (SVG): Kleiderständer mit Jacke, Preisschild, Rabatt-Aufkleber
// ---------------------------------------------------------------------------
const JX = 610, JY = 480; // Aufhängepunkt der Jacke
const Staender: React.FC = () => (
  <g stroke={C.ink} strokeWidth={10} strokeLinecap="round">
    <line x1={380} y1={JY} x2={850} y2={JY} />
    <line x1={400} y1={JY} x2={400} y2={BODEN - 10} />
    <line x1={830} y1={JY} x2={830} y2={BODEN - 10} />
    <line x1={360} y1={BODEN - 10} x2={440} y2={BODEN - 10} />
    <line x1={790} y1={BODEN - 10} x2={870} y2={BODEN - 10} />
  </g>
);
export const Jacke: React.FC<{ s?: number; farbe?: string }> = ({ s = 1, farbe = "#3a6ea5" }) => (
  <g transform={`scale(${s})`} stroke={C.ink} strokeWidth={8} strokeLinejoin="round">
    <path d="M0 0 q 0 -26 18 -26 q 18 0 18 18" fill="none" />
    <path d="M-150 70 L 0 22 L 150 70" fill="none" strokeWidth={9} />
    <path d="M-62 46 L -172 86 L -236 400 L -176 418 L -150 240 L -150 520 L 150 520 L 150 240 L 176 418 L 236 400 L 172 86 L 62 46 Q 0 100 -62 46 Z" fill={farbe} />
    <path d="M-62 46 L -30 150 L 0 90 L 30 150 L 62 46" fill="#2c5683" />
    <line x1={0} y1={95} x2={0} y2={520} strokeWidth={6} />
    <rect x={-120} y={360} width={80} height={60} rx={10} fill="#2c5683" strokeWidth={6} />
    <rect x={40} y={360} width={80} height={60} rx={10} fill="#2c5683" strokeWidth={6} />
  </g>
);
/** Preisschild um (x,y) = Aufhängung. `alt` = durchgestrichener Preis oben, `neu` = großer Preis. */
export const Schild: React.FC<{ x: number; y: number; alt?: string; strich?: number; neu: string; neuSc?: number; neuFarbe?: string; schwing?: number; s?: number }> = ({
  x, y, alt, strich = 0, neu, neuSc = 1, neuFarbe = C.red, schwing = 0, s = 1,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${schwing}) scale(${s})`}>
    <line x1={0} y1={-70} x2={0} y2={0} stroke={C.ink} strokeWidth={6} />
    <rect x={-160} y={0} width={320} height={250} rx={30} fill={C.yellow} stroke={C.ink} strokeWidth={8} />
    <circle cx={0} cy={30} r={14} fill={C.paper} stroke={C.ink} strokeWidth={6} />
    {alt ? (
      <>
        <text x={0} y={120} textAnchor="middle" fontFamily={HEAD} fontWeight={900} fontSize={76} fill={C.ink}>{alt}</text>
        <line x1={-95} y1={108} x2={-95 + 190 * strich} y2={92 - 10 * strich} stroke={C.red} strokeWidth={13} strokeLinecap="round" />
        <text x={0} y={222} textAnchor="middle" fontFamily={HEAD} fontWeight={900} fontSize={110} fill={neuFarbe} transform={`translate(0 190) scale(${neuSc}) translate(0 -190)`}>{neu}</text>
      </>
    ) : (
      <text x={0} y={180} textAnchor="middle" fontFamily={HEAD} fontWeight={900} fontSize={104} fill={C.ink} transform={`translate(0 140) scale(${neuSc}) translate(0 -140)`}>{neu}</text>
    )}
  </g>
);
export const Aufkleber: React.FC<{ x: number; y: number; text: string; sc: number; rot?: number; farbe?: string; r?: number }> = ({ x, y, text, sc, rot = -12, farbe = C.red, r = 100 }) =>
  sc <= 0.01 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
      <path d={Array.from({ length: 24 }, (_, i) => { const w = (i * Math.PI) / 12, rr = i % 2 ? r : r * 1.12; return `${i ? "L" : "M"}${(Math.cos(w) * rr).toFixed(1)} ${(Math.sin(w) * rr).toFixed(1)}`; }).join(" ") + " Z"}
        fill={farbe} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      <text x={0} y={r * 0.2} textAnchor="middle" fontFamily={HEAD} fontWeight={900} fontSize={r * 0.6} fill="#fff">{text}</text>
    </g>
  );
const schwing = (t: number, a: number) => (t < a ? 0 : 7 * Math.exp(-(t - a) * 2.2) * Math.sin((t - a) * 9));

// ---------------------------------------------------------------------------
// 1 · Hook: Jacke schwingt am Ständer, Schild 100 €, zwei Aufkleber knallen drauf
// ---------------------------------------------------------------------------
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const a5 = A("5"), aR = A("Rätsel");
  return (
    <>
      <Bild t={t} kulisse="laden" kamera={{ a: a5, zoom: 1.06, y: -30 }}>
        <Staender />
        <g transform={`translate(${JX} ${JY}) rotate(${schwing(t, 0) * 0.6})`}><Jacke /></g>
        <Schild x={JX} y={JY + 250} neu="100 €" schwing={schwing(t, 0.1)} />
        <Aufkleber x={JX + 190} y={JY + 170} text="−50 %" sc={pop(t, aR, 240, 12)} />
        <Aufkleber x={JX - 200} y={JY + 170} text="−20 %" sc={pop(t, aR + 0.35, 240, 12)} rot={10} farbe={C.accent} />
        <Figur t={t} x={170} y={BODEN} s={0.85} look="du" vonPose="stehen" pose="schock" k={ease(t, a5, a5 + 0.3)} gefuehl={t > a5 ? "schock" : "zweifel"} />
      </Bild>
      {t > a5 - 0.05 ? (
        <Mitte y={270} style={{ transform: `scale(${knall(t, a5 - 0.05)})` }}>
          <Tafel size={110}><span style={{ color: C.red }}>5</span> Sekunden?</Tafel>
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 2 · „Klingt einfach. Ist es aber nicht!“ – Spielleiter
// ---------------------------------------------------------------------------
const Leicht: React.FC<{ t: number }> = ({ t }) => {
  const aI = A("Ist");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aI, zoom: 1.1, x: 60, y: -40 }}>
        <Figur t={t} x={320} y={BODEN} s={1.05} look="du" vonPose="huefte" pose="schock" k={ease(t, aI, aI + 0.3)} gefuehl={t > aI ? "schock" : "stolz"} />
        <FigHost x={760} y={BODEN} s={1.5} blick={-0.5} greif={ease(t, aI - 0.2, aI + 0.2)} atem={Math.sin(t * 3)} />
      </Bild>
      <Sprechblase t={t} a={S2 + 0.1} b={aI - 0.05} x={340} y={560} text="Easy!" breite={300} />
      <Mitte y={270}><Tafel size={92}>Klingt einfach.</Tafel></Mitte>
      {t > aI - 0.05 ? <Mitte y={420} style={{ transform: `scale(${knall(t, aI)})` }}><Gross size={100} farbe={C.red} style={{ WebkitTextStroke: `4px #fff` }}>Ist es nicht!</Gross></Mitte> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 3 · Das Rätsel: Jacke 100 € → −50 % im Laden → an der Kasse −20 % extra → ? %
// ---------------------------------------------------------------------------
const Raetsel: React.FC<{ t: number }> = ({ t }) => {
  const aJ = A("Jacke"), a100 = A("100"), a50 = A("50"), aK = A("Kasse"), a20 = A("20"), aW = A("Wie"), aIns = A("insgesamt");
  const kasse = t > aK - 0.1;
  return (
    <>
      {!kasse ? (
        <Bild t={t} kulisse="laden" kamera={{ a: a50, zoom: 1.05, y: -20 }}>
          <Staender />
          <g transform={`translate(${JX} ${JY}) scale(${pop(t, aJ - 0.1, 240, 12)}) rotate(${schwing(t, aJ) * 0.6})`}><Jacke /></g>
          {t > a100 - 0.05 ? <Schild x={JX} y={JY + 250} neu="100 €" neuSc={knall(t, a100 - 0.05)} schwing={schwing(t, a100)} /> : null}
          <Aufkleber x={JX + 190} y={JY + 170} text="−50 %" sc={pop(t, a50 - 0.05, 240, 12)} />
          <Figur t={t} x={170} y={BODEN} s={0.85} look="du" vonPose="stehen" pose="zeigen" k={ease(t, a100, a100 + 0.3)} gefuehl={t > a50 ? "lachen" : "froh"} />
        </Bild>
      ) : (
        <Bild t={t} kulisse="supermarkt" kamera={{ a: aW, zoom: 1.06, y: -30 }}>
          <g transform={`translate(0 ${(1 - pop(t, aK - 0.1, 220, 13)) * 300})`}>
            <rect x={560} y={940} width={460} height={340} rx={14} fill="#dfe6ee" stroke={C.ink} strokeWidth={8} />
            <rect x={540} y={900} width={500} height={50} rx={12} fill="#9aa7b8" stroke={C.ink} strokeWidth={8} />
            <rect x={840} y={740} width={150} height={160} rx={12} fill="#2b2f3a" stroke={C.ink} strokeWidth={8} />
            <rect x={858} y={758} width={114} height={60} rx={6} fill="#7fd3ff" />
          </g>
          <g transform={`translate(700 690) scale(0.55)`}><Jacke /></g>
          <Aufkleber x={600} y={720} text="−50 %" sc={0.7} />
          <Aufkleber x={810} y={640} text="−20 %" sc={pop(t, a20 - 0.05, 240, 12) * 1.05} rot={10} farbe={C.accent} />
          <Figur t={t} x={280} y={BODEN} s={1.0} look="du" vonPose="stehen" pose={t > aW ? "denken" : "jubeln"} k={ease(t, t > aW ? aW : a20, (t > aW ? aW : a20) + 0.3)} gefuehl={t > aW ? "zweifel" : t > a20 ? "lachen" : "froh"} />
          <Figur t={t} x={900} y={BODEN} s={0.9} look="verkaeuferin" richtung={-1} pose="zeigen" gefuehl="lachen" spricht={t > aK && t < E("extra")} />
        </Bild>
      )}
      <Rein t={t} a={a50} b={aK - 0.15} y={260}><Tafel size={84}>Im Laden: <span style={{ color: C.red }}>−50 %</span></Tafel></Rein>
      <Rein t={t} a={aK} b={aW - 0.1} y={260}><Tafel size={84}>Kasse: <span style={{ color: C.accent }}>−20 %</span> extra</Tafel></Rein>
      <Rein t={t} a={aW} y={260}><Tafel size={84}>Gespart: <span style={{ color: C.accent }}>? %</span></Tafel></Rein>
      <Fragezeichen t={t} a={aIns} y={420} />
    </>
  );
};

// ---------------------------------------------------------------------------
// 4 · Countdown 5–1 (Sprecher schweigt)
// ---------------------------------------------------------------------------
const Countdown: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.floor(t - CD);
  if (k < 0 || k > 4) return null;
  const z = 5 - k;
  const f = t - CD - k;
  const s = interpolate(f, [0, 0.12, 0.3, 1], [1.6, 0.95, 1, 0.92], clamp);
  const puls = Math.max(0, 1 - f * 3);
  const ring = 1 - (t - CD) / 5;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, background: rgba(z <= 2 ? C.red : C.accent, 0.18 * puls) }} />
      <Mitte y={300}>
        <svg width={760} height={760} viewBox="-380 -380 760 760">
          <circle r={330} fill={C.paper2} stroke={C.line} strokeWidth={26} />
          <circle r={330} fill="none" stroke={z <= 2 ? C.red : C.accent} strokeWidth={26} strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 330 * ring} ${2 * Math.PI * 330}`} transform="rotate(-90)" />
        </svg>
      </Mitte>
      <Mitte y={300} style={{ height: 760 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 480, lineHeight: 1, color: z <= 2 ? C.red : C.ink, transform: `scale(${s})` }}>{z}</div>
      </Mitte>
      <Mitte y={1110}><Tafel size={68}><span style={{ color: C.red }}>−50 %</span>, dann <span style={{ color: C.accent }}>−20 %</span> = ?</Tafel></Mitte>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 5 · Die Bauch-Antwort: 70 %
// ---------------------------------------------------------------------------
const Falsch: React.FC<{ t: number }> = ({ t }) => {
  const aF = A("Falsch");
  const strich = ease(t, aF + 0.1, aF + 0.35);
  return (
    <>
      <Bild t={t} kulisse="laden" kamera={{ a: aF, zoom: 1.1, y: -60 }}>
        <Staender />
        <g transform={`translate(${JX} ${JY})`}><Jacke /></g>
        <Schild x={JX} y={JY + 250} neu="100 €" />
        <Figur t={t} x={240} y={BODEN} s={1.0} look="du" vonPose="huefte" pose={t > aF ? "schock" : "huefte"} k={ease(t, aF, aF + 0.3)} gefuehl={t > aF ? "schock" : "stolz"} />
      </Bild>
      <Sprechblase t={t} a={S5} b={aF - 0.05} x={420} y={560} text="70 %!" breite={320} />
      <Mitte y={260}>
        <div style={{ position: "relative", transform: `scale(${pop(t, S5 - 0.05, 240, 12)})` }}>
          <Tafel size={92}>50 + 20 = <span style={{ color: C.red }}>70 %</span></Tafel>
          <div style={{ position: "absolute", left: -20, right: -20, top: "44%", height: 24, borderRadius: 12, background: C.red, transform: `rotate(-5deg) scaleX(${strich})`, transformOrigin: "left" }} />
        </div>
      </Mitte>
      {t > aF - 0.05 ? <Stamp t={t} a={aF} text="FALSCH" x={540} y={470} size={130} rot={-8} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 6 · Schritt für Schritt: 100 € → 50 € → −10 € → 40 €
// ---------------------------------------------------------------------------
const Schritt: React.FC<{ t: number }> = ({ t }) => {
  const a50a = A("50", { ab: S6 }), a50b = A("50", { ab: a50a + 0.1 }), a20 = A("20", { ab: S6 }), aDiese = A("diese"), a10 = A("10"), aZahl = A("zahlst"), a40 = A("40");
  const zweite = t > a20 - 0.1;
  const schild = !zweite
    ? <Schild x={JX} y={JY + 250} alt="100 €" strich={ease(t, a50a, a50a + 0.3)} neu={t > a50b - 0.05 ? "50 €" : ""} neuSc={t > a50b - 0.05 ? knall(t, a50b - 0.05) : 0} schwing={schwing(t, a50b)} />
    : <Schild x={JX} y={JY + 250} alt="50 €" strich={ease(t, a10, a10 + 0.3)} neu={t > a40 - 0.05 ? "40 €" : ""} neuSc={t > a40 - 0.05 ? knall(t, a40 - 0.05) : 0} neuFarbe={C.green} schwing={schwing(t, a40)} />;
  return (
    <>
      <Bild t={t} kulisse="laden" kamera={{ a: a20, zoom: 1.04, y: -10 }}>
        <Staender />
        <g transform={`translate(${JX} ${JY})`}><Jacke /></g>
        {schild}
        <Aufkleber x={JX + 190} y={JY + 170} text="−50 %" sc={zweite ? 0 : pop(t, a50a - 0.05, 240, 12)} />
        <Aufkleber x={JX - 200} y={JY + 170} text="−20 %" sc={zweite ? pop(t, a20 - 0.05, 240, 12) : 0} rot={10} farbe={C.accent} />
        <Figur t={t} x={170} y={BODEN} s={0.85} look="du" vonPose="denken" pose={t > a40 ? "jubeln" : t > a10 ? "zeigen" : "denken"} k={ease(t, t > a40 ? a40 : a10, (t > a40 ? a40 : a10) + 0.3)} gefuehl={t > a40 ? "lachen" : t > a10 ? "froh" : "zweifel"} />
      </Bild>
      <Rein t={t} a={S6} b={a20 - 0.15} y={260}><Tafel size={78}>100 € <span style={{ color: C.red }}>−50 %</span> = {t > a50b - 0.05 ? "50 €" : "?"}</Tafel></Rein>
      <Rein t={t} a={a20} b={a10 - 0.1} y={260}><Tafel size={78}><span style={{ color: C.accent }}>20 %</span> von {t > aDiese - 0.05 ? <span style={{ color: C.red }}>50 €</span> : "?"}</Tafel></Rein>
      <Rein t={t} a={a10} b={aZahl - 0.1} y={260}><Tafel size={78}>20 % von 50 € = <span style={{ color: C.red }}>10 €</span></Tafel></Rein>
      <Rein t={t} a={aZahl} y={260}><Tafel size={78}>Du zahlst: {t > a40 - 0.05 ? <span style={{ color: C.green }}>40 €</span> : "?"}</Tafel></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 7 · Auflösung: 60 %
// ---------------------------------------------------------------------------
const Aufloesung: React.FC<{ t: number }> = ({ t }) => {
  const a60 = A("60");
  return (
    <>
      <Bild t={t} kulisse="supermarkt" kamera={{ a: a60, zoom: 1.08, y: -40 }}>
        <Figur t={t} x={540} y={BODEN} s={1.0} look="du" vonPose="denken" pose={t > a60 ? "jubeln" : "denken"} k={ease(t, a60, a60 + 0.3)} gefuehl={t > a60 ? "lachen" : "zweifel"}
          haelt={<Tuete />} />
      </Bild>
      <Mitte y={270}><Tafel size={80}>Die richtige Antwort:</Tafel></Mitte>
      {t > a60 - 0.05 ? <Stamp t={t} a={a60} text="60 %!" x={540} y={520} size={190} rot={-6} farbe={C.green} /> : null}
      {t > a60 + 0.5 ? <Mitte y={700} style={{ transform: `scale(${pop(t, a60 + 0.5, 240, 12)})` }}><Chip text="100 € → 40 €" bg={C.ink} size={58} /></Mitte> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 8 · Beleg: Chen & Rao 2007 – 59 % addieren; im Laden mehr Käufer
// ---------------------------------------------------------------------------
const Beleg: React.FC<{ t: number }> = ({ t }) => {
  const a59 = A("59"), aAdd = A("addiert"), aLaden = A("Laden", { ab: S8 }), aK = A("Käufer");
  const laden = t > S8b - 0.1;
  if (laden) {
    const gaeste: { look: "kumpel" | "freundin" | "oma"; x: number; a: number }[] = [
      { look: "freundin", x: 300, a: S8b + 0.45 }, { look: "kumpel", x: 560, a: aLaden + 0.45 }, { look: "oma", x: 820, a: aK - 0.2 },
    ];
    return (
      <>
        <Bild t={t} kulisse="laden" kamera={{ a: aK, zoom: 1.05, y: -20 }}>
          {gaeste.map((g, i) => {
            const rein = ease(t, g.a - 0.6, g.a);
            return t > g.a - 0.6 ? (
              <Figur key={i} t={t} x={g.x + (1 - rein) * (1200 - g.x)} y={BODEN} s={0.95} look={g.look} richtung={-1}
                vonPose="gehen" pose={rein >= 1 ? "jubeln" : "gehen"} k={ease(t, g.a, g.a + 0.3)} gefuehl="lachen" />
            ) : null;
          })}
        </Bild>
        <Mitte y={260} style={{ transform: `scale(${pop(t, S8b - 0.05, 240, 12)})` }}>
          <Tafel size={80}>Im Laden: <span style={{ color: C.accent }}>Doppelrabatt</span></Tafel>
        </Mitte>
        {t > aK - 0.05 ? <Mitte y={420} style={{ transform: `scale(${knall(t, aK - 0.05)})` }}><Chip text="mehr Käufer als 1 Rabatt" bg={C.green} size={56} /></Mitte> : null}
      </>
    );
  }
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: a59, zoom: 1.06, y: -30 }}>
        <FigHost x={780} y={BODEN} s={1.5} blick={-0.5} greif={ease(t, a59 - 0.2, a59 + 0.2)} atem={Math.sin(t * 3)} />
        <Figur t={t} x={300} y={BODEN} s={1.0} look="du" vonPose="denken" pose={t > aAdd ? "schock" : "denken"} k={ease(t, aAdd, aAdd + 0.3)} gefuehl={t > aAdd ? "schock" : "zweifel"} />
      </Bild>
      <SourceCard t={t} a={S8 + 0.1} b={a59 - 0.1} meta="CHEN & RAO · 2007 · USA" text="Test: zwei Rabatte hintereinander" top={270} />
      {t > a59 - 0.05 ? (
        <Mitte y={270} style={{ transform: `scale(${pop(t, a59 - 0.05, 240, 12)})` }}>
          <div style={{ background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 24, padding: "6px 34px", boxShadow: `8px 8px 0 ${C.ink}`, textAlign: "center" }}>
            <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 150, lineHeight: 1, color: C.red }}>{Math.round(countUp(t, a59 - 0.05, a59 + 0.6, 59))} %</div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: 4, color: C.muted }}>DER STUDIERENDEN</div>
          </div>
        </Mitte>
      ) : null}
      {t > aAdd - 0.05 ? <Mitte y={560} style={{ transform: `scale(${knall(t, aAdd - 0.05)})` }}><Tafel size={76}>50 + 20 = <span style={{ color: C.red }}>70</span>?!</Tafel></Mitte> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 9 · Regel: Der zweite Rabatt gilt nur für den neuen Preis
// ---------------------------------------------------------------------------
const Regel: React.FC<{ t: number }> = ({ t }) => {
  const aZw = A("zweite"), aNeu = A("neuen");
  return (
    <>
      <Bild t={t} kulisse="laden" kamera={{ a: aNeu, zoom: 1.05, y: -20 }}>
        <Staender />
        <g transform={`translate(${JX} ${JY})`}><Jacke /></g>
        <Schild x={JX} y={JY + 250} alt="50 €" strich={1} neu="40 €" neuFarbe={C.green} />
        <Aufkleber x={JX - 200} y={JY + 170} text="−20 %" sc={pop(t, aZw - 0.05, 240, 12)} rot={10} farbe={C.accent} />
        <Figur t={t} x={170} y={BODEN} s={0.85} look="du" vonPose="denken" pose={t > aNeu ? "zeigen" : "denken"} k={ease(t, aNeu, aNeu + 0.3)} gefuehl={t > aNeu ? "lachen" : "zweifel"} />
      </Bild>
      <Mitte y={250} style={{ transform: `scale(${pop(t, S9 - 0.05, 220, 13)})` }}><Tafel size={80}>Merk dir:</Tafel></Mitte>
      {t > aZw - 0.05 ? <Mitte y={400} style={{ transform: `scale(${pop(t, aZw - 0.05, 240, 12)})` }}><Tafel size={70}>2. Rabatt → vom <span style={{ color: C.green }}>neuen</span> Preis</Tafel></Mitte> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 10 · Bonusfrage: 30 % und nochmal 30 %
// ---------------------------------------------------------------------------
const Bonus: React.FC<{ t: number }> = ({ t }) => {
  const a30a = A("30"), a30b = A("30", 2), aW = A("Wie", { ab: S10 }), aK = A("Kommentare");
  return (
    <>
      <Bild t={t} kulisse="supermarkt" kamera={{ a: a30b, zoom: 1.05, y: -20 }}>
        <g transform={`translate(${JX} ${JY + 40}) scale(${pop(t, S10 - 0.1, 240, 12) * 0.9})`}><Jacke farbe="#c0392b" /></g>
        <Aufkleber x={JX + 180} y={JY + 180} text="−30 %" sc={pop(t, a30a - 0.05, 240, 12)} />
        <Aufkleber x={JX - 180} y={JY + 180} text="−30 %" sc={pop(t, a30b - 0.05, 240, 12)} rot={10} farbe={C.accent} />
        <Figur t={t} x={170} y={BODEN} s={0.85} look="du" vonPose="stehen" pose="denken" k={ease(t, S10, S10 + 0.3)} gefuehl={t > a30b ? "zweifel" : "neutral"} />
      </Bild>
      <Mitte y={250} style={{ transform: `scale(${pop(t, S10 - 0.05, 220, 13)})` }}><Chip text="Bonusfrage" bg={C.accent} size={60} /></Mitte>
      {t > aW - 0.05 ? <Mitte y={380} style={{ transform: `scale(${knall(t, aW - 0.05)})` }}><Tafel size={84}>Gespart: ? %</Tafel></Mitte> : null}
      {t > aK - 0.3 ? (
        <Mitte y={1170} style={{ transform: `scale(${pop(t, aK - 0.3, 260, 10)})` }}>
          <div style={{ background: C.accent, border: `6px solid ${C.ink}`, borderRadius: 26, padding: "12px 32px", boxShadow: `8px 8px 0 ${C.ink}` }}>
            <span style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 56, color: "#fff" }}>Ab in die Kommentare</span>
          </div>
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 11 · Schlussbild = Hook-Bild, jetzt durchschaut
// ---------------------------------------------------------------------------
const Schluss: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Bild t={t} kulisse="laden">
      <Staender />
      <g transform={`translate(${JX} ${JY})`}><Jacke /></g>
      <Schild x={JX} y={JY + 250} alt="100 €" strich={1} neu="40 €" neuFarbe={C.green} schwing={schwing(t, FOLG)} />
      <Aufkleber x={JX + 190} y={JY + 170} text="−50 %" sc={1} />
      <Aufkleber x={JX - 200} y={JY + 170} text="−20 %" sc={1} rot={10} farbe={C.accent} />
      <Figur t={t} x={170} y={BODEN} s={0.85} look="du" pose="zeigen" gefuehl="lachen" />
    </Bild>
    <Mitte y={270}><Tafel size={96}>Gespart: <span style={{ color: C.green }}>60 %</span></Tafel></Mitte>
  </>
);

// ---------------------------------------------------------------------------
const STOSS = [A("Ist"), A("100"), A("Kasse"), A("insgesamt"), A("Falsch"), A("20", { ab: S6 }), A("40"), A("60"), A("59"), A("Käufer"), A("neuen"), A("30", 2), A("Kommentare")];
const stoss = (t: number) => STOSS.reduce((m, a) => Math.max(m, t < a ? 0 : t < a + 0.12 ? (t - a) / 0.12 : Math.max(0, 1 - (t - a - 0.12) / 0.5)), 0);

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = stoss(t);
  const cdEnde = CD + 5;
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.04 * k}) translateY(${-10 * k}px)`, transformOrigin: "50% 40%" }}>
        <Teil t={t} a={0} b={S2}><Hook t={t} /></Teil>
        <Teil t={t} a={S2} b={S3}><Leicht t={t} /></Teil>
        <Teil t={t} a={S3} b={CD}><Raetsel t={t} /></Teil>
        <Teil t={t} a={CD} b={Math.min(cdEnde, S5)}><Countdown t={t} /></Teil>
        <Teil t={t} a={S5} b={S6}><Falsch t={t} /></Teil>
        <Teil t={t} a={S6} b={S7}><Schritt t={t} /></Teil>
        <Teil t={t} a={S7} b={S8}><Aufloesung t={t} /></Teil>
        <Teil t={t} a={S8} b={S9}><Beleg t={t} /></Teil>
        <Teil t={t} a={S9} b={S10}><Regel t={t} /></Teil>
        <Teil t={t} a={S10} b={FOLG}><Bonus t={t} /></Teil>
        <Teil t={t} a={FOLG} b={9999}><Schluss t={t} /></Teil>
      </div>
      <EndCard t={t} a={FOLG + 0.2} top={1170} />
      {t < CD || t > cdEnde ? <Captions t={t} chunks={CHUNKS} /> : null}
    </Stage>
  );
};
