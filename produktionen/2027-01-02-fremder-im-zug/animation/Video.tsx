// Kurzgeschichte „Der Fremde im Zug“ (Format story): Er kennt deinen Namen, deine Narbe, deinen Hamster – Wendung: dein alter Grundschullehrer.
// Zeiten nur über Wortanker.
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { C, Captions, Chip, EndCard, FPS, HEAD, Stage, at, ease, endOf, makeChunks, pop, type Voice } from "../../basis/lib";
import { BESETZUNG, Figur, Sprechblase, type FigurProps, type Look } from "../../basis/figuren";
import { BODEN, Dunkel, FotoAbzug, Hamster, Hut, Klassenzimmer, KnieGross, Schulhof, Szene as Bild, Wimpel, ZugInnen, ZugTisch, ZugTunnel } from "../../basis/kulissen";
import { Angst, Laut, wackeln } from "../../basis/geschichte";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 1.4) * FPS);

export const LEHRER: Look = { haut: "#e8b896", haare: "#b9b4ac", frisur: "kurz", oberteil: "#8a5f3a", hose: "#3a3f52", schuhe: "#2a2020", brille: true, bart: true };
const LEHRER_JUNG: Look = { ...LEHRER, haare: "#5a3a24" };
const KIND: Look = { ...BESETZUNG.du, muster: "streifen" };

const S2 = A("Du") - 0.1, S3 = A("Ich") - 0.1, S4 = A("rückst") - 0.35, S5 = A("Narbe") - 0.3, S6 = A("Kletterbaum") - 0.55, S7 = A("Dir") - 0.1;
const S8 = A("Hamster") - 0.45, S9 = A("niemand") - 0.75, S10 = A("springst") - 0.2, S11 = A("rast") - 0.25, S12 = A("Licht") - 0.3, S13 = A("flackert") - 0.55;
const S14 = A("Foto") - 0.45, S15 = A("Grundschullehrer") - 1.3, S16 = A("fährt") - 0.25, S17 = A("vergessen") - 0.75, S18 = A("Typisch") - 0.08, S19 = A("welchen") - 0.25;
const FOLG = A("Folg");

const Teil: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) =>
  t < a - 0.12 || t > b + 0.12 ? null : <div style={{ position: "absolute", inset: 0, opacity: ease(t, a - 0.12, a + 0.06) }}>{children}</div>;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>{children}</svg>;

