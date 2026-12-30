// Dilemma „Die Nachricht“ (Format dilemma, fiktiv): Weg A heimlich weiterlesen, Weg B Handy umdrehen, dann der Haken.
// Zeiten nur über Wortanker.
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { C, Captions, Chip, EndCard, FPS, HEAD, Stage, at, ease, makeChunks, pop, type Voice } from "../../basis/lib";
import { Figur, Sprechblase, herz, type FigurProps, type Gefuehl } from "../../basis/figuren";
import { BODEN, ChatGross, Dunkel, Flugzeug, Handy, Kalenderblatt, Karton, Koffer, LeereWohnung, Stoppuhr, Szene as Bild, WohnungsTuer, type ChatBlase } from "../../basis/kulissen";
import { Laut, wackeln } from "../../basis/geschichte";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 0.8) * FPS);

// Szenengrenzen
const S2 = A("Er") - 0.12;                      // Bad, Handy leuchtet
const S3 = A("Da") - 0.12;                      // die Nachricht
const S4 = A("In") - 0.15;                      // zehn Sekunden
const S5 = A("Weg") - 0.15;                     // Weg A
const S6 = A("Ans") - 0.15;                     // Flughafen
const S7 = A("Da", 2) - 0.12;                   // die Tür knarrt
const S8 = A("steht", { ab: S7 }) - 0.25;       // hinter dir
const S9 = A("Jetzt") - 0.15;                   // Vertrauen weg
const S10 = A("B") - 0.6;                       // Weg B
const S11 = A("Ihr") - 0.15;                    // Lachen
const S12 = A("Drei", { ab: S11 }) - 0.15;      // drei Wochen später
const S13 = A("Die", { ab: S12 }) - 0.12;       // leer
const S14 = A("An") - 0.3;                      // Zettel
const S15 = A("Haken") - 1.05;
const S16 = A("Ganz") - 0.12;                   // letzter Satz
const S17 = A("Du", { ab: S16 }) - 0.2;         // Schluss
const FOLG = A("Folg");

const VORHER: ChatBlase = { text: "Er ahnt noch|gar nichts!", ich: true };

const Teil: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) =>
  t < a - 0.1 || t > b + 0.1 ? null : <div style={{ position: "absolute", inset: 0, opacity: ease(t, a - 0.1, a + 0.06) }}>{children}</div>;
const Mitte: React.FC<{ t: number; a: number; b?: number; y: number; children: React.ReactNode }> = ({ t, a, b = 999, y, children }) =>
  t < a || t > b + 0.2 ? null : <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: t > b ? 1 - (t - b) / 0.2 : 1, transform: `scale(${pop(t, a, 210, 12)})` }}>{children}</div>;
const Schild: React.FC<{ b: "A" | "B" }> = ({ b }) => (
  <div style={{ width: 250, height: 250, borderRadius: 60, background: b === "A" ? C.accent : "#00a6d6", border: `10px solid ${C.ink}`, boxShadow: `12px 12px 0 ${C.ink}`,
    display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 190, color: "#fff", lineHeight: 1 }}>{b}</div>
);
/** Weg-Schild: erst groß in der Mitte, dann oben links. */
const WegSchild: React.FC<{ t: number; a: number; b: "A" | "B" }> = ({ t, a, b }) => {
  const k = ease(t, a + 0.7, a + 1);
  return t < a ? null : <div style={{ position: "absolute", left: 415 - 375 * k, top: 420 - 270 * k, transform: `scale(${pop(t, a, 200, 11) * (1.5 - 0.9 * k)})` }}><Schild b={b} /></div>;
};
/** Rundes Foto von jemandem (Kopf). */
const Kopf: React.FC<{ t: number; look: string; gefuehl: Gefuehl; id: string; farbe?: string }> = ({ t, look, gefuehl, id, farbe = "#bfe9ff" }) => (
  <g><clipPath id={id}><circle r={120} /></clipPath><circle r={120} fill={farbe} /><g clipPath={`url(#${id})`}><Figur t={t} x={0} y={490} s={0.85} look={look} gefuehl={gefuehl} /></g><circle r={120} fill="none" stroke={C.ink} strokeWidth={10} /></g>
);
const Traenen: React.FC<{ t: number; a: number; x: number; y: number }> = ({ t, a, x, y }) => t < a ? null : <>{[0, 1].map((i) => { const q = ((t - a) * 0.9 + i * 0.5) % 1; return <path key={i} transform={`translate(${x + i * 90} ${y + 200 * q}) scale(${1.5 - q * 0.4})`} d="M0 -22 Q 18 6 0 14 Q -18 6 0 -22 Z" fill="#7fd3ff" stroke={C.ink} strokeWidth={4} />; })}</>;

