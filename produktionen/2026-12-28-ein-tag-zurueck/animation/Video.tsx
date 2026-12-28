// Dilemma „Ein Tag zurück“ (Format dilemma, fiktiv): Weg A schönster Tag mit Oma, Weg B der Streit, dann der Haken.
// Zeiten nur über Wortanker.
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { C, Captions, Chip, EndCard, FPS, HEAD, Stage, at, ease, makeChunks, pop, type Voice } from "../../basis/lib";
import { Figur, Sprechblase, herz } from "../../basis/figuren";
import { BODEN, Briefkasten, Cafe, CafeTisch, Dunkel, Esstisch, Essen, Handy, Kalenderblatt, Laterne, Regen, Stuhl, Szene as Bild, Taschenuhr, Zeitstrudel } from "../../basis/kulissen";
import { wackeln } from "../../basis/geschichte";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 0.8) * FPS);

// Szenengrenzen
const S2 = A("In") - 0.35;                      // Briefkasten
const S3 = A("Sie") - 0.3;                      // Uhr nah
const S4 = A("Weg") - 0.3;                      // Weg A, Foto
const S5 = A("Oma") - 0.3;                      // Küche
const S6 = A("Aber") - 0.12;                    // nichts verraten
const S7 = A("Zum") - 0.12;                     // Abschied
const S8 = A("weißt") - 0.55;                   // kein Sonntag mehr
const S9 = A("Weg", 2) - 0.45;                  // Weg B
const S10 = A("gesagt") + 0.55;                 // Funkstille
const S11 = A("Diesmal") - 0.2;                 // Satz schlucken
const S12 = A("Haken") - 1.05;
const S13 = A("Nach", { ab: S12 }) - 0.15;      // im Regen
const S14 = A("genau") - 0.4;                   // Café
const S15 = A("Ohne") - 0.25;                   // nie kennengelernt
const S16 = A("Gleich") - 0.35;                 // Schluss
const FOLG = A("Folg");

const Teil: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) =>
  t < a - 0.1 || t > b + 0.1 ? null : <div style={{ position: "absolute", inset: 0, opacity: ease(t, a - 0.1, a + 0.06) }}>{children}</div>;

const Mitte: React.FC<{ t: number; a: number; b?: number; y: number; children: React.ReactNode }> = ({ t, a, b = 999, y, children }) =>
  t < a || t > b + 0.2 ? null : <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: t > b ? 1 - (t - b) / 0.2 : 1, transform: `scale(${pop(t, a, 210, 12)})` }}>{children}</div>;

const Gross: React.FC<{ text: string; size?: number; farbe?: string }> = ({ text, size = 130, farbe = C.yellow }) => (
  <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: size, color: farbe, WebkitTextStroke: `12px ${C.ink}`, paintOrder: "stroke", letterSpacing: 1, lineHeight: 1 }}>{text}</div>
);

/** Buchstaben-Schild A (pink) oder B (blau); beide gleich groß. */
const Schild: React.FC<{ b: "A" | "B"; s?: number }> = ({ b, s = 1 }) => (
  <div style={{ width: 250 * s, height: 250 * s, borderRadius: 60 * s, background: b === "A" ? C.accent : "#00a6d6", border: `${10 * s}px solid ${C.ink}`, boxShadow: `${12 * s}px ${12 * s}px 0 ${C.ink}`,
    display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 190 * s, color: "#fff", lineHeight: 1 }}>{b}</div>
);
/** Weg-Schild: erst groß in der Mitte, dann oben links. */
const WegSchild: React.FC<{ t: number; a: number; b: "A" | "B" }> = ({ t, a, b }) => {
  const k = ease(t, a + 0.65, a + 0.95);
  return t < a ? null : <div style={{ position: "absolute", left: 415 - 355 * k, top: 420 - 230 * k, transform: `scale(${pop(t, a, 200, 11) * (1.5 - 0.85 * k)})` }}><Schild b={b} /></div>;
};

const Herzen: React.FC<{ t: number; a: number; x: number; y: number }> = ({ t, a, x, y }) => (
  <>{[0, 1, 2, 3, 4].map((i) => t < a + i * 0.09 ? null : <path key={i} d={herz(x - 260 + i * 130, y - (i % 2) * 90 - 34 * (t - a), 46 * pop(t, a + i * 0.09, 200, 11))} fill={C.accent} stroke={C.ink} strokeWidth={6} />)}</>
);

