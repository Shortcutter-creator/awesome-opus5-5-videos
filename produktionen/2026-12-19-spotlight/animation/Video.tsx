// Video „Spotlight-Effekt“ – Kopf-Format (Gilovich, Medvec & Savitsky 2000; Savitsky, Epley & Gilovich 2001). Zeiten nur über Wortanker.
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  Bar, C, Captions, Chip, EndCard, FPS, HEAD, MONO, SourceCard, Stage, Stamp,
  at, clamp, ease, makeChunks, pop, type Voice,
} from "../../basis/lib";
import { Figur, Sprechblase, type Look } from "../../basis/figuren";
import { BODEN, Dunkel, Handy, Stuhl, Szene as Bild, Tasse } from "../../basis/kulissen";
import { DuKopf, FigGestalt, FigHost } from "../../basis/personen";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 1.9) * FPS);

// Szenengrenzen (Satzanfänge)
const S2 = A("Forscher");
const S3 = A("Dann");
const S4 = A("Aber", 1);
const S5 = A("erlebst") - 0.25;
const S6 = A("Und", { ab: A("außen") });
const S7 = A("Eine");
const S8 = A("Kaffeefleck") - 0.2;
const S9 = A("Also");
const S10 = A("stehst") - 0.2;
const S11 = A("Was", { ab: A("eigenen", 2) });
const FOLG = A("Folg");

// „du“ im peinlichen Shirt (gelb mit Punkten)
const DU_SHIRT: Look = { haut: "#f2c29b", haare: "#3b2a20", frisur: "seite", oberteil: "#ffd23f", hose: "#2f3a56", schuhe: "#ffffff", muster: "punkte" };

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

// Scheinwerfer-Kegel von oben (SVG), Mitte unten bei x
const Kegel: React.FC<{ x: number; an: number; farbe?: string; breit?: number }> = ({ x, an, farbe = "#fff6c2", breit = 230 }) =>
  an > 0.01 ? (
    <g opacity={an}>
      <path d={`M${x - 40} -40 L ${x + 40} -40 L ${x + breit} ${BODEN + 10} L ${x - breit} ${BODEN + 10} Z`} fill={farbe} opacity={0.45} />
      <ellipse cx={x} cy={BODEN + 8} rx={breit} ry={40} fill={farbe} opacity={0.7} />
    </g>
  ) : null;

// Peinliches T-Shirt (HTML-SVG): gelbes Shirt mit Glitzer-Herz und Sternen
const Shirt: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <svg width={380 * s} height={340 * s} viewBox="-190 -170 380 340">
    <path d="M-70 -150 Q 0 -110 70 -150 L 180 -90 L 140 -10 L 100 -30 L 100 160 L -100 160 L -100 -30 L -140 -10 L -180 -90 Z" fill="#ffd23f" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
    <path d="M0 90 C -110 20 -80 -60 -30 -50 C -10 -46 0 -30 0 -20 C 0 -30 10 -46 30 -50 C 80 -60 110 20 0 90 Z" fill="#ff3d7f" stroke={C.ink} strokeWidth={8} />
    {[[-60, -80], [70, -70], [-75, 110], [75, 115], [0, -100]].map(([x, y], i) => (
      <path key={i} transform={`translate(${x} ${y}) scale(${i === 4 ? 0.8 : 0.6})`} d="M0 -26 L 8 -8 L 27 -6 L 12 7 L 17 26 L 0 15 L -17 26 L -12 7 L -27 -6 L -8 -8 Z" fill="#fff" stroke={C.ink} strokeWidth={5} />
    ))}
  </svg>
);

