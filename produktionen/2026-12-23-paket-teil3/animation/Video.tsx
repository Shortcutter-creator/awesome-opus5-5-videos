// Serie „Das Paket“ · Teil 3/4: Schritte über dir, die Dachbodentür, Stimmen, Flucht. Zeiten nur über Wortanker.
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { C, Captions, Chip, EndCard, FPS, Stage, Stamp, at, ease, makeChunks, pop, type Voice } from "../../basis/lib";
import { Figur, Sprechblase } from "../../basis/figuren";
import { BODEN, Dunkel, Handy, Paket, Szene as Bild } from "../../basis/kulissen";
import { Angst, Fortsetzung, Laut, SerienChip, wackeln } from "../../basis/geschichte";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 1.55) * FPS);

const S2 = A("Aber") - 0.1;
const S3 = A("Handy") - 0.1;
const S4 = A("Stufe") - 0.1;
const S5 = A("Stimmen") - 0.1;
const S6 = A("machst") - 0.4;
const S7 = A("Tür", { ab: A("bleiben") });
const S8 = A("zu", { ab: A("rennst") });
const S9 = A("Morgen");
const FOLG = A("Folg");

const Teil: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) =>
  t < a - 0.15 || t > b + 0.15 ? null : <div style={{ position: "absolute", inset: 0, opacity: Math.min(ease(t, a - 0.15, a + 0.1), 1 - ease(t, b, b + 0.15)) }}>{children}</div>;

// 1) Wach um 3:12, Schritte über dir
const Wach: React.FC<{ t: number }> = ({ t }) => {
  const hoch = t > A("Über");
  return (
    <>
      <Bild t={t} kulisse="schlafzimmer" kamera={hoch ? { a: A("Über"), dauer: 0.6, zoom: 1.35, x: 0, y: 260 } : { a: 0, dauer: 3, zoom: 1.1, x: 50, y: -40 }}>
        <Figur t={t} x={360} y={1190} s={0.9} look="du" pose="sitzen" gefuehl={hoch ? "schock" : "muede"} blick={hoch ? 1 : 0} />
        <g transform="translate(920 1180)"><Paket s={0.55} wackel={Math.sin(t * 20) * 1.5} /></g>
        <Dunkel staerke={0.82} licht={[{ x: 820, y: 400, r: 300 }, { x: 400, y: 800, r: 280 }]} />
      </Bild>
      <div style={{ position: "absolute", right: 48, top: 190 }}><Chip text="03:12" bg={C.ink} size={44} /></div>
      {[0, 1, 2].map((i) => <Laut key={i} t={t} a={0.6 + i * 0.7} b={0.9 + i * 0.7} text={i % 2 ? "tack" : "tick"} x={900} y={1000} size={60} farbe="#ddd" />)}
      {["Schritte"].map((w) => [0, 1, 2].map((i) => <Laut key={i} t={t} a={A(w) + i * 0.4} b={A(w) + i * 0.4 + 0.5} text="TAP" x={300 + i * 230} y={360 + (i % 2) * 40} size={80} farbe="#fff" rot={i % 2 ? 8 : -8} />))}
    </>
  );
};

// 2) Der Dachboden ist seit Jahren zu
const Verschlossen: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Bild t={t} kulisse="dachtuer" kamera={{ a: S2, dauer: 3, zoom: 1.15, x: 0, y: 80 }}>
      <Dunkel staerke={0.75} licht={[{ x: 540, y: 900, r: 380 }]} />
    </Bild>
    <Stamp t={t} a={A("Jahren")} text="SEIT JAHREN ZU" x={540} y={560} size={90} rot={-6} />
  </>
);