// 1) Hook: riesige Uhr läuft rückwärts, du schwebst davor
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const aT = A("Tag"), aN = A("Nur"), aM = A("einziges");
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aN - 0.05, dauer: 0.35, zoom: 1.1, x: 0, y: -20 }}>
        <Zeitstrudel dreh={-t * 70} />
        <g transform={`translate(610 ${720 + 60 * (1 - pop(t, -0.15, 140, 13))})`}><Taschenuhr s={2.05} h={-t * 130} m={-t * 620} glut={ease(t, aT, aT + 0.4)} /></g>
        <Figur t={t} x={310} y={BODEN + 8 + Math.sin(t * 2.6) * 18} s={1.1} look="du" vonPose="schock" pose={t > aN ? "denken" : "schock"} k={ease(t, aN, aN + 0.3)} gefuehl={t > aN ? "zweifel" : "schock"} blick={1} />
        {t > aT - 0.05 && <g transform={`translate(${780 - 10 * Math.sin(t * 3)} ${1090 - 260 * (1 - pop(t, aT, 170, 12))}) rotate(${8 - 40 * (1 - pop(t, aT, 170, 12))})`}><Kalenderblatt kopf="TAG" text={t > aN ? "1" : "?"} s={1.02 * pop(t, t > aN ? aN : aT, 200, 11)} /></g>}
      </Bild>
      <Mitte t={t} a={aM - 0.05} b={S2} y={215}><Gross text="NUR 1 MAL!" size={160} /></Mitte>
    </>
  );
};

// 2) Der Briefkasten bei Nacht
const Post: React.FC<{ t: number }> = ({ t }) => {
  const aB = A("Briefkasten"), aU = A("Taschenuhr"), g = ease(t, S2, aB), auf = ease(t, A("liegt") - 0.1, A("liegt") + 0.25);
  return (
    <Bild t={t} kulisse="strasse" kamera={{ a: aU - 0.15, dauer: 0.4, zoom: 1.25, x: -90, y: 110 }}>
      <Dunkel staerke={0.55} licht={[{ x: 740, y: 620, r: 560 }]} id="post-nacht" />
      <g transform={`translate(740 ${BODEN + 20})`}><Briefkasten s={1.05} offen={auf}><g transform={`translate(0 ${-690 + 30 * (1 - pop(t, aU - 0.1, 200, 12))})`}><Taschenuhr s={0.5 + 0.1 * pop(t, aU - 0.1, 200, 12)} h={-t * 60} m={-t * 400} glut={auf} /></g></Briefkasten></g>
      <Figur t={t} x={40 + 260 * g} y={BODEN + 20} s={1.15} look="du" pose={g < 1 ? "gehen" : t > aU ? "schock" : "halten"} gefuehl={t > aU ? "schock" : "zweifel"} blick={1} />
    </Bild>
  );
};