/** Chip mittig auf Höhe y, poppt bei a. */
const Schild: React.FC<{ t: number; a: number; b?: number; text: string; y: number; x?: number; bg?: string; size?: number }> = ({ t, a, b = 999, text, y, x = 540, bg = C.accent, size = 84 }) =>
  t < a || t > b ? null : <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(t, a, 220, 12)})` }}><Chip text={text} bg={bg} size={size} style={{ whiteSpace: "nowrap" }} /></div>;

/** Der Fremde: derselbe Mann, mit Hut; `lupf` hebt den Hut ab, `neig` lehnt ihn vor. */
export const Fremder: React.FC<Partial<FigurProps> & { t: number; x: number; y?: number; s?: number; lupf?: number; neig?: number; hut?: boolean }> = ({ t, x, y = 1440, s = 1.15, lupf = 0, neig = 0, hut = true, ...f }) => (
  <g transform={`rotate(${neig} ${x} ${y})`}><Figur t={t} x={x} y={y} s={s} look={LEHRER} {...f} />
    {hut && <g transform={`translate(${x + 190 * lupf} ${y + (-638 + Math.sin(t * 2.4) * 3 - 250 * lupf) * s}) rotate(${28 * lupf}) scale(${s})`}><Hut /></g>}</g>
);

/** Kind mit Zahnlücke (du, damals). */
const KindDu: React.FC<{ t: number; x: number; y: number; s: number; pose?: FigurProps["pose"]; gefuehl?: FigurProps["gefuehl"] }> = ({ t, x, y, s, pose = "stehen", gefuehl = "lachen" }) => (
  <g><Figur t={t} x={x} y={y} s={s} look={KIND} pose={pose} gefuehl={gefuehl} />
    {gefuehl === "lachen" && <g transform={`translate(${x + 2 * s} ${y + (-514 + Math.sin(t * 2.4) * 3) * s}) scale(${s})`} fill="#fff" stroke={C.ink} strokeWidth={3}><rect x={-24} y={-2} width={17} height={15} rx={3} /><rect x={8} y={-2} width={17} height={15} rx={3} /></g>}</g>
);

type Kam = React.ComponentProps<typeof Bild>["kamera"];
/** Abteil: Fenster zieht vorbei, Figuren sitzen hinter dem Tisch. */
const Abteil: React.FC<{ t: number; id: string; kamera?: Kam; tunnel?: number; dunkel?: number; licht?: { x: number; y: number; r: number }[]; tisch?: boolean; children: React.ReactNode; vorn?: React.ReactNode }> = ({ t, id, kamera, tunnel = 0, dunkel = 0, licht = [], tisch = true, children, vorn }) => (
  <Bild t={t} kulisse="leer" kamera={kamera}>
    <g transform={`translate(0 ${Math.sin(t * 11) * 2.5})`}><ZugInnen weg={t * 520} tunnel={tunnel} />{children}{tisch && <ZugTisch />}</g>
    <Dunkel id={id} staerke={dunkel} licht={licht} />{vorn}
  </Bild>
);

const Zeitung: React.FC = () => (
  <g stroke={C.ink} strokeWidth={7} strokeLinejoin="round"><path d="M0 -240 L 250 -260 L 250 230 L 0 250 L -250 230 L -250 -260 Z" fill="#f3efe4" /><path d="M0 -240 V 250" />
    <rect x={-215} y={-215} width={180} height={50} fill={C.ink} /><rect x={35} y={-205} width={180} height={130} fill="#c9c3b4" strokeWidth={5} />
    {[-130, -95, -60, -25, 10, 45, 80, 115, 150, 185].map((y) => <path key={y} d={`M-215 ${y} H -35 ${y > -50 ? `M 35 ${y + 10} H 215` : ""}`} stroke="#a59e8e" strokeWidth={9} />)}</g>
);

// 1) Hook: die Zeitung sinkt, der Fremde beugt sich zu dir und flüstert
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const aF = A("flüstert") - 0.15, runter = ease(t, 0.12, 0.6), vor = ease(t, aF, aF + 0.35);
  return (
    <>
      <Abteil t={t} id="d1" dunkel={0.42} kamera={{ a: aF, dauer: 0.4, zoom: 1.24, x: 10, y: 60 }} licht={[{ x: 320, y: 790, r: 420 }, { x: 740, y: 790, r: 380 }]}
        vorn={<g transform={`translate(${790 - 20 * vor} ${820 + 700 * runter}) rotate(${4 + 16 * runter})`}><Zeitung /></g>}>
        <Figur t={t} x={310} y={1440} s={1.15} look="du" vonPose="handy" pose="schock" k={ease(t, A("deinen"), A("deinen") + 0.25)} gefuehl={t > A("deinen") ? "schock" : "neutral"} blick={t > aF ? 1 : -0.4} />
        <Fremder t={t} x={790 - 60 * vor} neig={-9 * vor} blick={-1} gefuehl="neutral" spricht={t > aF + 0.1} />
      </Abteil>
      <Laut t={t} a={aF} b={A("deinen") - 0.05} text="PSST" x={760} y={330} size={150} farbe="#bfe9ff" />
      <Sprechblase t={t} a={A("deinen") - 0.02} b={S2 - 0.1} x={760} y={470} text="… dein Name …" breite={560} links art="fluestern" />
      <Angst t={t} a={A("Namen")} b={S2} puls={1.2} />
    </>
  );
};

// 2) Nie gesehen? Fahndungsblick auf den Fremden
const Nie: React.FC<{ t: number }> = ({ t }) => {
  const aN = A("nie"), aG = A("Glaubst");
  return (
    <>
      <Abteil t={t} id="d2" dunkel={0.5} licht={[{ x: 540, y: 760, r: 520 }]} kamera={t > aG - 0.1 ? { a: aG - 0.1, dauer: 0.35, zoom: 1.55, x: 0, y: 150 } : { a: S2, dauer: 0.5, zoom: 1.12, x: 0, y: 40 }}>
        <Fremder t={t} x={540} s={1.3} y={1520} blick={Math.sin(t * 1.6)} gefuehl={t > aG ? "froh" : "neutral"} />
      </Abteil>
      <Schild t={t} a={aN} b={aG - 0.12} text="NIE GESEHEN" y={290} bg={C.red} size={96} />
      {[0, 1, 2].map((i) => <Laut key={i} t={t} a={aG + 0.05 + i * 0.16} b={S3 - 0.1} text="?" x={190 + i * 350} y={360 - (i % 2) * 90} size={230} rot={-14 + i * 14} />)}
    </>
  );
};

// 3) „Ich habe dich sofort erkannt.“
const Erkannt: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Abteil t={t} id="d3" dunkel={0.62} licht={[{ x: 680, y: 780, r: 430 }, { x: 250, y: 790, r: 260 }]} kamera={{ a: A("sofort") - 0.1, dauer: 0.35, zoom: 1.35, x: -60, y: 90 }}>
      <Figur t={t} x={250} y={1440} s={1.15} look="du" pose="schulter" gefuehl="schock" blick={1} />
      <Fremder t={t} x={690} neig={-7} blick={-1} spricht={t < endOf(WD, "erkannt")} gefuehl="neutral" />
    </Abteil>
    <Sprechblase t={t} a={S3 + 0.08} b={S4 - 0.1} x={790} y={470} text="Ich habe dich sofort erkannt." breite={640} links art="fluestern" />
    <Angst t={t} a={A("erkannt")} b={S4} puls={1.4} />
  </>
);

// 4) Du rückst weg, er rückt nach
const Ruecken: React.FC<{ t: number }> = ({ t }) => {
  const a1 = A("Stück"), a2 = A("rückt");
  const d1 = ease(t, a1 - 0.15, a1 + 0.2), d2 = ease(t, a2 - 0.05, a2 + 0.22);
  return (
    <>
      <Abteil t={t} id="d4" dunkel={0.3} licht={[{ x: 400, y: 790, r: 560 }]} kamera={{ a: a2, dauer: 0.3, zoom: 1.2, x: 110, y: 40 }}>
        <Figur t={t} x={420 - 220 * d1} y={1440} s={1.12} look="du" pose="stehen" gefuehl={d2 > 0.5 ? "schock" : "zweifel"} blick={1} />
        <Fremder t={t} x={800 - 290 * d2} s={1.12} blick={-1} gefuehl={d2 > 0.5 ? "froh" : "neutral"} neig={-4 * d2} />
      </Abteil>
      <Laut t={t} a={a1} b={a2 - 0.25} text="RUTSCH" x={350} y={400} size={140} farbe="#fff" />
      <Laut t={t} a={a2} b={S5 - 0.1} text="RUTSCH!" x={650} y={380} size={180} farbe={C.red} rot={7} />
    </>
  );
};

// 5) Die Narbe am Knie
const Narbe: React.FC<{ t: number }> = ({ t }) => {
  const aN = A("Narbe"), aK = A("Knie");
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 42%, #6a7fc4, #141a3c 78%)" }} />
      <Svg><g transform={`translate(${600} ${770}) scale(${0.92 + 0.1 * pop(t, S5, 180, 13) + 0.16 * ease(t, aK - 0.05, aK + 0.3)}) rotate(4)`}><KnieGross narbe={ease(t, aN - 0.05, aN + 0.45)} /></g></Svg>
      <Sprechblase t={t} a={aN} b={S6 - 0.1} x={860} y={440} text="Die Narbe an deinem Knie …" breite={640} links art="fluestern" />
      <Angst t={t} a={S5} b={S6} puls={1.3} farbe="10,10,50" />
    </>
  );
};

// 6) Rückblick: der Kletterbaum
const Baumsturz: React.FC<{ t: number }> = ({ t }) => {
  const aB = A("Kletterbaum") + 0.15, f = Math.pow(Math.max(0, Math.min(1, (t - aB) / 0.42)), 2), unten = t > aB + 0.42, w = wackeln(t, aB + 0.42, 20, 0.4);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x}px, ${w.y}px)` }}>
      <Bild t={t} kulisse="leer" kamera={{ a: aB, dauer: 0.4, zoom: 1.14, x: -50, y: -40 }}>
        <Schulhof />
        <g transform={`rotate(${unten ? 0 : 150 * f} 680 ${560 + 560 * f})`}><KindDu t={t} x={680} y={770 + 510 * f} s={0.78} pose={unten ? "schulter" : f > 0 ? "schock" : "jubeln"} gefuehl={f > 0 ? "schock" : "lachen"} /></g>
        <rect width={1080} height={1920} fill="#c98a3a" opacity={0.16} />
      </Bild>
      <Laut t={t} a={aB - 0.05} b={aB + 0.35} text="KNACKS" x={380} y={560} size={150} />
      <Laut t={t} a={aB + 0.42} b={S7 - 0.05} text="AUA!" x={420} y={980} size={200} farbe={C.red} rot={9} />
    </div>
  );
};

