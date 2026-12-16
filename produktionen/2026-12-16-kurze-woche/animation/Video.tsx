// Video „Kurze Woche vor Weihnachten“ – Warum-Format (Block, Hancock & Zakay 2010; Droit-Volet & Wearden 2016; Hammond 2012). Zeiten nur über Wortanker.
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  Bar, C, Captions, Chip, EndCard, FPS, HEAD, MONO, SourceCard, Stage, Stamp,
  at, clamp, countUp, ease, endOf, lin, makeChunks, pop, type Voice,
} from "../../basis/lib";
import { Figur, Sprechblase } from "../../basis/figuren";
import { BODEN, Geschenk, Handy, Stuhl, Szene as Bild, Tasse } from "../../basis/kulissen";
import { DuKopf, FigGestalt, FigHost } from "../../basis/personen";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
const E = (w: string, n: number | { ab: number } = 1) => endOf(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 1.9) * FPS);

// Szenengrenzen (Satzanfänge)
const S2 = A("Montag");
const S3 = A("Forscher");
const S4 = A("Aber", 1);
const S5 = A("Gehirn") - 0.25;
const S6 = A("zweite") - 0.25;
const S7 = A("Jetzt");
const S8 = A("Also");
const S9 = A("rast") - 0.3;
const S10 = A("Und", { ab: A("bleibt") });
const FOLG = A("Folg");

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
const knall = (t: number, a: number) => interpolate(t, [a, a + 0.12, a + 0.22], [2.2, 0.94, 1], clamp);
const Rein: React.FC<{ t: number; a: number; children: React.ReactNode; y: number; b?: number }> = ({ t, a, b = Infinity, children, y }) =>
  t > a - 0.05 && t < b + 0.3 ? <Mitte y={y} style={{ transform: `scale(${pop(t, a - 0.05, 240, 12)})`, opacity: t > b ? 1 - ease(t, b, b + 0.25) : 1 }}>{children}</Mitte> : null;
const Kasten: React.CSSProperties = { background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 24, padding: "6px 30px", boxShadow: `8px 8px 0 ${C.ink}` };

// Wanduhr (SVG, um 0,0). min = Minuten seit 12 Uhr.
const Uhr: React.FC<{ r: number; min: number; grau?: number; fluegel?: number }> = ({ r, min, grau = 0, fluegel = 0 }) => (
  <g>
    {fluegel > 0 ? [-1, 1].map((s) => (
      <path key={s} transform={`scale(${s} 1) rotate(${-20 * fluegel})`} d={`M${r * 0.8} ${-r * 0.2} q ${r * 0.9} ${-r * 0.9} ${r * 1.1} ${-r * 0.1} q ${-r * 0.3} ${r * 0.1} ${-r * 0.2} ${r * 0.45} q ${-r * 0.35} ${-r * 0.05} ${-r * 0.7} ${r * 0.2} Z`}
        fill="#fff" stroke={C.ink} strokeWidth={r * 0.05} strokeLinejoin="round" opacity={fluegel} />
    )) : null}
    <circle r={r} fill={C.red} stroke={C.ink} strokeWidth={r * 0.06} />
    <circle r={r * 0.84} fill={grau > 0.5 ? "#d9d9d9" : "#fff"} stroke={C.ink} strokeWidth={r * 0.035} />
    {Array.from({ length: 12 }, (_, i) => (
      <line key={i} x1={0} y1={-r * 0.72} x2={0} y2={-r * (i % 3 ? 0.66 : 0.6)} stroke={C.ink} strokeWidth={r * (i % 3 ? 0.025 : 0.045)} strokeLinecap="round" transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-r * 0.42} stroke={C.ink} strokeWidth={r * 0.07} strokeLinecap="round" transform={`rotate(${(min / 720) * 360})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.64} stroke={C.accent} strokeWidth={r * 0.045} strokeLinecap="round" transform={`rotate(${(min / 60) * 360})`} />
    <circle r={r * 0.07} fill={C.ink} />
  </g>
);
// Uhrzeit, die immer schneller läuft (Minuten), ab Sekunde a mit Grundtempo v (Minuten/s)
const zeitLauf = (t: number, a: number, v: number, schub = 0) => (t - a) * v + schub * Math.pow(Math.max(0, t - a), 2);

// Kalenderleiste Mo–Fr
const TAGE = ["MO", "DI", "MI", "DO", "FR"];
const Kalender: React.FC<{ t: number; an: number[] }> = ({ t, an }) => (
  <Mitte y={270} style={{ gap: 12 }}>
    {TAGE.map((d, i) => {
      const a = an[i], aktiv = t > a - 0.05, letzte = i === TAGE.length - 1;
      return (
        <div key={d} style={{ width: 132, height: 132, borderRadius: 20, border: `6px solid ${C.ink}`, background: aktiv ? (letzte ? C.red : C.yellow) : "#fff",
          boxShadow: `6px 6px 0 ${C.ink}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          transform: `scale(${aktiv ? (letzte ? knall(t, a) : pop(t, a - 0.05, 260, 11)) : 0.9})`, opacity: aktiv ? 1 : 0.6 }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 2, color: aktiv && letzte ? "#fff" : C.ink }}>{d}</div>
          <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 60, lineHeight: 1, color: aktiv && letzte ? "#fff" : C.ink }}>{aktiv ? "✓" : ""}</div>
        </div>
      );
    })}
  </Mitte>
);

