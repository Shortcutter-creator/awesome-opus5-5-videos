// Kurzgeschichte „Eigene Nummer“ (Format story): Um drei ruft dich deine eigene Nummer an – Wendung: Handys und Jacken auf der Party vertauscht.
// Zeiten nur über Wortanker.
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { C, Captions, Chip, EndCard, FPS, HEAD, Stage, at, ease, endOf, makeChunks, pop, type Voice } from "../../basis/lib";
import { BESETZUNG, Figur, Sprechblase, herz, type FigurProps } from "../../basis/figuren";
import { BODEN, Dunkel, FensterBlick, Handy, HandyGross, Laterne, Szene as Bild, Wimpel, WohnungsTuer } from "../../basis/kulissen";
import { Angst, Laut, wackeln } from "../../basis/geschichte";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 1.4) * FPS);

// Deine Jacke: pink mit hellen Streifen, damit man sie am Fremden wiedererkennt
const FREMDER = { ...BESETZUNG.schatten, haut: "#3d4a7d", haare: "#29335c", hose: "#1f2747", schuhe: "#1f2747", oberteil: BESETZUNG.du.oberteil, muster: "streifen" as const };
const KUMPEL = { ...BESETZUNG.kumpel, oberteil: BESETZUNG.du.oberteil, muster: "streifen" as const };

const S2 = A("Auf") - 0.1, S3 = A("Aber") - 0.1, S4 = A("gehst") - 0.35, S6 = A("Aufgelegt") - 0.05, S7 = A("vibriert") - 0.45;
const S8 = A("Unter") - 0.1, S9 = A("hörst") - 0.3, S10 = A("Erster") - 0.1, S11 = A("Stille") - 0.35, S12 = A("Finger") - 0.4;
const S13 = A("Kumpel") - 1.75, S14 = A("Party") - 0.65, S15 = A("Handy", 3) - 0.3, S16 = A("Wärst") - 0.03;
const FOLG = A("Folg");

const Teil: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) =>
  t < a - 0.12 || t > b + 0.12 ? null : <div style={{ position: "absolute", inset: 0, opacity: ease(t, a - 0.12, a + 0.06) }}>{children}</div>;

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>{children}</svg>;

/** Dein Gesicht als Kontaktfoto. */
const Foto: React.FC<{ t: number }> = ({ t }) => <g transform="translate(0 480)"><Figur t={t} x={0} y={0} s={0.82} look="du" gefuehl="lachen" /></g>;

