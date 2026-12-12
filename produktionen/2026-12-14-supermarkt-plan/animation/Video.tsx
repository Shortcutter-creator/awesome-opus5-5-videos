// Video „Der Supermarkt-Plan“ – Alltagsfalle. Zeiten nur über Wortanker.
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  C, Captions, Chip, EndCard, FPS, HEAD, Header, MONO, SourceCard, Stage, Stamp,
  at, clamp, countUp, ease, endOf, lin, makeChunks, pop, rgba, type Voice,
} from "../../basis/lib";
import daten from "./woerter.json";

const V = daten as unknown as Voice;
const WD = V.words;
const CHUNKS = makeChunks(WD);
const A = (w: string, n: number | { ab: number } = 1) => at(WD, w, n);
const E = (w: string, n: number | { ab: number } = 1) => endOf(WD, w, n);
const ENDE = WD[WD.length - 1].e;
export const DAUER = Math.ceil((V.dauer + 2.6) * FPS);

const S2 = A("Zufall");
const S4 = A("Vorne");
const S5 = A("Regal");
const S6 = A("sogar");
const S7 = A("Kasse");
const S8 = A("Also");
const S9 = A("Welchen");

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
const knall = (t: number, a: number) => interpolate(t, [a, a + 0.12, a + 0.22], [2.2, 0.94, 1], clamp);

// ---------------------------------------------------------------------------
// Figuren
// ---------------------------------------------------------------------------
const Milch: React.FC<{ s?: number; haken?: number }> = ({ s = 1, haken = 0 }) => (
  <svg width={260 * s} height={420 * s} viewBox="0 0 260 420">
    <path d="M40 120 L80 40 H180 L220 120 V400 H40z" fill={C.paper2} stroke={C.ink} strokeWidth={12} strokeLinejoin="round" />
    <path d="M80 40 L110 120 H220 M110 120 V400" fill="none" stroke={C.ink} strokeWidth={8} />
    <rect x={70} y={6} width={80} height={36} rx={6} fill={C.yellow} stroke={C.ink} strokeWidth={8} />
    <rect x={40} y={200} width={180} height={110} fill={C.yellow} stroke={C.ink} strokeWidth={8} />
    <text x={130} y={272} textAnchor="middle" fontFamily={HEAD} fontWeight={900} fontSize={54} fill={C.ink}>MILCH</text>
    {haken > 0 ? (
      <g transform={`translate(190 60) scale(${haken})`}>
        <circle r={56} fill={C.green} stroke={C.ink} strokeWidth={8} />
        <path d="M-26 0 L-6 22 L28 -20" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ) : null}
  </svg>
);

const WAREN = [
  { x: 70, f: C.red, w: 90, h: 110 }, { x: 170, f: C.yellow, w: 80, h: 140 }, { x: 260, f: C.green, w: 100, h: 90 },
  { x: 120, f: C.accent, w: 70, h: 120 }, { x: 220, f: C.sky, w: 90, h: 100 }, { x: 330, f: C.red, w: 70, h: 130 },
];
const Wagen: React.FC<{ t: number; a: number; voll: number }> = ({ t, a, voll }) => {
  const n = Math.round(voll * WAREN.length);
  return (
    <svg width={620} height={520} viewBox="0 0 620 520">
      {WAREN.slice(0, n).map((w, i) => {
        const p = pop(t, a + i * 0.09, 260, 11);
        return <rect key={i} x={70 + w.x} y={260 - w.h * p - (i >= 3 ? 50 : 0)} width={w.w} height={w.h * p} rx={12} fill={w.f} stroke={C.ink} strokeWidth={8} />;
      })}
      <path d="M20 60 H110 L160 300 H520 L560 130 H130" fill="none" stroke={C.ink} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M140 130 H560 L520 300 H160z" fill={rgba(C.accent, 0.12)} stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
      {[230, 300, 370, 440].map((x) => <line key={x} x1={x} y1={130} x2={x - 10} y2={300} stroke={C.ink} strokeWidth={6} />)}
      <path d="M160 300 L180 380 H500" fill="none" stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
      <circle cx={210} cy={430} r={36} fill={C.paper2} stroke={C.ink} strokeWidth={12} />
      <circle cx={470} cy={430} r={36} fill={C.paper2} stroke={C.ink} strokeWidth={12} />
    </svg>
  );
};