/** Dunkles Wohnzimmer, jemand links, das riesige Handy rechts (Hook- und Schlussbild). */
const AmHandy: React.FC<{ t: number; a: number; figur: Partial<FigurProps>; blasen: ChatBlase[]; id: string; an?: number; dreh?: number; kamera?: React.ComponentProps<typeof Bild>["kamera"]; auf?: React.ReactNode; rein?: boolean; hinten?: React.ReactNode }> = ({ t, a, figur, blasen, id, an = 1, dreh = 0, kamera, auf, rein = true, hinten }) => {
  const c = Math.cos(dreh * Math.PI);
  return (
    <Bild t={t} kulisse="wohnzimmer" kamera={kamera}>
      <Dunkel id={id} staerke={0.72} licht={[{ x: 640, y: 760, r: 760 }]} />
      {hinten}
      <g transform={`translate(640 ${745 + (rein ? 170 * (1 - pop(t, a, 150, 14)) : 0)}) rotate(${4 - 4 * dreh}) scale(${1.28 * (Math.abs(c) < 0.04 ? 0.04 : c)} 1.28)`}>
        {c > 0 ? <ChatGross name="Lena" an={an} blasen={blasen}>{auf}</ChatGross> : <g><rect x={-230} y={-450} width={460} height={900} rx={64} fill="#3a4a6b" stroke={C.ink} strokeWidth={10} /><rect x={50} y={-410} width={140} height={210} rx={40} fill="#22283a" stroke={C.ink} strokeWidth={7} />{[-355, -260].map((y) => <circle key={y} cx={120} cy={y} r={34} fill="#7fd3ff" stroke={C.ink} strokeWidth={7} />)}</g>}
      </g>
      <Figur t={t} x={205} y={BODEN + 30} s={1.08} blick={1} {...figur} />
    </Bild>
  );
};

// 1) Hook: er tippt heimlich, auf dem Display geht es um dich
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const aH = A("heimlich"), aD = A("über");
  return <AmHandy t={t} a={-0.1} id="h1" figur={{ look: "kumpel", pose: "handy", gefuehl: t > aH ? "zweifel" : "neutral", blick: t > aH ? -1 : 1, haelt: <Handy /> }}
    kamera={{ a: aD - 0.12, dauer: 0.3, zoom: 1.14, x: -50, y: 0 }}
    blasen={[{ text: "Er ahnt noch|gar nichts!", ich: true, k: pop(t, A("bester"), 210, 12) }]}
    auf={t > aD - 0.15 ? <g transform={`translate(0 170) scale(${1.45 * pop(t, aD - 0.12, 210, 11)})`}><Kopf t={t} look="du" gefuehl="schock" id="k1" farbe="#ffd23f" /></g> : null} />;
};