/** Chip mittig auf Höhe y, poppt bei a. */
const Schild: React.FC<{ t: number; a: number; b?: number; text: string; y: number; x?: number; bg?: string; size?: number }> = ({ t, a, b = 999, text, y, x = 540, bg = C.accent, size = 60 }) =>
  t < a || t > b ? null : <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(t, a, 220, 12)})` }}><Chip text={text} bg={bg} size={size} style={{ whiteSpace: "nowrap" }} /></div>;

/** Du im Bett, nachts. */
const ImBett: React.FC<{ t: number; kamera?: React.ComponentProps<typeof Bild>["kamera"]; licht?: { x: number; y: number; r: number }[]; dunkel?: number; steht?: boolean; id: string; vorn?: React.ReactNode; figur: Partial<FigurProps> }> = ({ t, kamera, licht = [], dunkel = 0.72, steht, id, vorn, figur }) => (
  <Bild t={t} kulisse="schlafzimmer" kamera={kamera}>
    <Figur t={t} x={360} y={1190} s={1} look="du" pose="sitzen" {...figur} />
    {!steht && <rect x={64} y={1090} width={692} height={106} rx={20} fill="#8e6cc7" />}
    <Dunkel id={id} staerke={dunkel} licht={licht} />
    {vorn}
  </Bild>
);

// 1) Hook: das Handy klingelt riesig, du schreckst hoch
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const r = Math.sin(t * 46) * 5 * (Math.sin(t * 5) > -0.4 ? 1 : 0.15);
  return (
    <>
      <ImBett t={t} id="d1" kamera={{ a: A("eigene"), dauer: 0.35, zoom: 1.16, x: -70, y: 40 }} licht={[{ x: 760, y: 760, r: 620 }, { x: 360, y: 700, r: 330 }]}
        figur={{ x: 270, gefuehl: t > A("nachts") ? "schock" : "muede", blick: 1 }}
        vorn={<g transform={`translate(${745 + r} 760) rotate(${8 + r * 0.7}) scale(${0.72 + 0.24 * pop(t, 0.05, 170, 13)})`}><HandyGross art="anruf" t={t} name="DEINE NUMMER"><text y={62} fontSize={180} fill={C.ink}>?</text></HandyGross></g>} />
      {[0, 1].map((i) => <Laut key={i} t={t} a={0.25 + i * 1.05} b={0.85 + i * 1.05} text="RRRING" x={i ? 330 : 300} y={i ? 420 : 330} size={120} rot={i ? 7 : -9} />)}
    </>
  );
};

// 2) Display nah: Name, dann Foto
const Display: React.FC<{ t: number }> = ({ t }) => {
  const r = Math.sin(t * 46) * 3;
  const zoom = 1 + 0.12 * ease(t, A("Foto") - 0.1, A("Foto") + 0.25);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 40%, #33407e, #0b1030 75%)" }} />
      <Svg><g transform={`translate(${540 + r} 760) scale(${1.12 * zoom})`}><HandyGross art="anruf" t={t} nameAn={pop(t, A("Name") - 0.1, 220, 11)} fotoAn={pop(t, A("Foto") - 0.1, 220, 11)}><Foto t={t} /></HandyGross></g></Svg>
      <Laut t={t} a={A("Foto") + 0.15} b={S3} text="?!" x={850} y={440} size={230} farbe={C.red} rot={12} />
    </>
  );
};

// 3) Aber dein Handy liegt in deiner Hand
const InDerHand: React.FC<{ t: number }> = ({ t }) => {
  const aH = A("Hand");
  return (
    <>
      <ImBett t={t} id="d3" kamera={t > aH - 0.1 ? { a: aH - 0.1, dauer: 0.35, zoom: 1.75, x: 170, y: -60 } : { a: S3, dauer: 0.5, zoom: 1.25, x: 140, y: 20 }} licht={[{ x: 460, y: 800, r: 420 }]}
        figur={{ vonPose: "sitzen", pose: "sitzen", gefuehl: "zweifel", blick: 1, haelt: <g transform="scale(1.2)"><Handy /></g> }} />
      <Schild t={t} a={A("Handy")} b={aH} text="DEIN HANDY?" y={330} bg={C.ink} size={72} />
      {[0, 1, 2].map((i) => <Laut key={i} t={t} a={aH + i * 0.12} b={S4} text="?" x={250 + i * 290} y={390 - (i % 2) * 70} size={190} rot={-12 + i * 12} />)}
    </>
  );
};

// 4+5) Rangehen: nichts, Atmen, die Flüsterstimme
const Rangehen: React.FC<{ t: number }> = ({ t }) => {
  const aN = A("Nichts"), aA = A("Atmen"), aH = A("hast") - 0.1;
  const kam = t > aH ? { a: aH, dauer: 0.4, zoom: 1.6, x: 180, y: 110 } : t > aA ? { a: aA, dauer: 0.5, zoom: 1.4, x: 150, y: 60 } : { a: S4, dauer: 0.4, zoom: 1.15, x: 100, y: 0 };
  return (
    <>
      <ImBett t={t} id="d4" steht dunkel={0.8} kamera={kam} licht={[{ x: 400, y: 640, r: 430 }]}
        figur={{ x: 380, y: BODEN + 20, pose: "denken", gefuehl: t > aH ? "schock" : "zweifel", blick: t > aH ? 1 : 0, haelt: <Handy /> }}
        vorn={t > aA - 0.05 && t < aH ? <g>{[0, 1, 2].map((i) => { const p = ((t - aA) * 0.9 + i / 3) % 1; return <path key={i} d={`M${470 + 260 * p} ${620 - 90 * p} q ${50 + 40 * p} ${90 * p + 30} 0 ${180 * p + 60}`} fill="none" stroke="#bfe9ff" strokeWidth={14} strokeLinecap="round" opacity={1 - p} />; })}</g> : null} />
      <Schild t={t} a={aN} b={aA - 0.2} text="… nichts" x={700} y={400} bg={C.ink} size={76} />
      <Laut t={t} a={aA} b={aH - 0.15} text="hhhh" x={760} y={420} size={130} farbe="#bfe9ff" rot={-4} />
      <Sprechblase t={t} a={aH} b={S6 - 0.15} x={840} y={400} text="Du hast etwas, das mir gehört." breite={640} links art="fluestern" />
      <Angst t={t} a={aH} b={S6} puls={1.4} />
    </>
  );
};

// 6) Aufgelegt, Herzklopfen
const Aufgelegt: React.FC<{ t: number }> = ({ t }) => {
  const aH = A("Herz"), w = wackeln(t, S6 + 0.05, 16, 0.5);
  const schlag = Math.pow(Math.max(0, Math.sin((t - aH) * Math.PI * 2 * 1.7)), 6);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x}px, ${w.y}px)` }}>
      {t < aH - 0.1 ? <>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 40%, #6b2038, #17081a 75%)" }} />
        <Svg><g transform={`translate(540 760) scale(${1.0 + 0.12 * pop(t, S6, 220, 11)})`}><HandyGross art="ende"><Foto t={t} /></HandyGross></g></Svg>
        <Laut t={t} a={S6 + 0.05} b={aH} text="KLICK!" x={540} y={250} size={170} farbe={C.red} />
      </> : <>
        <ImBett t={t} id="d6" dunkel={0.78} kamera={{ a: aH - 0.1, dauer: 0.35, zoom: 1.45, x: 210, y: -10 }} licht={[{ x: 370, y: 740, r: 470 }]} figur={{ gefuehl: "schock", blick: 0 }}
          vorn={<path d={herz(372, 905, 62 + 26 * schlag)} fill={C.red} stroke="#fff" strokeWidth={7} />} />
        <Laut t={t} a={A("klopft")} b={S7 - 0.1} text="BUMM" x={270} y={330} size={130} farbe={C.red} />
        <Laut t={t} a={A("Hals")} b={S7 - 0.1} text="BUMM" x={760} y={400} size={150} farbe={C.red} rot={8} />
      </>}
      <Angst t={t} a={aH} b={S7} puls={1.7} />
    </div>
  );
};

