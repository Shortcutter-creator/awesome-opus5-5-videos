// Video „Knall“ – Schreckreflex an Silvester (Warum-Format). Hook als Selbsttest: Countdown, der Böller geht schon vor der Eins hoch, danach Darwin und der Hirnstamm.
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { C, Captions, EndCard, FPS, HEAD, SourceCard, Stage, Stamp, at, ease, makeChunks, pop, type Voice } from "../../basis/lib";
import { Figur, Sprechblase, type FigurProps } from "../../basis/figuren";
import {
  AugenGross, BODEN, Boeller, Feuerwerk, Hase, Knall, KopfSchnitt, Schutzschild, Silvester, Startknopf, Stoppuhr, Szene as Bild, Terrarium,
} from "../../basis/kulissen";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 1) * FPS);

// Szenengrenzen (Satzanfänge)
const S2 = A("Wetten");
const S2B = A("Versuch");
const STILLE = daten.stille[0].s;          // Beginn der gewollten Stille (3,5 s): Countdown
const DREI = STILLE + 0.3, ZWEI = STILLE + 1.15;
const PENG = STILLE + 2.0;               // kommt absichtlich, bevor die Eins erscheint
const S3 = A("Und");
const S3B = A("Dann");
const S4 = A("Charles");
const S5 = A("Dazwischen");
const S6 = A("Dann", 2);
const S7 = A("Warum");
const S8 = A("Der");
const S9 = A("Augen");
const S10 = A("Das");
const S11 = A("Forscher");
const S12 = A("Ihr");
const S13 = A("Und", { ab: S12 });
const S14 = A("Du", { ab: S13 });
const S14B = A("Dein", { ab: S14 });
const S15 = A("Hast");
const FOLG = A("Folg");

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
  <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: -2, textAlign: "center", color: C.ink, background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 24, padding: "8px 34px", boxShadow: `8px 8px 0 ${C.ink}`, ...style }}>{children}</div>
);
const Rein: React.FC<{ t: number; a: number; b?: number; children: React.ReactNode; y: number }> = ({ t, a, b = Infinity, children, y }) =>
  t > a - 0.05 && t < b + 0.3 ? <Mitte y={y} style={{ transform: `scale(${pop(t, a - 0.05, 240, 12)})`, opacity: t > b ? 1 - ease(t, b, b + 0.25) : 1 }}>{children}</Mitte> : null;
