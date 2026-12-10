// Video „Abo-Trick“ – 9 Szenen nach Storyboard. Zeiten nur über Wortanker.
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  C, Captions, Card, Chip, EndCard, FPS, HEAD, Header, MONO, SourceCard, Stage, Stamp,
  at, clamp, countUp, de, ease, life, lin, makeChunks, pop, rgba, type Voice,
} from "../../basis/lib";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
const ENDE = WD[WD.length - 1].e;
export const DAUER = Math.ceil((V.dauer + 2.6) * FPS);

// ---------------------------------------------------------------------------
// Anker
// ---------------------------------------------------------------------------
const S2 = A("beginnt");
const S3 = A("Gratis");
const S4 = A("Anbieter");
const S5 = A("Rechnen");
const S6 = A("kündigen", 1);
const S7 = A("gute");
const S8 = A("Spieß");
const S9 = A("Nimm");

/** Szene: rein mit Pop ab a, raus nach oben ab b (0,25 s Überlappung). */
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
  <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", ...style }}>{children}</div>
);

const Gross: React.FC<{ children: React.ReactNode; size?: number; farbe?: string; style?: React.CSSProperties }> = ({ children, size = 96, farbe = C.ink, style }) => (
  <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: -2, color: farbe, textAlign: "center", ...style }}>{children}</div>
);

/** Kurze Kamerafahrt auf ein Schlüsselwort (0,35 s, +7 %). */
const zoom = (t: number, a: number) => 1 + 0.07 * (ease(t, a, a + 0.35) - ease(t, a + 1.2, a + 1.8));

// ---------------------------------------------------------------------------
// 1 · Hook: Handy mit Kontoauszug, Abbuchungen ploppen auf
// ---------------------------------------------------------------------------
const Handy: React.FC<{ w?: number; h?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ w = 700, h = 900, children, style }) => (
  <div style={{ position: "relative", width: w, height: h, borderRadius: 70, background: C.ink, padding: 22, boxShadow: `14px 14px 0 ${rgba(C.ink, 0.25)}`, ...style }}>
    <div style={{ position: "absolute", top: 34, left: "50%", width: 150, height: 34, borderRadius: 20, background: "#000", transform: "translateX(-50%)", zIndex: 2 }} />
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 52, background: C.paper2, overflow: "hidden" }}>{children}</div>
  </div>
);

