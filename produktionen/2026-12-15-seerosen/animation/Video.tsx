// Video „Seerosen-Rätsel“ – Rätsel mit Countdown (Frederick 2005, CRT-Aufgabe 3). Zeiten nur über Wortanker.
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  C, Captions, Chip, EndCard, FPS, HEAD, MONO, SourceCard, Stage, Stamp,
  at, clamp, countUp, de, ease, endOf, makeChunks, pop, rgba, type Voice,
} from "../../basis/lib";
import { Figur, Sprechblase } from "../../basis/figuren";
import { BODEN, SEE, Seerosen, Szene as Bild } from "../../basis/kulissen";
import { FigHost } from "../../basis/personen";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
const E = (w: string, n: number | { ab: number } = 1) => endOf(WD, w, n);
export const DAUER = Math.ceil((V.dauer + 2.0) * FPS);

// Szenengrenzen (Satzanfänge)
const S2 = A("Klingt");
const S3 = A("Auf");
const CD = E("bedeckt", 2) + 0.25; // Countdown nach „… halb bedeckt?“
const S5 = A("24");
const S6 = A("Denk");
const S7 = A("richtige");
const S8 = A("Rätsel", { ab: S7 });
const S9 = A("Merk");
const S10 = A("Bonusfrage");
const FOLG = A("Folg");

// Mathe-Prüfblock: Verdopplung → halb voll genau einen Tag vor voll, Viertel zwei Tage vorher.
const anteilAmTag = (d: number) => Math.min(1, 2 ** (d - 48));
if (anteilAmTag(47) !== 0.5 || anteilAmTag(46) !== 0.25 || anteilAmTag(24) > 1e-6) throw new Error("Seerosen-Rechnung stimmt nicht");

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
const Tafel: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 84, style }) => (
  <Gross size={size} style={{ background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 24, padding: "8px 34px", boxShadow: `8px 8px 0 ${C.ink}`, ...style }}>{children}</Gross>
);
const knall = (t: number, a: number) => interpolate(t, [a, a + 0.12, a + 0.22], [2.2, 0.94, 1], clamp);
const Rein: React.FC<{ t: number; a: number; children: React.ReactNode; y: number; b?: number }> = ({ t, a, b = Infinity, children, y }) =>
  t > a - 0.05 && t < b + 0.3 ? <Mitte y={y} style={{ transform: `scale(${pop(t, a - 0.05, 240, 12)})`, opacity: t > b ? 1 - ease(t, b, b + 0.25) : 1 }}>{children}</Mitte> : null;
const Fragezeichen: React.FC<{ t: number; a: number }> = ({ t, a }) =>
  t > a - 0.05 ? (
    <div style={{ position: "absolute", left: 0, right: 0, top: SEE.y - 190, display: "flex", justifyContent: "center" }}>
      <Gross size={320} farbe={C.ink} style={{ transform: `scale(${knall(t, a)})`, WebkitTextStroke: `10px #fff` }}>?</Gross>
    </div>
  ) : null;
/** Verdopplung in Stufen zwischen a und b: 1 Seerose → voller See. */
const verdoppeln = (t: number, a: number, b: number, stufen = 7) => (t < a ? 1 / 128 : 2 ** Math.floor(interpolate(t, [a, b], [0, stufen], clamp)) / 2 ** stufen);