// 3) Uhr nah: läuft rückwärts, bleibt um Mitternacht stehen; dann die zwei Schilder
const UhrNah: React.FC<{ t: number }> = ({ t }) => {
  const aR = A("rückwärts"), aM = A("Mitternacht"), aS = A("stehen."), aB = A("Bis"), aW = A("wählen");
  const l = t < aS ? 1 - ease(t, aM, aS) : 0, w = wackeln(t, aS, 14, 0.35), weg = ease(t, aB - 0.1, aB + 0.25);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x}px, ${w.y}px)` }}>
      <Bild t={t} kulisse="leer" kamera={{ a: aR - 0.05, dauer: 0.35, zoom: 1.08, x: 0, y: 0 }}>
        <Zeitstrudel dreh={-(t < aS ? t : aS) * 70} />
        <g transform={`translate(${540 + 40 * weg} ${790 + 40 * (1 - pop(t, S3, 180, 13)) - 50 * weg})`}><Taschenuhr s={2.15 - 0.25 * weg} h={-150 * l} m={-(aS - Math.min(t, aS)) * -560} glut={t > aS ? 1 : 0.3} /></g>
        {t > aR - 0.05 && t < aM && <g transform="translate(50 0)" opacity={1 - ease(t, aM - 0.2, aM)}><path d="M 300 330 A 520 520 0 0 0 60 860" transform={`rotate(${-14 * ease(t, aR, aM)} 540 790)`} stroke={C.ink} strokeWidth={58} fill="none" /><path d="M 300 330 A 520 520 0 0 0 60 860" transform={`rotate(${-14 * ease(t, aR, aM)} 540 790)`} stroke={C.yellow} strokeWidth={36} fill="none" />
          <path d="M-14 800 L 62 950 L 140 800 Z" transform={`rotate(${-14 * ease(t, aR, aM)} 540 790)`} fill={C.yellow} stroke={C.ink} strokeWidth={12} strokeLinejoin="round" /></g>}
        {t > aB - 0.1 && <g transform={`translate(${-300 * (1 - weg)} 0)`}><Figur t={t} x={290} y={BODEN + 50} s={1.15} look="du" vonPose="denken" pose="schulter" k={ease(t, aW, aW + 0.3)} gefuehl={t > aW ? "schock" : "zweifel"} blick={1} /></g>}
      </Bild>
      <Mitte t={t} a={aS - 0.05} b={aB - 0.1} y={170}><Gross text="STOPP!" size={170} /></Mitte>
      {[["A", 170, 0], ["B", 640, 0.18]].map(([b, x, d]) => { const a = aW - 0.3 + (d as number); return t < a ? null : <div key={b} style={{ position: "absolute", left: x as number, top: 190, transform: `scale(${pop(t, a, 210, 11)}) rotate(${b === "A" ? -6 : 6}deg)` }}><Schild b={b as "A" | "B"} /></div>; })}
    </div>
  );
};

// 4) Weg A: das Foto vom schönsten Tag
const Foto: React.FC<{ t: number }> = ({ t }) => {
  const aE = A("A") + 0.42, aN = A("noch"), p = pop(t, aE - 0.1, 180, 13), z = ease(t, S5 - 0.3, S5 + 0.08);
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aN, dauer: 0.35, zoom: 1.1, x: 0, y: 0 }}>
        <rect x={-200} y={-200} width={1480} height={2320} fill="#ffc7d9" />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 0 L -150 -1500 L 150 -1500 Z" transform={`translate(540 800) rotate(${i * 30 - t * 24})`} fill="#ffb0ca" />)}
        {t > aE - 0.1 && <g transform={`translate(540 ${800 + 500 * (1 - p)}) rotate(${-5 * (1 - z)}) scale(${1 + 0.9 * z})`}>
          <rect x={-370} y={-440} width={740} height={900} rx={14} fill="#fff" stroke={C.ink} strokeWidth={10} />
          <clipPath id="foto"><rect x={-320} y={-390} width={640} height={650} /></clipPath>
          <g clipPath="url(#foto)"><rect x={-320} y={-390} width={640} height={650} fill="#bfe9ff" /><circle cx={210} cy={-280} r={66} fill="#fff7b0" /><rect x={-320} y={130} width={640} height={140} fill="#8fd18a" />
            <Figur t={t} x={-130} y={330} s={0.88} look="du" pose="jubeln" gefuehl="lachen" /><Figur t={t} x={150} y={320} s={0.84} look="oma" pose={t > aN ? "jubeln" : "winken"} gefuehl="lachen" richtung={-1} /></g>
          <rect x={-320} y={-390} width={640} height={650} fill="none" stroke={C.ink} strokeWidth={8} />
          <path d={herz(0, 350, 50 * pop(t, A("schönsten"), 200, 11))} fill={C.accent} stroke={C.ink} strokeWidth={7} />
        </g>}
      </Bild>
      <WegSchild t={t} a={S4 + 0.1} b="A" />
    </>
  );
};

// 5+6) Omas Küche: Kuchen, dann das Geheimnis
const Kueche: React.FC<{ t: number; still?: boolean }> = ({ t, still }) => {
  const aO = A("Oma"), aK = A("Kuchen"), aD = A("darfst"), aV = A("nichts"), da = ease(t, S5, aO + 0.25);
  return (
    <>
      <Bild t={t} kulisse="kueche" kamera={still ? { a: S6, dauer: 0.4, zoom: 1.16, x: 0, y: 10 } : { a: aK - 0.1, dauer: 0.35, zoom: 1.12, x: 0, y: -60 }}
        drueber={still ? <Sprechblase t={t} a={aD - 0.1} x={340} y={480} text="Oma, ich vermisse dich so …" breite={620} denken /> : undefined}>
        <g transform={`translate(${220 * (1 - da)} 0)`}><Figur t={t} x={800} y={BODEN} s={1.12} look="oma" vonPose="stehen" pose={still ? "huefte" : t > aK ? "zeigen" : "winken"} k={still ? 1 : ease(t, t > aK ? aK : aO, (t > aK ? aK : aO) + 0.3)} gefuehl="lachen" richtung={-1} /></g>
        <Figur t={t} x={300} y={BODEN} s={1.15} look="du" vonPose="schock" pose={still ? "denken" : t > aK ? "jubeln" : "schock"} k={1} gefuehl={still ? (t > aV ? "traurig" : "zweifel") : t > aK ? "lachen" : "verliebt"} blick={1} />
        {!still && t > A("wieder") && t < aK - 0.1 && <Herzen t={t} a={A("wieder")} x={580} y={420} />}
        <Esstisch y={1030} farbe="#ff9dbd" />
        <g transform={`translate(560 1100)`}><Essen art="torte" s={still ? 1.35 : 0.9 + 0.5 * pop(t, aK - 0.1, 190, 11)} t={t} />
          {!still && t > A("duftet") && [0, 1, 2].map((i) => <path key={i} d={`M${-70 + i * 70} ${-230 - 16 * Math.sin(t * 3 + i)} q 30 -40 0 -80 q -30 -40 0 -80`} stroke="#fff" strokeWidth={16} strokeLinecap="round" fill="none" opacity={ease(t, A("duftet") + i * 0.1, A("duftet") + 0.3 + i * 0.1)} />)}</g>
      </Bild>
      {still && t > aV - 0.05 && <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><g transform={`translate(600 330) scale(${pop(t, aV, 220, 11)})`}><path d="M-190 -105 L 190 105 M 190 -105 L -190 105" stroke={C.ink} strokeWidth={52} strokeLinecap="round" /><path d="M-190 -105 L 190 105 M 190 -105 L -190 105" stroke={C.red} strokeWidth={32} strokeLinecap="round" /></g></svg>}
      <WegSchild t={t} a={S5 - 3} b="A" />
    </>
  );
};

// 7+8) Abschied im Treppenhaus; Oma verblasst
const Abschied: React.FC<{ t: number }> = ({ t }) => {
  const aB = A("Bis", 2), aS = A("Sonntag"), aW = A("weißt"), aK = A("keinen"), fort = ease(t, aK - 0.1, aK + 0.7), nah = t > S8;
  return (
    <>
      <Bild t={t} kulisse="treppenhaus" kamera={nah ? { a: S8, dauer: 0.4, zoom: 1.2, x: -40, y: -10 } : { a: S7, dauer: 0.4, zoom: 1.04, x: 0, y: 0 }}
        drueber={<Sprechblase t={t} a={aB - 0.1} b={S8} x={330} y={500} text="Bis nächsten Sonntag!" breite={600} />}>
        <g opacity={1 - fort}><Figur t={t} x={270} y={BODEN} s={1.1} look="oma" pose="winken" gefuehl="lachen" spricht={t > aB && t < aS + 0.5} blick={1} /></g>
        <Dunkel staerke={0.5 * ease(t, S8, aK + 0.4)} licht={[{ x: 760, y: 760, r: 480 }]} id="abschied" />
        <Figur t={t} x={730} y={BODEN + 20} s={1.18} look="du" vonPose="winken" pose={nah ? "halten" : "winken"} k={ease(t, S8, S8 + 0.3)} gefuehl={nah ? "traurig" : "froh"} richtung={-1} blick={1} />
        {t > aW && [0, 1].map((i) => { const q = ((t - aW) * 0.9 + i * 0.5) % 1; return <path key={i} transform={`translate(${i ? 772 : 688} ${660 + 200 * q}) scale(${1.5 - q * 0.4})`} d="M0 -22 Q 18 6 0 14 Q -18 6 0 -22 Z" fill="#7fd3ff" stroke={C.ink} strokeWidth={4} />; })}
      </Bild>
      {t > aK - 0.6 && <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><g transform={`translate(425 350) rotate(-4) scale(${0.86 * pop(t, aK - 0.6, 200, 12)})`}><Kalenderblatt kopf="SONNTAG" text="Oma" durch={ease(t, aK, aK + 0.35)} /></g></svg>}
      <WegSchild t={t} a={S7 - 3} b="A" />
    </>
  );
};

// 9) Weg B: der Streit im Regen
const Streit: React.FC<{ t: number }> = ({ t }) => {
  const aS = A("schlimmsten"), aL = A("Lass"), aR = A("Ruhe"), aF = A("Freund"), w = wackeln(t, aL, 16, 0.5), w2 = wackeln(t, aR, 14, 0.4);
  const weg = ease(t, aF, aF + 0.7);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x + w2.x}px, ${w.y + w2.y}px)` }}>
      <Bild t={t} kulisse="strasse" kamera={t > aF - 0.1 ? { a: aF - 0.1, dauer: 0.35, zoom: 1.08, x: -40, y: 0 } : t > aL - 0.1 ? { a: aL - 0.1, dauer: 0.2, zoom: 1.22, x: 60, y: 20 } : { a: aS, dauer: 0.4, zoom: 1.08, x: 0, y: 0 }}
        drueber={<Sprechblase t={t} a={aL - 0.05} b={A("Das") - 0.15} x={330} y={500} text="LASS MICH EINFACH IN RUHE!" breite={640} art="rufen" />}>
        <Dunkel staerke={0.5} licht={[{ x: 540, y: 900, r: 700 }]} id="streit" />
        <Figur t={t} x={290} y={BODEN + 20} s={1.18} look="du" vonPose="huefte" pose={t > aF ? "halten" : t > aL ? "zeigen" : "huefte"} k={ease(t, t > aF ? aF : aL, (t > aF ? aF : aL) + 0.15)} gefuehl={t > aF ? "traurig" : t > aS ? "wuetend" : "zweifel"} spricht={t > aL && t < aR + 0.4} blick={1} />
        <Figur t={t} x={800 + 160 * weg} y={BODEN + 20} s={1.18} look="kumpel" vonPose="schulter" pose={weg > 0.02 && weg < 1 ? "gehen" : t > aL ? "schock" : "schulter"} k={t > aL ? ease(t, aL, aL + 0.2) : 1} gefuehl={t > aF ? "traurig" : t > aL ? "schock" : "wuetend"} richtung={weg > 0.02 ? 1 : -1} />
        <Regen t={t} />
      </Bild>
      {t < aL + 0.05 && t > A("zurück", 2) - 0.1 && <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><g transform="translate(620 330)"><Taschenuhr s={0.72 * pop(t, A("zurück", 2) - 0.1, 200, 12)} h={-t * 200} m={-t * 900} glut={1} /></g></svg>}
      <WegSchild t={t} a={S9 + 0.1} b="B" />
    </div>
  );
};

