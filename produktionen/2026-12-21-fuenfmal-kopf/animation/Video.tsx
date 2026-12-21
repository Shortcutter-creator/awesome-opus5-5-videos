// Video „Fünfmal Kopf“ – Spielerfehlschluss-Rätsel mit Countdown. Aufbau wie Gewinner Schläger-Ball / Drei Türen (Hook mit 5-s-Limit, Countdown, Falsch, Nachrechnen, Auflösung, Beleg, Bonus).
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  C, Captions, Chip, EndCard, FPS, HEAD, MONO, SourceCard, Stage, Stamp,
  at, clamp, countUp, ease, endOf, makeChunks, pop, rgba, type Voice,
} from "../../basis/lib";
import { Figur, Sprechblase } from "../../basis/figuren";
import { BODEN, Muenze, Roulette, Szene as Bild } from "../../basis/kulissen";
import { FigHost } from "../../basis/personen";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
const E = (w: string, n: number | { ab: number } = 1) => endOf(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 2.0) * FPS);

// Szenengrenzen (Satzanfänge)
const S2 = A("Worauf");
const S3 = A("Die", 1);
const S4 = A("Dein");
const CD = E("Zahl", 1) + 0.25; // Countdown nach „Kopf oder Zahl?“
const S5 = A("Zahl", 2);
const S6 = A("die", 2); // „Die Münze hat kein Gedächtnis.“
const S7 = A("Klar");
const S8 = A("richtige");
const S9 = A("1913");
const S10 = A("Bonusfrage");
const FOLG = A("Folg");

// Mathe-Prüfblock: alle 64 Folgen aus 6 Würfen durchzählen.
const FOLGEN = Array.from({ length: 64 }, (_, n) => Array.from({ length: 6 }, (_, i) => (n >> i) & 1)); // 1 = Kopf
const sechsKopf = FOLGEN.filter((f) => f.every((x) => x === 1)).length;
const nachFuenf = FOLGEN.filter((f) => f.slice(0, 5).every((x) => x === 1));
const kopfDanach = nachFuenf.filter((f) => f[5] === 1).length;
if (sechsKopf !== 1 || nachFuenf.length !== 2 || kopfDanach !== 1) throw new Error("Münz-Rechnung stimmt nicht");
// Bonus: KKKK und KZKZ sind als genaue Folgen gleich wahrscheinlich (je 1 von 16) – nicht aufgelöst.
const VIER = Array.from({ length: 16 }, (_, n) => Array.from({ length: 4 }, (_, i) => (n >> i) & 1).join(""));
if (VIER.filter((f) => f === "1111").length !== 1 || VIER.filter((f) => f === "1010").length !== 1) throw new Error("Bonus-Rechnung stimmt nicht");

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
      <Gross size={250} farbe={C.ink} style={{ transform: `scale(${knall(t, a)})`, WebkitTextStroke: `10px #fff` }}>?</Gross>
    </div>
  ) : null;

