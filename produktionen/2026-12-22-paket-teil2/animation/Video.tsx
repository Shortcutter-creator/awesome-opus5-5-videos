// Serie „Das Paket“ · Teil 2/4: Frau Kessler flüstert eine Warnung, Hausmeister Brandt brüllt, nachts ein Zettel. Zeiten nur über Wortanker.
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { C, Captions, Chip, EndCard, FPS, HEAD, Stage, at, ease, lin, makeChunks, pop, type Voice } from "../../basis/lib";
import { Figur, Sprechblase } from "../../basis/figuren";
import { BODEN, Dunkel, Paket, Schluessel, Szene as Bild } from "../../basis/kulissen";
import { Angst, Fortsetzung, Laut, SerienChip, wackeln } from "../../basis/geschichte";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 1.55) * FPS);

const S2 = A("drehst") - 0.2;
const S3 = A("Mach") - 0.2;
const S4 = A("öffnet") - 0.3;
const S5 = A("Herr") - 0.1;
const S6 = A("Bevor") - 0.1;
const S7 = A("Drei") - 0.2;
const S8 = A("Sie", { ab: A("durchgeschoben") });
const S9 = A("Welcher");
const FOLG = A("Folg");

const Teil: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) =>
  t < a - 0.15 || t > b + 0.15 ? null : <div style={{ position: "absolute", inset: 0, opacity: Math.min(ease(t, a - 0.15, a + 0.1), 1 - ease(t, b, b + 0.15)) }}>{children}</div>;

const Namensschild: React.FC<{ t: number; a: number; b: number; text: string; x: number; y: number }> = ({ t, a, b, text, x, y }) =>
  t < a || t > b ? null : <div style={{ position: "absolute", left: x, top: y, transform: `scale(${pop(t, a, 220, 12)})` }}><Chip text={text} bg={C.ink} size={44} /></div>;

/** Türspion: ein Auge im Kreis. */
const Tuerspion: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  if (t < a || t > b) return null;
  const blink = (t - a) % 2.2 < 0.12 ? 0.15 : 1;
  return (
    <div style={{ position: "absolute", left: 640, top: 330, transform: `scale(${pop(t, a, 200, 12)})` }}>
      <svg width={320} height={320}><circle cx={160} cy={160} r={150} fill="#111" stroke="#c9a14a" strokeWidth={18} />
        <ellipse cx={160} cy={160} rx={110} ry={70 * blink} fill="#fff" stroke={C.ink} strokeWidth={6} />
        {blink > 0.5 && <circle cx={160 + Math.sin(t * 1.5) * 30} cy={160} r={38} fill="#4a7fb5" stroke={C.ink} strokeWidth={6} />}
        {blink > 0.5 && <circle cx={160 + Math.sin(t * 1.5) * 30} cy={160} r={16} fill={C.ink} />}</svg>
    </div>
  );
};

// 1) Rückblick + Licht an + Frau Kessler
const Begegnung: React.FC<{ t: number }> = ({ t }) => {
  const an = t > A("Licht");
  const dreh = t > S2 + 0.3;
  return (
    <>
      <Bild t={t} kulisse="treppenhaus" kamera={{ a: 0, dauer: 3, zoom: 1.12, x: 0, y: -40 }}>
        {!dreh && <g opacity={an ? 0 : 1}><Figur t={t} x={680} y={BODEN} s={1.05} look="schatten" pose="stehen" richtung={-1} /></g>}
        {dreh && <Figur t={t} x={700} y={BODEN} s={0.9} look="oma" pose={an ? "stehen" : "stehen"} gefuehl="zweifel" richtung={-1} blick={-1} />}
        <Figur t={t} x={360} y={BODEN} look="du" pose="halten" gefuehl={an ? "schock" : "schock"} richtung={dreh ? 1 : -1} blick={dreh ? 1 : -1} haelt={<Paket s={0.7} wackel={Math.sin(t * 25) * 2} />} />
        <Dunkel staerke={an ? 0.25 : 0.9} licht={an ? [] : [{ x: 360, y: 760, r: 240 }]} />
      </Bild>
      {!an && [0, 1, 2].map((i) => <Laut key={i} t={t} a={0.3 + i * 0.5} b={0.6 + i * 0.5} text={i % 2 ? "TACK" : "TICK"} x={i % 2 ? 760 : 300} y={480} size={90} />)}
      <Laut t={t} a={A("Licht")} b={A("Licht") + 0.8} text="KLICK" x={540} y={400} size={110} farbe="#fff" />
      <Namensschild t={t} a={A("Kessler")} b={S3} text="Frau Kessler · 2. Stock" x={330} y={300} />
      <Tuerspion t={t} a={A("Türspion") - 0.2} b={S3} />
    </>
  );
};