// 7) Nachricht von dir selbst
const Nachricht: React.FC<{ t: number }> = ({ t }) => {
  const aN = A("Nachricht"), aS = A("Schau"), r = t < aN ? Math.sin(t * 60) * 12 : 0;
  const zoom = 1 + 0.1 * ease(t, A("dir") - 0.05, A("dir") + 0.3) + 0.12 * ease(t, aS - 0.1, aS + 0.25);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 40%, #33407e, #0b1030 75%)" }} />
      <Svg><g transform={`translate(${540 + r} ${780 + 60 * (zoom - 1)}) rotate(${r * 0.3}) scale(${1.1 * zoom})`}>
        <HandyGross art="nachricht" uhr="03:04" name={t < A("dir") - 0.05 ? "…" : "DU"} text="Schau aus|dem Fenster." textAn={ease(t, aS, aS + 0.3)} /></g></Svg>
      <Laut t={t} a={S7 + 0.4} b={aN - 0.1} text="BRRRT" x={540} y={250} size={150} farbe="#7fd3ff" />
      <Angst t={t} a={aS} b={S8} puls={1.2} />
    </>
  );
};

// 8) Unter der Laterne: jemand in deiner Jacke, er winkt; du reißt den Vorhang zu
const Draussen: React.FC<{ t: number }> = ({ t }) => {
  const aJ = A("jemand"), aK = A("Jacke"), aW = A("winkt"), aR = A("reißt");
  const kam = t > aR - 0.2 ? { a: aR - 0.2, dauer: 0.3, zoom: 1, x: 0, y: 0 } : t > aW - 0.1 ? { a: aW - 0.1, dauer: 0.35, zoom: 1.75, x: -30, y: -160 } : t > aJ ? { a: aJ, dauer: 0.4, zoom: 1.5, x: -20, y: -110 } : { a: S8, dauer: 0.7, zoom: 1.08, x: 0, y: 0 };
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={kam}>
        <FensterBlick zu={ease(t, aR + 0.05, A("Vorhang") + 0.25)}>
          <g transform="translate(720 1240) scale(0.95)"><Laterne /></g>
          {t > aJ - 0.5 && <g opacity={ease(t, aJ - 0.5, aJ - 0.1)}><Figur t={t} x={540} y={1240} s={0.72} look={FREMDER} vonPose="stehen" pose={t > aW - 0.1 ? "winken" : "stehen"} k={ease(t, aW - 0.1, aW + 0.15)} blick={0} /></g>}
        </FensterBlick>
      </Bild>
      <Laut t={t} a={aJ + 0.1} b={aK - 0.45} text="?!" x={800} y={420} size={210} farbe={C.red} rot={10} />
      <Schild t={t} a={aK} b={aR - 0.2} text="DEINE JACKE!" y={300} size={84} />
      <Laut t={t} a={A("Vorhang") + 0.1} b={S9 - 0.2} text="RATSCH" x={540} y={620} size={170} />
    </>
  );
};