// 2) Er geht ins Bad, das Handy bleibt liegen und leuchtet auf
const ImBad: React.FC<{ t: number }> = ({ t }) => {
  const aK = A("kurz"), aL = A("leuchtet"), g = ease(t, aK - 0.1, aK + 1.1), an = ease(t, aL, aL + 0.12);
  return (
    <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aL - 0.05, dauer: 0.35, zoom: 1.32, x: 40, y: -190 }}
      drueber={<Sprechblase t={t} a={S2 + 0.05} b={aK + 0.75} x={700} y={500} text="Bin gleich zurück!" breite={560} links />}>
      <Figur t={t} x={680 + 620 * g} y={BODEN} s={1.15} look="kumpel" pose={g > 0.01 ? "gehen" : "winken"} gefuehl="froh" spricht={t < aK + 0.5} />
      <Figur t={t} x={270} y={BODEN} s={1.15} look="du" vonPose="stehen" pose="schock" k={an} gefuehl={t > aL ? "schock" : "froh"} blick={1} />
      <Dunkel id="b2" staerke={0.55 * an} licht={[{ x: 620, y: 1060, r: 460 }, { x: 270, y: 700, r: 300 }]} />
      <path d="M400 1130 L 940 1130 L 940 1165 L 400 1165 Z M 440 1165 L 440 1330 M 900 1165 L 900 1330" fill="#b48a5a" stroke={C.ink} strokeWidth={12} strokeLinejoin="round" />
      <g transform={`translate(640 ${1068 - 34 * pop(t, aL, 220, 9) * (t > aL ? 1 : 0)}) rotate(${t > aL && t < aL + 0.7 ? Math.sin(t * 60) * 7 : 0})`}>
        {t > aL && [0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d="M0 -165 L 0 -235" transform={`rotate(${-90 + i * 30})`} stroke={C.yellow} strokeWidth={18} strokeLinecap="round" opacity={ease(t, aL + i * 0.03, aL + 0.12 + i * 0.03)} />)}
        <rect x={-62} y={-104} width={124} height={176} rx={22} fill="#2b2f3a" stroke={C.ink} strokeWidth={9} /><rect x={-48} y={-86} width={96} height={138} rx={10} fill={t > aL ? "#7fd3ff" : "#444a58"} /></g>
    </Bild>
  );
};

// 3) Die Nachricht
const DieNachricht: React.FC<{ t: number }> = ({ t }) => {
  const aS = A("Sag"), aN = A("nichts");
  return (
    <>
      <AmHandy t={t} a={S3 - 0.1} id="n3" figur={{ look: "du", vonPose: "denken", pose: "schock", k: ease(t, aN, aN + 0.25), gefuehl: t > aN ? "schock" : "zweifel" }}
        kamera={{ a: aN - 0.1, dauer: 0.3, zoom: 1.13, x: -50, y: 50 }} blasen={[VORHER, { text: "Sag ihm bloß|nichts davon!", k: pop(t, aS - 0.1, 210, 11) }]} />
      <Laut t={t} a={A("davon")} b={S4} text="?!" x={690} y={1010} size={300} farbe={C.red} rot={10} />
    </>
  );
};

// 4) Zehn Sekunden, zwei Wege
const ZehnSek: React.FC<{ t: number }> = ({ t }) => {
  const aZ = A("zehn"), aG = A("genau"), aZw = A("zwei"), weg = ease(t, aG - 0.15, aG + 0.15), rest = Math.max(1, 10 - Math.floor(Math.max(0, t - aZ) * 3.2));
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={t > aZw - 0.1 ? { a: aZw - 0.1, dauer: 0.3, zoom: 1.1, x: 0, y: 0 } : { a: A("zurück") - 0.1, dauer: 0.35, zoom: 1.08, x: 0, y: 40 }}>
        <Dunkel id="z4" staerke={0.45} licht={[{ x: 540, y: 760, r: 760 }]} />
        <Figur t={t} x={290 + 250 * weg} y={BODEN + 20} s={1.15} look="du" vonPose={t > aZw ? "denken" : "schock"} pose={t > aZw ? "schulter" : "denken"} k={t > aZw ? ease(t, aZw, aZw + 0.3) : ease(t, aG, aG + 0.3)} gefuehl={t > aZw ? "zweifel" : "schock"} blick={t < aG ? 1 : 0} />
        <g transform={`translate(${700 + 700 * weg} 720) scale(${pop(t, S4, 190, 12)})`}><Stoppuhr anteil={rest / 10} text={String(rest)} s={1.5} farbe={C.red} /></g>
      </Bild>
      {(["A", "B"] as const).map((b, i) => { const a = aZw - 0.1 + i * 0.22; return t < a ? null : <div key={b} style={{ position: "absolute", left: i ? 640 : 170, top: 210, transform: `scale(${pop(t, a, 210, 11)}) rotate(${i ? 6 : -6}deg)` }}><Schild b={b} /></div>; })}
    </>
  );
};