// Erinnerungs-Foto (HTML)
const Foto: React.FC<{ farbe: string; rot: number; s?: number }> = ({ farbe, rot, s = 1 }) => (
  <div style={{ width: 150 * s, height: 120 * s, background: "#fff", border: `5px solid ${C.ink}`, borderRadius: 10, padding: 10 * s, transform: `rotate(${rot}deg)`, boxShadow: `5px 5px 0 ${C.ink}` }}>
    <div style={{ width: "100%", height: "100%", background: farbe, borderRadius: 4 }} />
  </div>
);
const FOTO_FARBEN = [C.accent, C.yellow, C.green, "#7fd3ff", "#8e6cc7", C.red];

// ---------------------------------------------------------------------------
// 1 · Hook: Uhr rast, du schaust zu
// ---------------------------------------------------------------------------
const HookBild: React.FC<{ t: number; ende?: boolean }> = ({ t, ende }) => {
  const aTr = ende ? 0 : A("trickst");
  const fall = ende ? 0 : interpolate(t, [0, 0.45], [-700, 0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const sprung = !ende && t > 0.45 ? Math.max(0, Math.sin((t - 0.45) * 14)) * 30 * Math.exp(-(t - 0.45) * 5) : 0;
  const min = zeitLauf(t, 0, 120, ende ? 0 : 160);
  return (
    <Bild t={t} kulisse="weihnachten" kamera={ende ? undefined : { a: aTr, zoom: 1.08, y: -30 }}>
      <g transform={`translate(540 ${500 + fall - sprung})`}><Uhr r={200} min={min} /></g>
      <Figur t={t} x={540} y={BODEN} s={1.0} look="du" vonPose="stehen" pose={ende ? "jubeln" : t > aTr ? "schock" : "stehen"} k={ende ? 1 : ease(t, aTr, aTr + 0.3)}
        gefuehl={ende ? "lachen" : t > aTr ? "schock" : "zweifel"} blick={0} />
    </Bild>
  );
};
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const aK = A("kürzer", 1);
  return (
    <>
      <HookBild t={t} />
      {t > aK - 0.05 ? <div style={{ position: "absolute", left: 90, top: 740, transform: `scale(${knall(t, aK)}) rotate(-8deg)` }}><Chip text="7 Tage" bg={C.yellow} size={58} /></div> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 2 · Die Woche: Mo Geschenke, Di Feier, Mi Plätzchen, zack Freitag
// ---------------------------------------------------------------------------
const Woche: React.FC<{ t: number }> = ({ t }) => {
  const aMo = A("Montag"), aDi = A("Dienstag"), aMi = A("Mittwoch"), aZa = A("Zack"), aFr = A("Freitag");
  const an = [aMo, aDi, aMi, aZa + 0.1, aFr];
  return (
    <>
      {t < aDi - 0.05 ? (
        <Bild t={t} kulisse="laden" kamera={{ a: aMo + 0.2, zoom: 1.06, y: -20 }}>
          <Figur t={t} x={540} y={BODEN} s={1.1} look="du" vonPose="gehen" pose="halten" k={ease(t, aMo, aMo + 0.4)} gefuehl="froh" haelt={<Geschenk s={0.8} farbe={C.accent} />} />
        </Bild>
      ) : t < aMi - 0.05 ? (
        <Bild t={t} kulisse="buero" kamera={{ a: aDi + 0.2, zoom: 1.06, y: -20 }}>
          <Figur t={t} x={330} y={BODEN} s={1.05} look="du" vonPose="stehen" pose="jubeln" k={ease(t, aDi, aDi + 0.3)} gefuehl="lachen" />
          <Figur t={t} x={760} y={BODEN} s={1.05} look="kumpel" richtung={-1} vonPose="stehen" pose="jubeln" k={ease(t, aDi + 0.15, aDi + 0.45)} gefuehl="lachen" />
        </Bild>
      ) : (
        <Bild t={t} kulisse="kueche" kamera={{ a: aFr, zoom: 1.12, y: -60 }}>
          <Figur t={t} x={330} y={BODEN} s={1.05} look="oma" pose="halten" gefuehl="froh" haelt={<Tasse />} />
          <Figur t={t} x={760} y={BODEN} s={1.05} look="du" richtung={-1} vonPose="halten" pose={t > aFr ? "schock" : "halten"} k={ease(t, aFr, aFr + 0.3)}
            gefuehl={t > aFr ? "schock" : "froh"} haelt={t < aFr ? <Tasse /> : undefined} />
        </Bild>
      )}
      <Kalender t={t} an={an} />
      <Rein t={t} a={aMo + 0.15} b={aDi - 0.1} y={480}><Chip text="Geschenke" bg={C.accent} size={54} /></Rein>
      <Rein t={t} a={aDi + 0.2} b={aMi - 0.1} y={480}><Chip text="Weihnachtsfeier" bg={C.green} size={54} /></Rein>
      <Rein t={t} a={aMi + 0.2} b={aZa - 0.05} y={480}><Chip text="Plätzchen" bg={C.yellow} size={54} /></Rein>
      {t > aFr - 0.05 ? <Stamp t={t} a={aFr} text="SCHON FREITAG?!" x={540} y={520} size={86} rot={-5} farbe={C.red} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 3 · Beleg: 117 Experimente, Kopf voll = Zeit kürzer
// ---------------------------------------------------------------------------
const Beleg: React.FC<{ t: number }> = ({ t }) => {
  const a117 = A("117"), aJe = A("Je"), aTun = A("tun"), aKu = A("kürzer", 2);
  const uhrS = 1 - 0.45 * ease(t, aKu, aKu + 0.5);
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aJe, zoom: 1.06, y: -30 }}>
        <FigHost x={740} y={BODEN} s={1.5} blick={-0.5} greif={ease(t, A("ausgewertet") - 0.2, A("ausgewertet") + 0.2)} atem={Math.sin(t * 3)} />
        <Figur t={t} x={300} y={BODEN} s={1.0} look="du" vonPose="denken" pose={t > aKu ? "schock" : "denken"} k={ease(t, aKu, aKu + 0.3)} gefuehl={t > aKu ? "schock" : "zweifel"} blick={0.6} />
      </Bild>
      <SourceCard t={t} a={S3 + 0.1} b={aJe - 0.1} meta="BLOCK, HANCOCK & ZAKAY · 2010" text="Metaanalyse zum Zeitgefühl" top={270} />
      {t > a117 - 0.1 && t < aJe + 0.2 ? (
        <Mitte y={470} style={{ flexDirection: "column", transform: `scale(${pop(t, a117 - 0.1, 240, 12)})`, opacity: 1 - ease(t, aJe - 0.1, aJe + 0.2) }}>
          <div style={{ ...Kasten, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 170, lineHeight: 1, color: C.accent }}>{Math.round(countUp(t, a117 - 0.5, a117, 117))}</div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: 5, color: C.muted }}>EXPERIMENTE</div>
          </div>
        </Mitte>
      ) : null}
      {t > aJe - 0.05 ? (
        <div style={{ position: "absolute", left: 120, right: 120, top: 280, ...Kasten, padding: "22px 30px", transform: `translateY(${(1 - pop(t, aJe - 0.05, 220, 13)) * 60}px)` }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 38, letterSpacing: 3, color: C.ink, marginBottom: 14 }}>KOPF HAT ZU TUN</div>
          <Bar t={t} a={aJe} b={aTun + 0.2} wert={0.95} farbe={C.red} w={600} h={56} />
          <div style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 18, opacity: t > aKu - 0.1 ? 1 : 0 }}>
            <svg width={150} height={150} viewBox="-75 -75 150 150"><g transform={`scale(${uhrS})`}><Uhr r={66} min={zeitLauf(t, 0, 60)} /></g></svg>
            <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 68, color: C.ink }}>Zeit: <span style={{ color: C.accent }}>kürzer</span></div>
          </div>
        </div>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 4 · Warum? (Reaktionskopf)
// ---------------------------------------------------------------------------
const Warum: React.FC<{ t: number }> = ({ t }) => {
  const aW = A("warum"), aG = A("genauer");
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform={`translate(0 ${(1 - pop(t, S4, 200, 13)) * 300})`}>
          <DuKopf x={540} y={820} r={300 + 20 * ease(t, aG, aG + 0.3)} gefuehl={t > aG ? "staunen" : "zweifel"} schweiss={false} />
        </g>
      </svg>
      <Rein t={t} a={aW} y={290}><Gross size={150} farbe={C.accent}>WARUM?</Gross></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 5 · Mechanik: Gehirn zählt mit – Aufgaben verdrängen die Uhr
// ---------------------------------------------------------------------------
const AUFGABEN = [["Geschenke", C.accent], ["Mails", "#7fd3ff"], ["Plätzchen", C.yellow], ["Karten", C.green]] as const;
const Mechanik: React.FC<{ t: number }> = ({ t }) => {
  const aZ = A("zählt"), aAuf = A("Aufgaben"), aVoll = A("voll"), aAm = A("Aufmerksamkeit"), aSt = A("Stunden"), aRa = A("rauschen");
  const grau = ease(t, aAm, aAm + 0.3);
  const tempo = t > aSt ? zeitLauf(t, aSt, 400, 300) : 0;
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aSt, zoom: 1.08, y: -40 }}>
        <Stuhl x={540} y={BODEN} s={1.0} />
        <Figur t={t} x={560} y={BODEN} s={1.05} look="du" vonPose="sitzen" pose={t > aAuf ? "handy" : "sitzen"} k={ease(t, aAuf, aAuf + 0.3)}
          gefuehl={t > aSt ? "muede" : t > aAuf ? "zweifel" : "froh"} haelt={t > aAuf ? <Handy /> : <Tasse />} />
      </Bild>
      {/* Denkblase mit Uhr */}
      <div style={{ position: "absolute", left: 160, top: 250, width: 760, height: 400, background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 120, boxShadow: `8px 8px 0 ${C.ink}`,
        transform: `scale(${pop(t, S5 + 0.1, 220, 13)})` }}>
        <svg width={760} height={400} style={{ position: "absolute", left: 0, top: 0 }}>
          <g transform={`translate(380 200) scale(${1 + 0.08 * ease(t, aZ, aZ + 0.3) - 0.08 * ease(t, aZ + 0.3, aZ + 0.6)})`} opacity={1 - 0.55 * grau}>
            <Uhr r={135} min={zeitLauf(t, S5, 6) + tempo} grau={grau} />
          </g>
        </svg>
        {AUFGABEN.map(([txt, f], i) => {
          const a = aAuf + i * 0.22, p = pop(t, a, 260, 12);
          return t > a ? (
            <div key={txt} style={{ position: "absolute", left: [40, 420, 70, 400][i], top: [30, 50, 260, 270][i], transform: `scale(${p}) rotate(${[-8, 6, 5, -6][i]}deg)` }}>
              <Chip text={txt} bg={f} size={50} />
            </div>
          ) : null;
        })}
        {t > aVoll - 0.05 ? <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", transform: `scale(${knall(t, aVoll)}) rotate(-6deg)` }}>
          <Chip text="Kopf voll" bg={C.red} size={64} /></div> : null}
      </div>
      <div style={{ position: "absolute", left: 260, top: 665, width: 40, height: 40, borderRadius: 99, background: "#fff", border: `5px solid ${C.ink}`, opacity: pop(t, S5 + 0.1) }} />
      {t > aRa - 0.1 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1150, height: 90, overflow: "hidden" }}>
          {["13:00", "14:00", "15:00", "16:00", "17:00", "18:00"].map((h, i) => {
            const x = 1100 - (t - aRa - i * 0.18) * 1500;
            return <div key={h} style={{ position: "absolute", left: x, top: 6 }}><Chip text={h} bg={C.ink} size={46} /></div>;
          })}
        </div>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 6 · Zweite Studie: glücklich + bei der Sache = Zeit fliegt
