// Serie „Das Paket“ · Teil 1/4: Paket ohne Absender, es tickt, Licht aus, Schritte, eine Stimme hinter dir. Zeiten nur über Wortanker.
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { C, Captions, Chip, EndCard, FPS, Stage, Stamp, at, ease, lin, makeChunks, type Voice } from "../../basis/lib";
import { Figur, Sprechblase } from "../../basis/figuren";
import { BODEN, Dunkel, Handy, Paket, Szene as Bild } from "../../basis/kulissen";
import { Angst, Fortsetzung, Laut, SerienChip, wackeln } from "../../basis/geschichte";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 1.55) * FPS);

const S2 = A("Darauf");
const S3 = A("Montag") - 0.6;
const S4 = A("hebst") - 0.2;
const S5 = A("hältst") - 0.2;
const S6 = A("Klick");
const S7 = A("Unten");
const S8 = A("Keine");
const S9 = A("Dann", { ab: S8 });
const S10 = A("Und", { ab: S9 });
const S11 = A("Wer", { ab: S10 });
const FOLG = A("Folg");

const Teil: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) =>
  t < a - 0.15 || t > b + 0.15 ? null : <div style={{ position: "absolute", inset: 0, opacity: Math.min(ease(t, a - 0.15, a + 0.1), 1 - ease(t, b, b + 0.15)) }}>{children}</div>;

// Hook: Kamera fährt auf das Paket vor der Tür
const Hook: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Bild t={t} kulisse="treppenhaus" kamera={{ a: 0.2, dauer: 2.4, zoom: 1.6, x: 320, y: -420 }}>
      <g transform="translate(250 1205)"><Paket s={0.75} wackel={Math.sin(t * 3) * 1.5} /></g>
      <Dunkel staerke={0.62} licht={[{ x: 540, y: 220, r: 520 }, { x: 250, y: 1180, r: 260 }]} />
    </Bild>
    <Stamp t={t} a={A("Absender")} text="KEIN ABSENDER" x={540} y={560} size={92} rot={-7} />
  </>
);

// Nahaufnahme: die Aufschrift
const Aufschrift: React.FC<{ t: number }> = ({ t }) => {
  const aN = A("Nicht");
  const k = t > aN ? 1 + 0.08 * Math.max(0, 1 - (t - aN) / 0.4) : 1;
  return (
    <Bild t={t} kulisse="leer">
      <rect x={0} y={0} width={1080} height={1920} fill="#1a1626" />
      <g transform={`translate(540 820) scale(${2.5 * k}) rotate(${-3 + Math.sin(t * 1.5)})`}><Paket /></g>
      <Dunkel staerke={0.5} licht={[{ x: 540, y: 820, r: 620 }]} />
    </Bild>
  );
};

// Treppenhaus: du kommst an, hebst das Paket, hältst es ans Ohr
const Ankunft: React.FC<{ t: number }> = ({ t }) => {
  const geht = ease(t, S3, S3 + 1.6);
  const x = 0 + 430 * geht;
  const hebt = t > S4, ohr = t > S5, tickt = t > A("tickt");
  const kam = ohr ? { a: S5, dauer: 0.8, zoom: 1.9, x: 210, y: 420 } : { a: S3 + 0.5, dauer: 4, zoom: 1.12, x: 40, y: -60 };
  return (
    <>
      <Bild t={t} kulisse="treppenhaus" kamera={kam}>
        {!hebt && <g transform="translate(250 1205)"><Paket s={0.75} /></g>}
        <Figur t={t} x={x} y={BODEN} look="du" pose={geht < 1 ? "gehen" : ohr ? "handy" : hebt ? "halten" : "stehen"}
          gefuehl={tickt ? "schock" : hebt ? "zweifel" : "neutral"} blick={ohr ? -1 : 0}
          haelt={hebt ? <Paket s={ohr ? 0.42 : 0.7} wackel={tickt ? Math.sin(t * 25) * 3 : 0} /> : undefined} />
        <Dunkel staerke={0.58} licht={[{ x: 540, y: 220, r: 560 }, { x: 430, y: 800, r: 380 }]} />
      </Bild>
      {t < S4 && <div style={{ position: "absolute", right: 48, top: 190 }}><Chip text="Mo · 23:58" bg={C.ink} size={44} /></div>}
      {t > A("schwerer") && t < S5 && <Laut t={t} a={A("schwerer")} text="UFF" x={720} y={620} size={90} farbe="#fff" />}
      {tickt && [0, 1, 2, 3, 4, 5].map((i) => <Laut key={i} t={t} a={A("tickt") + i * 0.5} b={A("tickt") + i * 0.5 + 0.35} text={i % 2 ? "TACK" : "TICK"} x={i % 2 ? 790 : 300} y={520} size={100} rot={i % 2 ? 8 : -8} />)}
    </>
  );
};