// 7) Dir wird eiskalt: Frost kriecht ins Bild
const Eiskalt: React.FC<{ t: number }> = ({ t }) => {
  const aE = A("eiskalt"), aW = A("Woher"), k = ease(t, aE - 0.15, aE + 0.5), z = Math.sin(t * 60) * 5 * k;
  return (
    <>
      <Abteil t={t} id="d7" dunkel={0.35} licht={[{ x: 540, y: 800, r: 560 }]} kamera={t > aW - 0.1 ? { a: aW - 0.1, dauer: 0.35, zoom: 1.62, x: 0, y: 130 } : { a: S7, dauer: 0.4, zoom: 1.2, x: 0, y: 50 }}>
        <Figur t={t} x={540 + z} y={1480} s={1.25} look={{ ...BESETZUNG.du, haut: k > 0.5 ? "#bcd6ea" : BESETZUNG.du.haut }} pose="schulter" gefuehl="schock" blick={t > aW ? 1 : 0} />
      </Abteil>
      <div style={{ position: "absolute", inset: 0, opacity: k, background: "radial-gradient(ellipse at 50% 45%, rgba(160,220,255,0) 38%, rgba(190,233,255,0.9) 100%)" }} />
      <Svg>{Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 108 - 50} -10 L ${i * 108 + 5} ${(170 + ((i * 67) % 130)) * k} L ${i * 108 + 60} -10 Z`} fill="#e6f7ff" stroke={C.ink} strokeWidth={6} />)}</Svg>
      <Laut t={t} a={aE} b={aW - 0.12} text="BRRR" x={540} y={400} size={190} farbe="#bfe9ff" />
      <Schild t={t} a={aW + 0.1} b={S8 - 0.1} text="WOHER?!" y={380} bg={C.ink} size={120} />
    </>
  );
};

// 8) Der Hamster
const Kruemel: React.FC<{ t: number }> = ({ t }) => {
  const aK = A("Krümel"), p = pop(t, S8, 190, 12);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 42%, #fff1c9, ${C.yellow} 85%)` }} />
      <Svg>
        <g transform={`translate(540 1120) scale(${(0.8 + 0.2 * p) * (1 + 0.1 * ease(t, aK - 0.05, aK + 0.25))})`}>
          <rect x={-400} y={-690} width={800} height={690} rx={40} fill="#fffaf0" stroke={C.ink} strokeWidth={9} /><path d="M-400 -90 H 400 V -30 Q 400 0 360 0 H -360 Q -400 0 -400 -30 Z" fill="#e8c48a" stroke={C.ink} strokeWidth={7} />
          <g transform={`translate(200 -330) rotate(${t * 200})`}><circle r={150} fill="none" stroke="#00a6d6" strokeWidth={22} />{[0, 45, 90, 135].map((w) => <path key={w} d="M-150 0 H 150" stroke="#00a6d6" strokeWidth={9} transform={`rotate(${w})`} />)}</g>
          <g transform={`translate(-90 -50) translate(0 ${-Math.abs(Math.sin(t * 7)) * 22})`}><Hamster s={1.35} t={t} voll={0.5 + 0.5 * Math.sin(t * 9)} /></g>
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-320 + i * 80} -690 V 0`} stroke="#7f8a99" strokeWidth={9} opacity={0.55} />)}
        </g>
      </Svg>
      <Schild t={t} a={aK} b={S9} text="KRÜMEL" y={1190} bg={C.accent} size={130} />
      <Sprechblase t={t} a={S8 + 0.1} b={S9 - 0.1} x={860} y={380} text="Und dein Hamster hieß …" breite={600} links art="fluestern" />
    </>
  );
};

// 9) Das weiß doch niemand!
const Niemand: React.FC<{ t: number }> = ({ t }) => {
  const aN = A("niemand");
  return (
    <>
      <Abteil t={t} id="d9" dunkel={0.45} licht={[{ x: 330, y: 790, r: 480 }, { x: 800, y: 790, r: 260 }]} kamera={{ a: aN - 0.1, dauer: 0.3, zoom: 1.4, x: 190, y: 90 }}>
        <Figur t={t} x={330} y={1440} s={1.15} look="du" vonPose="stehen" pose="schock" k={ease(t, aN - 0.1, aN + 0.15)} gefuehl="schock" blick={1} spricht={t > S9 && t < S10 - 0.3} />
        <Fremder t={t} x={800} blick={-1} gefuehl="froh" />
      </Abteil>
      <Laut t={t} a={aN} b={S10 - 0.05} text="NIEMAND!" x={540} y={330} size={190} farbe={C.red} rot={-5} />
    </>
  );
};

// 10) Du springst auf und willst weg
const Weg: React.FC<{ t: number }> = ({ t }) => {
  const aS = A("springst"), aW = A("weg", { ab: aS }), hoch = pop(t, aS - 0.05, 200, 10), lauf = ease(t, aW - 0.45, aW + 0.35);
  return (
    <>
      <Abteil t={t} id="d10" dunkel={0.25} licht={[{ x: 400, y: 800, r: 620 }]} kamera={{ a: aS, dauer: 0.35, zoom: 1.06, x: 30, y: 10 }}
        vorn={<Figur t={t} x={430 - 330 * lauf} y={1480 - 160 * hoch} s={1.12} look="du" richtung={-1} pose={lauf > 0.02 ? "gehen" : "schock"} tempo={3} gefuehl="schock" blick={-1} />}>
        <Fremder t={t} x={800} blick={-1} gefuehl={lauf > 0.1 ? "zweifel" : "froh"} vonPose="stehen" pose="zeigen" k={lauf} richtung={-1} />
      </Abteil>
      <Laut t={t} a={aS} b={aW - 0.3} text="HOPP!" x={620} y={360} size={170} />
      <Laut t={t} a={aW - 0.2} b={S11 - 0.05} text="NUR WEG!" x={520} y={350} size={160} farbe={C.red} rot={6} />
    </>
  );
};

// 11) Der Zug rast in den Tunnel
const InTunnel: React.FC<{ t: number }> = ({ t }) => {
  const aT = A("Tunnel"), w = wackeln(t, aT, 18, 0.7);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x}px, ${w.y}px)` }}>
      <Bild t={t} kulisse="leer" kamera={{ a: aT - 0.15, dauer: 0.5, zoom: 1.5, x: -270, y: -60 }}><ZugTunnel t={t} k={0.25 + 0.95 * ease(t, S11, aT + 0.55)} /></Bild>
      <Laut t={t} a={A("rast")} b={aT - 0.15} text="WUSCH" x={360} y={620} size={170} farbe="#fff" />
    </div>
  );
};