// ---------------------------------------------------------------------------
// 1 · Hook: du stolperst im Bus-/Straßen-Scheinwerfer, alle gucken (scheinbar)
// ---------------------------------------------------------------------------
const HookBild: React.FC<{ t: number; ende?: boolean }> = ({ t, ende }) => {
  const aAl = ende ? 0 : A("alle"), aFa = ende ? 0 : A("Falsch");
  const kipp = ende ? 0 : interpolate(t, [0.1, 0.45, 0.9, 1.3], [0, 22, 14, 0], clamp);
  const lauf = ende ? 0 : interpolate(t, [0, 1.2], [-180, 0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const wegsehen = ende ? 1 : ease(t, aFa, aFa + 0.4);
  const licht = ende ? 0.55 : 0.55;
  return (
    <Bild t={t} kulisse="strasse" kamera={ende ? undefined : { a: aFa, zoom: 1.1, y: -50 }}>
      <Dunkel staerke={licht} id={ende ? "hookE" : "hook"} licht={[{ x: 540, y: 980, r: 420 }, ...(ende ? [{ x: 170, y: 1000, r: 260 }, { x: 910, y: 1000, r: 260 }] : [])]} />
      <Kegel x={540} an={1} />
      {ende ? <><Kegel x={170} an={0.8} farbe="#c9f0ff" breit={150} /><Kegel x={910} an={0.8} farbe="#ffd9ec" breit={150} /></> : null}
      <Figur t={t} x={170} y={BODEN} s={0.85} look="freundin" richtung={wegsehen > 0.5 ? -1 : 1} pose={wegsehen > 0.5 ? "handy" : "stehen"} gefuehl={wegsehen > 0.5 ? "neutral" : "zweifel"} blick={wegsehen > 0.5 ? -1 : 1}
        haelt={wegsehen > 0.5 ? <Handy /> : undefined} />
      <Figur t={t} x={910} y={BODEN} s={0.85} look="kumpel" richtung={-1} pose={wegsehen > 0.5 ? "denken" : "stehen"} gefuehl={wegsehen > 0.5 ? "muede" : "zweifel"} blick={wegsehen > 0.5 ? 1 : -1} />
      <g transform={`translate(${lauf} 0) rotate(${kipp} 540 ${BODEN})`}>
        <Figur t={t} x={540} y={BODEN} s={1.15} look="du" vonPose="gehen" pose={ende ? "jubeln" : t > 0.3 ? "schock" : "gehen"} k={ende ? 1 : ease(t, 0.3, 0.6)}
          gefuehl={ende ? "lachen" : t > aAl ? "schock" : "zweifel"} />
      </g>
    </Bild>
  );
};
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const aAl = A("alle"), aGe = A("gesehen"), aFa = A("Falsch");
  return (
    <>
      <HookBild t={t} />
      {t > aAl - 0.05 && t < aFa ? (
        <>
          <div style={{ position: "absolute", left: 60, top: 560, transform: `scale(${pop(t, aAl - 0.05, 260, 11)}) rotate(-8deg)` }}><Chip text="alle?!" bg={C.yellow} size={60} /></div>
          <div style={{ position: "absolute", left: 700, top: 600, transform: `scale(${pop(t, aGe - 0.05, 260, 11)}) rotate(7deg)` }}><Chip text="gesehen?" bg={C.accent} size={56} /></div>
        </>
      ) : null}
      {t > aFa - 0.05 ? <Stamp t={t} a={aFa} text="FALSCH GEDACHT!" x={540} y={420} size={92} rot={-6} farbe={C.red} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 2 · Beleg: Cornell-Studie, peinliches T-Shirt
// ---------------------------------------------------------------------------
const Beleg: React.FC<{ t: number }> = ({ t }) => {
  const aSt = A("Studenten"), aTs = A("T-Shirt"), aPe = A("peinlich");
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aPe, zoom: 1.1, y: -60 }}>
        <FigHost x={790} y={BODEN} s={1.45} blick={-0.6} greif={ease(t, A("getestet") - 0.2, A("getestet") + 0.2)} atem={Math.sin(t * 3)} />
        <Figur t={t} x={320} y={BODEN} s={1.05} look={t > aTs ? DU_SHIRT : "du"} vonPose="stehen" pose={t > aPe ? "schock" : t > aSt ? "zeigen" : "stehen"} k={t > aPe ? ease(t, aPe, aPe + 0.3) : ease(t, aSt, aSt + 0.3)}
          gefuehl={t > aPe ? "schock" : t > aTs ? "zweifel" : "neutral"} blick={0.6} />
      </Bild>
      <SourceCard t={t} a={S2 + 0.1} b={aSt - 0.1} meta="GILOVICH, MEDVEC & SAVITSKY · 2000" text="Cornell University" top={270} />
      {t > aTs - 0.1 ? (
        <Mitte y={270} style={{ transform: `scale(${pop(t, aTs - 0.1, 220, 12)}) rotate(${-4 + 3 * Math.sin(Math.min(t - aTs, 1) * 6) * (1 - ease(t, aTs, aTs + 1))}deg)` }}>
          <div style={{ ...Kasten, padding: 16 }}><Shirt s={1} /></div>
        </Mitte>
      ) : null}
      {t > aPe - 0.05 ? <div style={{ position: "absolute", left: 640, top: 300, transform: `scale(${knall(t, aPe)}) rotate(8deg)` }}><Chip text="PEINLICH" bg={C.red} size={60} /></div> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 3 · Raum voller Leute + Schätzung (Hälfte) vs. Wahrheit (rund ein Viertel)
// ---------------------------------------------------------------------------
const LEUTE: { x: number; look: string; r: 1 | -1 }[] = [
  { x: 120, look: "freundin", r: 1 }, { x: 330, look: "oma", r: 1 }, { x: 750, look: "kumpel", r: -1 }, { x: 960, look: "chef", r: -1 },
];
const Raum: React.FC<{ t: number }> = ({ t }) => {
  const aRa = A("Raum"), aLe = A("Leute"), aSch = A("Schätzung"), aHa = A("Hälfte"), aWa = A("Wahrheit"), aVi = A("Viertel");
  const rein = interpolate(t, [S3, aLe], [-200, 540], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 2) });
  const halb = t > aHa && t < aWa;
  const viertel = t > aVi;
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aVi, zoom: 1.06, y: -30 }}>
        <Dunkel staerke={0.45 * ease(t, aLe, aLe + 0.4)} id="raum" licht={[{ x: 540, y: 980, r: 360 }]} />
        <Kegel x={540} an={ease(t, aLe, aLe + 0.4)} />
        {LEUTE.map((p, i) => {
          const merkt = halb ? i === 0 || i === 3 : viertel ? i === 3 : false;
          return (
            <React.Fragment key={p.look}>
              <Stuhl x={p.x} y={BODEN} s={0.8} />
              <Figur t={t} x={p.x + 14 * p.r} y={BODEN} s={0.8} look={p.look} richtung={p.r} pose="sitzen" gefuehl={merkt ? "lachen" : "neutral"} blick={merkt ? p.r : -p.r * 0.2}
                haelt={!merkt && i === 1 ? <Tasse /> : !merkt && i === 2 ? <Handy /> : undefined} />
            </React.Fragment>
          );
        })}
        <Figur t={t} x={rein} y={BODEN} s={1.05} look={DU_SHIRT} vonPose="gehen" pose={t > aSch ? "denken" : "gehen"} k={ease(t, aSch, aSch + 0.3)} gefuehl={t > aVi ? "froh" : "schock"} />
      </Bild>
      <Rein t={t} a={aRa} b={aSch - 0.1} y={300}><Chip text="Raum voller Leute" bg={C.yellow} size={60} /></Rein>
      {t > aSch - 0.1 ? (
        <div style={{ position: "absolute", left: 110, right: 110, top: 270, ...Kasten, padding: "20px 30px", transform: `translateY(${(1 - pop(t, aSch - 0.1, 220, 13)) * 60}px)` }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, letterSpacing: 3, color: C.muted }}>SCHÄTZUNG</div>
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <Bar t={t} a={aHa} b={aHa + 0.6} wert={0.5} farbe={C.red} w={560} h={54} />
            <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 72, color: C.red, opacity: t > aHa ? 1 : 0 }}>½</div>
          </div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, letterSpacing: 3, color: C.muted, marginTop: 14, opacity: t > aWa - 0.1 ? 1 : 0.25 }}>IN WAHRHEIT</div>
          <div style={{ display: "flex", alignItems: "center", gap: 24, opacity: t > aWa - 0.1 ? 1 : 0.25 }}>
            <Bar t={t} a={aVi} b={aVi + 0.5} wert={0.25} farbe={C.green} w={560} h={54} />
            <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 72, color: C.green, opacity: t > aVi ? 1 : 0 }}>¼</div>
          </div>
        </div>
      ) : null}
      {halb ? <Sprechblase t={t} a={aHa} b={aWa} x={120} y={830} text="Das Shirt!" breite={360} /> : null}
      {halb ? <Sprechblase t={t} a={aHa + 0.15} b={aWa} x={940} y={830} text="Hihi!" links breite={300} /> : null}
      {viertel ? <Sprechblase t={t} a={aVi} x={940} y={830} text="Hihi!" links breite={300} /> : null}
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
// 5 · Mechanik: innen (Herzklopfen, roter Kopf) vs. außen (kurzer Blick)
// ---------------------------------------------------------------------------
const Mechanik: React.FC<{ t: number }> = ({ t }) => {
  const aIn = A("innen"), aHe = A("Herzklopfen"), aRo = A("rotem"), aAn = A("anderen", 1), aKu = A("kurz"), aAu = A("außen");
  const schlag = t > aHe ? 1 + 0.12 * Math.max(0, Math.sin((t - aHe) * 9)) : 1;
  const zoomRaus = ease(t, aAn, aAn + 0.5);
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aIn, zoom: 1.12 - 0.12 * zoomRaus, y: -70 + 70 * zoomRaus, dauer: 0.4 }}>
        <Dunkel staerke={0.5} id="mech" licht={[{ x: 540, y: 960, r: 380 }]} />
        <Kegel x={540} an={1} />
        {t > aAn - 0.1 ? (
          <>
            <Figur t={t} x={150} y={BODEN} s={0.85} look="freundin" pose={t > aKu && t < aAu + 0.4 ? "stehen" : "handy"} gefuehl="neutral" blick={t > aKu && t < aAu + 0.4 ? 1 : 0} haelt={t > aKu && t < aAu + 0.4 ? undefined : <Handy />} />
            <Figur t={t} x={930} y={BODEN} s={0.85} look="kumpel" richtung={-1} pose={t > aKu && t < aAu + 0.4 ? "stehen" : "halten"} gefuehl="neutral" blick={t > aKu && t < aAu + 0.4 ? 1 : 0} haelt={t > aKu && t < aAu + 0.4 ? undefined : <Tasse />} />
          </>
        ) : null}
        <Figur t={t} x={540} y={BODEN} s={1.15} look={DU_SHIRT} vonPose="stehen" pose={t > aRo ? "schock" : "stehen"} k={ease(t, aRo, aRo + 0.3)} gefuehl={t > aRo ? "schock" : "zweifel"} />
        {t > aHe - 0.05 ? (
          <path transform={`translate(600 860) scale(${1.4 * schlag * pop(t, aHe - 0.05, 260, 11)})`} d="M0 30 C -60 -10 -40 -55 -14 -50 C -5 -48 0 -40 0 -32 C 0 -40 5 -48 14 -50 C 40 -55 60 -10 0 30 Z" fill={C.red} stroke={C.ink} strokeWidth={5} />
        ) : null}
      </Bild>
      <Rein t={t} a={aIn} b={aAn - 0.1} y={290}><Chip text="Von innen" bg={C.red} size={64} /></Rein>
      {t > aHe - 0.05 && t < aAn ? <div style={{ position: "absolute", left: 90, top: 440, transform: `scale(${pop(t, aHe - 0.05, 260, 11)}) rotate(-6deg)`, opacity: 1 - ease(t, aAn - 0.2, aAn) }}><Chip text="Herzklopfen" bg={C.accent} size={52} /></div> : null}
      {t > aRo - 0.05 && t < aAn ? <div style={{ position: "absolute", left: 620, top: 470, transform: `scale(${pop(t, aRo - 0.05, 260, 11)}) rotate(6deg)`, opacity: 1 - ease(t, aAn - 0.2, aAn) }}><Chip text="roter Kopf" bg={C.red} size={52} /></div> : null}
      <Rein t={t} a={aAn} y={290}><Chip text="Von außen" bg={C.muted} size={64} /></Rein>
      {t > aKu - 0.05 ? <div style={{ position: "absolute", left: 0, right: 0, top: 450, display: "flex", justifyContent: "center", transform: `scale(${knall(t, aKu)})` }}><Chip text="nur ein kurzer Blick" bg={C.yellow} size={54} /></div> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 6 · Jeder steht in seinem eigenen Scheinwerfer
// ---------------------------------------------------------------------------
const Jeder: React.FC<{ t: number }> = ({ t }) => {
  const aJe = A("jeder"), aIh = A("ihnen"), aEi = A("eigenen", 1), aSw = A("Scheinwerfer", 1);
  const l1 = ease(t, aJe, aJe + 0.3), l2 = ease(t, aIh, aIh + 0.3), l3 = ease(t, aEi, aEi + 0.3);
  return (
    <>
      <Bild t={t} kulisse="strasse" kamera={{ a: aSw, zoom: 1.06, y: -30 }}>
        <Dunkel staerke={0.62} id="jeder" licht={[{ x: 540, y: 980, r: 300 }, ...(l1 > 0 ? [{ x: 170, y: 1000, r: 260 * l1 }] : []), ...(l2 > 0 ? [{ x: 910, y: 1000, r: 260 * l2 }] : [])]} />
        <Kegel x={540} an={1} breit={180} />
        <Kegel x={170} an={l1} farbe="#c9f0ff" breit={150} />
        <Kegel x={910} an={l2} farbe="#ffd9ec" breit={150} />
        <Figur t={t} x={170} y={BODEN} s={0.9} look="freundin" vonPose="stehen" pose="schock" k={l1} gefuehl={l1 > 0.5 ? "schock" : "neutral"} />
        <Figur t={t} x={910} y={BODEN} s={0.9} look="kumpel" richtung={-1} vonPose="stehen" pose="denken" k={l2} gefuehl={l2 > 0.5 ? "zweifel" : "neutral"} />
        <Figur t={t} x={540} y={BODEN} s={1.0} look={DU_SHIRT} vonPose="schock" pose="schulter" k={l3} gefuehl={l3 > 0.5 ? "froh" : "schock"} />
      </Bild>
      {l1 > 0 ? <Sprechblase t={t} a={aJe} x={170} y={760} text="Mein Haar!" denken breite={380} /> : null}
      {l2 > 0 ? <Sprechblase t={t} a={aIh} x={910} y={760} text="Zu laut gelacht?" links denken breite={400} /> : null}
      {t > aSw - 0.05 ? <Stamp t={t} a={aSw} text="JEDER SEINEN EIGENEN" x={540} y={360} size={70} rot={-5} farbe={C.accent} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 7 · Zweite Studie: nach einer Blamage urteilen andere milder
// ---------------------------------------------------------------------------
const Studie2: React.FC<{ t: number }> = ({ t }) => {
  const aBl = A("Blamage"), aUr = A("urteilen"), aMi = A("milder"), aDe = A("denkst", 1);
  const nadel = -60 + 15 * ease(t, aUr, aUr + 0.3) + 105 * ease(t, aMi, aMi + 0.6);
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aMi, zoom: 1.06, y: -30 }}>
        <FigGestalt x={790} y={BODEN} s={1.4} blick={-0.5} greif={ease(t, aUr, aUr + 0.3)} atem={Math.sin(t * 3)} />
        <Figur t={t} x={300} y={BODEN} s={1.0} look="du" vonPose="schock" pose={t > aMi ? "jubeln" : "schock"} k={ease(t, aMi, aMi + 0.3)} gefuehl={t > aMi ? "lachen" : "schock"} blick={0.6} />
      </Bild>
      <SourceCard t={t} a={S7 + 0.1} b={aBl - 0.1} meta="SAVITSKY, EPLEY & GILOVICH · 2001" text="Wie hart urteilen andere?" top={270} />
      {t > aBl - 0.1 ? (
        <div style={{ position: "absolute", left: 140, right: 140, top: 270, ...Kasten, padding: "18px 24px", display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${(1 - pop(t, aBl - 0.1, 220, 13)) * 60}px)` }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 3, color: C.muted }}>NACH EINER BLAMAGE</div>
          <svg width={600} height={300} viewBox="-300 -260 600 300">
            <path d="M-240 0 A 240 240 0 0 1 240 0" fill="none" stroke={C.green} strokeWidth={46} />
            <path d="M-240 0 A 240 240 0 0 1 0 -240" fill="none" stroke={C.red} strokeWidth={46} />
            <text x={-200} y={30} fontFamily={HEAD} fontWeight={900} fontSize={40} fill={C.red} textAnchor="middle">HART</text>
            <text x={200} y={30} fontFamily={HEAD} fontWeight={900} fontSize={40} fill={C.green} textAnchor="middle">MILD</text>
            <g transform={`rotate(${nadel})`}><line x1={0} y1={0} x2={0} y2={-200} stroke={C.ink} strokeWidth={14} strokeLinecap="round" /></g>
            <circle r={22} fill={C.ink} />
          </svg>
          <div style={{ display: "flex", gap: 20 }}>
            <Chip text="du erwartest: hart" bg={t > aMi ? C.muted : C.red} size={40} />
            {t > aMi - 0.05 ? <div style={{ transform: `scale(${pop(t, aMi - 0.05, 260, 11)})` }}><Chip text="echt: milder" bg={C.green} size={40} /></div> : null}
          </div>
        </div>
      ) : null}
      {t > aDe - 0.05 ? <Stamp t={t} a={aDe} text="MILDER!" x={540} y={1000} size={110} rot={-6} farbe={C.green} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 8 · Übertrag: Kaffeefleck, Versprecher, Stolpern – du denkst abends daran
// ---------------------------------------------------------------------------
const Alltag: React.FC<{ t: number }> = ({ t }) => {
  const aKf = A("Kaffeefleck"), aMe = A("Meeting"), aVe = A("Versprecher"), aKa = A("Kasse"), aSt = A("Stolpern"), aBu = A("Bus");
  const aDu = A("Du", { ab: aBu }), aAb = A("abends"), aDa = A("daran"), aAn = A("anderen", { ab: aDa }), aBe = A("bemerkt");
  let szene: React.ReactNode;
  if (t < aVe - 0.1) {
    szene = (
      <Bild t={t} kulisse="buero" kamera={{ a: aMe, zoom: 1.1, y: -60 }}>
        <Figur t={t} x={330} y={BODEN} s={1.05} look="du" vonPose="halten" pose={t > aKf + 0.3 ? "schock" : "halten"} k={ease(t, aKf + 0.3, aKf + 0.6)} gefuehl={t > aKf + 0.3 ? "schock" : "froh"} haelt={t < aKf + 0.3 ? <Tasse /> : undefined} />
        {t > aKf + 0.3 ? <ellipse cx={350} cy={980} rx={50 * pop(t, aKf + 0.3, 260, 11)} ry={36 * pop(t, aKf + 0.3, 260, 11)} fill="#6b3b1e" stroke={C.ink} strokeWidth={4} /> : null}
        <Figur t={t} x={770} y={BODEN} s={1.05} look="chef" richtung={-1} pose="handy" gefuehl="neutral" haelt={<Handy />} />
      </Bild>
    );
  } else if (t < aSt - 0.1) {
    szene = (
      <Bild t={t} kulisse="supermarkt" kamera={{ a: aKa, zoom: 1.08, y: -40 }}>
        <Figur t={t} x={330} y={BODEN} s={1.05} look="du" pose="zeigen" gefuehl={t > aKa ? "schock" : "froh"} spricht={t < aKa + 0.4} />
        <Figur t={t} x={770} y={BODEN} s={1.05} look="verkaeuferin" richtung={-1} pose="stehen" gefuehl="froh" />
      </Bild>
    );
  } else if (t < aDu - 0.1) {
    const kipp = interpolate(t, [aSt, aSt + 0.3, aBu + 0.4], [0, 20, 0], clamp);
    szene = (
      <Bild t={t} kulisse="strasse" kamera={{ a: aBu, zoom: 1.06, y: -30 }}>
        <g transform={`rotate(${kipp} 540 ${BODEN})`}><Figur t={t} x={540} y={BODEN} s={1.1} look="du" vonPose="gehen" pose="schock" k={ease(t, aSt, aSt + 0.3)} gefuehl="schock" /></g>
        <Figur t={t} x={880} y={BODEN} s={0.95} look="oma" richtung={-1} pose="handy" gefuehl="neutral" haelt={<Handy />} />
      </Bild>
    );
  } else {
    szene = (
      <Bild t={t} kulisse="schlafzimmer" kamera={{ a: aAb, zoom: 1.08, y: -40 }}>
        <Figur t={t} x={360} y={BODEN} s={1.05} look="du" pose="denken" gefuehl={t > aBe ? "froh" : "muede"} />
        {t > aAn - 0.1 ? <Figur t={t} x={800} y={BODEN} s={0.95} look="freundin" richtung={-1} pose={t > aBe ? "schulter" : "handy"} gefuehl="lachen" haelt={t > aBe ? undefined : <Handy />} /> : null}
      </Bild>
    );
  }
  return (
    <>
      {szene}
      <Rein t={t} a={aKf} b={aVe - 0.15} y={300}><Chip text="Kaffeefleck" bg="#a0663c" size={66} /></Rein>
      <Rein t={t} a={aVe} b={aSt - 0.15} y={300}><Chip text="Versprecher" bg={C.accent} size={66} /></Rein>
      {t > aVe + 0.3 && t < aSt - 0.1 ? <Sprechblase t={t} a={aVe + 0.3} b={aSt - 0.1} x={420} y={640} text="Danke, gleichfalls!" /> : null}
      <Rein t={t} a={aSt} b={aDu - 0.15} y={300}><Chip text="Stolpern im Bus" bg={C.yellow} size={66} /></Rein>
      {t > aAb - 0.1 ? (
        <div style={{ position: "absolute", left: 120, top: 300, width: 470, height: 260, background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 110, boxShadow: `8px 8px 0 ${C.ink}`,
          display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 10, padding: 24, transform: `scale(${pop(t, aAb - 0.1, 220, 13)})` }}>
          {["Fleck!", "Versprecher!", "Stolpern!"].map((w, i) => t > aAb + i * 0.25 ? <div key={w} style={{ transform: `scale(${pop(t, aAb + i * 0.25, 260, 11)})` }}><Chip text={w} bg={[C.red, C.accent, C.yellow][i]} size={36} /></div> : null)}
        </div>
      ) : null}
      {t > aAn - 0.1 ? <Sprechblase t={t} a={aAn} x={820} y={700} text="Welcher Fleck?" links /> : null}
      {t > aBe - 0.05 ? <Stamp t={t} a={aBe} text="NICHT BEMERKT" x={540} y={1030} size={80} rot={-5} farbe={C.green} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 9 · Regel: durchatmen, weitermachen
// ---------------------------------------------------------------------------
const Regel: React.FC<{ t: number }> = ({ t }) => {
  const aPa = A("Passiert"), aPe = A("Peinliches"), aAt = A("atme"), aMa = A("mach"), aWe = A("weiter");
  const kipp = interpolate(t, [aPe, aPe + 0.3, aAt], [0, 16, 0], clamp);
  const geh = ease(t, aWe, aWe + 1.2);
  return (
    <>
      <Bild t={t} kulisse="strasse" kamera={{ a: aAt, zoom: 1.06, y: -30 }}>
        <g transform={`translate(${260 * geh} 0) rotate(${kipp} 540 ${BODEN})`}>
          <Figur t={t} x={540} y={BODEN} s={1.15} look="du" vonPose={t > aMa ? "stehen" : "schock"} pose={t > aMa ? "gehen" : t > aAt ? "stehen" : "schock"} k={t > aMa ? ease(t, aMa, aMa + 0.3) : ease(t, aAt, aAt + 0.4)}
            gefuehl={t > aAt ? "stolz" : t > aPe ? "schock" : "neutral"} />
        </g>
      </Bild>
      <Rein t={t} a={aPa} b={aAt - 0.1} y={300}><Chip text="Wieder was Peinliches?" bg={C.red} size={56} /></Rein>
      <Rein t={t} a={aAt} y={300}><Gross size={96} style={Kasten}>1. Durchatmen</Gross></Rein>
      <Rein t={t} a={aWe - 0.15} y={470}><Gross size={96} style={Kasten}>2. <span style={{ color: C.green }}>Weiter!</span></Gross></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 10 · Pointe: Hook-Bild, jetzt jeder im eigenen Scheinwerfer
// ---------------------------------------------------------------------------
const Pointe: React.FC<{ t: number; nachFolg?: boolean }> = ({ t, nachFolg }) => {
  const aEi = A("eigenen", 2);
  return (
    <>
      <HookBild t={t} ende />
      {t > aEi - 0.05 && !nachFolg ? <Stamp t={t} a={aEi} text="NUR IN DEINEM!" x={540} y={400} size={100} rot={-6} farbe={C.accent} /> : null}
      {nachFolg ? <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", transform: "rotate(-6deg)" }}><Chip text="Nur in deinem!" bg={C.accent} size={70} /></div> : null}
    </>
  );
};

const Frage: React.FC<{ t: number }> = ({ t }) => {
  const aPe = A("peinlichster"), aMo = A("Moment", 2), aKomm = A("Kommentare");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aMo, zoom: 1.06, y: -30 }}>
        <Figur t={t} x={540} y={BODEN} s={1.1} look="du" vonPose="denken" pose={t > aMo ? "schulter" : "denken"} k={ease(t, aMo, aMo + 0.3)} gefuehl={t > aMo ? "lachen" : "zweifel"} />
      </Bild>
      <Mitte y={280}><Gross size={84} style={Kasten}>Dein peinlichster</Gross></Mitte>
      <Rein t={t} a={aMo} y={420}><Gross size={110} farbe={C.accent} style={Kasten}>Moment?</Gross></Rein>
      {t > aPe - 0.1 ? <Sprechblase t={t} a={aPe} x={760} y={720} text="Oh nein..." links denken /> : null}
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
  A("Falsch"), A("Cornell-Universität"), A("peinlich"), A("Leute"), A("Hälfte"), A("Viertel"), A("warum"), A("Herzklopfen"), A("außen"),
  A("Scheinwerfer", 1), A("milder"), A("Kaffeefleck"), A("Kasse"), A("Bus"), A("bemerkt"), A("atme"), A("weiter"), A("eigenen", 2), A("Kommentare"),
];
const stoss = (t: number) => STOSS.reduce((m, a) => Math.max(m, t < a ? 0 : t < a + 0.12 ? (t - a) / 0.12 : Math.max(0, 1 - (t - a - 0.12) / 0.5)), 0);

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = stoss(t);
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.04 * k}) translateY(${-10 * k}px)`, transformOrigin: "50% 40%" }}>
        <Teil t={t} a={0} b={S2}><Hook t={t} /></Teil>
        <Teil t={t} a={S2} b={S3}><Beleg t={t} /></Teil>
        <Teil t={t} a={S3} b={S4}><Raum t={t} /></Teil>
        <Teil t={t} a={S4} b={S5}><Warum t={t} /></Teil>
        <Teil t={t} a={S5} b={S6}><Mechanik t={t} /></Teil>
        <Teil t={t} a={S6} b={S7}><Jeder t={t} /></Teil>
        <Teil t={t} a={S7} b={S8}><Studie2 t={t} /></Teil>
        <Teil t={t} a={S8} b={S9}><Alltag t={t} /></Teil>
        <Teil t={t} a={S9} b={S10}><Regel t={t} /></Teil>
        <Teil t={t} a={S10} b={S11}><Pointe t={t} /></Teil>
        <Teil t={t} a={S11} b={FOLG}><Frage t={t} /></Teil>
        <Teil t={t} a={FOLG} b={9999}><Pointe t={t} nachFolg /></Teil>
      </div>
      <EndCard t={t} a={FOLG} top={1170} />
      <Captions t={t} chunks={CHUNKS} />
    </Stage>
  );
};
