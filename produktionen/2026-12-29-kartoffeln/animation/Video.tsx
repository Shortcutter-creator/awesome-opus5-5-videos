// Video „Kartoffeln“ – Kartoffel-Paradoxon. Aufbau wie Gewinner-Format Rätsel (Hook mit 5-s-Limit, Countdown, Falsch, Nachrechnen, Kommentarfrage).
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  C, Captions, EndCard, FPS, HEAD, SourceCard, Stage, Stamp,
  at, clamp, ease, endOf, makeChunks, pop, rgba, type Voice,
} from "../../basis/lib";
import { Figur, Sprechblase, type FigurProps } from "../../basis/figuren";
import { BODEN, Dunkel, HAUFEN_ANZAHL, KNOLLE, Kartoffel, Kartoffelhaufen, Szene as Bild, Tropfen, Waage } from "../../basis/kulissen";
import { FigHost } from "../../basis/personen";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
const E = (w: string, n: number | { ab: number } = 1) => endOf(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 2.0) * FPS);

// Szenengrenzen (Satzanfänge)
const S2 = A("Rätselkartoffeln") - 0.3;
const S3 = A("Über");
const S4 = A("Am");
const CD = E("jetzt") + 0.25; // Countdown nach der Frage
const S5 = A("99", { ab: CD + 4 });
const FA = A("Falsch");
const S6 = A("Es", { ab: FA });
const S7 = A("Glaubst");
const S8 = A("Am", { ab: S7 });
const S9 = A("Dein");
const S10 = A("In");
const S11 = A("Echte");
const S12 = A("Sei");
const FOLG = A("Folg");

// Rechen-Prüfblock: die feste Masse bleibt gleich, also Gesamt = fest / neuer fester Anteil.
const FEST = 100 * (1 - 0.99);
const REST = Math.round((FEST / (1 - 0.98)) * 1e6) / 1e6;
if (REST !== 50) throw new Error("Kartoffelrechnung stimmt nicht");
const KLEIN = Math.cbrt(REST / 100); // halbes Gewicht = halbes Volumen des Haufens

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
const Tafel: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 84, style }) => (
  <Gross size={size} style={{ background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 24, padding: "8px 34px", boxShadow: `8px 8px 0 ${C.ink}`, ...style }}>{children}</Gross>
);
const knall = (t: number, a: number) => interpolate(t, [a, a + 0.12, a + 0.22], [2.2, 0.94, 1], clamp);
const Rein: React.FC<{ t: number; a: number; children: React.ReactNode; y: number; b?: number }> = ({ t, a, b = Infinity, children, y }) =>
  t > a - 0.05 && t < b + 0.3 ? <Mitte y={y} style={{ transform: `scale(${pop(t, a - 0.05, 240, 12)})`, opacity: t > b ? 1 - ease(t, b, b + 0.25) : 1 }}>{children}</Mitte> : null;