// 5) Weg A: weiterlesen
const WegA: React.FC<{ t: number }> = ({ t }) => {
  const aZ = A("zieht"), aL = A("liest");
  return (
    <>
      <AmHandy t={t} a={S5 - 0.1} id="a5" figur={{ look: "du", pose: t > aZ ? "schock" : "denken", gefuehl: t > aZ ? "schock" : "zweifel" }}
        kamera={{ a: aZ - 0.05, dauer: 0.3, zoom: 1.13, x: -50, y: 20 }}
        blasen={[VORHER, { text: "Sag ihm bloß|nichts davon!" }, { text: "Er wird sonst|so traurig …", k: pop(t, aL, 210, 12) }, { text: "Ich ziehe weg.", ich: true, farbe: C.yellow, k: pop(t, aZ - 0.1, 200, 10) }]} />
      <WegSchild t={t} a={S5 + 0.05} b="A" />
    </>
  );
};

// 6) Ans andere Ende der Welt, in drei Wochen
const Abflug: React.FC<{ t: number }> = ({ t }) => {
  const aE = A("Ende"), aS = A("Schon"), aD = A("drei"), f = ease(t, S6, aS + 0.3);
  return (
    <>
      <Bild t={t} kulisse="flughafen" kamera={{ a: aS - 0.05, dauer: 0.35, zoom: 1.12, x: 0, y: 20 }}>
        <g transform={`translate(${-250 + 1100 * f} ${560 - 260 * f}) rotate(${-14}) scale(1.35)`}><Flugzeug /></g>
        <g transform={`translate(520 ${BODEN + 20})`}><Koffer s={1.1} /></g>
        <Figur t={t} x={340} y={BODEN + 20} s={1.15} look="kumpel" pose="winken" gefuehl="traurig" blick={1} />
        {t > aE - 0.1 && <g transform={`translate(815 ${BODEN + 10})`}><g transform={`scale(${pop(t, aE - 0.1, 200, 12)})`}><Karton s={1.05} text="UMZUG" /></g></g>}
      </Bild>
      {t > aS - 0.1 && <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><g transform={`translate(700 610) rotate(5) scale(${1.25 * pop(t, aS - 0.1, 200, 11)})`}><Kalenderblatt kopf="WOCHEN" text={t > aD - 0.05 ? "3" : "?"} s={t > aD - 0.05 ? 0.85 + 0.15 * pop(t, aD - 0.05, 230, 9) : 1} /></g></svg>}
      <WegSchild t={t} a={S5 - 3} b="A" />
    </>
  );
};

// 7) Die Tür knarrt
const Tuerspalt: React.FC<{ t: number }> = ({ t }) => {
  const aK = A("knarrt");
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aK - 0.05, dauer: 0.4, zoom: 1.12, x: -40, y: 0 }}>
        <WohnungsTuer offen={ease(t, aK, aK + 0.7)}><g opacity={0.9}><Figur t={t} x={735} y={BODEN - 20} s={1.12} look="schatten" pose="huefte" gefuehl="neutral" richtung={-1} /></g></WohnungsTuer>
        <Dunkel id="t7" staerke={0.6} licht={[{ x: 720, y: 780, r: 560 }]} />
        <Figur t={t} x={215} y={BODEN + 40} s={1.15} look="du" vonPose="handy" pose="handy" gefuehl={t > aK ? "schock" : "zweifel"} blick={t > aK + 0.2 ? 1 : -1} haelt={<Handy />} />
      </Bild>
      <Laut t={t} a={aK} b={S8} text="KNARRR" x={440} y={270} size={170} farbe={C.yellow} />
    </>
  );
};

