// Video „Nachtisch trotz Sättigung“ – Kopf-Format (Rolls u. a. 1981/1984; MPI Stoffwechselforschung Köln 2025). Zeiten nur über Wortanker.
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  C, Captions, Chip, EndCard, FPS, HEAD, SourceCard, Stage, Stamp,
  at, clamp, countUp, ease, makeChunks, pop, type Voice,
} from "../../basis/lib";
import { Figur, Sprechblase } from "../../basis/figuren";
import { BODEN, Bauch, Dunkel, Essen, Esstisch, Maus, Muetze, Nervenzelle, Szene as Bild, type Speise } from "../../basis/kulissen";
import { DuKopf, FigHost } from "../../basis/personen";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 1.9) * FPS);

// Szenengrenzen (Satzanfänge)
const S2 = A("bist") - 0.2;
const S3 = A("Dann");
const S4 = A("Aber");
const S5 = A("Forscher");
const S6 = A("Die", { ab: A("Gänge") });
const S7 = A("Mit", { ab: A("Neues") });
const S8 = A("Grund") - 0.1;
const S9 = A("Mit", { ab: A("Braten") });
const S11 = A("Und", { ab: A("lecker") });
const S12 = A("Dieselben");
const S13 = A("Auch");
const S14 = A("Am");
const S15 = A("Also");
const S16 = A("Du", { ab: A("Tisch") });
const S17 = A("Welcher");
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
const Gross: React.FC<{ children: React.ReactNode; size?: number; farbe?: string; style?: React.CSSProperties }> = ({ children, size = 96, farbe = C.ink, style }) => (
  <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: -2, color: farbe, textAlign: "center", ...style }}>{children}</div>
);
const knall = (t: number, a: number) => interpolate(t, [a, a + 0.12, a + 0.22], [2.2, 0.94, 1], clamp);
const Rein: React.FC<{ t: number; a: number; children: React.ReactNode; y: number; b?: number }> = ({ t, a, b = Infinity, children, y }) =>
  t > a - 0.05 && t < b + 0.3 ? <Mitte y={y} style={{ transform: `scale(${pop(t, a - 0.05, 240, 12)})`, opacity: t > b ? 1 - ease(t, b, b + 0.25) : 1 }}>{children}</Mitte> : null;
const Kasten: React.CSSProperties = { background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 24, padding: "6px 30px", boxShadow: `8px 8px 0 ${C.ink}` };
const Plopp: React.FC<{ t: number; a: number; x: number; y: number; children: React.ReactNode }> = ({ t, a, x, y, children }) =>
  t > a - 0.05 ? <g transform={`translate(${x} ${y}) scale(${pop(t, a - 0.05, 240, 12)})`}>{children}</g> : null;
const TISCH = 1070; // Standlinie der Speisen auf dem Esstisch

// Messbalken „Lust auf …“
const Lust: React.FC<{ t: number; a: number; y: number; name: string; wert: number; farbe: string }> = ({ t, a, y, name, wert, farbe }) =>
  t > a - 0.05 ? (
    <div style={{ position: "absolute", left: 130, right: 130, top: y, ...Kasten, padding: "16px 28px 22px", transform: `translateY(${(1 - pop(t, a - 0.05, 220, 13)) * 60}px)`, opacity: ease(t, a - 0.05, a + 0.1) }}>
      <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 52, color: C.ink }}>{name}</div>
      <div style={{ height: 52, marginTop: 8, borderRadius: 14, border: `5px solid ${C.ink}`, background: "#eee", overflow: "hidden" }}><div style={{ width: `${wert * 100}%`, height: "100%", background: farbe }} /></div>
    </div>
  ) : null;

