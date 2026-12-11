// Video „Schläger und Ball“ – Rätsel mit Countdown. Zeiten nur über Wortanker.
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  C, Captions, Card, Chip, EndCard, FPS, HEAD, Header, MONO, SourceCard, Stage, Stamp,
  at, clamp, ease, endOf, lin, makeChunks, pop, rgba, type Voice,
} from "../../basis/lib";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
const E = (w: string, n: number | { ab: number } = 1) => endOf(WD, w, n);
const ENDE = WD[WD.length - 1].e;
export const DAUER = Math.ceil((V.dauer + 2.6) * FPS);

const S2 = A("Klingt");
const S3 = A("Ein");
const CD = E("Ball", 3) + 0.25; // Countdown-Start nach „Wie viel kostet der Ball?“
const S5 = A("Du", { ab: CD });
const S6 = A("Rechne");
const KOSTET2 = A("Kostet", { ab: S6 });
const S7 = A("Dein");
const S8 = A("Noch");

const Szene: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) => {
  if (t < a - 0.1 || t > b + 0.4) return null;
  const rein = pop(t, a - 0.05, 170, 15);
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
/** Knall-Einblendung: groß → normal. */
const knall = (t: number, a: number) => interpolate(t, [a, a + 0.12, a + 0.22], [2.2, 0.94, 1], clamp);

// ---------------------------------------------------------------------------
// Figuren
// ---------------------------------------------------------------------------
const Gehirn: React.FC<{ t: number; nervoes: number; s?: number; schweiss?: number }> = ({ t, nervoes, s = 1, schweiss = 0 }) => {
  const w = Math.sin(t * 28) * 6 * nervoes;
  return (
    <svg width={520 * s} height={460 * s} viewBox="-260 -230 520 460" style={{ transform: `rotate(${w}deg) translateX(${w * 2}px)` }}>
      <path d="M-200 30 q-50-170 90-220 q60-45 140-8 q130-30 175 85 q70 95-15 180 q-30 100-155 85 q-60 55-140 8 q-130 15-95-130z"
        fill={rgba(C.accent, 0.35)} stroke={C.ink} strokeWidth={12} strokeLinejoin="round" />
      <path d="M-120 -60 q40 30 0 70 M10 -120 q-30 60 20 100 q40 40 10 90 M110 -40 q-40 20 -10 70" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      <circle cx={-60} cy={10} r={20} fill={C.paper2} stroke={C.ink} strokeWidth={7} />
      <circle cx={60} cy={10} r={20} fill={C.paper2} stroke={C.ink} strokeWidth={7} />
      <circle cx={-60 + 6 * Math.sin(t * 9)} cy={12} r={8} fill={C.ink} />
      <circle cx={60 + 6 * Math.sin(t * 9)} cy={12} r={8} fill={C.ink} />
      <path d="M-40 80 q20 -16 40 0 q20 16 40 0" fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      {schweiss > 0 ? <path d={`M150 ${-90 + 60 * ((t * 1.3) % 1)} q14 26 0 36 q-14 -10 0 -36z`} fill={C.accent} stroke={C.ink} strokeWidth={5} opacity={schweiss} /> : null}
    </svg>
  );
};

const Schlaeger: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <svg width={300 * s} height={520 * s} viewBox="0 0 300 520">
    <ellipse cx={150} cy={170} rx={120} ry={155} fill={C.paper2} stroke={C.ink} strokeWidth={12} />
    {[-80, -40, 0, 40, 80].map((x) => <line key={`v${x}`} x1={150 + x} y1={40} x2={150 + x} y2={300} stroke={C.line} strokeWidth={5} />)}
    {[-100, -50, 0, 50, 100].map((y) => <line key={`h${y}`} x1={40} y1={170 + y} x2={260} y2={170 + y} stroke={C.line} strokeWidth={5} />)}
    <ellipse cx={150} cy={170} rx={120} ry={155} fill="none" stroke={C.ink} strokeWidth={12} />
    <rect x={132} y={320} width={36} height={190} rx={14} fill={C.red} stroke={C.ink} strokeWidth={10} />
  </svg>
);
const Ball: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <svg width={200 * s} height={200 * s} viewBox="0 0 200 200">
    <circle cx={100} cy={100} r={88} fill={C.yellow} stroke={C.ink} strokeWidth={12} />
    <path d="M30 50 q70 50 0 100 M170 50 q-70 50 0 100" fill="none" stroke={C.paper2} strokeWidth={10} />
  </svg>
);
const Preis: React.FC<{ text: string; farbe?: string }> = ({ text, farbe = C.paper2 }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, background: farbe, border: `6px solid ${C.ink}`, borderRadius: 18, padding: "8px 26px 8px 18px", boxShadow: `6px 6px 0 ${C.ink}` }}>
    <div style={{ width: 22, height: 22, borderRadius: "50%", border: `5px solid ${C.ink}` }} />
    <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 54, color: C.ink }}>{text}</span>
  </div>
);

