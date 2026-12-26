// Dilemma „Die Tasche im Taxi“ (Format dilemma, fiktiv): 50.000 € gefunden – Weg A behalten, Weg B abgeben, dann der Haken.
// Zeiten nur über Wortanker.
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { C, Captions, Chip, EndCard, FPS, HEAD, Stage, at, countUp, de, ease, lin, makeChunks, pop, type Voice } from "../../basis/lib";
import { Figur, Sprechblase, herz } from "../../basis/figuren";
import type { Look } from "../../basis/figuren";
import { Aushang, Auto, BODEN, Buendel, Dunkel, Flugzeug, Geldschein, Geldtasche, Laterne, Mahnung, Strand, Szene as Bild, Taxi, TaxiInnen, TaxiVorn } from "../../basis/kulissen";
import { Laut, wackeln } from "../../basis/geschichte";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 0.8) * FPS);

const FAHRER: Look = { haut: "#d7a17c", haare: "#4a3a30", frisur: "kurz", oberteil: "#2f6f8f", hose: "#22283a", schuhe: "#1b1b1b", bart: true };
const ALTER: Look = { haut: "#f0c7a6", haare: "#d9d6d0", frisur: "glatze", oberteil: "#a9743f", hose: "#5b5348", schuhe: "#3a2a20", brille: true };
const REICH: Look = { haut: "#e8b896", haare: "#8a8580", frisur: "seite", oberteil: "#1b1b28", hose: "#1b1b28", schuhe: "#ffffff" };

// Szenengrenzen
const S3 = A("schwarze") - 0.3;                 // Tasche nah
const S4 = A("Hause") - 0.35;                   // Mahnung in der Küche
const S5 = A("hält") - 0.72;                    // Taxi hält (außen)
const S5b = A("Fahrer") - 0.2;                  // innen, Fahrer dreht sich um
const S6 = A("A!") - 0.45;                      // Weg A
const S6b = A("fliegst") - 0.4;                 // Meer
const S7 = A("Klingeln") - 0.75;                // Klingeln
const S8 = A("hängt") - 0.55;                   // Laterne
const S9 = A("verloren") - 0.45;                // Aushang nah
const S10 = A("B!") - 0.3;                      // Weg B
const S11 = A("alter") - 0.35;                  // alter Mann
const S12 = A("Hause", 2) - 0.45;               // wieder die Mahnung
const S13 = A("Haken") - 1.05;                  // der Haken
const S14 = A("wenn") - 0.35;                   // Millionär
const S15 = A("Änderst") - 0.12;                // A | B
const S16 = A("Fahrer", 2) - 0.25;              // Schluss im Taxi
const SCHREIB = A("Schreib");
const FOLG = A("mir") - 0.4;

const Teil: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) =>
  t < a - 0.1 || t > b + 0.1 ? null : <div style={{ position: "absolute", inset: 0, opacity: ease(t, a - 0.1, a + 0.06) }}>{children}</div>;

const Mitte: React.FC<{ t: number; a: number; b?: number; y: number; children: React.ReactNode }> = ({ t, a, b = 999, y, children }) =>
  t < a || t > b + 0.2 ? null : <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: t > b ? 1 - (t - b) / 0.2 : 1, transform: `scale(${pop(t, a, 210, 12)})` }}>{children}</div>;

const Gross: React.FC<{ text: string; size?: number; farbe?: string }> = ({ text, size = 130, farbe = C.yellow }) => (
  <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: size, color: farbe, WebkitTextStroke: `10px ${C.ink}`, paintOrder: "stroke", letterSpacing: 1, lineHeight: 1 }}>{text}</div>
);

/** Buchstaben-Schild A (pink) oder B (blau); beide gleich groß. */
const Schild: React.FC<{ b: "A" | "B"; s?: number }> = ({ b, s = 1 }) => (
  <div style={{ width: 250 * s, height: 250 * s, borderRadius: 60 * s, background: b === "A" ? C.accent : "#00a6d6", border: `${10 * s}px solid ${C.ink}`, boxShadow: `${12 * s}px ${12 * s}px 0 ${C.ink}`,
    display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 190 * s, color: "#fff", lineHeight: 1 }}>{b}</div>
);

const aHaelt = A("hält");
/** Gefahrene Strecke: fährt bis kurz vor „hält“, danach steht das Taxi. */
const weg = (t: number) => 420 * Math.min(t, aHaelt);