// 3) Handy-Licht, Stufe für Stufe, die Tür, Licht darunter
const Aufstieg: React.FC<{ t: number }> = ({ t }) => {
  const stufe = ease(t, S4, A("vorletzte") + 0.3);
  const y = 1700 - 300 * stufe;
  const tuer = t > A("Dachbodentür");
  const spalt = ease(t, A("Licht", { ab: S4 }), A("Licht", { ab: S4 }) + 0.4);
  const w = wackeln(t, A("knarrt"), 8);
  const kam = tuer ? { a: A("Dachbodentür"), dauer: 0.8, zoom: 1.35, x: -60, y: -20 } : { a: S3, dauer: 1, zoom: 1.05, x: 0, y: 0 };
  const lampe = t > A("Taschenlampe") ? (tuer ? { x: 640, y: 930, r: 200 } : { x: 520, y: y - 600, r: 300 }) : { x: 300, y: 600, r: 120 };
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x}px, ${w.y}px)` }}>
        <Bild t={t} kulisse={t < A("Barfuß") + 0.6 ? "treppenhaus" : "dachtuer"} kamera={kam}>
          {t > A("Barfuß") + 0.6 && <rect x={360} y={1236} width={360} height={24} fill="#ffe27a" opacity={spalt} />}
          <Figur t={t} x={t < A("Barfuß") + 0.6 ? 430 : 250} y={t < A("Barfuß") + 0.6 ? BODEN : y} look="du" pose={stufe > 0 && stufe < 1 ? "gehen" : "zeigen"} tempo={0.9}
            gefuehl={t > A("knarrt") ? "schock" : "zweifel"} haelt={<Handy />} />
          <Dunkel staerke={0.88} licht={[lampe, ...(spalt > 0 ? [{ x: 540, y: 1250, r: 200 * spalt }] : [])]} />
        </Bild>
      </div>
      <Laut t={t} a={A("knarrt")} b={A("knarrt") + 0.9} text="KNARR" x={540} y={1100} size={100} />
      {tuer && t > A("Schloss") && t < A("Licht", { ab: S4 }) && <div style={{ position: "absolute", left: 700, top: 700, transform: `scale(${pop(t, A("Schloss"), 220, 12)})` }}><Chip text="neu!" bg={C.red} size={52} /></div>}
    </>
  );
};

// 4) Ohr ans Holz: Stimmen hinter der Tür
const Lauschen: React.FC<{ t: number }> = ({ t }) => {
  const aN = A("Nur", { ab: S5 }), aD = A("Das", { ab: aN });
  return (
    <>
      <Bild t={t} kulisse="dachtuer" kamera={{ a: S5, dauer: 0.8, zoom: 1.45, x: 0, y: -60 }}>
        <rect x={360} y={1236} width={360} height={24} fill="#ffe27a" />
        <Figur t={t} x={300} y={1300} look="du" pose="halten" gefuehl="zweifel" blick={1} />
        <Dunkel staerke={0.85} licht={[{ x: 540, y: 1250, r: 300 }, { x: 330, y: 760, r: 200 }]} />
      </Bild>
      <Sprechblase t={t} a={aN} b={aD - 0.1} x={790} y={900} text="Nur noch ein Tag. Er darf nichts merken!" breite={520} links art="fluestern" />
      {[["Brandt", "Brandt"], ["Kessler", "Frau Kessler"], ["jemand", "???"]].map(([w, txt], i) =>
        t > A(w, { ab: aD }) ? <div key={w} style={{ position: "absolute", left: 160 + i * 270, top: 420 + (i % 2) * 70, transform: `scale(${pop(t, A(w, { ab: aD }), 220, 11)}) rotate(${i % 2 ? 5 : -5}deg)` }}>
          <Chip text={txt} bg={i === 2 ? C.red : C.ink} size={46} /></div> : null)}
    </>
  );
};

// 5) Knarren, Ruf, Tür auf, Flucht
const Flucht: React.FC<{ t: number }> = ({ t }) => {
  const aK = A("knarrt", 2), aW = A("Wer"), aBl = A("blendet");
  const auf = ease(t, S7, S7 + 0.25);
  const rennt = t > A("rennst");
  const w = wackeln(t, aK, 14, 0.5), w2 = wackeln(t, aW, 18, 0.9);
  const blitz = Math.max(0, 1 - Math.abs(t - aBl - 0.1) / 0.5);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x + w2.x}px, ${w.y + w2.y}px)` }}>
        {!rennt ? (
          <Bild t={t} kulisse="dachtuer" kamera={{ a: S6, dauer: 0.6, zoom: 1.2, x: 0, y: -30 }}>
            <rect x={360} y={560} width={360} height={700} fill="#fff6c8" opacity={auf} />
            {auf > 0.2 && <Figur t={t} x={540} y={1260} s={0.95} look="schatten" pose="zeigen" richtung={-1} />}
            <Figur t={t} x={300 - 40 * ease(t, S6, S6 + 0.6)} y={1380} look="du" pose="schock" gefuehl="schock" blick={1} />
            <Dunkel staerke={0.85 * (1 - auf)} licht={[{ x: 540, y: 1250, r: 300 }, { x: 330, y: 760, r: 200 }]} />
          </Bild>
        ) : (
          <Bild t={t} kulisse="treppenhaus">
            <Figur t={t} x={1000 - 700 * ease(t, A("rennst"), S8)} y={BODEN - 400 * (1 - ease(t, A("rennst"), S8))} look="du" pose="gehen" tempo={3.5} gefuehl="schock" richtung={-1} />
            <Dunkel staerke={0.8} licht={[{ x: 700, y: 700, r: 420 }]} />
          </Bild>
        )}
      </div>
      <Laut t={t} a={aK} b={aK + 0.7} text="KNARR!" x={420} y={1080} size={120} farbe={C.red} />
      <Sprechblase t={t} a={aW} b={S7 + 0.4} x={600} y={720} text="WER IST DA?! Stehen bleiben!" breite={560} links art="rufen" />
      <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: blitz, pointerEvents: "none" }} />
    </>
  );
};