// 8) Er steht hinter dir und stellt dich zur Rede
const Ertappt: React.FC<{ t: number }> = ({ t }) => {
  const aH = A("hinter"), aM = A("meine") - 0.55, w = wackeln(t, aM, 18, 0.5), ruf = t > aM - 0.05;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x}px, ${w.y}px)` }}>
      <Bild t={t} kulisse="wohnzimmer" kamera={ruf ? { a: aM - 0.05, dauer: 0.2, zoom: 1.2, x: 10, y: 40 } : { a: aH - 0.05, dauer: 0.35, zoom: 1.12, x: 0, y: 0 }}
        drueber={<Sprechblase t={t} a={aM - 0.05} x={760} y={500} text="DU LIEST MEINE NACHRICHTEN?!" breite={640} links art="rufen" />}>
        <Dunkel id="e8" staerke={ruf ? 0.25 : 0.6} licht={[{ x: 540, y: 820, r: 640 }]} />
        <Figur t={t} x={760} y={BODEN + 10} s={1.2} look="kumpel" vonPose="huefte" pose="zeigen" k={ease(t, aM, aM + 0.15)} gefuehl="wuetend" richtung={-1} blick={1} spricht={ruf && t < S9 - 0.3} />
        <Figur t={t} x={330 - 40 * ease(t, aM, aM + 0.2)} y={BODEN + 30} s={1.15} look="du" vonPose="handy" pose="schock" k={ease(t, aM, aM + 0.15)} gefuehl="schock" blick={ruf ? 1 : 0} haelt={<Handy />} />
        {!ruf && [0, 1, 2].map((i) => t < aH + i * 0.08 ? null : <path key={i} d="M0 0 L 0 -70" transform={`translate(330 ${430}) rotate(${-32 + i * 32}) translate(0 -20)`} stroke={C.red} strokeWidth={20} strokeLinecap="round" />)}
      </Bild>
      {!ruf && <WegSchild t={t} a={S5 - 3} b="A" />}
    </div>
  );
};

// 9) Das Freundschaftsfoto reißt
const Vertrauen: React.FC<{ t: number }> = ({ t }) => {
  const aW = A("Wahrheit"), aV = A("vertraut"), aN = A("nicht", { ab: aV }), r = ease(t, aN - 0.05, aN + 0.35), g = ease(t, A("Aber") - 0.05, aN + 0.9);
  const p = pop(t, S9, 180, 13);
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aN - 0.1, dauer: 0.3, zoom: 1.12, x: 20, y: 40 }}>
        <Dunkel id="v9" staerke={0.5} licht={[{ x: 540, y: 560, r: 640 }]} />
        <Figur t={t} x={850 + 350 * g} y={BODEN + 20} s={1.12} look="kumpel" pose={g > 0.01 ? "gehen" : "huefte"} gefuehl={g > 0.01 ? "traurig" : "wuetend"} richtung={g > 0.01 ? 1 : -1} />
        <Figur t={t} x={230} y={BODEN + 20} s={1.12} look="du" pose={t > aN ? "halten" : "schulter"} gefuehl={t > aN ? "traurig" : "zweifel"} blick={1} />
        <Traenen t={t} a={aN + 0.4} x={188} y={790} />
        <g transform={`translate(555 ${385 - 500 * (1 - p)}) rotate(-3) scale(0.8)`}>{[-1, 1].map((d) => <g key={d} transform={`translate(${d * 60 * r} ${90 * r * r}) rotate(${d * 13 * r})`}>
          <clipPath id={`riss${d}`}><path d={d < 0 ? "M-500 -500 L 10 -500 L -26 -190 L 26 -80 L -20 60 L 24 190 L 0 500 L -500 500 Z" : "M500 -500 L 10 -500 L -26 -190 L 26 -80 L -20 60 L 24 190 L 0 500 L 500 500 Z"} /></clipPath>
          <g clipPath={`url(#riss${d})`}><rect x={-330} y={-270} width={660} height={560} rx={12} fill="#fff" stroke={C.ink} strokeWidth={10} /><clipPath id={`bild${d}`}><rect x={-292} y={-232} width={584} height={430} /></clipPath>
            <g clipPath={`url(#bild${d})`}><rect x={-292} y={-232} width={584} height={430} fill="#bfe9ff" /><circle cx={220} cy={-170} r={44} fill="#fff7b0" /><rect x={-292} y={110} width={584} height={100} fill="#8fd18a" /><Figur t={0.3} x={-135} y={420} s={0.86} look="du" gefuehl="lachen" /><Figur t={0.3} x={135} y={420} s={0.86} look="kumpel" gefuehl="lachen" /></g>
            <rect x={-292} y={-232} width={584} height={430} fill="none" stroke={C.ink} strokeWidth={7} /><text y={264} textAnchor="middle" fontFamily={HEAD} fontWeight={900} fontSize={50} fill={C.ink}>Beste Freunde</text></g></g>)}</g>
      </Bild>
      {t < A("Aber") && t > aW - 0.1 && <div style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", justifyContent: "center", transform: `scale(${pop(t, aW - 0.1, 210, 12)})` }}><Chip text="Du weißt es" bg={C.green} size={62} /></div>}
      <WegSchild t={t} a={S5 - 3} b="A" />
    </>
  );
};