/** Der Fahrer: von hinten (Kopfstütze) oder umgedreht. */
const FahrerHinten: React.FC<{ um: number; t: number; gefuehl?: "zweifel" | "neutral" | "froh"; spricht?: boolean }> = ({ um, t, gefuehl = "zweifel", spricht }) => um > 0.5
  ? <Figur t={t} x={860} y={1775} s={1.15} look={FAHRER} pose="stehen" gefuehl={gefuehl} spricht={spricht} richtung={-1} blick={1} />
  : <g transform="translate(860 1180)"><circle r={128} fill="#4a3a30" stroke={C.ink} strokeWidth={8} /><ellipse cx={-126} cy={14} rx={18} ry={28} fill="#d7a17c" stroke={C.ink} strokeWidth={7} /><ellipse cx={126} cy={14} rx={18} ry={28} fill="#d7a17c" stroke={C.ink} strokeWidth={7} /></g>;

// 1+2) Hook: Rückbank bei Nacht, daneben die Tasche
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const aGeld = A("50.000"), aN = A("niemand");
  const auf = ease(t, aGeld - 0.1, aGeld + 0.35);
  const kam = t > aN - 0.1 ? { a: aN - 0.1, dauer: 0.4, zoom: 1.0, x: 0, y: 0 } : { a: 0.2, dauer: 0.7, zoom: 1.2, x: -70, y: -110 };
  const z = t > aN - 0.1 ? 1.2 - 0.2 * ease(t, aN - 0.1, aN + 0.3) : 1;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${z}) translateY(${t > aN - 0.1 ? -110 * (1 - ease(t, aN - 0.1, aN + 0.3)) : 0}px)`, transformOrigin: "540px 900px" }}>
        <Bild t={t} kulisse="leer" kamera={kam}>
          <TaxiInnen weg={weg(t)} />
          <Figur t={t + 0.2} x={330} y={1470} s={1.25} look="du" vonPose="stehen" pose={t > aN - 0.1 ? "denken" : "schock"} k={t > aN - 0.1 ? ease(t, aN, aN + 0.3) : auf} gefuehl={t > aN ? "zweifel" : "schock"} blick={t > aN ? Math.sin((t - aN) * 7) : 1} />
          <g transform={`translate(745 ${1190 - 26 * Math.sin(Math.PI * auf)})`}><Geldtasche s={1.12} offen={auf} /></g>
          {t > aN - 0.1 && <FahrerHinten um={0} t={t} />}
          <TaxiVorn />
        </Bild>
      </div>
      <Mitte t={t} a={aGeld} b={aN - 0.15} y={250}><Gross text={`${de(Math.round(countUp(t, aGeld, aGeld + 0.6, 50000)))} €`} size={190} /></Mitte>
      <Mitte t={t} a={aN + 0.15} b={S3} y={260}><Chip text="Niemand schaut" bg={C.ink} size={62} /></Mitte>
    </>
  );
};

// 3) Tasche ganz nah
const TascheNah: React.FC<{ t: number }> = ({ t }) => {
  const b1 = A("Bündel"), b2 = A("Bündel", 2), aK = A("Kein");
  const raus = (i: number) => pop(t, (i < 3 ? b1 : b2) + (i % 3) * 0.09, 210, 13);
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aK, dauer: 0.35, zoom: 1.12, x: 0, y: -30 }}>
        <rect x={-200} y={-200} width={1480} height={2320} fill="#4a2f38" />
        <path d="M-200 1120 L 1280 1120 L 1280 2120 L -200 2120 Z" fill="#94604c" stroke={C.ink} strokeWidth={9} />
        <circle cx={540} cy={800} r={470} fill="#ffd23f" opacity={0.16 + 0.12 * ease(t, b1, b1 + 0.4)} />
        {Array.from({ length: 6 }, (_, i) => {
          const p = raus(i), x = [-300, 0, 300, -300, 0, 300][i], y = i < 3 ? 520 : 370;
          return t < (i < 3 ? b1 : b2) + (i % 3) * 0.09 ? null : <g key={i} transform={`translate(${540 + x * p} ${980 + (y - 980) * p}) rotate(${(i % 3 - 1) * 9 * p})`}><Buendel s={1.45} /></g>;
        })}
        <g transform={`translate(540 ${1170 + 200 * (1 - pop(t, S3, 190, 14))})`}><Geldtasche s={2.0} offen={ease(t, S3 + 0.2, b1)} /></g>
        {t > aK - 0.05 && <g transform={`translate(540 985) rotate(-4) scale(${pop(t, aK, 220, 11)})`}><rect x={-230} y={-80} width={460} height={160} rx={18} fill="#fffdf3" stroke={C.ink} strokeWidth={9} />
          <text x={0} y={-22} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted} fontFamily={HEAD}>NAME:</text><text x={0} y={52} textAnchor="middle" fontSize={76} fontWeight={900} fill={C.red} fontFamily={HEAD}>???</text></g>}
      </Bild>
    </>
  );
};

// 4 / 12) Küche mit der Mahnung (zweimal, gleiche Stelle)
const Kueche: React.FC<{ t: number; zweites?: boolean }> = ({ t, zweites }) => {
  const a = zweites ? A("Hause", 2) : A("Mahnung"), a2 = zweites ? A("keinen") : A("morgen");
  const p = pop(t, a, 190, 12) * (zweites ? 0.6 + 0.4 * pop(t, A("Mahnung", 2), 190, 12) : 1);
  const w = wackeln(t, a2, 9, 0.35);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x}px, ${w.y}px)` }}>
      <Bild t={t} kulisse="kueche" kamera={{ a: a2, dauer: 0.35, zoom: 1.12, x: 20, y: -40 }}>
        <Figur t={t} x={270} y={BODEN} s={1.15} look="du" vonPose={zweites ? "gehen" : "stehen"} pose={t > a2 ? (zweites ? "schulter" : "schock") : "denken"} k={t > a2 ? ease(t, a2, a2 + 0.25) : 1} gefuehl={t > a2 ? (zweites ? "traurig" : "schock") : "traurig"} blick={1} />
        {t > a - 0.05 && <g transform={`translate(720 ${zweites ? 680 : 720}) scale(${p})`}><Mahnung s={1.35} frist={zweites ? 1 : t > A("Letzte") ? pop(t, A("Letzte"), 220, 11) : 0} /></g>}
        {zweites && t > a2 - 0.05 && <g transform={`translate(720 1130) scale(${1.25 * pop(t, a2, 200, 11)})`}>
          <path d="M-150 -70 L 150 -70 L 150 70 L -150 70 Z" fill="#8a5a34" stroke={C.ink} strokeWidth={8} /><path d="M-150 -40 L 150 -40" stroke={C.ink} strokeWidth={6} strokeDasharray="14 10" /><text y={42} textAnchor="middle" fontSize={76} fontWeight={900} fill="#fff" fontFamily={HEAD}>0 €</text></g>}
      </Bild>
      {!zweites && <Mitte t={t} a={S4 + 0.1} b={a - 0.1} y={300}><Chip text="Zu Hause" bg={C.ink} size={58} /></Mitte>}
      {zweites && <Mitte t={t} a={A("mehr") - 0.1} y={150}><Chip text="Kein Cent mehr" bg={C.red} size={60} /></Mitte>}
    </div>
  );
};