// ---------------------------------------------------------------------------
// 1 · Hook: Großaufnahme, der Hosenknopf fliegt weg (am Ende: zu, Kopf leuchtet)
// ---------------------------------------------------------------------------
const HookBild: React.FC<{ t: number; ende?: boolean; kopf?: number }> = ({ t, ende, kopf = 0 }) => {
  const aAuf = ende ? 1e9 : A("auf") - 0.15;
  const f = ende ? 0 : Math.max(0, t - aAuf);
  const spannt = ende ? 0 : ease(t, 0, aAuf);
  const zitter = !ende && t < aAuf ? Math.sin(t * 46) * 5 * spannt : 0;
  return (
    <Bild t={t} kulisse="weihnachten" kamera={ende ? undefined : { a: aAuf, zoom: 1.08, y: 20, dauer: 0.2 }}>
      <g transform={`translate(${zitter} 0)`}>
        <Figur t={t} x={540} y={1700} s={2} look="du" pose={ende ? "schulter" : f > 0 ? "schock" : "huefte"} gefuehl={ende ? "lachen" : f > 0 ? "schock" : "zweifel"} />
        <Muetze x={548} y={1700 - 655 * 2} s={2} />
        <Bauch x={540} y={1700} s={2} dick={ende ? 1 : 0.9 + 0.35 * spannt} knopf={f <= 0} />
      </g>
      {f > 0 ? (
        <>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const w = (i / 8) * Math.PI * 2, r = 70 + 260 * Math.min(1, f * 5); return <path key={i} d={`M${540 + Math.cos(w) * r * 0.6} ${1300 + Math.sin(w) * r * 0.6} L ${540 + Math.cos(w) * r} ${1300 + Math.sin(w) * r}`} stroke={C.yellow} strokeWidth={16} strokeLinecap="round" opacity={1 - ease(f, 0.15, 0.4)} />; })}
          <g transform={`translate(${540 + 420 * f} ${1300 - 1500 * f + 900 * f * f}) rotate(${f * 700}) scale(${2 + 7 * f})`}>
            <circle r={17} fill="#f2c14e" stroke={C.ink} strokeWidth={5} /><circle cx={-5} r={3} fill={C.ink} /><circle cx={5} r={3} fill={C.ink} />
          </g>
        </>
      ) : null}
      {kopf > 0 ? [-60, -30, 30, 60].map((w) => <path key={w} transform={`rotate(${w} 540 560)`} d={`M540 ${560 - 330} L 540 ${560 - 330 - 90 * kopf}`} stroke={C.yellow} strokeWidth={22} strokeLinecap="round" />) : null}
    </Bild>
  );
};
const Hook: React.FC<{ t: number }> = ({ t }) => (
  <>
    <HookBild t={t} />
    {t > A("auf") - 0.15 ? <div style={{ position: "absolute", left: 90, top: 760, transform: `scale(${knall(t, A("auf") - 0.15)}) rotate(-10deg)` }}><Chip text="PLOPP!" bg={C.yellow} size={90} /></div> : null}
  </>
);