// 10) Weg B: umdrehen
const WegB: React.FC<{ t: number }> = ({ t }) => {
  const aD = A("drehst"), aU = A("um"), d = ease(t, aD + 0.1, aU + 0.1);
  return (
    <>
      <AmHandy t={t} a={S10 - 0.1} id="b10" dreh={d} figur={{ look: "du", vonPose: "denken", pose: "zeigen", k: ease(t, aD, aD + 0.3), gefuehl: t > aU ? "stolz" : "zweifel" }}
        kamera={{ a: aU, dauer: 0.3, zoom: 1.12, x: -40, y: 0 }} blasen={[VORHER, { text: "Sag ihm bloß|nichts davon!" }]} />
      <WegSchild t={t} a={S10 + 0.08} b="B" />
    </>
  );
};

// 11) Lachen wie immer
const Lachen: React.FC<{ t: number }> = ({ t }) => {
  const aL = A("lacht"), aG = A("ganzen"), aI = A("immer");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aG - 0.05, dauer: 0.3, zoom: 1.13, x: 0, y: 0 }}>
        <Figur t={t} x={320} y={BODEN + 10} s={1.18} look="du" pose="jubeln" gefuehl="lachen" blick={1} spricht />
        <Figur t={t + 0.2} x={760} y={BODEN + 10} s={1.18} look="kumpel" pose={t > aG ? "jubeln" : "schulter"} gefuehl="lachen" richtung={-1} spricht />
        {t > aI - 0.1 && [0, 1, 2, 3, 4].map((i) => t < aI - 0.1 + i * 0.07 ? null : <path key={i} d={herz(280 + i * 130, 430 - (i % 2) * 90, 46 * pop(t, aI - 0.1 + i * 0.07, 200, 11))} fill={C.accent} stroke={C.ink} strokeWidth={6} />)}
      </Bild>
      <Laut t={t} a={aL} b={aI - 0.15} text="HAHA!" x={500} y={290} size={150} rot={-8} />
      <Laut t={t} a={aG} b={aI - 0.15} text="HAHA!" x={800} y={430} size={150} farbe="#7dffb0" rot={8} />
      <WegSchild t={t} a={S10 - 3} b="B" />
    </>
  );
};

// 12) Drei Wochen später an seiner Tür
const Klingeln: React.FC<{ t: number }> = ({ t }) => {
  const aK = A("klingelst"), g = ease(t, S12, aK - 0.1);
  return (
    <>
      <Bild t={t} kulisse="treppenhaus" kamera={{ a: aK - 0.1, dauer: 0.35, zoom: 1.2, x: 60, y: 20 }}>
        <Figur t={t} x={1010 - 330 * g} y={BODEN + 20} s={1.15} look="du" vonPose="stehen" pose={g < 1 ? "gehen" : "zeigen"} k={g < 1 ? 1 : ease(t, aK - 0.1, aK + 0.1)} gefuehl="froh" richtung={-1} blick={1} />
        {t > aK && [0, 1, 2].map((i) => <circle key={i} cx={480} cy={732} r={40 + ((t - aK) * 170 + i * 60) % 180} fill="none" stroke={C.yellow} strokeWidth={12} opacity={0.9 - (((t - aK) * 170 + i * 60) % 180) / 200} />)}
      </Bild>
      <Mitte t={t} a={S12 + 0.05} b={aK - 0.1} y={390}><Chip text="3 Wochen später" bg={C.yellow} fg={C.ink} border={C.ink} size={64} /></Mitte>
      <Laut t={t} a={aK} b={S13} text="DING DONG" x={560} y={330} size={140} />
      <WegSchild t={t} a={S10 - 3} b="B" />
    </>
  );
};

