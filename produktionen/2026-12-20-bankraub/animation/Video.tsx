// Kurzgeschichte „Bankraub“: Im Dunkeln wirkt es wie ein echter Raub, bei „Betrug!“ geht das Licht an – Spieleabend mit der Familie. Zeiten nur über Wortanker.
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import { C, Captions, Chip, EndCard, FPS, HEAD, Stage, at, ease, makeChunks, pop, type Voice } from "../../basis/lib";
import { Figur, Sprechblase } from "../../basis/figuren";
import { BODEN, Dunkel, Festtafel, Geldschein, Szene as Bild } from "../../basis/kulissen";
import { Angst, Laut, wackeln } from "../../basis/geschichte";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 1.55) * FPS);

const S2 = A("Keiner") - 0.1;
const S3 = A("Unter") - 0.1;
const S4 = A("Herz") - 0.3;
const S5 = A("Einer") - 0.1;
const S6 = A("zählt") - 0.4;
const S7 = A("fehlen") - 0.3;
const S8 = A("Blicke") - 0.3;
const S9 = A("schiebst") - 0.3;
const S10 = A("Betrug") - 0.05;
const S11 = A("Richtig") - 0.1;
const S12 = A("ehrlich") - 0.3;
const FOLG = A("Folg");

const ECHT = "#9fd8b0";
const SPIEL = ["#ffc2dc", "#fff1a6", "#bfe3ff", "#ffd9a8"];
const INK = C.ink;

// Sitzordnung am Tisch (gleich im Dunkeln und im Hellen)
const PLATZ = { oma: 170, du: 420, kind: 650, chef: 880 };
const S = { oma: 0.85, du: 1, kind: 0.62, chef: 0.95 };

const Teil: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) =>
  t < a - 0.15 || t > b + 0.15 ? null : <div style={{ position: "absolute", inset: 0, opacity: Math.min(ease(t, a - 0.15, a + 0.1), 1 - ease(t, b, b + 0.15)) }}>{children}</div>;

// Geldscheine regnen von oben (Bildschirm-Koordinaten)
const Geldregen: React.FC<{ t: number; a: number; dauer?: number; farben?: string[] }> = ({ t, a, dauer = 3, farben = [ECHT] }) => {
  if (t < a || t > a + dauer + 1.5) return null;
  const d = t - a;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      {Array.from({ length: 26 }, (_, i) => {
        const x = 60 + ((i * 173) % 960), y = -140 + d * (420 + (i % 5) * 70) - (i % 7) * 160;
        if (y < -140 || y > 2050) return null;
        return <g key={i} transform={`translate(${x + Math.sin(d * 2.2 + i) * 60} ${y}) rotate(${Math.sin(d * 3 + i) * 35}) scale(0.9)`}><Geldschein farbe={farben[i % farben.length]} /></g>;
      })}
    </svg>
  );
};

// Leuchtende Augen im Dunkeln (Szenen-Koordinaten), blick: -1 links … 1 rechts
const Augen: React.FC<{ x: number; y: number; s?: number; an: number; blick?: number; zu?: number }> = ({ x, y, s = 1, an, blick = 0, zu = 0 }) =>
  an <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={an}>
      {[-26, 26].map((dx) => <g key={dx}>
        <ellipse cx={dx} cy={0} rx={17} ry={14 * (1 - zu) + 1} fill="#fff8d6" />
        <circle cx={dx + blick * 8} cy={0} r={6 * (1 - zu) + 0.5} fill={INK} />
      </g>)}
    </g>
  );

