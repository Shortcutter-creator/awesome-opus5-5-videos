// Serie „Das Paket“ · Teil 4/4 (Finale): Wecker, Schlüssel, Dachboden – Überraschungsfeier des ganzen Hauses. Zeiten nur über Wortanker.
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { C, Captions, Chip, EndCard, FPS, HEAD, Stage, at, ease, makeChunks, pop, type Voice } from "../../basis/lib";
import { Figur, Sprechblase } from "../../basis/figuren";
import { BODEN, Dunkel, Festtafel, Lichterkette, Muetze, Paket, Schluessel, Szene as Bild, Wecker } from "../../basis/kulissen";
import { Laut, SerienChip, wackeln } from "../../basis/geschichte";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 1.55) * FPS);

const S2 = A("Drei") - 0.1;
const S3 = A("Darunter") - 0.1;
const S4 = A("steigst") - 0.3;
const S5 = A("Überraschung") - 0.1;
const S6 = A("Frau") - 0.1;
const S7 = A("Manchmal");
const FOLG = A("Folg");

const Teil: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) =>
  t < a - 0.15 || t > b + 0.15 ? null : <div style={{ position: "absolute", inset: 0, opacity: Math.min(ease(t, a - 0.15, a + 0.1), 1 - ease(t, b, b + 0.15)) }}>{children}</div>;

const FARBEN = [C.red, C.yellow, C.green, "#7fd3ff", "#ff9ec4", "#fff"];
const Konfetti: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  if (t < a) return null;
  const d = t - a;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: 70 }, (_, i) => {
        const x = (i * 157) % 1080, v = 260 + ((i * 37) % 200), y = -80 + d * v - (i % 9) * 60;
        if (y > 2000) return null;
        return <div key={i} style={{ position: "absolute", left: x + Math.sin(d * 3 + i) * 40, top: y, width: 18, height: 30, background: FARBEN[i % FARBEN.length],
          transform: `rotate(${d * 300 + i * 40}deg)`, border: `3px solid ${C.ink}` }} />;
      })}
    </div>
  );
};