// ---------------------------------------------------------------------------
const Studie2: React.FC<{ t: number }> = ({ t }) => {
  const aGl = A("glücklich"), aSa = A("Sache", 1), aFl = A("fliegt");
  const flug = ease(t, aFl, aFl + 0.9);
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aGl, zoom: 1.06, y: -20 }}>
        <Figur t={t} x={330} y={BODEN} s={1.05} look="du" vonPose="stehen" pose={t > aGl ? "jubeln" : "stehen"} k={ease(t, aGl, aGl + 0.3)} gefuehl={t > aGl ? "lachen" : "froh"} />
        <Figur t={t} x={760} y={BODEN} s={1.05} look="freundin" richtung={-1} vonPose="stehen" pose={t > aSa ? "halten" : "stehen"} k={ease(t, aSa, aSa + 0.3)} gefuehl="lachen"
          haelt={t > aSa ? <Geschenk s={0.7} farbe={C.yellow} /> : undefined} />
        {t > aFl - 0.3 ? (
          <g transform={`translate(${540 + 300 * flug} ${640 - 520 * flug}) rotate(${25 * flug})`}><Uhr r={110} min={zeitLauf(t, aFl - 0.3, 300)} fluegel={ease(t, aFl - 0.3, aFl)} /></g>
        ) : null}
      </Bild>
      <SourceCard t={t} a={S6 + 0.1} b={aFl - 0.1} meta="DROIT-VOLET & WEARDEN · 2016" text="Zeitgefühl im Alltag" top={270} />
      <Mitte y={500} style={{ gap: 24 }}>
        {t > aGl - 0.05 ? <div style={{ transform: `scale(${pop(t, aGl - 0.05, 260, 11)})` }}><Chip text="glücklich" bg={C.green} size={54} /></div> : null}
        {t > aSa - 0.05 ? <div style={{ transform: `scale(${pop(t, aSa - 0.05, 260, 11)})` }}><Chip text="bei der Sache" bg={C.accent} size={54} /></div> : null}
      </Mitte>
    </>
  );
};

