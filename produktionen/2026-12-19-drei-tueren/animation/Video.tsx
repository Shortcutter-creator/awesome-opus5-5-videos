// Video „Drei Türen“ – Monty-Hall-Rätsel mit Countdown. Aufbau wie Gewinner Schläger-Ball / Maschinen-Rätsel (Hook mit 5-s-Limit, Countdown, Falsch, Nachrechnen, Auflösung, Beleg, Bonus).
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  C, Captions, Chip, EndCard, FPS, HEAD, MONO, SourceCard, Stage, Stamp,
  at, clamp, countUp, de, ease, endOf, makeChunks, pop, rgba, type Voice,
} from "../../basis/lib";
import { Figur, Sprechblase } from "../../basis/figuren";
import { BODEN, Auto, Szene as Bild, Tuer, Ziege, Zettel } from "../../basis/kulissen";
import { FigHost } from "../../basis/personen";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
const E = (w: string, n: number | { ab: number } = 1) => endOf(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 2.0) * FPS);

// Szenengrenzen (Satzanfänge)
const S2 = A("die", 2);
const S3 = A("Vor");
const CD = E("2") + 0.25; // Countdown nach „… zu Tür 2?“
const S5 = A("Egal");
const S6 = A("Deine");
const S7 = A("richtige");
const S8 = A("Als");
const S9 = A("Bonusfrage");
const FOLG = A("Folg");

// Mathe-Prüfblock: alle drei Auto-Positionen durchspielen. Du wählst Tür 1, der Moderator öffnet eine Ziegentür (nie die Auto-Tür, nie deine).
const spiel = (auto: number) => {
  const offen = [2, 3].find((d) => d !== auto)!; // bei auto = 1 ist es egal, welche Ziegentür
  const wechsel = [2, 3].find((d) => d !== offen)!;
  return { bleiben: auto === 1, wechseln: wechsel === auto };
};
const ERG = [1, 2, 3].map(spiel);
if (ERG.filter((e) => e.bleiben).length !== 1 || ERG.filter((e) => e.wechseln).length !== 2) throw new Error("Monty-Hall-Rechnung stimmt nicht");
// Bonus: 100 Türen, 98 Ziegen gehen auf → Wechseln gewinnt 99 von 100 (nicht aufgelöst).
if (100 - 1 - 98 !== 1) throw new Error("Bonus-Rechnung stimmt nicht");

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

// ---------------------------------------------------------------------------
// Drei Türen auf der Bühne
// ---------------------------------------------------------------------------
const TX = [250, 540, 830];
const TY = 1150;
const TS = 0.74;
type TuerZustand = { offen?: number; inhalt?: "auto" | "ziege" | null; markiert?: string };
/** `rein` = Start des Auftritts (gestaffelt). */
const Tueren: React.FC<{ t: number; rein?: number; z?: TuerZustand[]; s?: number }> = ({ t, rein = -9, z = [], s = TS }) => (
  <>
    {TX.map((x, i) => {
      const sc = pop(t, rein + i * 0.14, 240, 13);
      if (sc <= 0.01) return null;
      const d = z[i] ?? {};
      return (
        <g key={i} transform={`translate(${x} ${TY}) scale(${sc})`}>
          <Tuer nr={i + 1} s={s} t={t} offen={d.offen ?? 0} inhalt={d.inhalt ?? null} markiert={d.markiert} farbe={["#ff8a3d", "#00a6d6", "#8e6cc7"][i]} />
        </g>
      );
    })}
  </>
);
/** HTML-Chip über einer Tür (x = Türmitte). */
const UeberTuer: React.FC<{ t: number; a: number; i: number; y?: number; children: React.ReactNode; b?: number }> = ({ t, a, i, y = 560, children, b = Infinity }) =>
  t > a - 0.05 && t < b + 0.3 ? (
    <div style={{ position: "absolute", left: TX[i] - 200, width: 400, top: y, display: "flex", justifyContent: "center", transform: `scale(${pop(t, a - 0.05, 240, 12)})`, opacity: t > b ? 1 - ease(t, b, b + 0.25) : 1 }}>{children}</div>
  ) : null;
