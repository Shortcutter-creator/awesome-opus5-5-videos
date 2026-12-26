// Video „Geburtstagsrätsel“ – Geburtstagsparadoxon als Partywette. Aufbau wie Gewinner-Format Rätsel (Hook mit 5-s-Limit, Countdown, Falsch, Nachrechnen, Auflösung, Beleg, Bonus).
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  C, Captions, Chip, EndCard, FPS, HEAD, MONO, SourceCard, Stage, Stamp,
  at, clamp, countUp, de, ease, endOf, makeChunks, pop, rgba, type Voice,
} from "../../basis/lib";
import { Figur, Sprechblase, type Look } from "../../basis/figuren";
import { BODEN, Essen, Fussball, Gast, Geldschein, Lichterkette, SofaVorn, Stadion, Szene as Bild, Trikot, Wimpel } from "../../basis/kulissen";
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
const S3 = A("Auf");
const CD = E("nein") + 0.25; // Countdown nach „Ja oder nein?“
const S5 = A("365");
const S6 = A("vergleichst") - 0.18;
const S7 = A("Und", { ab: A("Paare") });
const S8 = A("Bei");
const S9 = A("Bonusfrage");
const FOLG = A("Folg");

// Mathe-Prüfblock: Chance auf mindestens einen doppelten Geburtstag, Zahl der Paare.
const chance = (n: number) => 1 - Array.from({ length: n }, (_, i) => (365 - i) / 365).reduce((p, x) => p * x, 1);
const PAARE = Array.from({ length: 23 }, (_, i) => Array.from({ length: 22 - i }, (_, j) => [i, i + 1 + j])).flat();
if (PAARE.length !== 253 || chance(23).toFixed(3) !== "0.507" || chance(22) >= 0.5) throw new Error("Geburtstags-Rechnung stimmt nicht");
// Bonus (nicht aufgelöst): 57 Gäste.
if (chance(57) < 0.99 || chance(56) >= 0.99) throw new Error("Bonus-Rechnung stimmt nicht");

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
const Schein: React.FC<{ s: number }> = ({ s }) => <g transform={`scale(${s})`}><Geldschein wert="100" /></g>;

/** 23 Leute hinter dem Sofa (8 + 9 + 6), Nr. 0 ist „du“-farbig. `zahl` = wie viele schon da sind, `paar` hebt zwei hervor. */
const PLATZ = [[8, 480], [9, 640], [6, 800]].flatMap(([n, y]) => Array.from({ length: n }, (_, i) => ({ x: 540 + (i - (n - 1) / 2) * 116, y })));
if (PLATZ.length !== 23) throw new Error("Es müssen 23 Leute sein");
const TREFFER = [2, 13];
const Menge: React.FC<{ t: number; da: (i: number) => number; paar?: number }> = ({ t, da, paar = 0 }) => (
  <g>
    {[...PLATZ.keys(), -1, ...TREFFER].map((i, n) => {
      if (i < 0) return <rect key="schleier" x={-60} y={0} width={1200} height={1200} fill="#fde8d0" opacity={0.6 * paar} />;
      if (n > 23 && paar <= 0) return null;
      const p = PLATZ[i], k = da(i), hoch = TREFFER.includes(i) ? paar : 0;
      return k <= 0.01 ? null : (
        <g key={n} transform={`translate(${p.x} ${p.y + (1 - k) * 120 + Math.sin(t * 3 + i * 1.7) * 5 - 14 * hoch}) scale(${1.2 + 0.2 * hoch})`}>
          {hoch > 0 && <circle r={70 * hoch} fill={C.yellow} stroke={C.ink} strokeWidth={5} />}
          <Gast nr={i + 1} />
        </g>
      );
    })}
    <SofaVorn />
  </g>
);