const Buchung: React.FC<{ t: number; a: number; name: string; betrag: string; farbe: string }> = ({ t, a, name, betrag, farbe }) => {
  const p = pop(t, a, 260, 11);
  if (t < a) return null;
  const blitz = 1 - ease(t, a, a + 0.5);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "22px 26px", margin: "0 22px 18px", borderRadius: 26, border: `4px solid ${C.ink}`,
      background: blitz > 0.01 ? `color-mix(in srgb, ${C.red} ${Math.round(blitz * 35)}%, ${C.paper2})` : C.paper2,
      transform: `translateX(${(1 - p) * 300}px) scale(${0.9 + 0.1 * p})`, opacity: Math.min(1, p * 2) }}>
      <div style={{ width: 74, height: 74, borderRadius: 20, background: farbe, border: `4px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 40, color: "#fff" }}>{name[0]}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 36, color: C.ink }}>{name}</div>
        <div style={{ fontFamily: MONO, fontSize: 22, color: C.muted, letterSpacing: 2 }}>LASTSCHRIFT · ABO</div>
      </div>
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: C.red, whiteSpace: "nowrap" }}>−{betrag}</div>
    </div>
  );
};

const Hook: React.FC<{ t: number }> = ({ t }) => {
  const b1 = 0.12, b2 = A("kostet"), b3 = A("jedes");
  const aHund = A("Hunderte");
  const aRein = A("reingefallen");
  const wackel = Math.sin(t * 40) * 6 * (1 - ease(t, aRein, aRein + 0.4)) * (t > aRein ? 1 : 0);
  return (
    <>
      <Mitte y={270} style={{ transform: `scale(${zoom(t, aRein)}) rotate(${wackel * 0.3}deg)` }}>
        <Handy>
          <div style={{ padding: "96px 34px 20px", fontFamily: MONO, fontSize: 24, letterSpacing: 3, color: C.muted }}>KONTOAUSZUG · DEZEMBER</div>
          <div style={{ padding: "0 34px 26px", fontFamily: HEAD, fontWeight: 900, fontSize: 64, color: C.ink }}>Abbuchungen</div>
          <Buchung t={t} a={b1} name="StreamFlix" betrag="9,99 €" farbe={C.red} />
          <Buchung t={t} a={b2} name="MusicBox" betrag="12,99 €" farbe={C.accent} />
          <Buchung t={t} a={b3} name="FitApp Pro" betrag="7,99 €" farbe={C.green} />
        </Handy>
      </Mitte>
      {t > aHund ? (
        <Mitte y={870} style={{ transform: `rotate(-4deg) scale(${0.7 + 0.3 * pop(t, aHund, 240, 10)})` }}>
          <div style={{ background: C.yellow, border: `6px solid ${C.ink}`, borderRadius: 24, padding: "14px 40px", boxShadow: `10px 10px 0 ${C.ink}` }}>
            <Gross size={92}>Hunderte € pro Jahr</Gross>
          </div>
        </Mitte>
      ) : null}
      {t > aRein ? (
        <Mitte y={1080} style={{ opacity: pop(t, aRein) }}>
          <Chip text="Schon reingefallen?" bg={C.red} size={46} style={{ padding: "12px 30px" }} />
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 2 · Die Falle: leuchtender Gratis-Button, Finger tippt
// ---------------------------------------------------------------------------
const Finger: React.FC<{ x: number; y: number; druck: number; s?: number }> = ({ x, y, druck, s = 1 }) => (
  <svg width={260 * s} height={340 * s} viewBox="0 0 260 340" style={{ position: "absolute", left: x, top: y, transform: `scale(${1 - 0.1 * druck})`, transformOrigin: "30% 10%" }}>
    <path d="M70 20 q0-20 25-20 q25 0 25 20 v120 q10-25 35-18 q22 6 20 30 q15-18 35-8 q18 10 15 32 q20-10 30 8 q10 18 0 60 l-20 80 q-10 40-55 40 h-70 q-40 0-60-35 l-45-85 q-12-25 10-35 q20-8 35 15 l20 25z"
      fill={C.paper2} stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
    <path d="M80 30 q15-12 30 0" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
  </svg>
);

const Falle: React.FC<{ t: number }> = ({ t }) => {
  const aWorte = A("harmlosen");
  const aKost = A("kostenlos");
  const aTap = A("testen");
  const glow = 0.5 + 0.5 * Math.sin(t * 6);
  const druck = interpolate(t, [aTap - 0.15, aTap, aTap + 0.25], [0, 1, 0], clamp);
  const finger = ease(t, aKost - 0.2, aTap - 0.1);
  const wellen = t > aTap ? lin(t, aTap, aTap + 0.6) : 0;
  return (
    <>
      <Mitte y={300}>
        <div style={{ opacity: ease(t, aWorte, aWorte + 0.3), transform: `translateY(${(1 - ease(t, aWorte, aWorte + 0.3)) * 30}px)` }}>
          <Chip text="2 harmlose Worte" bg={C.ink} size={44} style={{ padding: "12px 30px" }} />
        </div>
      </Mitte>
      <Mitte y={560} style={{ transform: `scale(${(1 - 0.06 * druck) * zoom(t, aKost)})` }}>
        <div style={{ position: "relative", width: 900, padding: "60px 40px", borderRadius: 60, background: C.accent, border: `8px solid ${C.ink}`,
          boxShadow: `0 0 ${60 + 60 * glow}px ${rgba(C.accent, 0.75)}, 12px 12px 0 ${C.ink}` }}>
          <Gross size={88} farbe="#fff">Jetzt 30 Tage<br />gratis testen</Gross>
          {wellen > 0 && wellen < 1 ? (
            <div style={{ position: "absolute", left: "50%", top: "50%", width: 900 * (0.4 + wellen), height: 330 * (0.4 + wellen), borderRadius: 80,
              border: `8px solid ${C.accent}`, opacity: 1 - wellen, transform: "translate(-50%,-50%)" }} />
          ) : null}
        </div>
      </Mitte>
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${640 + 300 * (1 - finger)}px, ${700 + 500 * (1 - finger)}px)`, opacity: finger }}>
        <Finger x={0} y={0} druck={druck} />
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------
// 3 · Der Trick: Kartenfeld → Kalender blättert → Tag 30 rot → Geldschein fliegt
// ---------------------------------------------------------------------------
const Kalender: React.FC<{ tag: number; rot: boolean; s?: number }> = ({ tag, rot, s = 1 }) => (
  <div style={{ width: 600 * s, height: 620 * s, borderRadius: 40 * s, background: C.paper2, border: `8px solid ${C.ink}`, boxShadow: `12px 12px 0 ${C.ink}`, overflow: "hidden" }}>
    <div style={{ height: 150 * s, background: rot ? C.red : C.ink, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 52 * s, letterSpacing: 6, color: "#fff" }}>
      TESTPHASE
    </div>
    <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 290 * s, lineHeight: `${440 * s}px`, textAlign: "center", color: rot ? C.red : C.ink }}>{tag}</div>
  </div>
);

