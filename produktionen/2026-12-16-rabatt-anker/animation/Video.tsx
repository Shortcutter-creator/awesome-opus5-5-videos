// Video „Rabatt-Anker: Statt 99 nur 49 €“ – Falle-Format (Tversky & Kahneman 1974; Northcraft & Neale 1987; § 11 PAngV). Zeiten nur über Wortanker.
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  Bar, C, Captions, Chip, EndCard, FPS, HEAD, MONO, SourceCard, Stage, Stamp,
  at, clamp, countUp, ease, makeChunks, pop, type Voice,
} from "../../basis/lib";
import { Figur, Sprechblase } from "../../basis/figuren";
import { BODEN, Handy, Szene as Bild, Tuete, Zettel } from "../../basis/kulissen";
import { DuKopf, FigGestalt, FigHost } from "../../basis/personen";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 1.55) * FPS);

// Szenengrenzen (Satzanfänge)
const S2 = A("Der");
const S3 = A("Forscher");
const S4 = A("Wer");
const S5 = A("Schauen");
const S6 = A("erste") - 0.2;
const S7 = A("Sogar", 2);
const S8 = A("Also");
const S9 = A("Nicht");
const S10 = A("Welcher");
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

// ---------------------------------------------------------------------------
// Preisschild (HTML): alter Preis oben, durchgestrichen, neuer Preis groß.
// strich 0..1 = Strich über 99, neu 0..1 = 49 sichtbar, daumen 0..1 = Daumen deckt 99 ab, grau 0..1 = 99 verblasst
// ---------------------------------------------------------------------------
const SCHILD_B = 600;
const Daumen: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.62} viewBox="0 0 300 186" style={{ display: "block" }}>
    <path d="M10 60 Q10 20 60 18 L230 18 Q292 18 292 93 Q292 168 230 168 L60 168 Q10 166 10 126 Z" fill="#f5cfae" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
    <path d="M182 40 L238 40 Q268 40 268 93 Q268 146 238 146 L182 146 Q170 93 182 40 Z" fill="#fbe6d6" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <path d="M70 70 Q90 93 70 116" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={0.5} />
  </svg>
);
export const Preisschild: React.FC<{ t: number; strichA?: number; neuA?: number; daumen?: number; grau?: number; s?: number; schwing?: number; neuKnall?: number }> = ({
  t, strichA = -10, neuA = -10, daumen = 0, grau = 0, s = 1, schwing = 0, neuKnall,
}) => {
  const strich = ease(t, strichA, strichA + 0.25);
  const neuSc = t < neuA ? 0 : neuKnall !== undefined && t >= neuKnall ? knall(t, neuKnall) : 1;
  return (
    <div style={{ position: "relative", width: SCHILD_B * s, transformOrigin: "50% -60px", transform: `rotate(${schwing}deg)` }}>
      {/* Schnur */}
      <div style={{ position: "absolute", left: SCHILD_B * s * 0.5 - 3, top: -70, width: 6, height: 76, background: C.ink }} />
      <div style={{ width: SCHILD_B * s, background: C.yellow, border: `${8 * s}px solid ${C.ink}`, borderRadius: 34 * s, boxShadow: `${10 * s}px ${10 * s}px 0 ${C.ink}`,
        padding: `${26 * s}px 0 ${18 * s}px`, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ width: 34 * s, height: 34 * s, borderRadius: 99, border: `${6 * s}px solid ${C.ink}`, background: C.paper, marginBottom: 6 * s }} />
        <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 18 * s, opacity: 1 - 0.55 * grau }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44 * s, letterSpacing: 3, color: C.ink }}>STATT</div>
          <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 120 * s, lineHeight: 1, color: C.ink }}>99 €</div>
          <div style={{ position: "absolute", left: -10 * s, top: "52%", height: 14 * s, width: `${(strich * 105).toFixed(1)}%`, background: C.red, borderRadius: 8, transform: "rotate(-6deg)" }} />
          {daumen > 0 ? (
            <div style={{ position: "absolute", left: -40 * s - (1 - daumen) * 500, top: -20 * s, opacity: Math.min(1, daumen * 2) }}><Daumen w={430 * s} /></div>
          ) : null}
        </div>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 230 * s, lineHeight: 0.95, color: C.red, transform: `scale(${neuSc})`, letterSpacing: -6, marginTop: 6 * s }}>49 €</div>
      </div>
    </div>
  );
};