// ---------------------------------------------------------------------------
// 1 · Hook: Der 100-€-Schein fliegt weg, „5 Sekunden!“
// ---------------------------------------------------------------------------
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const aGe = A("Gewinnst"), a5 = A("5"), flug = ease(t, 0, 0.9);
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: a5, zoom: 1.08, y: -30 }}>
        <Wimpel y={60} />
        <Figur t={t} x={200} y={BODEN} s={0.95} look="du" vonPose="zeigen" pose="schock" k={ease(t, a5, a5 + 0.3)} gefuehl={t > 0.6 ? "schock" : "zweifel"} />
        <Figur t={t} x={880} y={BODEN} s={0.95} look="kumpel" richtung={-1} vonPose="zeigen" pose="jubeln" k={ease(t, aGe, aGe + 0.3)} gefuehl="lachen" />
        <g transform={`translate(${330 + 210 * flug} ${860 - 330 * flug + Math.sin(t * 3) * 16}) rotate(${-24 + 24 * flug + Math.sin(t * 2.6) * 7})`}><Schein s={1.4 + 1.3 * flug} /></g>
      </Bild>
      <Rein t={t} a={aGe} y={260}><Tafel size={100}>Gewinnst du?</Tafel></Rein>
      {t > a5 - 0.05 ? <Mitte y={1100} style={{ transform: `scale(${knall(t, a5 - 0.05)})` }}><Tafel size={100} style={{ color: C.red }}>5 Sekunden!</Tafel></Mitte> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 2 · „Klingt einfach. Ist es aber nicht!“ – Spielleiter mit Torte
// ---------------------------------------------------------------------------
const Host: React.FC<{ t: number }> = ({ t }) => {
  const aN = A("nicht");
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: aN, zoom: 1.1, x: 40, y: -40 }}>
        <Figur t={t} x={270} y={BODEN} s={1.05} look="du" vonPose="huefte" pose="schulter" k={ease(t, aN, aN + 0.3)} gefuehl={t > aN ? "zweifel" : "stolz"} />
        <FigHost x={780} y={BODEN} s={1.5} blick={-0.5} greif={ease(t, aN - 0.2, aN + 0.2)} atem={Math.sin(t * 3)} />
      </Bild>
      <Rein t={t} a={S2 + 0.1} b={aN - 0.15} y={300}><Tafel size={100}>Einfach?</Tafel></Rein>
      {t > aN - 0.05 ? <Stamp t={t} a={aN} text="VON WEGEN!" x={540} y={370} size={118} rot={-6} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 3 · Das Rätsel: 23 Leute, zwei mit demselben Geburtstag?
// ---------------------------------------------------------------------------
const Raetsel: React.FC<{ t: number }> = ({ t }) => {
  const a23 = A("23", 1), aKu = A("Kumpel", 1), aZw = A("Zwei"), aSe = A("selben"), aHa = A("Hältst"), aJa = A("Ja"), aNe = A("nein");
  const paar = ease(t, aZw, aZw + 0.3);
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aHa, zoom: 1.05, y: -20 }}>
        <Wimpel y={60} />
        <Menge t={t} da={(i) => pop(t, S3 - 0.1 + i * 0.055, 220, 14)} paar={paar} />
        <Figur t={t} x={125} y={BODEN} s={0.72} look="du" vonPose="winken" pose={t > aHa ? "denken" : "winken"} k={ease(t, aHa, aHa + 0.3)} gefuehl={t > aHa ? "zweifel" : "froh"} />
        {t > aKu - 0.4 ? <Figur t={t} x={1200 - 245 * ease(t, aKu - 0.4, aKu + 0.1)} y={BODEN} s={0.72} look="kumpel" richtung={-1} vonPose="gehen" pose="zeigen" k={ease(t, aKu, aKu + 0.3)} gefuehl="lachen" spricht={t > aZw && t < aHa} /> : null}
        {t > aSe - 0.1 ? <g transform={`translate(540 1100) scale(${1.5 * pop(t, aSe - 0.05, 240, 12)})`}>{t < aJa - 0.15 ? <Essen art="torte" t={t} /> : null}</g> : null}
      </Bild>
      {t > a23 - 0.1 && t < aZw ? <Mitte y={240}><Tafel size={104} style={{ transform: `scale(${pop(t, a23 - 0.1, 240, 12)})` }}><span style={{ color: C.accent }}>{Math.round(countUp(t, a23 - 0.1, a23 + 0.6, 23))}</span> Leute</Tafel></Mitte> : null}
      <Rein t={t} a={aZw} y={240}><Tafel size={80}>2× <span style={{ color: C.accent }}>gleicher</span> Geburtstag?</Tafel></Rein>
      {t > aJa - 0.05 ? (
        <Mitte y={990} style={{ gap: 44 }}>
          <div style={{ transform: `scale(${knall(t, aJa - 0.05)})` }}><Tafel size={120}>JA</Tafel></div>
          <div style={{ opacity: t > aNe - 0.05 ? 1 : 0, transform: `scale(${knall(t, aNe - 0.05)})` }}><Tafel size={120}>NEIN</Tafel></div>
        </Mitte>
      ) : null}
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
      <Mitte y={250}><Tafel size={70}>23 Leute, 2× gleicher Tag?</Tafel></Mitte>
      <Mitte y={400}>
        <svg width={700} height={700} viewBox="-380 -380 760 760">
          <circle r={330} fill={C.paper2} stroke={C.line} strokeWidth={26} />
          <circle r={330} fill="none" stroke={z <= 2 ? C.red : C.accent} strokeWidth={26} strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 330 * ring} ${2 * Math.PI * 330}`} transform="rotate(-90)" />
        </svg>
      </Mitte>
      <Mitte y={400} style={{ height: 700 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 440, lineHeight: 1, color: z <= 2 ? C.red : C.ink, transform: `scale(${s})` }}>{z}</div>
      </Mitte>
      <Mitte y={1130} style={{ gap: 44 }}><Tafel size={92}>JA</Tafel><Gross size={64}>oder</Gross><Tafel size={92}>NEIN</Tafel></Mitte>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 5 · Die Bauch-Antwort: „Das klappt doch nie!“ → Falsch
// ---------------------------------------------------------------------------
const Falsch: React.FC<{ t: number }> = ({ t }) => {
  const a23 = A("23", 2), aKl = A("klappt"), aF = A("Falsch");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aF, zoom: 1.1, y: -50 }}>
        <Wimpel y={60} />
        <Figur t={t} x={290} y={BODEN} s={1} look="du" vonPose={t > aF ? "schulter" : "huefte"} pose={t > aF ? "schock" : "schulter"} k={ease(t, t > aF ? aF : aKl, (t > aF ? aF : aKl) + 0.3)} gefuehl={t > aF ? "schock" : "stolz"} spricht={t < aF} />
        <Figur t={t} x={800} y={BODEN} s={1} look="kumpel" richtung={-1} vonPose="huefte" pose="jubeln" k={ease(t, aF, aF + 0.3)} gefuehl={t > aF ? "lachen" : "froh"} />
      </Bild>
      {t < aKl - 0.05 ? (
        <Mitte y={290} style={{ gap: 40 }}>
          <Tafel size={92} style={{ transform: `scale(${pop(t, S5 - 0.15, 240, 12)})` }}>365 Tage</Tafel>
          {t > a23 - 0.05 ? <Tafel size={92} style={{ color: C.accent, transform: `scale(${pop(t, a23 - 0.05, 240, 12)})` }}>23 Leute</Tafel> : null}
        </Mitte>
      ) : null}
      <Sprechblase t={t} a={aKl - 0.05} b={aF - 0.1} x={360} y={500} text="Das klappt nie!" breite={500} />
      {t > aF - 0.05 ? <Stamp t={t} a={aF} text="FALSCH" x={540} y={390} size={150} rot={-8} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 6 · Mechanik: Kreis aus 23 Leuten, jede Linie ein Paar
// ---------------------------------------------------------------------------
const RING = Array.from({ length: 23 }, (_, i) => { const w = Math.PI / 2 + (i / 23) * Math.PI * 2; return { x: 540 + Math.cos(w) * 385, y: 830 + Math.sin(w) * 385 }; }); // 0 = du, unten
const ERSTER = 8, ZWEITER = 15; // irgendein erster und zweiter Gast
const Mechanik: React.FC<{ t: number }> = ({ t }) => {
  const aNur = A("nur", { ab: S6 }), aJe = A("jedes", 1), aEr = A("erste"), a22 = A("22"), aZw = A("zweite"), a21 = A("21"), aZu = A("Zusammen"), a253 = A("253");
  const linie = (i: number, j: number, n: number, a: number, dauer: number, farbe: string, w: number) => {
    const k = ease(t, a + n * dauer, a + n * dauer + 0.2);
    if (k <= 0) return null;
    const p = RING[i], q = RING[j];
    return <path key={`${i}-${j}-${farbe}`} d={`M${p.x} ${p.y} L ${p.x + (q.x - p.x) * k} ${p.y + (q.y - p.y) * k}`} stroke={farbe} strokeWidth={w} strokeLinecap="round" />;
  };
  const andere = (i: number, ohne = -1) => RING.map((_, j) => j).filter((j) => j !== i && j !== ohne);
  const phase = t < aJe - 0.1 ? "du" : t < aEr - 0.15 ? "alle" : t < aZu - 0.05 ? "zaehlen" : "summe";
  const markiert = (i: number) => (phase === "du" ? i === 0 : phase === "zaehlen" ? i === ERSTER || (i === ZWEITER && t > aZw) : true);
  const zahl = phase === "du" ? (t > aNur ? "22 Paare" : "nur du?") : phase === "alle" ? "Jedes Paar!" : phase === "zaehlen" ? (t < a22 ? "Gast 1" : t < aZw ? "22 Paare" : t < a21 ? "Gast 2" : "22 + 21") : t < a253 - 0.05 ? "22 + 21 + …" : `${Math.round(countUp(t, a253 - 0.05, a253 + 1.1, 253, 43))} Paare`;
  const wechsel = [S6, aNur, aJe - 0.1, aEr - 0.15, a22, aZw, a21, aZu - 0.05, a253 - 0.05].filter((a) => t >= a).pop() ?? S6;
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: a253, zoom: 1.04 }}>
        <Lichterkette t={t} y={150} durchhang={70} />
        {phase === "du" && andere(0).map((j, n) => linie(0, j, n, aNur - 0.1, 0.02, C.accent, 7))}
        {phase === "alle" && PAARE.map(([i, j], n) => linie(i, j, n, aJe - 0.1, 0.0022, n % 2 ? C.accent : "#3d6fb5", 3))}
        {phase === "zaehlen" && andere(ERSTER).map((j, n) => linie(ERSTER, j, n, a22, 0.025, C.accent, 7))}
        {phase === "zaehlen" && andere(ZWEITER, ERSTER).map((j, n) => linie(ZWEITER, j, n, a21, 0.025, "#3d6fb5", 7))}
        {phase === "summe" && PAARE.map(([i, j], n) => linie(i, j, n, aZu, 0.007, n % 2 ? C.accent : "#3d6fb5", 3))}
        {RING.map((p, i) => (
          <g key={i} opacity={markiert(i) ? 1 : 0.75} transform={`translate(${p.x} ${p.y}) scale(${(phase !== "alle" && phase !== "summe" && markiert(i) ? 1.35 : 1.02) * pop(t, S6 - 0.25 + i * 0.012, 240, 15)})`}>
            {phase !== "alle" && phase !== "summe" && markiert(i) && <circle r={56} fill={C.yellow} stroke={C.ink} strokeWidth={5} />}
            <Gast nr={i + 1} du={i === 0} hut={false} koerper={false} />
          </g>
        ))}
      </Bild>
      <Mitte y={770}><Tafel size={92} style={{ transform: `scale(${pop(t, wechsel, 260, 13)})` }}>{zahl}</Tafel></Mitte>
    </>
  );
};

// ---------------------------------------------------------------------------
// 7 · Auflösung: über 50 %, Kumpel im Vorteil
// ---------------------------------------------------------------------------
const Aufloesung: React.FC<{ t: number }> = ({ t }) => {
  const aUe = A("Über"), aVo = A("Vorteil"), aKu = A("Kumpel", 2);
  const p = 100 * chance(23) * ease(t, aUe - 0.05, aUe + 0.6);
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aKu, zoom: 1.07, y: -30 }}>
        <Wimpel y={60} />
        <Figur t={t} x={260} y={BODEN} s={0.85} look="du" vonPose="denken" pose="schock" k={ease(t, aUe, aUe + 0.3)} gefuehl={t > aVo ? "traurig" : t > aUe ? "schock" : "zweifel"} />
        <Figur t={t} x={800} y={BODEN} s={0.85} look="kumpel" richtung={-1} vonPose="huefte" pose="jubeln" k={ease(t, aKu, aKu + 0.3)} gefuehl={t > aUe ? "lachen" : "froh"} />
        {t > aKu - 0.1 ? <g transform={`translate(${260 + 280 * ease(t, aKu - 0.1, aKu + 0.6)} ${1010 - 160 * Math.sin(Math.PI * ease(t, aKu - 0.1, aKu + 0.6))}) rotate(${Math.sin(t * 3) * 6})`}><Schein s={1.5} /></g> : null}
      </Bild>
      {t < aUe - 0.1 ? <Mitte y={300} style={{ transform: `scale(${pop(t, S7 - 0.1, 240, 12)})` }}><Tafel size={92}>Chance auf Treffer?</Tafel></Mitte> : (
        <div style={{ position: "absolute", left: 100, right: 100, top: 250, height: 330, background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 28, boxShadow: `8px 8px 0 ${C.ink}`, transform: `scale(${pop(t, aUe - 0.1, 240, 13)})`, textAlign: "center" }}>
          <Gross size={150} farbe={C.green} style={{ marginTop: 8 }}>{de(p, 1)} %</Gross>
          <div style={{ position: "relative", margin: "14px 50px 0", height: 62, border: `6px solid ${C.ink}`, borderRadius: 31, overflow: "hidden", background: C.paper2 }}>
            <div style={{ width: `${p}%`, height: "100%", background: C.green }} />
            <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 6, marginLeft: -3, background: C.ink }} />
          </div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: 1, color: C.ink, marginTop: 12 }}>23 LEUTE · EIGENE RECHNUNG</div>
        </div>
      )}
      {t > aVo - 0.05 ? <Mitte y={1130} style={{ transform: `scale(${knall(t, aVo - 0.05)})` }}><Chip text="Kumpel im Vorteil" bg={C.green} size={56} /></Mitte> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 8 · Beleg: Fußball-WM 2014, 32 Teams mit je 23 Spielern
// ---------------------------------------------------------------------------
const SPIELER: Look[] = [
  { haut: "#c98a5e", haare: "#1d1410", frisur: "locken", oberteil: "#ffd23f", hose: "#3d6fb5", schuhe: "#1b1b1b", muster: "streifen" },
  { haut: "#f5cfae", haare: "#e0a63a", frisur: "kurz", oberteil: "#ffd23f", hose: "#3d6fb5", schuhe: "#1b1b1b", muster: "streifen" },
];
const Beleg: React.FC<{ t: number }> = ({ t }) => {
  const aWm = A("Fußball-WM"), a23 = A("23", 3), aIn = A("In"), aHa = A("Hälfte"), aGl = A("doppelten");
  const kick = ease(t, S8, a23 - 0.2);
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aGl, zoom: 1.05, y: -20 }}>
        <Stadion />
        <Figur t={t} x={190} y={BODEN} s={0.8} look={SPIELER[0]} vonPose="stehen" pose={t > aGl ? "jubeln" : "huefte"} k={ease(t, t > aGl ? aGl : S8, (t > aGl ? aGl : S8) + 0.3)} gefuehl={t > aGl ? "lachen" : "froh"} />
        <Figur t={t} x={890} y={BODEN} s={0.8} look={SPIELER[1]} richtung={-1} vonPose="stehen" pose={t > aGl ? "jubeln" : "zeigen"} k={ease(t, t > aGl ? aGl : a23, (t > aGl ? aGl : a23) + 0.3)} gefuehl={t > aGl ? "lachen" : "stolz"} />
        {t < aGl - 0.05
          ? <g transform={`translate(${300 + 480 * Math.abs(Math.sin(kick * Math.PI * 1.5))} ${1210 - 300 * Math.abs(Math.sin(kick * Math.PI * 3))})`}><Fussball s={1.1} dreh={kick * 720} /></g>
          : <g transform={`translate(540 1130) scale(${1.7 * pop(t, aGl - 0.05, 240, 12)})`}><Essen art="torte" t={t} /></g>}
        {t > aIn - 0.1 ? Array.from({ length: 32 }, (_, i) => {
          const an = (i * 7) % 32 < 16 ? ease(t, aHa + (i % 8) * 0.04, aHa + (i % 8) * 0.04 + 0.15) : 0;
          return <g key={i} transform={`translate(${540 + ((i % 8) - 3.5) * 106} ${440 + Math.floor(i / 8) * 82}) scale(${(1 + 0.12 * an) * pop(t, aIn - 0.1 + (i % 8 + Math.floor(i / 8)) * 0.025, 260, 14)})`}><Trikot farbe={an > 0.5 ? C.yellow : "#fff"} /></g>;
        }) : null}
      </Bild>
      <SourceCard t={t} a={aWm} b={aIn - 0.15} meta="Fußball-WM · 2014 · BBC News Magazine" text="32 Teams, ausgewertet nach Geburtstagen der Spieler" top={260} />
      <Rein t={t} a={a23} b={aIn - 0.15} y={500}><Tafel size={92}><span style={{ color: C.accent }}>23</span> Spieler je Team</Tafel></Rein>
      <Rein t={t} a={aHa} y={240}><Tafel size={84}>rund die <span style={{ color: C.accent }}>Hälfte</span></Tafel></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 9 · Bonusfrage: Ab wie vielen Gästen 99 %?
// ---------------------------------------------------------------------------
const Bonus: React.FC<{ t: number }> = ({ t }) => {
  const aVi = A("vielen"), a99 = A("es", { ab: S9 });
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: a99, zoom: 1.06, y: -20 }}>
        <Wimpel y={60} />
        <Menge t={t} da={(i) => pop(t, S9 - 0.2 + i * 0.03, 220, 14)} />
        <Figur t={t} x={540} y={BODEN} s={0.8} look="du" vonPose="stehen" pose="denken" k={ease(t, aVi, aVi + 0.3)} gefuehl="zweifel" />
      </Bild>
      {t < aVi - 0.1 ? <Mitte y={250} style={{ transform: `scale(${pop(t, S9 - 0.05, 220, 13)})` }}><Chip text="Bonusfrage" bg={C.accent} size={72} /></Mitte> : (
        <Mitte y={240} style={{ gap: 36 }}>
          <Tafel size={104} style={{ transform: `scale(${pop(t, aVi - 0.1, 240, 12)})` }}>? Gäste</Tafel>
          {t > a99 - 0.05 ? <Tafel size={104} style={{ color: C.green, transform: `scale(${knall(t, a99 - 0.05)})` }}>99 %</Tafel> : null}
        </Mitte>
      )}
      <Rein t={t} a={E("es", { ab: S9 }) + 0.5} y={1180}><Tafel size={56} style={{ background: C.accent, color: "#fff" }}>Ab in die Kommentare</Tafel></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 10 · Schlussbild = Hook-Bild, jetzt durchschaut
// ---------------------------------------------------------------------------
const Schluss: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Bild t={t} kulisse="wohnzimmer">
      <Wimpel y={60} />
      <Figur t={t} x={200} y={BODEN} s={0.95} look="du" pose="schulter" gefuehl="lachen" />
      <Figur t={t} x={880} y={BODEN} s={0.95} look="kumpel" richtung={-1} pose="jubeln" gefuehl="lachen" />
      <g transform={`translate(540 ${530 + Math.sin(t * 3) * 16}) rotate(${Math.sin(t * 2.6) * 7})`}><Schein s={2.7} /></g>
    </Bild>
    <Mitte y={250}><Tafel size={84}>23 Leute: <span style={{ color: C.green }}>über 50 %</span></Tafel></Mitte>
  </>
);

// ---------------------------------------------------------------------------
const STOSS = [A("5"), A("nicht"), A("Zwei"), A("nein"), A("Falsch"), A("jedes", 1), A("253"), A("Über"), A("Vorteil"), A("Hälfte"), A("es", { ab: S9 })];
const stoss = (t: number) => STOSS.reduce((m, a) => Math.max(m, t < a ? 0 : t < a + 0.12 ? (t - a) / 0.12 : Math.max(0, 1 - (t - a - 0.12) / 0.5)), 0);

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = stoss(t);
  const cdEnde = Math.min(CD + 5, S5);
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.04 * k}) translateY(${-10 * k}px)`, transformOrigin: "50% 40%" }}>
        <Teil t={t} a={0} b={S2}><Hook t={t} /></Teil>
        <Teil t={t} a={S2} b={S3}><Host t={t} /></Teil>
        <Teil t={t} a={S3} b={CD}><Raetsel t={t} /></Teil>
        <Teil t={t} a={CD} b={cdEnde}><Countdown t={t} /></Teil>
        <Teil t={t} a={S5} b={S6}><Falsch t={t} /></Teil>
        <Teil t={t} a={S6} b={S7}><Mechanik t={t} /></Teil>
        <Teil t={t} a={S7} b={S8}><Aufloesung t={t} /></Teil>
        <Teil t={t} a={S8} b={S9}><Beleg t={t} /></Teil>
        <Teil t={t} a={S9} b={FOLG}><Bonus t={t} /></Teil>
        <Teil t={t} a={FOLG} b={9999}><Schluss t={t} /></Teil>
      </div>
      <EndCard t={t} a={FOLG + 0.2} top={1170} />
      {t < CD || t > cdEnde ? <Captions t={t} chunks={CHUNKS} /> : null}
    </Stage>
  );
};