// 2) Das Flüstern
const Warnung: React.FC<{ t: number }> = ({ t }) => {
  const aI = A("Ich", { ab: S3 }), aW = A("Woher");
  return (
    <>
      <Bild t={t} kulisse="treppenhaus" kamera={{ a: S3, dauer: 0.8, zoom: 1.45, x: 20, y: 300 }}>
        <Figur t={t} x={680} y={BODEN} s={0.9} look="oma" pose={t > aI ? "zeigen" : "halten"} gefuehl="zweifel" richtung={-1} blick={-1} spricht={t < aW || t > aI} />
        <Figur t={t} x={380} y={BODEN} look="du" pose="halten" gefuehl={t > aW && t < aI ? "zweifel" : "schock"} blick={1} spricht={t > aW && t < aI} haelt={<Paket s={0.7} />} />
        <Dunkel staerke={0.35} licht={[{ x: 540, y: 700, r: 520 }]} />
      </Bild>
      <Sprechblase t={t} a={S3 + 0.2} b={aW - 0.1} x={700} y={560} text="Mach es nicht auf. Nicht vor Donnerstag!" breite={540} links art="fluestern" />
      <Sprechblase t={t} a={aW} b={aI - 0.1} x={380} y={560} text="Woher wissen Sie davon?" breite={500} />
      <Sprechblase t={t} a={aI} b={S4} x={700} y={560} text="Er hatte einen Schlüssel zum Haus." breite={540} links art="fluestern" />
      {t > A("Schlüssel") && t < S4 && <div style={{ position: "absolute", left: 300, top: 760, transform: `scale(${pop(t, A("Schlüssel"), 200, 10)})` }}>
        <svg width={460} height={360} style={{ overflow: "visible" }}><g transform="translate(250 120)"><Schluessel s={1.2} text="???" /></g></svg></div>}
    </>
  );
};