// ---------------------------------------------------------------------------
// 1 · Hook: Seerosen verdoppeln sich vor deinen Augen
// ---------------------------------------------------------------------------
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const a5 = A("5");
  return (
    <>
      <Bild t={t} kulisse="see" kamera={{ a: a5, zoom: 1.08, y: -30 }}>
        <Seerosen anteil={verdoppeln(t, 0.15, Math.max(0.2, E("Sekunden") - 0.1))} t={t} />
        <Figur t={t} x={170} y={BODEN} s={0.95} look="du" vonPose="stehen" pose="schock" k={ease(t, a5, a5 + 0.3)} gefuehl={t > a5 ? "schock" : "zweifel"} />
      </Bild>
      {t > a5 - 0.05 ? (
        <Mitte y={270} style={{ transform: `scale(${knall(t, a5 - 0.05)})` }}>
          <Tafel size={110}><span style={{ color: C.red }}>5</span> Sekunden?</Tafel>
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 2 · „Klingt leicht. Ist es aber nicht!“ – Spielleiter
// ---------------------------------------------------------------------------
const Leicht: React.FC<{ t: number }> = ({ t }) => {
  const aI = A("Ist");
  return (
    <>
      <Bild t={t} kulisse="wohnzimmer" kamera={{ a: aI, zoom: 1.1, x: 60, y: -40 }}>
        <Figur t={t} x={320} y={BODEN} s={1.05} look="du" vonPose="huefte" pose="schock" k={ease(t, aI, aI + 0.3)} gefuehl={t > aI ? "schock" : "stolz"} />
        <FigHost x={760} y={BODEN} s={1.5} blick={-0.5} greif={ease(t, aI - 0.2, aI + 0.2)} atem={Math.sin(t * 3)} />
      </Bild>
      <Sprechblase t={t} a={S2 + 0.1} b={aI - 0.05} x={340} y={560} text="Easy!" breite={300} />
      <Mitte y={270}><Tafel size={92}>Klingt leicht.</Tafel></Mitte>
      {t > aI - 0.05 ? <Mitte y={420} style={{ transform: `scale(${knall(t, aI)})` }}><Gross size={100} farbe={C.red} style={{ WebkitTextStroke: `4px #fff` }}>Ist es nicht!</Gross></Mitte> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 3 · Das Rätsel
// ---------------------------------------------------------------------------
const Raetsel: React.FC<{ t: number }> = ({ t }) => {
  const aRo = A("Seerosen", { ab: S3 }), aV = A("verdoppelt", 1), a48 = A("48", 1), aGa = A("ganze"), aN = A("Nach", 2), aH = A("halb");
  const anteil = t < aRo ? 0 : t < aV ? 1 / 128 : t < aGa ? verdoppeln(t, aV, a48, 6) : 1;
  return (
    <>
      <Bild t={t} kulisse="see" kamera={{ a: aGa, zoom: 1.06, y: -20 }}>
        <Seerosen anteil={anteil} t={t} />
        <Figur t={t} x={165} y={BODEN} s={0.92} look="du" vonPose="stehen" pose={t > aN ? "denken" : "zeigen"} k={ease(t, aN, aN + 0.3)} gefuehl={t > aH ? "zweifel" : "froh"} />
      </Bild>
      <Rein t={t} a={aV} b={a48 - 0.1} y={270}><Chip text="×2 jeden Tag" bg={C.green} size={64} /></Rein>
      <Rein t={t} a={a48} b={aH - 0.1} y={270}><Tafel size={88}>Tag <span style={{ color: "#0096c7" }}>48</span>: voll</Tafel></Rein>
      <Rein t={t} a={aH} y={270}><Tafel size={88}>Halb voll: Tag <span style={{ color: C.accent }}>?</span></Tafel></Rein>
      <Fragezeichen t={t} a={aH} />
    </>
  );
};

// ---------------------------------------------------------------------------
// 4 · Countdown 5–1 (Sprecher schweigt)
// ---------------------------------------------------------------------------
const Countdown: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.floor(t - CD);
  if (k < 0 || k > 4) return null;
  const z = 5 - k;
  const f = t - CD - k;
  const s = interpolate(f, [0, 0.12, 0.3, 1], [1.6, 0.95, 1, 0.92], clamp);
  const puls = Math.max(0, 1 - f * 3);
  const ring = 1 - (t - CD) / 5;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, background: rgba(z <= 2 ? C.red : C.accent, 0.18 * puls) }} />
      <Mitte y={330}>
        <svg width={760} height={760} viewBox="-380 -380 760 760">
          <circle r={330} fill={C.paper2} stroke={C.line} strokeWidth={26} />
          <circle r={330} fill="none" stroke={z <= 2 ? C.red : C.accent} strokeWidth={26} strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 330 * ring} ${2 * Math.PI * 330}`} transform="rotate(-90)" />
        </svg>
      </Mitte>
      <Mitte y={330} style={{ height: 760 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 480, lineHeight: 1, color: z <= 2 ? C.red : C.ink, transform: `scale(${s})` }}>{z}</div>
      </Mitte>
      <Mitte y={1150}><Chip text="Halb voll: Tag ?" bg={C.ink} size={56} style={{ padding: "12px 34px" }} /></Mitte>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 5 · Die Bauch-Antwort: 24
// ---------------------------------------------------------------------------
const Falsch: React.FC<{ t: number }> = ({ t }) => {
  const aF = A("Falsch"), aB = A("Bauch"), aH = A("Hälfte", 1), aL = A("logisch");
  const strich = ease(t, aL - 0.05, aL + 0.25);
  return (
    <>
      <Bild t={t} kulisse="see" kamera={{ a: aF, zoom: 1.1, y: -60 }}>
        <Seerosen anteil={1} t={t} />
        <Figur t={t} x={540} y={BODEN} s={0.95} look="du" vonPose="huefte" pose={t > aF ? "schock" : "huefte"} k={ease(t, aF, aF + 0.3)} gefuehl={t > aF ? "schock" : "stolz"} />
      </Bild>
      <Sprechblase t={t} a={S5} b={aF - 0.05} x={560} y={560} text="24 Tage!" breite={340} />
      {t > aF - 0.05 ? <Stamp t={t} a={aF} text="FALSCH" x={540} y={300} size={130} rot={-8} /> : null}
      <Rein t={t} a={aB} b={aH - 0.1} y={430}><Chip text="Bauchgefühl" bg={C.yellow} size={60} /></Rein>
      {t > aH - 0.05 ? (
        <Mitte y={420} style={{ transform: `scale(${pop(t, aH - 0.05, 240, 12)})` }}>
          <div style={{ position: "relative" }}>
            <Tafel size={96}>48 : 2 = 24</Tafel>
            <div style={{ position: "absolute", left: -20, right: -20, top: "46%", height: 26, borderRadius: 13, background: C.red, transform: `rotate(-6deg) scaleX(${strich})`, transformOrigin: "left" }} />
          </div>
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 6 · Rückwärts denken: Tag 48 → Tag 47
// ---------------------------------------------------------------------------
const Rueckwaerts: React.FC<{ t: number }> = ({ t }) => {
  const aAm = A("Am"), aUe = A("Über", 1), aEi = A("Einen"), aH2 = A("Hälfte", 2);
  const zurueck = ease(t, aEi, aEi + 0.6);
  const tag = t > aEi + 0.3 ? 47 : 48;
  return (
    <>
      <Bild t={t} kulisse="see" kamera={{ a: aEi, zoom: 1.08, y: -40 }}>
        <Seerosen anteil={1 - 0.5 * zurueck} t={t} />
        <Figur t={t} x={165} y={BODEN} s={0.92} look="du" vonPose="denken" pose={t > aEi ? "zeigen" : "denken"} k={ease(t, aEi, aEi + 0.3)} gefuehl={t > aH2 ? "froh" : "zweifel"} />
      </Bild>
      <Rein t={t} a={S6} b={aAm - 0.1} y={270}><Tafel size={92}>Rückwärts!</Tafel></Rein>
      {t > aAm - 0.05 ? (
        <Mitte y={270} style={{ transform: `scale(${pop(t, aAm - 0.05, 240, 12)})` }}>
          <Tafel size={96}>Tag <span style={{ color: tag === 47 ? C.accent : "#0096c7" }}>{tag}</span>{tag === 48 ? ": voll" : ": halb"}</Tafel>
        </Mitte>
      ) : null}
      <Rein t={t} a={aUe} b={aEi - 0.05} y={430}><Chip text="×2 über Nacht" bg={C.green} size={58} /></Rein>
      <Rein t={t} a={aEi} y={430}><Chip text="1 Tag zurück = : 2" bg={C.ink} size={58} /></Rein>
    </>
  );
};

// ---------------------------------------------------------------------------
// 7 · Auflösung: Tag 47
// ---------------------------------------------------------------------------
const Aufloesung: React.FC<{ t: number }> = ({ t }) => {
  const a47 = A("47");
  return (
    <>
      <Bild t={t} kulisse="see" kamera={{ a: a47, zoom: 1.08, y: -40 }}>
        <Seerosen anteil={0.5} t={t} />
        <Figur t={t} x={170} y={BODEN} s={0.95} look="du" vonPose="denken" pose={t > a47 ? "jubeln" : "denken"} k={ease(t, a47, a47 + 0.3)} gefuehl={t > a47 ? "lachen" : "zweifel"} />
      </Bild>
      <Mitte y={290}><Tafel size={80}>Die richtige Antwort:</Tafel></Mitte>
      {t > a47 - 0.05 ? <Stamp t={t} a={a47} text="TAG 47!" x={540} y={520} size={170} rot={-6} farbe={C.green} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 8 · Beleg: Frederick 2005
// ---------------------------------------------------------------------------
const Beleg: React.FC<{ t: number }> = ({ t }) => {
  const a3 = A("3.000"), aS = A("Schnitt"), aD = A("drei", { ab: aS });
  return (
    <>
      <Bild t={t} kulisse="buero" kamera={{ a: aS, zoom: 1.06, y: -30 }}>
        <FigHost x={760} y={BODEN} s={1.5} blick={-0.5} greif={ease(t, a3 - 0.2, a3 + 0.2)} atem={Math.sin(t * 3)} />
        <Figur t={t} x={300} y={BODEN} s={1.0} look="du" vonPose="denken" pose={t > aD ? "schock" : "denken"} k={ease(t, aD, aD + 0.3)} gefuehl={t > aD ? "schock" : "zweifel"} />
      </Bild>
      <SourceCard t={t} a={S8 + 0.1} b={a3 - 0.1} meta="SHANE FREDERICK · 2005" text="Denktest: Cognitive Reflection Test" top={270} />
      {t > a3 - 0.05 && t < aS ? (
        <Mitte y={280} style={{ transform: `scale(${pop(t, a3 - 0.05, 240, 12)})` }}>
          <div style={{ background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 24, padding: "6px 34px", boxShadow: `8px 8px 0 ${C.ink}`, textAlign: "center" }}>
            <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 130, lineHeight: 1, color: C.accent }}>{de(Math.round(countUp(t, a3 - 0.05, a3 + 0.6, 3428)))}</div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: 4, color: C.muted }}>BEFRAGTE</div>
          </div>
        </Mitte>
      ) : null}
      {t > aS - 0.05 ? (
        <Mitte y={290} style={{ flexDirection: "column", gap: 22, transform: `scale(${pop(t, aS - 0.05, 240, 12)})` }}>
          <Tafel size={74}>Im Schnitt richtig:</Tafel>
          <div style={{ display: "flex", gap: 22, alignItems: "center" }}>
            {[1, 0.24, 0].map((v, i) => (
              <div key={i} style={{ width: 120, height: 120, border: `6px solid ${C.ink}`, borderRadius: 20, background: "#fff", position: "relative", overflow: "hidden", boxShadow: `6px 6px 0 ${C.ink}` }}>
                <div style={{ position: "absolute", left: 0, bottom: 0, top: 0, width: `${100 * v * ease(t, aS + i * 0.2, aS + i * 0.2 + 0.4)}%`, background: C.green }} />
              </div>
            ))}
            {t > aD - 0.05 ? <div style={{ transform: `scale(${knall(t, aD)})` }}><Chip text="1,24 von 3" bg={C.red} size={52} /></div> : null}
          </div>
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 9 · Regel: Bei Verdopplung passiert das Meiste am Ende
// ---------------------------------------------------------------------------
const TAGE = [42, 43, 44, 45, 46, 47, 48];
const Regel: React.FC<{ t: number }> = ({ t }) => {
  const aV = A("verdoppelt", { ab: S9 }), aE = A("Ende");
  const wachs = (i: number) => ease(t, aV + i * 0.16, aV + i * 0.16 + 0.3);
  const letzter = wachs(6);
  return (
    <>
      <Bild t={t} kulisse="see" kamera={{ a: aE, zoom: 1.05, y: -20 }}>
        <Seerosen anteil={t < aV ? 1 / 64 : Math.max(1 / 64, anteilAmTag(42 + 6 * ease(t, aV, aV + 1.1)))} t={t} />
        <Figur t={t} x={165} y={BODEN} s={0.92} look="du" vonPose="stehen" pose={t > aE ? "schock" : "zeigen"} k={ease(t, aE, aE + 0.3)} gefuehl={t > aE ? "schock" : "froh"} />
      </Bild>
      <Mitte y={250} style={{ transform: `scale(${pop(t, S9 - 0.05, 220, 13)})` }}>
        <div style={{ background: "#fff", border: `6px solid ${C.ink}`, borderRadius: 24, boxShadow: `8px 8px 0 ${C.ink}`, padding: "18px 30px 14px", width: 820 }}>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: C.muted, textAlign: "center" }}>BEDECKT · EIGENE RECHNUNG</div>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", height: 330, marginTop: 10 }}>
            {TAGE.map((d, i) => {
              const h = 300 * anteilAmTag(d) * wachs(i);
              const hell = t > aE && d >= 47;
              return (
                <div key={d} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 96 }}>
                  {d >= 47 && wachs(i) > 0.5 ? <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 44, color: hell ? C.accent : C.ink }}>{d === 47 ? "50 %" : "100 %"}</div> : null}
                  <div style={{ width: 80, height: Math.max(4, h), background: hell ? C.accent : C.green, border: `5px solid ${C.ink}`, borderRadius: 10 }} />
                  <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: C.ink, marginTop: 6 }}>{d}</div>
                </div>
              );
            })}
          </div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: C.muted, textAlign: "center", opacity: letzter }}>TAG</div>
        </div>
      </Mitte>
    </>
  );
};

// ---------------------------------------------------------------------------
// 10 · Bonusfrage: Viertel
// ---------------------------------------------------------------------------
const Bonus: React.FC<{ t: number }> = ({ t }) => {
  const aVi = A("Viertel"), aK = A("Kommentare");
  return (
    <>
      <Bild t={t} kulisse="see" kamera={{ a: aVi, zoom: 1.06, y: -20 }}>
        <Seerosen anteil={t > aVi ? 0.25 : 0.5} t={t} />
        <Figur t={t} x={165} y={BODEN} s={0.92} look="du" vonPose="stehen" pose="denken" k={ease(t, S10, S10 + 0.3)} gefuehl="zweifel" />
      </Bild>
      <Mitte y={260} style={{ transform: `scale(${pop(t, S10 - 0.05, 220, 13)})` }}><Chip text="Bonusfrage" bg={C.accent} size={60} /></Mitte>
      <Rein t={t} a={aVi} y={390}><Tafel size={88}>¼ bedeckt: Tag <span style={{ color: C.accent }}>?</span></Tafel></Rein>
      <Fragezeichen t={t} a={aVi + 0.2} />
      {t > aK - 0.3 ? (
        <Mitte y={1170} style={{ transform: `scale(${pop(t, aK - 0.3, 260, 10)})` }}>
          <div style={{ background: C.accent, border: `6px solid ${C.ink}`, borderRadius: 26, padding: "12px 32px", boxShadow: `8px 8px 0 ${C.ink}` }}>
            <span style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 56, color: "#fff" }}>Ab in die Kommentare</span>
          </div>
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 11 · Schlussbild = Hook-Bild, jetzt durchschaut
// ---------------------------------------------------------------------------
const Schluss: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Bild t={t} kulisse="see">
      <Seerosen anteil={1} t={t} />
      <Figur t={t} x={170} y={BODEN} s={0.95} look="du" pose="zeigen" gefuehl="lachen" />
    </Bild>
    <Mitte y={270}><Tafel size={110}>Halb voll: Tag <span style={{ color: C.green }}>47</span></Tafel></Mitte>
  </>
);

// ---------------------------------------------------------------------------
const STOSS = [
  ["Ist"], ["verdoppelt"], ["48"], ["halb"], ["Falsch"], ["Am"], ["Einen"], ["47"], ["Schnitt"], ["Ende"], ["Viertel"], ["Kommentare"],
].map(([w]) => A(w as string));
const stoss = (t: number) => STOSS.reduce((m, a) => Math.max(m, t < a ? 0 : t < a + 0.12 ? (t - a) / 0.12 : Math.max(0, 1 - (t - a - 0.12) / 0.5)), 0);

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = stoss(t);
  const cdEnde = CD + 5;
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.04 * k}) translateY(${-10 * k}px)`, transformOrigin: "50% 40%" }}>
        <Teil t={t} a={0} b={S2}><Hook t={t} /></Teil>
        <Teil t={t} a={S2} b={S3}><Leicht t={t} /></Teil>
        <Teil t={t} a={S3} b={CD}><Raetsel t={t} /></Teil>
        <Teil t={t} a={CD} b={Math.min(cdEnde, S5)}><Countdown t={t} /></Teil>
        <Teil t={t} a={S5} b={S6}><Falsch t={t} /></Teil>
        <Teil t={t} a={S6} b={S7}><Rueckwaerts t={t} /></Teil>
        <Teil t={t} a={S7} b={S8}><Aufloesung t={t} /></Teil>
        <Teil t={t} a={S8} b={S9}><Beleg t={t} /></Teil>
        <Teil t={t} a={S9} b={S10}><Regel t={t} /></Teil>
        <Teil t={t} a={S10} b={FOLG}><Bonus t={t} /></Teil>
        <Teil t={t} a={FOLG} b={9999}><Schluss t={t} /></Teil>
      </div>
      <EndCard t={t} a={FOLG + 0.2} top={1170} />
      {t < CD || t > cdEnde ? <Captions t={t} chunks={CHUNKS} /> : null}
    </Stage>
  );
};