const Schein: React.FC<{ t: number; a: number; dx: number }> = ({ t, a, dx }) => {
  if (t < a) return null;
  const p = lin(t, a, a + 1.1);
  return (
    <div style={{ position: "absolute", left: 540 + dx * p * 520 - 150, top: 760 - 700 * p + 120 * Math.sin(p * 6), transform: `rotate(${p * 540 * Math.sign(dx)}deg)`, opacity: 1 - ease(t, a + 0.8, a + 1.1) }}>
      <div style={{ width: 300, height: 150, borderRadius: 16, background: C.green, border: `6px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 70, color: "#fff" }}>10 €</div>
    </div>
  );
};

const Trick: React.FC<{ t: number }> = ({ t }) => {
  const aRecht = A("rechtzeitig");
  const aDaten = A("Zahlungsdaten");
  const aNichts = A("nichts", 1);
  const aVerg = A("vergisst");
  const aAuto = A("automatisch");
  const aM1 = A("Monat", 1), aM2 = A("Monat", 2);
  const formRaus = ease(t, aNichts - 0.3, aNichts);
  const kal = ease(t, aNichts - 0.1, aNichts + 0.4);
  const tag = t < aVerg ? 1 : Math.min(30, 1 + Math.floor(29 * lin(t, aVerg, aAuto - 0.1)));
  const rot = t >= aAuto;
  const ziffern = "4921 0000 1234 5678";
  const n = Math.floor(ziffern.length * lin(t, aDaten, aDaten + 1.0));
  return (
    <>
      <div style={{ opacity: 1 - formRaus, transform: `translateY(${-80 * formRaus}px)` }}>
        <Mitte y={300}>
          <Gross size={120}>Gratis<span style={{ color: C.accent }}>*</span></Gross>
        </Mitte>
        {t > aRecht ? (
          <Mitte y={450} style={{ opacity: pop(t, aRecht) }}>
            <div style={{ fontFamily: MONO, fontSize: 40, color: C.muted, letterSpacing: 1 }}>*nur wenn du rechtzeitig kündigst</div>
          </Mitte>
        ) : null}
        {t > aDaten - 0.2 ? (
          <Card style={{ left: 110, right: 110, top: 600, padding: "40px 46px", transform: `scale(${0.85 + 0.15 * pop(t, aDaten - 0.2)})` }}>
            <div style={{ fontFamily: MONO, fontSize: 28, letterSpacing: 3, color: C.muted }}>KARTENNUMMER</div>
            <div style={{ marginTop: 14, border: `5px solid ${C.ink}`, borderRadius: 18, padding: "20px 26px", fontFamily: MONO, fontWeight: 700, fontSize: 56, color: C.ink, minHeight: 70 }}>
              {ziffern.slice(0, n)}<span style={{ opacity: Math.sin(t * 12) > 0 ? 1 : 0 }}>|</span>
            </div>
            <div style={{ display: "flex", gap: 24, marginTop: 24 }}>
              <div style={{ flex: 1, border: `5px solid ${C.line}`, borderRadius: 18, padding: "16px 22px", fontFamily: MONO, fontSize: 40, color: C.muted }}>MM/JJ</div>
              <div style={{ flex: 1, border: `5px solid ${C.line}`, borderRadius: 18, padding: "16px 22px", fontFamily: MONO, fontSize: 40, color: C.muted }}>CVC</div>
            </div>
          </Card>
        ) : null}
      </div>
      {kal > 0 ? (
        <Mitte y={330} style={{ opacity: kal, transform: `scale(${(0.8 + 0.2 * kal) * (rot ? 1 + 0.08 * (pop(t, aAuto, 300, 9) - 1) + 0.06 * (1 - ease(t, aAuto, aAuto + 0.4)) : 1)}) rotate(${Math.sin(tag * 1.7) * 2}deg)` }}>
          <Kalender tag={tag} rot={rot} />
        </Mitte>
      ) : null}
      {t > aAuto ? (
        <Mitte y={1040} style={{ opacity: pop(t, aAuto + 0.2) }}>
          <Chip text="Abo läuft automatisch weiter" bg={C.red} size={44} style={{ padding: "12px 28px" }} />
        </Mitte>
      ) : null}
      <Schein t={t} a={aM1} dx={1} />
      <Schein t={t} a={aM2} dx={-1} />
    </>
  );
};

// ---------------------------------------------------------------------------
// 4 · Warum es funktioniert: Gehirn mit Zahnrädern + zufriedener Anbieter
// ---------------------------------------------------------------------------
const Zahnrad: React.FC<{ r: number; dreh: number; farbe: string }> = ({ r, dreh, farbe }) => {
  const z = 10;
  const pts: string[] = [];
  for (let i = 0; i < z * 2; i++) {
    const w = (Math.PI * i) / z;
    const rr = i % 2 ? r : r * 1.18;
    const w2 = w + Math.PI / z;
    pts.push(`${Math.cos(w) * rr},${Math.sin(w) * rr}`, `${Math.cos(w2 - 0.12) * rr},${Math.sin(w2 - 0.12) * rr}`);
  }
  return (
    <g transform={`rotate(${dreh})`}>
      <polygon points={pts.join(" ")} fill={farbe} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <circle r={r * 0.35} fill={C.paper2} stroke={C.ink} strokeWidth={8} />
    </g>
  );
};

const Anbieter: React.FC<{ t: number; reib: number }> = ({ t, reib }) => {
  const h = Math.sin(t * 22) * 14 * reib;
  return (
    <svg width={360} height={520} viewBox="0 0 360 520">
      <rect x={110} y={20} width={140} height={110} rx={10} fill={C.ink} />
      <rect x={70} y={120} width={220} height={26} rx={10} fill={C.ink} />
      <circle cx={180} cy={220} r={80} fill={C.paper2} stroke={C.ink} strokeWidth={10} />
      <path d="M140 205 q12-12 24 0 M196 205 q12-12 24 0" stroke={C.ink} strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M135 245 q45 45 90 0" stroke={C.ink} strokeWidth={10} fill={C.red} strokeLinejoin="round" />
      <path d="M70 520 q0-200 110-210 q110 10 110 210z" fill={C.accent} stroke={C.ink} strokeWidth={10} />
      <circle cx={180 - 30 + h} cy={410} r={42} fill={C.paper2} stroke={C.ink} strokeWidth={9} />
      <circle cx={180 + 30 - h} cy={410} r={42} fill={C.paper2} stroke={C.ink} strokeWidth={9} />
    </svg>
  );
};

const Warum: React.FC<{ t: number }> = ({ t }) => {
  const aKlein = A("Kleine");
  const aTust = A("nichts", 2);
  const aAktiv = A("aktiv");
  const aGenau = A("genau", 2);
  const g1 = pop(t, aKlein, 220, 12), g2 = pop(t, aTust, 220, 12);
  const dreh = (t - S4) * 70;
  const anb = pop(t, aAktiv, 180, 13);
  const verschieb = 150 * ease(t, aAktiv - 0.2, aAktiv + 0.3);
  return (
    <>
      <Mitte y={290}>
        <Gross size={78} farbe={C.ink}>Sie wissen, wie du tickst.</Gross>
      </Mitte>
      <div style={{ position: "absolute", left: 540 - 380 - verschieb, top: 430, opacity: Math.min(1, pop(t, A("tickst") - 0.1) * 1.5), transform: `scale(${zoom(t, aKlein) * (0.6 + 0.4 * pop(t, A("tickst") - 0.1, 220, 11))})` }}>
        <svg width={760} height={700} viewBox="-380 -340 760 700">
          <path d="M-300 40 q-60-220 120-290 q80-60 180-10 q170-40 230 110 q90 120-20 230 q-40 130-200 110 q-80 70-180 10 q-170 20-130-160z"
            fill={rgba(C.accent, 0.18)} stroke={C.ink} strokeWidth={12} strokeLinejoin="round" />
          {g1 > 0.01 ? (
            <g transform={`translate(-110,-30) scale(${g1})`}>
              <Zahnrad r={110} dreh={dreh} farbe={C.yellow} />
            </g>
          ) : null}
          {g2 > 0.01 ? (
            <g transform={`translate(120,90) scale(${g2})`}>
              <Zahnrad r={95} dreh={-dreh * 1.15 + 10} farbe={C.red} />
            </g>
          ) : null}
        </svg>
        {g1 > 0.01 ? <div style={{ position: "absolute", left: 60, top: 560, opacity: g1 }}><Chip text="Vergessen" bg={C.yellow} size={44} /></div> : null}
        {g2 > 0.01 ? <div style={{ position: "absolute", left: 340, top: 640, opacity: g2 }}><Chip text="Bequemlichkeit" bg={C.red} size={44} /></div> : null}
      </div>
      {t > aAktiv ? (
        <div style={{ position: "absolute", left: 660, top: 560 + (1 - anb) * 200, opacity: Math.min(1, anb * 1.5), transform: `scale(${zoom(t, aGenau)})` }}>
          <Anbieter t={t} reib={t > aGenau - 0.2 ? 1 : 0.4} />
        </div>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 5 · Die Rechnung: 3 Abos → Münzturm → Zähler 360 € → jeder Vierte
// ---------------------------------------------------------------------------
const AppIcon: React.FC<{ farbe: string; buchstabe: string; s?: number }> = ({ farbe, buchstabe, s = 1 }) => (
  <div style={{ width: 200 * s, height: 200 * s, borderRadius: 52 * s, background: farbe, border: `7px solid ${C.ink}`, boxShadow: `8px 8px 0 ${C.ink}`,
    display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 120 * s, color: "#fff" }}>{buchstabe}</div>
);

const Muenze: React.FC<{ y: number }> = ({ y }) => (
  <div style={{ position: "absolute", left: -110, top: y, width: 220, height: 56, borderRadius: "50%", background: C.yellow, border: `6px solid ${C.ink}`, boxShadow: `0 8px 0 ${mischeDunkel}` }} />
);
const mischeDunkel = "#b8860b";

const Rechnung: React.FC<{ t: number }> = ({ t }) => {
  const aDrei = A("Drei"), aVerg = A("vergessene"), aAbos = A("Abos", 1), aZehn = A("zehn");
  const a30 = A("30", 2), a360 = A("360"), aDinge = A("Dinge");
  const aAllein = A("allein"), aVierte = A("Vierte");
  const icons = [aDrei, aVerg, aAbos];
  const turm = ease(t, a30 - 0.3, a30 + 0.3);
  const teilA = 1 - ease(t, aAllein - 0.25, aAllein + 0.05);
  const wert = t < a360 ? Math.round(countUp(t, a30, a30 + 0.6, 30)) : Math.round(countUp(t, a360, a360 + 0.9, 360, 30));
  const muenzen = Math.round(interpolate(t, [a30, a30 + 0.6, a360, a360 + 0.9], [0, 4, 4, 12], clamp));
  return (
    <>
      {teilA > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: teilA, transform: `translateY(${-160 * (1 - teilA)}px)` }}>
          {t < aDrei + 0.2 ? (
            <Mitte y={620} style={{ opacity: 1 - ease(t, aDrei - 0.2, aDrei + 0.1), transform: `scale(${0.8 + 0.2 * pop(t, S5, 240, 11)})` }}>
              <div style={{ background: C.yellow, border: `6px solid ${C.ink}`, borderRadius: 26, padding: "20px 44px", boxShadow: `10px 10px 0 ${C.ink}`, transform: "rotate(-3deg)" }}>
                <Gross size={110}>Rechnen wir mal</Gross>
              </div>
            </Mitte>
          ) : null}
          <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", gap: 50, transform: `translateY(${-40 * turm}px) scale(${1 - 0.35 * turm})` }}>
            {icons.map((a, i) => (t > a ? (
              <div key={i} style={{ transform: `scale(${pop(t, a, 260, 11)}) rotate(${(i - 1) * 6}deg)`, position: "relative" }}>
                <AppIcon farbe={[C.red, C.accent, C.green][i]} buchstabe={["S", "M", "F"][i]} />
                {t > aZehn ? <div style={{ position: "absolute", left: 20, top: -40, opacity: pop(t, aZehn + i * 0.08) }}><Chip text="10 €" bg={C.ink} size={40} /></div> : null}
              </div>
            ) : null))}
          </div>
          {turm > 0.01 ? (
            <div style={{ position: "absolute", left: 300, top: 1060, opacity: turm }}>
              {Array.from({ length: muenzen }).map((_, i) => <Muenze key={i} y={-i * 38} />)}
            </div>
          ) : null}
          {turm > 0.01 ? (
            <div style={{ position: "absolute", left: 450, top: 600, opacity: turm, whiteSpace: "nowrap", transform: `scale(${zoom(t, a360)})` }}>
              <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 170, lineHeight: 1, color: t >= a360 ? C.red : C.ink }}>{de(wert)} €</div>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 48, letterSpacing: 4, color: C.muted, marginTop: 10 }}>{t >= a360 ? "PRO JAHR" : "PRO MONAT"}</div>
            </div>
          ) : null}
          {t > a360 + 0.5 ? (
            <Mitte y={1110} style={{ opacity: pop(t, a360 + 0.5) }}>
              <div style={{ background: C.yellow, border: `6px solid ${C.ink}`, borderRadius: 22, padding: "10px 34px", boxShadow: `8px 8px 0 ${C.ink}` }}>
                <Gross size={66}>3 × 10 € = 360 € / Jahr</Gross>
              </div>
            </Mitte>
          ) : null}
          {t > aDinge ? (
            <div style={{ position: "absolute", left: 480, top: 900, opacity: pop(t, aDinge), transform: "rotate(-6deg)" }}>
              <Chip text="nie benutzt" bg={C.red} size={42} />
            </div>
          ) : null}
        </div>
      ) : null}
      {t > aAllein - 0.1 ? (
        <>
          <SourceCard t={t} a={aVierte + 0.2} meta="Bango-Studie · Abo-Inhaber" text="27 % zahlen für ein Abo, das sie nicht nutzen" />
          <Mitte y={620} style={{ gap: 40, opacity: pop(t, aAllein) }}>
            {[0, 1, 2, 3].map((i) => {
              const mark = i === 3 && t > aVierte;
              const p = mark ? pop(t, aVierte, 260, 10) : 0;
              return (
                <svg key={i} width={190} height={420} viewBox="0 0 190 420" style={{ transform: `scale(${1 + 0.18 * p}) translateY(${(1 - pop(t, aAllein + i * 0.1)) * 80}px)` }}>
                  <circle cx={95} cy={80} r={62} fill={mark ? C.red : C.paper2} stroke={C.ink} strokeWidth={10} />
                  <path d="M10 420 q0-250 85-250 q85 0 85 250z" fill={mark ? C.red : C.paper2} stroke={C.ink} strokeWidth={10} />
                </svg>
              );
            })}
          </Mitte>
          {t > aVierte ? (
            <Mitte y={1100} style={{ opacity: pop(t, aVierte) }}>
              <Gross size={84}>Jeder <span style={{ color: C.red }}>Vierte</span></Gross>
            </Mitte>
          ) : null}
        </>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 6 · Kündigung: Labyrinth, Pop-ups, Figur wird kleiner
// ---------------------------------------------------------------------------
const LAB = [
  "M60 60 H640 V640 H60 Z", "M60 180 H480", "M180 180 V520", "M300 60 V300 H560", "M560 180 V500", "M180 400 H440 V520",
  "M440 520 H640", "M300 400 V640", "M60 520 H180", "M420 300 V400",
];
const Labyrinth: React.FC<{ s: number; bruch?: number; figur: number; t: number }> = ({ s, bruch = 0, figur, t }) => (
  <svg width={700 * s} height={700 * s} viewBox="0 0 700 700">
    {LAB.map((d, i) => (
      <path key={i} d={d} fill="none" stroke={C.ink} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round"
        transform={bruch > 0 ? `translate(${Math.cos(i * 2.1) * 900 * bruch} ${Math.sin(i * 1.7) * 900 * bruch - 200 * bruch}) rotate(${i * 40 * bruch} 350 350)` : undefined}
        opacity={1 - bruch} />
    ))}
    {bruch < 0.5 ? (
      <g transform={`translate(${120 + 30 * Math.sin(t * 3)} ${120 + 20 * Math.cos(t * 2.3)}) scale(${figur})`}>
        <circle cx={0} cy={-30} r={22} fill={C.accent} stroke={C.ink} strokeWidth={7} />
        <path d="M-25 40 q0-45 25-45 q25 0 25 45z" fill={C.accent} stroke={C.ink} strokeWidth={7} />
      </g>
    ) : null}
  </svg>
);

const Popup: React.FC<{ t: number; a: number; x: number; y: number; titel: string; knopf: string; farbe?: string }> = ({ t, a, x, y, titel, knopf, farbe = C.accent }) => {
  if (t < a) return null;
  const p = pop(t, a, 280, 11);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 600, transform: `scale(${0.5 + 0.5 * p}) rotate(${(x % 7) - 3}deg)`, opacity: Math.min(1, p * 2) }}>
      <Card style={{ position: "relative", padding: "26px 32px" }}>
        <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 52, color: C.ink, lineHeight: 1.05 }}>{titel}</div>
        <div style={{ marginTop: 18, display: "flex", gap: 16 }}>
          <Chip text={knopf} bg={farbe} size={32} />
          <span style={{ fontFamily: MONO, fontSize: 22, color: C.line, alignSelf: "center" }}>kündigen</span>
        </div>
      </Card>
    </div>
  );
};

const Kuendigung: React.FC<{ t: number }> = ({ t }) => {
  const aKomp = A("kompliziert"), aVer = A("Versteckte"), aKlick = A("Klicks"), aSicher = A("sicher"), aRab = A("Rabatt"), aAuf = A("aufgibst");
  const figur = interpolate(t, [S6, aAuf + 0.5], [1.6, 0.6], clamp);
  return (
    <>
      <Mitte y={290}><Gross size={84}>Kündigen? <span style={{ color: C.red }}>Viel Glück.</span></Gross></Mitte>
      <Mitte y={440} style={{ transform: `scale(${zoom(t, aKomp)}) rotate(${Math.sin(t * 1.3) * 2}deg)` }}>
        <Labyrinth s={1.15} figur={figur} t={t} />
      </Mitte>
      <Popup t={t} a={aVer} x={90} y={470} titel="Menü › Konto › Mehr › …" knopf="Weiter" farbe={C.muted} />
      <Popup t={t} a={aKlick} x={390} y={640} titel="Seite 7 von 12" knopf="Weiter" farbe={C.muted} />
      <Popup t={t} a={aSicher} x={110} y={820} titel="Bist du sicher?" knopf="Abo behalten" />
      <Popup t={t} a={aRab} x={380} y={980} titel="Hier sind 50 % Rabatt!" knopf="Angebot sichern" farbe={C.green} />
    </>
  );
};

// ---------------------------------------------------------------------------
// 7 · Deine Rechte: roter Button zerschlägt das Labyrinth, Richterhammer, Stempel
// ---------------------------------------------------------------------------
const Hammer: React.FC<{ schlag: number }> = ({ schlag }) => (
  <svg width={520} height={440} viewBox="0 0 520 440">
    <rect x={40} y={380} width={300} height={44} rx={12} fill={C.muted} stroke={C.ink} strokeWidth={8} />
    <g transform={`rotate(${-38 + 38 * schlag} 400 360)`}>
      <rect x={230} y={70} width={44} height={300} rx={14} fill="#a0522d" stroke={C.ink} strokeWidth={8} transform="rotate(-50 252 220)" />
      <rect x={70} y={150} width={230} height={110} rx={18} fill="#8b4513" stroke={C.ink} strokeWidth={9} transform="rotate(-50 185 205)" />
    </g>
  </svg>
);

const Rechte: React.FC<{ t: number }> = ({ t }) => {
  const aButton = A("Kündigungsbutton"), a2022 = A("2022"), aBGH = A("Bundesgerichtshof"), aEnt = A("entschieden");
  const aRab = A("Rabatt-Angebote"), aBeste = A("Beste"), aSofort = A("sofort", 1);
  const knall = pop(t, aButton, 260, 10);
  const bruch = ease(t, aButton + 0.05, aButton + 0.9);
  const teil1 = 1 - ease(t, aBGH - 0.25, aBGH + 0.05);
  const schlag = interpolate(t, [aEnt - 0.25, aEnt, aEnt + 0.15], [0, 1, 1], clamp);
  const teil2 = t > aBGH - 0.1 ? 1 - ease(t, aBeste - 0.25, aBeste + 0.05) : 0;
  return (
    <>
      {teil1 > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: teil1, transform: `translateY(${-160 * (1 - teil1)}px)` }}>
          <Mitte y={300}><Gross size={84} farbe={C.green}>Die gute Nachricht:</Gross></Mitte>
          <Mitte y={440}><Labyrinth s={1.0} bruch={bruch} figur={0.6} t={t} /></Mitte>
          {t > aButton - 0.1 ? (
            <Mitte y={620} style={{ transform: `scale(${(2.2 - 1.2 * knall)})`, opacity: Math.min(1, knall * 2) }}>
              <div style={{ background: C.red, border: `8px solid ${C.ink}`, borderRadius: 40, padding: "40px 60px", boxShadow: `12px 12px 0 ${C.ink}` }}>
                <Gross size={78} farbe="#fff">Verträge hier kündigen</Gross>
              </div>
            </Mitte>
          ) : null}
          {t > a2022 ? <Mitte y={1170} style={{ opacity: pop(t, a2022), transform: `scale(${0.8 + 0.2 * pop(t, a2022, 260, 10)})` }}><Chip text="Pflicht seit 2022 · § 312k BGB" bg={C.ink} size={40} style={{ padding: "12px 26px" }} /></Mitte> : null}
        </div>
      ) : null}
      {teil2 > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: teil2 * Math.min(1, pop(t, aBGH) * 1.4), transform: `translateY(${-160 * (1 - teil2)}px)` }}>
          <Mitte y={300}><Gross size={80}>Bundesgerichtshof</Gross></Mitte>
          <Mitte y={420} style={{ transform: `translateY(${schlag > 0.99 ? Math.sin((t - aEnt) * 60) * 10 * (1 - ease(t, aEnt, aEnt + 0.4)) : 0}px)` }}>
            <div style={{ transform: "scale(1.55)", transformOrigin: "center top", height: 640 }}><Hammer schlag={schlag} /></div>
          </Mitte>
          {t > aRab ? (
            <Mitte y={980} style={{ opacity: pop(t, aRab) }}>
              <div style={{ position: "relative" }}>
                <Chip text="50 % Rabatt beim Kündigen" bg={C.muted} size={46} style={{ padding: "12px 28px" }} />
                <div style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 12, background: C.red, transform: `rotate(-4deg) scaleX(${ease(t, aRab + 0.2, aRab + 0.5)})`, transformOrigin: "left" }} />
              </div>
            </Mitte>
          ) : null}
          <SourceCard t={t} a={aEnt + 0.3} b={aBeste} meta="BGH · 16.07.2026 · I ZR 200/25" text="Keine Rabatte auf der Kündigungsseite" top={1110} />
        </div>
      ) : null}
      {t > aBeste - 0.1 ? (
        <>
          <Mitte y={330} style={{ opacity: pop(t, aBeste) }}><Gross size={84}>Button fehlt oder versteckt?</Gross></Mitte>
          <Mitte y={560} style={{ opacity: pop(t, aBeste + 0.2), transform: `scale(${0.85 + 0.15 * pop(t, aBeste + 0.2)})` }}>
            <div style={{ width: 640, height: 260, borderRadius: 40, border: `10px dashed ${C.line}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Gross size={150} farbe={C.line}>?</Gross>
            </div>
          </Mitte>
          <Stamp t={t} a={aSofort} text="Kein Button = sofort raus" x={540} y={1000} size={72} rot={-7} farbe={C.green} />
        </>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 8 · Drei Tipps
// ---------------------------------------------------------------------------
const IconHaken = () => (
  <svg width={130} height={130} viewBox="0 0 130 130"><circle cx={65} cy={65} r={58} fill={C.green} stroke={C.ink} strokeWidth={8} /><path d="M35 68 l20 20 l40-45" stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const IconWecker: React.FC<{ t: number }> = ({ t }) => (
  <svg width={130} height={130} viewBox="0 0 130 130" style={{ transform: `rotate(${Math.sin(t * 40) * 8}deg)` }}>
    <circle cx={65} cy={72} r={50} fill={C.yellow} stroke={C.ink} strokeWidth={8} /><path d="M65 72 V45 M65 72 H88" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
    <circle cx={25} cy={25} r={16} fill={C.ink} /><circle cx={105} cy={25} r={16} fill={C.ink} />
  </svg>
);
const IconLupe = () => (
  <svg width={130} height={130} viewBox="0 0 130 130"><circle cx={55} cy={55} r={38} fill={C.paper2} stroke={C.ink} strokeWidth={10} /><path d="M83 83 L118 118" stroke={C.ink} strokeWidth={16} strokeLinecap="round" /><path d="M38 48 H72 M38 62 H64" stroke={C.accent} strokeWidth={7} strokeLinecap="round" /></svg>
);

const Tipps: React.FC<{ t: number }> = ({ t }) => {
  const a1 = A("Erstens"), a2 = A("Zweitens"), a3 = A("Drittens");
  const aKonto = A("Kontoauszug"), aStore = A("Store"), aPlay = A("Play"), aFliegt = A("fliegt");
  const rows = [
    { a: a1, n: "1", titel: "Probeabo sofort kündigen", icon: <IconHaken />, farbe: C.green },
    { a: a2, n: "2", titel: "Erinnerung: 2 Tage vorher", icon: <IconWecker t={t} />, farbe: C.yellow },
    { a: a3, n: "3", titel: "Monatlicher Abo-Check", icon: <IconLupe />, farbe: C.accent },
  ];
  return (
    <>
      <Mitte y={290} style={{ opacity: 1 - ease(t, a1 - 0.3, a1) * 0.0 }}><Gross size={80}>So drehst du den Spieß um</Gross></Mitte>
      {rows.map((r, i) => (t > r.a - 0.05 ? (
        <Card key={i} style={{ left: 90, right: 90, top: 470 + i * 230, height: 200, display: "flex", alignItems: "center", gap: 30, padding: "0 34px",
          opacity: Math.min(1, pop(t, r.a) * 1.5), transform: `translateX(${(1 - pop(t, r.a, 220, 13)) * -400}px) scale(${t > r.a && t < (rows[i + 1]?.a ?? S9) ? 1.03 : 1})` }}>
          <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 150, color: r.farbe, WebkitTextStroke: `5px ${C.ink}`, width: 110, textAlign: "center" }}>{r.n}</div>
          {r.icon}
          <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 52, lineHeight: 1.05, color: C.ink, flex: 1 }}>{r.titel}</div>
        </Card>
      ) : null))}
      {t > A("Testphase") - 0.1 && t < a2 + 0.3 ? (
        <Card style={{ left: 120, right: 120, top: 720, padding: "30px 36px", background: C.yellow, opacity: life(t, A("Testphase") - 0.1, a2 - 0.1),
          transform: `scale(${0.85 + 0.15 * pop(t, A("Testphase") - 0.1, 240, 11)}) rotate(-2deg)` }}>
          <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 60, lineHeight: 1.05, color: C.ink }}>Testphase läuft trotzdem bis zum Ende ✓</div>
        </Card>
      ) : null}
      <Mitte y={1160} style={{ gap: 18 }}>
        {[["Kontoauszug", aKonto], ["App Store", aStore], ["Google Play", aPlay]].map(([txt, a]) =>
          t > (a as number) ? (
            <div key={txt as string} style={{ transform: `scale(${pop(t, a as number, 260, 11)}) translateY(${t > aFliegt ? -900 * ease(t, aFliegt, aFliegt + 0.5) : 0}px)` }}>
              <Chip text={txt as string} bg={C.ink} size={34} />
            </div>
          ) : null)}
      </Mitte>
    </>
  );
};

