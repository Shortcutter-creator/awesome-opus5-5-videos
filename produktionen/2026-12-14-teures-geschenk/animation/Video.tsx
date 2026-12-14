// Video „Das teure Geschenk“ – Kopf-Format (Flynn & Adams 2009, Galak et al. 2016, Gino & Flynn 2011). Zeiten nur über Wortanker.
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  C, Captions, Chip, EndCard, FPS, HEAD, MONO, SourceCard, Stage, Stamp,
  at, clamp, ease, endOf, lin, makeChunks, pop, type Voice,
} from "../../basis/lib";
import { Figur, Sprechblase } from "../../basis/figuren";
import { BODEN, Geschenk, Handy, Szene as Bild, Tuete, Zettel } from "../../basis/kulissen";
import { DuKopf, FigHost } from "../../basis/personen";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
const E = (w: string, n: number | { ab: number } = 1) => endOf(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 2.6) * FPS);

// Szenengrenzen (Satzanfänge)
const S2 = A("Forscher");
const S3 = A("Zum");
const S4 = A("Geburtstagsgeschenken") - 0.25;
const S5 = A("Aber");
const S6 = A("Wer", 1);
const S7 = A("noch", { ab: A("wirklich") }) - 0.3;
const S8 = A("Also");
const S9 = A("Nicht", { ab: A("günstig") });
const S10 = A("Was", { ab: A("passt") });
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