const Augen: React.FC<{ x: number; y: number; t: number; gross?: number; blick?: number }> = ({ x, y, t, gross = 1, blick = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${gross})`}>{[-1, 1].map((d) => <g key={d}><ellipse cx={d * 48} rx={27} ry={t % 1.9 < 0.1 ? 3 : 32} fill="#fff" />{t % 1.9 >= 0.1 && <circle cx={d * 48 + blick * 12} r={12} fill="#05070f" />}</g>)}</g>
);

// 12) Licht aus: nur noch Augen. „Halt! Hiergeblieben!“
const Finster: React.FC<{ t: number }> = ({ t }) => {
  const aA = A("aus") + 0.05, aH = A("Halt"), aG = A("Hiergeblieben"), aus = t > aA || (t > aA - 0.28 && t < aA - 0.18), w = wackeln(t, aH, 22, 0.9);
  const nah = ease(t, aH - 0.1, aH + 0.15);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x}px, ${w.y}px)` }}>
      <Abteil t={t} id="d12" tunnel={1} tisch={false} dunkel={aus ? 0.965 : 0.35} kamera={{ a: S12, dauer: 0.4, zoom: 1.08, x: 0, y: 20 }}
        vorn={aus ? <><Augen x={250} y={740} t={t} blick={1} gross={1.15} /><Augen x={790 - 160 * nah} y={770} t={t + 0.7} blick={-1} gross={1.1 + 0.75 * nah} /></> : null}>
        <Figur t={t} x={250} y={1390} s={1.15} look="du" pose="schulter" gefuehl="schock" blick={1} />
        <Fremder t={t} x={790} y={1420} blick={-1} gefuehl="neutral" />
      </Abteil>
      <Laut t={t} a={aA} b={aH - 0.15} text="KLACK" x={540} y={380} size={190} farbe="#fff" />
      <Sprechblase t={t} a={aH} b={aG - 0.1} x={800} y={560} text="HALT!" breite={520} links art="rufen" />
      <Sprechblase t={t} a={aG} b={S13 - 0.1} x={860} y={560} text="HIERGEBLIEBEN!" breite={700} links art="rufen" />
      <Angst t={t} a={aA} b={S13} puls={2} />
    </div>
  );
};