// 5) Taxi hält, Fahrer dreht sich um, zwei Wege
const Haelt: React.FC<{ t: number }> = ({ t }) => {
  const k = ease(t, S5 - 0.1, aHaelt + 0.1);
  return (
    <Bild t={t} kulisse="strasse" kamera={{ a: S5, dauer: 0.6, zoom: 1.08, x: 0, y: -40 }}>
      <Dunkel staerke={0.5} licht={[{ x: 540, y: 1300, r: 620 }]} id="strasse-nacht" />
      <g transform="translate(900 1290)"><Laterne /></g>
      <g transform={`translate(${-300 + 800 * k} 1590) rotate(${t > aHaelt - 0.1 && t < aHaelt + 0.25 ? 2 : 0})`}><Taxi s={3.1} /></g>
    </Bild>
  );
};
const Wege: React.FC<{ t: number }> = ({ t }) => {
  const aU = A("dreht"), aZ = A("zwei");
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={t > aZ - 0.1 ? { a: aZ - 0.1, dauer: 0.35, zoom: 1.08, x: 0, y: 60 } : { a: aU, dauer: 0.35, zoom: 1.02, x: 0, y: 0 }}>
        <TaxiInnen weg={weg(aHaelt)} />
        <g transform="translate(600 1190)"><Geldtasche s={0.95} offen={0} /></g>
        <Figur t={t} x={300} y={1470} s={1.25} look="du" vonPose="stehen" pose={t > aZ ? "schulter" : "halten"} k={ease(t, aZ, aZ + 0.3)} gefuehl={t > aU ? "schock" : "zweifel"} blick={1} />
        <FahrerHinten um={ease(t, aU, aU + 0.2)} t={t} />
        <TaxiVorn />
      </Bild>
      <div style={{ position: "absolute", left: 165, top: 300, transform: `scale(${pop(t, aZ, 210, 11)}) rotate(-6deg)`, opacity: t < aZ ? 0 : 1 }}><Schild b="A" /></div>
      <div style={{ position: "absolute", left: 640, top: 300, transform: `scale(${pop(t, aZ + 0.22, 210, 11)}) rotate(6deg)`, opacity: t < aZ + 0.22 ? 0 : 1 }}><Schild b="B" /></div>
    </>
  );
};