// ---------------------------------------------------------------------------
// 7 · Der Trick: im Rückblick dreht es sich um
// ---------------------------------------------------------------------------
const Trick: React.FC<{ t: number }> = ({ t }) => {
  const aTr = A("Trick"), aRb = A("Rückblick"), aDr = A("dreht"), aVo = A("Volle"), aEr = A("Erlebnissen"), aLa = A("lang"), aGl = A("Gleiche"), aSo = A("Sofa"), aSch = A("schrumpfen");
  if (t < aVo - 0.1) {
    return (
      <>
        <Bild t={t} kulisse="leer" kamera={{ a: aDr, zoom: 1.08, y: -40 }}>
          <FigGestalt x={540} y={BODEN} s={1.5} blick={0} greif={ease(t, aTr, aTr + 0.3)} atem={Math.sin(t * 3)} />
        </Bild>
        <Rein t={t} a={aTr} b={aRb - 0.1} y={300}><Gross size={130} farbe={C.accent} style={Kasten}>DER TRICK</Gross></Rein>
        <Rein t={t} a={aRb} y={300}><Chip text="Im Rückblick" bg={C.yellow} size={70} /></Rein>
        {t > aDr - 0.05 ? <div style={{ position: "absolute", left: 0, right: 0, top: 450, display: "flex", justifyContent: "center", transform: `rotate(${180 * ease(t, aDr, aDr + 0.5)}deg) scale(${pop(t, aDr - 0.05)})` }}>
          <Gross size={150} farbe={C.ink}>⇄</Gross></div> : null}
      </>
    );
  }
  const n = Math.round(6 * ease(t, aEr - 0.1, aEr + 0.6));
  const schrumpf = 1 - 0.6 * ease(t, aSch, aSch + 0.6);
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aSo, zoom: 1.04, x: -20 }}>
        <Figur t={t} x={290} y={BODEN} s={0.95} look="du" vonPose="stehen" pose="jubeln" k={ease(t, aVo, aVo + 0.3)} gefuehl="lachen" />
        {t > aGl - 0.1 ? <Stuhl x={780} y={BODEN} s={0.95} farbe="#8e6cc7" /> : null}
        {t > aGl - 0.1 ? <Figur t={t} x={800} y={BODEN} s={0.95} look="du" richtung={-1} pose="sitzen" gefuehl={t > aSch ? "muede" : "neutral"} haelt={<Handy />} /> : null}
      </Bild>
      {/* links: volle Tage = viele Fotos */}
      <div style={{ position: "absolute", left: 90, top: 270, width: 420, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <div style={{ transform: `scale(${pop(t, aVo - 0.05, 240, 12)})` }}><Chip text="Volle Tage" bg={C.green} size={46} /></div>
        <div style={{ display: "flex", flexWrap: "wrap", width: 400, justifyContent: "center", gap: 4 }}>
          {FOTO_FARBEN.slice(0, n).map((f, i) => <div key={i} style={{ transform: `scale(${pop(t, aEr - 0.1 + i * 0.1, 260, 11)})` }}><Foto farbe={f} rot={[-6, 5, -3, 7, -5, 4][i]} s={0.78} /></div>)}
        </div>
        {t > aLa - 0.05 ? <div style={{ transform: `scale(${knall(t, aLa)})` }}><Chip text="wirkt lang" bg={C.ink} size={44} /></div> : null}
      </div>
      {/* rechts: gleiche Tage = wenig Erinnerung */}
      {t > aGl - 0.05 ? (
        <div style={{ position: "absolute", left: 560, top: 270, width: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <div style={{ transform: `scale(${pop(t, aGl - 0.05, 240, 12)})` }}><Chip text="Gleiche Tage" bg={C.muted} size={46} /></div>
          <div style={{ transform: `scale(${schrumpf})`, transformOrigin: "50% 0%" }}><Foto farbe="#bbbbbb" rot={3} s={1.2} /></div>
          {t > aSch - 0.05 ? <div style={{ transform: `scale(${knall(t, aSch)})` }}><Chip text="schrumpft" bg={C.red} size={44} /></div> : null}
        </div>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 8 · Regel: nicht nur abhaken – eine Sache neu
// ---------------------------------------------------------------------------
const Regel: React.FC<{ t: number }> = ({ t }) => {
  const aHak = A("Hak"), aMa = A("Mach"), aNeu = A("neu"), aAb = A("Abendspaziergang"), aWm = A("Weihnachtsmarkt"), aRe = A("reicht");
  const markt = t > aAb - 0.15;
  return (
    <>
      {!markt ? (
        <Bild t={t} kulisse="buero" kamera={{ a: aMa, zoom: 1.06, y: -30 }}>
          <Figur t={t} x={540} y={BODEN} s={1.1} look="du" vonPose="halten" pose={t > aMa ? "zeigen" : "halten"} k={ease(t, aMa, aMa + 0.3)} gefuehl={t > aMa ? "stolz" : "muede"}
            haelt={t < aMa ? <Handy /> : undefined} />
        </Bild>
      ) : (
        <Bild t={t} kulisse="weihnachten" kamera={{ a: aRe, zoom: 1.06, y: -30 }}>
          <Figur t={t} x={330} y={BODEN} s={1.05} look="du" vonPose="gehen" pose={t > aWm ? "winken" : "gehen"} k={ease(t, aWm, aWm + 0.3)} gefuehl="lachen" />
          <Figur t={t} x={760} y={BODEN} s={1.05} look="freundin" richtung={-1} vonPose="gehen" pose={t > aRe ? "jubeln" : "gehen"} k={ease(t, aRe, aRe + 0.3)} gefuehl="verliebt" haelt={<Tasse />} />
        </Bild>
      )}
      {t > aHak - 0.05 && t < aMa + 0.2 ? (
        <Mitte y={300} style={{ gap: 20, transform: `scale(${pop(t, aHak - 0.05, 240, 12)})`, opacity: 1 - ease(t, aMa - 0.1, aMa + 0.2) }}>
          {["✓", "✓", "✓"].map((c, i) => <div key={i} style={{ width: 120, height: 120, ...Kasten, padding: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 80, color: C.muted }}>{c}</div>)}
        </Mitte>
      ) : null}
      {t > aHak + 0.3 && t < aMa + 0.2 ? <Stamp t={t} a={aHak + 0.3} text="NICHT NUR ABHAKEN" x={540} y={530} size={64} rot={-5} farbe={C.red} /> : null}
      <Rein t={t} a={aNeu} b={aAb - 0.15} y={300}><Gross size={96} style={Kasten}>1 Sache <span style={{ color: C.green }}>neu</span></Gross></Rein>
      <Rein t={t} a={aWm} y={300}><Chip text="Abendspaziergang" bg={C.yellow} size={56} /></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 9 · Pointe: zurück zum Hook-Bild – rast, aber bleibt
// ---------------------------------------------------------------------------
const Pointe: React.FC<{ t: number }> = ({ t }) => {
  const aBl = A("bleibt");
  return (
    <>
      <HookBild t={t} ende />
      <div style={{ position: "absolute", left: 90, top: 740, transform: "rotate(-8deg)" }}><Chip text="7 Tage" bg={C.yellow} size={58} /></div>
      {t > aBl - 0.05 ? (
        <div style={{ position: "absolute", left: 700, top: 690, display: "flex", flexDirection: "column", gap: 8, transform: `scale(${pop(t, aBl - 0.05, 240, 12)})` }}>
          <Foto farbe={C.accent} rot={6} s={0.8} /><Foto farbe={C.green} rot={-5} s={0.8} />
        </div>
      ) : null}
      {t > aBl - 0.05 ? <Stamp t={t} a={aBl} text="BLEIBT!" x={540} y={330} size={130} rot={-6} farbe={C.green} /> : null}
    </>
  );
};

const Frage: React.FC<{ t: number }> = ({ t }) => {
  const aSt = A("Stress"), aVf = A("Vorfreude"), aKomm = A("Kommentare");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aVf, zoom: 1.05, y: -20 }}>
        <Figur t={t} x={540} y={BODEN} s={1.05} look="du" vonPose="denken" pose={t > aVf ? "schulter" : "denken"} k={ease(t, aVf, aVf + 0.3)} gefuehl={t > aVf ? "froh" : "zweifel"} />
      </Bild>
      <Mitte y={270}><Gross size={84} style={Kasten}>Deine Woche?</Gross></Mitte>
      <Mitte y={450} style={{ gap: 30 }}>
        {t > aSt - 0.05 ? <div style={{ transform: `scale(${pop(t, aSt - 0.05, 260, 11)})` }}><Chip text="Stress" bg={C.red} size={60} /></div> : null}
        {t > aVf - 0.05 ? <div style={{ transform: `scale(${pop(t, aVf - 0.05, 260, 11)})` }}><Chip text="Vorfreude" bg={C.green} size={60} /></div> : null}
      </Mitte>
      {t > aKomm - 0.3 ? (
        <Mitte y={1170} style={{ transform: `scale(${pop(t, aKomm - 0.3, 260, 10)})` }}>
          <div style={{ background: C.accent, border: `6px solid ${C.ink}`, borderRadius: 26, padding: "12px 32px", boxShadow: `8px 8px 0 ${C.ink}`, fontFamily: HEAD, fontWeight: 900, fontSize: 56, color: "#fff" }}>Ab in die Kommentare</div>
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
const STOSS = [
  ["trickst"], ["Montag"], ["Dienstag"], ["Mittwoch"], ["Freitag"], ["117"], ["tun"], ["warum"], ["zählt"], ["voll"],
  ["Stunden"], ["glücklich"], ["fliegt"], ["Trick"], ["Volle"], ["Sofa"], ["Hak"], ["Weihnachtsmarkt"], ["bleibt"], ["Kommentare"],
].map(([w]) => A(w as string));
const stoss = (t: number) => STOSS.reduce((m, a) => Math.max(m, t < a ? 0 : t < a + 0.12 ? (t - a) / 0.12 : Math.max(0, 1 - (t - a - 0.12) / 0.5)), 0);

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = stoss(t);
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.04 * k}) translateY(${-10 * k}px)`, transformOrigin: "50% 40%" }}>
        <Teil t={t} a={0} b={S2}><Hook t={t} /></Teil>
        <Teil t={t} a={S2} b={S3}><Woche t={t} /></Teil>
        <Teil t={t} a={S3} b={S4}><Beleg t={t} /></Teil>
        <Teil t={t} a={S4} b={S5}><Warum t={t} /></Teil>
        <Teil t={t} a={S5} b={S6}><Mechanik t={t} /></Teil>
        <Teil t={t} a={S6} b={S7}><Studie2 t={t} /></Teil>
        <Teil t={t} a={S7} b={S8}><Trick t={t} /></Teil>
        <Teil t={t} a={S8} b={S9}><Regel t={t} /></Teil>
        <Teil t={t} a={S9} b={S10}><Pointe t={t} /></Teil>
        <Teil t={t} a={S10} b={FOLG}><Frage t={t} /></Teil>
        <Teil t={t} a={FOLG} b={9999}><Pointe t={t} /></Teil>
      </div>
      <EndCard t={t} a={FOLG} top={1170} />
      <Captions t={t} chunks={CHUNKS} />
    </Stage>
  );
};