// 13) Das Licht flackert: die Hand in der Jacke zieht langsam etwas heraus
const Jackengriff: React.FC<{ t: number }> = ({ t }) => {
  const aF = A("flackert"), aH = A("Hand"), aL = A("Langsam"), k = ease(t, aL, S14 - 0.15);
  const an = t > aF + 0.5 || (Math.sin(t * 47) > 0.1 && t > aF - 0.1);
  return (
    <>
      <Abteil t={t} id="d13" tunnel={1} dunkel={an ? 0.48 : 0.94} licht={an ? [{ x: 560, y: 900, r: 520 }] : []}
        kamera={t > aL ? { a: aL, dauer: 0.8, zoom: 1.9, x: -60, y: -120 } : t > aH - 0.15 ? { a: aH - 0.15, dauer: 0.35, zoom: 1.5, x: -30, y: -40 } : { a: S13, dauer: 0.3, zoom: 1.06, x: 0, y: 0 }}
        vorn={null}>
        <Figur t={t} x={130} y={1440} s={1.1} look="du" pose="schock" gefuehl="schock" blick={1} />
        <Fremder t={t} x={600} s={1.25} y={1510} blick={-1} gefuehl={k > 0.5 ? "froh" : "neutral"} pose="denken" />
        {/* Jackenaufschlag, Gegenstand und Hand */}
        <g transform="translate(570 1010)">
          <g transform={`translate(${-10 - 30 * k} ${70 - 150 * k}) rotate(${-10 - 6 * k})`}><rect x={-62} y={-70} width={124} height={150} rx={6} fill="#fffaf0" stroke={C.ink} strokeWidth={6} /><text y={34} textAnchor="middle" fontSize={92} fontWeight={900} fill={C.red} fontFamily={HEAD}>?</text></g>
          <path d="M-60 20 L 110 -10 L 120 200 L -80 200 Z" fill="#6f4a2b" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          <path d={`M210 120 L ${80 - 20 * k} ${60 - 110 * k}`} stroke={C.ink} strokeWidth={56} strokeLinecap="round" /><path d={`M210 120 L ${80 - 20 * k} ${60 - 110 * k}`} stroke="#8a5f3a" strokeWidth={42} strokeLinecap="round" />
          <circle cx={52 - 20 * k} cy={44 - 116 * k} r={30} fill={LEHRER.haut} stroke={C.ink} strokeWidth={6} />
        </g>
      </Abteil>
      <Laut t={t} a={aF - 0.1} b={aF + 0.4} text="BZZT" x={330} y={330} size={160} farbe="#fff7b0" />
      <Schild t={t} a={A("Jacke")} b={aL - 0.1} text="WAS HAT ER DA?" y={300} bg={C.red} size={88} />
      <Angst t={t} a={aH} b={S14} puls={1.6} />
    </>
  );
};