// ---------------------------------------------------------------------------
// 2 · Pappsatt am Festtisch
// ---------------------------------------------------------------------------
const Satt: React.FC<{ t: number }> = ({ t }) => {
  const aSatt = A("randvoll"), aKein = A("Kein"), aMehr = A("mehr");
  return (
    <>
      <Bild t={t} kulisse="weihnachten" kamera={{ a: aKein, zoom: 1.08, y: -20 }}>
        <Figur t={t} x={330} y={BODEN} s={1.1} look="du" vonPose="huefte" pose={t > aKein ? "schock" : "huefte"} k={ease(t, aKein, aKein + 0.3)} gefuehl={t > aKein ? "zweifel" : "muede"} blick={0.7} />
        <Bauch x={330} y={BODEN} s={1.1} knopf={false} />
        <Figur t={t} x={780} y={BODEN} s={1.02} look="oma" richtung={-1} pose="halten" gefuehl="froh" spricht={t > aSatt && t < aKein} />
        <Esstisch />
        <g transform={`translate(330 ${TISCH})`}><Essen art="braten" t={t} rest={0.35} /></g>
        <g transform={`translate(700 ${TISCH})`}><Essen art="braten" t={t} s={1.25} /></g>
      </Bild>
      <Sprechblase t={t} a={aSatt - 0.1} b={aKein} x={800} y={540} text="Noch ein Stück?" links />
      {t > aMehr - 0.2 ? <Stamp t={t} a={aMehr - 0.1} text="NIX GEHT MEHR!" x={540} y={400} size={92} rot={-5} farbe={C.red} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 3 · Der Nachtisch kommt: plötzlich ist Platz
// ---------------------------------------------------------------------------
const Nachtisch: React.FC<{ t: number }> = ({ t }) => {
  const aNa = A("Nachtisch"), aPl = A("plötzlich"), aPz = A("Platz");
  const fahrt = interpolate(t, [S3, aNa + 0.1], [820, 0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  return (
    <>
      <Bild t={t} kulisse="weihnachten" kamera={{ a: aPl, zoom: 1.1, y: 0 }}>
        <Figur t={t} x={290} y={BODEN} s={1.1} look="du" vonPose="huefte" pose={t > aPl ? "jubeln" : "huefte"} k={ease(t, aPl, aPl + 0.3)} gefuehl={t > aPl ? "verliebt" : "muede"} blick={1} />
        <Bauch x={290} y={BODEN} s={1.1} knopf={false} />
        <Figur t={t} x={860 + fahrt * 0.5} y={BODEN} s={1.02} look="oma" richtung={-1} pose="zeigen" gefuehl="lachen" />
        <Esstisch />
        <g transform={`translate(${590 + fahrt} ${TISCH + 6})`}><Essen art="pudding" t={t} s={1.9} /></g>
      </Bild>
      {t > aPz - 0.05 ? <Stamp t={t} a={aPz} text="PLATZ!" x={540} y={380} size={150} rot={-6} farbe={C.green} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 4 · Aber wo?
// ---------------------------------------------------------------------------
const Wo: React.FC<{ t: number }> = ({ t }) => {
  const aG = A("genauer");
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform={`translate(0 ${(1 - pop(t, S4, 200, 13)) * 300})`}><DuKopf x={540} y={830} r={290 + 24 * ease(t, aG, aG + 0.3)} gefuehl={t > aG ? "staunen" : "zweifel"} schweiss={false} /></g>
        <Plopp t={t} a={aG} x={880} y={1230}><Essen art="pudding" t={t} s={1.1} /></Plopp>
      </svg>
      <Rein t={t} a={A("wo")} y={270}><Gross size={190} farbe={C.accent}>WO?</Gross></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 5 · Studie: vier Gänge
// ---------------------------------------------------------------------------
const Studie: React.FC<{ t: number }> = ({ t }) => {
  const aEs = A("Essen"), aVier = A("vier");
  return (
    <>
      <Bild t={t} kulisse="kueche" kamera={{ a: aVier, zoom: 1.06, y: -20 }}>
        <Figur t={t} x={190} y={BODEN} s={0.95} look="kumpel" pose={t > aEs ? "jubeln" : "stehen"} gefuehl="froh" blick={0.8} />
        <Figur t={t} x={890} y={BODEN} s={0.95} look="freundin" richtung={-1} pose={t > aEs ? "jubeln" : "stehen"} gefuehl="froh" blick={0.8} />
        <FigHost x={540} y={BODEN} s={2.1} blick={0} greif={ease(t, S5 + 0.2, S5 + 0.5)} atem={Math.sin(t * 3)} />
        <Esstisch farbe="#00a6d6" />
        {[0, 1, 2, 3].map((i) => <Plopp key={i} t={t} a={aEs + i * 0.24} x={165 + i * 250} y={TISCH + 10}><Essen art={(["wurst", "brot", "schoko", "banane"] as Speise[])[i]} t={t} s={0.86} /></Plopp>)}
      </Bild>
      <SourceCard t={t} a={S5 + 0.1} meta="ROLLS, VAN DUIJVENVOORDE & ROLLS · 1984" text="Test: ein Essen mit vier Gängen" top={270} />
    </>
  );
};

// ---------------------------------------------------------------------------
// 6 · Viermal das Gleiche vs. jedes Mal etwas Neues
// ---------------------------------------------------------------------------
const Reihe: React.FC<{ t: number; a: number; ab: number; y: number; titel: string; arten: Speise[]; farbe: string }> = ({ t, a, ab, y, titel, arten, farbe }) =>
  t > a - 0.05 ? (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, height: 236, ...Kasten, padding: 0, transform: `translateY(${(1 - pop(t, a - 0.05, 220, 13)) * 60}px)` }}>
      <div style={{ position: "absolute", left: 24, top: -30 }}><Chip text={titel} bg={farbe} size={44} /></div>
      <svg width={948} height={224}>{arten.map((art, i) => <Plopp key={i} t={t} a={ab + i * 0.16} x={130 + i * 229} y={206}><Essen art={art} t={t} s={0.74} /></Plopp>)}</svg>
    </div>
  ) : null;
const Gruppen: React.FC<{ t: number }> = ({ t }) => {
  const aVm = A("viermal"), aAnd = A("anderen"), aJe = A("jedes"), aNeu = A("Neues");
  return (
    <>
      <Bild t={t} kulisse="kueche" kamera={{ a: aAnd, zoom: 1.05, y: -20 }}>
        <Figur t={t} x={290} y={BODEN} s={0.66} look="kumpel" vonPose="stehen" pose="schulter" k={ease(t, aVm + 0.5, aVm + 0.8)} gefuehl={t > aVm + 0.5 ? "muede" : "neutral"} />
        {t > aAnd - 0.1 ? <g transform={`translate(${(1 - pop(t, aAnd - 0.1, 200, 15)) * 400} 0)`}><Figur t={t} x={790} y={BODEN} s={0.66} look="freundin" richtung={-1} vonPose="stehen" pose="jubeln" k={ease(t, aNeu, aNeu + 0.3)} gefuehl={t > aJe ? "lachen" : "froh"} /></g> : null}
      </Bild>
      <Reihe t={t} a={S6 + 0.15} ab={aVm} y={270} titel="Immer das Gleiche" arten={["wurst", "wurst", "wurst", "wurst"]} farbe={C.muted} />
      <Reihe t={t} a={aAnd} ab={aJe} y={560} titel="Jedes Mal neu" arten={["wurst", "brot", "schoko", "banane"]} farbe={C.accent} />
    </>
  );
};

// ---------------------------------------------------------------------------
// 7 · +60 % Kalorien mit Abwechslung
// ---------------------------------------------------------------------------
const Sechzig: React.FC<{ t: number }> = ({ t }) => {
  const a60 = A("60"), aK = A("Kalorien");
  const h = 230;
  const hoch = ease(t, a60 - 0.1, a60 + 0.6);
  return (
    <>
      <Bild t={t} kulisse="kueche" kamera={{ a: aK, zoom: 1.06, y: -20 }}>
        <rect x={190} y={BODEN - h} width={260} height={h} fill={C.muted} stroke={C.ink} strokeWidth={8} />
        <rect x={630} y={BODEN - h * (1 + 0.6 * hoch)} width={260} height={h * (1 + 0.6 * hoch)} fill={C.accent} stroke={C.ink} strokeWidth={8} />
        <Figur t={t} x={320} y={BODEN - h} s={0.56} look="kumpel" pose="schulter" gefuehl="neutral" blick={1} />
        <Figur t={t} x={760} y={BODEN - h * (1 + 0.6 * hoch)} s={0.56} look="freundin" richtung={-1} vonPose="stehen" pose="jubeln" k={hoch} gefuehl={hoch > 0.3 ? "lachen" : "froh"} />
      </Bild>
      <div style={{ position: "absolute", left: 200, width: 240, top: BODEN - 130, textAlign: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 46, lineHeight: 1, color: "#fff" }}>immer gleich</div>
      <div style={{ position: "absolute", left: 640, width: 240, top: BODEN - 130, textAlign: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 46, lineHeight: 1, color: "#fff" }}>immer neu</div>
      {t > a60 - 0.1 ? <Mitte y={270} style={{ transform: `scale(${knall(t, a60 - 0.1)})` }}><Gross size={180} farbe={C.accent} style={Kasten}>+{Math.round(countUp(t, a60 - 0.1, a60 + 0.6, 60))} %</Gross></Mitte> : null}
      <Rein t={t} a={aK} y={510}><Chip text="mehr Kalorien" bg={C.yellow} size={56} /></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 8 · Nicht einfach satt: satt vom Braten · 9/10 · Lust sinkt, Pudding bleibt lecker
// ---------------------------------------------------------------------------
const Grund: React.FC<{ t: number }> = ({ t }) => {
  const aVor = A("vor", { ab: S8 }), aBr = A("Braten");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aVor, zoom: 1.1, y: -10 }}>
        <Figur t={t} x={540} y={BODEN} s={1.15} look="du" vonPose="denken" pose={t > aVor ? "zeigen" : "denken"} k={ease(t, aVor, aVor + 0.3)} gefuehl={t > aVor ? "schock" : "zweifel"} />
        <Bauch x={540} y={BODEN} s={1.15} />
        <Esstisch />
        <g transform={`translate(${800 - 260 * ease(t, aVor, aVor + 0.35)} ${TISCH + 6})`}><Essen art="braten" t={t} s={1.1 + 0.4 * ease(t, aVor, aVor + 0.35)} /></g>
      </Bild>
      <Rein t={t} a={A("Grund")} b={aVor + 0.1} y={290}><Gross size={110} style={Kasten}>Der Grund?</Gross></Rein>
      {t > aBr - 0.1 ? <Stamp t={t} a={aBr - 0.05} text="BRATEN-SATT!" x={540} y={380} size={110} rot={-5} farbe={C.accent} /> : null}
    </>
  );
};
const Kurve: React.FC<{ t: number }> = ({ t }) => {
  const aB = A("Bissen", 2), aSch = A("schmeckt"), aBr = A("Braten", 2), aWe = A("weniger"), aPu = A("Pudding"), aKl = A("klingt"), aLe = A("lecker");
  const biss = [aB, aSch, aBr, aWe].reduce((s, a) => s + ease(t, a, a + 0.2), 0) / 4;
  const pud = t > aPu - 0.1;
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aPu, zoom: 1.06, y: -10 }}>
        <Figur t={t} x={540} y={BODEN} s={0.98} look="du" vonPose="halten" pose={t > aKl ? "jubeln" : "halten"} k={ease(t, aKl, aKl + 0.3)} gefuehl={pud ? "verliebt" : biss > 0.7 ? "muede" : biss > 0.3 ? "zweifel" : "froh"} spricht={!pud && t < aWe && Math.sin(t * 5) > 0} blick={pud ? 1 : -1} />
        <Esstisch />
        <g transform={`translate(250 ${TISCH + 6})`}><Essen art="braten" t={t} s={1.35} rest={1 - 0.7 * biss} /></g>
        <Plopp t={t} a={aPu} x={810} y={TISCH + 6}><Essen art="pudding" t={t} s={1.4 + 0.2 * ease(t, aLe, aLe + 0.2)} /></Plopp>
      </Bild>
      <Lust t={t} a={S9 + 0.1} y={260} name="Lust auf Braten" wert={1 - 0.82 * biss} farbe={C.red} />
      <Lust t={t} a={aPu} y={428} name="Lust auf Pudding" wert={ease(t, aPu, aPu + 0.5)} farbe={C.green} />
    </>
  );
};

// ---------------------------------------------------------------------------
// 11/12 · Kölner Studie: satte Mäuse, Nervenzelle mit zwei Aufgaben
// ---------------------------------------------------------------------------
const Labor: React.FC<{ t: number }> = ({ t }) => {
  const aZu = A("Zucker"), aKo = A("Kölner"), aMa = A("Mäuse");
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aMa, zoom: 1.12, y: -20 }}>
        <Figur t={t} x={230} y={BODEN} s={1.05} look="chef" pose={t > aKo ? "zeigen" : "stehen"} gefuehl="froh" blick={0.8} spricht={t > aKo} />
        <Esstisch farbe="#8e6cc7" />
        <g transform={`translate(${520} ${TISCH + 6})`}>{[[-62, 0], [62, 0], [0, -116]].map(([x, y], i) => <Plopp key={i} t={t} a={aZu + i * 0.12} x={x} y={y}><rect x={-58} y={-116} width={116} height={116} rx={10} fill="#fff" stroke={C.ink} strokeWidth={7} /></Plopp>)}</g>
        <Plopp t={t} a={A("satte")} x={800} y={TISCH + 10}><Maus t={t} s={1.3} satt={1} /></Plopp>
      </Bild>
      <SourceCard t={t} a={aKo - 0.05} meta="MAX-PLANCK-INSTITUT KÖLN · SCIENCE · 2025" text="Test mit satten Mäusen" top={270} />
      <Sprechblase t={t} a={aMa + 0.1} x={840} y={640} text="Puh, satt!" links breite={360} />
    </>
  );
};
const Zelle: React.FC<{ t: number }> = ({ t }) => {
  const aNe = A("Nervenzellen"), aSa = A("Sättigung"), aLu = A("Lust"), aSu = A("Süßes");
  return (
    <>
      <Bild t={t} kulisse="buero">
        <Dunkel staerke={0.8} id="zelle" />
        <g transform={`translate(540 620) scale(${pop(t, S12, 200, 13) * (1 + 0.1 * ease(t, aLu, aLu + 0.3))})`}><Nervenzelle s={1.35} an={ease(t, aNe, aNe + 0.2)} farbe={t > aLu ? C.accent : "#ffd23f"} /></g>
        <g transform={`translate(330 ${BODEN})`}><Maus t={t} s={1.15} satt={1} froh={t > aLu} /></g>
        <Plopp t={t} a={aSu} x={760} y={BODEN}><Essen art="torte" t={t} s={1.5} /></Plopp>
      </Bild>
      {t > aSa - 0.05 ? <div style={{ position: "absolute", left: 100, top: 290, transform: `scale(${pop(t, aSa - 0.05, 260, 11)}) rotate(-5deg)` }}><Chip text="1. Satt!" bg={C.yellow} size={74} /></div> : null}
      {t > aLu - 0.05 ? <div style={{ position: "absolute", left: 540, top: 790, transform: `scale(${pop(t, aLu - 0.05, 260, 11)}) rotate(4deg)` }}><Chip text="2. Süßes!" bg={C.accent} size={74} /></div> : null}
    </>
  );
};
const Mensch: React.FC<{ t: number }> = ({ t }) => {
  const aHi = A("Hirnregion"), aZu = A("Zucker", 2);
  const an = ease(t, aHi, aHi + 0.25);
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aHi, zoom: 1.12, y: 40 }}>
        <Figur t={t} x={540} y={BODEN} s={1.25} look="du" vonPose="stehen" pose="halten" k={ease(t, S13, S13 + 0.3)} gefuehl={t > aZu ? "verliebt" : "froh"} haelt={<g transform="translate(0 40)"><Essen art="eis" s={0.7} t={t} /></g>} />
        {an > 0 ? <g opacity={an}>{[0, 1, 2].map((i) => <circle key={i} cx={560} cy={BODEN - 662 * 1.25} r={46 + i * 34 * an} fill={i ? "none" : C.yellow} stroke={C.yellow} strokeWidth={12} opacity={1 - i * 0.3} />)}</g> : null}
      </Bild>
      <Rein t={t} a={aHi} y={245}><Chip text="gleiche Hirnregion" bg={C.yellow} size={58} /></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 14/15 · Buffet, dann weniger Sorten