const Du: React.FC<Omit<FigurProps, "y"> & { y?: number }> = (p) => <Figur y={BODEN} s={0.85} look="du" {...p} />;
/** Kinder poppen an (x,y) auf. */
const Auf: React.FC<{ t: number; a: number; x: number; y: number; s?: number; rot?: number; children: React.ReactNode }> = ({ t, a, x, y, s = 1, rot = 0, children }) =>
  t > a - 0.05 ? <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * pop(t, a - 0.05, 230, 13)})`}>{children}</g> : null;

const NACHT = ["#ff3d7f", "#00c2ff", "#ffd23f", "#7dffb0", "#ff8a3d"];
/** Feuerwerk am Himmel: Liste [Sekunde, x, y]. */
const Himmel: React.FC<{ t: number; l: [number, number, number][] }> = ({ t, l }) => <>{l.map(([a, x, y], i) => <Feuerwerk key={i} t={t} a={a} x={x} y={y} farbe={NACHT[i % 5]} />)}</>;
/** Rauchwolken, die ab `a` aufsteigen. */
const Rauch: React.FC<{ t: number; a: number; x: number; y: number }> = ({ t, a, x, y }) =>
  t > a ? <g opacity={0.9 * (1 - ease(t, a + 1.2, a + 2.6))}>{[[-130, 0, 100], [0, -70, 130], [130, 10, 105], [-50, 70, 95], [80, 80, 100]].map(([dx, dy, r], i) => <circle key={i} cx={x + dx * (1 + 0.5 * (t - a))} cy={y + dy - 110 * (t - a)} r={r * pop(t, a, 160, 16)} fill={i % 2 ? "#c9cfdf" : "#aeb6cc"} stroke={C.ink} strokeWidth={7} />)}</g> : null;

// 1 · Hook: der Riesenböller kracht direkt vor dir auf den Boden
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const aDir = A("direkt"), aNase = A("Nase");
  const fall = 1 - ease(t, -0.3, 0.26), beben = t > 0.26 && t < 0.6 ? Math.sin(t * 90) * 10 * (0.6 - t) / 0.34 : 0;
  return (
    <Bild t={t} kulisse="leer" kamera={{ a: aNase, zoom: 1.14, x: -50, y: -20 }}>
      <g transform={`translate(0 ${beben})`}>
        <Silvester />
        <Himmel t={t} l={[[-0.5, 260, 330], [0.5, 560, 250], [1.2, 230, 460]]} />
        <Du t={t + 0.3} x={250 - 50 * ease(t, aDir, aDir + 0.3)} s={0.92} vonPose="stehen" pose="schock" k={ease(t, 0.2, 0.45)} gefuehl={t > 0.2 ? "schock" : "froh"} blick={1} />
        <g transform={`translate(${710} ${BODEN - 1000 * fall}) rotate(${6 - 6 * ease(t, 0, 0.3)})`}><Boeller t={t} s={1.12} lunte={1 - 0.12 * t} gesicht /></g>
      </g>
    </Bild>
  );
};

// 2 · Wetten, du zuckst?
const Wette: React.FC<{ t: number }> = ({ t }) => {
  const aZu = A("zuckst");
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aZu, zoom: 1.1, y: -10 }}>
        <Silvester /><Himmel t={t} l={[[S2, 540, 330], [aZu, 820, 420]]} />
        <Figur t={t} x={300} y={BODEN} s={0.95} look="kumpel" vonPose="huefte" pose="zeigen" k={ease(t, aZu - 0.2, aZu + 0.05)} gefuehl="lachen" spricht={t < S2B - 0.2} blick={1} />
        <Du t={t} x={790} s={0.95} richtung={-1} vonPose="stehen" pose="huefte" k={ease(t, aZu, aZu + 0.25)} gefuehl={t > aZu ? "wuetend" : "zweifel"} />
      </Bild>
      <Rein t={t} a={S2 + 0.05} y={260}><Tafel size={140} style={{ background: C.yellow }}>Wetten?</Tafel></Rein>
    </>
  );
};
// 3 · Nicht blinzeln! – riesige Augen, die Flamme spiegelt sich
const Starren: React.FC<{ t: number }> = ({ t }) => {
  const aNi = A("nicht");
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aNi, zoom: 1.12, y: 0 }}><AugenGross t={t} zu={0.35 * (1 - ease(t, aNi - 0.2, aNi + 0.05))} funke={t > aNi} /></Bild>
      <Rein t={t} a={aNi} y={220}><Tafel size={128} style={{ color: C.red }}>Nicht blinzeln!</Tafel></Rein>
    </>
  );
};
// 4 · Countdown in der Stille: 3 … 2 … PENG (vor der Eins)
const Zaehlen: React.FC<{ t: number }> = ({ t }) => {
  const los = t >= PENG, n = t > ZWEI ? "2" : "3", a = t > ZWEI ? ZWEI : DREI;
  const beben = los && t < PENG + 0.5 ? Math.sin(t * 95) * 22 * (PENG + 0.5 - t) / 0.5 : 0;
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: DREI, dauer: PENG - DREI, zoom: 1.16, y: 40 }}>
        <g transform={`translate(${beben} ${beben * 0.6})`}>
          <Silvester />
          {los ? <><Rauch t={t} a={PENG + 0.12} x={540} y={880} />{t < PENG + 0.75 ? <g transform={`translate(540 800) scale(${0.5 + 0.9 * pop(t, PENG - 0.04, 260, 14)})`} opacity={1 - ease(t, PENG + 0.5, PENG + 0.75)}><Knall /></g> : null}
            <Du t={t} x={540} y={BODEN - 150 * Math.max(0, Math.sin((t - PENG - 0.5) * 5.5)) * (t > PENG + 0.5 && t < PENG + 1.07 ? 1 : 0)} s={0.9 * ease(t, PENG + 0.45, PENG + 0.6)} pose="schock" gefuehl="zu" duck={1} /></>
            : <g transform={`translate(540 ${BODEN})`}><Boeller t={t} s={1.3} lunte={1 - 0.97 * ease(t, STILLE - 0.4, PENG)} gesicht /></g>}
        </g>
      </Bild>
      {!los && t > DREI - 0.05 ? <div style={{ position: "absolute", left: 90, top: 250, transform: `scale(${pop(t, a - 0.05, 260, 12)})` }}><Tafel size={300} style={{ color: C.accent, padding: "0 60px" }}>{n}</Tafel></div> : null}
      {los ? <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: 0.85 * (1 - ease(t, PENG, PENG + 0.22)) }} /> : null}
    </>
  );
};
// 5 · Und? Geblinzelt?
const Ertappt: React.FC<{ t: number }> = ({ t }) => {
  const aGe = A("Geblinzelt");
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aGe, zoom: 1.12, y: -20 }}>
        <Silvester /><Himmel t={t} l={[[S3, 800, 350], [aGe + 0.1, 260, 420]]} />
        <Du t={t} x={330} s={1.05} vonPose="schock" pose="schulter" k={ease(t, aGe, aGe + 0.3)} gefuehl={t > aGe ? "zweifel" : "schock"} duck={1 - ease(t, S3, S3 + 0.4)} />
        <Figur t={t} x={810} y={BODEN} s={0.92} look="kumpel" richtung={-1} vonPose="stehen" pose="zeigen" k={ease(t, S3, S3 + 0.25)} gefuehl="lachen" spricht />
      </Bild>
      <Rein t={t} a={aGe} y={240}><Tafel size={120} style={{ background: C.yellow }}>Geblinzelt?</Tafel></Rein>
    </>
  );
};
const Gesellschaft: React.FC<{ t: number }> = ({ t }) => {
  const aBe = A("bester");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aBe, zoom: 1.09, y: -10 }}>
        <Du t={t} x={290} s={0.98} vonPose="schulter" pose="zeigen" k={ease(t, aBe - 0.1, aBe + 0.2)} gefuehl={t > aBe ? "schock" : "zweifel"} blick={1} />
        <g transform={`translate(${1250 - 500 * ease(t, aBe - 0.3, aBe + 0.1)} 0)`}><Figur t={t} x={0} y={BODEN} s={1.02} look="darwin" richtung={-1} vonPose="gehen" pose="winken" k={ease(t, aBe, aBe + 0.2)} gefuehl="froh" /></g>
      </Bild>
      <Rein t={t} a={aBe + 0.05} y={250}><Tafel size={96}>Er auch!</Tafel></Rein>
    </>
  );
};

// 6 · Darwin vor der Giftschlange
const Zoo: React.FC = () => (
  <g><rect x={-200} y={-200} width={1480} height={1480} fill="#cfe3cf" />{[90, 360, 630, 900].map((x) => <path key={x} d={`M${x} 700 L ${x} 360 Q ${x + 95} 230 ${x + 190} 360 L ${x + 190} 700 Z`} fill="#eaf6ff" stroke={C.ink} strokeWidth={7} />)}
    <rect x={-200} y={900} width={1480} height={380} fill="#9cbf9c" stroke={C.ink} strokeWidth={7} /><rect x={-200} y={BODEN - 20} width={1480} height={860} fill="#b7a182" /><path d={`M-200 ${BODEN - 20} L 1280 ${BODEN - 20}`} stroke={C.ink} strokeWidth={8} />
    <rect x={330} y={120} width={420} height={96} rx={14} fill="#5a3b22" stroke={C.ink} strokeWidth={8} /><text x={540} y={190} textAnchor="middle" fontSize={66} fontWeight={900} fontFamily={HEAD} fill="#ffe9b8">REPTILIEN</text></g>
);
const Schlange: React.FC<{ t: number }> = ({ t }) => {
  const aGe = A("Gesicht"), aDi = A("dicht"), aGi = A("Giftschlange");
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aDi, zoom: 1.12, x: -10, y: 30 }}>
        <Zoo />
        <g transform={`translate(760 ${BODEN - 90}) scale(${1.12 * pop(t, S4 - 0.1, 200, 16)})`}><Terrarium t={t} /></g><rect x={450} y={BODEN - 95} width={620} height={100} fill="#8a6e50" stroke={C.ink} strokeWidth={8} />
        <Figur t={t} x={110 + 225 * ease(t, aGe, aDi + 0.3)} y={BODEN} s={1.02} look="darwin" vonPose="stehen" pose="denken" k={ease(t, aDi, aDi + 0.3)} gefuehl={t > aGi ? "zweifel" : "stolz"} blick={1} />
      </Bild>
      <SourceCard t={t} a={S4 + 0.35} meta="Charles Darwin · 1872" text="Test an sich selbst" top={215} />
    </>
  );
};
const Scheibe: React.FC<{ t: number }> = ({ t }) => {
  const aGl = A("Glasscheibe"), aNi = A("Nicht", { ab: S5 });
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aNi, zoom: 1.08, y: 20 }}>
        <Zoo />
        <g transform={`translate(760 ${BODEN - 90}) scale(1.12)`}><Terrarium t={t} glas={ease(t, aGl - 0.3, aGl) * (1 - 0.4 * ease(t, aNi, aNi + 0.4))} /></g><rect x={450} y={BODEN - 95} width={620} height={100} fill="#8a6e50" stroke={C.ink} strokeWidth={8} />
        <Figur t={t} x={335} y={BODEN} s={1.02} look="darwin" vonPose="denken" pose="huefte" k={ease(t, A("fester"), A("fester") + 0.3)} gefuehl={t > A("fester") ? "wuetend" : "froh"} blick={1} />
      </Bild>
      <Rein t={t} a={aGl} b={A("fester") - 0.1} y={250}><Tafel size={100} style={{ background: "#9fe3ff" }}>dickes Glas</Tafel></Rein>
      <Sprechblase t={t} a={aNi} x={300} y={560} breite={640} text="Ich bleibe stehen!" denken />
    </>
  );
};
const Stoss: React.FC<{ t: number }> = ({ t }) => {
  const aSt = A("stieß"), aSp = A("sprang"), aZw = A("zwei");
  const st = ease(t, aSt + 0.12, aSt + 0.26) * (1 - 0.75 * ease(t, aSp + 0.6, aSp + 1)), sp = ease(t, aSp - 0.05, aSp + 0.4);
  const beben = t > aSt + 0.2 && t < aSt + 0.6 ? Math.sin(t * 90) * 12 * (aSt + 0.6 - t) / 0.4 : 0;
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aSt, zoom: 1.12, x: -20, y: 30, dauer: 0.2 }}>
        <g transform={`translate(${beben + 215 * sp} 0)`}>
          <Zoo />
          <g transform={`translate(760 ${BODEN - 90}) scale(1.12)`}><Terrarium t={t} stoss={st} /></g><rect x={450} y={BODEN - 95} width={620} height={100} fill="#8a6e50" stroke={C.ink} strokeWidth={8} />
          {t > aSt + 0.2 && t < aSp + 0.3 ? <g transform="translate(470 830)" stroke="#fff" strokeWidth={16} strokeLinecap="round">{[150, 180, 210, 120, 240].map((w) => <path key={w} d={`M${Math.cos((w * Math.PI) / 180) * 40} ${Math.sin((w * Math.PI) / 180) * 40} L ${Math.cos((w * Math.PI) / 180) * 120} ${Math.sin((w * Math.PI) / 180) * 120}`} />)}</g> : null}
        </g>
        {sp > 0.9 ? <g transform={`translate(0 ${BODEN - 60})`} stroke={C.ink} strokeWidth={14} strokeLinecap="round"><path d={`M385 0 L ${385 + 262 * ease(t, A("ein"), aZw)} 0 M 385 -26 L 385 26`} />{t > aZw ? <path d="M647 -26 L 647 26" /> : null}</g> : null}
        <Figur t={t} x={335 - 85 * sp} y={BODEN - 190 * Math.sin(Math.PI * sp)} s={1.02} look="darwin" vonPose="huefte" pose="schock" k={ease(t, aSt + 0.2, aSt + 0.35)} gefuehl={t > aSt + 0.2 ? (t < aSp ? "zu" : "schock") : "wuetend"} duck={ease(t, aSt + 0.2, aSt + 0.35) * (1 - ease(t, aSp + 0.3, aSp + 0.6))} blick={1} />
      </Bild>
      <Rein t={t} a={aZw} y={250}><Tafel size={130} style={{ background: C.yellow }}>1 bis 2 Meter!</Tafel></Rein>
    </>
  );
};

// 7 · Warum zuckt man trotzdem?
const Warum: React.FC<{ t: number }> = ({ t }) => {
  const aTr = A("trotzdem");
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aTr, zoom: 1.12, y: -10 }}>
        <Du t={t} x={300} s={1} vonPose="stehen" pose="denken" k={ease(t, S7, S7 + 0.3)} gefuehl="zweifel" blick={0.7} />
        <Figur t={t} x={790} y={BODEN} s={1} look="darwin" richtung={-1} vonPose="stehen" pose="schulter" k={ease(t, aTr - 0.1, aTr + 0.2)} gefuehl="zweifel" />
      </Bild>
      <Rein t={t} a={S7 + 0.05} y={250}><Tafel size={170} style={{ color: C.accent }}>Warum?</Tafel></Rein>
    </>
  );
};
// 8 · Kopf im Schnitt: der Knall nimmt die Abkürzung in den Hirnstamm (dunkle Erklärwelt)
const Innen: React.FC<{ t: number }> = ({ t }) => {
  const aKn = A("Knall"), aKo = A("Kopf"), aAb = A("Abkürzung"), aHi = A("Hirnstamm");
  const kurz = ease(t, aAb - 0.1, aHi - 0.1), alarm = t > aHi - 0.1 ? 0.75 + 0.25 * Math.sin((t - aHi) * 7) : 0;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: C.navyOut }} />
      <Bild2 t={t} a={aHi} zoom={1.14}>
        {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(i * 317) % 1080} cy={200 + ((i * 211) % 1050)} r={5} fill={C.glow} opacity={0.4} />)}
        <g transform={`translate(430 830) scale(${1.28 * pop(t, S8 - 0.2, 190, 16)})`}><KopfSchnitt lang={t > aKo && t < aAb ? 0.01 + (t - aKo) * 0.25 : 0} kurz={kurz} alarm={alarm} /></g>
        {t > aKn - 0.05 ? <g transform={`translate(${1000 - 60 * ease(t, aKn, aKn + 0.2)} 740) scale(${0.42 * pop(t, aKn - 0.05, 240, 13)})`}><Knall /></g> : null}
        {t > aKn + 0.1 ? [0, 1, 2].map((i) => <path key={i} d={`M${800 - i * 55} ${830} q -34 60 0 120`} stroke={C.glow} strokeWidth={14} fill="none" strokeLinecap="round" opacity={t > aKn + 0.1 + i * 0.1 ? 1 : 0} />) : null}
      </Bild2>
      <Rein t={t} a={aAb} b={aHi - 0.15} y={225}><Tafel size={120} style={{ background: C.accent, color: "#fff" }}>Abkürzung!</Tafel></Rein>
      <Rein t={t} a={aHi} y={225}><Tafel size={120} style={{ background: C.red, color: "#fff" }}>Hirnstamm</Tafel></Rein>
    </>
  );
};
/** svg ohne Kulisse, mit einer Kamerafahrt. */
const Bild2: React.FC<{ t: number; a: number; zoom: number; children: React.ReactNode }> = ({ t, a, zoom, children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, transform: `scale(${1 + (zoom - 1) * ease(t, a, a + 0.4)})`, transformOrigin: "400px 930px" }}>{children}</svg>
);

// 9 · Augen zu, Schultern hoch, Kopf runter
const Koerper: React.FC<{ t: number }> = ({ t }) => {
  const aZu = A("zu", { ab: S9 }), aSch = A("Schultern"), aHo = A("hoch"), aRu = A("runter");
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: aRu - 0.1, zoom: 1.12, y: -10 }}>
        <Du t={t} x={540} y={BODEN + 34 * ease(t, aRu - 0.1, aRu + 0.15)} s={1.3} vonPose="stehen" pose="schock" k={ease(t, aHo - 0.15, aHo + 0.1)} gefuehl={t > S9 + 0.1 ? "zu" : "schock"} duck={0.45 * ease(t, aHo - 0.15, aHo + 0.05) + 0.55 * ease(t, aRu - 0.1, aRu + 0.1)} />
        {t > aHo - 0.15 ? [230, 850].map((x) => <path key={x} transform={`translate(${x} ${640 - 40 * ease(t, aHo, aHo + 0.2)})`} opacity={1 - ease(t, aRu - 0.3, aRu)} d="M0 -90 L 70 0 L 28 0 L 28 90 L -28 90 L -28 0 L -70 0 Z" fill="#7dffb0" stroke={C.ink} strokeWidth={10} />) : null}
        {t > aRu - 0.1 ? <path transform={`translate(540 ${420 + 50 * ease(t, aRu - 0.1, aRu + 0.15)}) rotate(180)`} d="M0 -90 L 70 0 L 28 0 L 28 90 L -28 90 L -28 0 L -70 0 Z" fill="#ff8a3d" stroke={C.ink} strokeWidth={10} /> : null}
      </Bild>
      <Rein t={t} a={S9} b={aSch - 0.2} y={215}><Tafel size={120}>1. Augen zu</Tafel></Rein>
      <Rein t={t} a={aSch} b={A("Kopf", 2) - 0.2} y={215}><Tafel size={110}>2. Schultern hoch</Tafel></Rein>
      <Rein t={t} a={A("Kopf", 2)} y={215}><Tafel size={120}>3. Kopf runter</Tafel></Rein>
    </>
  );
};
// 10 · Schneller als eine Zehntelsekunde
const Tempo: React.FC<{ t: number }> = ({ t }) => {
  const aBl = A("Blinzeln"), aWe = A("weniger"), aZe = A("Zehntelsekunde");
  const zu = (a: number) => ease(t, a, a + 0.09) * (1 - ease(t, a + 0.25, a + 0.42));
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aZe, zoom: 1.08, y: 0 }}><g transform={`translate(0 ${110 * ease(t, aWe - 0.1, aWe + 0.3)})`}><AugenGross t={t} zu={Math.max(zu(aBl), zu(aZe + 0.1))} /></g></Bild>
      {t > aWe - 0.05 ? <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><g transform={`translate(540 330) scale(${1.05 * pop(t, aWe - 0.05, 220, 14)})`}><Stoppuhr anteil={0.1} text="0,1 s" /></g></svg> : null}
      <Rein t={t} a={aZe} y={1120}><Tafel size={112} style={{ background: C.yellow }}>unter 0,1 Sek.</Tafel></Rein>
    </>
  );
};

// 11 · Versuch mit Schreckschüssen
const Versuch: React.FC<{ t: number }> = ({ t }) => {
  const aSch = A("Schreckschüssen"), aAn = A("Ansage"), aOh = A("ohne"), aM = A("Mal", { ab: aSch });
  const p = (a: number) => t > a && t < a + 0.55;
  const zuck = Math.max(ease(t, aSch + 0.15, aSch + 0.25) * (1 - ease(t, aSch + 0.8, aSch + 1.1)), ease(t, aAn + 0.25, aAn + 0.33) * (1 - ease(t, aOh - 0.2, aOh)), ease(t, aOh + 0.05, aOh + 0.13));
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aSch, zoom: 1.08, y: -10 }}>
        <Figur t={t} x={215} y={BODEN} s={0.9} look="chef" vonPose="stehen" pose="zeigen" k={ease(t, aSch - 0.1, aSch + 0.1)} gefuehl={t > aOh ? "lachen" : "froh"} spricht={t > aM && t < aAn + 0.2} blick={1} />
        <g transform={`translate(500 ${BODEN})`}><Startknopf s={0.7} text="PENG" druck={p(aSch + 0.1) || p(aAn + 0.2) || p(aOh) ? 1 : 0} /></g>
        <Figur t={t} x={840} y={BODEN - 40 * zuck} s={0.95} look="freundin" richtung={-1} vonPose="stehen" pose="schock" k={zuck} gefuehl={zuck > 0.3 ? "zu" : t > aM ? "zweifel" : "froh"} duck={zuck} />
        {[aSch + 0.15, aAn + 0.25, aOh + 0.05].map((a, i) => p(a) ? <g key={i} transform={`translate(520 ${700}) scale(${0.72 * pop(t, a - 0.03, 260, 14)})`}><Knall /></g> : null)}
      </Bild>
      <SourceCard t={t} a={S11 + 0.4} b={aM - 0.25} meta="Ekman, Friesen & Simons · 1985" text="Test mit Schreckschüssen" top={215} />
      <Rein t={t} a={aM} b={aOh - 0.25} y={250}><Tafel size={110} style={{ background: C.yellow }}>mit Ansage</Tafel></Rein>
      <Rein t={t} a={aOh - 0.05} y={250}><Tafel size={110} style={{ background: C.red, color: "#fff" }}>ohne Ansage</Tafel></Rein>
    </>
  );
};
// 12 · Fazit: Reflex, kein Gefühl
const Fazit: React.FC<{ t: number }> = ({ t }) => {
  const aRe = A("Reflex"), aGe = A("Gefühl"), aZu = A("Zucken");
  const zuck = ease(t, aZu, aZu + 0.08) * (1 - ease(t, aZu + 0.4, aZu + 0.7));
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: aRe, zoom: 1.08, y: -10 }}>
        <Du t={t} x={540} s={0.95} vonPose={t > aRe ? "stehen" : "stehen"} pose={t > aRe ? "schulter" : "schock"} k={t > aRe ? ease(t, aRe, aRe + 0.25) : zuck} gefuehl={zuck > 0.3 ? "zu" : t > aRe ? "froh" : "zweifel"} duck={zuck} />
      </Bild>
      <Rein t={t} a={aRe} y={235}><Tafel size={150} style={{ background: C.green, color: "#fff" }}>REFLEX</Tafel></Rein>
      <Rein t={t} a={aGe} y={440}><Tafel size={110} style={{ color: C.muted }}><span style={{ textDecoration: "line-through", textDecorationColor: C.red, textDecorationThickness: 14 }}>Gefühl</span></Tafel></Rein>
    </>
  );
};
// 13 · Der Reflex als Leibwächter für Augen und Nacken
const Job: React.FC<{ t: number }> = ({ t }) => {
  const aJo = A("Job"), aSc = A("schützt"), aAu = A("Augen", 2), aNa = A("Nacken");
  const zeiger = (a: number, x: number, y: number, tx: string, zx: number, zy: number) => t > a - 0.05 ? <g opacity={ease(t, a - 0.05, a + 0.05)}><path d={`M${x} ${y} L ${zx} ${zy}`} stroke={C.ink} strokeWidth={24} strokeLinecap="round" /><path d={`M${x} ${y} L ${zx} ${zy}`} stroke="#ffd23f" strokeWidth={12} strokeLinecap="round" /><circle cx={zx} cy={zy} r={18} fill="#ffd23f" stroke={C.ink} strokeWidth={6} />
    <g transform={`translate(${x} ${y}) scale(${pop(t, a - 0.05, 240, 12)})`}><rect x={-155} y={-62} width={310} height={124} rx={24} fill="#fff" stroke={C.ink} strokeWidth={8} /><text y={26} textAnchor="middle" fontSize={76} fontWeight={900} fontFamily={HEAD} fill={C.ink}>{tx}</text></g></g> : null;
  return (
    <>
      <Bild t={t} kulisse="strasse" kamera={{ a: aSc, zoom: 1.07, y: 0 }}>
        <Du t={t} x={400} s={1.12} vonPose="stehen" pose="huefte" k={ease(t, aSc, aSc + 0.3)} gefuehl={t > aSc ? "stolz" : "froh"} />
        <g transform={`translate(${1300 - 510 * ease(t, S13 - 0.1, S13 + 0.45)} ${BODEN - 230})`}><Schutzschild s={1.35 + 0.15 * pop(t, aSc, 220, 12)} />{t < 0 ? null : <g><path d="M-90 235 L -90 270 M 90 235 L 90 270" stroke={C.ink} strokeWidth={26} strokeLinecap="round" /></g>}</g>
        {zeiger(aAu, 220, 420, "Augen", 372, 712)}{zeiger(aNa, 760, 520, "Nacken", 470, 808)}
      </Bild>
      <Rein t={t} a={aJo} b={aAu - 0.25} y={250}><Tafel size={120} style={{ background: C.yellow }}>Job: Schutz</Tafel></Rein>
    </>
  );
};
// 14 · Kein Angsthase
const Mut: React.FC<{ t: number }> = ({ t }) => {
  const aKe = A("kein", { ab: S14 }), aAn = A("Angsthase");
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aAn, zoom: 1.08, y: -10 }}>
        <Silvester /><Himmel t={t} l={[[S14, 300, 330], [S14 + 0.9, 780, 400]]} />
        <Du t={t} x={280} s={1} vonPose="stehen" pose="huefte" k={ease(t, aKe, aKe + 0.3)} gefuehl={t > aAn ? "stolz" : "zweifel"} blick={1} />
        <Auf t={t} a={S14 + 0.25} x={760} y={BODEN} s={1.25}><Hase t={t} /></Auf>
        {t > aAn - 0.05 ? <g stroke={C.ink} strokeLinecap="round" transform={`translate(760 ${BODEN - 300}) scale(${pop(t, aAn - 0.05, 260, 13)})`}>{[[C.ink, 74], [C.red, 50]].map(([f, b]) => <path key={f} d="M-210 -240 L 210 240 M 210 -240 L -210 240" stroke={f as string} strokeWidth={b as number} />)}</g> : null}
      </Bild>
      <Rein t={t} a={aKe} y={240}><Tafel size={110}>Kein Angsthase!</Tafel></Rein>
    </>
  );
};
const Schutz: React.FC<{ t: number }> = ({ t }) => {
  const aPa = A("passt"), k = pop(t, aPa, 190, 15);
  return (
    <Bild t={t} kulisse="leer" kamera={{ a: aPa, zoom: 1.12, y: -10 }}>
      <Silvester /><Himmel t={t} l={[[S14B - 0.2, 200, 420], [aPa, 860, 330], [aPa + 0.5, 330, 280]]} />
      {t > aPa ? <g><ellipse cx={540} cy={880} rx={400 * k} ry={500 * k} fill="#00c2ff" opacity={0.28} /><ellipse cx={540} cy={880} rx={400 * k} ry={500 * k} fill="none" stroke="#9fe3ff" strokeWidth={18} /></g> : null}
      <Du t={t} x={540} s={1.12} vonPose="huefte" pose="jubeln" k={ease(t, aPa, aPa + 0.3)} gefuehl="lachen" />
      <Auf t={t} a={A("dich")} x={840} y={1130} s={0.8} rot={8}><Schutzschild /></Auf>
    </Bild>
  );
};
// 15 · Kommentarfrage
const Frage: React.FC<{ t: number }> = ({ t }) => {
  const aGe = A("gezuckt"), aJa = A("Ja"), aNe = A("Nein");
  const schild = (a: number, x: number, txt: string, f: string) => <Auf t={t} a={a} x={x} y={600} rot={x < 540 ? -5 : 5}><rect x={-14} y={100} width={28} height={250} fill="#b48a5a" stroke={C.ink} strokeWidth={7} /><rect x={-195} y={-130} width={390} height={250} rx={30} fill={f} stroke={C.ink} strokeWidth={12} /><text y={54} textAnchor="middle" fontSize={170} fontWeight={900} fontFamily={HEAD} fill="#fff" stroke={C.ink} strokeWidth={14} paintOrder="stroke">{txt}</text></Auf>;
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aGe, zoom: 1.07, y: -10 }}>
        {schild(aJa, 290, "JA", C.accent)}{schild(aNe, 790, "NEIN", "#00a6d6")}
        <Du t={t} x={290} s={0.8} vonPose="zeigen" pose="jubeln" k={ease(t, aJa, aJa + 0.25)} gefuehl="lachen" spricht={t < aJa} />
        <Figur t={t} x={790} y={BODEN} s={0.8} look="freundin" richtung={-1} vonPose="denken" pose="huefte" k={ease(t, aNe, aNe + 0.25)} gefuehl={t > aNe ? "stolz" : "zweifel"} />
      </Bild>
      <Rein t={t} a={aGe - 0.1} y={235}><Tafel size={124} style={{ background: C.yellow }}>Gezuckt?</Tafel></Rein>
      <Rein t={t} a={A("Kommentare")} y={1150}><Tafel size={70} style={{ background: C.accent, color: "#fff" }}>Ab in die Kommentare</Tafel></Rein>
    </>
  );
};
// 16 · Schlussbild = Hook-Bild: derselbe Böller, jetzt gelassen
const Schluss: React.FC<{ t: number }> = ({ t }) => (
  <Bild t={t} kulisse="leer" kamera={{ a: A("Alltagspsychologie"), zoom: 1.12, y: -10 }}>
    <Silvester /><Feuerwerk t={t} a={A("mehr")} x={480} y={520} r={420} farbe="#ff3d7f" /><Himmel t={t} l={[[FOLG, 240, 420], [FOLG + 0.5, 860, 400], [FOLG + 1.1, 380, 480], [FOLG + 1.7, 760, 330], [FOLG + 2.3, 250, 400]]} />
    <Du t={t} x={250} s={0.92} vonPose="stehen" pose="jubeln" k={ease(t, FOLG + 0.2, FOLG + 0.5)} gefuehl="lachen" blick={1} />
    <g transform={`translate(710 ${BODEN})`}><Boeller t={t} s={1.12} lunte={1} gesicht brennt={t > FOLG + 0.6} /></g>
  </Bild>
);

const STOSS = [0.26, A("Nase"), A("zuckst"), A("blinzeln"), DREI, ZWEI, A("Geblinzelt"), A("bester"), A("Giftschlange"), A("Glasscheibe"), A("zurückweichen"), A("zwei"), A("Abkürzung"), A("Hirnstamm"), A("zu", { ab: S9 }), A("hoch"), A("runter"), A("Zehntelsekunde"), A("Schreckschüssen"), A("ohne"), A("Reflex"), A("Gefühl"), A("Job"), A("Nacken"), A("Angsthase"), A("passt"), A("gezuckt"), A("Nein"), FOLG];
const stoss = (t: number) => STOSS.reduce((m, a) => Math.max(m, t < a ? 0 : t < a + 0.12 ? (t - a) / 0.12 : Math.max(0, 1 - (t - a - 0.12) / 0.5)), 0);

const TEILE: [number, React.FC<{ t: number }>][] = [
  [0, Hook], [S2, Wette], [S2B, Starren], [STILLE + 0.2, Zaehlen], [S3, Ertappt], [S3B, Gesellschaft], [S4, Schlange], [S5, Scheibe], [S6, Stoss], [S7, Warum], [S8, Innen],
  [S9, Koerper], [S10, Tempo], [S11, Versuch], [S12, Fazit], [S13, Job], [S14, Mut], [S14B, Schutz], [S15, Frage], [FOLG, Schluss], [9999, () => null],
];

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = stoss(t);
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.04 * k}) translateY(${-10 * k}px)`, transformOrigin: "50% 40%" }}>
        {TEILE.slice(0, -1).map(([a, Inhalt], i) => <Teil key={i} t={t} a={a} b={TEILE[i + 1][0]}><Inhalt t={t} /></Teil>)}
      </div>
      <EndCard t={t} a={FOLG + 0.4} top={215} />
      <Captions t={t} chunks={CHUNKS} />
    </Stage>
  );
};
