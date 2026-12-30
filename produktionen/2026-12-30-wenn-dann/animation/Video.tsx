// Video „Wenn-dann“ – Neujahrsvorsätze und Wenn-dann-Pläne (Kopf-Format). Hook: der Vorsatz liegt schon im Grab, am Schluss steht er wieder auf.
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  C, Captions, EndCard, FPS, HEAD, SourceCard, Stage, Stamp,
  at, clamp, countUp, ease, makeChunks, pop, type Voice,
} from "../../basis/lib";
import { Figur, Sprechblase, type FigurProps } from "../../basis/figuren";
import {
  BODEN, Bad, Friedhof, Geldschein, Grabstein, Haltestelle, Handy, Hantel, Kaffeemaschine, Kalenderblatt, Pfeil, Sparschwein,
  Startknopf, Szene as Bild, Zahnbuerste, Zettel, Zielscheibe,
} from "../../basis/kulissen";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 1.2) * FPS);

// Szenengrenzen (Satzanfänge)
const S2 = A("Und");
const S3 = A("Klingt");
const S3B = A("Schauen");
const S4 = A("Forscher") - 0.35;
const S5 = A("Zwei");
const S6 = A("Die");
const S7 = A("Die", 2);
const S8 = A("Mit");
const S9 = A("Warum");
const S10 = A("Ein", { ab: S9 + 2.5 });
const S11 = A("Wenn");
const S12 = A("Wenn", 2);
const S12B = A("Handy") - 0.45;
const S13 = A("Wenn", 3);
const S14 = A("Eine");
const S15 = A("Nicht");
const S16 = A("Also");
const S17 = A("Ein", { ab: S16 + 4 });
const S18 = A("Ein", { ab: S17 + 1 });
const S19 = A("Wie");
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
/** Die zwei Hälften eines Wenn-dann-Satzes, immer an derselben Stelle. */
const WennDann: React.FC<{ t: number; a: number; d: number; wenn: string; dann: string }> = ({ t, a, d, wenn, dann }) => (
  <>
    <Rein t={t} a={a + 0.1} y={215}><Tafel size={76} style={{ background: C.yellow }}>WENN {wenn}</Tafel></Rein>
    <Rein t={t} a={d} y={345}><Tafel size={76} style={{ background: C.green, color: "#fff" }}>DANN {dann}</Tafel></Rein>
  </>
);
const Du: React.FC<Omit<FigurProps, "y"> & { y?: number }> = (p) => <Figur y={BODEN} s={0.85} look="du" {...p} />;
/** Kinder poppen an (x,y) auf. */
const Auf: React.FC<{ t: number; a: number; x: number; y: number; s?: number; rot?: number; children: React.ReactNode }> = ({ t, a, x, y, s = 1, rot = 0, children }) =>
  t > a - 0.05 ? <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * pop(t, a - 0.05, 230, 13)})`}>{children}</g> : null;

// 1 · Hook: der Grabstein kracht herunter
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const aNeu = A("Neujahrsvorsatz"), aGe = A("gestorben");
  const fall = 1 - ease(t, -0.25, 0.28), beben = t > 0.28 && t < 0.6 ? Math.sin(t * 90) * 9 * (0.6 - t) / 0.32 : 0;
  return (
    <Bild t={t} kulisse="leer" kamera={{ a: aGe, zoom: 1.12, y: -20 }}>
      <g transform={`translate(0 ${beben})`}>
        <Friedhof />
        <g transform={`translate(660 ${BODEN - 900 * fall})`}><Grabstein s={1.15} zeilen={["MEHR", "SPORT"]} klein="1.1. – 4.1." /></g>
        <Auf t={t} a={aNeu} x={480} y={BODEN - 10} s={0.7} rot={-14}><Hantel /></Auf>
        <Auf t={t} a={aGe} x={880} y={BODEN - 40} s={1.2}><path d="M0 40 L 0 -70" stroke="#2e9e66" strokeWidth={12} />{[0, 72, 144, 216, 288].map((w) => <ellipse key={w} cx={0} cy={-112} rx={18} ry={28} transform={`rotate(${w} 0 -84)`} fill="#ff3d7f" stroke={C.ink} strokeWidth={5} />)}<circle cy={-84} r={15} fill="#ffd23f" stroke={C.ink} strokeWidth={5} /></Auf>
        <Du t={t + 0.3} x={205} vonPose="schock" pose="stehen" k={ease(t, aNeu + 0.3, aNeu + 0.6)} gefuehl={t < aNeu + 0.4 ? "schock" : "traurig"} blick={0.8} />
      </g>
    </Bild>
  );
};

// 2 · Der Satz: „Ich mach mehr Sport!“
const Satz: React.FC<{ t: number }> = ({ t }) => {
  const aEin = A("einzigen"), aIch = A("Ich");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aIch, zoom: 1.1, y: -10 }}>
        <Du t={t} x={330} s={1.05} vonPose="huefte" pose="jubeln" k={ease(t, aIch, aIch + 0.3)} gefuehl={t > aIch ? "lachen" : "stolz"} spricht={t > aIch && t < S3 - 0.3} />
        <Figur t={t} x={820} y={BODEN} s={0.85} look="freundin" richtung={-1} vonPose="stehen" pose="schulter" k={ease(t, aIch + 0.4, aIch + 0.7)} gefuehl="zweifel" />
      </Bild>
      <Rein t={t} a={aEin} b={aIch - 0.2} y={330}><Tafel size={130} style={{ color: C.red }}>1 Satz!</Tafel></Rein>
      <Sprechblase t={t} a={aIch} x={330} y={520} breite={700} text="Ich mach mehr Sport!" art="rufen" />
    </>
  );
};

// 3 · Klingt gut. Aber wann? Und wo?
const Luecke: React.FC<{ t: number }> = ({ t }) => {
  const aWann = A("wann"), aWo = A("wo");
  return (
    <>
      <Bild t={t} kulisse="strasse" kamera={{ a: aWo, zoom: 1.07, y: -10 }}>
        <Du t={t} x={540} s={0.95} vonPose="huefte" pose="schulter" k={ease(t, aWann - 0.2, aWann + 0.1)} gefuehl={t > aWann - 0.1 ? "zweifel" : "stolz"} blick={t > aWo ? 1 : -1} />
        <Auf t={t} a={aWann} x={215} y={560} rot={-6}><Kalenderblatt kopf="WANN" text="?" s={1.15} /></Auf>
        <Auf t={t} a={aWo} x={855} y={600} rot={5}><path d="M0 130 Q -130 -20 -130 -90 A 130 130 0 0 1 130 -90 Q 130 -20 0 130 Z" fill="#e5342b" stroke={C.ink} strokeWidth={10} /><circle cy={-90} r={66} fill="#fff" stroke={C.ink} strokeWidth={8} /><text y={-50} textAnchor="middle" fontSize={112} fontWeight={900} fontFamily={HEAD} fill={C.ink}>?</text></Auf>
      </Bild>
      <Rein t={t} a={S3 + 0.05} b={aWann - 0.35} y={330}><Tafel size={120} style={{ color: C.green }}>Klingt gut</Tafel></Rein>
      <Rein t={t} a={aWo} y={760}><div style={{ marginLeft: 540 }}><Tafel size={84}>WO?</Tafel></div></Rein>
    </>
  );
};
// Lupe fährt auf den Vorsatz
const Lupe: React.FC<{ t: number }> = ({ t }) => {
  const k = ease(t, S3B - 0.1, S3B + 0.55);
  return (
    <Bild t={t} kulisse="buero" kamera={{ a: A("genauer"), zoom: 1.12, y: -10 }}>
      <Du t={t} x={250} s={0.85} pose="zeigen" gefuehl="froh" blick={1} />
      <g transform={`translate(${1000 - 360 * k} ${300 + 360 * k})`}>
        <path d="M150 150 L 300 300" stroke={C.ink} strokeWidth={64} strokeLinecap="round" /><path d="M160 160 L 296 296" stroke="#b48a5a" strokeWidth={42} strokeLinecap="round" />
        <circle r={230} fill="#fff" stroke={C.ink} strokeWidth={28} /><circle r={222} fill="#dff3fb" />
        <text y={-34} textAnchor="middle" fontSize={92} fontWeight={900} fontFamily={HEAD} fill={C.ink}>„mehr</text><text y={62} textAnchor="middle" fontSize={92} fontWeight={900} fontFamily={HEAD} fill={C.ink}>Sport“</text>
        <path d="M-150 -90 Q -110 -160 -40 -175" stroke="#fff" strokeWidth={20} fill="none" strokeLinecap="round" />
      </g>
    </Bild>
  );
};

// 4 · Versuch: Bericht über Heiligabend, zwei Tage Zeit
const Versuch: React.FC<{ t: number }> = ({ t }) => {
  const aBe = A("Bericht"), aHe = A("Heiligabend");
  return (
    <>
      <Bild t={t} kulisse="weihnachten" kamera={{ a: aHe, zoom: 1.07, y: -10 }}>
        <Figur t={t} x={240} y={BODEN} s={0.88} look="chef" vonPose="stehen" pose="zeigen" k={ease(t, aBe - 0.2, aBe + 0.1)} gefuehl="froh" spricht={t < S5 - 0.4} />
        <Figur t={t} x={850} y={BODEN} s={0.88} look="freundin" richtung={-1} vonPose="stehen" pose="denken" k={ease(t, aHe, aHe + 0.3)} gefuehl={t > aHe ? "zweifel" : "froh"} />
        <Auf t={t} a={aBe} x={545} y={770} s={1.5} rot={-3}>
          <rect x={-115} y={-150} width={230} height={300} rx={10} fill="#fff" stroke={C.ink} strokeWidth={7} /><text y={-86} textAnchor="middle" fontSize={52} fontWeight={900} fontFamily={HEAD} fill={C.ink}>Bericht</text>
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M-85 ${40 + i * 28} L ${i === 3 ? 20 : 85} ${40 + i * 28}`} stroke="#b9bdc9" strokeWidth={8} strokeLinecap="round" />)}
          {t > aHe - 0.05 ? <text y={-16} textAnchor="middle" fontSize={64 * pop(t, aHe - 0.05, 240, 12)} fontWeight={900} fontFamily={HEAD} fill={C.red}>24.12.</text> : null}
        </Auf>
      </Bild>
      <SourceCard t={t} a={S4 + 0.5} meta="Gollwitzer & Brandstätter · 1997" text="Bericht über Heiligabend" top={215} />
    </>
  );
};
const ZweiTage: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Bild t={t} kulisse="weihnachten" kamera={{ a: A("Zeit"), zoom: 1.08, y: -10 }}>
      <Auf t={t} a={S5} x={330} y={600} rot={-5}><Kalenderblatt kopf="DEZ" text="25." s={1.45} /></Auf>
      <Auf t={t} a={A("Tage")} x={750} y={600} rot={5}><Kalenderblatt kopf="DEZ" text="26." s={1.45} /></Auf>
      <Figur t={t} x={300} y={BODEN} s={0.62} look="kumpel" vonPose="stehen" pose="schulter" k={ease(t, A("Tage"), A("Tage") + 0.3)} gefuehl="froh" />
      <Figur t={t} x={780} y={BODEN} s={0.62} look="freundin" richtung={-1} vonPose="stehen" pose="denken" k={ease(t, A("Tage"), A("Tage") + 0.3)} gefuehl="froh" />
    </Bild>
    <Rein t={t} a={A("hatten")} y={215}><Tafel size={92}>2 Tage Zeit</Tafel></Rein>
  </>
);