// ---------------------------------------------------------------------------
const PLATTEN: { art: Speise; x: number; y: number }[] = [
  { art: "braten", x: 540, y: 0 }, { art: "torte", x: 230, y: 14 }, { art: "eis", x: 850, y: 14 }, { art: "wurst", x: 390, y: 78 },
  { art: "kekse", x: 700, y: 78 }, { art: "schoko", x: 110, y: 92 }, { art: "pudding", x: 975, y: 92 },
];
const Buffet: React.FC<{ t: number }> = ({ t }) => {
  const aNe = A("Neue"), aAp = A("Appetit");
  return (
    <>
      <Bild t={t} kulisse="weihnachten" kamera={{ a: aAp, zoom: 1.08, y: -20 }}>
        <Figur t={t} x={300 + 260 * ease(t, S14, aAp)} y={BODEN} s={1.05} look="du" pose={t > aAp ? "jubeln" : "gehen"} gefuehl={t > aNe ? "verliebt" : "froh"} blick={0.5} />
        <Figur t={t} x={890} y={BODEN} s={0.98} look="kumpel" richtung={-1} pose="halten" gefuehl="lachen" />
        <Esstisch />
        {PLATTEN.map((p, i) => <Plopp key={i} t={t} a={S14 + 0.15 + i * (aNe - S14) / 7} x={p.x} y={TISCH + p.y}><Essen art={p.art} t={t} s={0.95} /></Plopp>)}
      </Bild>
      <Rein t={t} a={aNe} y={280}><Gross size={92} style={Kasten}>Neue Sorte …</Gross></Rein>
      <Rein t={t} a={A("neuer")} y={430}><Gross size={92} farbe={C.accent} style={Kasten}>… neuer Appetit!</Gross></Rein>
    </>
  );
};
const Regel: React.FC<{ t: number }> = ({ t }) => {
  const aFr = A("früher"), aWe = A("weniger", 2), aTi = A("Tisch");
  const weg = (i: number) => (i < 2 ? 0 : ease(t, aWe + i * 0.07, aWe + i * 0.07 + 0.3));
  return (
    <>
      <Bild t={t} kulisse="weihnachten" kamera={{ a: aTi, zoom: 1.08, y: -20 }}>
        <Figur t={t} x={620} y={BODEN} s={1.08} look="du" vonPose="denken" pose={t > aWe ? "zeigen" : "denken"} k={ease(t, aWe, aWe + 0.3)} gefuehl={t > aTi ? "stolz" : t > aWe ? "froh" : "zweifel"} />
        <Esstisch />
        {PLATTEN.map((p, i) => <g key={i} opacity={1 - weg(i)} transform={`translate(${p.x} ${TISCH + p.y - 500 * weg(i)}) scale(${1 - 0.4 * weg(i)})`}><Essen art={p.art} t={t} s={i < 2 ? 0.95 + 0.35 * ease(t, aTi, aTi + 0.3) : 0.95} /></g>)}
      </Bild>
      <Rein t={t} a={aFr} b={aWe - 0.1} y={300}><Chip text="Früher aufhören?" bg={C.yellow} size={66} /></Rein>
      <Rein t={t} a={aWe} y={290}><Gross size={104} farbe={C.green} style={Kasten}>Weniger Sorten!</Gross></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 16 · Pointe: Hook-Bild, jetzt leuchtet der Kopf
// ---------------------------------------------------------------------------
const Pointe: React.FC<{ t: number; nachFolg?: boolean }> = ({ t, nachFolg }) => {
  const aMa = A("Magen"), aNg = A("neugierigen"), aKo = A("Kopf");
  return (
    <>
      <HookBild t={t} ende kopf={nachFolg ? 1 : ease(t, aNg, aNg + 0.3)} />
      {!nachFolg && t > A("zweiten") - 0.05 && t < aNg ? <div style={{ position: "absolute", left: 100, right: 100, top: 1010, display: "flex", justifyContent: "center", transform: `scale(${pop(t, A("zweiten") - 0.05, 240, 12)})` }}>
        <Gross size={96} style={{ ...Kasten, position: "relative" }}>2. Magen<div style={{ position: "absolute", left: 10, top: "48%", height: 16, width: `${95 * ease(t, aMa, aMa + 0.25)}%`, background: C.red, transform: "rotate(-5deg)" }} /></Gross></div> : null}
      {!nachFolg && t > aKo - 0.05 ? <Stamp t={t} a={aKo} text="NEUGIERIGER KOPF!" x={540} y={1070} size={84} rot={-5} farbe={C.accent} /> : null}
    </>
  );
};
const Frage: React.FC<{ t: number }> = ({ t }) => {
  const aNa = A("Nachtisch", 2), aIm = A("immer"), aKomm = A("Kommentare");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aIm, zoom: 1.06, y: -10 }}>
        <Figur t={t} x={540} y={BODEN} s={1.05} look="du" vonPose="denken" pose={t > aIm ? "schulter" : "denken"} k={ease(t, aIm, aIm + 0.3)} gefuehl={t > aIm ? "lachen" : "zweifel"} />
        <Esstisch />
        {(["torte", "eis", "schoko", "pudding"] as Speise[]).map((art, i) => <Plopp key={art} t={t} a={aNa + i * 0.2} x={165 + i * 250} y={TISCH + 10}><Essen art={art} t={t} s={0.9} /></Plopp>)}
      </Bild>
      <Mitte y={270}><Gross size={96} style={Kasten}>Dein Nachtisch</Gross></Mitte>
      <Rein t={t} a={aIm - 0.1} y={420}><Gross size={96} farbe={C.accent} style={Kasten}>geht immer?</Gross></Rein>
      {t > aKomm - 0.3 ? <Mitte y={1190} style={{ transform: `scale(${pop(t, aKomm - 0.3, 260, 10)})` }}><Gross size={56} farbe="#fff" style={{ ...Kasten, background: C.accent }}>Ab in die Kommentare</Gross></Mitte> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
const STOSS = [
  A("auf"), A("Kein"), A("Platz"), A("wo"), A("vier"), A("Neues"), A("60"), A("Kalorien"), A("Braten"), A("Bissen", 2), A("weniger"), A("Pudding"), A("lecker"),
  A("Mäuse"), A("Sättigung"), A("Lust"), A("Hirnregion"), A("Appetit"), A("weniger", 2), A("Tisch"), A("Magen"), A("Kopf"), A("immer"), A("Kommentare"),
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
        <Teil t={t} a={S2} b={S3}><Satt t={t} /></Teil>
        <Teil t={t} a={S3} b={S4}><Nachtisch t={t} /></Teil>
        <Teil t={t} a={S4} b={S5}><Wo t={t} /></Teil>
        <Teil t={t} a={S5} b={S6}><Studie t={t} /></Teil>
        <Teil t={t} a={S6} b={S7}><Gruppen t={t} /></Teil>
        <Teil t={t} a={S7} b={S8}><Sechzig t={t} /></Teil>
        <Teil t={t} a={S8} b={S9}><Grund t={t} /></Teil>
        <Teil t={t} a={S9} b={S11}><Kurve t={t} /></Teil>
        <Teil t={t} a={S11} b={S12}><Labor t={t} /></Teil>
        <Teil t={t} a={S12} b={S13}><Zelle t={t} /></Teil>
        <Teil t={t} a={S13} b={S14}><Mensch t={t} /></Teil>
        <Teil t={t} a={S14} b={S15}><Buffet t={t} /></Teil>
        <Teil t={t} a={S15} b={S16}><Regel t={t} /></Teil>
        <Teil t={t} a={S16} b={S17}><Pointe t={t} /></Teil>
        <Teil t={t} a={S17} b={FOLG}><Frage t={t} /></Teil>
        <Teil t={t} a={FOLG} b={9999}><Pointe t={t} nachFolg /></Teil>
      </div>
      <EndCard t={t} a={FOLG} top={1170} />
      <Captions t={t} chunks={CHUNKS} />
    </Stage>
  );
};