// 1) 24.12., 18 Uhr: das Paket wird geöffnet
const Oeffnen: React.FC<{ t: number }> = ({ t }) => {
  const aR = A("reißt"), aDr = A("Drinnen"), aKl = A("klingelt");
  const offen = ease(t, aR + 0.2, aR + 0.7);
  const wecker = ease(t, aDr, aDr + 0.6);
  const w = wackeln(t, aKl, 16, 1.6);
  const nah = t > S2;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x}px, ${w.y}px)` }}>
        <Bild t={t} kulisse="weihnachten" kamera={nah ? { a: S2, dauer: 0.8, zoom: 1.4, x: -160, y: -320 } : { a: 0, dauer: 3, zoom: 1.08, x: 0, y: 0 }}>
          <Figur t={t} x={300} y={BODEN} look="du" pose={t > aR ? "schock" : "denken"} gefuehl={t > aKl ? "schock" : "zweifel"} blick={1} />
          <g transform={`translate(660 ${1200 - 330 * wecker}) scale(${0.9 + 0.5 * wecker})`} opacity={wecker}><Wecker t={t} klingelt={t > aKl ? 1 : 0} /></g>
          <g transform="translate(660 1200)"><Paket s={1.05} offen={offen} wackel={t < aR ? Math.sin(t * 20) * 1.5 : 0} /></g>
          <Dunkel staerke={0.35} licht={[{ x: 540, y: 1000, r: 600 }]} />
        </Bild>
      </div>
      {!nah && <div style={{ position: "absolute", right: 48, top: 190, transform: `scale(${pop(t, 0.2, 220, 12)})` }}><Chip text="24.12. · 18:00" bg={C.red} size={44} /></div>}
      <Laut t={t} a={aR} b={aR + 0.8} text="RATSCH" x={760} y={700} size={100} />
      <Laut t={t} a={aKl} b={S3} text="RRRRING!" x={540} y={460} size={130} farbe={C.yellow} rot={Math.sin(t * 40) * 4} />
    </>
  );
};

// 2) Der Schlüssel
const Schluessel1: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Bild t={t} kulisse="leer">
      <rect x={0} y={0} width={1080} height={1920} fill="#2a2433" />
      <g transform={`translate(600 820) scale(${2.4 * pop(t, S3 + 0.2, 180, 11)}) rotate(${Math.sin(t * 2) * 4})`}><Schluessel /></g>
      <Dunkel staerke={0.5} licht={[{ x: 540, y: 900, r: 600 }]} />
    </Bild>
  </>
);

// 3) Die Treppe hoch, Tür auf
const Treppe: React.FC<{ t: number }> = ({ t }) => {
  const aAuf = A("auf", { ab: A("drückst") });
  const stufe = ease(t, S4, A("knarrt") + 0.2);
  const blitz = Math.max(0, 1 - Math.abs(t - aAuf - 0.15) / 0.4);
  return (
    <>
      <Bild t={t} kulisse="dachtuer" kamera={t > A("passt") ? { a: A("passt"), dauer: 0.6, zoom: 1.4, x: -80, y: -40 } : { a: S4, dauer: 2, zoom: 1.05, x: 0, y: 0 }}>
        <rect x={360} y={1236} width={360} height={24} fill="#ffe27a" />
        <Figur t={t} x={260 + 60 * stufe} y={1700 - 320 * stufe} look="du" pose={stufe > 0 && stufe < 1 ? "gehen" : "zeigen"} tempo={0.9} gefuehl="zweifel" blick={1} />
        <Dunkel staerke={0.8} licht={[{ x: 540, y: 1250, r: 260 }, { x: 640, y: 920, r: 160 }]} />
      </Bild>
      <Laut t={t} a={A("knarrt")} b={A("knarrt") + 0.8} text="knarr" x={420} y={1050} size={90} />
      <div style={{ position: "absolute", inset: 0, background: "#fff6c8", opacity: blitz, pointerEvents: "none" }} />
    </>
  );
};

// 4) Überraschung!
const Fest: React.FC<{ t: number }> = ({ t }) => {
  const aBr = A("Brandt"), aMu = A("Weihnachtsmütze"), aNeu = A("neu");
  const kam = t > aNeu ? { a: aNeu, dauer: 0.6, zoom: 1.5, x: -260, y: 200 }
    : t > aBr ? { a: aBr, dauer: 0.6, zoom: 1.7, x: -360, y: 330 }
      : t > A("Haus") ? { a: A("Haus"), dauer: 0.6, zoom: 1, x: 0, y: 0 }
        : t > A("Tisch") ? { a: A("Tisch"), dauer: 0.6, zoom: 1.25, x: 0, y: -160 }
          : t > A("Lichterketten") ? { a: A("Lichterketten"), dauer: 0.6, zoom: 1.45, x: 0, y: 380 } : undefined;
  const jubel = t < A("Lichterketten") + 0.5;
  return (
    <>
      <Bild t={t} kulisse="dachboden" kamera={kam}>
        <Lichterkette t={t} y={460} an={ease(t, S5, S5 + 1.2)} />
        <Figur t={t} x={150} y={BODEN} s={0.8} look="freundin" pose={jubel ? "jubeln" : "stehen"} gefuehl="lachen" />
        <Figur t={t} x={330} y={BODEN} s={0.85} look="oma" pose={jubel ? "winken" : "stehen"} gefuehl="lachen" />
        <Figur t={t} x={560} y={BODEN} s={0.6} look="kind" pose="jubeln" gefuehl="lachen" />
        <Figur t={t} x={760} y={BODEN} s={0.85} look="kumpel" pose={jubel ? "jubeln" : "stehen"} gefuehl="lachen" richtung={-1} />
        <Figur t={t} x={930} y={BODEN} s={0.9} look="hausmeister" pose={t > aNeu ? "zeigen" : jubel ? "jubeln" : "huefte"} gefuehl="lachen" richtung={-1} spricht={t > aNeu} />
        {t > aMu - 0.05 && <g transform={`translate(930 ${BODEN - 655 * 0.9}) scale(${pop(t, aMu, 240, 10)})`}><Muetze x={0} y={0} s={0.9} /></g>}
        <Festtafel t={t} y={1130} />
      </Bild>
      <Konfetti t={t} a={S5} />
      <Sprechblase t={t} a={aNeu} b={S6} x={760} y={540} text="An Weihnachten bleibt hier keiner allein!" breite={560} links />
    </>
  );
};

// 5) Frau Kessler flüstert, Schluss
const Kessler: React.FC<{ t: number }> = ({ t }) => {
  const aIch = A("Ich", { ab: S6 });
  const schluss = t > S7;
  return (
    <>
      <Bild t={t} kulisse="dachboden" kamera={schluss ? { a: S7, dauer: 1.5, zoom: 1, x: 0, y: 0 } : { a: S6, dauer: 0.7, zoom: 1.45, x: 120, y: 330 }}>
        <Lichterkette t={t} y={460} />
        <Figur t={t} x={680} y={BODEN} s={0.88} look="oma" pose={schluss ? "winken" : "halten"} gefuehl="lachen" richtung={-1} spricht={t > aIch && !schluss} blick={-1} />
        <Figur t={t} x={380} y={BODEN} look="du" pose={schluss ? "jubeln" : "stehen"} gefuehl={schluss ? "lachen" : "froh"} blick={1} />
        {schluss && <Figur t={t} x={940} y={BODEN} s={0.85} look="hausmeister" pose="winken" gefuehl="lachen" richtung={-1} />}
        {schluss && <Muetze x={940} y={BODEN - 655 * 0.85} s={0.85} />}
        <Festtafel t={t} y={1130} />
      </Bild>
      <Sprechblase t={t} a={aIch} b={S7 - 0.1} x={680} y={560} text="Nicht vor dem 24. – hab ich doch gesagt!" breite={540} links art="fluestern" />
      {t > S7 && <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", transform: `scale(${pop(t, S7, 180, 12)})` }}>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 130, color: C.yellow, WebkitTextStroke: `8px ${C.ink}`, paintOrder: "stroke" }}>ENDE</div></div>}
    </>
  );
};

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, background: "#070b1c" }} />
      <Teil t={t} a={0} b={S3}><Oeffnen t={t} /></Teil>
      <Teil t={t} a={S3} b={S4}><Schluessel1 t={t} /></Teil>
      <Teil t={t} a={S4} b={S5}><Treppe t={t} /></Teil>
      <Teil t={t} a={S5} b={S6}><Fest t={t} /></Teil>
      <Teil t={t} a={S6} b={9999}><Kessler t={t} /></Teil>
      <SerienChip t={t} teil={4} von={4} />
      <EndCard t={t} a={FOLG} top={1170} />
      <Captions t={t} chunks={CHUNKS} />
    </Stage>
  );
};