// Anker (SVG um 0,0, Höhe ~2.2r)
export const Anker: React.FC<{ r: number; farbe?: string }> = ({ r, farbe = C.ink }) => (
  <g fill="none" stroke={farbe} strokeWidth={r * 0.16} strokeLinecap="round" strokeLinejoin="round">
    <circle cx={0} cy={-r * 0.95} r={r * 0.2} />
    <line x1={0} y1={-r * 0.75} x2={0} y2={r} />
    <line x1={-r * 0.45} y1={-r * 0.45} x2={r * 0.45} y2={-r * 0.45} />
    <path d={`M${-r * 0.85} ${r * 0.35} Q${-r * 0.7} ${r * 1.05} 0 ${r} Q${r * 0.7} ${r * 1.05} ${r * 0.85} ${r * 0.35}`} />
    <path d={`M${-r * 1.0} ${r * 0.5} L${-r * 0.85} ${r * 0.3} L${-r * 0.62} ${r * 0.45}`} />
    <path d={`M${r * 1.0} ${r * 0.5} L${r * 0.85} ${r * 0.3} L${r * 0.62} ${r * 0.45}`} />
  </g>
);

// Glücksrad (SVG um 0,0). Zeiger oben. Feld i liegt bei rot = -i*45 oben.
const FELDER = ["10", "35", "80", "5", "65", "20", "90", "50"];
const FELD_FARBEN = [C.accent, "#fff", C.green, "#fff", C.red, "#fff", "#7fd3ff", "#fff"];
const Rad: React.FC<{ r: number; rot: number; hell?: number }> = ({ r, rot, hell = -1 }) => (
  <g>
    <g transform={`rotate(${rot})`}>
      {FELDER.map((f, i) => {
        const a0 = ((i * 45 - 22.5 - 90) * Math.PI) / 180, a1 = ((i * 45 + 22.5 - 90) * Math.PI) / 180;
        const am = ((i * 45 - 90) * Math.PI) / 180;
        return (
          <g key={f}>
            <path d={`M0 0 L${r * Math.cos(a0)} ${r * Math.sin(a0)} A${r} ${r} 0 0 1 ${r * Math.cos(a1)} ${r * Math.sin(a1)} Z`} fill={FELD_FARBEN[i]} stroke={C.ink} strokeWidth={r * 0.03}
              opacity={hell >= 0 && hell !== i ? 0.55 : 1} />
            <text x={r * 0.68 * Math.cos(am)} y={r * 0.68 * Math.sin(am)} transform={`rotate(${i * 45} ${r * 0.68 * Math.cos(am)} ${r * 0.68 * Math.sin(am)})`} textAnchor="middle" dominantBaseline="central"
              style={{ fontFamily: HEAD, fontWeight: 900, fontSize: r * 0.26, fill: C.ink }}>{f}</text>
          </g>
        );
      })}
      <circle r={r} fill="none" stroke={C.ink} strokeWidth={r * 0.06} />
      <circle r={r * 0.12} fill={C.ink} />
    </g>
    <path d={`M${-r * 0.13} ${-r - r * 0.16} L${r * 0.13} ${-r - r * 0.16} L0 ${-r + r * 0.14} Z`} fill={C.red} stroke={C.ink} strokeWidth={r * 0.03} strokeLinejoin="round" />
  </g>
);