const Du: React.FC<Omit<FigurProps, "y"> & { y?: number }> = (p) => <Figur y={BODEN} s={0.8} look="du" {...p} />;
/** Haufen auf der Waage, rechts neben „du“: das Hauptobjekt von Hook, Nacht, Frage und Schluss. */
const Wiegen: React.FC<{ text: string; farbe?: string; x?: number; s?: number; children: React.ReactNode }> = ({ text, farbe, x = 650, s = 0.9, children }) => (
  <g transform={`translate(${x} ${BODEN})`}><Waage text={text} farbe={farbe} s={s}>{children}</Waage></g>
);
/** Tuch über dem Haufen, damit das neue Gewicht geheim bleibt; weg 0..1 zieht es nach oben ab. */
const Tuch: React.FC<{ weg?: number }> = ({ weg = 0 }) => weg >= 1 ? null : (
  <g transform={`translate(${weg * 260} ${-weg * 1300}) rotate(${weg * 25})`}>
    <path d="M-370 0 Q -350 -120 -270 -240 Q -170 -470 0 -490 Q 170 -470 270 -240 Q 350 -120 370 0 Q 310 -34 250 0 Q 185 -34 125 0 Q 62 -34 0 0 Q -62 -34 -125 0 Q -185 -34 -250 0 Q -310 -34 -370 0 Z" fill={C.accent} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-150 -330 Q -210 -180 -220 -60 M 150 -330 Q 210 -180 220 -60" stroke={C.ink} strokeWidth={6} fill="none" opacity={0.35} strokeLinecap="round" />
    <text y={-140} textAnchor="middle" fontSize={260} fontWeight={900} fill="#fff" stroke={C.ink} strokeWidth={8} fontFamily={HEAD}>?</text>
  </g>
);
/** Aufgeschnittene Kartoffel: Wasser blau, feste Masse braun, Flächen maßstäblich (fest = Anteil 0..1). */
const Schnitt: React.FC<{ x: number; y: number; s: number; fest: number; t: number; kern?: number }> = ({ x, y, s, fest, t, kern = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={KNOLLE} fill="#d9a45b" stroke={C.ink} strokeWidth={3} />
    <g transform="scale(0.9)"><path d={KNOLLE} fill="#4fb3e8" stroke={C.ink} strokeWidth={1.5} />
      {[-22, 2, 24].map((yy, i) => <path key={i} d={`M${-44 + 6 * Math.sin(t * 2 + i)} ${yy} q 11 -7 22 0 t 22 0 t 22 0 t 18 0`} stroke="#bfe9ff" strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.8} />)}</g>
    <circle cx={14} cy={8} r={Math.sqrt((10200 * fest) / Math.PI) * kern} fill="#8c5b2e" stroke={C.ink} strokeWidth={1.4} />
  </g>
);