const Bruch: React.FC<{ z: string; farbe: string; size?: number }> = ({ z, farbe, size = 76 }) => (
  <div style={{ background: farbe, border: `6px solid ${C.ink}`, borderRadius: 22, padding: "4px 22px", boxShadow: `6px 6px 0 ${C.ink}`, fontFamily: HEAD, fontWeight: 900, fontSize: size, color: "#fff", WebkitTextStroke: `3px ${C.ink}`, paintOrder: "stroke" }}>{z}</div>
);

// ---------------------------------------------------------------------------
// 1 · Hook: Drei Türen poppen auf, „5 Sekunden!“
// ---------------------------------------------------------------------------
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const a5 = A("5");
  const aT = A("Tür", 1);
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: a5, zoom: 1.08, y: -30 }}>
        <Tueren t={t} rein={0} z={[{ markiert: t > aT ? C.accent : undefined }, {}, {}]} />
        <Figur t={t} x={110} y={BODEN} s={0.78} look="du" vonPose="zeigen" pose="schock" k={ease(t, a5, a5 + 0.3)} gefuehl={t > a5 ? "schock" : "zweifel"} />
      </Bild>
      <Mitte y={280} style={{ transform: `scale(${knall(t, 0.05)})` }}><Tafel size={104}>Wechseln?</Tafel></Mitte>
      {t > a5 - 0.05 ? (
        <Mitte y={440} style={{ transform: `scale(${knall(t, a5 - 0.05)})` }}>
          <Gross size={110} farbe={C.red} style={{ WebkitTextStroke: `4px #fff` }}>5 Sekunden!</Gross>
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 2 · „Die meisten liegen hier falsch!“ – Spielleiter
// ---------------------------------------------------------------------------
const Meisten: React.FC<{ t: number }> = ({ t }) => {
  const aF = A("falsch", 1);
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: aF, zoom: 1.1, x: 60, y: -40 }}>
        <Figur t={t} x={320} y={BODEN} s={1.05} look="du" vonPose="huefte" pose="schock" k={ease(t, aF, aF + 0.3)} gefuehl={t > aF ? "schock" : "stolz"} />
        <FigHost x={760} y={BODEN} s={1.5} blick={-0.5} greif={ease(t, aF - 0.2, aF + 0.2)} atem={Math.sin(t * 3)} />
      </Bild>
      <Mitte y={280}><Tafel size={92}>Die meisten …</Tafel></Mitte>
      {t > aF - 0.05 ? <Stamp t={t} a={aF} text="FALSCH!" x={540} y={520} size={120} rot={-7} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 3 · Das Rätsel: Auto, Ziegen, Tür 1, Moderator öffnet Tür 3
// ---------------------------------------------------------------------------
const Raetsel: React.FC<{ t: number }> = ({ t }) => {
  const aDrei = A("drei", 1), aAuto = A("Auto", 1), aZ = A("Ziege", 1), aW = A("wählst"), a1 = A("1", 1), aMo = A("Moderator", 1), aWe = A("weiß"),
    a3 = A("3", 1), aZ2 = A("Ziege", 2), aB = A("Bleibst"), aWe2 = A("wechselst", { ab: aB }), a2 = A("2", 1);
  const offen3 = ease(t, a3, a3 + 0.5);
  const host = t > aMo - 0.1;
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: a3, zoom: 1.06, y: -20 }}>
        <Tueren t={t} rein={aDrei - 0.05} z={[{ markiert: t > a1 - 0.05 ? C.accent : undefined }, { markiert: t > aWe2 ? C.yellow : undefined }, { offen: offen3, inhalt: "ziege" }]} />
        <Figur t={t} x={110} y={BODEN} s={0.78} look="du" vonPose="stehen" pose={t > aB ? "denken" : "zeigen"} k={ease(t, t > aB ? aB : aW, (t > aB ? aB : aW) + 0.3)} gefuehl={t > aB ? "zweifel" : "froh"} />
        {host ? <g transform={`translate(${970 + 200 * (1 - ease(t, aMo - 0.1, aMo + 0.3))} 0)`}><FigHost x={0} y={BODEN} s={1.0} blick={-0.6} greif={ease(t, a3 - 0.2, a3 + 0.2)} atem={Math.sin(t * 3)} /></g> : null}
      </Bild>
      {/* Was steckt dahinter: 1 Auto, 2 Ziegen */}
      {t < aW - 0.1 && t > aAuto - 0.05 ? (
        <Mitte y={260} style={{ gap: 26 }}>
          <div style={{ transform: `scale(${pop(t, aAuto - 0.05, 240, 12)})` }}>
            <svg width={300} height={230} viewBox="-150 -200 300 230"><Auto s={1.1} /></svg>
          </div>
          {t > aZ - 0.05 ? [0, 1].map((k) => (
            <div key={k} style={{ transform: `scale(${pop(t, aZ - 0.05 + k * 0.12, 240, 12)})` }}>
              <svg width={220} height={230} viewBox="-110 -220 240 230"><Ziege s={1.0} /></svg>
            </div>
          )) : null}
        </Mitte>
      ) : null}
      <Rein t={t} a={aW} b={aMo - 0.1} y={290}><Tafel size={92}>Du wählst Tür <span style={{ color: C.accent }}>1</span></Tafel></Rein>
      <Rein t={t} a={aMo} b={a3 - 0.1} y={290}><Tafel size={80}>Moderator {t > aWe - 0.05 ? <span style={{ color: C.green }}>weiß Bescheid</span> : "…"}</Tafel></Rein>
      <Rein t={t} a={a3} b={aB - 0.1} y={290}><Tafel size={84}>Tür 3: <span style={{ color: C.muted }}>Ziege!</span></Tafel></Rein>
      {t > aZ2 - 0.05 && t < aB ? <Sprechblase t={t} a={aZ2} b={aB - 0.05} x={830} y={520} text="Mäh!" breite={240} /> : null}
      <Rein t={t} a={aB} y={290}><Tafel size={80}><span style={{ color: C.accent }}>Bleiben</span> oder <span style={{ color: "#0089b5" }}>wechseln</span>?</Tafel></Rein>
      {t > aWe2 - 0.05 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M${TX[0]} 600 Q ${(TX[0] + TX[1]) / 2} ${480} ${TX[1] - 20} 590`} fill="none" stroke={C.ink} strokeWidth={14} strokeLinecap="round"
            strokeDasharray={`${520 * ease(t, aWe2, aWe2 + 0.4)} 600`} />
          {t > aWe2 + 0.35 ? <path d={`M${TX[1] - 60} 560 L ${TX[1] - 14} 594 L ${TX[1] - 70} 616`} fill="none" stroke={C.ink} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" /> : null}
        </svg>
      ) : null}
      <Fragezeichen t={t} a={a2} y={440} />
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
      <Mitte y={1130}><Tafel size={70}><span style={{ color: C.accent }}>Tür 1</span> oder <span style={{ color: "#0089b5" }}>Tür 2</span>?</Tafel></Mitte>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 5 · Die Bauch-Antwort: 50 zu 50
// ---------------------------------------------------------------------------
const Falsch: React.FC<{ t: number }> = ({ t }) => {
  const aF = A("Falsch"), aF1 = A("fünfzig", 1), aF2 = A("fünfzig", 2);
  const strich = ease(t, aF + 0.15, aF + 0.45);
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: aF, zoom: 1.1, y: -60 }}>
        <Tueren t={t} z={[{ markiert: C.accent }, {}, { offen: 1, inhalt: "ziege" }]} />
        <Figur t={t} x={110} y={BODEN} s={0.78} look="du" vonPose="huefte" pose={t > aF ? "schock" : "huefte"} k={ease(t, aF, aF + 0.3)} gefuehl={t > aF ? "schock" : "stolz"} />
      </Bild>
      <Sprechblase t={t} a={S5} b={aF - 0.05} x={330} y={700} text="Egal!" breite={260} />
      {t > aF - 0.05 ? <Stamp t={t} a={aF} text="FALSCH" x={540} y={300} size={130} rot={-8} /> : null}
      {[0, 1].map((i) => (
        <UeberTuer key={i} t={t} a={[aF1, aF2][i]} i={i} y={470}>
          <div style={{ position: "relative" }}>
            <Bruch z="50 %" farbe={C.muted} />
            <div style={{ position: "absolute", left: -14, right: -14, top: "44%", height: 18, borderRadius: 9, background: C.red, transform: `rotate(-8deg) scaleX(${strich})`, transformOrigin: "left" }} />
          </div>
        </UeberTuer>
      ))}
    </>
  );
};

// ---------------------------------------------------------------------------
// 6 · Schau genau hin: 1/3 gegen 2/3, der Moderator verrät die Auto-Tür
// ---------------------------------------------------------------------------
const Schritt: React.FC<{ t: number }> = ({ t }) => {
  const aEr = A("erste", { ab: S6 }), aEi = A("einem", { ab: aEr }), aZw = A("zwei", { ab: aEr }), aMo = A("Moderator", { ab: S6 }), aNie = A("nie"), aAu = A("Auto", { ab: aNie });
  const offen3 = ease(t, aNie, aNie + 0.5);
  const rutsch = ease(t, aAu, aAu + 0.5); // 2/3 wandert ganz auf Tür 2
  const klammerL = interpolate(rutsch, [0, 1], [TX[1] - 140, TX[1] - 110]);
  const klammerR = interpolate(rutsch, [0, 1], [TX[2] + 140, TX[1] + 110]);
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: aZw, zoom: 1.05, y: -20 }}>
        <Tueren t={t} z={[{ markiert: C.accent }, { markiert: t > aAu ? C.green : undefined }, { offen: offen3, inhalt: "ziege" }]} />
        <Figur t={t} x={110} y={BODEN} s={0.78} look="du" vonPose="denken" pose={t > aAu ? "zeigen" : "denken"} k={ease(t, aAu, aAu + 0.3)} gefuehl={t > aAu ? "froh" : "zweifel"} />
        {t > aMo - 0.1 ? <g transform={`translate(${970 + 200 * (1 - ease(t, aMo - 0.1, aMo + 0.3))} 0)`}><FigHost x={0} y={BODEN} s={1.0} blick={-0.6} greif={ease(t, aNie - 0.2, aNie + 0.2)} atem={Math.sin(t * 3)} /></g> : null}
      </Bild>
      <UeberTuer t={t} a={aEi} i={0} y={480}><Bruch z="1/3" farbe={C.accent} size={90} /></UeberTuer>
      {t > aZw - 0.05 ? (
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${t < aZw + 0.3 ? pop(t, aZw - 0.05, 240, 12) : 1})`, transformOrigin: `${(klammerL + klammerR) / 2}px 560px` }}>
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
            <path d={`M${klammerL} 640 L ${klammerL} 600 L ${klammerR} 600 L ${klammerR} 640`} fill="none" stroke={C.green} strokeWidth={14} strokeLinejoin="round" />
          </svg>
          <div style={{ position: "absolute", left: (klammerL + klammerR) / 2 - 200, width: 400, top: 470, display: "flex", justifyContent: "center" }}><Bruch z="2/3" farbe={C.green} size={90} /></div>
        </div>
      ) : null}
      <Rein t={t} a={aMo} y={260} b={9999}><Tafel size={60} style={{ maxWidth: 820 }}>Moderator öffnet <span style={{ color: C.red }}>nie</span> die Auto-Tür</Tafel></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 7 · Auflösung: Wechseln!