// 13+14) Leere Wohnung, der Zettel
const Leer: React.FC<{ t: number }> = ({ t }) => {
  const aL = A("leer"), aZ = A("Zettel"), aI = A("Ich"), nah = t > S14, zk = pop(t, aZ - 0.35, 200, 12);
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={nah ? { a: aI - 0.1, dauer: 0.35, zoom: 1.12, x: -40, y: 30 } : { a: aL - 0.1, dauer: 0.3, zoom: 1.12, x: 0, y: 0 }}>
        <LeereWohnung />
        <g transform={`translate(840 ${BODEN + 10})`}><Karton s={1} /></g>
        <Dunkel id="l13" staerke={0.35 * ease(t, S14, aZ)} licht={[{ x: 650, y: 560, r: 560 }, { x: 260, y: 800, r: 320 }]} />
        <Figur t={t} x={nah ? 235 : 300} y={BODEN + 30} s={1.15} look="du" vonPose="schock" pose={nah ? "halten" : "schock"} k={nah ? ease(t, aI, aI + 0.3) : 1} gefuehl={t > aI ? "traurig" : "schock"} blick={1} />
        <Traenen t={t} a={A("nicht", { ab: aI })} x={192} y={790} />
        {t > aZ - 0.4 && <g transform={`translate(650 570) rotate(${4 + 14 * (1 - zk)}) scale(${zk})`}><rect x={-255} y={-215} width={510} height={430} fill="#fff3a8" stroke={C.ink} strokeWidth={9} /><rect x={-70} y={-250} width={140} height={62} fill="#d9e6ef" stroke={C.ink} strokeWidth={6} opacity={0.95} transform="rotate(-4)" />
          {["Ich konnte", "es dir nicht", "sagen."].map((z, i) => <text key={z} y={-66 + i * 96} textAnchor="middle" fontFamily={HEAD} fontWeight={900} fontSize={78} fill={C.ink} opacity={ease(t, [aI, A("es", { ab: aI }), A("sagen")][i] - 0.1, [aI, A("es", { ab: aI }), A("sagen")][i] + 0.1)}>{z}</text>)}</g>}
      </Bild>
      <Laut t={t} a={aL - 0.05} b={S14 - 0.15} text="LEER" x={730} y={560} size={230} farbe="#fff" rot={-5} />
      <WegSchild t={t} a={S10 - 3} b="B" />
    </>
  );
};

// 15) Der Haken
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

// 16) Der letzte Satz der Nachricht
const LetzterSatz: React.FC<{ t: number }> = ({ t }) => {
  const aU = A("unten"), aW = A("Wenn"), aB = A("bleibe");
  return <AmHandy t={t} a={S16 - 0.1} id="s16" figur={{ look: "du", vonPose: "denken", pose: "schock", k: ease(t, aW, aW + 0.3), gefuehl: t > aB ? "traurig" : t > aW ? "schock" : "zweifel" }}
    kamera={t > aB - 0.15 ? { a: aB - 0.1, dauer: 0.3, zoom: 1.2, x: -70, y: -30 } : { a: A("noch", { ab: S16 }) - 0.1, dauer: 0.3, zoom: 1.08, x: -30, y: 0 }}
    blasen={[{ text: "Ich ziehe weg.", ich: true }, { text: "In 3 Wochen.", ich: true, k: pop(t, aU - 0.1, 200, 12) }, { text: "Wenn er mich|bittet, dann|bleibe ich!", ich: true, farbe: C.yellow, k: pop(t, aW - 0.1, 190, 10) }]}
    auf={t > aB - 0.15 ? <g transform={`translate(-105 335) scale(${0.72 * pop(t, aB - 0.12, 210, 11)})`}><Kopf t={t} look="kumpel" gefuehl="traurig" id="k16" /></g> : null} />;
};