// 5 · Gruppe 1 nimmt es sich nur vor
const Vornehmen: React.FC<{ t: number }> = ({ t }) => {
  const aNur = A("nur");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aNur, zoom: 1.09, y: -20 }}>
        <Figur t={t} x={540} y={BODEN - 60} s={0.98} look="kumpel" pose="sitzen" gefuehl={t > aNur ? "muede" : "froh"} />
        <Auf t={t} a={A("einfach")} x={205} y={1200} s={1.1} rot={-12}><Zettel zeilen={0} /></Auf>
      </Bild>
      <Rein t={t} a={S6 + 0.1} y={215}><Tafel size={84}>nur vorgenommen</Tafel></Rein>
      <Sprechblase t={t} a={A("nahmen")} x={650} y={600} breite={480} text="Mach ich dann irgendwann …" links={false} denken />
    </>
  );
};
// 6 · Gruppe 2 legt Wann und Wo fest
const Festlegen: React.FC<{ t: number }> = ({ t }) => {
  const aWann = A("wann", 2), aWo = A("wo", 2);
  return (
    <>
      <Bild t={t} kulisse="kueche" kamera={{ a: aWo, zoom: 1.07, y: -10 }}>
        <Figur t={t} x={250} y={BODEN} s={0.9} look="freundin" vonPose="stehen" pose="zeigen" k={ease(t, A("legten"), A("legten") + 0.3)} gefuehl={t > aWann ? "stolz" : "froh"} blick={1} />
        <Auf t={t} a={A("legten")} x={700} y={700}>
          <rect x={-300} y={-230} width={600} height={470} rx={20} fill="#fff" stroke={C.ink} strokeWidth={10} /><rect x={-80} y={-262} width={160} height={60} rx={14} fill="#aeb4c2" stroke={C.ink} strokeWidth={8} />
          {[["WANN", "10 Uhr", aWann, -60], ["WO", "Küche", aWo, 140]].map(([k, w, a, y]) => <g key={k as string} fontFamily={HEAD} fontWeight={900}><text x={-265} y={y as number} fontSize={80} fill={C.ink}>{k}</text>
            {t > (a as number) - 0.05 ? <text x={270} y={y as number} textAnchor="end" fontSize={72 * pop(t, (a as number) - 0.05, 240, 14)} fill={C.green}>{w}</text> : <path d={`M20 ${y} L 270 ${y}`} stroke="#b9bdc9" strokeWidth={8} />}</g>)}
        </Auf>
      </Bild>
      <Rein t={t} a={A("fest")} y={215}><Tafel size={84} style={{ background: C.yellow }}>vorher festgelegt</Tafel></Rein>
    </>
  );
};
// 7 · Ergebnis: rund doppelt so viele
const Ergebnis: React.FC<{ t: number }> = ({ t }) => {
  const aPlan = A("Plan"), aDo = A("doppelt");
  const h = 190 + 200 * ease(t, aDo - 0.15, aDo + 0.2);
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: aDo, zoom: 1.07, y: 0 }}>
        {[[320, 190, "#aeb4c2", S8, "kumpel"], [760, h, "#00a862", aPlan, "freundin"]].map(([x, hh, f, a, look]) => {
          const p = pop(t, (a as number) - 0.15, 220, 15), oben = BODEN - (hh as number) * p;
          return <g key={x as number}><rect x={(x as number) - 160} y={oben} width={320} height={(hh as number) * p} fill={f as string} stroke={C.ink} strokeWidth={10} />
            <Figur t={t} x={x as number} y={oben} s={0.62} look={look as "kumpel"} richtung={x === 760 ? -1 : 1} vonPose="stehen" pose={x === 760 ? "jubeln" : "schulter"} k={ease(t, aDo, aDo + 0.25)} gefuehl={t > aDo ? (x === 760 ? "lachen" : "traurig") : "neutral"} />
            <text x={x as number} y={BODEN - 50} textAnchor="middle" fontSize={70} fontWeight={900} fontFamily={HEAD} fill="#fff" stroke={C.ink} strokeWidth={12} paintOrder="stroke">{x === 760 ? "mit Plan" : "ohne"}</text></g>;
        })}
      </Bild>
      {t > aDo - 0.05 ? <Stamp t={t} a={aDo} text="RUND DOPPELT" x={540} y={300} size={116} rot={-4} farbe={C.green} /> : null}
    </>
  );
};