// 10) Funkstille: geteiltes Bild, Riss dazwischen
const Funkstille: React.FC<{ t: number }> = ({ t }) => {
  const aK = A("kein"), riss = ease(t, A("redet") - 0.1, aK);
  return (
    <>
      {(["du", "kumpel"] as const).map((wer, i) => { const p = ease(t, S10 - 0.1 + i * 0.1, S10 + 0.2 + i * 0.1); return (
        <div key={wer} style={{ position: "absolute", left: i * 540, width: 540, top: 0, bottom: 0, overflow: "hidden", background: i ? "#b9d3c4" : "#cbbfe0", transform: `translateX(${(i ? 1 : -1) * 560 * (1 - p)}px)` }}>
          <svg width={540} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><rect y={1260} width={540} height={660} fill={i ? "#83a593" : "#9886b8"} /><rect x={130} y={300} width={280} height={260} rx={12} fill="#2a2f5c" stroke={C.ink} strokeWidth={8} /><circle cx={330} cy={380} r={32} fill="#fff4c2" /><path d="M270 300 L 270 560 M 130 430 L 410 430" stroke={C.ink} strokeWidth={8} />
            <Figur t={t + i} x={270} y={1290} s={1.08} look={wer} pose="handy" gefuehl="traurig" richtung={i ? 1 : -1} haelt={<Handy leuchtet={t < aK} />} /></svg></div>); })}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><path d="M540 -20 L 500 260 L 585 470 L 500 720 L 580 960 L 510 1230 L 560 1480 L 530 1940" fill="none" stroke={C.ink} strokeWidth={34} strokeDasharray="2100" strokeDashoffset={2100 * (1 - riss)} strokeLinejoin="round" /></svg>
      <Mitte t={t} a={aK - 0.05} y={215}><Gross text="KEIN WORT" size={150} farbe="#fff" /></Mitte>
    </>
  );
};