// ---------------------------------------------------------------------------
// 1 · Hook auf Schwarz
// ---------------------------------------------------------------------------
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const a1 = 0.2, a90 = A("90");
  const herz = Math.max(0, Math.sin(t * Math.PI * 2 * 1.2)) ** 6;
  return (
    <div style={{ position: "absolute", inset: 0, background: "#0b0b0d" }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 42%, ${rgba(C.red, 0.28 * herz)} 0%, transparent 60%)` }} />
      <Mitte y={520} style={{ transform: `scale(${knall(t, a1) * (1 + 0.04 * herz)})`, opacity: lin(t, a1, a1 + 0.06) }}>
        <Gross size={150} farbe="#ffffff">Nur <span style={{ color: C.red }}>10 %</span><br />schaffen das</Gross>
      </Mitte>
      {t > a90 ? (
        <Mitte y={980} style={{ transform: `scale(${pop(t, a90, 260, 10)})` }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 56, letterSpacing: 6, color: C.paper, border: `5px solid ${C.paper}`, borderRadius: 16, padding: "10px 30px" }}>
            5 SEKUNDEN
          </div>
        </Mitte>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 2 · Nervöses Gehirn
// ---------------------------------------------------------------------------
const Nervoes: React.FC<{ t: number }> = ({ t }) => {
  const aIst = A("Ist"), aBereit = A("Bereit");
  return (
    <>
      <Mitte y={300}><Gross size={96}>Klingt einfach.</Gross></Mitte>
      {t > aIst ? <Mitte y={420} style={{ transform: `scale(${knall(t, aIst)})` }}><Gross size={96} farbe={C.red}>Ist es nicht.</Gross></Mitte> : null}
      <Mitte y={560}><Gehirn t={t} nervoes={0.5 + 0.5 * ease(t, aIst, aIst + 0.3)} s={1.25} schweiss={ease(t, aIst, aIst + 0.3)} /></Mitte>
      {t > aBereit ? (
        <Mitte y={1150} style={{ transform: `scale(${pop(t, aBereit, 260, 10)})` }}>
          <Chip text="Bereit?" bg={C.accent} size={64} style={{ padding: "14px 40px" }} />
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 3 · Das Rätsel
// ---------------------------------------------------------------------------
const Raetsel: React.FC<{ t: number; klein?: number }> = ({ t, klein = 0 }) => {
  const aS = A("Schläger", 1), aB = A("Ball", 1), aZus = A("zusammen", 1), aMehr = A("mehr"), aWie = A("Wie");
  const pS = pop(t, aS, 220, 12), pB = pop(t, aB, 260, 10);
  const hop = Math.abs(Math.sin((t - aB) * 5)) * 30 * (t > aB ? 1 : 0);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${-140 * klein}px) scale(${1 - 0.25 * klein})`, transformOrigin: "50% 20%" }}>
      {t > aS ? (
        <div style={{ position: "absolute", left: 140, top: 290, transform: `rotate(${-12 + 12 * pS}deg) scale(${pS})`, transformOrigin: "50% 100%" }}>
          <Schlaeger />
          <div style={{ position: "absolute", left: 40, top: -20, transform: "rotate(-6deg)" }}><Preis text={t > aMehr ? "Ball + 1 €" : "?"} /></div>
        </div>
      ) : null}
      {t > aB ? (
        <div style={{ position: "absolute", left: 640, top: 560 - hop, transform: `scale(${pB})` }}>
          <Ball />
          <div style={{ position: "absolute", left: -10, top: -110, transform: "rotate(5deg)" }}><Preis text={t > aWie ? "? ? ?" : "?"} farbe={t > aWie ? C.yellow : C.paper2} /></div>
        </div>
      ) : null}
      {t > aZus ? (
        <Mitte y={870} style={{ transform: `scale(${pop(t, aZus, 240, 11)})` }}>
          <div style={{ background: C.yellow, border: `6px solid ${C.ink}`, borderRadius: 22, padding: "10px 36px", boxShadow: `8px 8px 0 ${C.ink}` }}>
            <Gross size={80}>Zusammen: 1,10 €</Gross>
          </div>
        </Mitte>
      ) : null}
      {t > aMehr ? (
        <Mitte y={1030} style={{ transform: `scale(${pop(t, aMehr, 240, 11)})` }}>
          <Card style={{ position: "relative", padding: "10px 34px" }}><Gross size={72}>Schläger = Ball + 1 €</Gross></Card>
        </Mitte>
      ) : null}
    </div>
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
      <Mitte y={1150}><Chip text="Ball = ?" bg={C.ink} size={56} style={{ padding: "12px 34px" }} /></Mitte>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 5 · Die falsche Antwort
