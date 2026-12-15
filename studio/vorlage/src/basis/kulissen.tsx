// Kulissen und Requisiten für Figuren-Szenen. Kulissen füllen das ganze Bild (1080×1920), Boden bei BODEN.
// Aufbau einer Szene:
//   <Szene t={t} kulisse="kueche" kamera={{ zoom: 1.08, x: 0, y: 0 }}>
//     <Figur t={t} x={380} y={BODEN} look="du" pose="denken" gefuehl="zweifel" />
//   </Szene>
import React from "react";
import { C, HEAD, ease } from "./lib";

export const BODEN = 1280;
/** Lage des Sees in der Kulisse "see" (Mitte x 540). */
export const SEE = { y: 830, rx: 440, ry: 250 };
const INK = C.ink;
const st = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export type KulissenName = "supermarkt" | "kueche" | "wohnzimmer" | "buero" | "strasse" | "weihnachten" | "schlafzimmer" | "laden" | "see" | "leer";

const Fenster: React.FC<{ x: number; y: number; w: number; h: number; nacht?: boolean }> = ({ x, y, w, h, nacht }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={14} fill={nacht ? "#2a2f5c" : "#bfe9ff"} {...st} />
    {nacht ? <circle cx={x + w * 0.72} cy={y + h * 0.3} r={34} fill="#fff4c2" /> : <circle cx={x + w * 0.75} cy={y + h * 0.3} r={40} fill="#fff7b0" />}
    {!nacht && <path d={`M${x + 30} ${y + h * 0.65} q 40 -40 80 0 q 30 -30 70 0 Z`} fill="#fff" />}
    <path d={`M${x + w / 2} ${y} L ${x + w / 2} ${y + h} M ${x} ${y + h / 2} L ${x + w} ${y + h / 2}`} stroke={INK} strokeWidth={8} />
  </g>
);

const Pflanze: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-40, -10, 25, 50].map((w, i) => <ellipse key={i} cx={Math.sin((w * Math.PI) / 180) * 70} cy={-150 - i * 18} rx={34} ry={80} transform={`rotate(${w} ${Math.sin((w * Math.PI) / 180) * 70} ${-150 - i * 18})`} fill={i % 2 ? "#3fb57a" : "#2e9e66"} {...st} />)}
    <path d="M-60 -90 L 60 -90 L 46 0 L -46 0 Z" fill="#e0794a" {...st} />
  </g>
);

const Regal: React.FC<{ x: number; w: number; oben: number; farben: string[]; seed?: number }> = ({ x, w, oben, farben, seed = 1 }) => {
  const reihen = 4, h = BODEN - 60 - oben;
  return (
    <g>
      <rect x={x} y={oben} width={w} height={h + 60} fill="#d9d2c3" {...st} />
      {Array.from({ length: reihen }, (_, r) => {
        const y = oben + 30 + (r * h) / reihen;
        const n = 5;
        return (
          <g key={r}>
            {Array.from({ length: n }, (_, i) => {
              const f = farben[(i * 3 + r * 7 + seed) % farben.length];
              const bw = (w - 40) / n - 12, bh = h / reihen - 40 - ((i + r + seed) % 3) * 14;
              return <rect key={i} x={x + 20 + i * ((w - 40) / n) + 6} y={y + (h / reihen - 20) - bh} width={bw} height={bh} rx={8} fill={f} {...st} strokeWidth={5} />;
            })}
            <rect x={x - 6} y={y + h / reihen - 20} width={w + 12} height={20} fill="#9c8f78" {...st} strokeWidth={5} />
          </g>
        );
      })}
    </g>
  );
};