// 11) Diesmal: der Satz wird verschluckt, wieder Freunde
const Freunde: React.FC<{ t: number }> = ({ t }) => {
  const aS = A("schluckst"), aR = A("runter"), aF = A("Freunde"), k = ease(t, A("Satz") - 0.1, aR + 0.15), zu = ease(t, A("ihr", { ab: aR }), aF);
  return (
    <>
      <Bild t={t} kulisse="strasse" kamera={t > aF - 0.1 ? { a: aF - 0.1, dauer: 0.3, zoom: 1.22, x: 20, y: -20 } : { a: aS, dauer: 0.35, zoom: 1.1, x: 40, y: 0 }}>
        <Dunkel staerke={0.4 * (1 - ease(t, aR, aF))} licht={[{ x: 540, y: 900, r: 700 }]} id="freunde" />
        <Figur t={t} x={290 + 90 * zu} y={BODEN + 20} s={1.18} look="du" vonPose="huefte" pose={t > aF ? "jubeln" : t > aR ? "stehen" : "huefte"} k={1} gefuehl={t > aF ? "lachen" : t > aR ? "froh" : k > 0.3 ? "schock" : "wuetend"} blick={1} />
        <Figur t={t} x={810 - 90 * zu} y={BODEN + 20} s={1.18} look="kumpel" pose={t > aF ? "jubeln" : zu > 0.02 ? "gehen" : "schulter"} gefuehl={t > aF ? "lachen" : zu > 0 ? "froh" : "zweifel"} richtung={-1} />
        {t < aR && <Regen t={t} n={Math.round(46 * (1 - ease(t, aS, aR)))} />}
        {t > aF - 0.05 && <Herzen t={t} a={aF} x={550} y={430} />}
      </Bild>
      {k < 0.98 && t > S11 + 0.1 && <div style={{ position: "absolute", left: 170, top: 270, width: 640, transform: `translate(${-160 * k}px, ${330 * k}px) scale(${(1 - 0.95 * k) * pop(t, S11 + 0.1, 220, 13)})`, background: C.yellow, border: `7px solid ${C.ink}`, borderRadius: 40, boxShadow: `8px 8px 0 ${C.ink}`, padding: "26px 30px", fontFamily: HEAD, fontWeight: 900, fontSize: 66, lineHeight: 1.08, textAlign: "center", color: C.ink }}>LASS MICH EINFACH …</div>}
      <WegSchild t={t} a={S11 - 3} b="B" />
    </>
  );
};