/** Weg-Schild oben links, solange ein Weg gespielt wird. */
const WegSchild: React.FC<{ t: number; a: number; b: "A" | "B" }> = ({ t, a, b }) => {
  const k = ease(t, a + 0.7, a + 1.0);
  return t < a ? null : <div style={{ position: "absolute", left: 415 - 355 * k, top: 420 - 230 * k, transform: `scale(${pop(t, a, 200, 11) * (1.5 - 0.85 * k)})` }}><Schild b={b} /></div>;
};

// 6) Weg A: Geldregen im Wohnzimmer, Mahnung durchgestrichen
const WegA: React.FC<{ t: number }> = ({ t }) => {
  const aB = A("behältst"), aW = A("weg.");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: A("Deine", { ab: aB }), dauer: 0.35, zoom: 1.08, x: 20, y: -30 }}>
        <Figur t={t} x={350} y={BODEN} s={1.2} look="du" pose={t > aB ? "jubeln" : "stehen"} gefuehl="lachen" />
        <g transform={`translate(${t > A("Schulden") - 0.2 ? 620 : 700} ${BODEN}) scale(${0.9 + 0.1 * pop(t, aB)})`}><Geldtasche s={1.15} offen={ease(t, aB, aB + 0.3)} /></g>
        {t > A("Schulden") - 0.2 && <g transform={`translate(765 640) scale(${0.9 * pop(t, A("Schulden") - 0.2, 200, 12)})`}><Mahnung s={1.15} erledigt={ease(t, aW - 0.12, aW + 0.18)} /></g>}
        {t > aB && Array.from({ length: 14 }, (_, i) => <g key={i} transform={`translate(${70 + ((i * 211) % 960)} ${-120 + (((t - aB) * (420 + (i % 4) * 90) + i * 137) % 1500) - (t - aB < 1 ? 700 * (1 - (t - aB)) : 0)}) rotate(${Math.sin(t * 3 + i) * 30}) scale(0.8)`}><Geldschein /></g>)}
      </Bild>
      <WegSchild t={t} a={S6 + 0.1} b="A" />
    </>
  );
};
const Meer: React.FC<{ t: number }> = ({ t }) => {
  const aM = A("Meer"), f = lin(t, S6b, aM + 0.8);
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aM - 0.1, dauer: 0.35, zoom: 1.12, x: 30, y: -80 }}>
        <Strand t={t} />
        <g transform={`translate(${-250 + 1500 * f} ${620 - 330 * f}) rotate(-10) scale(1.5)`}><Flugzeug /></g>
        <Figur t={t} x={430} y={1340} s={1.2} look="du" pose="jubeln" gefuehl="lachen" />
        <g transform="translate(700 1350)"><Geldtasche s={0.8} offen={1} /></g>
      </Bild>
      <WegSchild t={t} a={S6b - 2} b="A" />
    </>
  );
};