/** Hintergrund-Szenerie, ganzes Bild. */
export const Kulisse: React.FC<{ name: KulissenName; t?: number }> = ({ name, t = 0 }) => {
  const wand = (farbe: string, boden: string, kacheln = false) => (
    <g>
      <rect x={0} y={0} width={1080} height={BODEN} fill={farbe} />
      <rect x={0} y={BODEN - 20} width={1080} height={1920 - BODEN + 20} fill={boden} />
      {kacheln && Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 100 - 200} 1920 L ${540 + (i - 6) * 40} ${BODEN - 20}`} stroke="rgba(0,0,0,0.08)" strokeWidth={5} />)}
      <path d={`M0 ${BODEN - 20} L 1080 ${BODEN - 20}`} stroke={INK} strokeWidth={8} />
    </g>
  );
  switch (name) {
    case "supermarkt": {
      const f = ["#ff3d7f", "#00c2ff", "#ffd23f", "#00a862", "#ff8a3d", "#8e6cc7", "#ffffff"];
      return <g>{wand("#f4efe4", "#e9e2d2", true)}<rect x={0} y={0} width={1080} height={150} fill="#00a862" /><text x={540} y={110} textAnchor="middle" fontSize={78} fontWeight={900} fill="#fff" fontFamily={HEAD}>MARKT</text>
        <Regal x={-40} w={420} oben={330} farben={f} seed={1} /><Regal x={700} w={420} oben={330} farben={f} seed={4} /></g>;
    }
    case "laden":
      return <g>{wand("#fbe9e2", "#e8d7cf", true)}<Regal x={40} w={1000} oben={280} farben={["#ff3d7f", "#ffd23f", "#00c2ff", "#ffffff"]} seed={2} /></g>;
    case "kueche":
      return <g>{wand("#dff3ea", "#d8c3a5")}<Fenster x={380} y={300} w={320} h={300} />
        <rect x={0} y={860} width={1080} height={420} fill="#ffffff" {...st} /><rect x={-10} y={830} width={1100} height={40} fill="#b48a5a" {...st} />
        {[60, 330, 600, 870].map((x) => <g key={x}><rect x={x} y={900} width={230} height={340} rx={10} fill="#bfe3d4" {...st} /><circle cx={x + 200} cy={1070} r={10} fill={INK} /></g>)}
        <rect x={40} y={230} width={260} height={220} rx={10} fill="#bfe3d4" {...st} /><rect x={780} y={230} width={260} height={220} rx={10} fill="#bfe3d4" {...st} />
        <path d={`M840 830 L 840 760 Q 840 720 880 720 L 960 720`} stroke={INK} strokeWidth={10} fill="none" /></g>;
    case "wohnzimmer": case "weihnachten": {
      const nacht = name === "weihnachten";
      return <g>{wand(nacht ? "#f7e3c8" : "#fde8d0", "#c99a6b")}<Fenster x={120} y={300} w={300} h={340} nacht={nacht} />
        <rect x={560} y={330} width={300} height={200} rx={8} fill="#fff" {...st} /><path d="M590 500 L 680 400 L 740 460 L 790 420 L 830 500 Z" fill="#7fc8a9" stroke={INK} strokeWidth={5} />
        <path d="M120 1180 L 120 960 Q 120 900 180 900 L 900 900 Q 960 900 960 960 L 960 1180 Z" fill="#5b7bd5" {...st} />
        <rect x={160} y={1000} width={760} height={130} rx={30} fill="#7d97e0" {...st} /><rect x={100} y={1170} width={880} height={40} rx={14} fill="#4a63b0" {...st} />
        {nacht ? <Baum x={930} y={BODEN} t={t} /> : <Pflanze x={980} y={BODEN} s={0.9} />}</g>;
    }
    case "schlafzimmer":
      return <g>{wand("#e6e1f7", "#b9a68f")}<Fenster x={680} y={300} w={300} h={320} nacht /><rect x={60} y={900} width={700} height={300} rx={20} fill="#ffffff" {...st} />
        <rect x={60} y={980} width={700} height={220} rx={20} fill="#8e6cc7" {...st} /><rect x={90} y={890} width={220} height={110} rx={40} fill="#fff" {...st} /><rect x={40} y={760} width={60} height={460} rx={10} fill="#b48a5a" {...st} /></g>;
    case "buero":
      return <g>{wand("#e8eef6", "#9aa7b8")}<Fenster x={620} y={260} w={360} h={340} />
        <rect x={80} y={900} width={920} height={40} rx={10} fill="#b48a5a" {...st} /><rect x={120} y={940} width={30} height={330} fill="#7a5c3a" {...st} /><rect x={930} y={940} width={30} height={330} fill="#7a5c3a" {...st} />
        <rect x={380} y={640} width={360} height={230} rx={14} fill="#2b2f3a" {...st} /><rect x={400} y={660} width={320} height={190} rx={6} fill="#7fd3ff" /><rect x={530} y={870} width={60} height={34} fill="#555" {...st} />
        <Pflanze x={160} y={900} s={0.6} /></g>;
    case "strasse":
      return <g><rect x={0} y={0} width={1080} height={BODEN} fill="#bfe9ff" /><circle cx={860} cy={260} r={80} fill="#fff7b0" />
        {[[0, 520, 300, "#ff8a3d"], [300, 400, 280, "#ffd23f"], [580, 560, 260, "#8e6cc7"], [840, 460, 260, "#00a862"]].map(([x, y, w, f], i) => (
          <g key={i}><rect x={x as number} y={y as number} width={w as number} height={BODEN - (y as number)} fill={f as string} {...st} />
            {[0, 1].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={(x as number) + 40 + c * ((w as number) / 2)} y={(y as number) + 50 + r * 170} width={(w as number) / 2 - 80} height={110} rx={8} fill="#fff7d6" {...st} strokeWidth={5} />))}</g>))}
        <rect x={0} y={BODEN - 20} width={1080} height={700} fill="#bdb8ae" /><path d={`M0 ${BODEN - 20} L 1080 ${BODEN - 20}`} stroke={INK} strokeWidth={8} />
        <rect x={0} y={1500} width={1080} height={420} fill="#5c5f66" />{[0, 1, 2, 3].map((i) => <rect key={i} x={60 + i * 280} y={1600} width={160} height={24} fill="#fff" />)}</g>;
    case "see":
      return <g><rect x={0} y={0} width={1080} height={BODEN} fill="#bfe9ff" /><circle cx={880} cy={230} r={70} fill="#fff7b0" />
        <path d="M120 200 q 40 -40 80 0 q 30 -30 70 0 Z" fill="#fff" /><path d="M560 300 q 40 -40 80 0 q 30 -30 70 0 Z" fill="#fff" />
        <path d="M0 470 Q 270 380 540 450 Q 800 380 1080 460 L 1080 1920 L 0 1920 Z" fill="#8fd18a" {...st} />
        {[90, 260, 820, 990].map((x, i) => <g key={x} transform={`translate(${x} ${455 - (i % 2) * 10})`}><rect x={-12} y={-50} width={24} height={50} fill="#7a5c3a" {...st} strokeWidth={5} /><circle cx={0} cy={-90} r={60} fill={i % 2 ? "#2e9e66" : "#3fb57a"} {...st} /></g>)}
        <ellipse cx={540} cy={SEE.y} rx={SEE.rx + 30} ry={SEE.ry + 26} fill="#d8c79a" {...st} />
        <ellipse cx={540} cy={SEE.y} rx={SEE.rx} ry={SEE.ry} fill="#4fb3e8" {...st} />
        <path d={`M${540 - 250} ${SEE.y - 60} q 40 -14 80 0 M${540 + 120} ${SEE.y + 90} q 40 -14 80 0`} stroke="#bfe9ff" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d={`M0 ${BODEN - 20} L 1080 ${BODEN - 20}`} stroke="#5fae5a" strokeWidth={6} /></g>;
    default:
      return <g>{wand(C.paper, "#f0e2bf")}</g>;
  }
};

export const Baum: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-24} y={-80} width={48} height={80} fill="#7a5c3a" {...st} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${-160 + i * 34} ${-80 - i * 150} L 0 ${-300 - i * 150} L ${160 - i * 34} ${-80 - i * 150} Z`} fill={i % 2 ? "#2e9e66" : "#3fb57a"} {...st} />)}
    {[[-80, -120, C.red], [60, -170, C.yellow], [-40, -270, C.accent], [50, -330, "#ffd23f"], [-20, -420, C.yellow]].map(([cx, cy, f], i) => (
      <circle key={i} cx={cx as number} cy={cy as number} r={18} fill={f as string} stroke={INK} strokeWidth={5} opacity={0.6 + 0.4 * Math.abs(Math.sin(t * 3 + i))} />))}
    <path d="M0 -650 l 16 34 l 36 4 l -28 24 l 8 36 l -32 -18 l -32 18 l 8 -36 l -28 -24 l 36 -4 Z" fill="#ffd23f" {...st} strokeWidth={5} />
  </g>
);

