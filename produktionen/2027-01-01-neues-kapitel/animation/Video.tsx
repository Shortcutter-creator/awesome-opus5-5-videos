// Video „Neues Kapitel“ – Fresh-Start-Effekt am 1. Januar (Kopf-Format). Hook: das alte Ich zieht mit dem Koffer aus, am Schluss winkt es noch einmal.
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import {
  C, Captions, EndCard, FPS, HEAD, SourceCard, Stage, Stamp, at, countUp, ease, makeChunks, pop, type Voice,
} from "../../basis/lib";
import { Figur, Sprechblase, type FigurProps } from "../../basis/figuren";
import {
  BODEN, Batterie, BuchGross, Esstisch, Essen, Feuerwerk, Gym, Handy, Hantel, Kalenderblatt, Karton, Koffer, Laufband, Pizza, Silvester,
  Suchfeld, Szene as Bild, Wimpel, WohnungsTuer, Zettel,
} from "../../basis/kulissen";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 1.2) * FPS);

// Szenengrenzen (Satzanfänge)
const S2B = A("Das");
const S3 = A("Und");
const S3B = A("Schauen");
const S4 = A("Forscher") - 0.4;
const S5 = A("Zum");
const S6 = A("Nur");
const S7 = A("An");
const S8 = A("Am");
const S9 = A("Warum");
const S10 = A("Neues");
const S11 = A("verpasste") - 0.15;
const S12 = A("Pizza") - 0.25;
const S13 = A("Haken") - 0.2;
const S14 = A("Aber");
const S15 = A("Also");
const S16 = A("Oder");
const S17 = A("Du", { ab: S16 });
const S18 = A("Was");
const FOLG = A("Folg");

const Teil: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) => {
  if (t < a - 0.25 || t > b + 0.4) return null;
  const rein = a <= 0 ? 1 : pop(t, a - 0.25, 200, 15);
  const raus = ease(t, b - 0.25, b + 0.05);
  return <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, rein * 1.4) * (1 - raus), transform: `translateY(${-160 * raus}px) scale(${0.9 + 0.1 * rein})` }}>{children}</div>;
};
const Mitte: React.FC<{ y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ y, children, style }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", alignItems: "center", ...style }}>{children}</div>
);
const Tafel: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 84, style }) => (
  <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: -2, textAlign: "center", color: C.ink, background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 24, padding: "8px 34px", boxShadow: `8px 8px 0 ${C.ink}`, ...style }}>{children}</div>
);
const Rein: React.FC<{ t: number; a: number; b?: number; children: React.ReactNode; y: number }> = ({ t, a, b = Infinity, children, y }) =>
  t > a - 0.05 && t < b + 0.3 ? <Mitte y={y} style={{ transform: `scale(${pop(t, a - 0.05, 240, 12)})`, opacity: t > b ? 1 - ease(t, b, b + 0.25) : 1 }}>{children}</Mitte> : null;