// ---------------------------------------------------------------------------
// 9 · Abschluss: Handy, Abo-Übersicht, Münzen zurück ins Portemonnaie, Kommentar
// ---------------------------------------------------------------------------
const Schalter: React.FC<{ an: boolean }> = ({ an }) => (
  <div style={{ width: 110, height: 60, borderRadius: 30, background: an ? C.green : C.line, border: `5px solid ${C.ink}`, position: "relative" }}>
    <div style={{ position: "absolute", top: 4, left: an ? 54 : 4, width: 42, height: 42, borderRadius: "50%", background: "#fff", border: `4px solid ${C.ink}` }} />
  </div>
);

const Abschluss: React.FC<{ t: number }> = ({ t }) => {
  const aCheck = A("check"), aSchreib = A("schreib"), aKomm = A("Kommentare"), aGef = A("gefunden");
  const hand = pop(t, S9, 160, 14);
  const aus = [aCheck + 0.1, aCheck + 0.45, aCheck + 0.8];
  const raus = ease(t, ENDE + 0.2, ENDE + 0.5);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - raus }}>
      <div style={{ position: "absolute", left: 90, top: 290 + (1 - hand) * 700, transform: `rotate(${-6 + 6 * hand}deg)` }}>
        <Handy w={480} h={780}>
          <div style={{ padding: "90px 30px 16px", fontFamily: HEAD, fontWeight: 900, fontSize: 52, color: C.ink }}>Meine Abos</div>
          {["StreamFlix", "MusicBox", "FitApp Pro"].map((n, i) => (
            <div key={n} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "0 22px 18px", padding: "20px 22px", border: `4px solid ${C.ink}`, borderRadius: 22,
              background: t > aus[i] ? rgba(C.green, 0.12) : C.paper2 }}>
              <span style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 34, color: t > aus[i] ? C.muted : C.ink, textDecoration: t > aus[i] ? "line-through" : "none" }}>{n}</span>
              <Schalter an={!(t > aus[i])} />
            </div>
          ))}
        </Handy>
      </div>
      {/* Portemonnaie */}
      <div style={{ position: "absolute", left: 640, top: 840, opacity: ease(t, aCheck, aCheck + 0.3) }}>
        <svg width={340} height={260} viewBox="0 0 340 260">
          <rect x={10} y={40} width={320} height={210} rx={34} fill="#8b5a2b" stroke={C.ink} strokeWidth={10} />
          <rect x={200} y={110} width={140} height={80} rx={20} fill="#a0522d" stroke={C.ink} strokeWidth={9} />
          <circle cx={245} cy={150} r={12} fill={C.yellow} stroke={C.ink} strokeWidth={5} />
        </svg>
      </div>
      {aus.map((a, i) => {
        if (t < a) return null;
        const p = lin(t, a, a + 0.8);
        if (p >= 1) return null;
        const x0 = 470, y0 = 470 + i * 120, x1 = 760, y1 = 900;
        return (
          <div key={i} style={{ position: "absolute", left: x0 + (x1 - x0) * p, top: y0 + (y1 - y0) * p - 260 * Math.sin(p * Math.PI), width: 90, height: 90, borderRadius: "50%",
            background: C.yellow, border: `6px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 900, fontSize: 48, color: C.ink }}>€</div>
        );
      })}
      {t > aSchreib ? (
        <div style={{ position: "absolute", left: 600, top: 360, transform: `scale(${pop(t, aKomm - 0.1, 260, 10)})`, transformOrigin: "left bottom" }}>
          <div style={{ position: "relative", background: C.accent, border: `7px solid ${C.ink}`, borderRadius: 40, padding: "26px 34px", boxShadow: `10px 10px 0 ${C.ink}`, width: 380 }}>
            <div style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 50, color: "#fff", lineHeight: 1.05 }}>Wie viel hast du gefunden?</div>
            {t > aGef ? <div style={{ marginTop: 12, fontFamily: MONO, fontWeight: 800, fontSize: 40, color: C.yellow, opacity: pop(t, aGef) }}>+ 360 € 🔥</div> : null}
            <div style={{ position: "absolute", left: 40, bottom: -46, width: 0, height: 0, borderLeft: "26px solid transparent", borderRight: "26px solid transparent", borderTop: `46px solid ${C.ink}` }} />
          </div>
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------------------
const STOSS = [
  ["Hunderte"], ["reingefallen"], ["kostenlos"], ["Zahlungsdaten"], ["nichts", 1], ["automatisch"], ["Kleine"], ["aktiv"],
  ["Drei"], ["360"], ["Dinge"], ["Vierte"], ["kompliziert"], ["sicher"], ["gute"], ["Kündigungsbutton"], ["entschieden"],
  ["Beste"], ["sofort", 1], ["Frist"], ["Erstens"], ["Probeabo"], ["Testphase"], ["Zweitens"], ["Erinnerung"], ["Drittens"],
  ["Kontoauszug"], ["fliegt"], ["check"], ["Kommentare"],
  ["testen"], ["rechtzeitig"], ["Tagen"], ["tickst"], ["weh"], ["behalten"], ["zehn"], ["allein"], ["Klicks"], ["Rabatt"],
  ["aufgibst"], ["2022"], ["Bundesgerichtshof"], ["Rabatt-Angebote"], ["Fehlt"], ["Abo-Check"], ["Handy"], ["gefunden"], ["Monat", 2],
].map(([w, n]) => A(w as string, (n as number) ?? 1));
/** Kurzer Kamerastoß auf Schlüsselwörter: +5 % in 0,12 s, zurück in 0,5 s. */
const stoss = (t: number) => STOSS.reduce((m, a) => Math.max(m, t < a ? 0 : t < a + 0.12 ? (t - a) / 0.12 : Math.max(0, 1 - (t - a - 0.12) / 0.5)), 0);

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = stoss(t);
  return (
    <Stage>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.05 * k}) translateY(${-14 * k}px)`, transformOrigin: "50% 40%" }}>
      <Audio src={staticFile(V.audio)} />
      <Header t={t} a={0.6} thema="Abo-Falle" />
      <Szene t={t} a={0} b={S2}><Hook t={t} /></Szene>
      <Szene t={t} a={S2} b={S3}><Falle t={t} /></Szene>
      <Szene t={t} a={S3} b={S4}><Trick t={t} /></Szene>
      <Szene t={t} a={S4} b={S5}><Warum t={t} /></Szene>
      <Szene t={t} a={S5} b={S6}><Rechnung t={t} /></Szene>
      <Szene t={t} a={S6} b={S7}><Kuendigung t={t} /></Szene>
      <Szene t={t} a={S7} b={S8}><Rechte t={t} /></Szene>
      <Szene t={t} a={S8} b={S9}><Tipps t={t} /></Szene>
      <Szene t={t} a={S9} b={ENDE + 0.6}><Abschluss t={t} /></Szene>
      </div>
      <EndCard t={t} a={ENDE + 0.45} top={720} />
      <Captions t={t} chunks={CHUNKS} />
    </Stage>
  );
};

void life;