/** Szene: Kulisse + Figuren im svg, mit optionaler Kamerafahrt (zoom/x/y, wird weich angefahren). Inhalte außerhalb des svg (Sprechblasen, Karten) als `drueber`. */
export const Szene: React.FC<{ t: number; kulisse: KulissenName; kamera?: { zoom?: number; x?: number; y?: number; a?: number; dauer?: number }; children?: React.ReactNode; drueber?: React.ReactNode }> = ({ t, kulisse, kamera, children, drueber }) => {
  const k = kamera ? ease(t, kamera.a ?? 0, (kamera.a ?? 0) + (kamera.dauer ?? 0.4)) : 0;
  const z = 1 + ((kamera?.zoom ?? 1) - 1) * k, dx = (kamera?.x ?? 0) * k, dy = (kamera?.y ?? 0) * k;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${dx}px, ${dy}px) scale(${z})`, transformOrigin: "540px 900px" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <Kulisse name={kulisse} t={t} />
          {children}
        </svg>
        {drueber}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Requisiten: um (0,0) gezeichnet, Größe passend zur Figur bei s=1. Für Figur.haelt oder frei mit <g transform>.
// ---------------------------------------------------------------------------
export const Handy: React.FC<{ leuchtet?: boolean }> = ({ leuchtet = true }) => (
  <g transform="rotate(-10)"><rect x={-34} y={-62} width={68} height={124} rx={14} fill="#2b2f3a" {...st} strokeWidth={6} /><rect x={-26} y={-50} width={52} height={96} rx={6} fill={leuchtet ? "#7fd3ff" : "#444"} /></g>
);
export const Geschenk: React.FC<{ farbe?: string; s?: number }> = ({ farbe = C.accent, s = 1 }) => (
  <g transform={`scale(${s})`}><rect x={-70} y={-60} width={140} height={120} fill={farbe} {...st} /><rect x={-80} y={-84} width={160} height={36} fill={farbe} {...st} />
    <rect x={-12} y={-84} width={24} height={144} fill="#ffd23f" {...st} strokeWidth={5} /><path d="M0 -84 q -50 -50 -60 -10 q 10 20 60 10 q 50 10 60 -10 q -10 -40 -60 10 Z" fill="#ffd23f" {...st} strokeWidth={5} /></g>
);
export const Tasse: React.FC = () => (
  <g><path d="M-40 -50 L 40 -50 L 32 40 L -32 40 Z" fill="#fff" {...st} strokeWidth={6} /><path d="M40 -30 q 34 0 30 30 q -4 22 -34 18" fill="none" stroke={INK} strokeWidth={8} /><path d="M-40 -50 L 40 -50" stroke={C.accent} strokeWidth={14} /></g>
);
export const Zettel: React.FC<{ zeilen?: number }> = ({ zeilen = 4 }) => (
  <g transform="rotate(-8)"><rect x={-60} y={-80} width={120} height={160} rx={6} fill="#fff" {...st} strokeWidth={6} />
    {Array.from({ length: zeilen }, (_, i) => <path key={i} d={`M-40 ${-50 + i * 30} L 40 ${-50 + i * 30}`} stroke={C.muted} strokeWidth={6} />)}</g>
);
export const Tuete: React.FC<{ farbe?: string }> = ({ farbe = "#e8c48a" }) => (
  <g><path d="M-80 -60 L 80 -60 L 96 120 L -96 120 Z" fill={farbe} {...st} /><path d="M-40 -60 q 40 -70 80 0" fill="none" stroke={INK} strokeWidth={9} />
    <rect x={-50} y={-100} width={40} height={60} fill="#00a862" {...st} strokeWidth={5} /><circle cx={30} cy={-80} r={30} fill={C.red} {...st} strokeWidth={5} /></g>
);
export const Geldschein: React.FC<{ wert?: string }> = ({ wert = "50" }) => (
  <g transform="rotate(-6)"><rect x={-90} y={-46} width={180} height={92} rx={8} fill="#9fd8b0" {...st} strokeWidth={6} /><circle cx={0} cy={0} r={28} fill="none" stroke={INK} strokeWidth={5} />
    <text x={-70} y={-12} fontSize={30} fontWeight={900} fill={INK}>{wert}</text><text x={70} y={34} fontSize={30} fontWeight={900} fill={INK} textAnchor="end">€</text></g>
);
export const Karte: React.FC<{ farbe?: string }> = ({ farbe = "#3a4a6b" }) => (
  <g transform="rotate(-12)"><rect x={-70} y={-44} width={140} height={88} rx={12} fill={farbe} {...st} strokeWidth={6} /><rect x={-50} y={-20} width={30} height={24} rx={4} fill="#ffd23f" /></g>
);

/** Einkaufswagen, x/y = Bodenpunkt Mitte. voll 0..1 füllt ihn mit Waren. */
export const Einkaufswagen: React.FC<{ x: number; y: number; s?: number; voll?: number; t?: number }> = ({ x, y, s = 1, voll = 0, t = 0 }) => {
  const waren = ["#ff3d7f", "#00c2ff", "#ffd23f", "#00a862", "#ff8a3d", "#8e6cc7", "#ff3b30", "#ffffff"];
  const n = Math.round(voll * waren.length);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({ length: n }, (_, i) => <rect key={i} x={-150 + (i % 4) * 70} y={-300 - Math.floor(i / 4) * 70 - Math.sin(t * 6 + i) * 2} width={60} height={80} rx={8} fill={waren[i]} {...st} strokeWidth={5} />)}
      <path d="M-190 -320 L 170 -320 L 140 -120 L -160 -120 Z" fill="rgba(255,255,255,0.35)" {...st} />
      {[-110, -40, 30, 100].map((xx) => <path key={xx} d={`M${xx} -320 L ${xx - 6} -120`} stroke={INK} strokeWidth={5} />)}
      <path d="M170 -320 L 230 -380 L 270 -380" fill="none" stroke={INK} strokeWidth={12} />
      <path d="M-160 -120 L -150 -60 L 130 -60" fill="none" stroke={INK} strokeWidth={10} />
      <circle cx={-130} cy={-22} r={22} fill="#555" {...st} strokeWidth={6} /><circle cx={110} cy={-22} r={22} fill="#555" {...st} strokeWidth={6} />
    </g>
  );
};

/** Stuhl für pose="sitzen": x = Mitte der Sitzfläche (Figur-x + 20·s), y = Boden. */
export const Stuhl: React.FC<{ x: number; y: number; s?: number; farbe?: string }> = ({ x, y, s = 1, farbe = "#b48a5a" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-90} y={-170} width={190} height={30} rx={8} fill={farbe} {...st} />
    <rect x={-90} y={-420} width={34} height={280} rx={8} fill={farbe} {...st} />
    <path d="M-80 -140 L -80 0 M 90 -140 L 90 0" stroke={INK} strokeWidth={14} />
  </g>
);

/** Seerosen auf dem See der Kulisse "see": bedeckt den Anteil `anteil` (0..1) der Wasserfläche, deterministisch von der Mitte nach außen. In das svg der Szene setzen. */
const ROSEN_PLAETZE = (() => {
  const p: { x: number; y: number; d: number; r: number }[] = [];
  for (let gy = -SEE.ry; gy <= SEE.ry; gy += 44) for (let gx = -SEE.rx; gx <= SEE.rx; gx += 50) {
    const x = gx + ((gy / 44) % 2 ? 25 : 0), y = gy;
    const d = (x / SEE.rx) ** 2 + (y / SEE.ry) ** 2;
    if (d < 0.76) p.push({ x, y, d: d + 0.08 * Math.sin(x * 0.37 + y * 0.91), r: Math.abs(Math.sin(x * 12.9 + y * 78.2)) * 360 });
  }
  return p.sort((a, b) => a.d - b.d);
})();
export const SEEROSEN_ANZAHL = ROSEN_PLAETZE.length;
export const Seerosen: React.FC<{ anteil: number; t?: number; bluete?: boolean }> = ({ anteil, t = 0, bluete = true }) => {
  const n = Math.min(ROSEN_PLAETZE.length, Math.round(anteil * ROSEN_PLAETZE.length));
  return (
    <g transform={`translate(540 ${SEE.y})`}>
      {ROSEN_PLAETZE.slice(0, Math.max(n, anteil > 0 ? 1 : 0)).map((r, i) => (
        <g key={i} transform={`translate(${r.x} ${r.y + Math.sin(t * 1.5 + i) * 2}) rotate(${r.r})`}>
          <path d="M0 0 L 30 -9 A 31 31 0 1 1 30 9 Z" fill={i % 3 ? "#3fb57a" : "#2e9e66"} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          {bluete && i % 5 === 0 ? <g><circle r={11} fill="#ff9ec4" stroke={INK} strokeWidth={3} /><circle r={4} fill="#ffd23f" /></g> : null}
        </g>
      ))}
    </g>
  );
};