const Du: React.FC<Omit<FigurProps, "y"> & { y?: number }> = (p) => <Figur y={BODEN} s={0.85} look="du" {...p} />;
/** Kinder poppen an (x,y) auf. */
const Auf: React.FC<{ t: number; a: number; x: number; y: number; s?: number; rot?: number; children: React.ReactNode }> = ({ t, a, x, y, s = 1, rot = 0, children }) =>
  t > a - 0.05 ? <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * pop(t, a - 0.05, 230, 13)})`}>{children}</g> : null;
const dick: React.CSSProperties = { paintOrder: "stroke" };

// 1 · Hook: das alte Ich geht mit dem Koffer zur Tür hinaus, dann knallt die Tür zu
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const aIch = A("Ich"), aAus = A("ausgezogen"), aKo = A("Koffer"), aTu = A("Tür"), aWeg = A("weg");
  const zu = ease(t, aTu + 0.05, aTu + 0.28), beben = t > aTu + 0.28 && t < aTu + 0.6 ? Math.sin(t * 90) * 11 * (aTu + 0.6 - t) / 0.32 : 0;
  const gang = ease(t, -0.6, aAus), x = 560 + 110 * gang, still = t > aAus;
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aIch, zoom: 1.08, x: 60, y: -10 }}>
        <g transform={`translate(${beben} 0)`}>
          <WohnungsTuer offen={1 - zu}>
            <Figur t={t} x={x} y={1240} s={1.02 - 0.14 * gang} look="altesich" pose={still ? "winken" : "gehen"} gefuehl={still ? "traurig" : "muede"} blick={still ? -1 : 0.6} />
            <g transform={`translate(${x - 150} ${1244 - (still ? 0 : Math.abs(Math.sin(t * 11)) * 14)}) scale(${1 + 0.18 * pop(t, aKo, 230, 9) * (t > aKo ? 1 : 0)})`}><Koffer s={0.95} farbe="#8a8fa0" /></g>
          </WohnungsTuer>
          <Du t={t + 0.3} x={205} s={0.92} vonPose="schock" pose={t > aWeg ? "jubeln" : "schulter"} k={t > aWeg ? ease(t, aWeg, aWeg + 0.25) : ease(t, aAus, aAus + 0.3)} gefuehl={t > aWeg ? "lachen" : t > aAus ? "zweifel" : "schock"} blick={0.9} />
        </g>
      </Bild>
      <Rein t={t} a={aIch} b={aKo - 0.2} y={225}><Tafel size={104}>Altes Ich</Tafel></Rein>
      <Rein t={t} a={aWeg} y={225}><Tafel size={150} style={{ background: C.yellow }}>WEG!</Tafel></Rein>
    </>
  );
};
// 2 · Das glaubt zumindest dein Kopf
const Glaube: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Bild t={t} kulisse="schlafzimmer" kamera={{ a: A("Kopf"), zoom: 1.22, y: -40 }}>
      <Du t={t} x={540} s={1.05} vonPose="stehen" pose="denken" k={ease(t, S2B, S2B + 0.3)} gefuehl={t > A("Kopf") ? "stolz" : "froh"} />
    </Bild>
    <Sprechblase t={t} a={A("glaubt")} x={300} y={400} breite={720} text="Neues Jahr, neues Ich!" denken />
  </>
);
// 3 · Schwung
const Schwung: React.FC<{ t: number }> = ({ t }) => {
  const aSc = A("Schwung"), k = ease(t, S3 - 0.2, aSc + 0.5);
  return (
    <>
      <Bild t={t} kulisse="strasse" kamera={{ a: aSc, zoom: 1.1, y: -10 }}>
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-60 + 560 * k - (i % 3) * 50} ${660 + i * 92} l ${-190 - (i % 2) * 90} 0`} stroke="#fff" strokeWidth={18} strokeLinecap="round" opacity={0.9} />)}
        <Du t={t} x={170 + 480 * k} s={1.05} pose="gehen" tempo={3} gefuehl="lachen" blick={1} />
      </Bild>
      <Rein t={t} a={A("heute", 2)} y={235}><Tafel size={130} style={{ background: C.green, color: "#fff" }}>{t > aSc - 0.05 ? "+ Schwung!" : "Heute:"}</Tafel></Rein>
    </>
  );
};
const Lupe: React.FC<{ t: number }> = ({ t }) => {
  const k = ease(t, S3B - 0.1, S3B + 0.5), g = ease(t, A("genauer") - 0.1, A("genauer") + 0.25);
  return (
    <Bild t={t} kulisse="buero" kamera={{ a: A("hin"), zoom: 1.08, y: -10 }}>
      <Du t={t} x={215} s={0.85} pose="zeigen" gefuehl="froh" blick={1} />
      <g transform="translate(660 720) rotate(4)"><Kalenderblatt kopf="JANUAR" text="1" s={1.5} /></g>
      <g transform={`translate(${1060 - 390 * k} ${260 + 470 * k}) scale(${1 + 0.14 * g})`}>
        <path d="M170 170 L 320 320" stroke={C.ink} strokeWidth={64} strokeLinecap="round" /><path d="M180 180 L 316 316" stroke="#b48a5a" strokeWidth={42} strokeLinecap="round" />
        <circle r={240} fill="#dff3fb" stroke={C.ink} strokeWidth={28} /><text y={130} textAnchor="middle" fontSize={370} fontWeight={900} fontFamily={HEAD} fill={C.red}>1</text>
        <path d="M-160 -90 Q -120 -165 -45 -180" stroke="#fff" strokeWidth={20} fill="none" strokeLinecap="round" />
      </g>
    </Bild>
  );
};
// 4 · Forscher zählen Google-Suchen
const Suche: React.FC<{ t: number }> = ({ t }) => {
  const aOft = A("oft"), aDi = A("Diät"), n = Math.floor(countUp(t, aDi - 0.25, aDi + 0.25, 4));
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aDi, zoom: 1.07, y: -10 }}>
        <Auf t={t} a={A("zählten")} x={540} y={540}><Suchfeld text={`${"Diät".slice(0, n)}${t % 0.6 < 0.35 ? "|" : ""}`} s={1.02} /></Auf>
        <Figur t={t} x={230} y={BODEN} s={0.72} look="chef" vonPose="stehen" pose="zeigen" k={ease(t, A("zählten"), A("zählten") + 0.25)} gefuehl="froh" spricht={t < S5 - 0.4} blick={0.8} />
        <Auf t={t} a={aOft + 0.1} x={560} y={BODEN}><Figur t={t} x={0} y={0} s={0.7} look="freundin" pose="handy" haelt={<Handy />} gefuehl="froh" /></Auf>
        <Auf t={t} a={aOft + 0.5} x={850} y={BODEN}><Figur t={t} x={0} y={0} s={0.7} look="kumpel" richtung={-1} pose="handy" haelt={<Handy />} gefuehl={t > aDi ? "stolz" : "zweifel"} /></Auf>
      </Bild>
      <SourceCard t={t} a={S4 + 0.45} meta="Dai, Milkman & Riis · 2014" text="US-Suchen nach „diet“" top={215} />
    </>
  );
};
// 5 · +82 % zum Jahresanfang (Balken maßstäblich 100 : 182)
const Plus82: React.FC<{ t: number }> = ({ t }) => {
  const a82 = A("82"), E = 245;
  const balken = (x: number, h: number, f: string, label: string) => <g key={x}><rect x={x - 165} y={BODEN - h} width={330} height={h} fill={f} stroke={C.ink} strokeWidth={10} /><text x={x} y={BODEN - 40} textAnchor="middle" fontSize={62} fontWeight={900} fontFamily={HEAD} fill="#fff" stroke={C.ink} strokeWidth={12} style={dick}>{label}</text></g>;
  const h1 = E * pop(t, S5 - 0.15, 220, 15), h2 = E * pop(t, A("Jahresanfang") - 0.1, 220, 15) + 0.82 * E * ease(t, a82, a82 + 0.75);
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: a82 + 0.5, zoom: 1.05, y: 0 }}>
        {balken(310, h1, "#aeb4c2", "sonst")}{t > A("Jahresanfang") - 0.15 ? balken(755, h2, C.accent, "1. Januar") : null}
        <Figur t={t} x={310} y={BODEN - h1} s={0.5} look="chef" vonPose="stehen" pose="schock" k={ease(t, a82 + 0.5, a82 + 0.75)} gefuehl={t > a82 + 0.5 ? "schock" : "froh"} blick={1} />
        {t > A("Jahresanfang") - 0.15 ? <Du t={t} x={755} y={BODEN - h2} s={0.46} vonPose="stehen" pose="jubeln" k={ease(t, a82, a82 + 0.3)} gefuehl="lachen" richtung={-1} /> : null}
      </Bild>
      <Rein t={t} a={a82} y={225}><Tafel size={170} style={{ color: C.accent }}>+ {Math.round(countUp(t, a82, a82 + 0.75, 82))} %</Tafel></Rein>
    </>
  );
};
// 6 · Nur ein Silvester-Ding?
const Silv: React.FC<{ t: number }> = ({ t }) => {
  const aSi = A("Silvester-Ding"), aVon = A("Von");
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aVon, zoom: 1.12, y: -10 }}>
        <Silvester />
        <Feuerwerk t={t} a={S6 - 0.3} x={250} y={560} r={230} /><Feuerwerk t={t} a={aSi} x={830} y={600} farbe="#ff3d7f" r={250} /><Feuerwerk t={t} a={aSi + 0.35} x={540} y={470} farbe="#7dffb0" r={200} />
        <Du t={t} x={540} s={0.95} vonPose="schulter" pose={t > aVon ? "zeigen" : "schulter"} k={ease(t, aVon, aVon + 0.2)} gefuehl={t > aVon ? "lachen" : "zweifel"} spricht={t > aVon} />
      </Bild>
      {t > aVon - 0.1 ? <Stamp t={t} a={aVon - 0.05} text="VON WEGEN!" x={540} y={330} size={130} rot={-5} farbe={C.red} /> : null}
    </>
  );
};
// 7 · Uni-Fitnessstudio
const Uni: React.FC<{ t: number }> = ({ t }) => {
  const aBe = A("Besuche"), aFi = A("Fitnessstudio");
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aFi, zoom: 1.07, y: -10 }}>
        <Gym />
        <g transform={`translate(640 ${BODEN})`}><Laufband lauf={t * 420} s={1.1} /></g>
        <Figur t={t} x={610} y={BODEN - 66} s={0.82} look="freundin" pose="gehen" tempo={2.4} gefuehl="froh" blick={1} />
        <Auf t={t} a={A("prüften")} x={215} y={BODEN}><Figur t={t} x={0} y={0} s={0.8} look="chef" pose="halten" haelt={<g transform="scale(1.5)"><Zettel /></g>} gefuehl="froh" blick={1} /></Auf>
        <Auf t={t} a={aBe} x={880} y={560} rot={6}><Hantel s={0.75} gesicht /></Auf>
      </Bild>
      <SourceCard t={t} a={S7 + 0.3} meta="Dai, Milkman & Riis · 2014" text="Uni-Fitnessstudio, USA" top={215} />
    </>
  );
};
// 8 · Wochenanfang: rund ein Drittel wahrscheinlicher (Balken 3 : 4)
const Woche: React.FC<{ t: number }> = ({ t }) => {
  const aWo = A("Wochenanfang"), aDr = A("Drittel"), aBe = A("Besuch");
  const k = ease(t, aDr - 0.2, aDr + 0.2), stueck = (x: number, y: number, f: string, key: string) => <rect key={key} x={x - 160} y={y} width={320} height={110} fill={f} stroke={C.ink} strokeWidth={9} />;
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aDr, zoom: 1.06, y: 0 }}>
        <Gym />
        {[0, 1, 2].map((i) => t > S8 - 0.4 + i * 0.07 ? stueck(310, BODEN - 110 * (i + 1), "#aeb4c2", `l${i}`) : null)}
        {[0, 1, 2].map((i) => t > aWo + i * 0.07 ? stueck(760, BODEN - 110 * (i + 1), "#00a6d6", `r${i}`) : null)}
        {k > 0 ? <g transform={`translate(0 ${-500 * (1 - k)})`}>{stueck(760, BODEN - 110 * 4, C.green, "plus")}<text x={760} y={BODEN - 110 * 3 - 28} textAnchor="middle" fontSize={84} fontWeight={900} fontFamily={HEAD} fill="#fff" stroke={C.ink} strokeWidth={14} style={dick}>+ ⅓</text></g> : null}
        <text x={310} y={BODEN - 34} textAnchor="middle" fontSize={62} fontWeight={900} fontFamily={HEAD} fill="#fff" stroke={C.ink} strokeWidth={12} style={dick}>sonst</text>
        {t > aWo ? <text x={760} y={BODEN - 34} textAnchor="middle" fontSize={46} fontWeight={900} fontFamily={HEAD} fill="#fff" stroke={C.ink} strokeWidth={10} style={dick}>Wochenstart</text> : null}
        <Figur t={t} x={310} y={BODEN - 334} s={0.52} look="kumpel" pose="schulter" gefuehl="muede" />
        {t > aWo ? <Figur t={t} x={760} y={BODEN - 334 - 110 * ease(t, aDr + 0.1, aDr + 0.25)} s={0.52} look="freundin" richtung={-1} vonPose="stehen" pose="jubeln" k={ease(t, aBe, aBe + 0.3)} gefuehl="lachen" /> : null}
      </Bild>
      <Rein t={t} a={aWo + 0.1} y={215}><Tafel size={84} style={{ background: C.yellow }}>{t > A("rund") ? "rund ein Drittel mehr" : "Wochenanfang"}</Tafel></Rein>
    </>
  );
};
// 9 · Der Kopf teilt das Leben in Kapitel
const Kapitel: React.FC<{ t: number }> = ({ t }) => {
  const aKo = A("Kopf", 2), aLe = A("Leben"), aKa = A("Kapitel");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aKa, zoom: 1.07, y: -10 }}>
        <Auf t={t} a={aKo} x={540} y={600}><BuchGross s={0.98} links={t > aLe ? "KAPITEL|2026" : ""} rechts={t > aKa - 0.05 ? "KAPITEL|2027" : ""} blatt={ease(t, A("teilt"), aKa)} /></Auf>
        <Du t={t} x={t > aKo ? 300 : 540} s={t > aKo ? 0.5 : 0.95} vonPose="schulter" pose="zeigen" k={ease(t, aKo, aKo + 0.3)} gefuehl={t > aKo ? "froh" : "zweifel"} />
        {t > aKo ? <Figur t={t} x={790} y={BODEN} s={0.5} look="chef" richtung={-1} pose="denken" gefuehl="froh" /> : null}
      </Bild>
      <Rein t={t} a={S9} b={A("Dein", { ab: S9 }) - 0.05} y={250}><Tafel size={150}>Warum?</Tafel></Rein>
    </>
  );
};
// 10 · Neues Kapitel: alte Fehler bleiben auf der alten Seite
const Seiten: React.FC<{ t: number }> = ({ t }) => {
  const aFe = A("Fehler"), aZu = A("zurück"), geh = ease(t, aFe, aZu + 0.2);
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aZu, zoom: 1.06, y: -10 }}>
        <g transform="translate(540 760)"><BuchGross s={1.04} links="KAPITEL|2026" rechts="KAPITEL|2027" /></g>
        {t > A("alten", { ab: S10 }) ? <g opacity={1 - 0.25 * ease(t, aZu, aZu + 0.3)}><Figur t={t} x={300} y={1075} s={0.5} look="altesich" vonPose="stehen" pose="schulter" k={ease(t, aFe, aFe + 0.3)} gefuehl="traurig" /></g> : null}
        {[0, 1, 2].map((i) => <Auf key={i} t={t} a={aFe + i * 0.13} x={[160, 440, 180][i]} y={[790, 880, 1010][i]} s={0.62} rot={[-9, 8, 12][i]}><rect x={-90} y={-70} width={180} height={140} rx={14} fill="#ffd0cb" stroke={C.ink} strokeWidth={8} /><path d="M-42 -36 L 42 36 M 42 -36 L -42 36" stroke={C.red} strokeWidth={24} strokeLinecap="round" /></Auf>)}
        <Du t={t} x={640 + 150 * geh} y={1075} s={0.54} pose={t > aZu ? "jubeln" : "gehen"} gefuehl="lachen" blick={1} />
      </Bild>
      <Rein t={t} a={aZu} y={225}><Tafel size={92} style={{ background: C.yellow }}>Fehler bleiben in 2026</Tafel></Rein>
    </>
  );
};
// 11 · Das verpasste Training? Die Pizza um Mitternacht? Altes Ich!
const Schuld: React.FC<{ t: number; nr: 1 | 2 }> = ({ t, nr }) => {
  const aI = A("Altes", { ab: nr === 1 ? S11 : S12 }), aD = nr === 1 ? A("Training") : A("Mitternacht");
  return (
    <>
      <Bild t={t} kulisse={nr === 1 ? "wohnzimmer" : "kueche"} kamera={{ a: aI, zoom: 1.1, y: -10 }}>
        {nr === 2 ? <rect x={-200} y={-200} width={1480} height={2400} fill="#101a4a" opacity={0.42} /> : null}
        <Auf t={t} a={aD - 0.2} x={540} y={540} rot={-6}>{nr === 1 ? <><Hantel s={1.15} /><path d="M-170 -60 L -60 -200 M-170 -60 L 60 -190 M-170 -60 L 40 -60 M-110 -136 Q -70 -110 -86 -60 M-60 -200 Q 10 -130 -20 -60" stroke="#fff" strokeWidth={7} fill="none" /></> : <Pizza s={1.7} />}</Auf>
        {nr === 2 && t > aD ? <text x={715} y={430} fontSize={88} fontWeight={900} fontFamily={HEAD} fill="#fff" stroke={C.ink} strokeWidth={14} style={dick}>0 Uhr</text> : null}
        <Du t={t} x={260} s={0.85} vonPose="schulter" pose="zeigen" k={ease(t, aI - 0.1, aI + 0.15)} gefuehl={t > aI - 0.1 ? "lachen" : "zweifel"} spricht={t > aI} blick={1} />
        <Auf t={t} a={aI} x={800} y={BODEN}><Figur t={t} x={0} y={0} s={0.85} look="altesich" richtung={-1} vonPose="stehen" pose="schock" k={ease(t, aI + 0.1, aI + 0.3)} gefuehl="schock" haelt={nr === 2 ? <Pizza s={0.7} /> : undefined} /></Auf>
      </Bild>
      {t > aI - 0.05 ? <Stamp t={t} a={aI} text="ALTES ICH!" x={540} y={290} size={130} rot={nr === 1 ? -5 : 4} farbe={C.red} /> : null}
    </>
  );
};
// 12 · Der Haken: der Schwung lässt nach
const Haken: React.FC<{ t: number }> = ({ t }) => {
  const aIm = A("Im", { ab: S13 }), aLi = A("ließ"), aNa = A("nach", { ab: aLi }), leer = ease(t, aIm, aNa + 0.15);
  const tag = ["Mo", "Di", "Mi", "Do", "Fr"][Math.min(4, Math.floor(5 * ease(t, aIm, aNa)))];
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aNa, zoom: 1.08, y: -10 }}>
        <Gym />
        <g transform={`translate(330 ${BODEN})`}><Laufband lauf={900 * ease(t, S13 - 0.3, aNa)} s={1.05} /></g>
        <Du t={t} x={300} y={BODEN - 64} s={0.82} pose={t > aNa ? "schulter" : "gehen"} tempo={2.6 - 1.7 * leer} gefuehl={leer > 0.6 ? "muede" : leer > 0.15 ? "zweifel" : "lachen"} blick={1} />
        <Auf t={t} a={aIm} x={790} y={555} rot={4}><Kalenderblatt kopf="TAG" text={tag} s={0.95} /></Auf>
        <Auf t={t} a={aIm + 0.15} x={800} y={1000}><Batterie voll={1 - 0.86 * leer} s={0.92} /></Auf>
      </Bild>
      <Rein t={t} a={A("Haken")} b={aIm - 0.15} y={225}><Tafel size={130} style={{ color: C.red }}>Der Haken</Tafel></Rein>
      <Rein t={t} a={A("Schwung", 2)} y={225}><Tafel size={82}>Schwung lässt nach</Tafel></Rein>
    </>
  );
};
// 13 · 52 Montage
const Montage: React.FC<{ t: number }> = ({ t }) => {
  const a52 = A("52"), aMo = A("Montage");
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: aMo, zoom: 1.06, y: -10 }}>
        {Array.from({ length: 52 }, (_, i) => { const a = S14 + 0.1 + i * 0.022, p = pop(t, a, 260, 15), an = ease(t, aMo + (i % 13) * 0.02, aMo + 0.12 + (i % 13) * 0.02);
          return t > a ? <g key={i} transform={`translate(${102 + (i % 13) * 73} ${490 + Math.floor(i / 13) * 100}) scale(${p})`}><rect x={-32} y={-42} width={64} height={84} rx={9} fill={an > 0.5 ? C.yellow : "#fff"} stroke={C.ink} strokeWidth={5} /><rect x={-32} y={-42} width={64} height={22} rx={7} fill={C.red} stroke={C.ink} strokeWidth={4} /><text y={28} textAnchor="middle" fontSize={38} fontWeight={900} fontFamily={HEAD} fill={C.ink}>Mo</text></g> : null; })}
        <Du t={t} x={540} s={0.56} vonPose="stehen" pose="jubeln" k={ease(t, a52, a52 + 0.3)} gefuehl={t > a52 ? "lachen" : "froh"} />
      </Bild>
      <Rein t={t} a={a52} y={215}><Tafel size={140} style={{ background: C.yellow }}>{Math.round(countUp(t, a52, a52 + 0.45, 52))} Montage</Tafel></Rein>
    </>
  );
};
// 14 · 1. Januar verpasst → nächster Montag
const Naechster: React.FC<{ t: number }> = ({ t }) => {
  const aSch = A("Scheitert"), aJa = A("Januar"), aNi = A("nimm"), aMo = A("Montag");
  const weg = ease(t, aNi, aNi + 0.35);
  return (
    <>
      <Bild t={t} kulisse="strasse" kamera={{ a: aMo, zoom: 1.09, y: -10 }}>
        <g transform={`translate(${650 - 1000 * weg} ${720 + 200 * weg}) rotate(${-4 - 50 * weg}) scale(${pop(t, S15 - 0.1, 220, 14)})`}><Kalenderblatt kopf="JANUAR" text="1" s={1.5} durch={ease(t, aSch + 0.1, aJa + 0.2)} /></g>
        {t > A("nächsten") - 0.15 ? <g transform={`translate(${650 + 700 * (1 - pop(t, A("nächsten") - 0.15, 170, 15))} 720) rotate(4)`}><Kalenderblatt kopf="MONTAG" text="4" s={1.5} /></g> : null}
        <Du t={t} x={220} s={0.9} vonPose={t > aMo ? "zeigen" : "stehen"} pose={t > aMo ? "jubeln" : t > aNi ? "zeigen" : "schock"} k={ease(t, t > aMo ? aMo : t > aNi ? aNi : aSch, (t > aMo ? aMo : t > aNi ? aNi : aSch) + 0.25)} gefuehl={t > aNi ? "lachen" : t > aSch ? "schock" : "froh"} blick={1} />
      </Bild>
      <Rein t={t} a={aMo} y={225}><Tafel size={120} style={{ background: C.green, color: "#fff" }}>Neue Chance!</Tafel></Rein>
    </>
  );
};
// 15 · Geburtstag
const Geburtstag: React.FC<{ t: number }> = ({ t }) => {
  const aG = A("Geburtstag");
  return (
    <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aG, zoom: 1.08, y: -10 }}>
      <Wimpel y={260} />
      <Figur t={t} x={200} y={BODEN} s={0.78} look="oma" pose="winken" gefuehl="froh" /><Figur t={t} x={880} y={BODEN} s={0.8} look="kumpel" richtung={-1} pose="jubeln" gefuehl="lachen" />
      <Du t={t} x={540} y={BODEN - 30} s={0.9} vonPose="stehen" pose="jubeln" k={ease(t, aG, aG + 0.25)} gefuehl={t > aG ? "lachen" : "froh"} />
      <Esstisch y={1060} />
      <Auf t={t} a={aG} x={540} y={1070} s={1.5}><Essen art="torte" t={t} /></Auf>
    </Bild>
  );
};
// 16 · Pointe: kein neues Jahr, nur ein neues Kapitel
const Pointe: React.FC<{ t: number }> = ({ t }) => {
  const aJ = A("Jahr", { ab: S17 }), aNur = A("Nur", { ab: S17 }), aK = A("Kapitel", { ab: aNur }), auf = ease(t, aNur, aK + 0.1);
  return (
    <>
      <Bild t={t} kulisse="polarnacht" kamera={{ a: aK, zoom: 1.09, y: -10 }}>
        {t < aNur + 0.3 ? <g transform={`translate(540 ${560 - 700 * ease(t, aNur - 0.05, aNur + 0.25)}) rotate(-4) scale(${pop(t, S17 - 0.1, 220, 14)})`}><rect x={-330} y={-150} width={660} height={300} rx={34} fill="#fff" stroke={C.ink} strokeWidth={12} /><text y={80} textAnchor="middle" fontSize={230} fontWeight={900} fontFamily={HEAD} fill={C.ink}>2027</text>
          <path d="M-350 130 L 350 -130" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(t, aJ - 0.2, aJ + 0.15)} stroke={C.red} strokeWidth={34} strokeLinecap="round" opacity={t > aJ - 0.2 ? 1 : 0} /></g> : null}
        <Auf t={t} a={aNur} x={540} y={640}><BuchGross s={0.96} rechts={t > aK - 0.1 ? "KAPITEL|NEU" : ""} blatt={auf} /></Auf>
        <Du t={t} x={540} s={0.5} vonPose="schulter" pose={t > aK ? "jubeln" : "schulter"} k={t > aK ? ease(t, aK, aK + 0.25) : 1} gefuehl={t > aNur ? "lachen" : "neutral"} />
      </Bild>
    </>
  );
};
// 17 · Kommentarfrage
const Frage: React.FC<{ t: number }> = ({ t }) => {
  const aZ = A("zurück", 2), aSch = A("Schreib");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aSch, zoom: 1.06, y: -10 }}>
        <Du t={t} x={230} s={0.86} vonPose="stehen" pose="zeigen" k={ease(t, S18, S18 + 0.3)} gefuehl="lachen" spricht={t < aSch} blick={1} />
        <g transform={`translate(560 ${BODEN})`}><Karton s={1.25} text="2026" /></g>
        {t > A("lässt") ? <g transform={`translate(560 ${640 + 400 * ease(t, A("lässt"), aZ + 0.1)}) rotate(${40 * ease(t, A("lässt"), aZ)})`} opacity={1 - ease(t, aZ, aZ + 0.15)}><text textAnchor="middle" fontSize={260} fontWeight={900} fontFamily={HEAD} fill={C.red} stroke={C.ink} strokeWidth={16} style={dick}>?</text></g> : null}
        <Figur t={t} x={870} y={BODEN} s={0.86} look="kumpel" richtung={-1} vonPose="denken" pose="handy" k={ease(t, aSch, aSch + 0.3)} haelt={t > aSch ? <Handy /> : undefined} gefuehl={t > aSch ? "lachen" : "zweifel"} />
      </Bild>
      <Rein t={t} a={A("alten", { ab: S18 })} y={225}><Tafel size={92} style={{ background: C.yellow }}>2026 bleibt: ______</Tafel></Rein>
      <Rein t={t} a={A("Kommentare")} y={385}><Tafel size={76} style={{ background: C.accent, color: "#fff" }}>Ab in die Kommentare</Tafel></Rein>
    </>
  );
};
// 18 · Schlussbild = Hook-Bild: das alte Ich winkt, du winkst zurück
const Schluss: React.FC<{ t: number }> = ({ t }) => (
  <Bild t={t} kulisse="leer">
    <WohnungsTuer offen={ease(t, FOLG - 0.15, FOLG + 0.25)}>
      <Figur t={t} x={670} y={1240} s={0.88} look="altesich" pose="winken" gefuehl="froh" blick={-1} /><g transform="translate(520 1244)"><Koffer s={0.95} farbe="#8a8fa0" /></g>
    </WohnungsTuer>
    <Du t={t} x={205} s={0.92} pose="winken" gefuehl="lachen" blick={0.9} />
  </Bild>
);