// 9) Schritte im Treppenhaus
const Horchen: React.FC<{ t: number }> = ({ t }) => {
  const aS = A("Schritte");
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aS, dauer: 0.4, zoom: 1.2, x: 60, y: -20 }}>
        <WohnungsTuer />
        <Figur t={t} x={240} y={BODEN + 20} s={1.1} look="du" vonPose="stehen" pose="schock" k={ease(t, aS, aS + 0.25)} gefuehl="schock" blick={1} />
        <Dunkel id="d9" staerke={0.7} licht={[{ x: 680, y: 1230, r: 330 }, { x: 250, y: 660, r: 330 }]} />
      </Bild>
      {[0, 1, 2].map((i) => <Laut key={i} t={t} a={aS + i * 0.36} b={aS + i * 0.36 + 0.5} text="TAPP" x={560 + i * 130} y={560 - (i % 2) * 150} size={120} farbe="#fff" rot={i % 2 ? 9 : -9} />)}
    </>
  );
};

// 10) Erster Stock, zweiter Stock
const Treppe: React.FC<{ t: number }> = ({ t }) => {
  const aZ = A("Zweiter"), zwei = t > aZ - 0.12;
  const p = zwei ? ease(t, aZ - 0.12, S11 + 0.1) : ease(t, S10, aZ - 0.1);
  return (
    <>
      <Bild t={t} kulisse="treppenhaus" kamera={zwei ? { a: aZ - 0.12, dauer: 0.3, zoom: 1.3, x: -120, y: 40 } : { a: S10, dauer: 0.4, zoom: 1.08, x: -20, y: 0 }}>
        <rect x={190} y={715} width={110} height={90} fill="#8c5b36" /><text x={245} y={790} textAnchor="middle" fontSize={64} fontWeight={900} fill="#d9c28a" fontFamily={HEAD}>{zwei ? 2 : 1}</text>
        <Figur t={t} x={560 + 330 * p} y={BODEN - 20 - 330 * p} s={0.92} look={FREMDER} pose="gehen" tempo={2.1} />
        <Dunkel id="d10" staerke={0.72} licht={[{ x: 540, y: 240, r: 260 }, { x: 600 + 320 * p, y: 860 - 320 * p, r: 430 }]} />
      </Bild>
      <Schild key={zwei ? 2 : 1} t={t} a={zwei ? aZ : A("Erster")} text={zwei ? "2. STOCK" : "1. STOCK"} y={330} x={420} bg={zwei ? C.red : C.ink} size={100} />
      <Angst t={t} a={S10} b={S11} puls={2} />
    </>
  );
};

