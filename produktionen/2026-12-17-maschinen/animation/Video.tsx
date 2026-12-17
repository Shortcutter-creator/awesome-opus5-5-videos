// Video „Maschinen-Rätsel“ – Rätsel mit Countdown (Frederick 2005, CRT-Aufgabe 2). Aufbau wie Gewinner Schläger-Ball + Figuren-Rhythmus Seerosen.
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  C, Captions, Chip, EndCard, FPS, HEAD, MONO, SourceCard, Stage, Stamp,
  at, clamp, countUp, de, ease, endOf, makeChunks, pop, rgba, type Voice,
} from "../../basis/lib";
import { Figur, Sprechblase } from "../../basis/figuren";
import { BODEN, Bauteil, Maschine, Stoppuhr, Szene as Bild } from "../../basis/kulissen";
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
const S3 = A("einer");
const CD = E("Teile", 2) + 0.25; // Countdown nach „… für 100 Teile?“
const S5 = A("100", 3);
const S6 = A("Rechne");
const S7 = A("Die", { ab: S6 });
const S8 = A("Rätsel", { ab: S7 });
const S9 = A("Merk");
const S10 = A("Bonusfrage");
const FOLG = A("Folg");

// Mathe-Prüfblock: 5 Maschinen · 5 Min → 5 Teile ⇒ 1 Teil je Maschine in 5 Min. 100 Maschinen → 100 Teile in 5 Min. Bonus: 10 Maschinen, 20 Teile → 10 Min.
const minuten = (maschinen: number, teile: number) => (teile / maschinen) * (5 * 5) / 5;
if (minuten(5, 5) !== 5 || minuten(100, 100) !== 5 || minuten(10, 20) !== 10) throw new Error("Maschinen-Rechnung stimmt nicht");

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
      <Gross size={320} farbe={C.ink} style={{ transform: `scale(${knall(t, a)})`, WebkitTextStroke: `10px #fff` }}>?</Gross>
    </div>
  ) : null;

// ---------------------------------------------------------------------------
// Maschinenhalle: 5 in einer Reihe, 10 in zwei Reihen, 100 im Raster 10 × 10
// ---------------------------------------------------------------------------
const PLATZ: Record<number, { x: number; y: number; s: number }[]> = {
  5: Array.from({ length: 5 }, (_, i) => ({ x: 200 + 170 * i, y: 1010, s: 0.68 })),
  10: Array.from({ length: 10 }, (_, i) => ({ x: 330 + 150 * (i % 5), y: i < 5 ? 840 : 1070, s: 0.55 })),
  100: Array.from({ length: 100 }, (_, i) => ({ x: 135 + 90 * (i % 10), y: 600 + 66 * Math.floor(i / 10), s: 0.2 })),
};
/** `rein` = Start des Auftritts (gestaffelt), `start` = Maschinen laufen ab hier, `takt` = Sekunden je Teil (Ausgabe-Animation). */
const Halle: React.FC<{ t: number; n: 5 | 10 | 100; rein?: number; staffel?: number; start?: number; takt?: number; zeigTeile?: boolean }> = ({ t, n, rein = -9, staffel = 0.1, start = Infinity, takt = 1.4, zeigTeile = true }) => (
  <>
    {PLATZ[n].map((p, i) => {
      const a = rein + (n === 100 ? (Math.floor(i / 10) + (i % 10)) * 0.03 : i * staffel);
      const sc = pop(t, a, 240, 13);
      if (sc <= 0.01) return null;
      const lauf = t >= start ? t - start : -1;
      const fertig = zeigTeile && lauf >= 0 ? ((lauf / takt + i * 0.13) % 1) : 0;
      return (
        <g key={i} transform={`translate(${p.x} ${p.y}) scale(${sc})`}>
          <Maschine s={p.s} lauf={lauf} fertig={fertig} farbe={i % 2 ? "#00a6d6" : "#2bb3a3"} />
        </g>
      );
    })}
  </>
);