/** Inhalt des Klassenfotos. */
const Klasse: React.FC = () => (
  <g>
    <Figur t={1} x={-285} y={250} s={0.72} look={LEHRER_JUNG} gefuehl="lachen" />
    {([["kind", -110, 140], ["freundin", 30, 130], ["kumpel", 165, 140], ["verkaeuferin", 300, 135]] as const).map(([l, x, y]) => <Figur key={l} t={1} x={x} y={y} s={0.5} look={{ ...BESETZUNG[l], bart: false }} gefuehl="froh" />)}
    {([["oma", -150, 255], ["chef", 150, 260], ["hausmeister", 310, 255]] as const).map(([l, x, y]) => <Figur key={l} t={1} x={x} y={y} s={0.5} look={{ ...BESETZUNG[l], bart: false, brille: l === "chef", rock: false, frisur: l === "oma" ? "zopf" : l === "chef" ? "kurz" : "locken", haare: l === "oma" ? "#b5532c" : l === "chef" ? "#2a2a2a" : "#e0a63a", oberteil: l === "oma" ? "#00a862" : l === "chef" ? "#ffd23f" : "#00c2ff" }} gefuehl="lachen" />)}
    <KindDu t={1} x={0} y={285} s={0.58} />
  </g>
);

// 14) Ein Foto: die alte Schulklasse, Zoom auf das Kind mit der Zahnlücke
const Foto: React.FC<{ t: number }> = ({ t }) => {
  const aS = A("Schulklasse"), aK = A("Kind"), aD = A("du", { ab: aK }), p = pop(t, S14 + 0.1, 190, 12), z = ease(t, aK - 0.1, aK + 0.4), n = ease(t, A("Zahnlücke") - 0.05, A("Zahnlücke") + 0.3);
  const s = (0.5 + 0.55 * p) * (1 + 0.05 * ease(t, aS - 0.1, aS + 0.2)) + 0.85 * z + 0.75 * n;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 42%, #ffe9a0, ${C.yellow} 85%)` }} />
      <Svg>
        <g transform={`translate(540 ${760 + 55 * z + 10 * n}) rotate(${-5 * (1 - z)}) scale(${s})`}><FotoAbzug titel={z < 0.15 ? "Unsere Klasse" : ""}><Klasse /></FotoAbzug>
          {z < 0.5 && [[-430, 120, -24], [430, 120, 24]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={56} ry={34} transform={`rotate(${r} ${x} ${y})`} fill={LEHRER.haut} stroke={C.ink} strokeWidth={6} />)}</g>
      </Svg>
      <Laut t={t} a={A("Foto")} b={aS - 0.3} text="EIN FOTO!" x={540} y={290} size={160} rot={-4} />
      <Schild t={t} a={A("Zahnlücke")} b={aD - 0.05} text="ZAHNLÜCKE!" y={290} bg={C.ink} size={104} />
      <Schild t={t} a={aD} b={S15} text="DAS BIST DU!" y={290} bg={C.accent} size={116} />
    </>
  );
};