// ---------------------------------------------------------------------------
// 1 · Hook: Milch → voller Wagen
// ---------------------------------------------------------------------------
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const a0 = 0.05, aWagen = A("kommst");
  const fall = interpolate(t, [a0, a0 + 0.35], [-500, 0], { ...clamp, easing: (x) => 1 - (1 - x) ** 3 });
  const hop = t > a0 + 0.35 ? Math.abs(Math.sin((t - a0 - 0.35) * 7)) * 22 * Math.max(0, 1 - (t - a0) / 2) : 0;
  const weg = ease(t, aWagen - 0.1, aWagen + 0.25);
  return (
    <>
      <Mitte y={260} style={{ opacity: 1 - weg }}><Gross size={110}>Nur Milch holen …</Gross></Mitte>
      <Mitte y={430} style={{ transform: `translateY(${fall - hop}px) translateX(${-420 * weg}px) rotate(${-25 * weg}deg)` }}>
        <Milch s={1.35} />
      </Mitte>
      {t > aWagen - 0.1 ? (
        <>
          <Mitte y={300} style={{ transform: `scale(${knall(t, aWagen + 0.3)})`, opacity: lin(t, aWagen + 0.25, aWagen + 0.35) }}>
            <Gross size={110} farbe={C.red}>… voller Wagen!</Gross>
          </Mitte>
          <Mitte y={520} style={{ transform: `translateX(${interpolate(t, [aWagen - 0.1, aWagen + 0.3], [700, 0], clamp)}px)` }}>
            <Wagen t={t} a={aWagen + 0.15} voll={lin(t, aWagen + 0.1, aWagen + 0.7)} />
          </Mitte>
        </>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 2+3 · Grundriss: Milch hinten, Weg durch den Laden
// ---------------------------------------------------------------------------
const WEG = "M420 860 V720 H140 V520 H700 V320 H140 V140 H420";
const Grundriss: React.FC<{ t: number }> = ({ t }) => {
  const aPlan = A("Plan"), aHinten = A("hinten"), aWarum = A("Warum"), aVorbei = A("vorbeiläufst");
  const pPlan = pop(t, S2 + 0.1, 180, 14);
  const gehen = ease(t, aWarum + 0.1, aVorbei + 0.6);
  return (
    <>
      <Mitte y={250} style={{ opacity: 1 - lin(t, aHinten - 0.2, aHinten) }}>
        <Gross size={96}>Kein Zufall.</Gross>
      </Mitte>
      {t > aHinten - 0.2 ? <Mitte y={250} style={{ transform: `scale(${pop(t, aHinten - 0.15)})` }}><Gross size={88}>Milch: <span style={{ color: C.accent }}>ganz hinten</span></Gross></Mitte> : null}
      <Mitte y={370} style={{ transform: `scale(${0.6 + 0.4 * pPlan})`, opacity: Math.min(1, pPlan * 1.5) }}>
        <svg width={840} height={940} viewBox="0 0 840 940">
          <rect x={40} y={40} width={760} height={860} rx={30} fill={C.paper2} stroke={C.ink} strokeWidth={12} />
          {[0, 1, 2].map((r) => (
            <g key={r}>
              <rect x={220} y={210 + r * 200} width={400} height={60} rx={14} fill={[C.yellow, C.sky, C.green][r]} stroke={C.ink} strokeWidth={8} />
            </g>
          ))}
          <rect x={60} y={60} width={720} height={60} rx={14} fill={rgba(C.accent, 0.35)} stroke={C.ink} strokeWidth={8} opacity={lin(t, aHinten - 0.2, aHinten + 0.1)} />
          <path d={WEG} fill="none" stroke={C.accent} strokeWidth={14} strokeDasharray="30 22" strokeLinecap="round" pathLength={1}
            style={{ strokeDasharray: `${gehen} 1` }} opacity={gehen > 0 ? 1 : 0} />
          <rect x={360} y={880} width={120} height={40} rx={8} fill={C.ink} />
          <text x={420} y={908} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={26} fill={C.paper2}>EINGANG</text>
          {t > aHinten - 0.2 ? <g transform={`translate(420 90) scale(${0.32 * pop(t, aHinten - 0.1, 260, 10)}) translate(-130 -210)`}><Milch /></g> : null}
        </svg>
      </Mitte>
      <Stamp t={t} a={aPlan} text="PLAN" x={780} y={520} size={92} rot={-12} />
    </>
  );
};

// ---------------------------------------------------------------------------
// 4 · Brotduft bremst
// ---------------------------------------------------------------------------
const Brot: React.FC<{ t: number }> = ({ t }) => {
  const aBrot = A("Brot"), aHaelt = A("hält");
  const tempo = 1 - 0.7 * ease(t, aHaelt, aHaelt + 0.6);
  return (
    <>
      <Mitte y={250}><Gross size={92}>Vorne: <span style={{ color: C.accent }}>Brotduft</span></Gross></Mitte>
      {t > aBrot - 0.1 ? (
        <Mitte y={420} style={{ transform: `scale(${pop(t, aBrot - 0.1, 220, 12)})` }}>
          <svg width={620} height={460} viewBox="0 0 620 460">
            {[0, 1, 2].map((i) => {
              const y = 170 - ((t * 60 + i * 50) % 150);
              return <path key={i} d={`M${220 + i * 90} ${y + 60} q-24 -30 0 -60 q24 -30 0 -60`} fill="none" stroke={C.muted} strokeWidth={10} strokeLinecap="round" opacity={0.7} />;
            })}
            <path d="M70 330 q-10 -150 240 -150 q250 0 240 150 q0 70 -240 70 q-240 0 -240 -70z" fill="#e8a55a" stroke={C.ink} strokeWidth={12} />
            {[0, 1, 2, 3].map((i) => <path key={i} d={`M${170 + i * 90} 230 q30 40 10 80`} fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />)}
          </svg>
        </Mitte>
      ) : null}
      {t > aHaelt - 0.1 ? (
        <Mitte y={950} style={{ gap: 24, transform: `scale(${pop(t, aHaelt - 0.1)})` }}>
          <Chip text="Tempo" bg={C.ink} size={44} />
          <div style={{ width: 420, height: 44, borderRadius: 22, border: `6px solid ${C.ink}`, background: C.paper2, overflow: "hidden" }}>
            <div style={{ width: `${tempo * 100}%`, height: "100%", background: C.red }} />
          </div>
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 5 · Regal: Augenhöhe
// ---------------------------------------------------------------------------
const Regal: React.FC<{ t: number }> = ({ t }) => {
  const aTeuer = A("teuren"), aAuge = A("Augenhöhe"), aGuenstig = A("Günstige"), aKaum = A("kaum");
  const reihen = [
    { name: "Streckzone", preis: "1,29 €", a: aGuenstig, f: C.green },
    { name: "Sichtzone", preis: "3,49 €", a: aTeuer, f: C.red },
    { name: "Bückzone", preis: "1,19 €", a: aGuenstig + 0.25, f: C.green },
  ];
  const blick = ease(t, aAuge, aAuge + 0.3);
  return (
    <>
      <Mitte y={240}><Gross size={92}>{t > aGuenstig ? <>Günstig: <span style={{ color: C.green }}>oben & unten</span></> : <>Teuer: <span style={{ color: C.red }}>Augenhöhe</span></>}</Gross></Mitte>
      <Mitte y={380}>
        <div style={{ position: "relative", width: 760, height: 820 }}>
          <svg width={760} height={820} viewBox="0 0 760 820" style={{ position: "absolute", inset: 0 }}>
            <rect x={30} y={20} width={700} height={780} rx={20} fill={C.paper2} stroke={C.ink} strokeWidth={12} />
            {[1, 2].map((i) => <line key={i} x1={30} y1={20 + i * 260} x2={730} y2={20 + i * 260} stroke={C.ink} strokeWidth={12} />)}
            {[0, 1, 2].map((r) => [0, 1, 2, 3].map((k) => (
              <rect key={`${r}${k}`} x={70 + k * 160} y={90 + r * 260} width={120} height={170} rx={14}
                fill={r === 1 ? C.accent : [C.yellow, C.sky][k % 2]} stroke={C.ink} strokeWidth={8}
                opacity={r === 1 ? 1 : 1 - 0.45 * blick * (t < aGuenstig ? 1 : 0)} />
            )))}
          </svg>
          {reihen.map((r, i) => t > r.a - 0.05 ? (
            <div key={i} style={{ position: "absolute", left: i === 1 ? 470 : 500, top: 150 + i * 260, transform: `scale(${pop(t, r.a - 0.05, 260, 10)})`, transformOrigin: "0 50%" }}>
              <Chip text={r.preis} bg={r.f} fg="#fff" size={46} />
            </div>
          ) : null)}
          {t > aAuge - 0.1 ? (
            <div style={{ position: "absolute", left: -10, top: 300, transform: `scale(${pop(t, aAuge - 0.1, 260, 10)})` }}>
              <svg width={150} height={100} viewBox="0 0 150 100">
                <path d="M8 50 q67 -60 134 0 q-67 60 -134 0z" fill={C.paper2} stroke={C.ink} strokeWidth={9} />
                <circle cx={75} cy={50} r={22} fill={C.ink} />
              </svg>
            </div>
          ) : null}
        </div>
      </Mitte>
      {t > aKaum - 0.1 ? <Stamp t={t} a={aKaum} text="ÜBERSEHEN" x={540} y={1180} size={70} rot={-8} farbe={C.green} /> : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 6 · Musik-Studie
// ---------------------------------------------------------------------------
const Musik: React.FC<{ t: number }> = ({ t }) => {
  const aMit = A("mit!"), aStudie = A("Studie"), aSuper = A("Supermarkt"), aLangsam = A("langsame"), aSchnell = A("schnelle");
  const aLiefen = A("liefen"), aKauften = A("kauften"), a38 = A("38"), aUmsatz = A("Umsatz");
  const schlag = t > aSchnell && t < aLiefen ? 3.2 : t > aLangsam ? 1.1 : 1.6;
  const puls = Math.max(0, Math.sin(t * Math.PI * schlag)) ** 4;
  const prozent = Math.round(countUp(t, a38 - 0.25, a38 + 0.2, 38));
  const klein = ease(t, aStudie - 0.1, aStudie + 0.25);
  const geh = 1 - 0.6 * ease(t, aLiefen, aLiefen + 0.8);
  return (
    <>
      <Mitte y={240} style={{ transform: `scale(${knall(t, aMit)})` }}><Gross size={92}>Sogar die <span style={{ color: C.accent }}>Musik</span>!</Gross></Mitte>
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", justifyContent: "center", gap: 40, alignItems: "center" }}>
        <div style={{ transform: `scale(${(1.5 - 0.6 * klein) * pop(t, S6, 200, 12) * (1 + 0.06 * puls)})` }}>
          <svg width={360} height={300} viewBox="0 0 360 300">
            <rect x={30} y={30} width={300} height={240} rx={30} fill={C.ink} />
            <circle cx={180} cy={150} r={80} fill={C.paper2} stroke={C.accent} strokeWidth={14} />
            <circle cx={180} cy={150} r={26} fill={C.accent} />
            {[0, 1].map((i) => <path key={i} d={`M${290 + i * 30} ${100 - 20 * puls} q${30 + 20 * puls} 50 0 100`} fill="none" stroke={C.accent} strokeWidth={10} strokeLinecap="round" opacity={0.4 + 0.6 * puls} />)}
          </svg>
        </div>
        {t > aSuper - 0.1 ? (
          <div style={{ transform: `scale(${0.55 * pop(t, aSuper - 0.1, 240, 11)})`, margin: -120 }}>
            <Wagen t={t} a={aSuper} voll={t > aKauften ? 1 : 0.34} />
          </div>
        ) : null}
      </div>
      {t > aLangsam - 0.1 ? (
        <Mitte y={720} style={{ gap: 26, transform: `scale(${pop(t, aLangsam - 0.1)})` }}>
          <Chip text="langsam" bg={t > aLiefen ? C.green : C.sky} size={52} />
          {t > aSchnell - 0.1 ? <div style={{ transform: `scale(${pop(t, aSchnell - 0.1)})`, opacity: t > aLiefen ? 0.35 : 1 }}><Chip text="schnell" bg={C.yellow} size={52} /></div> : null}
        </Mitte>
      ) : null}
      {t > aLiefen - 0.1 && t < aKauften - 0.15 ? (
        <Mitte y={860} style={{ gap: 24, transform: `scale(${pop(t, aLiefen - 0.1)})` }}>
          <Chip text="Gehtempo" bg={C.ink} size={44} />
          <div style={{ width: 420, height: 44, borderRadius: 22, border: `6px solid ${C.ink}`, background: C.paper2, overflow: "hidden" }}>
            <div style={{ width: `${geh * 100}%`, height: "100%", background: C.sky }} />
          </div>
        </Mitte>
      ) : null}
      {t > aKauften - 0.15 && t < a38 - 0.25 ? (
        <Mitte y={880} style={{ transform: `scale(${knall(t, aKauften - 0.1)})` }}><Gross size={150} farbe={C.green}>mehr!</Gross></Mitte>
      ) : null}
      {t > a38 - 0.25 ? (
        <Mitte y={860} style={{ transform: `scale(${knall(t, a38 - 0.25)})` }}>
          <Gross size={190} farbe={C.green}>+{prozent} %</Gross>
        </Mitte>
      ) : null}
      {t > aUmsatz - 0.1 ? (
        <Mitte y={1080} style={{ transform: `scale(${pop(t, aUmsatz - 0.1)})` }}><Chip text="Umsatz pro Tag" bg={C.ink} size={44} /></Mitte>
      ) : null}
      <SourceCard t={t} a={aStudie} b={aLiefen - 0.2} top={880} meta="Milliman 1982 · Journal of Marketing" text="Langsame Musik im Supermarkt: Kunden gehen langsamer" />
    </>
  );
};

// ---------------------------------------------------------------------------
// 7 · Kasse: Quengelware
// ---------------------------------------------------------------------------
const Kasse: React.FC<{ t: number }> = ({ t }) => {
  const aSuess = A("Süßigkeiten"), aWarten = A("warten");
  const SUESS = [C.red, C.yellow, C.accent, C.green, C.sky, C.red, C.yellow, C.accent];
  return (
    <>
      <Mitte y={240}><Gross size={92}>An der <span style={{ color: C.accent }}>Kasse</span></Gross></Mitte>
      <Mitte y={400}>
        <svg width={780} height={640} viewBox="0 0 780 640">
          <rect x={40} y={380} width={700} height={180} rx={20} fill={C.paper2} stroke={C.ink} strokeWidth={12} />
          <rect x={80} y={300} width={240} height={90} rx={14} fill={C.ink} />
          <rect x={110} y={320} width={180} height={40} rx={8} fill={C.green} />
          <rect x={430} y={60} width={290} height={320} rx={16} fill={C.paper2} stroke={C.ink} strokeWidth={10} />
          {SUESS.map((f, i) => {
            const p = pop(t, aSuess + i * 0.06, 280, 10);
            return <rect key={i} x={455 + (i % 2) * 130} y={85 + Math.floor(i / 2) * 72} width={110} height={56 * p} rx={10} fill={f} stroke={C.ink} strokeWidth={6} />;
          })}
        </svg>
      </Mitte>
      {t > aWarten - 0.15 ? (
        <Mitte y={1060} style={{ gap: 20, transform: `scale(${pop(t, aWarten - 0.15)})` }}>
          <svg width={90} height={90} viewBox="-45 -45 90 90">
            <circle r={38} fill={C.paper2} stroke={C.ink} strokeWidth={8} />
            <line x1={0} y1={0} x2={0} y2={-24} stroke={C.ink} strokeWidth={7} strokeLinecap="round" transform={`rotate(${t * 240})`} />
            <line x1={0} y1={0} x2={16} y2={0} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          </svg>
          <Chip text="Warten = Zugreifen" bg={C.red} fg="#fff" size={46} />
        </Mitte>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------------------
// 8 · Gegenmittel + Schlussbild Milch
// ---------------------------------------------------------------------------
const Liste: React.FC<{ t: number }> = ({ t }) => {
  const punkte = [
    { text: "Einkaufszettel mitnehmen", a: A("Einkaufszettel") },
    { text: "Oben & unten schauen", a: A("Schau") },
    { text: "Direkt zur Milch", a: A("direkt") },
  ];
  const aMilch = A("Milch", 3);
  const schluss = ease(t, aMilch, aMilch + 0.4);
  return (
    <>
      <Mitte y={240}><Gross size={96}>So <span style={{ color: C.green }}>entkommst</span> du</Gross></Mitte>
      <div style={{ position: "absolute", left: 140, top: 400, opacity: 1 - schluss }}>
        {punkte.map((p, i) => t > p.a - 0.1 ? (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, marginBottom: 46, transform: `translateX(${(1 - pop(t, p.a - 0.1, 220, 13)) * -200}px)`, opacity: lin(t, p.a - 0.1, p.a + 0.05) }}>
            <svg width={80} height={80} viewBox="0 0 80 80">
              <rect x={6} y={6} width={68} height={68} rx={14} fill={C.paper2} stroke={C.ink} strokeWidth={8} />
              <path d="M20 42 L34 56 L62 24" fill="none" stroke={C.green} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={70} strokeDashoffset={70 * (1 - ease(t, p.a + 0.15, p.a + 0.4))} />
            </svg>
            <span style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 56, color: C.ink }}>{p.text}</span>
          </div>
        ) : null)}
      </div>
      {t > aMilch - 0.1 ? (
        <Mitte y={430} style={{ transform: `scale(${pop(t, aMilch - 0.1, 200, 12)})` }}>
          <Milch s={1.35} haken={pop(t, aMilch + 0.3, 260, 10)} />
        </Mitte>
      ) : null}
    </>
  );
};

const Frage: React.FC<{ t: number }> = ({ t }) => {
  const aKomm = A("Kommentare");
  return (
    <>
      <Mitte y={300}><Gross size={100}>Welchen Trick<br />kanntest du<br /><span style={{ color: C.accent }}>noch nicht?</span></Gross></Mitte>
      {t > aKomm - 0.3 ? (
        <Mitte y={760} style={{ transform: `scale(${pop(t, aKomm - 0.3, 260, 10)})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, background: C.accent, border: `6px solid ${C.ink}`, borderRadius: 26, padding: "12px 32px", boxShadow: `8px 8px 0 ${C.ink}` }}>
            <span style={{ fontFamily: HEAD, fontWeight: 900, fontSize: 56, color: "#fff" }}>Ab in die Kommentare</span>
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
  ["Wagen"], ["Zufall"], ["Plan"], ["Warum"], ["hinten"], ["vorbeiläufst"], ["Brot"], ["hält"], ["Augenhöhe"], ["Günstige"], ["kaum"],
  ["mit!"], ["Studie"], ["Supermarkt"], ["schnelle"], ["liefen"], ["kauften"], ["38"], ["Süßigkeiten"], ["warten"], ["Einkaufszettel"], ["Schau"], ["direkt"], ["Kommentare"],
].map(([w, n]) => A(w as string, (n as unknown as number) ?? 1));
const stoss = (t: number) => STOSS.reduce((m, a) => Math.max(m, t < a ? 0 : t < a + 0.12 ? (t - a) / 0.12 : Math.max(0, 1 - (t - a - 0.12) / 0.5)), 0);

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = stoss(t);
  return (
    <Stage>
      <Audio src={staticFile(V.audio)} />
      {t > S2 - 0.3 ? <Header t={t} a={S2} thema="Alltagsfalle" /> : null}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.05 * k}) translateY(${-14 * k}px)`, transformOrigin: "50% 40%" }}>
        <Szene t={t} a={0} b={S2}><Hook t={t} /></Szene>
        <Szene t={t} a={S2} b={S4}><Grundriss t={t} /></Szene>
        <Szene t={t} a={S4} b={S5}><Brot t={t} /></Szene>
        <Szene t={t} a={S5} b={S6}><Regal t={t} /></Szene>
        <Szene t={t} a={S6} b={S7}><Musik t={t} /></Szene>
        <Szene t={t} a={S7} b={S8}><Kasse t={t} /></Szene>
        <Szene t={t} a={S8} b={S9}><Liste t={t} /></Szene>
        <Szene t={t} a={S9} b={ENDE + 0.6}><Frage t={t} /></Szene>
      </div>
      <EndCard t={t} a={ENDE + 0.45} top={720} />
      <Captions t={t} chunks={CHUNKS} />
    </Stage>
  );
};