// ---------------------------------------------------------------------------
// 1 · Hook: Fünf Maschinen spucken Teile aus
// ---------------------------------------------------------------------------
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const a5 = A("5");
  return (
    <>
      <Bild t={t} kulisse="fabrik" kamera={{ a: a5, zoom: 1.08, y: -30 }}>
        <Halle t={t} n={5} rein={0} staffel={0.12} start={0.3} takt={0.9} />
        <Figur t={t} x={140} y={BODEN} s={0.85} look="du" vonPose="stehen" pose="schock" k={ease(t, a5, a5 + 0.3)} gefuehl={t > a5 ? "schock" : "zweifel"} />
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
// 3 · Das Rätsel: 5 · 5 · 5, dann 100 Maschinen
// ---------------------------------------------------------------------------
const Raetsel: React.FC<{ t: number }> = ({ t }) => {
  const aM5 = A("5", { ab: S3 }), aZ = A("Zusammen"), aT = A("Teile", 1), aMin = A("Minuten", 1), aJ = A("Jetzt"), a100 = A("100", 1), aW = A("Wie", { ab: aJ }), aT2 = A("Teile", 2);
  const gross = t > a100 - 0.1;
  const uhr = ease(t, aZ, aMin + 0.2);
  return (
    <>
      <Bild t={t} kulisse="fabrik" kamera={{ a: aT2, zoom: 1.05, y: -20 }}>
        {gross ? <Halle t={t} n={100} rein={a100 - 0.1} start={aW} takt={1.2} /> : <Halle t={t} n={5} rein={aM5 - 0.05} staffel={0.09} start={aZ} takt={(aMin - aZ) / 1.0} />}
        {t > aMin - 0.05 && !gross ? <g transform={`translate(880 640) scale(${pop(t, aMin - 0.05, 240, 12) * 0.9})`}><Stoppuhr anteil={uhr} text="5 Min" /></g> : null}
        {!gross ? <Figur t={t} x={120} y={BODEN} s={0.8} look="du" vonPose="stehen" pose="zeigen" k={ease(t, aM5, aM5 + 0.3)} gefuehl="froh" /> : null}
      </Bild>
      {/* Zeile 1: 5 Maschinen · 5 Teile · 5 Min */}
      {t < a100 - 0.1 ? (
        <Mitte y={250} style={{ flexDirection: "column", gap: 16 }}>
          {t > aM5 - 0.05 ? <div style={{ transform: `scale(${pop(t, aM5 - 0.05, 240, 12)})` }}><Tafel size={76}><span style={{ color: C.accent }}>5</span> Maschinen</Tafel></div> : null}
          <div style={{ display: "flex", gap: 18 }}>
            {t > aT - 0.05 ? <div style={{ transform: `scale(${pop(t, aT - 0.05, 240, 12)})` }}><Tafel size={68}><span style={{ color: C.green }}>5</span> Teile</Tafel></div> : null}
            {t > aMin - 0.05 ? <div style={{ transform: `scale(${pop(t, aMin - 0.05, 240, 12)})` }}><Tafel size={68}><span style={{ color: C.accent }}>5</span> Min</Tafel></div> : null}
          </div>
        </Mitte>
      ) : null}
      {t > aT - 0.05 && t < a100 - 0.1 ? (
        <div style={{ position: "absolute", left: 0, top: 0 }}>
          {PLATZ[5].map((p, i) => (
            <svg key={i} width={120} height={120} viewBox="-60 -60 120 120" style={{ position: "absolute", left: p.x - 60, top: 760 - 60, transform: `scale(${pop(t, aT - 0.05 + i * 0.08, 240, 12)})` }}><Bauteil s={0.8} /></svg>
          ))}
        </div>
      ) : null}
      <Rein t={t} a={a100} b={aW - 0.1} y={270}><Tafel size={92}><span style={{ color: C.accent }}>100</span> Maschinen</Tafel></Rein>
      <Rein t={t} a={aW} y={270}><Tafel size={84}><span style={{ color: C.green }}>100</span> Teile: <span style={{ color: C.accent }}>? Min</span></Tafel></Rein>
      <Fragezeichen t={t} a={aT2} y={640} />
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
      <Mitte y={330}>
        <svg width={760} height={760} viewBox="-380 -380 760 760">
          <circle r={330} fill={C.paper2} stroke={C.line} strokeWidth={26} />
          <circle r={330} fill="none" stroke={z <= 2 ? C.red : C.accent} strokeWidth={26} strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 330 * ring} ${2 * Math.PI * 330}`} transform="rotate(-90)" />
        </svg>
      </Mitte>
      <Mitte y={330} style={{ height: 760 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 480, lineHeight: 1, color: z <= 2 ? C.red : C.ink, transform: `scale(${s})` }}>{z}</div>
      </Mitte>
      <Mitte y={1150}><Tafel size={72}><span style={{ color: C.green }}>100</span> Teile: <span style={{ color: C.accent }}>? Min</span></Tafel></Mitte>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 5 · Die Bauch-Antwort: 100 Minuten
// ---------------------------------------------------------------------------
const Falsch: React.FC<{ t: number }> = ({ t }) => {
  const aF = A("Falsch"), aF1 = A("Fünf", 1), aF2 = A("fünf", 2), aF3 = A("fünf", 3), aH1 = A("hundert", 1), aH2 = A("hundert", 2), aH3 = A("hundert", 3);
  const strich = ease(t, aH3 + 0.1, aH3 + 0.35);
  const fuenf = [aF1, aF2, aF3], hundert = [aH1, aH2, aH3];
  return (
    <>
      <Bild t={t} kulisse="fabrik" kamera={{ a: aF, zoom: 1.1, y: -60 }}>
        <Halle t={t} n={100} start={S5 - 3} takt={1.2} zeigTeile={false} />
        <Figur t={t} x={t < aF1 ? 540 : 540 + 420 * ease(t, aF1 - 0.3, aF1)} y={BODEN} s={t < aF1 ? 0.95 : 0.95 - 0.2 * ease(t, aF1 - 0.3, aF1)} look="du" vonPose="huefte" pose={t > aF ? "schock" : "huefte"} k={ease(t, aF, aF + 0.3)} gefuehl={t > aF ? "schock" : "stolz"} />
      </Bild>
      <Sprechblase t={t} a={S5} b={aF - 0.05} x={560} y={520} text="100 Minuten!" breite={420} />
      {t > aF - 0.05 ? <Stamp t={t} a={aF} text="FALSCH" x={540} y={300} size={130} rot={-8} /> : null}
      {t > aF1 - 0.05 ? (
        <Mitte y={430} style={{ gap: 26 }}>
          {fuenf.map((a, i) => t > a - 0.05 ? <div key={i} style={{ transform: `scale(${knall(t, a - 0.05)})` }}><Tafel size={100}>5</Tafel></div> : <div key={i} style={{ width: 128 }} />)}
        </Mitte>
      ) : null}
      {t > aH1 - 0.05 ? (
        <Mitte y={600} style={{ gap: 20 }}>
          <div style={{ position: "relative", display: "flex", gap: 20 }}>
            {hundert.map((a, i) => t > a - 0.05 ? <div key={i} style={{ transform: `scale(${knall(t, a - 0.05)})` }}><Tafel size={84} style={{ color: C.red }}>100</Tafel></div> : <div key={i} style={{ width: 205 }} />)}
            <div style={{ position: "absolute", left: -20, right: -20, top: "46%", height: 26, borderRadius: 13, background: C.red, transform: `rotate(-5deg) scaleX(${strich})`, transformOrigin: "left" }} />
          </div>
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 6 · Schritt für Schritt: 1 Maschine → 1 Teil in 5 Min, alle gleichzeitig
// ---------------------------------------------------------------------------
const Schritt: React.FC<{ t: number }> = ({ t }) => {
  const aJe = A("Jede"), aMin = A("Minuten", { ab: aJe }), aAl = A("Alle", { ab: aJe }), aG = A("gleichzeitig"), aAs = A("Also", { ab: aG }), aZ = A("Zeit", 1);
  const phase = t < aAl - 0.1 ? 1 : t < aAs - 0.1 ? 5 : 100;
  const uhr1 = ease(t, aJe, aMin + 0.2);
  const uhrAlle = phase === 5 ? ease(t, aG, aG + 1.4) : ease(t, aAs + 0.4, aZ + 0.1);
  const uhr = phase === 1 ? uhr1 : uhrAlle;
  return (
    <>
      <Bild t={t} kulisse="fabrik" kamera={{ a: aJe, zoom: 1.06, y: -30 }}>
        {phase === 1 ? (
          <g transform={`translate(540 1150) scale(${pop(t, S6 - 0.1, 220, 13)})`}>
            <Maschine s={1.5} lauf={t > aJe ? t - aJe : -1} fertig={t > aJe ? Math.min(1, ease(t, aMin - 0.2, aMin + 0.3)) : 0} />
          </g>
        ) : phase === 5 ? <Halle t={t} n={5} rein={aAl - 0.1} staffel={0.05} start={aG} takt={1.4} /> : <Halle t={t} n={100} rein={aAs - 0.1} start={aAs + 0.4} takt={1.4} />}
        {phase === 1 ? <Figur t={t} x={150} y={BODEN} s={0.8} look="du" vonPose="denken" pose={t > aMin ? "zeigen" : "denken"} k={ease(t, aMin, aMin + 0.3)} gefuehl={t > aMin ? "froh" : "zweifel"} /> : null}
      </Bild>
      <Rein t={t} a={S6} b={aJe - 0.1} y={270}><Tafel size={92}>Schritt für Schritt!</Tafel></Rein>
      <Rein t={t} a={aJe} b={aAl - 0.15} y={270}><Tafel size={80}>1 Maschine → 1 Teil</Tafel></Rein>
      <Rein t={t} a={aAl} b={aAs - 0.15} y={270}><Tafel size={80}>Alle <span style={{ color: C.accent }}>gleichzeitig</span></Tafel></Rein>
      <Rein t={t} a={aAs} y={270}><Tafel size={80}><span style={{ color: C.accent }}>100</span> → <span style={{ color: C.green }}>100</span> Teile</Tafel></Rein>
      {t > aJe - 0.05 ? (
        <div style={{ position: "absolute", left: 540 - 150, top: 400, width: 300, height: 300, transform: `scale(${pop(t, aJe - 0.05, 240, 12)})` }}>
          <svg width={300} height={300} viewBox="-150 -150 300 300"><Stoppuhr anteil={uhr} text={uhr > 0.98 ? "5 Min" : `${Math.floor(uhr * 5)} Min`} farbe={uhr > 0.98 ? C.green : C.accent} /></svg>
        </div>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 7 · Auflösung: 5 Minuten
// ---------------------------------------------------------------------------
const Aufloesung: React.FC<{ t: number }> = ({ t }) => {
  const a5 = A("5", { ab: S7 });
  return (
    <>
      <Bild t={t} kulisse="fabrik" kamera={{ a: a5, zoom: 1.08, y: -40 }}>
        <Halle t={t} n={100} start={S7 - 2} takt={1.2} />
        <Figur t={t} x={540} y={BODEN} s={0.95} look="du" vonPose="denken" pose={t > a5 ? "jubeln" : "denken"} k={ease(t, a5, a5 + 0.3)} gefuehl={t > a5 ? "lachen" : "zweifel"} />
      </Bild>
      <Mitte y={290}><Tafel size={80}>Die richtige Antwort:</Tafel></Mitte>
      {t > a5 - 0.05 ? <Stamp t={t} a={a5} text="5 MINUTEN!" x={540} y={520} size={150} rot={-6} farbe={C.green} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 8 · Beleg: Frederick 2005
// ---------------------------------------------------------------------------
const Beleg: React.FC<{ t: number }> = ({ t }) => {
  const a3 = A("3.000"), aS = A("Schnitt"), aD = A("drei", { ab: aS });
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aS, zoom: 1.06, y: -30 }}>
        <FigHost x={760} y={BODEN} s={1.5} blick={-0.5} greif={ease(t, a3 - 0.2, a3 + 0.2)} atem={Math.sin(t * 3)} />
        <Figur t={t} x={300} y={BODEN} s={1.0} look="du" vonPose="denken" pose={t > aD ? "schock" : "denken"} k={ease(t, aD, aD + 0.3)} gefuehl={t > aD ? "schock" : "zweifel"} />
      </Bild>
      <SourceCard t={t} a={S8 + 0.1} b={a3 - 0.1} meta="SHANE FREDERICK · 2005" text="Denktest: Cognitive Reflection Test" top={270} />
      {t > a3 - 0.05 && t < aS ? (
        <Mitte y={280} style={{ transform: `scale(${pop(t, a3 - 0.05, 240, 12)})` }}>
          <div style={{ background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 24, padding: "6px 34px", boxShadow: `8px 8px 0 ${C.ink}`, textAlign: "center" }}>
            <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 130, lineHeight: 1, color: C.accent }}>{de(Math.round(countUp(t, a3 - 0.05, a3 + 0.6, 3428)))}</div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: 4, color: C.muted }}>BEFRAGTE</div>
          </div>
        </Mitte>
      ) : null}
      {t > aS - 0.05 ? (
        <Mitte y={290} style={{ flexDirection: "column", gap: 22, transform: `scale(${pop(t, aS - 0.05, 240, 12)})` }}>
          <Tafel size={74}>Im Schnitt richtig:</Tafel>
          <div style={{ display: "flex", gap: 22, alignItems: "center" }}>
            {[1, 0.24, 0].map((v, i) => (
              <div key={i} style={{ width: 120, height: 120, border: `6px solid ${C.ink}`, borderRadius: 20, background: "#fff", position: "relative", overflow: "hidden", boxShadow: `6px 6px 0 ${C.ink}` }}>
                <div style={{ position: "absolute", left: 0, bottom: 0, top: 0, width: `${100 * v * ease(t, aS + i * 0.2, aS + i * 0.2 + 0.4)}%`, background: C.green }} />
              </div>
            ))}
            {t > aD - 0.05 ? <div style={{ transform: `scale(${knall(t, aD)})` }}><Chip text="1,24 von 3" bg={C.red} size={52} /></div> : null}
          </div>
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 9 · Regel: Mehr Maschinen = gleiche Zeit, mehr Teile
// ---------------------------------------------------------------------------
const Regel: React.FC<{ t: number }> = ({ t }) => {
  const aMe = A("Mehr", { ab: S9 }), aZ = A("Zeit", { ab: S9 }), aSc = A("schaffen"), aTe = A("Teile", { ab: aSc });
  const zeile = (a: number, m: string, teile: string, hellZeit: boolean, hellTeile: boolean) => (
    <div style={{ transform: `scale(${pop(t, a - 0.05, 240, 12)})` }}>
      <Tafel size={66}><span style={{ color: C.accent }}>{m}</span> Maschinen: <span style={{ color: hellZeit ? C.green : C.ink }}>5 Min</span>{hellTeile ? <span style={{ color: C.green }}> · {teile} Teile</span> : null}</Tafel>
    </div>
  );
  return (
    <>
      <Bild t={t} kulisse="fabrik" kamera={{ a: aZ, zoom: 1.05, y: -20 }}>
        <Halle t={t} n={100} start={S9 - 2} takt={1.2} />
        <Figur t={t} x={130} y={BODEN} s={0.8} look="du" vonPose="denken" pose={t > aZ ? "zeigen" : "denken"} k={ease(t, aZ, aZ + 0.3)} gefuehl={t > aTe ? "lachen" : t > aZ ? "froh" : "zweifel"} />
      </Bild>
      <Mitte y={250} style={{ transform: `scale(${pop(t, S9 - 0.05, 220, 13)})` }}><Tafel size={80}>Merk dir:</Tafel></Mitte>
      <Mitte y={400} style={{ flexDirection: "column", gap: 24 }}>
        {t > aMe - 0.05 ? zeile(aMe, "5", "5", t > aZ, false) : null}
        {t > aMe + 0.3 ? zeile(aMe + 0.35, "100", "100", t > aZ, false) : null}
      </Mitte>
      {t > aZ - 0.05 && t < aTe - 0.05 ? <Stamp t={t} a={aZ} text="GLEICHE ZEIT" x={540} y={720} size={96} rot={-5} farbe={C.green} /> : null}
      {t > aTe - 0.05 ? <Stamp t={t} a={aTe} text="MEHR TEILE!" x={540} y={720} size={96} rot={-5} farbe={C.accent} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 10 · Bonusfrage: 10 Maschinen, 20 Teile
// ---------------------------------------------------------------------------
const Bonus: React.FC<{ t: number }> = ({ t }) => {
  const a10 = A("10"), a20 = A("20"), aK = A("Kommentare");
  return (
    <>
      <Bild t={t} kulisse="fabrik" kamera={{ a: a20, zoom: 1.05, y: -20 }}>
        <Halle t={t} n={10} rein={S10} staffel={0.05} start={a20} takt={1.2} />
        <Figur t={t} x={130} y={BODEN} s={0.8} look="du" vonPose="stehen" pose="denken" k={ease(t, S10, S10 + 0.3)} gefuehl={t > a20 ? "zweifel" : "neutral"} />
      </Bild>
      <Mitte y={260} style={{ transform: `scale(${pop(t, S10 - 0.05, 220, 13)})` }}><Chip text="Bonusfrage" bg={C.accent} size={60} /></Mitte>
      <Rein t={t} a={a10} y={390}><Tafel size={70}><span style={{ color: C.accent }}>10</span> Maschinen · {t > a20 - 0.05 ? <span style={{ color: C.green }}>20</span> : "?"} Teile</Tafel></Rein>
      {t > a20 + 0.4 ? <Mitte y={540} style={{ transform: `scale(${knall(t, a20 + 0.4)})` }}><Tafel size={84}>? Min</Tafel></Mitte> : null}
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
    <Bild t={t} kulisse="fabrik">
      <Halle t={t} n={5} start={0} takt={0.9} />
      <Figur t={t} x={140} y={BODEN} s={0.85} look="du" pose="zeigen" gefuehl="lachen" />
    </Bild>
    <Mitte y={270}><Tafel size={96}>100 Maschinen: <span style={{ color: C.green }}>5 Min</span></Tafel></Mitte>
  </>
);

// ---------------------------------------------------------------------------
const STOSS = [A("Ist"), A("100", 1), A("Teile", 2), A("Falsch"), A("hundert", 3), A("Alle", { ab: S6 }), A("5", { ab: S7 }), A("Schnitt"), A("Zeit", { ab: S9 }), A("20"), A("Kommentare")];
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