// 7) Jedes Klingeln
const Klingeln: React.FC<{ t: number }> = ({ t }) => {
  const aK = A("Klingeln"), aZ = A("zuckst"), w = wackeln(t, aZ, 16, 0.45);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x}px, ${w.y}px)` }}>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aZ, dauer: 0.22, zoom: 1.42, x: 60, y: -130 }}>
        <Dunkel staerke={0.45 * ease(t, S7, aZ)} licht={[{ x: 500, y: 850, r: 460 }]} id="klingel" />
        <Figur t={t} x={480} y={BODEN - (t > aZ && t < aZ + 0.3 ? 60 * Math.sin(((t - aZ) / 0.3) * Math.PI) : 0)} s={1.2} look="du" vonPose="stehen" pose="schock" k={ease(t, aZ - 0.05, aZ + 0.12)} gefuehl={t > aK + 0.1 ? "schock" : "froh"} blick={1} />
        <g transform={`translate(${780} ${BODEN})`}><Geldtasche s={0.9} offen={0} /></g>
      </Bild>
      <Laut t={t} a={aK} b={aZ + 0.1} text="DING" x={450} y={240} size={165} />
      <Laut t={t} a={aK + 0.28} b={aZ + 0.1} text="DONG" x={750} y={400} size={165} rot={8} />
      <WegSchild t={t} a={S7 - 2} b="A" />
    </div>
  );
};

// 8+9) Laterne mit Aushang, dann nah
const Zettel: React.FC<{ t: number }> = ({ t }) => {
  const aZ = A("Zettel"), g = ease(t, S8, aZ);
  return (
    <>
      <Bild t={t} kulisse="strasse" kamera={{ a: aZ - 0.1, dauer: 0.4, zoom: 1.2, x: -40, y: 10 }}>
        <Dunkel staerke={0.4} licht={[{ x: 760, y: 700, r: 520 }]} id="laterne-nacht" />
        <g transform={`translate(760 ${BODEN + 10}) scale(1.12)`}><Laterne><g transform="translate(0 -480)"><Aushang s={0.95} /></g></Laterne></g>
        <Figur t={t} x={60 + 260 * g} y={BODEN + 20} s={1.15} look="du" pose={g < 1 ? "gehen" : t > A("Laterne") ? "schock" : "stehen"} gefuehl={t > A("Laterne") ? "schock" : "zweifel"} blick={1} />
      </Bild>
      <WegSchild t={t} a={S8 - 2} b="A" />
    </>
  );
};
const Verloren: React.FC<{ t: number }> = ({ t }) => {
  const aE = A("Es"), aAlles = A("alles"), aH = A("hatten");
  return (
    <Bild t={t} kulisse="strasse" kamera={{ a: aAlles, dauer: 0.4, zoom: 1.1, x: 0, y: -50 }}
      drueber={<Sprechblase t={t} a={aE} b={S10} x={840} y={560} text="Es war alles, was wir hatten." breite={640} links art="fluestern" />}>
      <Dunkel staerke={0.62} licht={[{ x: 540, y: 900, r: 640 }]} id="verloren" />
      {t < aE && <g transform={`translate(540 760) scale(${2.2 * pop(t, S9 - 0.2, 190, 14)})`}><Aushang /></g>}
      {t >= aE && <g transform={`translate(290 700) scale(${1.05 + 0.5 * (1 - ease(t, aE, aE + 0.3))})`}><Aushang /></g>}
      {t >= aE - 0.05 && <g transform={`translate(${300 * (1 - ease(t, aE, aE + 0.35))} 0)`}>
        <Figur t={t} x={600} y={BODEN} s={1.08} look={ALTER} pose={t > aH ? "schulter" : "halten"} gefuehl="traurig" spricht={t > aE && t < aH + 0.2} richtung={-1} />
        <Figur t={t} x={890} y={BODEN} s={1.0} look="oma" pose="halten" gefuehl="traurig" richtung={-1} /></g>}
    </Bild>
  );
};

// 10) Weg B: abgeben im Fundbüro
const Abgeben: React.FC<{ t: number }> = ({ t }) => {
  const aG = A("gibst"), k = ease(t, aG, A("ab.") + 0.05);
  return (
    <>
      <Bild t={t} kulisse="laden" kamera={{ a: aG, dauer: 0.4, zoom: 1.1, x: 0, y: -40 }}>
        <Figur t={t} x={850} y={BODEN} s={1.12} look="verkaeuferin" pose={k > 0.9 ? "jubeln" : "stehen"} gefuehl={k > 0.5 ? "lachen" : "neutral"} richtung={-1} />
        <rect x={470} y={990} width={660} height={300} fill="#b48a5a" stroke={C.ink} strokeWidth={8} /><rect x={440} y={960} width={700} height={44} rx={10} fill="#8c5b36" stroke={C.ink} strokeWidth={8} />
        <text x={760} y={1160} textAnchor="middle" fontSize={92} fontWeight={900} fill="#fff" stroke={C.ink} strokeWidth={10} paintOrder="stroke" fontFamily={HEAD}>FUNDBÜRO</text>
        <Figur t={t} x={250} y={BODEN} s={1.18} look="du" vonPose="halten" pose="zeigen" k={k} gefuehl={k > 0.8 ? "stolz" : "zweifel"} blick={1} />
        <g transform={`translate(${390 + 230 * k} ${1090 - 130 * k - 70 * Math.sin(Math.PI * k)})`}><Geldtasche s={0.85} offen={0} /></g>
      </Bild>
      <WegSchild t={t} a={S10 + 0.05} b="B" />
    </>
  );
};
const Freude: React.FC<{ t: number }> = ({ t }) => {
  const aN = A("nimmt"), aW = A("weint"), aF = A("fest");
  const zu = ease(t, aN, aN + 0.45);
  return (
    <>
      <Bild t={t} kulisse="strasse" kamera={t > aF - 0.1 ? { a: aF - 0.1, dauer: 0.3, zoom: 1.3, x: 40, y: -60 } : { a: S11, dauer: 0.4, zoom: 1.05, x: 0, y: -20 }}>
        <g transform={`translate(150 ${BODEN})`}><Geldtasche s={0.8} offen={0} /></g>
        <Figur t={t} x={400} y={BODEN} s={1.18} look="du" pose={zu > 0.7 ? "halten" : "stehen"} gefuehl={zu > 0.4 ? "lachen" : "froh"} blick={1} />
        <Figur t={t} x={860 - 260 * zu} y={BODEN} s={1.12} look={ALTER} pose={zu > 0.05 && zu < 0.95 ? "gehen" : zu >= 0.95 ? "halten" : t > aW ? "jubeln" : "stehen"} gefuehl={t > aW ? "lachen" : "schock"} richtung={-1} />
        {t > aW && t < aN + 0.4 && [0, 1, 2, 3].map((i) => { const q = ((t - aW) * 1.5 + i * 0.25) % 1; return <path key={i} transform={`translate(${(i % 2 ? 908 : 812) - 260 * zu} ${670 + 170 * q}) scale(${1.3 - q * 0.4})`} d="M0 -22 Q 18 6 0 14 Q -18 6 0 -22 Z" fill="#7fd3ff" stroke={C.ink} strokeWidth={4} />; })}
        {t > aF - 0.05 && [0, 1, 2, 3, 4].map((i) => { const q = pop(t, aF + i * 0.08, 200, 11); return t < aF + i * 0.08 ? null : <path key={i} d={herz(200 + i * 165, 560 - (i % 2) * 110 - 30 * (t - aF), 44 * q)} fill={C.accent} stroke={C.ink} strokeWidth={6} />; })}
      </Bild>
      <WegSchild t={t} a={S11 - 2} b="B" />
    </>
  );
};

// 13) Der Haken
const Haken: React.FC<{ t: number }> = ({ t }) => {
  const aH = A("Haken"), k = ease(t, aH - 0.35, aH + 0.05);
  const dreh = Math.sin((t - aH) * 9) * 10 * Math.exp(-Math.max(0, t - aH) * 3);
  return (
    <Bild t={t} kulisse="leer" kamera={{ a: aH, dauer: 0.3, zoom: 1.1, x: 0, y: -20 }}>
      <rect x={-200} y={-200} width={1480} height={2320} fill="#2a1f3d" /><circle cx={560} cy={760} r={520} fill="#3d2c5c" />
      <Figur t={t} x={260} y={BODEN + 40} s={1.15} look="du" pose={t > aH ? "schock" : "denken"} gefuehl={t > aH ? "schock" : "zweifel"} blick={1} />
      <g transform={`translate(640 ${-900 + 900 * k}) rotate(${t > aH ? dreh : 0} 0 -300)`}>
        <path d="M0 -400 L 0 560" stroke={C.ink} strokeWidth={34} /><path d="M0 -400 L 0 560" stroke="#c9d3dc" strokeWidth={18} />
        {(["M0 560 L 0 700 Q 0 850 130 850 Q 270 850 270 700"] as const).map((d) => <g key={d} fill="none" strokeLinecap="round"><path d={d} stroke={C.ink} strokeWidth={76} /><path d={d} stroke="#ffd23f" strokeWidth={54} /></g>)}
        <path d="M236 720 L 270 600 L 306 720 Z" fill="#ffd23f" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
        <circle cy={560} r={44} fill="#ffd23f" stroke={C.ink} strokeWidth={10} />
      </g>
    </Bild>
  );
};

// 14) Die Tasche gehört einem Millionär
const Reich: React.FC<{ t: number }> = ({ t }) => {
  const aM = A("Millionär"), p = pop(t, aM - 0.05, 190, 12);
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aM, dauer: 0.35, zoom: 1.12, x: 0, y: -50 }}>
        <rect x={-200} y={-200} width={1480} height={1480} fill="#ffcf8a" /><circle cx={820} cy={420} r={130} fill="#ffef9e" />
        <path d="M60 1270 L 60 640 L 640 640 L 640 1270 Z" fill="#fff" stroke={C.ink} strokeWidth={8} /><path d="M10 650 L 350 420 L 690 650 Z" fill="#e0794a" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        {[130, 280, 430, 560].map((x) => <rect key={x} x={x - 18} y={660} width={36} height={600} fill="#f3e8c8" stroke={C.ink} strokeWidth={6} />)}
        <rect x={-200} y={BODEN - 20} width={1480} height={900} fill="#7cc77a" stroke={C.ink} strokeWidth={8} />
        <g transform={`translate(${1300 - 510 * ease(t, S14, S14 + 0.5)} ${BODEN + 20})`}><Auto s={1.9} farbe="#c22f3f" glanz={p} /></g>
        <g transform={`translate(300 ${BODEN + 60})`}><Geldtasche s={1.0} offen={1} /></g>
        {t > aM - 0.08 && <g transform={`translate(560 ${BODEN + 50}) scale(${p})`}><Figur t={t} x={0} y={0} s={1.05} look={REICH} pose="huefte" gefuehl="stolz" />
          <g transform="translate(4 -690)"><rect x={-112} y={-24} width={224} height={26} rx={10} fill="#14141d" stroke={C.ink} strokeWidth={6} /><rect x={-74} y={-150} width={148} height={130} fill="#14141d" stroke="#fff" strokeWidth={4} /><rect x={-74} y={-58} width={148} height={26} fill={C.accent} /></g></g>}
      </Bild>
      <Mitte t={t} a={aM + 0.25} y={215}><Gross text="MILLIONÄR?" size={150} /></Mitte>
    </>
  );
};

// 15) Änderst du jetzt deine Antwort? A gegen B
const Wahl: React.FC<{ t: number }> = ({ t }) => {
  const aB = A("deine", { ab: S15 });
  const seite = (b: "A" | "B") => {
    const p = b === "A" ? ease(t, S15 - 0.05, S15 + 0.25) : ease(t, S15 + 0.04, S15 + 0.34), dir = b === "A" ? -1 : 1;
    return (
      <div style={{ position: "absolute", left: b === "A" ? 0 : 540, width: 540, top: 0, bottom: 0, overflow: "hidden", background: b === "A" ? "#ffd3e2" : "#c8efff", transform: `translateX(${dir * 560 * (1 - p)}px)`, borderLeft: b === "B" ? `10px solid ${C.ink}` : undefined }}>
        <svg width={540} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <rect x={0} y={1260} width={540} height={660} fill={b === "A" ? "#ff9dbd" : "#86d5f2"} />
          <Figur t={t} x={b === "A" ? 235 : 250} y={1290} s={1.0} look="du" pose={b === "A" ? "halten" : "huefte"} gefuehl={t > aB ? "zweifel" : b === "A" ? "froh" : "stolz"} blick={Math.sin(t * 5)} />
          <g transform={b === "A" ? "translate(365 1310)" : "translate(410 1310)"}><Geldtasche s={0.62} offen={b === "A" ? 1 : 0} /></g>
        </svg>
        <div style={{ position: "absolute", left: 160, top: 235 }}><Schild b={b} s={0.9} /></div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 482, textAlign: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 70, color: C.ink }}>{b === "A" ? "BEHALTEN" : "ABGEBEN"}</div>
      </div>
    );
  };
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: C.yellow }} />
      {seite("A")}{seite("B")}
      <Mitte t={t} a={A("Antwort") - 0.05} y={760}><div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 260, lineHeight: 1, color: C.yellow, WebkitTextStroke: `16px ${C.ink}`, paintOrder: "stroke" }}>?</div></Mitte>
    </>
  );
};

// 16) Schlussbild = Hook-Bild, der Fahrer wartet
const Schluss: React.FC<{ t: number }> = ({ t }) => {
  const aA = A("A", { ab: S16 + 0.9 }), aO = A("B?", { ab: S16 }), aE = A("ehrlich");
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={t > aE - 0.1 ? { a: aE - 0.1, dauer: 0.35, zoom: 1.12, x: 0, y: 30 } : { a: SCHREIB, dauer: 0.4, zoom: 1.05, x: 0, y: -20 }}>
        <TaxiInnen weg={weg(aHaelt)} />
        <Figur t={t} x={300} y={1470} s={1.25} look="du" vonPose="denken" pose={t > aE ? "schulter" : "zeigen"} k={ease(t, t > aE ? aE : SCHREIB, (t > aE ? aE : SCHREIB) + 0.3)} gefuehl={t > FOLG ? "lachen" : t > SCHREIB ? "froh" : "zweifel"} blick={t > SCHREIB ? 0 : 1} spricht={t > SCHREIB && t < FOLG - 0.2} />
        <g transform="translate(610 1190)"><Geldtasche s={1.0} offen={ease(t, S16, S16 + 0.4)} /></g>
        <FahrerHinten um={1} t={t} gefuehl={t > FOLG ? "froh" : "zweifel"} />
        <TaxiVorn betrag={t > A("wartet") ? "24,10" : "23,40"} />
      </Bild>
      <div style={{ position: "absolute", left: 165, top: 215, transform: `scale(${pop(t, aA, 210, 11)}) rotate(-6deg)`, opacity: t < aA ? 0 : 1 }}><Schild b="A" /></div>
      <div style={{ position: "absolute", left: 640, top: 215, transform: `scale(${pop(t, aO, 210, 11)}) rotate(6deg)`, opacity: t < aO ? 0 : 1 }}><Schild b="B" /></div>
      <Mitte t={t} a={A("Buchstaben")} b={FOLG - 0.25} y={492}><Chip text="A oder B? Kommentier!" bg={C.yellow} fg={C.ink} border={C.ink} size={54} /></Mitte>
    </>
  );
};

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, background: "#141a3c" }} />
      <Teil t={t} a={-1} b={S3}><Hook t={t} /></Teil>
      <Teil t={t} a={S3} b={S4}><TascheNah t={t} /></Teil>
      <Teil t={t} a={S4} b={S5}><Kueche t={t} /></Teil>
      <Teil t={t} a={S5} b={S5b}><Haelt t={t} /></Teil>
      <Teil t={t} a={S5b} b={S6}><Wege t={t} /></Teil>
      <Teil t={t} a={S6} b={S6b}><WegA t={t} /></Teil>
      <Teil t={t} a={S6b} b={S7}><Meer t={t} /></Teil>
      <Teil t={t} a={S7} b={S8}><Klingeln t={t} /></Teil>
      <Teil t={t} a={S8} b={S9}><Zettel t={t} /></Teil>
      <Teil t={t} a={S9} b={S10}><Verloren t={t} /></Teil>
      <Teil t={t} a={S10} b={S11}><Abgeben t={t} /></Teil>
      <Teil t={t} a={S11} b={S12}><Freude t={t} /></Teil>
      <Teil t={t} a={S12} b={S13}><Kueche t={t} zweites /></Teil>
      <Teil t={t} a={S13} b={S14}><Haken t={t} /></Teil>
      <Teil t={t} a={S14} b={S15}><Reich t={t} /></Teil>
      <Teil t={t} a={S15} b={S16}><Wahl t={t} /></Teil>
      <Teil t={t} a={S16} b={9999}><Schluss t={t} /></Teil>
      <EndCard t={t} a={FOLG} top={490} />
      <Captions t={t} chunks={CHUNKS} />
    </Stage>
  );
};