const STOSS = [A("Ich"), A("Tür") + 0.25, A("weg"), A("Kopf"), A("Schwung"), A("genauer"), A("Diät"), A("82") + 0.5, A("Von"), A("Fitnessstudio"), A("Drittel") + 0.15, A("Kapitel"), A("zurück"), A("Altes", 2), A("Altes", 3), A("Haken"), A("nach", { ab: A("ließ") }), A("Montage"), A("Scheitert"), A("Montag"), A("Geburtstag"), A("Jahr", { ab: S17 }), A("Kapitel", { ab: S17 }), A("zurück", 2), FOLG];
const stoss = (t: number) => STOSS.reduce((m, a) => Math.max(m, t < a ? 0 : t < a + 0.12 ? (t - a) / 0.12 : Math.max(0, 1 - (t - a - 0.12) / 0.5)), 0);

const Schuld1: React.FC<{ t: number }> = ({ t }) => <Schuld t={t} nr={1} />;
const Schuld2: React.FC<{ t: number }> = ({ t }) => <Schuld t={t} nr={2} />;
const TEILE: [number, React.FC<{ t: number }>][] = [
  [0, Hook], [S2B, Glaube], [S3, Schwung], [S3B, Lupe], [S4, Suche], [S5, Plus82], [S6, Silv], [S7, Uni], [S8, Woche], [S9, Kapitel], [S10, Seiten],
  [S11, Schuld1], [S12, Schuld2], [S13, Haken], [S14, Montage], [S15, Naechster], [S16, Geburtstag], [S17, Pointe], [S18, Frage], [FOLG, Schluss], [9999, () => null],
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