// 6) Tür zu, Herz rast, jemand ruft deinen Namen
const Drinnen: React.FC<{ t: number }> = ({ t }) => {
  const aNa = A("Namen");
  const w = wackeln(t, S8, 16, 0.5);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x}px, ${w.y}px)` }}>
        <Bild t={t} kulisse="leer" kamera={{ a: A("Sie", { ab: aNa }), dauer: 1.5, zoom: 1.6, x: 0, y: 420 }}>
          <rect x={0} y={0} width={1080} height={1920} fill="#2f2a3a" />
          <rect x={300} y={360} width={480} height={900} rx={10} fill="#7a4e2d" stroke="#000" strokeWidth={8} />
          <circle cx={720} cy={820} r={22} fill="#d9c28a" stroke="#000" strokeWidth={6} />
          <Figur t={t} x={540} y={BODEN} look="du" pose="schock" gefuehl="schock" blick={t > aNa ? -1 : 0} />
          <Dunkel staerke={0.75} licht={[{ x: 540, y: 760, r: 340 }]} />
        </Bild>
      </div>
      <Laut t={t} a={S8} b={S8 + 0.7} text="RUMMS" x={540} y={420} size={120} farbe="#fff" />
      <Sprechblase t={t} a={aNa} b={S9 - 0.2} x={300} y={520} text="DEIN NAME!" breite={420} art="rufen" />
    </>
  );
};

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, background: "#070b1c" }} />
      <Teil t={t} a={0} b={S2}><Wach t={t} /></Teil>
      <Teil t={t} a={S2} b={S3}><Verschlossen t={t} /></Teil>
      <Teil t={t} a={S3} b={S5}><Aufstieg t={t} /></Teil>
      <Teil t={t} a={S5} b={S6}><Lauschen t={t} /></Teil>
      <Teil t={t} a={S6} b={S8}><Flucht t={t} /></Teil>
      <Teil t={t} a={S8} b={S9}><Drinnen t={t} /></Teil>
      <Angst t={t} a={S8} b={S9} puls={2.2} />
      <Fortsetzung t={t} a={S9} frage="24." zeile="FINALE · MORGEN 18 UHR" />
      <SerienChip t={t} teil={3} von={4} />
      <EndCard t={t} a={FOLG} top={1170} />
      <Captions t={t} chunks={CHUNKS} />
    </Stage>
  );
};