// 12) Der Haken
const Haken: React.FC<{ t: number }> = ({ t }) => {
  const aH = A("Haken"), k = ease(t, aH - 0.35, aH + 0.05), dreh = Math.sin((t - aH) * 9) * 10 * Math.exp(-Math.max(0, t - aH) * 3), d = "M0 560 L 0 700 Q 0 850 130 850 Q 270 850 270 700";
  return (
    <Bild t={t} kulisse="leer" kamera={{ a: aH, dauer: 0.3, zoom: 1.1, x: 0, y: -20 }}>
      <rect x={-200} y={-200} width={1480} height={2320} fill="#2a1f3d" /><circle cx={560} cy={760} r={520} fill="#3d2c5c" />
      <Figur t={t} x={260} y={BODEN + 40} s={1.15} look="du" pose={t > aH ? "schock" : "denken"} gefuehl={t > aH ? "schock" : "zweifel"} blick={1} />
      <g transform={`translate(640 ${-900 + 900 * k}) rotate(${t > aH ? dreh : 0} 0 -300)`}>
        <path d="M0 -400 L 0 560" stroke={C.ink} strokeWidth={34} /><path d="M0 -400 L 0 560" stroke="#c9d3dc" strokeWidth={18} />
        <path d={d} fill="none" strokeLinecap="round" stroke={C.ink} strokeWidth={76} /><path d={d} fill="none" strokeLinecap="round" stroke="#ffd23f" strokeWidth={54} />
        <path d="M236 720 L 270 600 L 306 720 Z" fill="#ffd23f" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" /><circle cy={560} r={44} fill="#ffd23f" stroke={C.ink} strokeWidth={10} />
      </g>
    </Bild>
  );
};