const Buendel: React.FC<{ farbe?: string; s?: number }> = ({ farbe = ECHT, s = 1 }) => (
  <g transform={`scale(${s})`}>
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${i * 4} ${-i * 10})`}><Geldschein farbe={farbe} /></g>)}
    <rect x={-14} y={-70} width={28} height={110} fill="#e8c48a" stroke={INK} strokeWidth={5} transform="rotate(-6)" />
  </g>
);

// Brettspiel auf dem Tisch: Feldrand, Bank-Kasse mit Spielgeld
const Brett: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const felder = [C.red, C.yellow, C.green, "#7fd3ff", "#ff9ec4", "#c9a7ff"];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-200} y={-70} width={400} height={140} rx={8} fill="#f6f1e1" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 10 }, (_, i) => <rect key={`o${i}`} x={-200 + i * 40} y={-70} width={40} height={26} fill={felder[i % 6]} stroke={INK} strokeWidth={3} />)}
      {Array.from({ length: 10 }, (_, i) => <rect key={`u${i}`} x={-200 + i * 40} y={44} width={40} height={26} fill={felder[(i + 3) % 6]} stroke={INK} strokeWidth={3} />)}
      <circle cx={-60} cy={0} r={20} fill={C.red} stroke={INK} strokeWidth={4} />
      <rect x={20} y={-30} width={130} height={60} rx={6} fill="#fff" stroke={INK} strokeWidth={4} />
      <text x={85} y={12} fontSize={30} fontWeight={900} textAnchor="middle" fill={INK} fontFamily={HEAD}>BANK</text>
    </g>
  );
};

const Familie: React.FC<{ t: number; hell: boolean; posen?: Partial<Record<"oma" | "kind" | "chef", { pose?: any; gefuehl?: any; spricht?: boolean }>> }> = ({ t, hell, posen = {} }) => (
  <>
    <Figur t={t} x={PLATZ.oma} y={BODEN} s={S.oma} look={hell ? "oma" : "schatten"} pose={posen.oma?.pose ?? "stehen"} gefuehl={posen.oma?.gefuehl ?? "neutral"} blick={1} />
    <Figur t={t} x={PLATZ.kind} y={BODEN} s={S.kind} look={hell ? "kind" : "schatten"} pose={posen.kind?.pose ?? "stehen"} gefuehl={posen.kind?.gefuehl ?? "neutral"} richtung={-1} />
    <Figur t={t} x={PLATZ.chef} y={BODEN} s={S.chef} look={hell ? "chef" : "schatten"} pose={posen.chef?.pose ?? "stehen"} gefuehl={posen.chef?.gefuehl ?? "neutral"} richtung={-1} spricht={posen.chef?.spricht} />
  </>
);

// Kopfhöhe einer Figur (Augenlinie), für die Augen im Dunkeln
const kopf = (s: number) => BODEN - 560 * s;

// 1) Hook: Du, das Geld, die Dunkelheit
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const aMio = A("Millionen") - 0.35, aWo = A("wohin");
  return (
    <>
      <Bild t={t} kulisse="weihnachten" kamera={{ a: 0, dauer: 2.6, zoom: 1.6, x: 190, y: 160 }}>
        <Familie t={t} hell={false} />
        <Figur t={t} x={PLATZ.du} y={BODEN} look="du" pose="halten" gefuehl={t > aWo ? "schock" : "stolz"} blick={t > aWo ? Math.sign(Math.sin(t * 5)) : 1}
          haelt={<Buendel s={0.8} />} />
        <Festtafel t={t} y={1130} />
        <Dunkel staerke={0.88} licht={[{ x: PLATZ.du, y: 820, r: 420 }]} />
      </Bild>
      <Geldregen t={t} a={0.15} dauer={3.2} />
      {t > aMio && <div style={{ position: "absolute", left: 0, right: 0, top: 260, display: "flex", justifyContent: "center", transform: `scale(${pop(t, aMio, 220, 11)}) rotate(-3deg)` }}>
        <Chip text="120.000.000 €" bg={C.green} fg={INK} size={86} /></div>}
      {t > aWo && <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 120, color: C.yellow,
        WebkitTextStroke: `8px ${INK}`, paintOrder: "stroke", transform: `scale(${pop(t, aWo, 200, 10)})` }}>WOHIN?!</div>}
    </>
  );
};

// 2) Keiner hat's gesehen. Glaubst du.
const Glaubst: React.FC<{ t: number }> = ({ t }) => {
  const aG = A("Glaubst");
  return (
    <>
      <Bild t={t} kulisse="weihnachten" kamera={{ a: S2, dauer: 0.7, zoom: 1.9, x: 228, y: 342 }}>
        <Familie t={t} hell={false} />
        <Figur t={t} x={PLATZ.du} y={BODEN} look="du" pose="halten" gefuehl="stolz" blick={-1} haelt={<Buendel s={0.8} />} />
        <Festtafel t={t} y={1130} />
        <Dunkel staerke={0.9} licht={[{ x: PLATZ.du, y: 760, r: 320 }]} />
        <Augen x={PLATZ.kind} y={kopf(S.kind)} s={S.kind} an={ease(t, aG, aG + 0.4)} blick={-1} />
      </Bild>
    </>
  );
};

// 3) Verstecke: Pullover, Socken
const Verstecke: React.FC<{ t: number }> = ({ t }) => {
  const aSo = A("Socken"), aDi = A("dick"), aAu = A("auffällig");
  const bauch = ease(t, S3 + 0.2, S3 + 0.8) * (t > aSo ? 1 - ease(t, aSo, aSo + 0.3) : 1);
  const fuss = ease(t, aSo, aSo + 0.4);
  return (
    <>
      <Bild t={t} kulisse="leer">
        <rect x={0} y={0} width={1080} height={1920} fill="#1d1a2b" />
        <Figur t={t} x={540} y={1450} s={1.25} look="du" pose={bauch > 0.5 ? "schock" : "stehen"} gefuehl={t > aAu ? "schock" : "zweifel"} />
        <g opacity={bauch} transform={`translate(560 ${1450 - 1.25 * 330}) scale(${0.6 + 0.6 * bauch})`}>
          <ellipse cx={0} cy={0} rx={190} ry={170} fill="#ff3d7f" stroke={INK} strokeWidth={7} />
          {[-110, -20, 80].map((dx, i) => <g key={dx} transform={`translate(${dx} ${-150 + i * 20}) rotate(${-20 + i * 20})`}><Geldschein /></g>)}
        </g>
        {[460, 620].map((x, i) => <g key={x} opacity={fuss} transform={`translate(${x} ${1440 - 140 * fuss}) rotate(${i ? 18 : -18}) scale(0.9)`}><Geldschein /></g>)}
        <Dunkel staerke={0.55} licht={[{ x: 540, y: 1100, r: 700 }]} />
      </Bild>
      <Laut t={t} a={aDi} b={aSo - 0.1} text="ZU DICK!" x={540} y={420} size={130} farbe={C.red} />
      <Laut t={t} a={aAu} b={S4} text="ZU AUFFÄLLIG!" x={540} y={420} size={110} farbe={C.red} rot={6} />
    </>
  );
};

// 4) Herz rast – die anderen sind noch im Raum
const Raum: React.FC<{ t: number }> = ({ t }) => {
  const aR = A("Raum"), aDi = A("Direkt");
  const schatten = ease(t, aR - 0.2, aR + 0.4);
  return (
    <>
      <Bild t={t} kulisse="weihnachten" kamera={t > aDi ? { a: aDi, dauer: 0.6, zoom: 1.4, x: 10, y: 60 } : undefined}>
        <Familie t={t} hell={false} />
        <Figur t={t} x={PLATZ.du} y={BODEN} look="du" pose="halten" gefuehl="schock" blick={1} haelt={<Buendel s={0.8} />} />
        <Festtafel t={t} y={1130} />
        <Dunkel staerke={0.92 - 0.14 * schatten} licht={[{ x: PLATZ.du, y: 820, r: 380 }]} />
      </Bild>
      <Angst t={t} a={S4} b={S5} puls={2.2} />
    </>
  );
};

// 5) Einer starrt dich an
const Starrt: React.FC<{ t: number }> = ({ t }) => {
  const zu = Math.max(0, 1 - Math.abs(((t - S5) % 1.9) - 1.7) / 0.08) * 0.9;
  return (
    <Bild t={t} kulisse="weihnachten" kamera={{ a: S5, dauer: 0.6, zoom: 2.0, x: -200, y: 160 }}>
      <Familie t={t} hell={false} />
      <Festtafel t={t} y={1130} />
      <Dunkel staerke={0.85} licht={[{ x: PLATZ.kind, y: kopf(S.kind), r: 230 }]} />
      <Augen x={PLATZ.kind} y={kopf(S.kind)} s={S.kind * 1.1} an={1} blick={-1} zu={t > A("gemerkt") ? 0.5 : zu} />
    </Bild>
  );
};

// 6+7) Jemand zählt nach – und ruft
const Zaehlen: React.FC<{ t: number }> = ({ t }) => {
  const aE = A("Einmal"), aZ = A("Zweimal"), aSt = A("still");
  const ruf = t > S7;
  const w = wackeln(t, A("fehlen"), 14, 1.4);
  const flip = (a: number) => ease(t, a, a + 0.35);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x}px, ${w.y}px)` }}>
        <Bild t={t} kulisse="weihnachten" kamera={{ a: S6, dauer: 0.6, zoom: 1.6, x: -320, y: -80 }}>
          <Familie t={t} hell={false} posen={{ chef: { pose: ruf ? "zeigen" : "halten", spricht: ruf } }} />
          <Festtafel t={t} y={1130} />
          <g transform="translate(760 1120)"><Buendel s={0.9} /></g>
          {[aE, aZ].map((a, i) => <g key={i} opacity={t > a ? 1 : 0} transform={`translate(${760 + 170 * flip(a)} ${1120 - 160 * Math.sin(Math.PI * flip(a))}) rotate(${180 * flip(a)}) scale(0.9)`}><Geldschein /></g>)}
          <Dunkel staerke={0.85} licht={[{ x: 800, y: 1000, r: 360 }]} />
          <Augen x={PLATZ.chef} y={kopf(S.chef)} s={S.chef} an={t > aSt ? 1 : 0} blick={-1} />
        </Bild>
      </div>
      <Laut t={t} a={aE} b={aZ - 0.05} text="EINS …" x={540} y={420} size={100} farbe="#fff" />
      <Laut t={t} a={aZ} b={aSt} text="ZWEI …" x={540} y={420} size={100} farbe="#fff" rot={6} />
      <Sprechblase t={t} a={A("fehlen") - 0.1} b={S8 - 0.1} x={620} y={560} text="Da fehlen 120 MILLIONEN!" breite={580} links art="rufen" />
    </>
  );
};