// 8 · Der Wunsch wartet an der Haltestelle „Perfekter Moment“
const Warten: React.FC<{ t: number }> = ({ t }) => {
  const aWu = A("Wunsch"), aPe = A("perfekten");
  return (
    <>
      <Bild t={t} kulisse="strasse" kamera={{ a: aPe, zoom: 1.08, y: 10 }}>
        <Auf t={t} a={aWu - 0.1} x={730} y={BODEN}><Haltestelle zeilen={["PERFEKTER", "MOMENT"]} /></Auf>
        <Du t={t} x={330} s={0.92} vonPose="schulter" pose="huefte" k={ease(t, aWu, aWu + 0.3)} gefuehl={t > aPe ? "muede" : t > aWu ? "neutral" : "zweifel"} blick={1} />
        {t > aPe - 0.05 ? <g transform={`translate(330 ${BODEN}) scale(${pop(t, aPe - 0.05, 200, 14)})`} stroke="#fff" strokeWidth={7} fill="none"><path d="M60 -330 L 240 -560 M 60 -330 L 320 -420 M 60 -330 L 340 -280 M 130 -420 Q 170 -390 160 -355 Q 175 -330 165 -315 M 185 -490 Q 245 -440 230 -385 Q 250 -330 235 -298" /></g> : null}
      </Bild>
      <Rein t={t} a={S9 + 0.05} b={aWu - 0.25} y={250}><Tafel size={150}>Warum?</Tafel></Rein>
      <Sprechblase t={t} a={A("wartet")} x={290} y={610} breite={330} text="Gleich …" denken />
    </>
  );
};
// 9 · Der Plan macht den Moment zum Startknopf
const Knopf: React.FC<{ t: number }> = ({ t }) => {
  const aMo = A("Moment", 2), aSt = A("Startknopf");
  const d = ease(t, aSt + 0.05, aSt + 0.15);
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: aSt, zoom: 1.12, y: -10 }}>
        {d > 0 ? Array.from({ length: 14 }, (_, i) => { const w = (i / 14) * Math.PI * 2, r = 200 + 420 * ease(t, aSt + 0.1, aSt + 0.6); return <path key={i} d={`M${680 + Math.cos(w) * r} ${960 + Math.sin(w) * r} l ${Math.cos(w) * 90} ${Math.sin(w) * 90}`} stroke="#ffd23f" strokeWidth={22} strokeLinecap="round" />; }) : null}
        <Auf t={t} a={A("macht")} x={680} y={BODEN} s={1.35}><Startknopf druck={d} text={t > aSt - 0.05 ? "START" : "?"} /></Auf>
        <Du t={t} x={250} s={0.95} vonPose={t > aSt ? "jubeln" : "stehen"} pose="zeigen" k={ease(t, t > aSt ? aSt : aMo, (t > aSt ? aSt : aMo) + 0.15)} gefuehl={t > aSt ? "lachen" : "froh"} blick={1} />
      </Bild>
      <Rein t={t} a={S10 + 0.25} y={250}><Tafel size={110} style={{ background: C.yellow }}>{t > aSt - 0.05 ? "Los geht's!" : "Ein Plan"}</Tafel></Rein>
    </>
  );
};