// Preisschild am Geschenk (HTML)
const Schild: React.FC<{ text: string; farbe: string; size?: number }> = ({ text, farbe, size = 64 }) => (
  <div style={{ background: farbe, border: `6px solid ${C.ink}`, borderRadius: 18, padding: "6px 22px", boxShadow: `6px 6px 0 ${C.ink}`, fontFamily: HEAD, fontWeight: 900, fontSize: size, color: "#fff" }}>{text}</div>
);
// Freude-Herz mit Füllstand (HTML-SVG)
const Herz: React.FC<{ voll: number; s?: number }> = ({ voll, s = 1 }) => (
  <svg width={150 * s} height={140 * s} viewBox="-75 -70 150 140">
    <defs><clipPath id={`hz${Math.round(s * 100)}`}><path d="M0 60 C -110 -10 -60 -90 0 -35 C 60 -90 110 -10 0 60 Z" /></clipPath></defs>
    <path d="M0 60 C -110 -10 -60 -90 0 -35 C 60 -90 110 -10 0 60 Z" fill="#fff" />
    <rect x={-80} y={60 - 120 * voll} width={160} height={130} fill={C.accent} clipPath={`url(#hz${Math.round(s * 100)})`} />
    <path d="M0 60 C -110 -10 -60 -90 0 -35 C 60 -90 110 -10 0 60 Z" fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
  </svg>
);
// Ring (um 0,0)
const Ring: React.FC<{ s?: number; stein?: number }> = ({ s = 1, stein = 1 }) => (
  <g transform={`scale(${s})`}>
    <circle cx={0} cy={20} r={38} fill="none" stroke="#ffd23f" strokeWidth={14} />
    <circle cx={0} cy={20} r={38} fill="none" stroke={C.ink} strokeWidth={4} />
    <path d={`M${-18 * stein} -18 L 0 ${-18 - 34 * stein} L ${18 * stein} -18 Z`} fill="#bfefff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

// ---------------------------------------------------------------------------
// 1 · Hook: zwei Geschenke, gleiche Freude
// ---------------------------------------------------------------------------
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const aG = A("günstige");
  const fallen = interpolate(t, [0, 0.45], [-700, 0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const sprung = t > 0.45 ? Math.max(0, Math.sin((t - 0.45) * 14)) * 30 * Math.exp(-(t - 0.45) * 5) : 0;
  return (
    <Bild t={t} kulisse="weihnachten" kamera={{ a: A("Freut"), zoom: 1.06, y: -20 }}>
      <g transform={`translate(300 ${BODEN - 120 + fallen - sprung})`}><Geschenk s={1.8} farbe="#ffd23f" /></g>
      {t > aG - 0.1 ? <g transform={`translate(800 ${BODEN - 70}) scale(${pop(t, aG - 0.1, 260, 11)})`}><Geschenk s={0.95} farbe={C.accent} /></g> : null}
      <Figur t={t} x={560} y={BODEN} s={1.05} look="freundin" pose={t > A("Freut") ? "schulter" : "stehen"} gefuehl={t > A("Freut") ? "zweifel" : "froh"} blick={-0.6} />
    </Bild>
  );
};
const HookDrueber: React.FC<{ t: number }> = ({ t }) => {
  const aT = A("teure"), aG = A("günstige");
  return (
    <>
      <div style={{ position: "absolute", left: 150, top: 640, transform: `scale(${knall(t, Math.max(0.4, aT))}) rotate(-8deg)` }}><Schild text="€€€" farbe={C.red} size={80} /></div>
      {t > aG - 0.1 ? <div style={{ position: "absolute", left: 790, top: 880, transform: `scale(${pop(t, aG - 0.1, 260, 11)}) rotate(6deg)` }}><Schild text="€" farbe={C.green} size={64} /></div> : null}
      {t > A("Freut") - 0.1 ? (
        <Mitte y={300} style={{ gap: 40, transform: `scale(${pop(t, A("Freut") - 0.1, 220, 12)})` }}>
          <Herz voll={0.6} />
          <Gross size={130} farbe={C.ink}>=</Gross>
          <div style={{ opacity: t > aG ? 1 : 0.25 }}><Herz voll={t > aG ? 0.6 * ease(t, aG, aG + 0.4) : 0} /></div>
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 2 · Beleg: Stanford, drei Studien (Spielleiter)
// ---------------------------------------------------------------------------
const Beleg: React.FC<{ t: number }> = ({ t }) => {
  const aDrei = A("drei");
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aDrei, zoom: 1.08, y: -40 }}>
        <FigHost x={720} y={BODEN} s={1.55} blick={-0.5} greif={ease(t, A("getestet") - 0.2, A("getestet") + 0.2)} atem={Math.sin(t * 3)} />
        <Figur t={t} x={300} y={BODEN} s={1.0} look="du" pose="denken" gefuehl="zweifel" blick={0.6} />
      </Bild>
      <SourceCard t={t} a={S2 + 0.1} meta="FLYNN & ADAMS · STANFORD · 2009" text="Teure vs. günstige Geschenke" top={270} />
      <Mitte y={440} style={{ gap: 26 }}>
        {[0, 1, 2].map((i) => t > aDrei + i * 0.18 - 0.05 ? (
          <div key={i} style={{ transform: `scale(${pop(t, aDrei + i * 0.18 - 0.05, 280, 11)})` }}><Chip text={`Studie ${i + 1}`} bg={[C.accent, C.yellow, C.green][i]} size={46} /></div>
        ) : null)}
      </Mitte>
    </>
  );
};

// ---------------------------------------------------------------------------
// 3 · Verlobungsringe
// ---------------------------------------------------------------------------
const Ringe: React.FC<{ t: number }> = ({ t }) => {
  const aR = A("Verlobungsringen"), aM = A("Männer"), aT = A("teurer"), aF = A("Frauen"), aP = A("Preis", 1);
  const groesser = ease(t, aT, A("größer") + 0.3);
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aF, zoom: 1.1, x: -60, y: -30 }}>
        <Figur t={t} x={330} y={BODEN} s={1.05} look="kumpel" vonPose="stehen" pose="halten" k={ease(t, aR, aR + 0.3)} gefuehl={t > aM ? "stolz" : "froh"} spricht={t > aM && t < E("Freude")}
          haelt={<Ring s={1 + 0.8 * groesser} stein={1 + groesser} />} />
        <Figur t={t} x={760} y={BODEN} s={1.05} look="freundin" richtung={-1} vonPose="stehen" pose={t > aP ? "schulter" : "stehen"} k={ease(t, aP, aP + 0.3)}
          gefuehl={t > aP ? "neutral" : t > aF ? "zweifel" : "froh"} />
      </Bild>
      <Sprechblase t={t} a={aM + 0.2} b={aT - 0.1} x={360} y={560} text="Teurer = mehr Freude!" breite={520} />
      {t > aT - 0.05 && t < aF ? (
        <Mitte y={290} style={{ gap: 24 }}>
          <Schild text={groesser > 0.66 ? "€€€" : groesser > 0.33 ? "€€" : "€"} farbe={C.red} size={70} />
          <div style={{ transform: `scale(${1 + 0.5 * groesser})` }}><Herz voll={0.3 + 0.6 * groesser} s={0.9} /></div>
        </Mitte>
      ) : null}
      {t > aF - 0.05 ? (
        <Mitte y={290} style={{ gap: 26, transform: `scale(${pop(t, aF - 0.05, 240, 12)})` }}>
          <Chip text="Frauen" bg={C.accent} size={52} />
          <Herz voll={0.6} s={0.9} />
          {t > aP ? <div style={{ transform: `scale(${knall(t, aP)})` }}><Chip text="Preis egal" bg={C.ink} size={52} /></div> : null}
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 4 · Geburtstag: dasselbe Ergebnis
// ---------------------------------------------------------------------------
const Geburtstag: React.FC<{ t: number }> = ({ t }) => {
  const aG = A("Geburtstagsgeschenken"), aD = A("dasselbe");
  return (
    <>
      <Bild t={t} kulisse="kueche" kamera={{ a: aD, zoom: 1.07, y: -30 }}>
        <Figur t={t} x={330} y={BODEN} s={1.0} look="oma" pose="halten" gefuehl="froh" haelt={<Geschenk s={0.7} farbe={C.yellow} />} />
        <Figur t={t} x={760} y={BODEN} s={0.95} look="kind" richtung={-1} vonPose="stehen" pose="jubeln" k={ease(t, aG + 0.3, aG + 0.6)} gefuehl="lachen" />
      </Bild>
      <Rein t={t} a={aG} y={300}><Chip text="Geburtstag" bg={C.yellow} size={60} /></Rein>
      {t > aD - 0.05 ? <Stamp t={t} a={aD} text="GLEICH" x={540} y={470} size={110} rot={-6} farbe={C.accent} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 5 · Warum? (Reaktionskopf)
// ---------------------------------------------------------------------------
const Warum: React.FC<{ t: number }> = ({ t }) => {
  const aW = A("warum"), aI = A("irren");
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform={`translate(0 ${(1 - pop(t, S5, 200, 13)) * 300})`}>
          <DuKopf x={540} y={820} r={300 + 20 * ease(t, aI, aI + 0.3)} gefuehl={t > aI ? "staunen" : "zweifel"} schweiss={t > aI} />
        </g>
      </svg>
      <Rein t={t} a={aW} y={300}><Gross size={150} farbe={C.accent}>WARUM?</Gross></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 6 · Mechanik: Moment vs. später
// ---------------------------------------------------------------------------
const Mechanik: React.FC<{ t: number }> = ({ t }) => {
  const aW1 = A("Wer", 1), aMo = A("Moment"), aAus = A("Auspacken"), aTe = A("Teuer"), aWi = A("wichtig");
  const aW2 = A("Wer", 2), aSp = A("später"), aBe = A("Benutze");
  const rechts = ease(t, aW2 - 0.2, aW2 + 0.3);
  return (
    <>
      <Bild t={t} kulisse="weihnachten" kamera={{ a: aW2 - 0.2, zoom: 1.0, x: 0 }}>
        <g transform={`translate(${-120 * rechts} 0)`}>
          <Figur t={t} x={330} y={BODEN} s={1.05} look="du" vonPose="stehen" pose={t > aTe ? "zeigen" : "halten"} k={ease(t, aTe, aTe + 0.3)} gefuehl={t > aTe ? "stolz" : "froh"}
            spricht={t > aTe && t < E("wichtig")} haelt={t < aTe ? <Geschenk s={0.75} farbe="#ffd23f" /> : undefined} />
          <Figur t={t} x={790} y={BODEN} s={1.05} look="freundin" richtung={-1} vonPose="stehen" pose={t > aBe ? "denken" : t > aAus ? "jubeln" : "stehen"} k={ease(t, aAus, aAus + 0.3)}
            gefuehl={t > aBe ? "zweifel" : t > aAus ? "lachen" : "neutral"} />
        </g>
      </Bild>
      <Rein t={t} a={aW1} b={aW2 - 0.15} y={280}><Chip text="Wer schenkt" bg={C.accent} size={54} /></Rein>
      {t > aMo - 0.05 && t < aTe ? (
        <Mitte y={400} style={{ transform: `scale(${pop(t, aMo - 0.05, 240, 12)})` }}>
          <Gross size={80} style={{ background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 24, padding: "4px 30px", boxShadow: `8px 8px 0 ${C.ink}` }}>denkt an: <span style={{ color: C.accent }}>Auspacken</span></Gross>
        </Mitte>
      ) : null}
      <Sprechblase t={t} a={aTe} b={aW2 - 0.15} x={360} y={560} text="Du bist mir wichtig!" breite={500} />
      {t > aWi && t < aW2 ? <div style={{ position: "absolute", left: 90, top: 820, transform: `scale(${knall(t, aWi)}) rotate(8deg)` }}><Schild text="€€€" farbe={C.red} size={60} /></div> : null}
      <Rein t={t} a={aW2} y={280}><Chip text="Wer beschenkt wird" bg={C.yellow} size={54} /></Rein>
      {t > aSp - 0.05 && t < aBe ? (
        <Mitte y={400} style={{ transform: `scale(${pop(t, aSp - 0.05, 240, 12)})` }}>
          <Gross size={80} style={{ background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 24, padding: "4px 30px", boxShadow: `8px 8px 0 ${C.ink}` }}>denkt an: <span style={{ color: "#0096c7" }}>Später</span></Gross>
        </Mitte>
      ) : null}
      <Sprechblase t={t} a={aBe} x={720} y={570} text="Benutze ich das wirklich?" breite={540} links denken />
      {t > aW2 ? <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center", opacity: lin(t, aW2, aW2 + 0.3) }}><span style={{ background: "#fff", border: `4px solid ${C.ink}`, borderRadius: 14, padding: "4px 18px", fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: 2, color: C.ink }}>GALAK ET AL. · 2016</span></div> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 7 · Zweite Studie: gewünscht schlägt Überraschung
// ---------------------------------------------------------------------------
const Wunsch: React.FC<{ t: number }> = ({ t }) => {
  const aGe = A("Gewünschte"), aUe = A("Überraschungen"), aUn = A("unterschätzt"), aSch = A("Schenkenden");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aUn, zoom: 1.1, x: 40, y: -40 }}>
        <Figur t={t} x={330} y={BODEN} s={1.0} look="freundin" pose="halten" gefuehl={t > aGe ? "verliebt" : "froh"} haelt={<Zettel />} />
        <Figur t={t} x={770} y={BODEN} s={1.0} look="du" richtung={-1} vonPose="stehen" pose={t > aUn ? "schock" : "halten"} k={ease(t, aUn, aUn + 0.3)}
          gefuehl={t > aUn ? "schock" : t > aSch ? "zweifel" : "froh"} haelt={t < aUn ? <Geschenk s={0.7} farbe="#8e6cc7" /> : undefined} />
      </Bild>
      <SourceCard t={t} a={S7 + 0.2} b={aUn - 0.1} meta="GINO & FLYNN · 2011" text="Gewünscht oder Überraschung?" top={270} />
      {t > aGe - 0.05 ? (
        <Mitte y={520} style={{ gap: 30 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, transform: `scale(${pop(t, aGe - 0.05, 240, 12)})` }}>
            <Chip text="Wunsch" bg={C.green} size={50} /><Herz voll={0.9} s={0.8} />
          </div>
          {t > aUe - 0.05 ? (
            <div style={{ display: "flex", alignItems: "center", gap: 14, transform: `scale(${pop(t, aUe - 0.05, 240, 12)})` }}>
              <Chip text="Überraschung" bg={C.muted} size={50} /><Herz voll={0.45} s={0.8} />
            </div>
          ) : null}
        </Mitte>
      ) : null}
      {t > aUn - 0.05 ? <Stamp t={t} a={aUn} text="UNTERSCHÄTZT" x={540} y={340} size={90} rot={-5} farbe={C.red} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 8 · Regel: fragen, genau das kaufen
// ---------------------------------------------------------------------------
const Regel: React.FC<{ t: number }> = ({ t }) => {
  const aFr = A("Frag"), aKa = A("kauf"), aGu = A("günstig");
  const laden = t > aKa - 0.15;
  return (
    <>
      {!laden ? (
        <Bild t={t} kulisse="strasse" kamera={{ a: aFr, zoom: 1.08, y: -30 }}>
          <Figur t={t} x={540} y={BODEN} s={1.15} look="du" vonPose="stehen" pose="handy" k={ease(t, aFr - 0.2, aFr + 0.1)} gefuehl="froh" spricht={t > aFr && t < E("wünscht")} haelt={<Handy />} />
        </Bild>
      ) : (
        <Bild t={t} kulisse="laden" kamera={{ a: aGu, zoom: 1.08, y: -30 }}>
          <Figur t={t} x={540} y={BODEN} s={1.15} look="du" vonPose="gehen" pose="halten" k={ease(t, aKa + 0.2, aKa + 0.6)} gefuehl={t > aGu ? "lachen" : "froh"} haelt={<Tuete />} />
        </Bild>
      )}
      <Sprechblase t={t} a={aFr} b={aKa - 0.2} x={600} y={560} text="Was wünschst du dir?" breite={520} />
      <Rein t={t} a={S8} b={aKa - 0.2} y={290}><Chip text="1 · Fragen" bg={C.accent} size={60} /></Rein>
      <Rein t={t} a={aKa} y={290}><Chip text="2 · Genau das kaufen" bg={C.green} size={60} /></Rein>
      {t > aGu - 0.05 ? <div style={{ position: "absolute", left: 650, top: 470, transform: `scale(${knall(t, aGu)}) rotate(6deg)` }}><Schild text="€" farbe={C.green} size={72} /></div> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 9 · Pointe: zurück zum Hook-Bild, jetzt durchschaut
// ---------------------------------------------------------------------------
const Pointe: React.FC<{ t: number }> = ({ t }) => {
  const aPr = A("Preis", 2), aPa = A("passt");
  return (
    <>
      <Bild t={t} kulisse="weihnachten">
        <g transform={`translate(300 ${BODEN - 120})`}><Geschenk s={1.8} farbe="#ffd23f" /></g>
        <g transform={`translate(800 ${BODEN - 70})`}><Geschenk s={0.95} farbe={C.accent} /></g>
        <Figur t={t} x={560} y={BODEN} s={1.05} look="freundin" vonPose="schulter" pose={t > aPa ? "jubeln" : "schulter"} k={ease(t, aPa, aPa + 0.3)} gefuehl={t > aPa ? "verliebt" : "neutral"} blick={0.6} />
      </Bild>
      <div style={{ position: "absolute", left: 150, top: 640, transform: "rotate(-8deg)", opacity: t > aPr ? 0.35 : 1 }}><Schild text="€€€" farbe={C.red} size={80} /></div>
      <div style={{ position: "absolute", left: 790, top: 880, transform: "rotate(6deg)" }}><Schild text="€" farbe={C.green} size={64} /></div>
      {t > aPr - 0.05 ? (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M130 610 L 410 760 M410 610 L130 760" stroke={C.red} strokeWidth={18} strokeLinecap="round" strokeDasharray={330} strokeDashoffset={330 * (1 - ease(t, aPr, aPr + 0.3))} />
        </svg>
      ) : null}
      {t > aPa - 0.05 ? <Stamp t={t} a={aPa} text="PASST!" x={540} y={400} size={140} rot={-6} farbe={C.green} /> : null}
    </>
  );
};

const Frage: React.FC<{ t: number }> = ({ t }) => {
  const aKomm = A("Kommentare");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer">
        <Figur t={t} x={540} y={BODEN} s={1.05} look="du" pose="denken" gefuehl="zweifel" />
      </Bild>
      <Mitte y={250}><Gross size={84} style={{ background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 24, padding: "10px 34px", boxShadow: `8px 8px 0 ${C.ink}` }}>Dein bestes<br /><span style={{ color: C.green }}>günstiges</span><br />Geschenk?</Gross></Mitte>
      {t > aKomm - 0.3 ? (
        <Mitte y={1170} style={{ transform: `scale(${pop(t, aKomm - 0.3, 260, 10)})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, background: C.accent, border: `6px solid ${C.ink}`, borderRadius: 26, padding: "12px 32px", boxShadow: `8px 8px 0 ${C.ink}` }}>
            <span style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 56, color: "#fff" }}>Ab in die Kommentare</span>
          </div>
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
const STOSS = [
  ["teure"], ["Freut"], ["Forscher"], ["drei"], ["Männer"], ["Frauen"], ["Unterschied"], ["dasselbe"], ["warum"],
  ["Moment"], ["wichtig"], ["später"], ["Gewünschte"], ["unterschätzt"], ["Frag"], ["kauf"], ["passt"], ["Kommentare"],
].map(([w]) => A(w as string));
const stoss = (t: number) => STOSS.reduce((m, a) => Math.max(m, t < a ? 0 : t < a + 0.12 ? (t - a) / 0.12 : Math.max(0, 1 - (t - a - 0.12) / 0.5)), 0);

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = stoss(t);
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.04 * k}) translateY(${-10 * k}px)`, transformOrigin: "50% 40%" }}>
        <Teil t={t} a={0} b={S2}><Hook t={t} /><HookDrueber t={t} /></Teil>
        <Teil t={t} a={S2} b={S3}><Beleg t={t} /></Teil>
        <Teil t={t} a={S3} b={S4}><Ringe t={t} /></Teil>
        <Teil t={t} a={S4} b={S5}><Geburtstag t={t} /></Teil>
        <Teil t={t} a={S5} b={S6}><Warum t={t} /></Teil>
        <Teil t={t} a={S6} b={S7}><Mechanik t={t} /></Teil>
        <Teil t={t} a={S7} b={S8}><Wunsch t={t} /></Teil>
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