// Licht aus, Schritte, Rufen, Stille
const Dunkelheit: React.FC<{ t: number }> = ({ t }) => {
  const aus = ease(t, S6 + 0.25, S6 + 0.35);
  const aH = A("Hallo"), lampe = t > aH && t < S9;
  const schatten = t > A("Schritte") && t < aH;
  const sx = 1060 - 120 * lin(t, A("Schritte"), aH);
  const w = wackeln(t, aH, 10);
  const kam = t > S8 ? { a: S8, dauer: S9 - S8, zoom: 1.5, x: 160, y: 300 } : t > S7 ? { a: S7, dauer: 1.2, zoom: 1.35, x: -160, y: 0 } : undefined;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x}px, ${w.y}px)` }}>
        <Bild t={t} kulisse="treppenhaus" kamera={kam}>
          {schatten && <Figur t={t} x={sx} y={BODEN + 60} s={0.95} look="schatten" pose="gehen" tempo={0.7} richtung={-1} />}
          <Figur t={t} x={430} y={BODEN} look="du" pose={lampe ? "zeigen" : "halten"} gefuehl="schock" spricht={t > aH && t < S8} blick={1}
            haelt={lampe ? <Handy /> : <Paket s={0.7} />} />
          <Dunkel staerke={0.58 + 0.36 * aus} licht={lampe ? [{ x: 820, y: 860, r: 300 }, { x: 430, y: 760, r: 180 }] : [{ x: 430, y: 760, r: 230 }]} />
        </Bild>
      </div>
      <Laut t={t} a={S6} b={S6 + 0.8} text="KLICK" x={540} y={420} size={120} farbe="#fff" />
      <Laut t={t} a={A("knarrt")} b={A("knarrt") + 1} text="KNARR" x={760} y={1060} size={96} />
      {["Schritte", "Langsam", "hoch"].map((wort, i) => <Laut key={wort} t={t} a={A(wort)} b={A(wort) + 0.6} text="TAP" x={900 - i * 70} y={1180 - i * 90} size={70} farbe="#ddd" rot={10} />)}
      <Sprechblase t={t} a={aH} b={S8 - 0.1} x={460} y={600} text="Hallo?! Wer ist da?!" breite={560} art="rufen" />
    </>
  );
};

// Stille, Herzschlag, jemand steht hinter dir
const Hinter: React.FC<{ t: number }> = ({ t }) => {
  const da = ease(t, A("stehen", { ab: S9 }), A("stehen", { ab: S9 }) + 1.2);
  const nah = t > S10;
  return (
    <>
      <Bild t={t} kulisse="treppenhaus" kamera={nah ? { a: S10, dauer: 1.8, zoom: 2.0, x: 120, y: 520 } : { a: S9, dauer: 0.4, zoom: 1.5, x: 160, y: 300 }}>
        <g opacity={da}><Figur t={t} x={620} y={BODEN} s={1.08} look="schatten" pose="stehen" richtung={-1} blick={-1} /></g>
        <Figur t={t} x={430} y={BODEN} look="du" pose="halten" gefuehl="schock" blick={1} haelt={<Paket s={0.7} wackel={Math.sin(t * 25) * 2} />} />
        <Dunkel staerke={0.9} licht={[{ x: 470, y: 720, r: 260 }]} />
      </Bild>
      <Sprechblase t={t} a={A("Du", { ab: S10 })} x={640} y={470} text="Du hast es also gefunden." breite={520} links art="fluestern" />
    </>
  );
};

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, background: "#070b1c" }} />
      <Teil t={t} a={0} b={S2}><Hook t={t} /></Teil>
      <Teil t={t} a={S2} b={S3}><Aufschrift t={t} /></Teil>
      <Teil t={t} a={S3} b={S6}><Ankunft t={t} /></Teil>
      <Teil t={t} a={S6} b={S9}><Dunkelheit t={t} /></Teil>
      <Teil t={t} a={S9} b={S11}><Hinter t={t} /></Teil>
      <Angst t={t} a={S8} b={S11} puls={1.4} />
      <Fortsetzung t={t} a={S11} zeile="TEIL 2 · MORGEN 18 UHR" />
      <SerienChip t={t} teil={1} von={4} />
      <EndCard t={t} a={FOLG} top={1170} />
      <Captions t={t} chunks={CHUNKS} />
    </Stage>
  );
};