// 11) Stille vor der Tür, dann der Ruf
const VorDerTuer: React.FC<{ t: number }> = ({ t }) => {
  const aM = A("Mach"), w = wackeln(t, aM, 20, 1.6), ruck = t > aM && t < S12 ? Math.sin(t * 50) * 10 * (Math.sin(t * 9) > 0 ? 1 : 0) : 0;
  const kam = t > aM - 0.05 ? { a: aM - 0.05, dauer: 0.2, zoom: 1.08, x: 0, y: 0 } : { a: A("Stille"), dauer: 0.45, zoom: 1.7, x: -210, y: -420 };
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x}px, ${w.y}px)` }}>
      <Bild t={t} kulisse="leer" kamera={kam}>
        <WohnungsTuer schatten={ease(t, A("Stille") - 0.1, A("Stille") + 0.3)} ruck={ruck} />
        <Figur t={t} x={230} y={BODEN + 20} s={1.1} look="du" pose={t > aM ? "schock" : "stehen"} gefuehl="schock" blick={1} />
        <Dunkel id="d11" staerke={0.74} licht={[{ x: 680, y: 1230, r: 360 }, { x: 240, y: 660, r: 320 }, ...(t > aM ? [{ x: 680, y: 760, r: 420 }] : [])]} />
      </Bild>
      <Sprechblase t={t} a={aM} b={A("Ich") - 0.15} x={900} y={560} text="MACH AUF!" breite={560} links art="rufen" />
      <Sprechblase t={t} a={A("Ich")} b={S12 - 0.15} x={920} y={560} text="Ich weiß, dass du wach bist!" breite={620} links art="rufen" />
      {t > aM && <Laut t={t} a={aM + 0.1} b={A("Ich") - 0.1} text="BAMM!" x={700} y={1060} size={150} farbe={C.red} />}
    </div>
  );
};

// 12+13) Einen Spalt … und da steht dein bester Kumpel
const Auf: React.FC<{ t: number }> = ({ t }) => {
  const aO = A("öffnest"), aSp = A("Spalt"), aD = A("Kumpel") - 0.15, aJ = A("Jacke", 2), aH = A("Handy", 2);
  const offen = 0.2 * ease(t, aO, aSp + 0.3) + 0.8 * ease(t, S13 + 0.15, S13 + 0.6);
  const hell = ease(t, S13 + 0.15, S13 + 0.7), zitter = t > A("zittern") - 0.3 && t < aO ? Math.sin(t * 55) * 5 : 0;
  const kam = t > aH ? { a: aH, dauer: 0.35, zoom: 1.2, x: 30, y: -20 } : t > aD ? { a: aD, dauer: 0.35, zoom: 1.12, x: 15, y: 10 } : t > S13 ? { a: S13, dauer: 0.4, zoom: 1.02, x: 0, y: 0 } : t > aO ? { a: aO, dauer: 0.6, zoom: 1.28, x: 0, y: -20 } : { a: S12, dauer: 0.4, zoom: 1.4, x: 230, y: -60 };
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={kam}>
        <WohnungsTuer offen={offen} schatten={1}>
          {t > aO && <Figur t={t} x={670} y={1250} s={1.08} look={hell > 0.3 ? KUMPEL : FREMDER} richtung={-1} pose={t > aH ? "halten" : t > aD ? "winken" : "stehen"} gefuehl="lachen" spricht={t > aD && t < aH} haelt={<g transform={`scale(${1.1 + 0.7 * pop(t, aH, 200, 11)})`}><Handy /></g>} />}
        </WohnungsTuer>
        <Figur t={t} x={200 + zitter} y={BODEN + 20} s={1.1} look="du" vonPose={t > S13 ? "zeigen" : "halten"} pose={t > aD ? "schulter" : "zeigen"} k={t > S13 ? ease(t, aD, aD + 0.3) : ease(t, aO - 0.1, aO + 0.3)} gefuehl={t > aJ ? "lachen" : t > aD ? "zweifel" : "schock"} blick={1} />
        <Dunkel id="d12" staerke={0.76 * (1 - hell)} licht={[{ x: 520, y: 900, r: 200 + 800 * offen }, { x: 220, y: 660, r: 320 }]} />
      </Bild>
      <Laut t={t} a={A("zittern") - 0.1} b={aO - 0.05} text="zitter" x={700} y={420} size={120} farbe="#fff" />
      <Laut t={t} a={aO + 0.1} b={S13} text="KNARZ" x={300} y={330} size={130} />
      <Laut t={t} a={aD} b={aJ - 0.25} text="ÜBERRASCHUNG!" x={540} y={250} size={112} rot={-4} />
      <Schild t={t} a={aJ} b={aH - 0.1} text="DEINE JACKE" y={250} size={86} />
      <Schild t={t} a={aH} b={S14} text="DEIN HANDY" y={250} size={86} bg={C.green} />
    </>
  );
};

/** Jacke zum Aufhängen, Mitte oben (0,0). */
const Jacke: React.FC<{ farbe: string; streifen?: boolean }> = ({ farbe, streifen }) => (
  <g stroke={C.ink} strokeWidth={7} strokeLinejoin="round"><path d="M-60 0 L 60 0 L 130 60 L 150 230 L 100 236 L 86 120 L 86 270 L -86 270 L -86 120 L -100 236 L -150 230 L -130 60 Z" fill={farbe} />
    {streifen && [110, 165, 220].map((y) => <path key={y} d={`M-82 ${y} L 82 ${y}`} stroke="rgba(255,255,255,0.6)" strokeWidth={16} />)}<path d="M0 4 L 0 268" /><path d="M-34 0 Q 0 44 34 0" fill="none" /></g>
);

// 14) Rückblick Party: Jacken und Handys tauschen die Plätze
const Party: React.FC<{ t: number }> = ({ t }) => {
  const aV = A("vertauscht"), aG = A("Gleiche"), aM = A("Modell");
  const k = ease(t, aV - 0.1, aV + 0.55), bogen = Math.sin(k * Math.PI) * 110, zeig = t > aG - 0.15;
  const x1 = 290 + 500 * k, x2 = 790 - 500 * k;
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={zeig ? { a: aG - 0.15, dauer: 0.4, zoom: 1.1, x: 0, y: 30 } : { a: S14, dauer: 0.5, zoom: 1.04, x: 0, y: 0 }}>
        <rect x={120} y={300} width={300} height={340} rx={14} fill="#2a2f5c" stroke={C.ink} strokeWidth={7} /><circle cx={345} cy={402} r={34} fill="#fff4c2" />
        <path d="M270 300 V 640 M 120 470 H 420" stroke={C.ink} strokeWidth={8} />
        <Wimpel y={190} />
        <Figur t={t} x={290} y={BODEN} s={1.02} look="du" pose={zeig ? "schulter" : "jubeln"} gefuehl="lachen" blick={1} />
        <Figur t={t} x={790} y={BODEN} s={1.02} look="kumpel" pose={zeig ? "schulter" : "jubeln"} gefuehl="lachen" richtung={-1} blick={1} />
        {!zeig && <><g transform={`translate(${x1} ${350 - bogen}) scale(0.95)`}><Jacke farbe={C.accent} streifen /></g><g transform={`translate(${x2} ${350 + bogen}) scale(0.95)`}><Jacke farbe="#00a862" /></g></>}
      </Bild>
      {zeig && <Svg>{[[300, "DU", 0], [780, "KUMPEL", 0.12]].map(([x, n, d]) => (
        <g key={n} transform={`translate(${x} 1075) scale(${0.5 * pop(t, aG - 0.1 + (d as number), 200, 12)}) rotate(${x === 300 ? -5 : 5})`}>
          <HandyGross art="nachricht" uhr="22:15" name="" /><rect x={-190} y={-240} width={380} height={350} fill="#16224a" />
          <text y={40} textAnchor="middle" fontFamily={HEAD} fontWeight={900} fontSize={190} fill="#fff" opacity={0.9}>?</text></g>))}</Svg>}
      <Laut t={t} a={A("Hülle") + 0.05} b={S15} text="=" x={540} y={1010} size={260} rot={0} />
      <Laut t={t} a={aV + 0.1} b={aG - 0.15} text="TAUSCH!" x={540} y={760} size={160} />
      <Schild t={t} a={aM} b={S15} text="100 % GLEICH" y={260} size={84} bg={C.red} />
    </>
  );
};

// 15) Auflösung: das Handy in deiner Hand ist seins, du stehst darin als Kontakt
const Aufloesung: React.FC<{ t: number }> = ({ t }) => {
  const aS = A("seins"), aD = A("Darum") - 0.1, aN = A("Name", 2);
  return t < aD ? (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: S15 + 0.1, dauer: 0.5, zoom: 1.12, x: 0, y: -20 }}>
        <WohnungsTuer offen={1}><Figur t={t} x={700} y={1250} s={1.08} look={KUMPEL} richtung={-1} vonPose="stehen" pose="zeigen" k={ease(t, aS - 0.2, aS + 0.1)} gefuehl="lachen" /></WohnungsTuer>
        <Figur t={t} x={230} y={BODEN + 20} s={1.12} look="du" pose="halten" gefuehl={t > aS ? "schock" : "zweifel"} blick={1} haelt={<g transform="scale(1.5)"><Handy /></g>} />
      </Bild>
      <Schild t={t} a={aS} text="SEINS!" x={420} y={330} size={130} bg={C.green} />
    </>
  ) : (
    <>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 40%, #ffe9a0, ${C.yellow} 80%)` }} />
      <Svg><g transform={`translate(540 ${800 - 20 * ease(t, aN, aN + 0.3)}) scale(${0.95 + 0.15 * pop(t, aD, 200, 12) + 0.1 * ease(t, aN - 0.05, aN + 0.25)})`}><HandyGross art="anruf" t={t}><Foto t={t} /></HandyGross></g>
        <Figur t={t} x={150} y={BODEN + 30} s={0.86} look={KUMPEL} pose="zeigen" gefuehl="lachen" /></Svg>
      <Schild t={t} a={A("stand")} text="SEIN KONTAKT: DU" y={235} size={76} bg={C.ink} />
    </>
  );
};