const KONF = [C.accent, C.yellow, "#00c2ff", "#00a862", "#ff8a3d"];
const Konfetti: React.FC<{ t: number; a: number }> = ({ t, a }) => t < a ? null : (
  <Svg>{Array.from({ length: 44 }, (_, i) => { const d = t - a, w = (i * 137.5 * Math.PI) / 180, v = 560 + ((i * 53) % 420); return <rect key={i} x={-14} y={-9} width={28} height={18} fill={KONF[i % 5]} stroke={C.ink} strokeWidth={3} transform={`translate(${540 + Math.cos(w) * v * (1 - Math.exp(-d * 2.4))} ${760 + Math.sin(w) * v * (1 - Math.exp(-d * 2.4)) + 330 * d * d}) rotate(${i * 40 + t * 260})`} />; })}</Svg>
);

// 15) Hut ab: dein alter Grundschullehrer, erst im Zug, dann damals an der Tafel
const Enthuellt: React.FC<{ t: number }> = ({ t }) => {
  const aI = A("dein", { ab: S15 }), aG = A("Grundschullehrer"), lupf = ease(t, aI - 0.1, aI + 0.3);
  return t < aG + 0.28 ? (
    <>
      <Abteil t={t} id="d15" kamera={{ a: aI, dauer: 0.35, zoom: 1.25, x: 0, y: 130 }}>
        <Figur t={t} x={170} y={1440} s={1.05} look="du" pose="schulter" gefuehl="zweifel" blick={1} />
        <Fremder t={t} x={600} s={1.25} y={1510} lupf={lupf} blick={0} gefuehl={lupf > 0.3 ? "lachen" : "froh"} vonPose="stehen" pose="winken" k={lupf} />
      </Abteil>
      <Konfetti t={t} a={aG - 0.1} />
    </>
  ) : (
    <>
      <Bild t={t} kulisse="leer" kamera={{ a: aG + 0.3, dauer: 0.4, zoom: 1.1, x: 0, y: 20 }}>
        <Klassenzimmer><text x={600} y={500} textAnchor="middle" fontSize={120} fontWeight={900} fill="#fff" fontFamily={HEAD}>1 + 1 = 2</text><text x={600} y={640} textAnchor="middle" fontSize={96} fontWeight={800} fill="#ffd23f" fontFamily={HEAD}>A B C</text></Klassenzimmer>
        <Figur t={t} x={270} y={BODEN} s={1.18} look={LEHRER_JUNG} pose="zeigen" gefuehl="lachen" blick={1} />
        <KindDu t={t} x={770} y={BODEN + 30} s={0.78} pose="winken" />
      </Bild>
      <Schild t={t} a={aG + 0.35} b={S16} text="DEIN LEHRER!" y={240} bg={C.green} size={112} />
    </>
  );
};

// 16) Klassentreffen, und du hast es vergessen
const Treffen: React.FC<{ t: number }> = ({ t }) => {
  const aK = A("Klassentreffen"), aV = A("vergessen"), v = t > S17;
  return (
    <>
      {!v ? <Bild t={t} kulisse="leer" kamera={{ a: aK, dauer: 0.4, zoom: 1.08, x: 0, y: 10 }}>
        <Klassenzimmer><text x={540} y={500} textAnchor="middle" fontSize={92} fontWeight={900} fill="#fff" fontFamily={HEAD} opacity={ease(t, aK - 0.1, aK + 0.15)}>KLASSENTREFFEN</text><text x={540} y={660} textAnchor="middle" fontSize={130} fontWeight={900} fill="#ffd23f" fontFamily={HEAD}>HEUTE!</text></Klassenzimmer>
        <Wimpel y={150} />
        {([["freundin", 190], ["kumpel", 430], ["verkaeuferin", 670], ["chef", 900]] as const).map(([l, x], i) => <Figur key={l} t={t + i * 0.4} x={x} y={BODEN + 20 + 400 * (1 - pop(t, aK - 0.25 + i * 0.1, 190, 13))} s={0.9} look={l} pose={i % 2 ? "winken" : "jubeln"} gefuehl="lachen" />)}
      </Bild> : <>
        <Abteil t={t} id="d17" kamera={{ a: aV - 0.05, dauer: 0.3, zoom: 1.45, x: 90, y: 110 }}>
          <Figur t={t} x={430} y={1460} s={1.2} look="du" vonPose="schulter" pose="schock" k={ease(t, aV - 0.1, aV + 0.15)} gefuehl={t > aV ? "zu" : "schock"} duck={0.5 * ease(t, aV, aV + 0.3)} />
          <Fremder t={t} x={850} hut={false} blick={-1} gefuehl="lachen" />
        </Abteil>
        <Laut t={t} a={aV} b={S18 - 0.05} text="UPS!" x={540} y={330} size={250} farbe={C.red} />
      </>}
    </>
  );
};