// 3) Brandt brüllt von oben, kommt runter, wird blass
const Brandt: React.FC<{ t: number }> = ({ t }) => {
  const aDo = A("donnert"), aWeg = A("weg"), aKo = A("stapft"), aBl = A("blass"), aWo = A("Wo", { ab: aBl });
  const runter = ease(t, aKo, aKo + 1.6);
  const bx = 940 - 220 * runter, by = BODEN - 470 * (1 - runter);
  const w = wackeln(t, A("Kessler", 2), 14, 0.8), w2 = wackeln(t, aWo, 16, 0.8);
  const kam = t > aKo ? { a: aKo, dauer: 1.6, zoom: 1.25, x: -40, y: 160 } : { a: aDo, dauer: 0.5, zoom: 1.3, x: -120, y: 220 };
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x + w2.x}px, ${w.y + w2.y}px)` }}>
        <Bild t={t} kulisse="treppenhaus" kamera={kam}>
          <g opacity={1 - ease(t, aWeg - 0.3, aWeg + 0.1)}><Figur t={t} x={680 - 300 * ease(t, aWeg - 0.3, aWeg + 0.1)} y={BODEN} s={0.9} look="oma" pose="schock" gefuehl="schock" richtung={-1} /></g>
          <Figur t={t} x={bx} y={by} s={0.95} look="hausmeister" pose={runter > 0 && runter < 1 ? "gehen" : t > aWo ? "zeigen" : "huefte"} gefuehl={t > aBl ? "schock" : "wuetend"} richtung={-1}
            spricht={(t > A("Kessler", 2) && t < S5) || t > aWo} />
          <Figur t={t} x={380} y={BODEN} look="du" pose="halten" gefuehl="schock" blick={1} haelt={<Paket s={0.7} />} />
          <Dunkel staerke={0.3} licht={[{ x: 600, y: 700, r: 600 }]} />
        </Bild>
      </div>
      <Sprechblase t={t} a={A("Kessler", 2)} b={S5 - 0.05} x={860} y={540} text="KESSLER! Es ist Mitternacht!" breite={560} links art="rufen" />
      <Namensschild t={t} a={S5} b={aKo} text="Herr Brandt · Hausmeister" x={300} y={300} />
      <Laut t={t} a={aBl} b={aBl + 1} text="!" x={760} y={480} size={160} farbe={C.red} />
      <Sprechblase t={t} a={aWo} b={S6} x={720} y={540} text="Wo haben Sie DAS her?!" breite={520} links art="rufen" />
    </>
  );
};

// 4) Er geht. Nacht. Ein Zettel.
const Geht: React.FC<{ t: number }> = ({ t }) => {
  const weg = ease(t, A("geht", { ab: S6 }), A("geht", { ab: S6 }) + 1.2);
  return (
    <Bild t={t} kulisse="treppenhaus" kamera={{ a: S6, dauer: 2, zoom: 1.1, x: 0, y: 0 }}>
      <Figur t={t} x={720 + 400 * weg} y={BODEN - 300 * weg} s={0.95} look="hausmeister" pose={weg > 0 ? "gehen" : "stehen"} gefuehl="zweifel" richtung={t > A("dreht") ? 1 : -1} />
      <Figur t={t} x={380} y={BODEN} look="du" pose="halten" gefuehl="zweifel" blick={1} haelt={<Paket s={0.7} />} />
      <Dunkel staerke={0.3} licht={[{ x: 600, y: 700, r: 600 }]} />
    </Bild>
  );
};

const Zettel: React.FC<{ t: number }> = ({ t }) => {
  const rein = ease(t, A("raschelt"), A("durchgeschoben") + 0.3);
  const gross = t > S8;
  return (
    <>
      <Bild t={t} kulisse="leer">
        <rect x={0} y={0} width={1080} height={1920} fill="#2a2433" />
        <rect x={0} y={0} width={1080} height={1150} fill="#5a3b22" /><path d="M0 1150 L 1080 1150" stroke="#000" strokeWidth={8} />
        <rect x={0} y={1150} width={1080} height={14} fill="#ffe27a" opacity={0.5} />
        <g transform={`translate(${540} ${1150 + 160 * rein}) rotate(${-8 + 4 * rein})`} opacity={gross ? 0 : 1}><rect x={-150} y={-90} width={300} height={180} rx={6} fill="#fff8e6" stroke="#000" strokeWidth={6} /></g>
        <Dunkel staerke={0.8} licht={[{ x: 540, y: 1250, r: 330 }]} />
      </Bild>
      <div style={{ position: "absolute", right: 48, top: 190 }}><Chip text="03:00" bg={C.ink} size={44} /></div>
      <Laut t={t} a={A("raschelt")} b={A("raschelt") + 1} text="RASCHEL" x={540} y={900} size={90} farbe="#ddd" />
      {gross && <div style={{ position: "absolute", left: 140, top: 520, width: 800, transform: `scale(${pop(t, S8, 180, 12)}) rotate(-4deg)`, background: "#fff8e6",
        border: `8px solid ${C.ink}`, borderRadius: 10, padding: "60px 50px", boxShadow: `14px 14px 0 ${C.ink}`, fontFamily: HEAD, fontWeight: 800, fontSize: 76,
        lineHeight: 1.15, color: C.ink, textAlign: "center" }}>Sie wissen es.<br /><span style={{ color: C.red }}>Pass auf den Schlüssel auf.</span></div>}
    </>
  );
};

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, background: "#070b1c" }} />
      <Teil t={t} a={0} b={S3}><Begegnung t={t} /></Teil>
      <Teil t={t} a={S3} b={S4}><Warnung t={t} /></Teil>
      <Teil t={t} a={S4} b={S6}><Brandt t={t} /></Teil>
      <Teil t={t} a={S6} b={S7}><Geht t={t} /></Teil>
      <Teil t={t} a={S7} b={S9}><Zettel t={t} /></Teil>
      <Angst t={t} a={S8} b={S9} puls={1.5} />
      <Fortsetzung t={t} a={S9} zeile="TEIL 3 · MORGEN 18 UHR" />
      <SerienChip t={t} teil={2} von={4} />
      <EndCard t={t} a={FOLG} top={1170} />
      <Captions t={t} chunks={CHUNKS} />
    </Stage>
  );
};