// 13) Allein durch den Regen
const Allein: React.FC<{ t: number }> = ({ t }) => {
  const g = ease(t, S13, S14), aC = A("Café");
  return (
    <Bild t={t} kulisse="strasse" kamera={{ a: aC - 0.1, dauer: 0.35, zoom: 1.12, x: -55, y: 0 }}>
      <g transform={`translate(840 ${BODEN})`}><rect x={-230} y={-820} width={460} height={810} rx={12} fill="#a8623c" stroke={C.ink} strokeWidth={8} /><rect x={-120} y={-520} width={240} height={510} rx={10} fill={t > aC ? "#ffe9a0" : "#6e4528"} stroke={C.ink} strokeWidth={8} /><circle cx={84} cy={-250} r={13} fill={C.ink} />
        <rect x={-200} y={-760} width={400} height={150} rx={18} fill={t > aC ? C.yellow : "#5c5f66"} stroke={C.ink} strokeWidth={8} /><text y={-652} textAnchor="middle" fontSize={104} fontWeight={900} fill={C.ink} fontFamily={HEAD}>CAFÉ</text></g>
      <Dunkel staerke={0.5} licht={[{ x: 840, y: 800, r: t > aC ? 620 : 300 }]} id="allein" />
      <g transform={`translate(110 ${BODEN + 30})`}><Laterne /></g>
      <Figur t={t} x={150 + 390 * g} y={BODEN + 30} s={1.15} look="du" pose="gehen" gefuehl="traurig" blick={1} />
      <Regen t={t} />
    </Bild>
  );
};

// 14+15) Im Café: die große Liebe – und wie sie verschwindet
const Liebe: React.FC<{ t: number; nie?: boolean }> = ({ t, nie }) => {
  const aS = A("saß"), aL = A("Liebe"), aSt = A("Streit", 2), aN = A("nie"), weg = nie ? ease(t, aSt, aN + 0.1) : 0, zu = ease(t, S14, aS);
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={nie ? { a: aN - 0.05, dauer: 0.35, zoom: 1.2, x: -90, y: -10 } : { a: aL - 0.15, dauer: 0.35, zoom: 1.14, x: 0, y: -10 }}>
        <Cafe t={t} />
        <g transform={`translate(790 ${BODEN}) scale(-1 1)`}><Stuhl x={23} y={0} s={1.15} /></g>
        <Figur t={t} x={790} y={BODEN} s={1.15} look="freundin" pose="sitzen" gefuehl={nie ? (t > aN ? "traurig" : "froh") : t > aL ? "verliebt" : "froh"} richtung={-1} />
        <g opacity={1 - weg}><Figur t={t} x={300 - (nie ? 0 : 330 * (1 - zu))} y={BODEN} s={1.15} look="du" pose={nie ? "schock" : zu < 1 ? "gehen" : t > aL ? "jubeln" : "schock"} gefuehl={nie ? "schock" : t > aL ? "verliebt" : "schock"} blick={1} /></g>
        <CafeTisch x={545} y={1090} t={t} />
        {!nie && t > aL - 0.05 && <Herzen t={t} a={aL} x={540} y={430} />}
        {nie && <g transform={`translate(540 480)`}>{[-1, 1].map((d) => <g key={d} transform={`translate(${d * 70 * weg} ${260 * weg * weg}) rotate(${d * 26 * weg})`} opacity={1 - 0.5 * weg}><clipPath id={`hz${d}`}><path d={d < 0 ? "M-300 -300 L 0 -300 L -30 -60 L 30 0 L -20 60 L 0 300 L -300 300 Z" : "M300 -300 L 0 -300 L -30 -60 L 30 0 L -20 60 L 0 300 L 300 300 Z"} /></clipPath><path clipPath={`url(#hz${d})`} d={herz(0, 0, 150)} fill={C.accent} stroke={C.ink} strokeWidth={10} /></g>)}</g>}
      </Bild>
      {nie && <Mitte t={t} a={aN - 0.05} y={215}><Gross text="NIE GETROFFEN" size={104} farbe="#fff" /></Mitte>}
    </>
  );
};