// Würfel (SVG, Mitte 0,0)
const Wuerfel: React.FC<{ g: number; n: number }> = ({ g, n }) => {
  const P: Record<number, [number, number][]> = { 3: [[-1, -1], [0, 0], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  return (
    <g>
      <rect x={-g / 2} y={-g / 2} width={g} height={g} rx={g * 0.18} fill="#fff" stroke={C.ink} strokeWidth={g * 0.07} />
      {P[n].map(([x, y], i) => <circle key={i} cx={x * g * 0.27} cy={y * g * 0.27} r={g * 0.09} fill={C.ink} />)}
    </g>
  );
};

// Haus (SVG, Fußpunkt x/y)
const Haus: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-300} width={340} height={300} fill="#f3e2c7" stroke={C.ink} strokeWidth={9} />
    <path d="M-205 -295 L0 -470 L205 -295 Z" fill={C.red} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-40} y={-150} width={80} height={150} fill={C.accent} stroke={C.ink} strokeWidth={8} />
    <rect x={-140} y={-240} width={80} height={70} fill="#7fd3ff" stroke={C.ink} strokeWidth={7} />
    <rect x={60} y={-240} width={80} height={70} fill="#7fd3ff" stroke={C.ink} strokeWidth={7} />
  </g>
);

// ---------------------------------------------------------------------------
// 1 · Hook: Preisschild schwingt herein, du bist sofort überzeugt
// ---------------------------------------------------------------------------
const HookBild: React.FC<{ t: number; ende?: boolean }> = ({ t, ende }) => {
  const aNur = ende ? -10 : A("nur"), a49 = ende ? -10 : A("49"), aUe = ende ? 999 : A("überzeugt");
  const fall = ende ? 0 : interpolate(t, [0, 0.45], [-800, 0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const schwing = ende ? 0 : 7 * Math.sin(t * 5) * Math.exp(-t * 1.1);
  return (
    <>
      <Bild t={t} kulisse="laden" kamera={ende ? undefined : { a: A("Preisschild"), zoom: 1.08, y: -40 }}>
        <Figur t={t} x={540} y={BODEN} s={0.8} look="du" vonPose="stehen" pose={ende ? "huefte" : t > aUe ? "jubeln" : "stehen"} k={ende ? 1 : ease(t, aUe, aUe + 0.3)}
          gefuehl={ende ? "stolz" : t > aUe ? "verliebt" : t > a49 ? "froh" : "neutral"} blick={0} />
      </Bild>
      <Mitte y={340 + fall}>
        <Preisschild t={t} strichA={aNur} neuA={a49 - 0.05} neuKnall={ende ? undefined : a49} schwing={schwing} s={0.75} />
      </Mitte>
    </>
  );
};
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const aBe = A("Bevor"), aNa = A("nachdenkst");
  return (
    <>
      <HookBild t={t} />
      <Sprechblase t={t} a={A("überzeugt")} b={aNa + 0.6} x={800} y={820} text="Nehm ich!" breite={330} />
      {t > aBe - 0.05 ? <div style={{ position: "absolute", left: 110, top: 840, transform: `scale(${knall(t, aBe)}) rotate(-8deg)` }}><Chip text="ohne Denken" bg={C.ink} size={50} /></div> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 2 · Ankereffekt – klappt sogar mit Zufallszahlen
// ---------------------------------------------------------------------------
const Ankereffekt: React.FC<{ t: number }> = ({ t }) => {
  const aTr = A("Trick"), aAe = A("Ankereffekt"), aZu = A("Zufallszahlen");
  const fall = interpolate(t, [aAe - 0.1, aAe + 0.3], [-700, 0], { ...clamp, easing: (x) => x * x });
  return (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aZu, zoom: 1.06, y: -30 }}>
        <FigGestalt x={540} y={BODEN} s={1.5} blick={0} greif={ease(t, aTr, aTr + 0.3)} atem={Math.sin(t * 3)} />
        {t > aAe - 0.1 ? <g transform={`translate(830 ${560 + fall}) rotate(${-8 * (1 - ease(t, aAe + 0.3, aAe + 0.7))})`}><Anker r={120} /></g> : null}
        {t > aZu - 0.05 ? <g transform={`translate(230 ${600}) rotate(${-200 * (1 - ease(t, aZu - 0.05, aZu + 0.4))}) scale(${pop(t, aZu - 0.05)})`}><Wuerfel g={150} n={5} /></g> : null}
        {t > aZu + 0.2 ? <g transform={`translate(300 ${790}) rotate(${15 + 220 * (1 - ease(t, aZu + 0.2, aZu + 0.6))}) scale(${pop(t, aZu + 0.2)})`}><Wuerfel g={120} n={3} /></g> : null}
      </Bild>
      <Rein t={t} a={aTr} b={aAe - 0.1} y={300}><Gross size={130} farbe={C.accent} style={Kasten}>DER TRICK</Gross></Rein>
      <Rein t={t} a={aAe} y={300}><Gross size={104} style={Kasten}>ANKER<span style={{ color: C.accent }}>EFFEKT</span></Gross></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 3 · Glücksrad-Experiment (Tversky & Kahneman 1974)
// ---------------------------------------------------------------------------
const Gluecksrad: React.FC<{ t: number }> = ({ t }) => {
  const aDr = A("drehen"), a10 = A("10"), aOd = A("oder"), a65 = A("65"), aDa = A("Dann"), aPr = A("Prozent"), aUno = A("UNO"), aAf = A("afrikanisch");
  const rot = t < aOd ? -1080 * (1 - ease(t, aDr - 0.3, a10)) : -540 * ease(t, aOd - 0.1, a65);
  const frage = t > aDa - 0.1;
  const radY = frage ? 700 + 80 * ease(t, aDa - 0.1, aDa + 0.3) : 700;
  const radS = frage ? 1 - 0.5 * ease(t, aDa - 0.1, aDa + 0.3) : 1;
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aUno, zoom: 1.06, y: -30 }}>
        <FigHost x={850} y={BODEN} s={1.35} blick={-0.6} greif={ease(t, aDr - 0.2, aDr + 0.2) - ease(t, a10, a10 + 0.3) + ease(t, aOd - 0.2, aOd + 0.1)} atem={Math.sin(t * 3)} />
        {frage ? <Figur t={t} x={240} y={BODEN} s={1.0} look="du" vonPose="stehen" pose={t > aPr ? "denken" : "stehen"} k={ease(t, aPr, aPr + 0.3)} gefuehl={t > aAf ? "zweifel" : "neutral"} blick={0.5} /> : null}
        <g transform={`translate(${frage ? 480 + 60 * ease(t, aDa - 0.1, aDa + 0.3) : 480} ${radY}) scale(${radS * pop(t, S3 - 0.1, 200, 14)})`}>
          <Rad r={280} rot={rot} hell={t > a10 + 0.1 && t < aOd - 0.1 ? 0 : t > a65 + 0.1 ? 4 : -1} />
        </g>
      </Bild>
      <SourceCard t={t} a={S3 + 0.1} b={a10 - 0.15} meta="TVERSKY & KAHNEMAN · 1974" text="Experiment mit Glücksrad" top={250} />
      {t > a10 - 0.05 && t < aDa ? <div style={{ position: "absolute", left: 90, top: 300, transform: `scale(${knall(t, a10)})` }}><Chip text="10" bg={C.accent} size={90} /></div> : null}
      {t > a65 - 0.05 && t < aDa ? <div style={{ position: "absolute", left: 230, top: 300, transform: `scale(${knall(t, a65)})` }}><Chip text="65" bg={C.red} size={90} /></div> : null}
      {frage ? (
        <div style={{ position: "absolute", left: 100, right: 100, top: 270, ...Kasten, padding: "18px 26px", transform: `translateY(${(1 - pop(t, aPr - 0.1, 220, 13)) * 60}px)`, opacity: t > aPr - 0.1 ? 1 : 0 }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 3, color: C.muted }}>SCHÄTZE:</div>
          <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 60, lineHeight: 1.05, color: C.ink }}>
            Wie viel % der <span style={{ opacity: t > aUno - 0.05 ? 1 : 0.15 }}>UNO-Länder</span> <span style={{ opacity: t > aAf - 0.05 ? 1 : 0.15 }}>sind afrikanisch?</span>
          </div>
        </div>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 4 · Ergebnis: 10 → 25 %, 65 → 45 %
// ---------------------------------------------------------------------------
const Spalte: React.FC<{ t: number; a: number; aZahl: number; rad: string; wert: number; farbe: string; left: number }> = ({ t, a, aZahl, rad, wert, farbe, left }) => {
  if (t < a - 0.05) return null;
  return (
    <div style={{ position: "absolute", left, top: 260, width: 400, ...Kasten, padding: "18px 0", display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${pop(t, a - 0.05, 240, 12)})` }}>
      <Chip text={`Rad: ${rad}`} bg={farbe} size={46} />
      <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 150, lineHeight: 1, color: C.ink, marginTop: 10, opacity: t > aZahl - 0.3 ? 1 : 0.15 }}>
        {t > aZahl - 0.3 ? Math.round(countUp(t, aZahl - 0.3, aZahl, wert)) : 0} %
      </div>
      <div style={{ marginTop: 10 }}><Bar t={t} a={aZahl - 0.3} b={aZahl + 0.1} wert={wert / 50} farbe={farbe} w={330} h={44} /></div>
    </div>
  );
};
const Ergebnis: React.FC<{ t: number }> = ({ t }) => {
  const a10 = A("10", 2), a25 = A("25"), aBei = A("Bei", { ab: a25 }), a65 = A("65", 2), a45 = A("45");
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: a45, zoom: 1.08, y: -50 }}>
        <Figur t={t} x={300} y={BODEN} s={0.85} look="kumpel" vonPose="denken" pose={t > a25 ? "zeigen" : "denken"} k={ease(t, a25, a25 + 0.3)} gefuehl={t > a25 ? "froh" : "zweifel"} spricht={t > a25 - 0.2 && t < a25 + 0.6} />
        {t > aBei - 0.1 ? (
          <Figur t={t} x={780} y={BODEN} s={0.85} look="freundin" richtung={-1} vonPose="denken" pose={t > a45 ? "zeigen" : "denken"} k={ease(t, a45, a45 + 0.3)} gefuehl={t > a45 ? "froh" : "zweifel"} spricht={t > a45 - 0.2 && t < a45 + 0.6} />
        ) : null}
      </Bild>
      <Spalte t={t} a={a10} aZahl={a25} rad="10" wert={25} farbe={C.accent} left={90} />
      <Spalte t={t} a={aBei} aZahl={a45} rad="65" wert={45} farbe={C.red} left={590} />
      {t > a45 + 0.4 ? <Stamp t={t} a={a45 + 0.4} text="NUR ZUFALL!" x={540} y={790} size={84} rot={-6} farbe={C.red} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 5 · Wende
// ---------------------------------------------------------------------------
const Wende: React.FC<{ t: number }> = ({ t }) => {
  const aG = A("genauer");
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform={`translate(0 ${(1 - pop(t, S5, 200, 13)) * 300})`}>
          <DuKopf x={540} y={820} r={300 + 20 * ease(t, aG, aG + 0.3)} gefuehl={t > aG ? "staunen" : "zweifel"} schweiss={false} />
        </g>
      </svg>
      <Rein t={t} a={aG} y={250}><Gross size={120} farbe={C.accent}>GENAUER HIN!</Gross></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 6 · Mechanik: erste Zahl = Anker, alles danach im Vergleich
// ---------------------------------------------------------------------------
const Mechanik: React.FC<{ t: number }> = ({ t }) => {
  const aEr = A("erste"), aAn = A("Anker"), aAl = A("Alles"), aVe = A("vergleichst"), a99 = A("99", 2), a49 = A("49", 2), aSch = A("Schnäppchen");
  const fall = interpolate(t, [aAn - 0.25, aAn + 0.05], [-600, 0], { ...clamp, easing: (x) => x * x });
  const pfeil = ease(t, aVe - 0.1, aVe + 0.4);
  return (
    <>
      <Bild t={t} kulisse="laden" kamera={{ a: aSch, zoom: 1.08, y: -50 }}>
        <Figur t={t} x={540} y={BODEN} s={0.8} look="du" vonPose="denken" pose={t > aSch ? "jubeln" : "denken"} k={ease(t, aSch, aSch + 0.3)} gefuehl={t > aSch ? "verliebt" : "zweifel"} blick={0} />
      </Bild>
      <Mitte y={340}>
        <div style={{ position: "relative" }}>
          <Preisschild t={t} strichA={a99} neuA={aEr - 1} neuKnall={a49} s={0.75} />
          {/* Anker hängt am alten Preis */}
          {t > aAn - 0.25 ? (
            <svg width={240} height={300} style={{ position: "absolute", left: -150, top: -90 + fall, overflow: "visible" }}>
              <line x1={170} y1={130} x2={120} y2={10} stroke={C.ink} strokeWidth={6} strokeDasharray="14 10" />
              <g transform="translate(110 90) rotate(-15)"><Anker r={60} farbe={C.accent} /></g>
            </svg>
          ) : null}
          {/* Vergleichs-Pfeil 99 → 49 */}
          {t > aVe - 0.1 ? (
            <svg width={200} height={260} style={{ position: "absolute", right: -130, top: 60, overflow: "visible" }}>
              <path d="M20 20 Q150 40 60 220" fill="none" stroke={C.accent} strokeWidth={14} strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - pfeil)} />
              <path d="M30 196 L60 230 L92 200" fill="none" stroke={C.accent} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={pfeil > 0.9 ? 1 : 0} />
            </svg>
          ) : null}
        </div>
      </Mitte>
      <Rein t={t} a={aEr} b={aAl - 0.1} y={1040}><Chip text="1. Zahl = Anker" bg={C.accent} size={58} /></Rein>
      <Rein t={t} a={aVe} b={aSch - 0.1} y={1040}><Chip text="Vergleich" bg={C.ink} size={58} /></Rein>
      {t > aSch - 0.05 ? <Stamp t={t} a={aSch} text="SCHNÄPPCHEN?!" x={540} y={1060} size={84} rot={-5} farbe={C.green} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 7 · Sogar Profis: Makler (Northcraft & Neale 1987)
// ---------------------------------------------------------------------------
const Profis: React.FC<{ t: number }> = ({ t }) => {
  const aPr = A("Profis"), aRe = A("rein"), aIm = A("Immobilienmakler"), aHa = A("Haus"), aH1 = A("höher", 1), aAp = A("Angebotspreis"), aH2 = A("höher", 2);
  const hoch = ease(t, aH2 - 0.1, aH2 + 0.4);
  return (
    <>
      <Bild t={t} kulisse="strasse" kamera={{ a: aHa, zoom: 1.06, y: -30 }}>
        {t > aIm - 0.2 ? <g opacity={pop(t, aIm - 0.2)}><Haus x={330} y={BODEN} s={1.0} /></g> : null}
        <Figur t={t} x={t > aIm - 0.2 ? 780 : 540} y={BODEN} s={1.05} look="chef" richtung={t > aIm - 0.2 ? -1 : 1}
          vonPose="stehen" pose={t > aRe ? "halten" : "huefte"} k={ease(t, aRe, aRe + 0.3)} gefuehl={t > aH1 ? "stolz" : t > aRe ? "schock" : "stolz"} haelt={t > aRe ? <Zettel /> : undefined} />
      </Bild>
      <Rein t={t} a={aPr} b={aIm - 0.15} y={300}><Gross size={120} style={Kasten}>SOGAR <span style={{ color: C.red }}>PROFIS</span></Gross></Rein>
      <SourceCard t={t} a={aIm} b={aAp - 0.15} meta="NORTHCRAFT & NEALE · 1987" text="Makler schätzen ein Haus" top={270} />
      {t > aAp - 0.1 ? (
        <div style={{ position: "absolute", left: 100, right: 100, top: 270, ...Kasten, padding: "18px 30px", transform: `translateY(${(1 - pop(t, aAp - 0.1, 220, 13)) * 60}px)` }}>
          {[["ANGEBOTSPREIS", C.accent, aAp], ["SCHÄTZUNG", C.green, aH2 + 0.1]].map(([txt, f, a], i) => (
            <div key={txt as string} style={{ display: "flex", alignItems: "center", gap: 20, marginTop: i ? 14 : 0 }}>
              <div style={{ width: 300, fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: 2, color: C.ink }}>{txt as string}</div>
              <Bar t={t} a={a as number} b={(a as number) + 0.4} wert={0.45 + 0.4 * hoch} farbe={f as string} w={360} h={46} />
              <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 70, color: f as string, opacity: hoch, transform: `translateY(${-20 * hoch}px)` }}>↑</div>
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 8 · Regel: Daumen drauf, Frage stellen, 30-Tage-Preis
// ---------------------------------------------------------------------------
const Regel: React.FC<{ t: number }> = ({ t }) => {
  const aDe = A("Deck"), aDa = A("Daumen"), aFr = A("Frag"), aOh = A("ohne"), aZa = A("zahlen"), aSe = A("Seit"), aSh = A("Shop"), aNi = A("niedrigsten"), a30 = A("30"), aNe = A("nennen");
  if (t < aFr - 0.1) {
    return (
      <>
        <Bild t={t} kulisse="laden" kamera={{ a: aDa, zoom: 1.08, y: -40 }}>
          <Figur t={t} x={540} y={BODEN} s={0.8} look="du" vonPose="stehen" pose={t > aDe ? "zeigen" : "stehen"} k={ease(t, aDe, aDe + 0.3)} gefuehl={t > aDa ? "stolz" : "neutral"} />
        </Bild>
        <Mitte y={340}><Preisschild t={t} strichA={-10} neuA={-10} daumen={ease(t, aDa - 0.15, aDa + 0.35)} s={0.75} /></Mitte>
        <Rein t={t} a={A("Also")} y={1040}><Chip text="Tipp 1" bg={C.green} size={56} /></Rein>
      </>
    );
  }
  if (t < aSe - 0.1) {
    return (
      <>
        <Bild t={t} kulisse="laden" kamera={{ a: aZa, zoom: 1.06, y: -30 }}>
          <Figur t={t} x={540} y={BODEN} s={0.8} look="du" vonPose="stehen" pose="denken" k={ease(t, aFr, aFr + 0.3)} gefuehl={t > aZa ? "stolz" : "zweifel"} haelt={<Tuete />} />
        </Bild>
        <Mitte y={290}><Chip text="Tipp 2" bg={C.green} size={56} /></Mitte>
        <div style={{ position: "absolute", left: 110, right: 110, top: 380, ...Kasten, padding: "14px 30px", textAlign: "center", transform: `scale(${pop(t, aFr - 0.05, 220, 13)})` }}>
          <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 150, lineHeight: 1, color: C.red }}>49 €</div>
          <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 64, color: C.ink, opacity: t > aOh - 0.1 ? 1 : 0.1 }}>auch <span style={{ color: C.accent }}>ohne</span> Rabatt?</div>
        </div>
      </>
    );
  }
  // 30-Tage-Preiskurve (Beispielverlauf, nur Form)
  const PUNKTE = [0.55, 0.55, 0.62, 0.62, 0.4, 0.4, 0.58, 0.58, 0.2];
  const zeichnen = ease(t, aNi - 0.2, a30 + 0.2);
  const pts = PUNKTE.map((v, i) => `${30 + i * 82},${200 - v * 200}`).join(" ");
  return (
    <>
      <Bild t={t} kulisse="laden" kamera={{ a: aNe, zoom: 1.06, y: -30 }}>
        <Figur t={t} x={540} y={BODEN} s={0.8} look="du" vonPose="stehen" pose="handy" k={ease(t, aSh, aSh + 0.3)} gefuehl={t > aNe ? "stolz" : "neutral"} haelt={<Handy />} />
      </Bild>
      <Mitte y={250}><Chip text="Tipp 3" bg={C.green} size={50} /></Mitte>
      <Mitte y={330}>
        <div style={{ transform: `scale(${t > A("2022") ? knall(t, A("2022")) : 1})`, opacity: t > A("2022") - 0.05 ? 1 : 0 }}><Chip text="seit 2022 · § 11 PAngV" bg={C.ink} size={40} /></div>
      </Mitte>
      {t > aNi - 0.2 ? (
        <div style={{ position: "absolute", left: 120, right: 120, top: 420, ...Kasten, padding: "12px 20px", transform: `scale(${pop(t, aNi - 0.2, 220, 13)})` }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 2, color: C.ink }}>PREIS · LETZTE 30 TAGE</div>
          <svg width={720} height={230} style={{ display: "block" }}>
            <polyline points={pts} fill="none" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" strokeDasharray={1600} strokeDashoffset={1600 * (1 - zeichnen)} />
            {t > a30 ? <g transform={`translate(${30 + 4 * 82} ${200 - 0.4 * 200})`}><circle r={22 * pop(t, a30)} fill={C.green} stroke={C.ink} strokeWidth={6} /></g> : null}
          </svg>
          {t > a30 ? <div style={{ position: "absolute", left: 300, top: 230, transform: `scale(${pop(t, a30, 240, 12)})` }}><Chip text="niedrigster" bg={C.green} size={44} /></div> : null}
        </div>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 9 · Pointe: zurück zum Hook-Bild – der Preis zählt
// ---------------------------------------------------------------------------
const Pointe: React.FC<{ t: number }> = ({ t }) => {
  const aRa = A("Rabatt", { ab: S9 - 0.1 }), aZa = A("zahlst");
  return (
    <>
      <Bild t={t} kulisse="laden">
        <Figur t={t} x={540} y={BODEN} s={0.8} look="du" vonPose="denken" pose={t > aZa ? "huefte" : "denken"} k={ease(t, aZa, aZa + 0.3)} gefuehl={t > aZa ? "stolz" : "zweifel"} />
      </Bild>
      <Mitte y={340}><Preisschild t={t} strichA={-10} neuA={-10} grau={ease(t, aRa, aRa + 0.4)} s={0.75} /></Mitte>
      {t > aZa - 0.05 ? <Stamp t={t} a={aZa} text="DEIN PREIS" x={540} y={1050} size={96} rot={-6} farbe={C.green} /> : null}
    </>
  );
};
const Schluss: React.FC<{ t: number }> = ({ t }) => (
  <>
    <HookBild t={t} ende />
    <Stamp t={t} a={-10} text="DEIN PREIS" x={540} y={1050} size={96} rot={-6} farbe={C.green} />
  </>
);

const Frage: React.FC<{ t: number }> = ({ t }) => {
  const aEr = A("erwischt"), aKomm = A("Kommentare");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aEr, zoom: 1.05, y: -20 }}>
        <Figur t={t} x={540} y={BODEN} s={1.05} look="du" vonPose="denken" pose={t > aEr ? "schulter" : "denken"} k={ease(t, aEr, aEr + 0.3)} gefuehl={t > aEr ? "lachen" : "zweifel"} haelt={<Tuete />} />
      </Bild>
      <Mitte y={280}><Gross size={84} style={Kasten}>Dein Rabatt-Fail?</Gross></Mitte>
      {t > aEr - 0.05 ? <div style={{ position: "absolute", left: 120, top: 470, transform: `scale(${knall(t, aEr)}) rotate(-6deg)` }}><Chip text="erwischt!" bg={C.red} size={60} /></div> : null}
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
  ["49"], ["überzeugt"], ["Ankereffekt"], ["drehen"], ["Prozent"], ["25"], ["45"], ["genauer"], ["Anker"], ["vergleichst"], ["Schnäppchen"],
  ["Profis", 1], ["Haus"], ["Daumen"], ["Frag"], ["2022"], ["niedrigsten"], ["zahlst"], ["Kommentare"], ["mehr"], ["Alltagstricks"],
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
        <Teil t={t} a={S2} b={S3}><Ankereffekt t={t} /></Teil>
        <Teil t={t} a={S3} b={S4}><Gluecksrad t={t} /></Teil>
        <Teil t={t} a={S4} b={S5}><Ergebnis t={t} /></Teil>
        <Teil t={t} a={S5} b={S6}><Wende t={t} /></Teil>
        <Teil t={t} a={S6} b={S7}><Mechanik t={t} /></Teil>
        <Teil t={t} a={S7} b={S8}><Profis t={t} /></Teil>
        <Teil t={t} a={S8} b={S9}><Regel t={t} /></Teil>
        <Teil t={t} a={S9} b={S10}><Pointe t={t} /></Teil>
        <Teil t={t} a={S10} b={FOLG}><Frage t={t} /></Teil>
        <Teil t={t} a={FOLG} b={9999}><Schluss t={t} /></Teil>
      </div>
      <EndCard t={t} a={FOLG} top={1170} />
      <Captions t={t} chunks={CHUNKS} />
    </Stage>
  );
};