// 16) Abgang: Hook-Bild, jetzt mit Licht und Kumpel
const Ende: React.FC<{ t: number }> = ({ t }) => {
  const aR = A("rangegangen"), r = Math.sin(t * 46) * 4 * (t < FOLG ? 1 : 0);
  return (
    <>
      <Bild t={t} kulisse="schlafzimmer" kamera={{ a: A("Kommentare"), dauer: 0.4, zoom: 1.05, x: 0, y: 20 }}>
        <Figur t={t} x={270} y={1190} s={1} look="du" pose="sitzen" gefuehl={t > aR ? "lachen" : "zweifel"} blick={1} />
        <rect x={64} y={1090} width={692} height={106} rx={20} fill="#8e6cc7" />
        <Figur t={t} x={915} y={BODEN + 20} s={0.95} look={KUMPEL} pose="winken" gefuehl="lachen" richtung={-1} />
        <g transform={`translate(${620 + r} 690) rotate(${8 + r * 0.6}) scale(${0.62 + 0.12 * pop(t, S16, 180, 12)})`}><HandyGross art="anruf" t={t}><Foto t={t} /></HandyGross></g>
      </Bild>
      <Schild t={t} a={aR} b={FOLG - 0.05} text="RANGEHEN?" y={250} size={104} bg={C.ink} />
      <Schild t={t} a={A("Schreib's")} b={FOLG - 0.05} text="JA" x={230} y={1110} size={96} bg={C.green} />
      <Schild t={t} a={A("Kommentare")} b={FOLG - 0.05} text="NEIN" x={790} y={1110} size={96} bg={C.red} />
    </>
  );
};

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, background: "#070b1c" }} />
      <Teil t={t} a={-1} b={S2}><Hook t={t} /></Teil>
      <Teil t={t} a={S2} b={S3}><Display t={t} /></Teil>
      <Teil t={t} a={S3} b={S4}><InDerHand t={t} /></Teil>
      <Teil t={t} a={S4} b={S6}><Rangehen t={t} /></Teil>
      <Teil t={t} a={S6} b={S7}><Aufgelegt t={t} /></Teil>
      <Teil t={t} a={S7} b={S8}><Nachricht t={t} /></Teil>
      <Teil t={t} a={S8} b={S9}><Draussen t={t} /></Teil>
      <Teil t={t} a={S9} b={S10}><Horchen t={t} /></Teil>
      <Teil t={t} a={S10} b={S11}><Treppe t={t} /></Teil>
      <Teil t={t} a={S11} b={S12}><VorDerTuer t={t} /></Teil>
      <Teil t={t} a={S12} b={S14}><Auf t={t} /></Teil>
      <Teil t={t} a={S14} b={S15}><Party t={t} /></Teil>
      <Teil t={t} a={S15} b={S16}><Aufloesung t={t} /></Teil>
      <Teil t={t} a={S16} b={9999}><Ende t={t} /></Teil>
      <EndCard t={t} a={endOf(WD, "Folg") - 0.1} top={1170} />
      <Captions t={t} chunks={CHUNKS} />
    </Stage>
  );
};