// 8) Alle Blicke wandern zu dir
const Blicke: React.FC<{ t: number }> = ({ t }) => {
  const dreh = ease(t, S8 + 0.3, A("langsam") + 0.4);
  return (
    <>
      <Bild t={t} kulisse="weihnachten" kamera={{ a: S8, dauer: S9 - S8, zoom: 1.35, x: 40, y: 80 }}>
        <Familie t={t} hell={false} />
        <Figur t={t} x={PLATZ.du} y={BODEN} look="du" pose="halten" gefuehl="schock" haelt={<Buendel s={0.8} />} />
        <Festtafel t={t} y={1130} />
        <Dunkel staerke={0.9} licht={[{ x: PLATZ.du, y: 820, r: 330 }]} />
        <Augen x={PLATZ.oma} y={kopf(S.oma)} s={S.oma} an={1} blick={-0.4 + 1.4 * dreh} />
        <Augen x={PLATZ.kind} y={kopf(S.kind)} s={S.kind} an={1} blick={0.4 - 1.4 * dreh} />
        <Augen x={PLATZ.chef} y={kopf(S.chef)} s={S.chef} an={1} blick={0.4 - 1.4 * dreh} />
      </Bild>
      <Angst t={t} a={S8} b={S9} puls={1.4} />
    </>
  );
};