// 17) Schlussbild = Hook-Bild, jetzt stehst du am Handy
const Schluss: React.FC<{ t: number }> = ({ t }) => {
  const aS = A("Schritte"), aA = A("A", 2), aB = A("B", 2), aSch = A("Schreib"), aK = A("Kommentare");
  return (
    <>
      <AmHandy t={t} a={S17} rein={false} id="f17" figur={{ look: "du", vonPose: "denken", pose: t > FOLG ? "winken" : t > aSch ? "zeigen" : "denken", k: ease(t, t > FOLG ? FOLG : aSch, (t > FOLG ? FOLG : aSch) + 0.3), gefuehl: t > FOLG ? "lachen" : t > aSch ? "froh" : "schock", blick: t > aSch ? 0 : 1, spricht: t > aSch && t < FOLG - 0.5 }}
        kamera={t > FOLG - 0.05 ? { a: FOLG, dauer: 0.35, zoom: 1.04, x: 0, y: 0 } : t > aK - 0.1 ? { a: aK - 0.1, dauer: 0.35, zoom: 1.1, x: 0, y: 0 } : { a: aS - 0.1, dauer: 0.35, zoom: 1.05, x: 0, y: 0 }}
        blasen={[{ ...VORHER, k: 1 - ease(t, aA - 0.2, aA) }]}
        auf={<g transform="translate(0 170) scale(1.45)"><Kopf t={t} look="kumpel" gefuehl={t > FOLG ? "lachen" : "zweifel"} id="k17" farbe="#ffd23f" /></g>} />
      {[0, 1].map((i) => <Laut key={i} t={t} a={A("hörst") + i * 0.38} b={aA - 0.15} text="TAPP" x={i ? 760 : 370} y={i ? 330 : 240} size={140} rot={i ? 8 : -8} />)}
      {([["A", 170, aA], ["B", 640, aB]] as const).map(([b, x, a]) => t < a - 0.05 ? null : <div key={b} style={{ position: "absolute", left: x, top: 190, transform: `scale(${pop(t, a - 0.05, 210, 11)}) rotate(${b === "A" ? -6 : 6}deg)` }}><Schild b={b} /></div>)}
      <Mitte t={t} a={A("Buchstaben")} b={FOLG - 0.1} y={456}><Chip text="A oder B? Kommentier!" bg={C.yellow} fg={C.ink} border={C.ink} size={54} /></Mitte>
    </>
  );
};

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, background: "#2a1f3d" }} />
      <Teil t={t} a={-1} b={S2}><Hook t={t} /></Teil>
      <Teil t={t} a={S2} b={S3}><ImBad t={t} /></Teil>
      <Teil t={t} a={S3} b={S4}><DieNachricht t={t} /></Teil>
      <Teil t={t} a={S4} b={S5}><ZehnSek t={t} /></Teil>
      <Teil t={t} a={S5} b={S6}><WegA t={t} /></Teil>
      <Teil t={t} a={S6} b={S7}><Abflug t={t} /></Teil>
      <Teil t={t} a={S7} b={S8}><Tuerspalt t={t} /></Teil>
      <Teil t={t} a={S8} b={S9}><Ertappt t={t} /></Teil>
      <Teil t={t} a={S9} b={S10}><Vertrauen t={t} /></Teil>
      <Teil t={t} a={S10} b={S11}><WegB t={t} /></Teil>
      <Teil t={t} a={S11} b={S12}><Lachen t={t} /></Teil>
      <Teil t={t} a={S12} b={S13}><Klingeln t={t} /></Teil>
      <Teil t={t} a={S13} b={S15}><Leer t={t} /></Teil>
      <Teil t={t} a={S15} b={S16}><Haken t={t} /></Teil>
      <Teil t={t} a={S16} b={S17}><LetzterSatz t={t} /></Teil>
      <Teil t={t} a={S17} b={9999}><Schluss t={t} /></Teil>
      <EndCard t={t} a={FOLG} top={456} />
      <Captions t={t} chunks={CHUNKS} />
    </Stage>
  );
};
