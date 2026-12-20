// Kurzgeschichte „Abschied“ (Format story): Abschied von der Familie – Wendung: ein halbes Jahr Forschungsstation in der Antarktis, am Ende Wiedersehen.
// Zeiten nur über Wortanker.
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { C, Captions, Chip, EndCard, FPS, HEAD, Stage, at, ease, makeChunks, pop, type Voice } from "../../basis/lib";
import { Figur, Sprechblase } from "../../basis/figuren";
import { BODEN, Baum, Dunkel, Flugzeug, Kalender, Koffer, Station, Szene as Bild } from "../../basis/kulissen";
import { Laut, wackeln } from "../../basis/geschichte";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 1.5) * FPS);

// Szenengrenzen
const S2 = A("Deine", { ab: 5 }) - 0.1;          // Tochter klammert
const S3 = A("Am") - 0.1;                        // Flughafen
const S4 = A("Denn") - 0.1;                      // keine Straßen …
const S5 = A("Nur") - 0.1;                       // Eis
const S7 = A("Kommst") - 0.1;                    // Frage der Tochter
const S8 = A("Dann") - 0.1;                      // einsteigen
const S9 = A("fliegst") - 0.6;                   // Wendung: Antarktis
const S10 = A("Hundertachtzig", 2) - 0.1;        // Zeitsprung
const S11 = A("Tür", 2) - 0.15;                  // Wiedersehen
const FRAGE = A("Könntest");
const FOLG = A("Folg");

const Teil: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) =>
  t < a - 0.15 || t > b + 0.15 ? null : <div style={{ position: "absolute", inset: 0, opacity: Math.min(ease(t, a - 0.15, a + 0.1), 1 - ease(t, b, b + 0.15)) }}>{children}</div>;

const Schnee: React.FC<{ t: number; dicht?: number }> = ({ t, dicht = 60 }) => (
  <g>{Array.from({ length: dicht }, (_, i) => {
    const x = ((i * 173) % 1080) + Math.sin(t * 1.3 + i) * 24, y = (((i * 97) % 1920) + t * (90 + (i % 5) * 30)) % 1920;
    return <circle key={i} cx={x} cy={y} r={i % 4 ? 5 : 8} fill="#fff" opacity={0.85} />;
  })}</g>
);

/** Großes Wort mitten im Bild (für ANTARKTIS usw.). */
const Gross: React.FC<{ t: number; a: number; b?: number; text: string; y: number; size?: number; farbe?: string }> = ({ t, a, b = 999, text, y, size = 120, farbe = C.yellow }) =>
  t < a || t > b + 0.2 ? null : (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: t > b ? 1 - (t - b) / 0.2 : 1, transform: `scale(${pop(t, a, 200, 11)})` }}>
      <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: size, color: farbe, WebkitTextStroke: `8px ${C.ink}`, paintOrder: "stroke", letterSpacing: 2 }}>{text}</div>
    </div>
  );

// 1) Hook: Wohnzimmer, Abend. Du mit Koffer, Familie schaut traurig.
const Zuhause: React.FC<{ t: number; ende?: boolean }> = ({ t, ende }) => {
  const aK = A("Koffer");
  const koffer = pop(t, aK, 200, 11);
  const kam = t > aK ? { a: aK, dauer: 0.4, zoom: 1.18, x: 120, y: -40 } : { a: 0, dauer: 2.6, zoom: 1.12, x: 0, y: -60 };
  return (
    <Bild t={t} kulisse="wohnzimmer" kamera={kam}>
      <g transform={`translate(190 ${BODEN}) scale(${0.6 + 0.5 * koffer})`}><Koffer s={1.1} /></g>
      <Figur t={t} x={430} y={BODEN} s={1.12} look="du" pose={t > A("lange") ? "denken" : "stehen"} gefuehl="traurig" blick={1} />
      <Figur t={t} x={700} y={BODEN} s={0.68} look="kind" pose="stehen" gefuehl="traurig" richtung={-1} blick={-1} />
      <Figur t={t} x={900} y={BODEN} s={1.0} look="oma" pose={t > A("Familie") + 0.3 ? "halten" : "stehen"} gefuehl="traurig" richtung={-1} />
      <Dunkel staerke={0.35 - 0.25 * ease(t, 0, 1.2)} licht={[{ x: 540, y: 1000, r: 700 }]} />
    </Bild>
  );
};