// ---------------------------------------------------------------------------
// 1 · Hook: Kartoffeln prasseln auf die Waage
// ---------------------------------------------------------------------------
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const aKa = A("Kartoffeln"), aWie = A("Wie"), aMo = A("morgen"), a5 = A("5");
  const fall = (i: number) => ease(t, -0.35 + i * 0.045, 0.05 + i * 0.045);
  const kg = Math.round((Array.from({ length: HAUFEN_ANZAHL }, (_, i) => (fall(i) > 0.95 ? 1 : 0) as number).reduce((a, b) => a + b, 0) / HAUFEN_ANZAHL) * 100);
  return (
    <>
      <Bild t={t} kulisse="kueche" kamera={{ a: a5, zoom: 1.08, y: -20 }}>
        <Wiegen text={`${kg} kg`}><Kartoffelhaufen fall={fall} gesicht={t > a5 ? "schock" : "froh"} /></Wiegen>
        <Du t={t} x={205} vonPose={t > a5 ? "schulter" : "schock"} pose={t > a5 ? "schock" : "schulter"} k={ease(t, t > a5 ? a5 : aWie, (t > a5 ? a5 : aWie) + 0.3)} gefuehl={t > a5 ? "schock" : t > aWie ? "zweifel" : t > aKa ? "lachen" : "schock"} blick={0.8} />
      </Bild>
      <Rein t={t} a={aMo} b={a5 - 0.2} y={330}><Tafel size={110}>Morgen: ? kg</Tafel></Rein>
      {t > a5 - 0.05 ? <Mitte y={330} style={{ transform: `scale(${knall(t, a5 - 0.05)})` }}><Tafel size={120} style={{ color: C.red }}>5 Sekunden!</Tafel></Mitte> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 2 · Rätselkartoffel: 99 % Wasser, 1 % fest
// ---------------------------------------------------------------------------
const Raetsel: React.FC<{ t: number }> = ({ t }) => {
  const a99 = A("99"), a1 = A("1"), aFe = A("feste");
  const auf = ease(t, a99 - 0.15, a99 + 0.2);
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: a1, zoom: 1.09, y: -10 }}>
        <Du t={t} x={210} s={0.62} vonPose="huefte" pose="zeigen" k={ease(t, a99, a99 + 0.3)} gefuehl={t > a1 ? "zweifel" : "lachen"} />
        <FigHost x={860} y={BODEN} s={0.95} blick={-0.6} greif={ease(t, a99 - 0.1, a99 + 0.25)} atem={Math.sin(t * 3)} />
        {auf < 1 ? <g transform={`translate(540 650) rotate(${Math.sin(t * 4) * 5})`} opacity={1 - auf}><Kartoffel s={4.7 * pop(t, S2 - 0.2, 220, 13)} gesicht="froh" /></g> : null}
        {auf > 0 ? <g opacity={auf}><Schnitt x={540} y={650} s={4.7 + 0.3 * Math.sin(Math.PI * ease(t, a99, a99 + 0.4))} fest={0.01} t={t} kern={pop(t, a1 - 0.05, 260, 11)} /></g> : null}
        {t > aFe - 0.1 ? <path d="M800 890 Q 740 800 645 722" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(t, aFe - 0.1, aFe + 0.2)} stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" /> : null}
      </Bild>
      <Rein t={t} a={a99} y={205}><Tafel size={104}><span style={{ color: "#1b7fbd" }}>99 %</span> Wasser</Tafel></Rein>
      <Rein t={t} a={a1} y={905}><Tafel size={84}><span style={{ color: "#8c5b2e" }}>1 %</span> fest</Tafel></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 3 · Nacht: Wasser verdunstet, „du“ schläft im Stehen
// ---------------------------------------------------------------------------
const Nacht: React.FC<{ t: number }> = ({ t }) => {
  const aTr = A("trocknen");
  return (
    <>
      <Bild t={t} kulisse="kueche" kamera={{ a: aTr, zoom: 1.08, y: -10 }}>
        <Wiegen text="? kg"><Kartoffelhaufen /></Wiegen>
        <Du t={t} x={205} gefuehl="muede" />
        <Dunkel staerke={0.62} licht={[{ x: 540, y: 440, r: 330 }]} id="nacht" />
        <rect x={384} y={304} width={312} height={292} rx={12} fill="#1b2150" /><circle cx={610} cy={390} r={46} fill="#fff4c2" />{[[430, 350], [480, 470], [560, 540], [440, 560], [655, 520]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="#fff" />)}
        {Array.from({ length: 12 }, (_, i) => {
          const p = Math.max(0, t - aTr + 0.35 - i * 0.07) * 0.85;
          return p > 0 && p < 1 ? <g key={i} transform={`translate(${400 + ((i * 173) % 440)} ${1000 - p * 760})`} opacity={1 - p * 0.7}><Tropfen s={1.25 - p * 0.5} /></g> : null;
        })}
      </Bild>
      <Rein t={t} a={S3} y={150}><Tafel size={110} style={{ background: C.yellow }}>{t < aTr - 0.05 ? "Über Nacht" : "trocknen …"}</Tafel></Rein>
      <Sprechblase t={t} a={S3 + 0.3} x={150} y={730} text="Zzz" breite={200} denken />
    </>
  );
};

// ---------------------------------------------------------------------------
// 4 · Morgen: 98 % Wasser, wie schwer ist der Haufen?
// ---------------------------------------------------------------------------
const Morgen: React.FC<{ t: number }> = ({ t }) => {
  const a98 = A("98"), aWie = A("Wie", { ab: S4 }), aHa = A("Haufen");
  const wiegen = t > aWie - 0.1;
  return (
    <>
      <Bild t={t} kulisse="kueche" kamera={{ a: aHa, zoom: 1.08, y: -10 }}>
        {wiegen ? <Wiegen text="? kg" farbe={C.yellow}><g transform={`translate(0 ${-900 * (1 - ease(t, aWie - 0.1, aWie + 0.2))})`}><Tuch /></g></Wiegen>
          : <Schnitt x={600} y={760} s={4.6 * pop(t, S4 - 0.15, 220, 13)} fest={0.02} t={t} />}
        <Du t={t} x={205} vonPose="zeigen" pose={wiegen ? "denken" : "zeigen"} k={ease(t, aWie, aWie + 0.3)} gefuehl={wiegen ? "zweifel" : "froh"} blick={0.8} />
      </Bild>
      <Rein t={t} a={S4} b={a98 - 0.2} y={250}><Tafel size={100}>Am Morgen</Tafel></Rein>
      <Rein t={t} a={a98} y={250}><Tafel size={104}>{wiegen ? "99 % → " : ""}<span style={{ color: "#1b7fbd" }}>98 %</span>{wiegen ? "" : " Wasser"}</Tafel></Rein>
      <Rein t={t} a={aHa} y={440}><Tafel size={100} style={{ background: C.yellow }}>Wie schwer?</Tafel></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// Countdown 5–1 (Sprecher schweigt)
// ---------------------------------------------------------------------------
const Countdown: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.max(0, Math.min(4, Math.floor(t - CD)));
  const z = 5 - k;
  const f = t - CD - k;
  const s = interpolate(f, [0, 0.12, 0.3, 1], [1.6, 0.95, 1, 0.92], clamp);
  const ring = Math.max(0, 1 - Math.max(0, t - CD) / 5);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, background: rgba(z <= 2 ? C.red : C.accent, 0.18 * Math.max(0, 1 - f * 3)) }} />
      <Mitte y={225}><Tafel size={68}>100 kg: 99 % → 98 % Wasser</Tafel></Mitte>
      <Mitte y={300}>
        <svg width={700} height={700} viewBox="-380 -380 760 760">
          <circle r={300} fill={C.paper2} stroke={C.line} strokeWidth={26} />
          <circle r={300} fill="none" stroke={z <= 2 ? C.red : C.accent} strokeWidth={26} strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 300 * ring} ${2 * Math.PI * 300}`} transform="rotate(-90)" />
        </svg>
      </Mitte>
      <Mitte y={300} style={{ height: 700 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 400, lineHeight: 1, color: z <= 2 ? C.red : C.ink, transform: `scale(${s})` }}>{z}</div>
      </Mitte>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform="translate(600 1390)"><Waage text="? kg" farbe={C.yellow} s={0.62}><Tuch /></Waage></g>
        <Du t={t} x={220} y={1390} s={0.55} pose="denken" gefuehl={z <= 2 ? "schock" : "zweifel"} blick={0.8} />
      </svg>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 5 · Bauchantwort 99 → Falsch · 6 · Tuch weg: 50 Kilo
// ---------------------------------------------------------------------------
const Falsch: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Bild t={t} kulisse="kueche" kamera={{ a: FA, zoom: 1.12, y: -30 }}>
      <Wiegen text="99 kg?" farbe={t > FA ? "#ff7a6b" : C.yellow}><Tuch /></Wiegen>
      <Du t={t} x={205} vonPose="zeigen" pose={t > FA ? "schock" : "zeigen"} k={ease(t, FA, FA + 0.25)} gefuehl={t > FA ? "schock" : "stolz"} spricht={t < FA - 0.5} />
    </Bild>
    <Sprechblase t={t} a={S5} b={FA - 0.1} x={260} y={640} text="99 Kilo!" breite={420} art="rufen" />
    {t > FA - 0.05 ? <Stamp t={t} a={FA} text="FALSCH" x={540} y={560} size={180} rot={-8} /> : null}
  </>
);
const Fuenfzig: React.FC<{ t: number }> = ({ t }) => {
  const a50 = A("50"), aHa = A("Hälfte"), aWe = A("weg");
  const k = ease(t, a50 - 0.55, a50 + 0.1);
  return (
    <>
      <Bild t={t} kulisse="kueche" kamera={{ a: a50, zoom: 1.1, y: -30 }}>
        <Wiegen text={`${Math.round(100 - 50 * k)} kg`} farbe={k > 0.99 ? "#ff7a6b" : undefined}>
          <Kartoffelhaufen s={1 - (1 - KLEIN) * k} schlapp={k} gesicht="schock" /><Tuch weg={ease(t, S6 - 0.1, S6 + 0.45)} />
        </Wiegen>
        {t > aHa - 0.1 ? Array.from({ length: 10 }, (_, i) => { const p = (t - aHa + 0.1 - i * 0.05) * 0.9; return p > 0 && p < 1 ? <g key={i} transform={`translate(${380 + ((i * 197) % 480)} ${860 - p * 640})`} opacity={1 - p}><Tropfen s={1.7 - p * 0.5} /></g> : null; }) : null}
        <Du t={t} x={205} vonPose="stehen" pose="schock" k={ease(t, a50 - 0.1, a50 + 0.15)} gefuehl={t > a50 - 0.1 ? "schock" : "zweifel"} blick={0.8} />
      </Bild>
      {t > a50 - 0.05 && t < aHa - 0.1 ? <Mitte y={330} style={{ transform: `scale(${knall(t, a50 - 0.05)})` }}><Tafel size={170} style={{ color: C.red }}>50 kg!</Tafel></Mitte> : null}
      {t > aHa - 0.1 ? <Stamp t={t} a={aWe - 0.15} text="HÄLFTE WEG" x={540} y={470} size={140} rot={-6} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 7 · „Glaubst du nicht?“
// ---------------------------------------------------------------------------
const Zweifel: React.FC<{ t: number }> = ({ t }) => {
  const aRe = A("Rechnen");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aRe, zoom: 1.08, y: -10 }}>
        <g transform={`translate(540 ${BODEN})`}><Waage text="50 kg" s={0.62}><Kartoffelhaufen s={KLEIN} /></Waage></g>
        <Du t={t} x={175} vonPose="schulter" pose="zeigen" k={ease(t, aRe, aRe + 0.3)} gefuehl={t > aRe ? "stolz" : "zweifel"} />
        <Figur t={t} x={890} y={BODEN} s={0.8} look="kumpel" richtung={-1} vonPose="huefte" pose="schulter" k={ease(t, aRe, aRe + 0.3)} gefuehl="zweifel" />
      </Bild>
      <Sprechblase t={t} a={S7 + 0.05} b={aRe - 0.1} x={840} y={650} text="Niemals!" breite={420} links art="rufen" />
      <Rein t={t} a={aRe} y={330}><Tafel size={120} style={{ background: C.yellow }}>Nachrechnen!</Tafel></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 8 · Rechnung: 100 Kästchen = 100 kg, eins davon ist fest; 50 verdunsten
// ---------------------------------------------------------------------------
const FESTES = 44;
const Rechnung: React.FC<{ t: number }> = ({ t }) => {
  const a1 = A("1", { ab: S8 }), aR = A("Rest"), aDas = A("Das", { ab: aR }), aVe = A("verdunstet"), aBl = A("bleibt"), aAb = A("Aber"), a2 = A("2"), aUn = A("Und"), aZw = A("2", { ab: aUn }), a50 = A("50", { ab: aUn });
  const text: [number, React.ReactNode][] = [
    [S8 + 0.1, "100 kg"], [a1, <><span style={{ color: "#8c5b2e" }}>1 kg</span> fest</>], [aR, <><span style={{ color: "#1b7fbd" }}>99 kg</span> Wasser</>],
    [aDas, <><span style={{ color: "#8c5b2e" }}>1 kg</span> fest</>], [aBl, "bleibt!"], [aAb, "Und jetzt?"],
  ];
  const nr = text.filter(([a]) => t >= a).length - 1;
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: a50, zoom: 1.05, y: -10 }}>
        <rect x={160} y={240} width={760} height={760} rx={30} fill="#fff" stroke={C.ink} strokeWidth={9} />
        {Array.from({ length: 100 }, (_, i) => {
          const r = Math.floor(i / 10), c = i % 10, fest = i === FESTES;
          const da = ease(t, S8 - 0.2 + (r + c) * 0.025, S8 + (r + c) * 0.025), nass = fest ? 0 : ease(t, aR - 0.1 + c * 0.035, aR + 0.1 + c * 0.035);
          const weg = r >= 5 ? ease(t, aVe - 0.1 + (9 - r) * 0.06 + c * 0.02, aVe + 0.4 + (9 - r) * 0.06 + c * 0.02) : 0;
          const an = fest ? pop(t, a1 - 0.05, 260, 11) : 0;
          return weg < 1 ? <rect key={i} x={-30} y={-30} width={60} height={60} rx={10} fill={fest && an > 0.3 ? "#8c5b2e" : nass > 0.5 ? "#4fb3e8" : "#e9e2d2"} stroke={C.ink} strokeWidth={4}
            transform={`translate(${225 + c * 70} ${305 + r * 70 - weg * 260}) scale(${da * (1 - 0.6 * weg)})`} opacity={1 - weg} /> : null;
        })}
        {t > a1 - 0.05 ? <g transform={`translate(${225 + 4 * 70} ${305 + 4 * 70}) scale(${pop(t, a1 - 0.05, 260, 11) * (1.25 + 0.5 * Math.sin(Math.PI * ease(t, aBl - 0.05, aBl + 0.5)))})`}><rect x={-33} y={-33} width={66} height={66} rx={10} fill="#8c5b2e" stroke={C.yellow} strokeWidth={9} /><rect x={-38} y={-38} width={76} height={76} rx={13} fill="none" stroke={C.ink} strokeWidth={4} /></g> : null}
        <Du t={t} x={190} s={0.44} vonPose="stehen" pose={t > aVe && t < aBl ? "schock" : "zeigen"} k={ease(t, a1, a1 + 0.3)} gefuehl={t > a50 ? "lachen" : t > aVe && t < aBl ? "schock" : "froh"} />
        <Figur t={t} x={890} y={BODEN} s={0.44} look="kumpel" richtung={-1} vonPose="denken" pose="jubeln" k={ease(t, a50, a50 + 0.3)} gefuehl={t > a50 ? "lachen" : "zweifel"} />
      </Bild>
      {nr >= 0 && t < a2 - 0.1 ? <Mitte y={1080} style={{ transform: `scale(${pop(t, text[nr][0] - 0.05, 240, 12)})` }}><Tafel size={74}>{text[nr][1]}</Tafel></Mitte> : null}
      <Rein t={t} a={aBl} b={a2 - 0.25} y={760}><Gross size={92} farbe="#1b7fbd">− 50 kg Wasser</Gross></Rein>
      {t > a2 - 0.05 && t < aUn - 0.1 ? <Mitte y={690} style={{ transform: `scale(${knall(t, a2 - 0.05)})` }}><Gross size={260} farbe="#8c5b2e">2 %</Gross></Mitte> : null}
      <Rein t={t} a={a2 + 0.3} b={aUn - 0.2} y={1080}><Tafel size={74}>1 von 50</Tafel></Rein>
      <Rein t={t} a={aUn + 0.1} y={680}><Gross size={120}><span style={{ color: "#8c5b2e" }}>1 kg</span> = {t < aZw - 0.05 ? "?" : "2 %"}</Gross></Rein>
      {t > a50 - 0.05 ? <Mitte y={815} style={{ transform: `scale(${knall(t, a50 - 0.05)})` }}><Gross size={122} farbe={C.green}>von 50 kg</Gross></Mitte> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 9 · Kopf hört „1 % weniger“ · 10 · feste Masse verdoppelt
// ---------------------------------------------------------------------------
const Kopf: React.FC<{ t: number }> = ({ t }) => {
  const aEin = A("ein", { ab: S9 }), aWen = A("weniger");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aWen, zoom: 1.08, y: -20 }}>
        <Du t={t} x={540} s={1.05} vonPose="denken" pose="schulter" k={ease(t, aWen, aWen + 0.3)} gefuehl={t > aWen ? "froh" : "zweifel"} />
        {t > aEin - 0.05 ? <g transform={`translate(860 ${600 + 420 * ease(t, aWen, aWen + 0.5)})`}><Tropfen s={2.6 * pop(t, aEin - 0.05, 240, 12)} /></g> : null}
      </Bild>
      <Rein t={t} a={aEin} y={310}><Tafel size={150}>nur − 1 %</Tafel></Rein>
    </>
  );
};
const Doppelt: React.FC<{ t: number }> = ({ t }) => {
  const aFe = A("feste", { ab: S10 }), aAn = A("Anteil"), aVe = A("verdoppelt");
  const h2 = 200 + 200 * ease(t, aVe - 0.15, aVe + 0.15);
  return (
    <>
      <Bild t={t} kulisse="show" kamera={{ a: aVe, zoom: 1.07, y: -10 }}>
        <Du t={t} x={190} s={0.62} vonPose="stehen" pose="jubeln" k={ease(t, aVe, aVe + 0.25)} gefuehl={t > aVe ? "lachen" : "zweifel"} />
        <FigHost x={890} y={BODEN} s={0.95} blick={-0.6} greif={ease(t, aFe, aFe + 0.3)} atem={Math.sin(t * 3)} />
        {[[400, 200, S10], [680, h2, aFe]].map(([x, h, a], i) => { const p = pop(t, a - 0.1, 220, 14); return p > 0.01 ? <g key={i}><rect x={x - 115} y={720 - h * p} width={230} height={h * p} rx={14} fill="#a8713c" stroke={C.ink} strokeWidth={9} />
          <text x={x} y={720 - h * p - 28} textAnchor="middle" fontSize={104} fontWeight={900} fontFamily={HEAD} fill="#fff" stroke={C.ink} strokeWidth={16} paintOrder="stroke">{i ? (t > aVe - 0.05 ? "2 %" : "?") : "1 %"}</text></g> : null; })}
      </Bild>
      <Rein t={t} a={aAn} b={aVe - 0.15} y={750}><Tafel size={76}>fester Anteil</Tafel></Rein>
      {t > aVe - 0.05 ? <Stamp t={t} a={aVe} text="VERDOPPELT" x={540} y={800} size={108} rot={-4} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 11 · Echte Kartoffeln · 12 · Kommentarfrage · 13 · Schlussbild = Hook-Bild
// ---------------------------------------------------------------------------
const Echt: React.FC<{ t: number }> = ({ t }) => {
  const a80 = A("80");
  return (
    <>
      <Bild t={t} kulisse="supermarkt" kamera={{ a: a80, zoom: 1.07, y: -10 }}>
        <Schnitt x={540} y={690} s={4.2 * pop(t, S11 - 0.15, 220, 13)} fest={0.2} t={t} kern={0.22 + 0.78 * ease(t, a80 - 0.1, a80 + 0.2)} />
        <Figur t={t} x={240} y={BODEN} s={0.62} look="oma" vonPose="stehen" pose="halten" k={ease(t, S11, S11 + 0.3)} gefuehl="lachen" spricht={t < a80 + 0.8} haelt={<Kartoffel />} />
        <Du t={t} x={840} s={0.62} richtung={-1} vonPose="denken" pose="jubeln" k={ease(t, a80, a80 + 0.3)} gefuehl={t > a80 ? "lachen" : "neutral"} />
      </Bild>
      <SourceCard t={t} a={S11 + 0.3} meta="BZfE, nach Heilpraxisnet" text="Kartoffeln: rund 80 % Wasser" top={240} />
      <Rein t={t} a={a80} y={930}><Tafel size={110}><span style={{ color: "#1b7fbd" }}>80 %</span></Tafel></Rein>
    </>
  );
};
const Frage: React.FC<{ t: number }> = ({ t }) => {
  const aWa = A("Was", { ab: S12 }), aGe = A("geschätzt");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aGe, zoom: 1.06, y: -20 }}>
        <Du t={t} x={290} vonPose="schulter" pose="zeigen" k={ease(t, aWa, aWa + 0.3)} gefuehl="lachen" />
        <Figur t={t} x={790} y={BODEN} s={0.8} look="freundin" richtung={-1} vonPose="huefte" pose="schulter" k={ease(t, aWa, aWa + 0.3)} gefuehl={t > aWa ? "zweifel" : "froh"} />
      </Bild>
      <Sprechblase t={t} a={S12} b={aWa - 0.1} x={350} y={700} text="Sei ehrlich!" breite={430} />
      {["99 kg?", "98 kg?", "50 kg?"].map((z, i) => t > aWa - 0.05 + i * 0.2 ? <div key={z} style={{ position: "absolute", left: 100 + i * 295, top: 330 + (i % 2) * 90, transform: `scale(${pop(t, aWa - 0.05 + i * 0.2, 240, 12)}) rotate(${[-5, 3, -3][i]}deg)` }}><Tafel size={76}>{z}</Tafel></div> : null)}
      <Rein t={t} a={aGe} y={1150}><Tafel size={70} style={{ background: C.accent, color: "#fff" }}>Ab in die Kommentare</Tafel></Rein>
    </>
  );
};
const Schluss: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Bild t={t} kulisse="kueche">
      <Wiegen text="50 kg"><Kartoffelhaufen s={KLEIN} gesicht="froh" /></Wiegen>
      <Du t={t} x={205} pose="jubeln" gefuehl="lachen" />
    </Bild>
    <Mitte y={330}><Tafel size={84}>100 kg → <span style={{ color: C.accent }}>50 kg</span></Tafel></Mitte>
  </>
);

// ---------------------------------------------------------------------------
const STOSS = [A("Kartoffeln"), A("5"), A("99"), A("98"), FA, A("50"), A("weg"), A("Rechnen"), A("1", { ab: S8 }), A("bleibt"), A("2"), A("50", { ab: S8 }), A("verdoppelt"), A("80")];
const stoss = (t: number) => STOSS.reduce((m, a) => Math.max(m, t < a ? 0 : t < a + 0.12 ? (t - a) / 0.12 : Math.max(0, 1 - (t - a - 0.12) / 0.5)), 0);

const TEILE: [number, React.FC<{ t: number }>][] = [
  [0, Hook], [S2, Raetsel], [S3, Nacht], [S4, Morgen], [CD, Countdown], [S5, Falsch], [S6, Fuenfzig], [S7, Zweifel], [S8, Rechnung],
  [S9, Kopf], [S10, Doppelt], [S11, Echt], [S12, Frage], [FOLG, Schluss], [9999, () => null],
];

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = stoss(t);
  const cdEnde = Math.min(CD + 5, S5);
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.04 * k}) translateY(${-10 * k}px)`, transformOrigin: "50% 40%" }}>
        {TEILE.slice(0, -1).map(([a, Inhalt], i) => <Teil key={i} t={t} a={a} b={TEILE[i + 1][0]}><Inhalt t={t} /></Teil>)}
      </div>
      <EndCard t={t} a={FOLG + 0.2} top={500} />
      {t < CD || t > cdEnde ? <Captions t={t} chunks={CHUNKS} /> : null}
    </Stage>
  );
};