/** Münzwurf: ab `a` dreht sich die Münze `dauer` s lang hoch und landet auf `kopf`. */
const Wurf: React.FC<{ t: number; a: number; x: number; y: number; s?: number; kopf?: boolean; dauer?: number; hoehe?: number }> = ({ t, a, x, y, s = 1, kopf = true, dauer = 0.5, hoehe = 220 }) => {
  const p = t < a ? 1 : Math.min(1, (t - a) / dauer);
  const flug = t < a ? 0 : Math.sin(Math.PI * p);
  const flip = t < a || p >= 1 ? 0 : (p * 4) % 1;
  return <g transform={`translate(${x} ${y - hoehe * flug})`}><Muenze s={s} kopf={kopf} flip={flip} /></g>;
};
/** Strichliste aus kleinen Münzen (HTML über der Szene). */
const Reihe: React.FC<{ t: number; zeiten: number[]; y: number; grau?: number; size?: number; luecke?: number; zeichen?: string[] }> = ({ t, zeiten, y, grau = 0, size = 128, luecke = -1, zeichen }) => (
  <Mitte y={y} style={{ gap: 18 }}>
    {zeiten.map((a, i) => {
      const sc = pop(t, a - 0.05, 260, 12);
      if (sc <= 0.01) return null;
      const z = zeichen ? zeichen[i] : "K";
      const leer = i === luecke;
      return (
        <div key={i} style={{ width: size, height: size, borderRadius: size, background: leer ? "#fff" : z === "K" ? "#f2c14e" : "#9fd8b0", border: `6px ${leer ? "dashed" : "solid"} ${C.ink}`, boxShadow: `5px 5px 0 ${C.ink}`,
          display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${sc})`, opacity: leer ? 1 : 1 - 0.6 * grau,
          fontFamily: HEAD, fontWeight: 900, fontSize: size * 0.56, color: C.ink }}>{leer ? "?" : z}</div>
      );
    })}
  </Mitte>
);

const KOPF_ZEITEN = () => [A("Kopf", 2), A("Kopf", 3), A("Kopf", 4), A("Kopf", 5), A("Kopf", 6)];

// ---------------------------------------------------------------------------
// 1 · Hook: Münze wirbelt, fünfmal Kopf, „5 Sekunden!“
// ---------------------------------------------------------------------------
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const a5 = A("5");
  const aHi = A("hintereinander", 1);
  const zeiten = [0, 0.18, 0.36, 0.54, 0.72].map((d) => aHi + d);
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: a5, zoom: 1.08, y: -30 }}>
        <Wurf t={t} a={0} x={540} y={720} s={1.2} dauer={aHi + 0.4} hoehe={200} />
        <Figur t={t} x={200} y={BODEN} s={0.95} look="du" vonPose="zeigen" pose="schock" k={ease(t, a5, a5 + 0.3)} gefuehl={t > a5 ? "schock" : "zweifel"} />
        <Figur t={t} x={880} y={BODEN} s={0.95} look="kumpel" richtung={-1} pose="jubeln" gefuehl="lachen" />
      </Bild>
      <Mitte y={270} style={{ transform: `scale(${knall(t, 0.05)})` }}><Tafel size={104}>5× Kopf!</Tafel></Mitte>
      <Reihe t={t} zeiten={zeiten} y={430} size={110} />
      {t > a5 - 0.05 ? (
        <Mitte y={1110} style={{ transform: `scale(${knall(t, a5 - 0.05)})` }}>
          <Gross size={110} farbe={C.red} style={{ WebkitTextStroke: `4px #fff` }}>5 Sekunden!</Gross>
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 2 · „Die meisten liegen hier falsch!“ – Spielleiter + Studie
// ---------------------------------------------------------------------------
const Meisten: React.FC<{ t: number }> = ({ t }) => {
  const aF = A("falsch", 1);
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: aF, zoom: 1.1, x: 60, y: -40 }}>
        <Figur t={t} x={320} y={BODEN} s={1.05} look="du" vonPose="huefte" pose="schock" k={ease(t, aF, aF + 0.3)} gefuehl={t > aF ? "schock" : "stolz"} />
        <FigHost x={760} y={BODEN} s={1.5} blick={-0.5} greif={ease(t, aF - 0.2, aF + 0.2)} atem={Math.sin(t * 3)} />
      </Bild>
      <SourceCard t={t} a={S3 + 0.05} meta="TVERSKY & KAHNEMAN · 1974" text="Nach einer langen Serie halten die meisten das Gegenteil für „fällig“." top={270} />
      {t > aF - 0.05 ? <Stamp t={t} a={aF} text="FALSCH!" x={540} y={640} size={120} rot={-7} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 3 · Das Rätsel: Kumpel wirft fünfmal Kopf, dann der sechste Wurf
// ---------------------------------------------------------------------------
const Raetsel: React.FC<{ t: number }> = ({ t }) => {
  const aKu = A("Kumpel"), aMu = A("Münze", 1), K = KOPF_ZEITEN(), aSe = A("sechstes"), aK7 = A("Kopf", 7), aZ = A("Zahl", 1);
  // welcher Wurf läuft gerade
  const letzter = K.filter((a) => t >= a - 0.45).pop();
  const wurfA = t >= aSe ? aSe : letzter !== undefined ? letzter - 0.45 : -9;
  const sechster = t >= aSe;
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aSe, zoom: 1.08, y: -40 }}>
        <Figur t={t} x={260} y={BODEN} s={1.05} look="du" vonPose="stehen" pose={t > aK7 ? "denken" : "halten"} k={ease(t, aK7, aK7 + 0.3)} gefuehl={t > K[4] ? "schock" : t > aK7 ? "zweifel" : "neutral"} />
        <Figur t={t} x={800} y={BODEN} s={1.05} look="kumpel" richtung={-1} vonPose="stehen" pose={t > aMu ? "zeigen" : "winken"} k={ease(t, aMu, aMu + 0.3)} gefuehl="lachen" spricht={t > S4 && t < A("Kopf", 2)} />
        {t > aMu - 0.1 ? (sechster
          ? <Wurf t={t} a={aSe} x={540} y={860} s={1.2} dauer={(aZ + 0.4) - aSe} hoehe={300} />
          : <Wurf t={t} a={wurfA} x={540} y={860} s={1.2} dauer={0.45} hoehe={240} />) : null}
      </Bild>
      <Rein t={t} a={aKu} b={K[0] - 0.1} y={280}><Tafel size={84}>Ganz normale Münze</Tafel></Rein>
      <Reihe t={t} zeiten={K} y={290} size={120} luecke={-1} />
      {t > aSe - 0.05 ? <Reihe t={t} zeiten={[...K, aSe]} y={290} size={120} luecke={5} /> : null}
      {t > aK7 - 0.05 ? (
        <Mitte y={460} style={{ transform: `scale(${pop(t, aK7 - 0.05, 240, 12)})` }}>
          <Tafel size={86}><span style={{ color: "#c9962e" }}>Kopf</span> oder {t > aZ - 0.05 ? <span style={{ color: C.green }}>Zahl</span> : "…"}?</Tafel>
        </Mitte>
      ) : null}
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
      <Mitte y={1130}><Tafel size={70}>Wurf 6: <span style={{ color: "#c9962e" }}>Kopf</span> oder <span style={{ color: C.green }}>Zahl</span>?</Tafel></Mitte>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 5 · Die Bauch-Antwort: „Zahl ist jetzt dran!“ → Falsch
// ---------------------------------------------------------------------------
const Falsch: React.FC<{ t: number }> = ({ t }) => {
  const aF = A("Falsch", 2), aDr = A("dran");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aF, zoom: 1.1, y: -60 }}>
        <Figur t={t} x={300} y={BODEN} s={1.1} look="du" vonPose="huefte" pose={t > aF ? "schock" : "zeigen"} k={ease(t, t > aF ? aF : S5, (t > aF ? aF : S5) + 0.3)} gefuehl={t > aF ? "schock" : "stolz"} spricht={t < aF} />
        <Figur t={t} x={800} y={BODEN} s={1.05} look="kumpel" richtung={-1} vonPose="schulter" pose="jubeln" k={ease(t, aF, aF + 0.3)} gefuehl={t > aF ? "lachen" : "zweifel"} />
      </Bild>
      <Sprechblase t={t} a={S5} b={aF - 0.05} x={330} y={520} text="Zahl ist dran!" breite={420} />
      {t > aDr - 0.05 && t < aF ? <Mitte y={300} style={{ transform: `scale(${pop(t, aDr - 0.05, 240, 12)})` }}><Chip text="Bauchgefühl" bg={C.muted} size={60} /></Mitte> : null}
      {t > aF - 0.05 ? <Stamp t={t} a={aF} text="FALSCH" x={540} y={380} size={140} rot={-8} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 6 · Mechanik: Die Münze hat kein Gedächtnis, jeder Wurf 50:50
// ---------------------------------------------------------------------------
const Mechanik: React.FC<{ t: number }> = ({ t }) => {
  const aGe = A("Gedächtnis"), aVo = A("Gedächtnis") + 0.35, aJe = A("Jeder"), aF1 = A("fünfzig", 1), aF2 = A("fünfzig", 2);
  const grau = ease(t, aVo, aVo + 0.4);
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aJe, zoom: 1.05, y: -20 }}>
        <g transform={`translate(540 ${900 - 20 * Math.sin(t * 2)})`}><Muenze s={1.5} kopf flip={t > aJe ? ((t - aJe) * 2) % 1 * (t < aJe + 0.5 ? 1 : 0) : 0} /></g>
        <Figur t={t} x={170} y={BODEN} s={0.9} look="du" vonPose="schock" pose={t > aGe ? "denken" : "schock"} k={ease(t, aGe, aGe + 0.3)} gefuehl={t > aF2 ? "froh" : "zweifel"} />
      </Bild>
      <Reihe t={t} zeiten={[S6 - 0.2, S6 - 0.2, S6 - 0.2, S6 - 0.2, S6 - 0.2]} y={290} size={110} grau={grau} />
      {t > aVo - 0.05 && t < aJe ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M210 350 L 870 350" stroke={C.red} strokeWidth={18} strokeLinecap="round" strokeDasharray={`${660 * ease(t, aVo, aVo + 0.35)} 700`} />
        </svg>
      ) : null}
      <Rein t={t} a={aGe} b={aJe - 0.1} y={480}><Tafel size={80}>Kein <span style={{ color: C.red }}>Gedächtnis</span></Tafel></Rein>
      {t > aF1 - 0.05 ? (
        <Mitte y={470} style={{ gap: 40 }}>
          <div style={{ transform: `scale(${pop(t, aF1 - 0.05, 240, 12)})` }}><Tafel size={72}><span style={{ color: "#c9962e" }}>Kopf</span> 50 %</Tafel></div>
          {t > aF2 - 0.05 ? <div style={{ transform: `scale(${pop(t, aF2 - 0.05, 240, 12)})` }}><Tafel size={72}><span style={{ color: C.green }}>Zahl</span> 50 %</Tafel></div> : null}
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 7 · Selten ist nicht fällig: 1 von 64, aber nur noch ein Wurf offen
// ---------------------------------------------------------------------------
const Selten: React.FC<{ t: number }> = ({ t }) => {
  const aSe = A("selten"), a64 = A("64"), aAb = A("Aber"), aOf = A("Offen"), aEi = A("einer");
  const gitter = t < aAb + 0.1;
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aOf, zoom: 1.06, y: -30 }}>
        <Figur t={t} x={540} y={BODEN} s={0.9} look="du" vonPose="denken" pose={t > aOf ? "zeigen" : "denken"} k={ease(t, aOf, aOf + 0.3)} gefuehl={t > aOf ? "froh" : "zweifel"} />
      </Bild>
      {gitter ? (
        <>
          <Rein t={t} a={aSe} y={260}><Tafel size={76}>6× Kopf: <span style={{ color: C.red }}>selten</span></Tafel></Rein>
          {t > a64 - 0.4 ? (
            <div style={{ position: "absolute", left: 220, top: 400, width: 640, display: "flex", flexWrap: "wrap", gap: 8, opacity: 1 - ease(t, aAb - 0.15, aAb + 0.1) }}>
              {Array.from({ length: 64 }, (_, i) => (
                <div key={i} style={{ width: 72, height: 46, borderRadius: 10, border: `4px solid ${C.ink}`, background: i === 0 ? C.red : "#fff", transform: `scale(${pop(t, a64 - 0.4 + (i % 8 + Math.floor(i / 8)) * 0.025, 260, 13)})` }} />
              ))}
            </div>
          ) : null}
          {t > a64 - 0.05 ? <Mitte y={860} style={{ transform: `scale(${knall(t, a64 - 0.05)})` }}><Chip text={`1 von ${Math.round(countUp(t, a64 - 0.05, a64 + 0.5, 64))}`} bg={C.red} size={64} /></Mitte> : null}
        </>
      ) : (
        <>
          <Reihe t={t} zeiten={[aAb, aAb + 0.1, aAb + 0.2, aAb + 0.3, aAb + 0.4, aOf]} y={300} size={120} luecke={t > aOf - 0.05 ? 5 : -1} grau={ease(t, aOf, aOf + 0.3) * 0.5} />
          <Rein t={t} a={aAb + 0.2} b={aOf - 0.1} y={480}><Tafel size={80}>5 Würfe: <span style={{ color: C.muted }}>vorbei</span></Tafel></Rein>
          <Rein t={t} a={aOf} y={480}><Tafel size={80}>Offen: <span style={{ color: C.accent }}>{t > aEi - 0.05 ? "nur 1 Wurf" : "…"}</span></Tafel></Rein>
        </>
      )}
    </>
  );
};

// ---------------------------------------------------------------------------
// 8 · Auflösung: Egal! 50:50
// ---------------------------------------------------------------------------
const Aufloesung: React.FC<{ t: number }> = ({ t }) => {
  const aEg = A("Egal"), aGl = A("gleich");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aEg, zoom: 1.08, y: -40 }}>
        <Wurf t={t} a={aEg - 0.1} x={540} y={740} s={1.2} kopf={false} dauer={0.7} hoehe={260} />
        <Figur t={t} x={200} y={BODEN} s={0.95} look="du" vonPose="denken" pose={t > aEg ? "jubeln" : "denken"} k={ease(t, aEg, aEg + 0.3)} gefuehl={t > aEg ? "lachen" : "zweifel"} />
        <Figur t={t} x={880} y={BODEN} s={0.95} look="kumpel" richtung={-1} vonPose="stehen" pose={t > aEg ? "schulter" : "stehen"} k={ease(t, aEg, aEg + 0.3)} gefuehl="zweifel" />
      </Bild>
      <Mitte y={270}><Tafel size={80}>Die richtige Antwort:</Tafel></Mitte>
      {t > aEg - 0.05 ? <Stamp t={t} a={aEg} text="EGAL!" x={540} y={470} size={150} rot={-6} farbe={C.green} /> : null}
      {t > aGl - 0.05 ? <Mitte y={1150} style={{ transform: `scale(${knall(t, aGl - 0.05)})` }}><Chip text="immer 50 : 50" bg={C.green} size={60} /></Mitte> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 9 · Beleg: Monte Carlo 1913, 26-mal Schwarz
// ---------------------------------------------------------------------------
const Beleg: React.FC<{ t: number }> = ({ t }) => {
  const aMo = A("Monte"), aRo = A("Roulette"), a26 = A("26-mal"), aSc = A("Schwarz"), aRot = A("Rot"), aVe = A("verloren");
  const kessel = t < aSc + 0.6 ? (t - S9) * 220 : (aSc + 0.6 - S9) * 220;
  const kugel = t < aSc - 0.05 ? -(t - S9) * 400 : kessel + 30; // ab „Schwarz“ liegt die Kugel in Fach 1 (schwarz) und dreht mit
  return (
    <>
      <Bild t={t} kulisse="kasino" kamera={{ a: aSc, zoom: 1.06, y: -30 }}>
        <g transform={`translate(540 ${t > aRo - 0.1 ? 900 : 1500 - 600 * ease(t, S9, aRo)})`}><Roulette s={1.15} dreh={kessel} kugel={kugel} /></g>
        <Figur t={t} x={150} y={BODEN} s={0.85} look="du" vonPose="stehen" pose={t > aVe ? "schock" : t > aRot ? "jubeln" : "stehen"} k={ease(t, t > aVe ? aVe : aRot, (t > aVe ? aVe : aRot) + 0.3)} gefuehl={t > aVe ? "traurig" : t > aRot ? "froh" : "neutral"} />
        <Figur t={t} x={930} y={BODEN} s={0.85} look="chef" richtung={-1} vonPose="stehen" pose={t > aVe ? "schock" : t > aRot ? "zeigen" : "stehen"} k={ease(t, t > aVe ? aVe : aRot, (t > aVe ? aVe : aRot) + 0.3)} gefuehl={t > aVe ? "wuetend" : "stolz"} />
      </Bild>
      <SourceCard t={t} a={aMo} b={a26 - 0.1} meta="MONTE CARLO · 1913" text="Roulette im Kasino von Monte Carlo" top={270} />
      {t > a26 - 0.05 && t < aRot ? (
        <Mitte y={280} style={{ transform: `scale(${pop(t, a26 - 0.05, 240, 12)})` }}>
          <div style={{ background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 24, padding: "6px 34px", boxShadow: `8px 8px 0 ${C.ink}`, textAlign: "center" }}>
            <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 130, lineHeight: 1, color: C.ink }}>{Math.round(countUp(t, a26 - 0.05, a26 + 0.6, 26))}×</div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, letterSpacing: 4, color: C.ink }}>{t > aSc - 0.05 ? "SCHWARZ HINTEREINANDER" : "HINTEREINANDER"}</div>
          </div>
        </Mitte>
      ) : null}
      {t > aRot - 0.05 ? [0, 1, 2].map((i) => (
        <Sprechblase key={i} t={t} a={aRot + i * 0.2} b={aVe - 0.05} x={[260, 800, 540][i]} y={[360, 400, 250][i]} text="Rot ist dran!" breite={330} links={i === 1} />
      )) : null}
      {t > aVe - 0.05 ? <Stamp t={t} a={aVe} text="VERLOREN!" x={540} y={400} size={120} rot={-6} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 10 · Bonusfrage: KKKK oder KZKZ?
// ---------------------------------------------------------------------------
const Bonus: React.FC<{ t: number }> = ({ t }) => {
  const aWa = A("wahrscheinlicher"), aOd = A("oder", { ab: S10 }), aK = FOLG - 1.0;
  const k1 = [A("Kopf", { ab: S10 })];
  const ws = WD.filter((w) => w.s >= aWa && w.s < FOLG && /^(kopf|zahl)/i.test(w.w)).map((w) => w.s);
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aOd, zoom: 1.04, y: -20 }}>
        <Figur t={t} x={540} y={BODEN} s={0.8} look="du" vonPose="stehen" pose="denken" k={ease(t, S10, S10 + 0.3)} gefuehl={t > aOd ? "zweifel" : "neutral"} />
      </Bild>
      <Mitte y={250} style={{ transform: `scale(${pop(t, S10 - 0.05, 220, 13)})` }}><Chip text="Bonusfrage" bg={C.accent} size={60} /></Mitte>
      {ws.length >= 8 ? (
        <>
          <Reihe t={t} zeiten={ws.slice(0, 4)} y={420} size={120} />
          {t > aOd - 0.05 ? <Mitte y={570} style={{ transform: `scale(${pop(t, aOd - 0.05, 240, 12)})` }}><Gross size={70}>oder</Gross></Mitte> : null}
          <Reihe t={t} zeiten={ws.slice(4, 8)} y={670} size={120} zeichen={["K", "Z", "K", "Z"]} />
        </>
      ) : <Reihe t={t} zeiten={k1} y={420} size={120} />}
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
    <Bild t={t} kulisse="wohnzimmer">
      <g transform="translate(540 720)"><Muenze s={1.2} kopf /></g>
      <Figur t={t} x={200} y={BODEN} s={0.95} look="du" pose="zeigen" gefuehl="lachen" />
      <Figur t={t} x={880} y={BODEN} s={0.95} look="kumpel" richtung={-1} pose="schulter" gefuehl="zweifel" />
    </Bild>
    <Mitte y={270}><Tafel size={92}>Wurf 6: <span style={{ color: C.green }}>50 : 50</span></Tafel></Mitte>
  </>
);