// ---------------------------------------------------------------------------
const Aufloesung: React.FC<{ t: number }> = ({ t }) => {
  const aW = A("Wechseln"), aDr = A("drei", { ab: aW });
  const offen2 = ease(t, aW, aW + 0.5);
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: aW, zoom: 1.08, y: -40 }}>
        <Tueren t={t} z={[{ markiert: C.accent }, { markiert: C.green, offen: offen2, inhalt: "auto" }, { offen: 1, inhalt: "ziege" }]} />
        <Figur t={t} x={110} y={BODEN} s={0.78} look="du" vonPose="denken" pose={t > aW ? "jubeln" : "denken"} k={ease(t, aW, aW + 0.3)} gefuehl={t > aW ? "lachen" : "zweifel"} />
      </Bild>
      <Mitte y={270}><Tafel size={80}>Die richtige Antwort:</Tafel></Mitte>
      {t > aW - 0.05 ? <Stamp t={t} a={aW} text="WECHSELN!" x={540} y={470} size={140} rot={-6} farbe={C.green} /> : null}
      {t > aDr - 0.05 ? <Mitte y={1170} style={{ transform: `scale(${knall(t, aDr - 0.05)})` }}><Chip text="gewinnt 2 von 3" bg={C.green} size={56} /></Mitte> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 8 · Beleg: Marilyn vos Savant 1990, rund 10.000 Briefe
// ---------------------------------------------------------------------------
const Beleg: React.FC<{ t: number }> = ({ t }) => {
  const a10 = A("10.000"), aBr = A("Briefe"), aMe = A("meisten", 2), aRe = A("recht");
  const regen = t > aBr - 0.3 ? t - (aBr - 0.3) : -1;
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aMe, zoom: 1.06, y: -30 }}>
        {regen >= 0 ? Array.from({ length: 16 }, (_, i) => {
          const y = Math.min(1180 - (i % 4) * 26, 300 + (regen - i * 0.08) * 1400);
          if (regen < i * 0.08) return null;
          return <g key={i} transform={`translate(${150 + ((i * 263) % 780)} ${y}) rotate(${((i * 47) % 50) - 25}) scale(0.7)`}><Zettel zeilen={3} /></g>;
        }) : null}
        <Figur t={t} x={540} y={BODEN} s={1.0} look="du" vonPose="denken" pose={t > aRe ? "jubeln" : t > aMe ? "schock" : "denken"} k={ease(t, t > aRe ? aRe : aMe, (t > aRe ? aRe : aMe) + 0.3)} gefuehl={t > aRe ? "lachen" : t > aMe ? "schock" : "zweifel"} />
      </Bild>
      <SourceCard t={t} a={S8 + 0.1} b={a10 - 0.1} meta="PARADE · 1990" text="Kolumne von Marilyn vos Savant" top={270} />
      {t > a10 - 0.05 && t < aMe ? (
        <Mitte y={280} style={{ transform: `scale(${pop(t, a10 - 0.05, 240, 12)})` }}>
          <div style={{ background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 24, padding: "6px 34px", boxShadow: `8px 8px 0 ${C.ink}`, textAlign: "center" }}>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, letterSpacing: 4, color: C.muted }}>RUND</div>
            <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 130, lineHeight: 1, color: C.accent }}>{de(Math.round(countUp(t, a10 - 0.05, a10 + 0.6, 10000)))}</div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: 4, color: C.muted }}>BRIEFE · NYT 1991</div>
          </div>
        </Mitte>
      ) : null}
      {[0, 1, 2].map((i) => (
        <Sprechblase key={i} t={t} a={aMe + i * 0.22} b={aRe - 0.05} x={[260, 800, 540][i]} y={[420, 470, 300][i]} text="Falsch!" breite={260} links={i === 1} />
      ))}
      {t > aRe - 0.05 ? <Stamp t={t} a={aRe} text="SIE HATTE RECHT!" x={540} y={400} size={84} rot={-5} farbe={C.green} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 9 · Bonusfrage: 100 Türen, 98 Ziegen gehen auf
// ---------------------------------------------------------------------------
const Bonus: React.FC<{ t: number }> = ({ t }) => {
  const aH = A("Hundert"), aA = A("achtundneunzig"), aWe = A("Wechselst", { ab: S9 }), aK = A("Folg") - 1.0;
  const ANDERE = 57; // die eine andere Tür, die zu bleibt
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: aA, zoom: 1.04, y: -20 }}>
        {Array.from({ length: 100 }, (_, i) => {
          const r = Math.floor(i / 10), c = i % 10;
          const sc = pop(t, aH - 0.05 + (r + c) * 0.02, 240, 13);
          if (sc <= 0.01) return null;
          const zu = i === 0 || i === ANDERE;
          const auf = zu ? 0 : ease(t, aA + ((i * 37) % 100) * 0.012, aA + ((i * 37) % 100) * 0.012 + 0.3);
          return (
            <g key={i} transform={`translate(${135 + 90 * c} ${640 + 62 * r}) scale(${sc})`}>
              <rect x={-32} y={-50} width={64} height={52} rx={6} fill={auf > 0.5 ? "#1b1035" : i === 0 ? C.accent : i === ANDERE && t > aWe ? C.yellow : "#ff8a3d"} stroke={C.ink} strokeWidth={4} />
              {auf > 0.5 ? <g transform="translate(0 -4) scale(0.2)"><Ziege /></g> : null}
            </g>
          );
        })}
        <Figur t={t} x={110} y={BODEN} s={0.6} look="du" vonPose="stehen" pose="denken" k={ease(t, S9, S9 + 0.3)} gefuehl={t > aA ? "zweifel" : "neutral"} />
      </Bild>
      <Mitte y={250} style={{ transform: `scale(${pop(t, S9 - 0.05, 220, 13)})` }}><Chip text="Bonusfrage" bg={C.accent} size={60} /></Mitte>
      <Rein t={t} a={aH} b={aA - 0.1} y={380}><Tafel size={76}><span style={{ color: C.accent }}>100</span> Türen</Tafel></Rein>
      <Rein t={t} a={aA} b={aWe - 0.1} y={380}><Tafel size={76}><span style={{ color: C.muted }}>98</span> Ziegen auf</Tafel></Rein>
      <Rein t={t} a={aWe} y={380}><Tafel size={84}>Wechselst du?</Tafel></Rein>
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
// 10 · Schlussbild = Hook-Bild, jetzt durchschaut
// ---------------------------------------------------------------------------
const Schluss: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Bild t={t} kulisse="show">
      <Tueren t={t} z={[{ markiert: C.accent }, { markiert: C.green }, {}]} />
      <Figur t={t} x={110} y={BODEN} s={0.78} look="du" pose="zeigen" gefuehl="lachen" />
    </Bild>
    <Mitte y={280}><Tafel size={92}>Wechseln: <span style={{ color: C.green }}>2 von 3</span></Tafel></Mitte>
  </>
);

// ---------------------------------------------------------------------------
const STOSS = [A("5"), A("falsch", 1), A("3", 1), A("2", 1), A("Falsch"), A("zwei", { ab: S6 }), A("Wechseln"), A("meisten", 2), A("recht"), A("achtundneunzig")];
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
        <Teil t={t} a={S2} b={S3}><Meisten t={t} /></Teil>
        <Teil t={t} a={S3} b={CD}><Raetsel t={t} /></Teil>
        <Teil t={t} a={CD} b={Math.min(cdEnde, S5)}><Countdown t={t} /></Teil>
        <Teil t={t} a={S5} b={S6}><Falsch t={t} /></Teil>
        <Teil t={t} a={S6} b={S7}><Schritt t={t} /></Teil>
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