// 9) Scheine unter den Tisch – und das Bündel fällt aus dem Ärmel
const Aermel: React.FC<{ t: number }> = ({ t }) => {
  const aBu = A("Bündel"), aAe = A("Ärmel");
  const weg = ease(t, S9 + 0.3, S9 + 1.1);
  const fall = ease(t, aBu, aAe + 0.4);
  return (
    <>
      <Bild t={t} kulisse="weihnachten" kamera={{ a: S9, dauer: 0.6, zoom: 1.5, x: 180, y: -150 }}>
        <Familie t={t} hell={false} />
        <Figur t={t} x={PLATZ.du} y={BODEN} look="du" pose={t > aBu ? "schock" : "halten"} gefuehl={t > aBu ? "schock" : "zweifel"}
          haelt={weg < 1 ? <g transform={`translate(0 ${200 * weg})`} opacity={1 - weg}><Buendel s={0.8} /></g> : undefined} />
        <Festtafel t={t} y={1130} />
        {t > aBu && <g transform={`translate(${PLATZ.du + 120} ${930 + 230 * fall}) rotate(${200 * fall})`}><Buendel s={0.8} /></g>}
        <Dunkel staerke={0.88} licht={[{ x: PLATZ.du, y: 950, r: 380 }]} />
      </Bild>
      <Laut t={t} a={aAe + 0.2} b={S10} text="PLUMPS" x={780} y={980} size={110} />
    </>
  );
};