// ---------------------------------------------------------------------------
const STOSS = [A("5"), A("falsch", 1), A("Kopf", 6), A("Zahl", 1), A("Falsch", 2), A("fünfzig", 2), A("64"), A("Egal"), A("Schwarz"), A("verloren")];
const stoss = (t: number) => STOSS.reduce((m, a) => Math.max(m, t < a ? 0 : t < a + 0.12 ? (t - a) / 0.12 : Math.max(0, 1 - (t - a - 0.12) / 0.5)), 0);

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = stoss(t);
  const cdEnde = CD + 5;
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.04 * k}) translateY(${-10 * k}px)`, transformOrigin: "50% 40%" }}>
        <Teil t={t} a={0} b={S3}><Hook t={t} /></Teil>
        <Teil t={t} a={S3} b={S4}><Meisten t={t} /></Teil>
        <Teil t={t} a={S4} b={CD}><Raetsel t={t} /></Teil>
        <Teil t={t} a={CD} b={Math.min(cdEnde, S5)}><Countdown t={t} /></Teil>
        <Teil t={t} a={S5} b={S6}><Falsch t={t} /></Teil>
        <Teil t={t} a={S6} b={S7}><Mechanik t={t} /></Teil>
        <Teil t={t} a={S7} b={S8}><Selten t={t} /></Teil>
        <Teil t={t} a={S8} b={S9}><Aufloesung t={t} /></Teil>
        <Teil t={t} a={S9} b={S10}><Beleg t={t} /></Teil>
        <Teil t={t} a={S10} b={FOLG}><Bonus t={t} /></Teil>
        <Teil t={t} a={FOLG} b={9999}><Schluss t={t} /></Teil>
      </div>
      <EndCard t={t} a={FOLG + 0.2} top={1170} />
      {t < CD || t > cdEnde ? <Captions t={t} chunks={CHUNKS} /> : null}
    </Stage>
  );
};