// 16) Schlussbild = Hook-Bild, kurz vor zwölf
const Schluss: React.FC<{ t: number }> = ({ t }) => {
  const aM = A("Mitternacht", 2), aA = A("A", 2), aB = A("B", 2), aSch = A("Schreib"), aK = A("Kommentare"), sek = Math.floor(Math.min(t, FOLG) - S16);
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={t > aK - 0.1 ? { a: aK - 0.1, dauer: 0.35, zoom: 1.09, x: 0, y: 0 } : { a: aM, dauer: 0.35, zoom: 1.04, x: 0, y: 0 }}>
        <Zeitstrudel dreh={-t * 40} />
        <g transform="translate(610 720)"><Taschenuhr s={2.05} h={6 * (1 - pop(t, aM, 200, 12))} m={36 - Math.min(5, sek) * 6} glut={ease(t, aM, aM + 0.3)} /></g>
        <Figur t={t} x={310} y={BODEN + 8 + Math.sin(t * 2.6) * 18} s={1.1} look="du" vonPose="denken" pose={t > FOLG ? "winken" : t > aSch ? "zeigen" : "denken"} k={ease(t, t > FOLG ? FOLG : aSch, (t > FOLG ? FOLG : aSch) + 0.3)} gefuehl={t > FOLG ? "lachen" : t > aSch ? "froh" : "zweifel"} blick={t > aSch ? 0 : 1} spricht={t > aSch && t < FOLG - 0.3} />
      </Bild>
      {([["A", 170, aA], ["B", 640, aB]] as const).map(([b, x, a]) => t < a - 0.05 ? null : <div key={b} style={{ position: "absolute", left: x, top: 200, transform: `scale(${pop(t, a - 0.05, 210, 11)}) rotate(${b === "A" ? -6 : 6}deg)` }}><Schild b={b} /></div>)}
      <Mitte t={t} a={A("Buchstaben")} b={FOLG - 0.1} y={456}><Chip text="A oder B? Kommentier!" bg={C.yellow} fg={C.ink} border={C.ink} size={54} /></Mitte>
    </>
  );
};

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, background: "#2a1f5c" }} />
      <Teil t={t} a={-1} b={S2}><Hook t={t} /></Teil>
      <Teil t={t} a={S2} b={S3}><Post t={t} /></Teil>
      <Teil t={t} a={S3} b={S4}><UhrNah t={t} /></Teil>
      <Teil t={t} a={S4} b={S5}><Foto t={t} /></Teil>
      <Teil t={t} a={S5} b={S6}><Kueche t={t} /></Teil>
      <Teil t={t} a={S6} b={S7}><Kueche t={t} still /></Teil>
      <Teil t={t} a={S7} b={S9}><Abschied t={t} /></Teil>
      <Teil t={t} a={S9} b={S10}><Streit t={t} /></Teil>
      <Teil t={t} a={S10} b={S11}><Funkstille t={t} /></Teil>
      <Teil t={t} a={S11} b={S12}><Freunde t={t} /></Teil>
      <Teil t={t} a={S12} b={S13}><Haken t={t} /></Teil>
      <Teil t={t} a={S13} b={S14}><Allein t={t} /></Teil>
      <Teil t={t} a={S14} b={S15}><Liebe t={t} /></Teil>
      <Teil t={t} a={S15} b={S16}><Liebe t={t} nie /></Teil>
      <Teil t={t} a={S16} b={9999}><Schluss t={t} /></Teil>
      <EndCard t={t} a={FOLG} top={456} />
      <Captions t={t} chunks={CHUNKS} />
    </Stage>
  );
};