// 17) „Typisch! Genau wie deine Hausaufgaben!“
const Typisch: React.FC<{ t: number }> = ({ t }) => {
  const aT = A("Typisch"), aH = A("Hausaufgaben"), w = wackeln(t, aT, 14, 0.4), heft = t > aH - 0.15;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x}px, ${w.y}px)` }}>
      <Abteil t={t} id="d18" kamera={{ a: aT, dauer: 0.25, zoom: 1.2, x: -40, y: 70 }}>
        <Figur t={t} x={200} y={1440} s={1.05} look="du" pose="schulter" gefuehl="lachen" blick={1} />
        <Fremder t={t} x={650} hut={false} s={1.25} y={1510} blick={-1} gefuehl="lachen" pose="huefte" spricht={t < endOf(WD, "Hausaufgaben")} />
      </Abteil>
      <Sprechblase t={t} a={aT} b={A("Genau") - 0.05} x={860} y={440} text="TYPISCH!" breite={560} links art="rufen" />
      {heft && <Svg><g transform={`translate(540 720) rotate(${-7}) scale(${1.15 * pop(t, aH - 0.15, 200, 11)})`}>
        <rect x={-270} y={-330} width={540} height={660} rx={14} fill="#fffdf5" stroke={C.ink} strokeWidth={9} /><rect x={-270} y={-330} width={540} height={130} rx={14} fill="#00a6d6" stroke={C.ink} strokeWidth={9} />
        <text y={-240} textAnchor="middle" fontSize={54} fontWeight={900} fill="#fff" fontFamily={HEAD}>HAUSAUFGABEN</text>{[-130, -60, 10, 80, 150, 220].map((y) => <path key={y} d={`M-220 ${y} H 220`} stroke="#b9d3e6" strokeWidth={6} />)}
        <g transform={`rotate(-12) scale(${pop(t, aH + 0.4, 260, 10)})`}><rect x={-215} y={-50} width={430} height={150} rx={16} fill="#fff" stroke={C.red} strokeWidth={14} /><text y={52} textAnchor="middle" fontSize={84} fontWeight={900} fill={C.red} fontFamily={HEAD}>FEHLEN!</text></g>
      </g></Svg>}
    </div>
  );
};

// 18) Abgang: Hook-Bild, jetzt hell und freundlich
const Ende: React.FC<{ t: number }> = ({ t }) => {
  const aL = A("Lehrer", { ab: S19 }), aK = A("Kommentare");
  return (
    <>
      <Abteil t={t} id="d19" kamera={{ a: aL, dauer: 0.4, zoom: 1.08, x: 0, y: 20 }}
        vorn={<g transform={`translate(540 1000) rotate(-3) scale(${0.44 * pop(t, S19 + 0.15, 180, 12)})`}><FotoAbzug id="foto-ende" titel="Unsere Klasse"><Klasse /></FotoAbzug></g>}>
        <Figur t={t} x={270} y={1440} s={1.1} look="du" vonPose="stehen" pose="jubeln" k={ease(t, FOLG - 0.1, FOLG + 0.2)} gefuehl="lachen" blick={1} />
        <Fremder t={t} x={810} s={1.1} blick={-1} gefuehl="lachen" vonPose="stehen" pose="winken" k={ease(t, aK - 0.1, aK + 0.2)} />
      </Abteil>
      <Schild t={t} a={aL} b={aK - 0.1} text="DEIN LEHRER?" y={270} bg={C.ink} size={110} />
      <Schild t={t} a={aK} b={FOLG - 0.05} text="NAME?" y={270} bg={C.accent} size={130} />
    </>
  );
};

const TEILE: [number, React.FC<{ t: number }>][] = [[-1, Hook], [S2, Nie], [S3, Erkannt], [S4, Ruecken], [S5, Narbe], [S6, Baumsturz], [S7, Eiskalt], [S8, Kruemel], [S9, Niemand], [S10, Weg], [S11, InTunnel],
  [S12, Finster], [S13, Jackengriff], [S14, Foto], [S15, Enthuellt], [S16, Treffen], [S18, Typisch], [S19, Ende]];

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, background: "#070b1c" }} />
      {TEILE.map(([a, S], i) => <Teil key={i} t={t} a={a} b={TEILE[i + 1]?.[0] ?? 9999}><S t={t} /></Teil>)}
      <EndCard t={t} a={endOf(WD, "Folg") - 0.1} top={1190} />
      <Captions t={t} chunks={CHUNKS} />
    </Stage>
  );
};