// 2) Die Tochter klammert sich an dein Bein
const Klammern: React.FC<{ t: number }> = ({ t }) => {
  const lauf = ease(t, S2, A("klammert") + 0.2);
  return (
    <Bild t={t} kulisse="wohnzimmer" kamera={t > A("Bein") ? { a: A("Bein"), dauer: 0.4, zoom: 1.55, x: 40, y: -330 } : { a: S2, dauer: 0.5, zoom: 1.3, x: 80, y: -200 }}>
      <g transform={`translate(190 ${BODEN})`}><Koffer s={1.1} /></g>
      <Figur t={t} x={460} y={BODEN} s={1.12} look="du" vonPose="stehen" pose="halten" k={ease(t, A("Bein") - 0.2, A("Bein") + 0.2)} gefuehl="traurig" blick={1} />
      <Figur t={t} x={760 - 200 * lauf} y={BODEN} s={0.68} look="kind" pose={lauf > 0 && lauf < 1 ? "gehen" : "halten"} gefuehl="traurig" richtung={-1} blick={-1} />
    </Bild>
  );
};

// 3) Flughafen: die Mutter umarmt dich, flüstert
const Flughafen: React.FC<{ t: number }> = ({ t }) => {
  const aF = A("fest"), aH = A("hingehst");
  const w = wackeln(t, aF, 6, 0.4);
  const kam = t > aH ? { a: aH, dauer: 0.4, zoom: 1.5, x: 180, y: -280 } : t > aF ? { a: aF, dauer: 0.35, zoom: 1.3, x: 60, y: -180 } : { a: S3, dauer: 0.6, zoom: 1.05, x: 0, y: 0 };
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x}px, ${w.y}px)` }}>
      <Bild t={t} kulisse="flughafen" kamera={kam}>
        <g transform={`translate(160 ${BODEN})`}><Koffer s={1} /></g>
        <Figur t={t} x={430} y={BODEN} s={1.1} look="du" pose={t > A("umarmt") ? "halten" : "stehen"} gefuehl={t > aH ? "zweifel" : "traurig"} blick={1} />
        <Figur t={t} x={t > A("umarmt") ? 600 : 720} y={BODEN} s={1.0} look="oma" pose={t > A("umarmt") ? "halten" : "stehen"} gefuehl="traurig" richtung={-1} spricht={t > A("Pass") && t < aH + 0.4} />
        <Figur t={t} x={880} y={BODEN} s={0.66} look="kind" pose="stehen" gefuehl="traurig" richtung={-1} />
      </Bild>
      <Laut t={t} a={aF} b={aF + 0.6} text="DRÜCK" x={760} y={560} size={90} />
      <Sprechblase t={t} a={A("Pass")} b={S4 - 0.1} x={760} y={620} text="Pass auf dich auf. Da, wo du hingehst …" breite={560} links art="fluestern" />
    </div>
  );
};

// 4) Keine Straßen, keine Bäume, keine Kinder
const Keine: React.FC<{ t: number }> = ({ t }) => {
  const dinge = [
    { w: "Straßen", y: 330, el: <g><rect x={-170} y={-40} width={340} height={80} fill="#5c5f66" stroke={C.ink} strokeWidth={6} />{[-120, -20, 80].map((x) => <rect key={x} x={x} y={-6} width={50} height={12} fill="#fff" />)}</g> },
    { w: "Bäume", y: 640, el: <g transform="translate(0 110) scale(0.42)"><Baum x={0} y={0} t={t} /></g> },
    { w: "Kinder", y: 960, el: <g transform="translate(0 130) scale(0.4)"><Figur t={t} x={-60} y={0} look="kind" pose="jubeln" gefuehl="lachen" /><Figur t={t} x={80} y={0} look="kind" pose="winken" gefuehl="froh" richtung={-1} /></g> },
  ];
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "#dfeefa" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <Schnee t={t} dicht={40} />
        {dinge.map((d, i) => {
          const a = A(d.w), ein = i === 0 ? S4 : a - 0.15, p = pop(t, ein, 210, 12), x = ease(t, a + 0.25, a + 0.45);
          return t < ein ? null : (
            <g key={i} transform={`translate(540 ${d.y + 120}) scale(${p})`}>
              <rect x={-230} y={-140} width={460} height={280} rx={30} fill="#fff" stroke={C.ink} strokeWidth={7} />
              {d.el}
              <g opacity={x}><path d={`M-150 -100 L ${-150 + 300 * x} ${-100 + 200 * x} M 150 -100 L ${150 - 300 * x} ${-100 + 200 * x}`} stroke={C.red} strokeWidth={26} strokeLinecap="round" /></g>
            </g>
          );
        })}
      </svg>
    </>
  );
};

// 5+6) Eis, das letzte Flugzeug fliegt weg, Polarnacht
const Eis: React.FC<{ t: number }> = ({ t }) => {
  const aF = A("Flugzeug"), aSo = A("Sonne"), aU = A("unter");
  const flug = ease(t, aF, A("ab") + 0.3);
  const nacht = ease(t, aU, aU + 1.2);
  const kam = t > aSo ? { a: aSo, dauer: 0.5, zoom: 1.0, x: 0, y: 0 } : t > aF ? { a: aF, dauer: 0.5, zoom: 1.12, x: -60, y: 120 } : { a: S5, dauer: 1.2, zoom: 1.25, x: 0, y: -80 };
  return (
    <>
      <Bild t={t} kulisse={nacht > 0.5 ? "polarnacht" : "eis"} kamera={kam}>
        {nacht <= 0.5 && <circle cx={860} cy={240 + 560 * ease(t, aSo, aU + 0.8)} r={70} fill="#ffb347" stroke={C.ink} strokeWidth={6} />}
        {t > aF - 0.2 && <g transform={`translate(${380 + 700 * flug} ${700 - 520 * flug}) scale(${0.7 - 0.45 * flug}) rotate(${-12})`}><Flugzeug /></g>}
        <g transform={`translate(250 ${BODEN})`}><Koffer s={0.7} /></g>
        <Figur t={t} x={420} y={BODEN} s={0.95} look="du" pose={t > aF + 0.3 && t < aSo ? "winken" : "stehen"} gefuehl={t > aF ? "traurig" : "zweifel"} blick={1} />
        <Schnee t={t} dicht={nacht > 0.5 ? 30 : 50} />
        <Dunkel staerke={0.45 * nacht} licht={[{ x: 420, y: 1050, r: 360 }]} id="nacht" />
      </Bild>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", transform: `scale(${pop(t, A("monatelang"), 220, 12)})`, opacity: t < A("monatelang") || t > aSo ? 0 : 1 }}>
        <Chip text="MONATELANG KEIN FLUG" bg={C.red} size={56} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", transform: `scale(${pop(t, A("wochenlang"), 220, 12)})`, opacity: t < A("wochenlang") ? 0 : 1 }}>
        <Chip text="WOCHENLANG DUNKEL" bg="#2a3a62" size={56} /></div>
    </>
  );
};

// 7) „Kommst du wieder?!“ – der Kalender
const Kalender1: React.FC<{ t: number }> = ({ t }) => {
  const aK = A("Kalender"), aD = A("durchstreichen"), aV = A("Versprochen");
  const kal = pop(t, aK, 200, 12);
  const kam = t > aK ? { a: aK, dauer: 0.4, zoom: 1.0, x: 0, y: 0 } : t > A("kniest") ? { a: A("kniest"), dauer: 0.4, zoom: 1.3, x: -40, y: -200 } : { a: S7, dauer: 0.3, zoom: 1.45, x: -160, y: -300 };
  return (
    <>
      <Bild t={t} kulisse="flughafen" kamera={kam}>
        <Figur t={t} x={400} y={BODEN + (t > A("kniest") ? 120 : 0)} s={1.1} look="du" pose={t > aK ? "zeigen" : "halten"} gefuehl={t > aV ? "froh" : "traurig"} blick={1} />
        <Figur t={t} x={680} y={BODEN} s={0.7} look="kind" pose={t > aV + 0.3 ? "jubeln" : "stehen"} gefuehl={t > aV + 0.3 ? "froh" : "traurig"} richtung={-1} spricht={t < A("Du", { ab: S7 }) || (t > aV && t < aV + 0.6)} />
      </Bild>
      <Sprechblase t={t} a={A("Kommst")} b={A("kniest")} x={720} y={600} text="Kommst du wieder?!" breite={520} links art="rufen" />
      {t > aK - 0.05 && <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform={`translate(540 580) scale(${0.85 * kal})`}><Kalender durch={t > aD + 0.2 ? 1 : 0} /></g></svg>}
      <Gross t={t} a={A("Hundertachtzig")} b={aD - 0.1} text="180 KÄSTCHEN" y={140} size={96} />
      <Sprechblase t={t} a={aV + 0.35} b={S8} x={760} y={1080} text="Versprochen!" breite={420} links />
    </>
  );
};

// 8) Dann steigst du ein
const Einsteigen: React.FC<{ t: number }> = ({ t }) => {
  const geh = ease(t, A("steigst"), A("fliegst") - 0.2);
  return (
    <Bild t={t} kulisse="flughafen" kamera={{ a: S8, dauer: 0.4, zoom: 1.1, x: -40, y: -60 }}>
      <Figur t={t} x={600 + 500 * geh} y={BODEN} s={1.05} look="du" pose={geh > 0 && geh < 1 ? "gehen" : "winken"} gefuehl="traurig" />
      <g transform={`translate(${640 + 500 * geh} ${BODEN})`}><Koffer s={0.8} /></g>
      <Figur t={t} x={250} y={BODEN} s={0.7} look="kind" pose="winken" gefuehl="traurig" />
      <Figur t={t} x={120} y={BODEN} s={1.0} look="oma" pose="halten" gefuehl="traurig" />
    </Bild>
  );
};

// 9) Wendung: Antarktis, Forschungsstation
const Antarktis: React.FC<{ t: number }> = ({ t }) => {
  const aA = A("Antarktis"), aF = A("Forschungsstation"), aJ = A("halbes");
  const station = pop(t, aF, 180, 12);
  const kam = t > aJ ? { a: aJ, dauer: 0.4, zoom: 1.12, x: 0, y: -60 } : t > aF ? { a: aF, dauer: 0.5, zoom: 1.0, x: 0, y: 0 } : { a: S9, dauer: 0.8, zoom: 1.2, x: 0, y: 60 };
  const land = ease(t, S9, aA);
  return (
    <>
      <Bild t={t} kulisse="eis" kamera={kam}>
        {t > aF - 0.05 && <g transform={`translate(720 760) scale(${0.95 * station})`}><Station licht={0} /></g>}
        {t < aF && <g transform={`translate(${-200 + 700 * land} ${300 + 300 * land}) scale(0.55) rotate(${8 - 8 * land})`}><Flugzeug /></g>}
        <Figur t={t} x={330} y={BODEN} s={1.05} look="du" pose={t > aJ ? "jubeln" : t > aA ? "zeigen" : "stehen"} gefuehl={t > aA ? "lachen" : "froh"} blick={1} />
        <Schnee t={t} dicht={30} />
      </Bild>
      <Gross t={t} a={aA} text="ANTARKTIS" y={250} size={140} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 440, display: "flex", justifyContent: "center", transform: `scale(${pop(t, aJ, 220, 12)})`, opacity: t < aJ ? 0 : 1 }}>
        <Chip text="EIN HALBES JAHR" bg={C.accent} size={60} /></div>
    </>
  );
};

// 10) 180 Tage später: der Kalender füllt sich
const Zeitsprung: React.FC<{ t: number }> = ({ t }) => {
  const aD = A("durchgestrichen");
  const durch = 1 + 179 * ease(t, S10 + 0.3, aD + 0.3);
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aD, dauer: 0.4, zoom: 1.08, x: 0, y: -40 }}>
        <Figur t={t} x={200} y={BODEN} s={0.8} look="kind" pose={t > aD + 0.3 ? "jubeln" : "zeigen"} gefuehl={t > aD + 0.3 ? "lachen" : "zweifel"} />
        <Figur t={t} x={900} y={BODEN} s={0.95} look="oma" pose="stehen" gefuehl="froh" richtung={-1} />
      </Bild>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform={`translate(560 640) scale(${0.95 * pop(t, S10, 200, 12)})`}><Kalender durch={durch} /></g>
      </svg>
      <Gross t={t} a={A("Tage")} b={S11} text="180 TAGE SPÄTER" y={160} size={90} farbe="#fff" />
    </>
  );
};

// 11) Wiedersehen (Schlussbild = Hook-Bild, jetzt glücklich)
const Wiedersehen: React.FC<{ t: number }> = ({ t }) => {
  const aT = A("Tür", 2), aL = A("lässt");
  const rein = ease(t, aT, aT + 0.9);
  const lauf = ease(t, A("diesmal"), aL);
  const kam = t > FRAGE ? { a: FRAGE, dauer: 0.6, zoom: 1.12, x: 0, y: -60 } : t > aL ? { a: aL, dauer: 0.4, zoom: 1.45, x: 120, y: -260 } : { a: S11, dauer: 0.3, zoom: 1.12, x: 0, y: -60 };
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={kam}>
        <g transform={`translate(${-100 + 290 * rein} ${BODEN})`}><Koffer s={1.1} /></g>
        <Figur t={t} x={-60 + 490 * rein} y={BODEN} s={1.12} look="du" pose={rein < 1 ? "gehen" : t > aL ? "halten" : "jubeln"} gefuehl="lachen" blick={1} />
        <Figur t={t} x={760 - 200 * lauf} y={BODEN} s={0.68} look="kind" pose={lauf > 0 && lauf < 1 ? "gehen" : lauf >= 1 ? "halten" : "jubeln"} gefuehl="lachen" richtung={-1} blick={-1} />
        <Figur t={t} x={900} y={BODEN} s={1.0} look="oma" pose={t > aT + 0.5 ? "winken" : "stehen"} gefuehl="lachen" richtung={-1} />
      </Bild>
      <Sprechblase t={t} a={aT + 0.5} b={FRAGE - 0.1} x={760} y={620} text="Du bist wieder da!" breite={480} links art="rufen" />
      <Gross t={t} a={FRAGE} b={FOLG + 0.3} text="UND DU?" y={330} size={150} />
    </>
  );
};

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, background: "#070b1c" }} />
      <Teil t={t} a={0} b={S2}><Zuhause t={t} /></Teil>
      <Teil t={t} a={S2} b={S3}><Klammern t={t} /></Teil>
      <Teil t={t} a={S3} b={S4}><Flughafen t={t} /></Teil>
      <Teil t={t} a={S4} b={S5}><Keine t={t} /></Teil>
      <Teil t={t} a={S5} b={S7}><Eis t={t} /></Teil>
      <Teil t={t} a={S7} b={S8}><Kalender1 t={t} /></Teil>
      <Teil t={t} a={S8} b={S9}><Einsteigen t={t} /></Teil>
      <Teil t={t} a={S9} b={S10}><Antarktis t={t} /></Teil>
      <Teil t={t} a={S10} b={S11}><Zeitsprung t={t} /></Teil>
      <Teil t={t} a={S11} b={9999}><Wiedersehen t={t} /></Teil>
      <EndCard t={t} a={FOLG} top={1170} />
      <Captions t={t} chunks={CHUNKS} />
    </Stage>
  );
};