// 10) Licht an: Betrug! – es ist Spieleabend
const Licht: React.FC<{ t: number }> = ({ t }) => {
  const aG = A("Gefängnis"), aR = A("Runden");
  const blitz = Math.max(0, 1 - (t - S10) / 0.35);
  const w = wackeln(t, S10, 12, 0.8);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${w.x}px, ${w.y}px)` }}>
        <Bild t={t} kulisse="weihnachten" kamera={{ a: S10, dauer: 2.5, zoom: 1.12, x: 0, y: -60 }}>
          <Familie t={t} hell posen={{ oma: { pose: "jubeln", gefuehl: "lachen" }, kind: { pose: "jubeln", gefuehl: "lachen" }, chef: { pose: "zeigen", gefuehl: "wuetend", spricht: true } }} />
          <Figur t={t} x={PLATZ.du} y={BODEN} look="du" pose="schock" gefuehl="schock" />
          <Festtafel t={t} y={1130} />
          <Brett x={540} y={1190} s={0.9} />
          {SPIEL.map((f, i) => <g key={f} transform={`translate(${300 + i * 150} ${1250 + (i % 2) * 20}) rotate(${i * 25 - 30}) scale(0.6)`}><Geldschein farbe={f} wert={["500", "100", "50", "1000"][i]} /></g>)}
        </Bild>
      </div>
      <div style={{ position: "absolute", inset: 0, background: "#fffbe6", opacity: blitz, pointerEvents: "none" }} />
      <Laut t={t} a={S10 + 0.05} b={aG - 0.1} text="BETRUG!" x={540} y={400} size={150} farbe={C.red} />
      {t > aG && <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", transform: `scale(${pop(t, aG, 220, 11)}) rotate(-4deg)` }}>
        <Chip text="AB INS GEFÄNGNIS" bg={INK} fg="#fff" size={64} /></div>}
      {t > aR && <div style={{ position: "absolute", left: 0, right: 0, top: 420, display: "flex", justifyContent: "center", transform: `scale(${pop(t, aR, 220, 11)}) rotate(3deg)` }}>
        <Chip text="3 RUNDEN AUSSETZEN" bg={C.yellow} fg={INK} size={64} /></div>}
    </>
  );
};

// 11) Auflösung: die Bank im Brettspiel
const Aufloesung: React.FC<{ t: number }> = ({ t }) => {
  const aSp = A("Spieleabend");
  const weit = t > aSp;
  return (
    <>
      <Bild t={t} kulisse="weihnachten" kamera={weit ? { a: aSp, dauer: 0.6, zoom: 1, x: 0, y: 0 } : { a: S11, dauer: 0.7, zoom: 1.8, x: 0, y: -500 }}>
        <Familie t={t} hell posen={{ oma: { pose: "winken", gefuehl: "lachen" }, kind: { pose: "jubeln", gefuehl: "lachen" }, chef: { pose: weit ? "jubeln" : "huefte", gefuehl: "lachen" } }} />
        <Figur t={t} x={PLATZ.du} y={BODEN} look="du" pose={weit ? "jubeln" : "schulter"} gefuehl="lachen" />
        <Festtafel t={t} y={1130} />
        <Brett x={540} y={1190} s={0.9} />
        {SPIEL.map((f, i) => <g key={f} transform={`translate(${300 + i * 150} ${1250 + (i % 2) * 20}) rotate(${i * 25 - 30}) scale(0.6)`}><Geldschein farbe={f} wert={["500", "100", "50", "1000"][i]} /></g>)}
      </Bild>
      {weit && <Geldregen t={t} a={aSp} dauer={2.5} farben={SPIEL} />}
      {t > A("Brettspiel") - 0.1 && !weit && <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", transform: `scale(${pop(t, A("Brettspiel") - 0.1, 220, 11)})` }}>
        <Chip text="NUR SPIELGELD" bg={C.yellow} fg={INK} size={72} /></div>}
    </>
  );
};

// Kommentar-Kärtchen im Schluss: [Text, Wortanker, x, y, Drehung]
const KOMMENTARE: [string, string, number, number, number][] = [
  ["Mein Bruder! 😂", "jemanden", 60, 900, -4],
  ["Onkel Jürgen!!", "Markier", 500, 1010, 3],
  ["Ich selbst …", "Kommentaren", 140, 1110, -2],
];

// 12) Wer ist das bei euch?
const Schluss: React.FC<{ t: number }> = ({ t }) => {
  const aWer = A("Wer", { ab: S12 });
  return (
    <>
      <Bild t={t} kulisse="weihnachten" kamera={{ a: S12, dauer: 0.7, zoom: 1.35, x: 160, y: 120 }}>
        <Familie t={t} hell posen={{ oma: { pose: "stehen", gefuehl: "lachen" }, kind: { pose: "zeigen", gefuehl: "lachen" }, chef: { pose: "huefte", gefuehl: "lachen" } }} />
        <Figur t={t} x={PLATZ.du} y={BODEN} look="du" pose="halten" gefuehl="stolz" blick={1}
          haelt={<g>{SPIEL.map((f, i) => <g key={f} transform={`rotate(${-30 + i * 20}) translate(0 -40) scale(0.6)`}><Geldschein farbe={f} /></g>)}</g>} />
        <Festtafel t={t} y={1130} />
        <Brett x={540} y={1190} s={0.9} />
      </Bild>
      {t > aWer && t < FOLG && <div style={{ position: "absolute", left: 60, right: 60, top: 260, textAlign: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 92, lineHeight: 1.05, color: "#fff",
        WebkitTextStroke: `7px ${INK}`, paintOrder: "stroke", transform: `scale(${pop(t, aWer, 200, 11)})` }}>WER IST DAS<br />BEI EUCH?</div>}
      {KOMMENTARE.map(([text, wort, x, y, rot], i) => {
        const a = A(wort as string, { ab: S12 });
        return t > a && t < FOLG + 0.3 ? <div key={i} style={{ position: "absolute", left: x as number, top: y as number, transform: `scale(${pop(t, a, 240, 12)}) rotate(${rot}deg)` }}>
          <div style={{ background: "#fff", border: `5px solid ${INK}`, borderRadius: 26, padding: "14px 26px", fontFamily: HEAD, fontWeight: 900, fontSize: 46, color: INK, boxShadow: `8px 8px 0 ${INK}` }}>💬 {text}</div></div> : null;
      })}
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
      <Teil t={t} a={S2} b={S3}><Glaubst t={t} /></Teil>
      <Teil t={t} a={S3} b={S4}><Verstecke t={t} /></Teil>
      <Teil t={t} a={S4} b={S5}><Raum t={t} /></Teil>
      <Teil t={t} a={S5} b={S6}><Starrt t={t} /></Teil>
      <Teil t={t} a={S6} b={S8}><Zaehlen t={t} /></Teil>
      <Teil t={t} a={S8} b={S9}><Blicke t={t} /></Teil>
      <Teil t={t} a={S9} b={S10}><Aermel t={t} /></Teil>
      <Teil t={t} a={S10} b={S11}><Licht t={t} /></Teil>
      <Teil t={t} a={S11} b={S12}><Aufloesung t={t} /></Teil>
      <Teil t={t} a={S12} b={9999}><Schluss t={t} /></Teil>
      <EndCard t={t} a={FOLG} top={1170} />
      <Captions t={t} chunks={CHUNKS} />
    </Stage>
  );
};