// 10 · Kaffee → Kniebeugen
const Kaffee: React.FC<{ t: number }> = ({ t }) => {
  const aDu = A("durchläuft"), aDann = A("dann", 1), aZehn = A("zehn");
  const hock = t > aDann ? Math.abs(Math.sin((t - aDann) * 5.2)) : 0;
  const zahl = Math.min(10, Math.floor(countUp(t, aDann, S12 - 0.95, 10)));
  return (
    <>
      <Bild t={t} kulisse="kueche" kamera={{ a: aZehn, zoom: 1.08, y: -10 }}>
        <Auf t={t} a={A("Kaffee")} x={250} y={836} s={0.95}><Kaffeemaschine t={t} lauf={ease(t, aDu - 0.2, S12 - 0.6)} /></Auf>
        <Du t={t} x={680} y={BODEN + 42 * hock} s={0.95} vonPose="stehen" pose="sitzen" k={hock} gefuehl={t > aZehn ? "lachen" : "froh"} blick={-0.8} />
      </Bild>
      {t > aDann ? <div style={{ position: "absolute", left: 110, top: 920, transform: `scale(${pop(t, aDann, 240, 12)})` }}><Tafel size={130}>{zahl}×</Tafel></div> : null}
      <WennDann t={t} a={S11} d={aDann} wenn="Kaffee läuft" dann="Kniebeugen" />
    </>
  );
};
// 11 · Zähneputzen → Handy bleibt in der Küche
const Zaehne: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Bild t={t} kulisse="leer" kamera={{ a: A("putze"), zoom: 1.08, y: -10 }}>
      <Bad />
      <Du t={t} x={340} s={0.98} pose="handy" haelt={<g transform={`translate(${Math.sin(t * 22) * 12} 0)`}><Zahnbuerste /></g>} gefuehl="froh" blick={0.4} />
      {t > A("Zähne") ? [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={430 + i * 46} cy={760 - ((t * 120 + i * 70) % 260)} r={14 + (i % 3) * 7} fill="#fff" stroke={C.ink} strokeWidth={5} />) : null}
    </Bild>
    <WennDann t={t} a={S12} d={999} wenn="Zähne putzen" dann="" />
  </>
);
const Kueche: React.FC<{ t: number }> = ({ t }) => {
  const aHa = A("Handy");
  return (
    <>
      <Bild t={t} kulisse="kueche" kamera={{ a: A("Küche"), zoom: 1.07, y: 0 }}>
        <Auf t={t} a={aHa} x={350} y={690} s={2.1}><Handy leuchtet={t < A("Küche")} /></Auf>
        <text x={470} y={600} fontSize={90} fontWeight={900} fontFamily={HEAD} fill={C.ink} opacity={t > A("Küche") ? 1 : 0}>Zzz</text>
        <Du t={t} x={760 + 90 * ease(t, aHa, S13)} s={0.9} pose="winken" gefuehl="lachen" blick={-1} />
      </Bild>
      <Rein t={t} a={0} y={215}><Tafel size={76} style={{ background: C.yellow }}>WENN Zähne putzen</Tafel></Rein>
      <Rein t={t} a={S12B + 0.1} y={345}><Tafel size={76} style={{ background: C.green, color: "#fff" }}>DANN Handy weg</Tafel></Rein>
    </>
  );
};
// 12 · Gehalt → Sparschwein
const Gehalt: React.FC<{ t: number }> = ({ t }) => {
  const aGe = A("Gehalt"), aDann = A("dann", 3), aFu = A("fünfzig");
  const f = ease(t, aFu - 0.35, aFu + 0.15);
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aFu, zoom: 1.08, y: -10 }}>
        <Du t={t} x={250} s={0.9} vonPose={t > aDann ? "jubeln" : "stehen"} pose={t > aDann ? "zeigen" : "jubeln"} k={ease(t, t > aDann ? aDann : aGe, (t > aDann ? aDann : aGe) + 0.3)} gefuehl="lachen" blick={0.8} />
        {t > aGe - 0.2 && t < aDann + 0.6 ? Array.from({ length: 9 }, (_, i) => <g key={i} transform={`translate(${120 + i * 105} ${330 + (t - aGe + 0.2 - ((i * 5) % 9) * 0.09) * 620}) rotate(${Math.sin(t * 5 + i) * 25}) scale(1.15)`}><Geldschein /></g>) : null}
        <Auf t={t} a={aDann} x={720} y={BODEN} s={1.25}><Sparschwein t={t} froh={t > aFu + 0.1 ? 1 : 0} /></Auf>
        {t > aFu - 0.4 && f < 1 ? <g transform={`translate(${480 + 235 * f} ${780 + 140 * f - 180 * Math.sin(Math.PI * f)}) rotate(${90 * f}) scale(1.5)`}><Geldschein /></g> : null}
      </Bild>
      {t > aFu + 0.1 ? <div style={{ position: "absolute", left: 560, top: 640, transform: `scale(${pop(t, aFu + 0.1, 240, 12)}) rotate(-5deg)` }}><Tafel size={120} style={{ color: C.green }}>+ 50 €</Tafel></div> : null}
      <WennDann t={t} a={S13} d={aDann} wenn="Gehalt kommt" dann="sofort sparen" />
    </>
  );
};