// ---------------------------------------------------------------------------
const Falsch: React.FC<{ t: number }> = ({ t }) => {
  const a10 = A("10", 1), aF = A("Falsch"), aAlle = A("alle");
  const strich = ease(t, aF - 0.05, aF + 0.2);
  const wackel = t > aF ? Math.sin((t - aF) * 50) * 14 * (1 - ease(t, aF, aF + 0.5)) : 0;
  return (
    <>
      <Mitte y={300}><Gross size={80}>Deine Antwort?</Gross></Mitte>
      {t > a10 - 0.1 ? (
        <Mitte y={520} style={{ transform: `scale(${knall(t, a10 - 0.1)}) translateX(${wackel}px)` }}>
          <div style={{ position: "relative" }}>
            <Gross size={260} farbe={t > aF ? C.muted : C.ink}>10 Cent</Gross>
            <div style={{ position: "absolute", left: -30, right: -30, top: "48%", height: 34, borderRadius: 17, background: C.red, transform: `rotate(-8deg) scaleX(${strich})`, transformOrigin: "left" }} />
          </div>
        </Mitte>
      ) : null}
      <Stamp t={t} a={aF} text="FALSCH" x={540} y={950} size={110} rot={-8} />
      {t > aAlle - 0.3 ? (
        <Mitte y={1130} style={{ transform: `scale(${pop(t, aAlle - 0.3)})` }}>
          <Chip text="Das sagen fast alle" bg={C.ink} size={48} style={{ padding: "12px 30px" }} />
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 6 · Die Auflösung
// ---------------------------------------------------------------------------
const Teil: React.FC<{ t: number; a: number; children: React.ReactNode; farbe?: string }> = ({ t, a, children, farbe = C.ink }) =>
  t > a - 0.05 ? (
    <span style={{ display: "inline-block", transform: `scale(${pop(t, a - 0.05, 280, 11)})`, color: farbe, margin: "0 10px" }}>{children}</span>
  ) : <span style={{ display: "inline-block", margin: "0 10px", opacity: 0 }}>{children}</span>;

const Zeichen: React.FC<{ t: number; a: number; gut: boolean }> = ({ t, a, gut }) => (t < a ? null : (
  <svg width={130} height={130} viewBox="0 0 130 130" style={{ transform: `scale(${knall(t, a)})` }}>
    <circle cx={65} cy={65} r={58} fill={gut ? C.green : C.red} stroke={C.ink} strokeWidth={8} />
    {gut
      ? <path d="M35 68 l20 20 l40-45" stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      : <path d="M42 42 L88 88 M88 42 L42 88" stroke="#fff" strokeWidth={14} strokeLinecap="round" />}
  </svg>
));

const Aufloesung: React.FC<{ t: number }> = ({ t }) => {
  const a1 = A("10", 2), a2 = A("1,10", 2), a3 = A("1,20");
  const aRicht = A("richtige"), a5 = A("5", 2), a105 = A("1,05"), a110 = A("1,10", 3);
  const xRot = E("1,20") + 0.05;
  const hakenAt = E("1,10", 3) + 0.05;
  const zeile1Dunkel = ease(t, aRicht, aRicht + 0.3);
  const glanz = t > hakenAt ? 1 - ease(t, hakenAt + 0.3, hakenAt + 1.2) : 0;
  return (
    <>
      <Mitte y={290}><Gross size={84}>Rechne nach:</Gross></Mitte>
      <Card style={{ left: 70, right: 70, top: 430, height: 210, display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - 0.55 * zeile1Dunkel }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 70, color: C.ink, whiteSpace: "nowrap" }}>
          <Teil t={t} a={a1}>0,10</Teil><Teil t={t} a={a2}>+ 1,10</Teil><Teil t={t} a={a3} farbe={C.red}>= 1,20</Teil>
        </div>
        <div style={{ position: "absolute", right: -40, top: -40 }}><Zeichen t={t} a={xRot} gut={false} /></div>
      </Card>
      {t > aRicht ? (
        <Mitte y={700} style={{ transform: `scale(${pop(t, aRicht)})` }}><Chip text="Richtige Antwort" bg={C.green} size={46} style={{ padding: "10px 30px" }} /></Mitte>
      ) : null}
      {t > a5 - 0.1 ? (
        <Card style={{ left: 70, right: 70, top: 800, height: 230, display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: `8px 8px 0 ${C.ink}, 0 0 ${80 * glanz}px ${rgba(C.green, 0.8 * glanz)}`, transform: `scale(${0.9 + 0.1 * pop(t, a5 - 0.1)})` }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 76, color: C.ink, whiteSpace: "nowrap" }}>
            <Teil t={t} a={a5} farbe={C.green}>0,05</Teil><Teil t={t} a={a105}>+ 1,05</Teil><Teil t={t} a={a110} farbe={C.green}>= 1,10</Teil>
          </div>
          <div style={{ position: "absolute", right: -40, top: -40 }}><Zeichen t={t} a={hakenAt} gut /></div>
        </Card>
      ) : null}
      {t > a5 ? (
        <Mitte y={1080} style={{ transform: `scale(${knall(t, a5)}) rotate(-4deg)` }}>
          <div style={{ background: C.green, border: `7px solid ${C.ink}`, borderRadius: 24, padding: "6px 40px", boxShadow: `8px 8px 0 ${C.ink}` }}>
            <Gross size={110} farbe="#fff">5 Cent!</Gross>
          </div>
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 7 · Warum wir reinfallen
// ---------------------------------------------------------------------------
const Wege: React.FC<{ t: number }> = ({ t }) => {
  const aAbk = A("Abkürzung"), aNach = A("nachzudenken"), aSelbst = A("Selbst"), aHarv = A("Harvard"), aHaelfte = A("Hälfte"), aFalsch = A("falsch", 2);
  const kurz = lin(t, aAbk - 0.1, aAbk + 0.4), lang = lin(t, aNach - 0.1, aNach + 1.0);
  const teil1 = 1 - ease(t, aSelbst - 0.25, aSelbst + 0.05);
  return (
    <>
      {teil1 > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: teil1, transform: `translateY(${-160 * (1 - teil1)}px)` }}>
          <Mitte y={290}><Gross size={80}>Die schnelle Abkürzung</Gross></Mitte>
          <svg width={1080} height={900} viewBox="0 0 1080 900" style={{ position: "absolute", left: 0, top: 400 }}>
            <path d="M200 160 L880 160" stroke={C.red} strokeWidth={28} strokeLinecap="round" fill="none" strokeDasharray={`${680 * kurz} 2000`} />
            <path d="M200 160 C200 600, 540 700, 600 480 S 880 300, 880 160" stroke={C.green} strokeWidth={22} strokeLinecap="round" fill="none"
              strokeDasharray={`${1300 * lang} 3000`} strokeOpacity={0.9} />
            <circle cx={200} cy={160} r={56} fill={C.paper2} stroke={C.ink} strokeWidth={10} />
            <circle cx={880} cy={160} r={56} fill={kurz > 0.99 ? C.red : C.paper2} stroke={C.ink} strokeWidth={10} />
            {kurz > 0.3 ? <path d="M520 40 L470 150 L530 150 L490 270 L600 110 L540 110 L580 40z" fill={C.yellow} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" transform={`scale(${pop(t, aAbk)})`} style={{ transformOrigin: "535px 150px" }} /> : null}
          </svg>
          <div style={{ position: "absolute", left: 360, top: 690, opacity: kurz }}><Chip text="Bauchgefühl" bg={C.red} size={44} /></div>
          <div style={{ position: "absolute", left: 420, top: 1150, opacity: lang }}><Chip text="Nachdenken" bg={C.green} size={44} /></div>
        </div>
      ) : null}
      {t > aSelbst - 0.1 ? (
        <>
          <Mitte y={290} style={{ opacity: pop(t, aSelbst) }}><Gross size={80}>Selbst an Elite-Unis</Gross></Mitte>
          <Mitte y={420} style={{ transform: `scale(${0.8 + 0.2 * pop(t, aHarv, 200, 12)})`, opacity: Math.min(1, pop(t, aHarv - 0.2) * 1.5) }}>
            <svg width={760} height={520} viewBox="0 0 760 520">
              <path d="M40 190 L380 40 L720 190z" fill={C.accent} stroke={C.ink} strokeWidth={12} strokeLinejoin="round" />
              <rect x={70} y={190} width={620} height={40} fill={C.paper2} stroke={C.ink} strokeWidth={10} />
              {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={110 + i * 120} y={230} width={56} height={210} fill={C.paper2} stroke={C.ink} strokeWidth={10} />)}
              <rect x={40} y={440} width={680} height={50} fill={C.paper2} stroke={C.ink} strokeWidth={10} />
            </svg>
          </Mitte>
          {t > aHaelfte - 0.1 ? (
            <Mitte y={900} style={{ transform: `scale(${knall(t, aHaelfte - 0.1)}) rotate(-5deg)` }}>
              <div style={{ background: C.red, border: `7px solid ${C.ink}`, borderRadius: 24, padding: "6px 40px", boxShadow: `8px 8px 0 ${C.ink}` }}>
                <Gross size={110} farbe="#fff">~50 % falsch</Gross>
              </div>
            </Mitte>
          ) : null}
          <SourceCard t={t} a={aFalsch} b={S8} meta="Shane Frederick · 2005" text="Harvard, MIT, Princeton: rund die Hälfte sagt 10 Cent" top={1080} />
        </>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 8 · Bonus: Seerosen
// ---------------------------------------------------------------------------
const ROSEN = Array.from({ length: 64 }, (_, i) => {
  const r = Math.sqrt((i + 0.5) / 64) * 300;
  const w = i * 2.39996;
  return { x: Math.cos(w) * r * 1.15, y: Math.sin(w) * r * 0.7 };
});
const Seerosen: React.FC<{ t: number }> = ({ t }) => {
  const aVerd = A("verdoppeln"), a48 = A("48"), aVoll = A("voll", 1), aHalb = A("halb"), aSchreib = A("Schreib's");
  // 1, 2, 4, 8 … bis voll: Verdopplung auf jedem Takt zwischen „verdoppeln“ und „voll“
  const stufe = Math.floor(interpolate(t, [aVerd, aVoll + 0.2], [0, 6.99], clamp));
  const n = t < aVerd ? 1 : Math.min(64, 2 ** stufe);
  const frage = t > aHalb;
  return (
    <>
      <Mitte y={290}><Gross size={80}>Noch eins für dich:</Gross></Mitte>
      <Mitte y={430}>
        <div style={{ position: "relative", width: 840, height: 560 }}>
          <svg width={840} height={560} viewBox="-420 -280 840 560">
            <ellipse rx={400} ry={260} fill={rgba(C.accent, 0.25)} stroke={C.ink} strokeWidth={12} />
            {ROSEN.slice(0, n).map((r, i) => (
              <g key={i} transform={`translate(${r.x} ${r.y}) scale(${frage && i >= 32 ? 0.25 : 1})`} opacity={frage && i >= 32 ? 0.3 : 1}>
                <circle r={34} fill={C.green} stroke={C.ink} strokeWidth={5} />
                <path d="M0 0 L34 -8 L30 10z" fill={rgba(C.accent, 0.25)} />
                <circle r={9} fill={C.red} />
              </g>
            ))}
          </svg>
          {frage ? (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Gross size={300} farbe={C.ink} style={{ transform: `scale(${knall(t, aHalb)})`, WebkitTextStroke: `8px ${C.paper2}` }}>?</Gross>
            </div>
          ) : null}
        </div>
      </Mitte>
      {t > a48 ? (
        <Mitte y={1010} style={{ gap: 20, transform: `scale(${pop(t, a48)})` }}>
          <Chip text="×2 pro Tag" bg={C.green} size={44} />
          <Chip text={t > aHalb ? "Tag 48: voll · halb = ?" : "Tag 48: voll"} bg={C.ink} size={44} />
        </Mitte>
      ) : null}
      {t > aSchreib - 0.1 ? (
        <Mitte y={1140} style={{ transform: `scale(${pop(t, aSchreib - 0.1, 260, 10)})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, background: C.accent, border: `6px solid ${C.ink}`, borderRadius: 26, padding: "12px 32px", boxShadow: `8px 8px 0 ${C.ink}` }}>
            <span style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 56, color: "#fff" }}>Antwort in die Kommentare</span>
            <svg width={60} height={70} viewBox="0 0 60 70" style={{ transform: `translateY(${Math.abs(Math.sin(t * 6)) * 10}px)` }}>
              <path d="M30 4 V56 M8 36 L30 62 L52 36" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
const STOSS = [
  ["Sekunden"], ["Prozent"], ["Ist"], ["Bereit"], ["zusammen", 1], ["mehr"], ["Wie"], ["10", 1], ["alle"],
  ["1,20"], ["5", 2], ["Rechne"], ["Schläger", 3], ["Zusammen", 2], ["1,05"], ["oder"], ["Seerosen"], ["Tagen"], ["1,10", 3], ["Abkürzung"], ["Harvard"], ["Hälfte"], ["verdoppeln"], ["48"], ["halb"], ["Schreib's"],
].map(([w, n]) => A(w as string, (n as number) ?? 1)).concat([KOSTET2]);
const stoss = (t: number) => STOSS.reduce((m, a) => Math.max(m, t < a ? 0 : t < a + 0.12 ? (t - a) / 0.12 : Math.max(0, 1 - (t - a - 0.12) / 0.5)), 0);

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = stoss(t);
  const cdEnde = CD + 5;
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      {t > S2 - 0.3 ? <Header t={t} a={S2} thema="Denksport" /> : null}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.05 * k}) translateY(${-14 * k}px)`, transformOrigin: "50% 40%" }}>
        <Szene t={t} a={S2} b={S3}><Nervoes t={t} /></Szene>
        <Szene t={t} a={S3} b={CD}><Raetsel t={t} /></Szene>
        <Szene t={t} a={CD} b={Math.min(cdEnde, S5)}><Countdown t={t} /></Szene>
        <Szene t={t} a={S5} b={S6}><Falsch t={t} /></Szene>
        <Szene t={t} a={S6} b={S7}><Aufloesung t={t} /></Szene>
        <Szene t={t} a={S7} b={S8}><Wege t={t} /></Szene>
        <Szene t={t} a={S8} b={ENDE + 0.6}><Seerosen t={t} /></Szene>
      </div>
      {t < S2 + 0.3 ? <div style={{ position: "absolute", inset: 0, opacity: 1 - ease(t, S2 - 0.15, S2 + 0.2) }}><Hook t={t} /></div> : null}
      <EndCard t={t} a={ENDE + 0.45} top={720} />
      {t < CD || t > cdEnde ? <Captions t={t} chunks={CHUNKS} /> : null}
    </Stage>
  );
};