// 13 · 94 Tests
const Tests: React.FC<{ t: number }> = ({ t }) => {
  const a94 = A("94"), aSo = A("Solche"), aHe = A("helfen");
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aHe, zoom: 1.06, y: -10 }}>
        <rect x={120} y={420} width={840} height={560} rx={26} fill="#2b4a3f" stroke={C.ink} strokeWidth={10} />
        {Array.from({ length: 94 }, (_, i) => { const p = ease(t, S14 + i * 0.013, S14 + i * 0.013 + 0.2), an = ease(t, aSo + (i % 16) * 0.05, aSo + 0.15 + (i % 16) * 0.05);
          return p > 0 ? <rect key={i} x={-18} y={-26} width={36} height={52} rx={5} fill={an > 0.5 ? "#7dffb0" : "#fff"} stroke={C.ink} strokeWidth={4} transform={`translate(${172 + (i % 16) * 49} ${478 + Math.floor(i / 16) * 88}) scale(${p})`} /> : null; })}
        <Figur t={t} x={230} y={BODEN} s={0.62} look="chef" vonPose="stehen" pose="zeigen" k={ease(t, a94 - 0.2, a94 + 0.1)} gefuehl="froh" spricht={t < aHe} />
        <Du t={t} x={830} s={0.62} richtung={-1} vonPose="denken" pose="jubeln" k={ease(t, aHe, aHe + 0.3)} gefuehl={t > aHe ? "lachen" : "zweifel"} />
      </Bild>
      <Rein t={t} a={a94} b={aHe - 0.15} y={1040}><Tafel size={130} style={{ color: C.accent }}>{Math.round(countUp(t, a94 - 0.1, a94 + 0.4, 94))} Tests</Tafel></Rein>
      <SourceCard t={t} a={S14 + 0.4} meta="Gollwitzer & Sheeran · 2006" text="Auswertung von 94 Tests" top={215} />
      {t > aHe ? <Stamp t={t} a={aHe + 0.1} text="HILFT!" x={540} y={700} size={170} rot={-7} farbe={C.green} /> : null}
    </>
  );
};
// 14 · Nicht jedes Mal, aber deutlich öfter
const Ziel: React.FC<{ t: number }> = ({ t }) => {
  const aMal = A("Mal"), aDe = A("deutlich"), aOe = A("öfter"), aAl = A("Wille");
  const wurf = (a: number, x: number, y: number, f: string) => { const k = ease(t, a - 0.25, a); return k > 0 ? <g key={a} transform={`translate(${300 + (x - 300) * k} ${900 + (y - 900) * k - 120 * Math.sin(Math.PI * k)}) scale(1.15)`}><Pfeil farbe={f} /></g> : null; };
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aDe, zoom: 1.08, y: -10 }}>
        <g transform="translate(680 700)"><Zielscheibe s={1.35 * pop(t, S15 - 0.2, 220, 14)} /></g>
        {wurf(aMal, 420, 460, "#aeb4c2")}{wurf(aDe + 0.05, 690, 690, "#ffd23f")}{wurf(aOe + 0.1, 640, 750, "#ffd23f")}{wurf(aAl, 730, 640, "#ffd23f")}
        <Du t={t} x={230} s={0.85} vonPose={t > aDe ? "zeigen" : "schulter"} pose={t > aDe ? "jubeln" : "zeigen"} k={t > aDe ? ease(t, aOe, aOe + 0.3) : 1 - ease(t, aMal, aMal + 0.25)} gefuehl={t > aDe ? "lachen" : t > aMal ? "traurig" : "froh"} blick={1} />
      </Bild>
      <Rein t={t} a={aMal} b={aDe - 0.25} y={225}><Tafel size={96}>Keine Garantie</Tafel></Rein>
      <Rein t={t} a={aOe} y={225}><Tafel size={96} style={{ background: C.green, color: "#fff" }}>Aber öfter!</Tafel></Rein>
    </>
  );
};
// 15 · Regel: „Ich will“ streichen, Wenn und Dann schreiben
const Regel: React.FC<{ t: number }> = ({ t }) => {
  const aSt = A("Streich"), aWill = A("will"), aWenn = A("Wenn", { ab: S16 }), aDann = A("Dann", { ab: aWenn });
  const zeile = (a: number, y: number, txt: string, f: string) => t > a - 0.05 ? <text key={txt} x={-300} y={y} fontSize={132 * Math.min(1.05, pop(t, a - 0.05, 230, 13))} fill={f}>{txt}</text> : null;
  return (
    <Bild t={t} kulisse="buero" kamera={{ a: aWenn, zoom: 1.07, y: -10 }}>
      <g transform={`translate(600 610) rotate(-2) scale(${pop(t, S16 - 0.2, 210, 15)})`} fontFamily={HEAD} fontWeight={900}>
        <rect x={-370} y={-370} width={740} height={700} rx={24} fill="#fffdf2" stroke={C.ink} strokeWidth={12} />{[-150, 60, 260].map((y) => <path key={y} d={`M-320 ${y} L 320 ${y}`} stroke="#cfd8e6" strokeWidth={7} />)}
        <text x={-300} y={-180} fontSize={130} fill={t > aWill ? "#aeb4c2" : C.ink}>Ich will …</text>
        <path d="M-320 -215 L 330 -240" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(t, aSt + 0.35, aWill + 0.1)} stroke={C.red} strokeWidth={30} strokeLinecap="round" opacity={t > aSt + 0.35 ? 1 : 0} />
        {zeile(aWenn, 30, "WENN …", "#e08a00")}{zeile(aDann, 230, "DANN …", C.green)}
      </g>
      <Du t={t} x={190} s={0.72} vonPose="stehen" pose="zeigen" k={ease(t, aSt, aSt + 0.25)} gefuehl={t > aWenn ? "lachen" : t > aSt ? "wuetend" : "froh"} blick={1} />
    </Bild>
  );
};
// 16 · Pointe: Wunsch = Sternschnuppe, Plan = ein Wenn
const Glueck: React.FC<{ t: number }> = ({ t }) => {
  const aWu = A("Wunsch", 2), aGl = A("Glück"), k = ease(t, aWu - 0.1, aGl + 0.4);
  return (
    <>
      <Bild t={t} kulisse="polarnacht" kamera={{ a: aGl, zoom: 1.08, y: -10 }}>
        <g transform={`translate(${1000 - 650 * k} ${200 + 330 * k})`}><path d="M0 0 L 330 -168" stroke="#fff4c2" strokeWidth={26} strokeLinecap="round" opacity={0.6} /><path d="M0 -70 l 20 44 l 48 6 l -36 32 l 10 48 l -42 -24 l -42 24 l 10 -48 l -36 -32 l 48 -6 Z" fill="#ffd23f" stroke={C.ink} strokeWidth={8} /></g>
        <Du t={t} x={540} s={1} vonPose="stehen" pose="denken" k={ease(t, aWu, aWu + 0.3)} gefuehl={t > aGl ? "zweifel" : "verliebt"} />
      </Bild>
      <Rein t={t} a={aGl} y={225}><Tafel size={104}>Wunsch = Glück</Tafel></Rein>
    </>
  );
};
const NurWenn: React.FC<{ t: number }> = ({ t }) => {
  const aWe = A("Wenn", { ab: S18 }), d = ease(t, aWe, aWe + 0.12);
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: aWe, zoom: 1.12, y: -10 }}>
        <Auf t={t} a={S18} x={680} y={BODEN} s={1.35}><Startknopf druck={d} text="WENN" /></Auf>
        <Du t={t} x={250} s={0.95} vonPose="huefte" pose={d > 0 ? "zeigen" : "huefte"} k={d} gefuehl="stolz" blick={1} />
        {d > 0 ? Array.from({ length: 18 }, (_, i) => <rect key={i} x={680 + Math.cos(i * 2.4) * (t - aWe) * (380 + i * 22)} y={800 - Math.abs(Math.sin(i * 1.7)) * (t - aWe) * 900 + (t - aWe) ** 2 * 700} width={30} height={30} rx={5} fill={["#ff3d7f", "#00c2ff", "#ffd23f", "#7dffb0"][i % 4]} stroke={C.ink} strokeWidth={4} />) : null}
      </Bild>
      <Rein t={t} a={A("Plan", { ab: S18 })} y={250}><Tafel size={104} style={{ background: C.yellow }}>Plan = 1 Wenn</Tafel></Rein>
    </>
  );
};
// 17 · Kommentarfrage · 18 · Schlussbild = Hook-Bild, der Vorsatz lebt wieder
const Frage: React.FC<{ t: number }> = ({ t }) => {
  const aWD = A("Wenn-dann-Satz"), aSch = A("Schreib", { ab: S19 });
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aSch, zoom: 1.06, y: -10 }}>
        <Du t={t} x={290} vonPose="stehen" pose="zeigen" k={ease(t, S19, S19 + 0.3)} gefuehl="lachen" spricht={t < aSch} />
        <Figur t={t} x={800} y={BODEN} s={0.85} look="kumpel" richtung={-1} vonPose="denken" pose="handy" k={ease(t, aSch, aSch + 0.3)} haelt={t > aSch ? <Handy /> : undefined} gefuehl={t > aSch ? "lachen" : "zweifel"} />
      </Bild>
      <Rein t={t} a={aWD} y={225}><Tafel size={100} style={{ background: C.yellow }}>WENN ______</Tafel></Rein>
      <Rein t={t} a={aWD + 0.4} y={385}><Tafel size={100} style={{ background: C.green, color: "#fff" }}>DANN ______</Tafel></Rein>
      <Rein t={t} a={A("Kommentare")} y={1140}><Tafel size={70} style={{ background: C.accent, color: "#fff" }}>Ab in die Kommentare</Tafel></Rein>
    </>
  );
};
const Schluss: React.FC<{ t: number }> = ({ t }) => {
  const h = pop(t, FOLG + 0.1, 150, 11);
  return (
    <Bild t={t} kulisse="leer">
      <Friedhof hell={ease(t, FOLG - 0.2, FOLG + 0.3)} />
      <g transform={`translate(660 ${BODEN})`}><Grabstein s={1.15} zeilen={["MEHR", "SPORT"]} riss={ease(t, FOLG - 0.1, FOLG + 0.3)} /></g>
      <g transform={`translate(660 ${BODEN - 90 - 730 * h + Math.sin(t * 7) * 10}) rotate(${Math.sin(t * 5) * 6})`}><Hantel s={1.05} gesicht /></g>
      <Du t={t} x={205} pose="jubeln" gefuehl="lachen" blick={0.8} />
    </Bild>
  );
};

const STOSS = [0.28, A("Ich"), A("wann"), A("wo"), A("Heiligabend"), A("fest"), A("doppelt"), A("Startknopf"), A("Kniebeugen"), A("Küche"), A("fünfzig"), A("94"), A("helfen"), A("Mal"), A("öfter"), A("will"), A("Dann", { ab: S16 + 3 }), A("Glück"), A("Wenn", { ab: S18 }), FOLG];
const stoss = (t: number) => STOSS.reduce((m, a) => Math.max(m, t < a ? 0 : t < a + 0.12 ? (t - a) / 0.12 : Math.max(0, 1 - (t - a - 0.12) / 0.5)), 0);

const TEILE: [number, React.FC<{ t: number }>][] = [
  [0, Hook], [S2, Satz], [S3, Luecke], [S3B, Lupe], [S4, Versuch], [S5, ZweiTage], [S6, Vornehmen], [S7, Festlegen], [S8, Ergebnis], [S9, Warten], [S10, Knopf],
  [S11, Kaffee], [S12, Zaehne], [S12B, Kueche], [S13, Gehalt], [S14, Tests], [S15, Ziel], [S16, Regel], [S17, Glueck], [S18, NurWenn], [S19, Frage], [FOLG, Schluss], [9999, () => null],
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
