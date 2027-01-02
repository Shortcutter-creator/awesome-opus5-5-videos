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

export type KulissenName = "supermarkt" | "kueche" | "wohnzimmer" | "buero" | "strasse" | "weihnachten" | "schlafzimmer" | "laden" | "see" | "treppenhaus" | "dachtuer" | "dachboden" | "fabrik" | "show" | "flughafen" | "eis" | "polarnacht" | "kasino" | "leer";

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
    case "treppenhaus":
      return <g>{wand("#d9d0bd", "#8a7560")}<rect x={0} y={880} width={1080} height={380} fill="#b9ad95" /><path d="M0 880 L 1080 880" stroke={INK} strokeWidth={6} />
        <rect x={80} y={520} width={330} height={740} rx={10} fill="#7a4e2d" {...st} /><rect x={120} y={570} width={250} height={300} rx={8} fill="#8c5b36" {...st} strokeWidth={5} /><rect x={120} y={910} width={250} height={300} rx={8} fill="#8c5b36" {...st} strokeWidth={5} />
        <circle cx={245} cy={640} r={14} fill="#ffd23f" {...st} strokeWidth={4} /><circle cx={360} cy={900} r={18} fill="#d9c28a" {...st} strokeWidth={5} />
        <text x={245} y={790} textAnchor="middle" fontSize={64} fontWeight={900} fill="#d9c28a" fontFamily={HEAD}>3</text>
        <rect x={60} y={1255} width={370} height={30} rx={6} fill="#6b3f6b" {...st} strokeWidth={5} /><rect x={460} y={700} width={40} height={64} rx={6} fill="#fff" {...st} strokeWidth={5} /><circle cx={480} cy={732} r={7} fill="#ff8a3d" />
        {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${560 + i * 75} ${1260 - i * 80} L ${635 + i * 75} ${1260 - i * 80} L ${635 + i * 75} ${1180 - i * 80}`} fill="none" stroke={INK} strokeWidth={7} />)}
        <path d="M560 1260 L 1080 705 L 1080 1260 Z" fill="#a08566" opacity={0.6} />
        <path d="M600 1060 L 1080 545" stroke="#5a3b22" strokeWidth={18} strokeLinecap="round" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${640 + i * 100} ${1018 - i * 107} L ${640 + i * 100} ${1160 - i * 107}`} stroke={INK} strokeWidth={6} />)}
        <path d="M540 0 L 540 150" stroke={INK} strokeWidth={6} /><path d="M470 150 L 610 150 L 580 220 L 500 220 Z" fill="#f2e6c9" {...st} /></g>;
    case "dachtuer":
      return <g><rect x={0} y={0} width={1080} height={1920} fill="#bda98a" /><path d="M0 0 L 300 380 L 780 380 L 1080 0 Z" fill="#9c8467" {...st} />
        <rect x={360} y={560} width={360} height={700} fill="#6e4528" {...st} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${360 + i * 90} 560 L ${360 + i * 90} 1260`} stroke={INK} strokeWidth={5} opacity={0.6} />)}
        <path d="M360 760 L 720 760 M 360 1060 L 720 1060" stroke={INK} strokeWidth={7} /><rect x={612} y={880} width={64} height={70} rx={12} fill="#c9d3dc" {...st} strokeWidth={5} /><path d="M622 880 Q 644 836 666 880" fill="none" stroke="#c9d3dc" strokeWidth={12} /><path d="M622 880 Q 644 836 666 880" fill="none" stroke={INK} strokeWidth={4} />
        {Array.from({ length: 4 }, (_, i) => <rect key={i} x={250 - i * 40} y={1260 + i * 120} width={580 + i * 80} height={120} fill={i % 2 ? "#8a6e50" : "#9a7c5b"} {...st} />)}</g>;
    case "dachboden":
      return <g><rect x={0} y={0} width={1080} height={BODEN} fill="#a88c6c" /><path d="M540 40 L -100 900 M 540 40 L 1180 900" stroke="#5a3b22" strokeWidth={46} />
        <path d="M540 40 L -100 900 M 540 40 L 1180 900" stroke={INK} strokeWidth={6} opacity={0.5} /><path d="M140 560 L 940 560" stroke="#5a3b22" strokeWidth={30} />
        <circle cx={540} cy={330} r={90} fill="#2a2f5c" {...st} /><circle cx={565} cy={305} r={28} fill="#fff4c2" /><path d="M450 330 L 630 330 M 540 240 L 540 420" stroke={INK} strokeWidth={8} />
        <rect x={0} y={BODEN - 20} width={1080} height={700} fill="#7d5d40" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 135 - 60} 1920 L ${540 + (i - 4) * 70} ${BODEN - 20}`} stroke="rgba(0,0,0,0.18)" strokeWidth={5} />)}
        <path d={`M0 ${BODEN - 20} L 1080 ${BODEN - 20}`} stroke={INK} strokeWidth={8} />
        <rect x={40} y={1080} width={180} height={180} fill="#c99a6b" {...st} /><rect x={70} y={960} width={130} height={120} fill="#d9b088" {...st} /><rect x={880} y={1100} width={170} height={160} fill="#c99a6b" {...st} /></g>;
    case "fabrik":
      return <g>{wand("#dfe6ee", "#a3acb8")}
        {[90, 400, 710].map((x) => <g key={x}><rect x={x} y={170} width={280} height={190} rx={8} fill="#bfe9ff" {...st} />{[1, 2].map((i) => <path key={i} d={`M${x + (i * 280) / 3} 170 L ${x + (i * 280) / 3} 360`} stroke={INK} strokeWidth={6} />)}</g>)}
        <path d="M0 420 L 1080 420" stroke="#8a96a6" strokeWidth={22} /><path d="M0 410 L 1080 410" stroke={INK} strokeWidth={4} opacity={0.4} />
        {[150, 540, 930].map((x) => <g key={x}><path d={`M${x} 420 L ${x} 470`} stroke={INK} strokeWidth={5} /><path d={`M${x - 50} 520 L ${x + 50} 520 L ${x + 30} 470 L ${x - 30} 470 Z`} fill="#ffd23f" {...st} strokeWidth={5} /></g>)}
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 140 - 80} 1920 L ${540 + (i - 4) * 60} ${BODEN - 20}`} stroke="rgba(0,0,0,0.10)" strokeWidth={5} />)}
        <path d={`M0 ${BODEN + 90} L 1080 ${BODEN + 90}`} stroke="#ffd23f" strokeWidth={18} strokeDasharray="60 40" /></g>;
    case "show":
      return <g><rect x={0} y={0} width={1080} height={BODEN} fill="#3b1f6e" />
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 135} 0 L ${i * 135 + 67} 0 L ${i * 135 + 40} ${BODEN} L ${i * 135 + 20} ${BODEN} Z`} fill="#4a2a85" />)}
        {[150, 540, 930].map((x, i) => <path key={x} d={`M${x} -20 L ${x - 230} ${BODEN} L ${x + 230} ${BODEN} Z`} fill="#fff4c2" opacity={0.12} />)}
        {Array.from({ length: 11 }, (_, i) => <circle key={i} cx={40 + i * 100} cy={60} r={16} fill={i % 2 ? "#ffd23f" : "#ff8a3d"} {...st} strokeWidth={4} />)}
        <rect x={0} y={BODEN - 120} width={1080} height={100} fill="#c94f7c" {...st} /><path d={`M0 ${BODEN - 80} L 1080 ${BODEN - 80}`} stroke="#ffd23f" strokeWidth={8} strokeDasharray="40 30" />
        <rect x={0} y={BODEN - 20} width={1080} height={700} fill="#2a1650" /><path d={`M0 ${BODEN - 20} L 1080 ${BODEN - 20}`} stroke={INK} strokeWidth={8} />
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 140 - 80} 1920 L ${540 + (i - 4) * 60} ${BODEN - 20}`} stroke="rgba(255,255,255,0.08)" strokeWidth={5} />)}</g>;
    case "flughafen":
      return <g>{wand("#e4ecf3", "#c7ccd3", true)}
        <rect x={40} y={200} width={1000} height={560} rx={10} fill="#9fd6f5" {...st} />
        {[290, 540, 790].map((x) => <path key={x} d={`M${x} 200 L ${x} 760`} stroke={INK} strokeWidth={8} />)}
        <path d="M40 640 L 1040 640 L 1040 760 L 40 760 Z" fill="#8a919c" {...st} />
        <path d="M120 600 q 40 -40 80 0 q 30 -30 70 0 Z" fill="#fff" /><path d="M700 330 q 40 -40 80 0 q 30 -30 70 0 Z" fill="#fff" />
        <g transform="translate(560 560)"><Flugzeug s={1.2} /></g>
        <rect x={300} y={830} width={480} height={150} rx={10} fill="#1d2433" {...st} />
        <text x={540} y={882} textAnchor="middle" fontSize={34} fontWeight={900} fill="#ffd23f" fontFamily={HEAD}>ABFLUG</text>
        <text x={540} y={940} textAnchor="middle" fontSize={30} fontWeight={800} fill="#fff" fontFamily={HEAD}>GATE 7 · BOARDING</text>
        {[80, 220, 860, 1000].map((x) => <g key={x}><rect x={x - 50} y={1110} width={100} height={70} rx={12} fill="#3d6fb5" {...st} /><rect x={x - 46} y={1180} width={8} height={90} fill={INK} /><rect x={x + 38} y={1180} width={8} height={90} fill={INK} /></g>)}</g>;
    case "kasino":
      return <g><rect x={0} y={0} width={1080} height={BODEN} fill="#5a1a2b" />
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={i * 140 + 20} y={0} width={60} height={BODEN} fill="#6b2236" />)}
        {[200, 540, 880].map((x) => <g key={x}><path d={`M${x} 0 L ${x} 120`} stroke={INK} strokeWidth={6} /><path d={`M${x - 90} 190 L ${x + 90} 190 L ${x + 50} 120 L ${x - 50} 120 Z`} fill="#ffd23f" {...st} /><path d={`M${x - 90} 190 L ${x - 260} ${BODEN} L ${x + 260} ${BODEN} L ${x + 90} 190 Z`} fill="#fff4c2" opacity={0.08} /></g>)}
        <rect x={0} y={BODEN - 20} width={1080} height={700} fill="#2c0f18" /><path d={`M0 ${BODEN - 20} L 1080 ${BODEN - 20}`} stroke={INK} strokeWidth={8} />
        <rect x={-20} y={BODEN - 170} width={1120} height={150} rx={20} fill="#1f7a4a" {...st} /><path d={`M0 ${BODEN - 150} L 1080 ${BODEN - 150}`} stroke="#ffd23f" strokeWidth={6} opacity={0.6} /></g>;
    case "eis":
    case "polarnacht": {
      const nacht = name === "polarnacht";
      return <g><rect x={0} y={0} width={1080} height={BODEN} fill={nacht ? "#0d1633" : "#bfe3f7"} />
        {nacht ? Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 263) % 1080} cy={(i * 137) % 900 + 40} r={i % 3 ? 3 : 5} fill="#fff" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 0.8 + i))} />)
          : <circle cx={860} cy={240} r={70} fill="#fff7b0" />}
        {nacht && <path d="M-50 380 Q 300 200 560 330 T 1130 260" stroke="#4dffb0" strokeWidth={70} fill="none" opacity={0.18 + 0.06 * Math.sin(t)} strokeLinecap="round" />}
        <path d="M0 760 L 160 600 L 300 720 L 470 560 L 640 740 L 820 610 L 1080 760 Z" fill={nacht ? "#2a3a62" : "#e9f6ff"} {...st} />
        <rect x={0} y={760} width={1080} height={1160} fill={nacht ? "#33456e" : "#f6fbff"} />
        <path d="M0 760 L 1080 760" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${i * 200 - 40} ${880 + (i % 3) * 140} q 80 -24 160 0`} stroke={nacht ? "#4a5f8f" : "#cfe6f5"} strokeWidth={8} fill="none" strokeLinecap="round" />)}
        </g>;
    }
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
export const Geldschein: React.FC<{ wert?: string; farbe?: string }> = ({ wert = "50", farbe = "#9fd8b0" }) => (
  <g transform="rotate(-6)"><rect x={-90} y={-46} width={180} height={92} rx={8} fill={farbe} {...st} strokeWidth={6} /><circle cx={0} cy={0} r={28} fill="none" stroke={INK} strokeWidth={5} />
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

// ---------------------------------------------------------------------------
// Geschichten: Dunkelheit, Paket, Wecker, Schlüssel, Lichterkette, Festtafel, Mütze
// ---------------------------------------------------------------------------
/** Nacht über der ganzen Szene (ins svg NACH den Figuren). staerke 0..1; licht = heller Kreis (Taschenlampe, Lampe). */
export const Dunkel: React.FC<{ staerke: number; licht?: { x: number; y: number; r: number }[]; id?: string; farbe?: string }> = ({ staerke, licht = [], id = "dunkel", farbe = "#070b1c" }) => {
  if (staerke <= 0.001) return null;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-g`}><stop offset="0%" stopColor="#000" /><stop offset="55%" stopColor="#000" stopOpacity={0.85} /><stop offset="100%" stopColor="#000" stopOpacity={0} /></radialGradient>
        <mask id={`${id}-m`}><rect x={-200} y={-200} width={1480} height={2320} fill="#fff" />{licht.map((l, i) => <circle key={i} cx={l.x} cy={l.y} r={l.r} fill={`url(#${id}-g)`} />)}</mask>
      </defs>
      <rect x={-200} y={-200} width={1480} height={2320} fill={farbe} opacity={staerke} mask={`url(#${id}-m)`} />
    </g>
  );
};

/** Paket mit Zettel „NICHT VOR DEM 24. ÖFFNEN“. wackel = Ausschlag in Grad (z. B. beim Ticken). */
export const Paket: React.FC<{ s?: number; wackel?: number; offen?: number }> = ({ s = 1, wackel = 0, offen = 0 }) => (
  <g transform={`scale(${s}) rotate(${wackel})`}>
    <rect x={-110} y={-90} width={220} height={170} rx={6} fill="#c9925a" {...st} />
    <path d={`M-110 -90 L ${-110 - 40 * offen} ${-150 * offen - 90 * (1 - offen)} M 110 -90 L ${110 + 40 * offen} ${-150 * offen - 90 * (1 - offen)}`} stroke={INK} strokeWidth={7} />
    {offen < 0.5 && <rect x={-110} y={-100} width={220} height={26} fill="#b07a44" {...st} strokeWidth={5} />}
    <path d="M-16 -100 L -16 80 M 16 -100 L 16 80" stroke="#e8d1a8" strokeWidth={8} opacity={0.9} />
    <g transform="rotate(-6)"><rect x={-88} y={-48} width={176} height={92} rx={4} fill="#fff8e6" {...st} strokeWidth={5} />
      <text x={0} y={-14} textAnchor="middle" fontSize={24} fontWeight={900} fill={C.red} fontFamily={HEAD}>NICHT VOR</text>
      <text x={0} y={18} textAnchor="middle" fontSize={26} fontWeight={900} fill={C.red} fontFamily={HEAD}>DEM 24.</text>
      <text x={0} y={40} textAnchor="middle" fontSize={20} fontWeight={900} fill={INK} fontFamily={HEAD}>ÖFFNEN!</text></g>
  </g>
);

/** Alter Küchenwecker; klingelt = 0..1 lässt ihn zittern. */
export const Wecker: React.FC<{ t: number; klingelt?: number; s?: number }> = ({ t, klingelt = 0, s = 1 }) => {
  const z = klingelt * Math.sin(t * 60) * 7;
  return (
    <g transform={`scale(${s}) rotate(${z})`}>
      {[-1, 1].map((sd) => <circle key={sd} cx={sd * 62} cy={-92} r={34} fill="#ffd23f" {...st} />)}
      <circle cx={0} cy={0} r={100} fill={C.red} {...st} /><circle cx={0} cy={0} r={78} fill="#fff8e6" {...st} strokeWidth={5} />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${Math.sin((i * Math.PI) / 6) * 62} ${-Math.cos((i * Math.PI) / 6) * 62} L ${Math.sin((i * Math.PI) / 6) * 70} ${-Math.cos((i * Math.PI) / 6) * 70}`} stroke={INK} strokeWidth={5} />)}
      <path d="M0 0 L 0 -52 M 0 0 L 0 46" stroke={INK} strokeWidth={8} /><circle r={8} fill={INK} />
      <path d="M-60 86 L -78 120 M 60 86 L 78 120" stroke={INK} strokeWidth={10} />
      {klingelt > 0.1 && [-1, 1].map((sd) => <path key={sd} d={`M${sd * 120} -110 q ${sd * 20} 30 0 60 M ${sd * 145} -125 q ${sd * 28} 45 0 90`} stroke={C.yellow} strokeWidth={8} fill="none" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 20))} />)}
    </g>
  );
};

/** Schlüssel mit Anhänger. */
export const Schluessel: React.FC<{ s?: number; text?: string }> = ({ s = 1, text = "DACHBODEN" }) => (
  <g transform={`scale(${s}) rotate(-20)`}>
    <circle cx={-70} cy={0} r={34} fill="#d9b44a" {...st} /><circle cx={-70} cy={0} r={12} fill="#1b1b1b" />
    <path d="M-36 0 L 80 0 M 50 0 L 50 26 M 70 0 L 70 20" stroke="#d9b44a" strokeWidth={16} /><path d="M-36 0 L 80 0 M 50 0 L 50 26 M 70 0 L 70 20" stroke={INK} strokeWidth={4} fill="none" />
    <path d="M-90 30 L -110 90" stroke={INK} strokeWidth={4} />
    <g transform="translate(-120 140) rotate(24)"><rect x={-90} y={-40} width={180} height={70} rx={10} fill="#fff8e6" {...st} strokeWidth={5} />
      <text x={0} y={8} textAnchor="middle" fontSize={26} fontWeight={900} fill={INK} fontFamily={HEAD}>{text}</text></g>
  </g>
);

/** Lichterkette quer durchs Bild; an = 0..1 (Glühbirnen gehen nacheinander an). */
export const Lichterkette: React.FC<{ t: number; y?: number; an?: number; durchhang?: number }> = ({ t, y = 520, an = 1, durchhang = 120 }) => {
  const farben = [C.red, C.yellow, C.green, "#7fd3ff", "#ff9ec4"];
  const pkt = (k: number) => ({ x: -40 + k * 1160, y: y + Math.sin(k * Math.PI) * durchhang });
  return (
    <g>
      <path d={`M-40 ${y} Q 540 ${y + durchhang * 2} 1120 ${y}`} stroke={INK} strokeWidth={5} fill="none" />
      {Array.from({ length: 15 }, (_, i) => {
        const k = (i + 0.5) / 15, p = pkt(k), leuchtet = an * 15 > i;
        const f = farben[i % farben.length];
        return <g key={i}>{leuchtet && <circle cx={p.x} cy={p.y + 22} r={34} fill={f} opacity={0.25 + 0.15 * Math.sin(t * 4 + i)} />}
          <ellipse cx={p.x} cy={p.y + 22} rx={13} ry={19} fill={leuchtet ? f : "#777"} stroke={INK} strokeWidth={4} /></g>;
      })}
    </g>
  );
};

/** Lange Festtafel mit Tischdecke, Kerzen und Tellern; y = Tischkante. */
export const Festtafel: React.FC<{ t: number; y?: number }> = ({ t, y = 1060 }) => (
  <g>
    <path d={`M60 ${y} L 1020 ${y} L 1060 ${y + 150} L 20 ${y + 150} Z`} fill="#fff" {...st} /><path d={`M20 ${y + 150} L 1060 ${y + 150}`} stroke={C.red} strokeWidth={16} />
    {[200, 420, 660, 880].map((x, i) => <ellipse key={x} cx={x} cy={y + 60} rx={70} ry={22} fill="#f2f2f2" {...st} strokeWidth={4} />)}
    {[310, 770].map((x) => <g key={x}><rect x={x - 12} y={y - 90} width={24} height={90} fill="#fff" {...st} strokeWidth={4} />
      <path d={`M${x} ${y - 90} q -12 -22 0 -44 q 12 22 0 44`} fill="#ffd23f" stroke={INK} strokeWidth={3} transform={`rotate(${Math.sin(t * 7 + x) * 6} ${x} ${y - 90})`} /></g>)}
  </g>
);

/** Weihnachtsmütze, x/y = Mitte der Krempe. Für eine Figur bei (fx, fy, s): x = fx, y = fy - 655·s. */
export const Muetze: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-110 0 Q -60 -170 40 -190 Q 120 -170 150 -60 L 112 0 Z" fill={C.red} {...st} /><circle cx={150} cy={-50} r={30} fill="#fff" {...st} strokeWidth={5} />
    <rect x={-125} y={-30} width={250} height={56} rx={28} fill="#fff" {...st} />
  </g>
);

/** Fabrik-Maschine, Fußpunkt (0,0), ca. 260 px hoch bei s=1. `lauf` = Sekunden seit Start (Zahnrad dreht, Lampe grün), `fertig` 0..1 schiebt ein Teil aus der Klappe. */
export const Maschine: React.FC<{ s?: number; lauf?: number; fertig?: number; farbe?: string }> = ({ s = 1, lauf = -1, fertig = 0, farbe = "#00a6d6" }) => {
  const an = lauf >= 0, w = an ? lauf * 140 : 0;
  return (
    <g transform={`scale(${s})`}>
      <rect x={-110} y={-230} width={220} height={230} rx={18} fill={farbe} {...st} />
      <rect x={-80} y={-260} width={50} height={36} rx={6} fill="#8a96a6" {...st} strokeWidth={5} />
      <circle cx={60} cy={-245} r={18} fill={an ? "#3ddc84" : "#c9d3dc"} {...st} strokeWidth={5} />
      <g transform={`translate(-30 -150) rotate(${w})`}>
        <circle r={52} fill="#ffd23f" {...st} />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={-11} y={-70} width={22} height={24} fill="#ffd23f" {...st} strokeWidth={5} transform={`rotate(${i * 45})`} />)}
        <circle r={16} fill={INK} />
      </g>
      <rect x={34} y={-120} width={56} height={70} rx={8} fill="#2b2f3a" {...st} strokeWidth={5} />
      {fertig > 0 && <g transform={`translate(${62 + 110 * fertig} ${-40})`}><Bauteil s={0.55} /></g>}
      <rect x={-118} y={-12} width={236} height={22} rx={8} fill="#5c6470" {...st} strokeWidth={5} />
    </g>
  );
};
/** Ein Bauteil (Zahnrad-Würfel), Mitte (0,0), ca. 100 px. */
export const Bauteil: React.FC<{ s?: number; farbe?: string }> = ({ s = 1, farbe = "#ff8a3d" }) => (
  <g transform={`scale(${s})`}>
    <rect x={-50} y={-50} width={100} height={100} rx={16} fill={farbe} {...st} />
    <circle r={24} fill="#fff8e6" {...st} strokeWidth={6} /><circle r={8} fill={INK} />
  </g>
);
/** Stoppuhr, Mitte (0,0), Radius 110 bei s=1. `anteil` 0..1 füllt den Ring, `text` steht in der Mitte. */
export const Stoppuhr: React.FC<{ anteil: number; text?: string; s?: number; farbe?: string }> = ({ anteil, text = "", s = 1, farbe = C.accent }) => {
  const r = 92, u = 2 * Math.PI * r;
  return (
    <g transform={`scale(${s})`}>
      <rect x={-22} y={-150} width={44} height={30} rx={6} fill="#8a96a6" {...st} strokeWidth={5} />
      <circle r={118} fill="#fff8e6" {...st} />
      <circle r={r} fill="none" stroke="#e3e7ec" strokeWidth={26} />
      <circle r={r} fill="none" stroke={farbe} strokeWidth={26} strokeDasharray={`${u * Math.max(0, Math.min(1, anteil))} ${u}`} transform="rotate(-90)" />
      <text x={0} y={22} textAnchor="middle" fontSize={64} fontWeight={900} fill={INK} fontFamily={HEAD}>{text}</text>
    </g>
  );
};

/** Ziege, Fußpunkt (0,0), ca. 190 px breit bei s=1. `meck` 0..1 öffnet das Maul. */
export const Ziege: React.FC<{ s?: number; meck?: number }> = ({ s = 1, meck = 0 }) => (
  <g transform={`scale(${s})`}>
    {[-60, -30, 30, 55].map((x) => <rect key={x} x={x - 8} y={-70} width={16} height={70} rx={6} fill="#f2ede2" {...st} strokeWidth={5} />)}
    <ellipse cx={0} cy={-100} rx={85} ry={50} fill="#f2ede2" {...st} />
    <path d="M-85 -110 q -20 -10 -18 10" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <g transform="translate(70 -150)">
      <path d="M-8 -40 q -20 -40 -40 -36 M 14 -42 q 6 -44 -12 -50" fill="none" stroke="#8a7560" strokeWidth={10} strokeLinecap="round" />
      <path d="M-30 -35 L 40 -30 L 52 10 Q 40 34 14 30 L -24 10 Z" fill="#f2ede2" {...st} />
      <path d={`M24 ${24} q 14 ${4 + 14 * meck} 28 -4`} fill={meck > 0.1 ? INK : "none"} stroke={INK} strokeWidth={5} />
      <path d="M10 30 l 6 30 l 10 -26" fill="#d9cfbd" {...st} strokeWidth={5} />
      <circle cx={18} cy={-12} r={7} fill={INK} /><path d="M-30 -30 l -26 -6 l 20 18 Z" fill="#e6dccb" {...st} strokeWidth={5} />
    </g>
  </g>
);
/** Auto (Gewinn), Fußpunkt (0,0), ca. 230 px breit bei s=1. `glanz` 0..1 lässt Sterne aufleuchten. */
export const Auto: React.FC<{ s?: number; glanz?: number; farbe?: string }> = ({ s = 1, glanz = 0, farbe = "#ff3d7f" }) => (
  <g transform={`scale(${s})`}>
    <path d="M-115 -30 L -115 -75 Q -110 -95 -80 -98 L -50 -100 L -20 -150 Q -10 -160 10 -160 L 60 -160 Q 80 -160 90 -145 L 115 -100 Q 125 -95 125 -75 L 125 -30 Z" fill={farbe} {...st} />
    <path d="M-30 -102 L -10 -142 L 20 -142 L 20 -102 Z M 34 -102 L 34 -142 L 62 -142 Q 72 -142 78 -132 L 95 -102 Z" fill="#bfe9ff" {...st} strokeWidth={5} />
    {[-70, 75].map((x) => <g key={x}><circle cx={x} cy={-28} r={30} fill="#2b2f3a" {...st} /><circle cx={x} cy={-28} r={12} fill="#c9d3dc" /></g>)}
    <rect x={108} y={-82} width={18} height={14} rx={4} fill="#ffd23f" {...st} strokeWidth={4} />
    {glanz > 0 && [[-130, -170], [140, -150], [0, -200]].map(([x, y], i) => (
      <path key={i} transform={`translate(${x} ${y}) scale(${glanz})`} d="M0 -22 L 6 -6 L 22 0 L 6 6 L 0 22 L -6 6 L -22 0 L -6 -6 Z" fill="#ffd23f" {...st} strokeWidth={4} />))}
  </g>
);
/** Show-Tür, Fußpunkt (0,0), 240 × 500 px bei s=1. `offen` 0..1 klappt das Türblatt zur Seite und zeigt `inhalt`. `markiert` färbt den Rahmen. */
export const Tuer: React.FC<{ nr: number; offen?: number; inhalt?: "auto" | "ziege" | null; s?: number; markiert?: string; t?: number; farbe?: string }> = ({ nr, offen = 0, inhalt = null, s = 1, markiert, t = 0, farbe = "#ff8a3d" }) => {
  const w = 240, h = 500, blatt = w * (1 - 0.82 * Math.max(0, Math.min(1, offen)));
  return (
    <g transform={`scale(${s})`}>
      <rect x={-w / 2 - 22} y={-h - 22} width={w + 44} height={h + 22} rx={18} fill={markiert ?? "#ffd23f"} {...st} />
      <rect x={-w / 2} y={-h} width={w} height={h} fill="#1b1035" {...st} />
      {offen > 0.05 && inhalt === "auto" ? <g transform="translate(10 -20)"><Auto s={0.95} glanz={Math.max(0, offen * 2 - 1)} /></g> : null}
      {offen > 0.05 && inhalt === "ziege" ? <g transform="translate(-6 -10)"><Ziege s={1.05} meck={Math.max(0, Math.sin(t * 9)) * Math.max(0, offen * 2 - 1)} /></g> : null}
      <g transform={`translate(${-w / 2} ${-h})`}>
        <path d={`M0 0 L ${blatt} ${offen > 0 ? 18 * offen : 0} L ${blatt} ${h - (offen > 0 ? 18 * offen : 0)} L 0 ${h} Z`} fill={farbe} {...st} />
        {blatt > 90 && <>
          <rect x={blatt * 0.14} y={40} width={blatt * 0.72} height={160} rx={10} fill="none" stroke={INK} strokeWidth={5} opacity={0.5} />
          <rect x={blatt * 0.14} y={250} width={blatt * 0.72} height={200} rx={10} fill="none" stroke={INK} strokeWidth={5} opacity={0.5} />
          <circle cx={blatt - 30} cy={h / 2 + 20} r={13} fill="#ffd23f" {...st} strokeWidth={4} />
          <text x={blatt / 2} y={170} textAnchor="middle" fontSize={130 * (blatt / w)} fontWeight={900} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke" fontFamily={HEAD}>{nr}</text>
        </>}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// Reisen und Antarktis: Flugzeug, Forschungsstation, Koffer, Kalender (Kästchen zum Durchstreichen)
// ---------------------------------------------------------------------------
/** Flugzeug von der Seite, Nase rechts, um (0,0). */
export const Flugzeug: React.FC<{ s?: number; farbe?: string }> = ({ s = 1, farbe = "#ffffff" }) => (
  <g transform={`scale(${s})`}>
    <path d="M-260 -10 L -300 -110 L -250 -110 L -170 -30 Z" fill="#ff3d7f" {...st} />
    <path d="M-280 -30 Q -280 -50 -240 -50 L 200 -50 Q 270 -50 290 -10 Q 270 30 200 30 L -240 30 Q -280 30 -280 -30 Z" fill={farbe} {...st} />
    <path d="M-40 0 L -150 110 L -100 110 L 40 10 Z" fill="#c9d3dc" {...st} />
    {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={-180 + i * 44} cy={-18} r={10} fill="#7fd3ff" stroke={INK} strokeWidth={4} />)}
    <path d="M240 -40 Q 268 -36 280 -14 L 244 -14 Z" fill="#2b2f3a" />
  </g>
);

/** Forschungsstation auf Stelzen, Fußpunkt (0,0). licht 0..1 = Fenster leuchten. */
export const Station: React.FC<{ s?: number; licht?: number }> = ({ s = 1, licht = 0 }) => (
  <g transform={`scale(${s})`}>
    {[-200, -80, 80, 200].map((x) => <rect key={x} x={x - 12} y={-150} width={24} height={150} fill="#8a96a6" {...st} strokeWidth={5} />)}
    <rect x={-250} y={-330} width={500} height={180} rx={10} fill="#ff6a3d" {...st} />
    <rect x={-250} y={-200} width={500} height={24} fill="#ffd23f" {...st} strokeWidth={5} />
    {[-190, -100, -10, 80, 170].map((x) => <rect key={x} x={x} y={-300} width={56} height={70} rx={6} fill={licht > 0.5 ? "#ffe27a" : "#bfe9ff"} {...st} strokeWidth={5} />)}
    <path d="M150 -330 L 150 -420 M 150 -420 L 200 -400 L 150 -380" stroke={INK} strokeWidth={6} fill="#fff" />
    <circle cx={-170} cy={-360} r={30} fill="#fff" {...st} strokeWidth={5} />
  </g>
);

/** Koffer mit Griff, Fußpunkt (0,0). */
export const Koffer: React.FC<{ s?: number; farbe?: string }> = ({ s = 1, farbe = "#00a6d6" }) => (
  <g transform={`scale(${s})`}>
    <path d="M-40 -230 L -40 -270 L 40 -270 L 40 -230" stroke={INK} strokeWidth={12} fill="none" />
    <rect x={-110} y={-230} width={220} height={210} rx={22} fill={farbe} {...st} />
    {[-50, 0, 50].map((x) => <path key={x} d={`M${x} -220 L ${x} -30`} stroke={INK} strokeWidth={5} opacity={0.4} />)}
    <rect x={-60} y={-160} width={120} height={50} rx={6} fill="#ffd23f" {...st} strokeWidth={5} />
    <circle cx={-80} cy={-8} r={14} fill={INK} /><circle cx={80} cy={-8} r={14} fill={INK} />
  </g>
);

/** Kalender mit 180 Kästchen (18 × 10), um (0,0); durch = wie viele schon durchgestrichen sind (0..180). */
export const Kalender: React.FC<{ s?: number; durch?: number; titel?: string }> = ({ s = 1, durch = 0, titel = "180 TAGE" }) => (
  <g transform={`scale(${s})`}>
    <rect x={-300} y={-260} width={600} height={520} rx={18} fill="#fffaf0" {...st} />
    <rect x={-300} y={-260} width={600} height={100} rx={18} fill="#ff3d7f" {...st} />
    {[-200, -70, 70, 200].map((x) => <rect key={x} x={x - 10} y={-290} width={20} height={60} rx={8} fill="#c9d3dc" {...st} strokeWidth={5} />)}
    <text x={0} y={-188} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff" fontFamily={HEAD}>{titel}</text>
    {Array.from({ length: 180 }, (_, i) => {
      const c = i % 18, r = Math.floor(i / 18), x = -270 + c * 30, y = -140 + r * 38, d = i < Math.floor(durch);
      return <g key={i}><rect x={x} y={y} width={24} height={30} rx={3} fill={d ? "#ffe0ea" : "#fff"} stroke={INK} strokeWidth={2.5} />
        {d && <path d={`M${x + 3} ${y + 4} L ${x + 21} ${y + 26} M ${x + 21} ${y + 4} L ${x + 3} ${y + 26}`} stroke="#ff3d7f" strokeWidth={4} strokeLinecap="round" />}</g>;
    })}
  </g>
);

/** Münze, Mitte (0,0), Radius 110 bei s=1. `kopf` zeigt die Kopfseite (Profil), sonst die Zahlseite („1“). `flip` 0..1 = Anteil einer halben Drehung (dünn bei 0,5). */
export const Muenze: React.FC<{ s?: number; kopf?: boolean; flip?: number; farbe?: string }> = ({ s = 1, kopf = true, flip = 0, farbe = "#f2c14e" }) => {
  const sy = Math.max(0.06, Math.abs(Math.cos(flip * Math.PI)));
  return (
    <g transform={`scale(${s} ${s * sy})`}>
      <circle r={110} fill="#c9962e" {...st} transform="translate(0 10)" />
      <circle r={110} fill={farbe} {...st} />
      <circle r={86} fill="none" stroke="#c9962e" strokeWidth={8} />
      {sy > 0.25 ? (kopf
        ? <g><circle cx={6} cy={-18} r={36} fill="#c9962e" /><path d="M-26 -6 q -16 8 -8 16 l 10 2 M-30 50 q 34 -44 70 0 Z" fill="#c9962e" stroke="#c9962e" strokeWidth={8} /></g>
        : <text x={0} y={42} textAnchor="middle" fontSize={130} fontWeight={900} fill="#c9962e" fontFamily={HEAD}>1</text>) : null}
    </g>
  );
};
/** Roulette-Kessel in Aufsicht, Mitte (0,0), Radius 260 bei s=1. `dreh` Grad für den Kessel, `kugel` Grad für die Kugel (null = keine). */
export const Roulette: React.FC<{ s?: number; dreh?: number; kugel?: number | null }> = ({ s = 1, dreh = 0, kugel = null }) => {
  const n = 18, r1 = 240, r2 = 150;
  return (
    <g transform={`scale(${s})`}>
      <circle r={270} fill="#7a4a2a" {...st} />
      <g transform={`rotate(${dreh})`}>
        {Array.from({ length: n }, (_, i) => {
          const a0 = (i / n) * 2 * Math.PI, a1 = ((i + 1) / n) * 2 * Math.PI;
          const p = (r: number, a: number) => `${r * Math.cos(a)} ${r * Math.sin(a)}`;
          return <path key={i} d={`M${p(r2, a0)} L ${p(r1, a0)} A ${r1} ${r1} 0 0 1 ${p(r1, a1)} L ${p(r2, a1)} A ${r2} ${r2} 0 0 0 ${p(r2, a0)} Z`} fill={i === 0 ? "#1f9a55" : i % 2 ? "#1d1d24" : "#d6283b"} stroke="#e9d9a8" strokeWidth={4} />;
        })}
        <circle r={r2} fill="#b07a45" {...st} />
        <circle r={60} fill="#e9c46a" {...st} />
        {[0, 90, 180, 270].map((w) => <rect key={w} x={-10} y={-130} width={20} height={80} rx={8} fill="#e9c46a" {...st} strokeWidth={5} transform={`rotate(${w})`} />)}
      </g>
      {kugel !== null ? <circle cx={200 * Math.cos((kugel * Math.PI) / 180)} cy={200 * Math.sin((kugel * Math.PI) / 180)} r={18} fill="#fff" {...st} strokeWidth={5} /> : null}
    </g>
  );
};

// ---------------------------------------------------------------------------
// Essen & Festessen (25.12.): alles steht mit der Unterkante bei (0,0), Tellerbreite ca. 260 px bei s=1.
// ---------------------------------------------------------------------------
/** Esstisch mit Tischdecke bis zum Boden, y = hintere Tischkante. Figuren vorher zeichnen, Speisen danach bei y + 60. */
export const Esstisch: React.FC<{ y?: number; farbe?: string }> = ({ y = 1010, farbe = C.red }) => (
  <g>
    <path d={`M70 ${y} L 1010 ${y} L 1060 ${y + 90} L 20 ${y + 90} Z`} fill="#fff" {...st} />
    <path d={`M20 ${y + 90} L 1060 ${y + 90} L 1060 ${BODEN + 10} ${Array.from({ length: 8 }, (_, i) => `Q ${995 - i * 130} ${BODEN - 26} ${930 - i * 130} ${BODEN + 10}`).join(" ")} Z`} fill={farbe} {...st} />
    <path d={`M20 ${y + 116} L 1060 ${y + 116}`} stroke="#fff" strokeWidth={10} />
  </g>
);
const Teller: React.FC = () => <g><ellipse cx={0} cy={-10} rx={140} ry={26} fill="#f4f4f4" {...st} strokeWidth={6} /><ellipse cx={0} cy={-15} rx={104} ry={15} fill="#dfe6ea" /></g>;
export type Speise = "braten" | "pudding" | "torte" | "wurst" | "brot" | "schoko" | "banane" | "eis" | "kekse";
export const Essen: React.FC<{ art: Speise; s?: number; t?: number; rest?: number }> = ({ art, s = 1, t = 0, rest = 1 }) => {
  const w = { ...st, strokeWidth: 6 };
  const wab = Math.sin(t * 7) * 2.5;
  const inhalt = (() => {
    switch (art) {
      case "braten": return <g transform={`translate(${-50 * (1 - rest)} 0) scale(${0.35 + 0.65 * rest})`}>
        <path d="M-100 -20 Q -120 -120 -10 -130 Q 90 -130 100 -60 Q 100 -20 60 -18 Z" fill="#a85a2a" {...w} /><path d="M-70 -84 Q -40 -110 0 -108 M -50 -56 Q -10 -82 40 -80" stroke="#e0a05a" strokeWidth={12} fill="none" strokeLinecap="round" />
        <ellipse cx={78} cy={-58} rx={24} ry={38} fill="#e8b08a" {...w} /><circle cx={80} cy={-58} r={10} fill="#fff" {...w} strokeWidth={4} />
        {[0, 1, 2].map((i) => <path key={i} d={`M${-50 + i * 45} -150 q 14 -18 0 -36 q -14 -18 0 -36`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.45 + 0.35 * Math.sin(t * 3 + i * 2)} strokeLinecap="round" />)}</g>;
      case "pudding": return <g transform={`skewX(${wab})`}><path d="M-88 -18 L -62 -130 Q 0 -150 62 -130 L 88 -18 Q 0 4 -88 -18 Z" fill="#ffd98a" {...w} /><path d="M-66 -112 L -62 -130 Q 0 -150 62 -130 L 68 -104 Q 54 -70 42 -100 Q 26 -56 8 -98 Q -14 -68 -28 -100 Q -50 -76 -66 -112 Z" fill="#8a4a1c" {...w} />
        <circle cx={0} cy={-164} r={24} fill={C.red} {...w} /><path d="M0 -186 q 8 -30 32 -34" stroke={INK} strokeWidth={6} fill="none" /></g>;
      case "torte": return <g><path d="M-100 -20 L -100 -110 L 90 -110 L 90 -20 Z" fill="#ffe3ee" {...w} /><path d="M-100 -66 L 90 -66" stroke={C.accent} strokeWidth={16} /><path d="M-106 -110 Q -5 -160 96 -110 q -12 34 -34 0 q -16 34 -34 0 q -18 34 -36 0 q -16 34 -34 0 q -16 34 -34 0 q -10 24 -30 0 Z" fill="#fff" {...w} /><circle cx={-5} cy={-146} r={20} fill={C.red} {...w} /></g>;
      case "wurst": return <g>{[0, 1, 2].map((i) => <path key={i} d={`M-74 ${-30 - i * 30} Q 0 ${-6 - i * 30} 74 ${-30 - i * 30}`} stroke={INK} strokeWidth={42} strokeLinecap="round" fill="none" />)}{[0, 1, 2].map((i) => <path key={i} d={`M-74 ${-30 - i * 30} Q 0 ${-6 - i * 30} 74 ${-30 - i * 30}`} stroke="#c4552d" strokeWidth={30} strokeLinecap="round" fill="none" />)}</g>;
      case "brot": return <g><path d="M-80 -20 L -80 -90 Q -100 -130 -50 -132 L 50 -132 Q 100 -130 80 -90 L 80 -20 Z" fill="#e8b46a" {...w} /><path d="M-60 -32 L -60 -86 Q -74 -114 -42 -114 L 42 -114 Q 74 -114 60 -86 L 60 -32 Z" fill="#fff0cf" /><rect x={-34} y={-94} width={64} height={40} rx={6} fill="#ffd23f" {...w} strokeWidth={5} /></g>;
      case "schoko": return <g><path d="M-80 -100 L 80 -100 L 50 -18 L -50 -18 Z" fill="#bfe9ff" {...w} /><path d="M-70 -84 L 70 -84 L 47 -22 L -47 -22 Z" fill="#5a2c14" /><path d="M-60 -100 Q -50 -140 -10 -136 Q 0 -166 20 -140 Q 60 -140 60 -100 Z" fill="#fff" {...w} /></g>;
      case "banane": return <g><path d="M-90 -76 Q -30 6 84 -50 Q 98 -74 80 -84 Q -10 -56 -64 -104 Q -86 -100 -90 -76 Z" fill="#ffd23f" {...w} /><path d="M-64 -104 l -8 -22" stroke="#7a5c3a" strokeWidth={14} strokeLinecap="round" /></g>;
      case "eis": return <g><circle cx={-40} cy={-96} r={44} fill="#ff9cc0" {...w} /><circle cx={40} cy={-96} r={44} fill="#fff3c4" {...w} /><circle cx={0} cy={-140} r={44} fill="#8fdcc0" {...w} /><path d="M-90 -80 L 90 -80 L 54 -18 L -54 -18 Z" fill="#bfe9ff" {...w} /></g>;
      default: return <g>{[[-56, -36], [10, -34], [66, -38], [-24, -76], [40, -78], [6, -114]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx={42} ry={28} fill="#d99a4e" {...w} strokeWidth={5} />{[-14, 6, 18].map((d, j) => <circle key={j} cx={x + d} cy={y - 6 + j * 7} r={5} fill="#5a2c14" />)}</g>)}</g>;
    }
  })();
  return <g transform={`scale(${s})`}><Teller />{inhalt}</g>;
};

/** Runder, satter Bauch über einer <Figur> mit gleichem x/y/s: Shirt spannt, Hosenknopf hält (oder ist weg). */
export const Bauch: React.FC<{ x: number; y: number; s: number; dick?: number; knopf?: boolean; farbe?: string }> = ({ x, y, s, dick = 1, knopf = true, farbe = C.accent }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-66 -226 Q -90 -176 -52 -150 L 52 -150 Q 90 -176 66 -226 Z" fill="#2f3a56" {...st} strokeWidth={6} />
    <ellipse cx={0} cy={-300} rx={66 + 42 * dick} ry={74 + 18 * dick} fill={farbe} {...st} />
    <path d={`M${-40 - 26 * dick} -330 q 18 -34 46 -42`} stroke="#fff" strokeWidth={9} fill="none" opacity={0.5} strokeLinecap="round" />
    {knopf ? <g><circle cx={0} cy={-200} r={17} fill="#f2c14e" {...st} strokeWidth={5} /><circle cx={-5} cy={-200} r={3} fill={INK} /><circle cx={5} cy={-200} r={3} fill={INK} /></g>
      : <path d="M-14 -212 L 14 -186 M 14 -212 L -14 -186" stroke="#f2c14e" strokeWidth={6} strokeLinecap="round" />}
  </g>
);

/** Labormaus, Fußpunkt (0,0), ca. 330 px hoch. satt 0..1 = runder Bauch, froh = strahlt. */
export const Maus: React.FC<{ s?: number; satt?: number; froh?: boolean; t?: number }> = ({ s = 1, satt = 1, froh = false, t = 0 }) => (
  <g transform={`scale(${s})`}>
    <path d={`M90 -40 Q 210 -30 200 ${-120 + 14 * Math.sin(t * 3)} Q 196 -170 240 -170`} stroke="#f0a0b4" strokeWidth={14} fill="none" strokeLinecap="round" />
    <ellipse cx={0} cy={-90} rx={88 + 24 * satt} ry={92} fill="#f3f3f5" {...st} /><ellipse cx={0} cy={-76} rx={56 + 20 * satt} ry={62} fill="#fff" />
    {[-1, 1].map((d) => <g key={d}><circle cx={d * 78} cy={-300} r={52} fill="#f3f3f5" {...st} /><circle cx={d * 78} cy={-300} r={30} fill="#f7b3c4" /><ellipse cx={d * 50} cy={-4} rx={38} ry={16} fill="#f7b3c4" {...st} strokeWidth={6} /><circle cx={d * (70 + 16 * satt)} cy={-112} r={18} fill="#f7b3c4" {...st} strokeWidth={6} /></g>)}
    <ellipse cx={0} cy={-226} rx={94} ry={78} fill="#f3f3f5" {...st} />
    {[-1, 1].map((d) => froh ? <path key={d} d={`M${d * 36 - 16} -232 q 16 -24 32 0`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" /> : <circle key={d} cx={d * 36} cy={-238} r={12} fill={INK} />)}
    <ellipse cx={0} cy={-206} rx={15} ry={11} fill={C.accent} {...st} strokeWidth={5} /><path d={froh ? "M-20 -188 Q 0 -160 20 -188 Z" : "M-14 -182 Q 0 -174 14 -182"} fill={froh ? "#7a1f2b" : "none"} stroke={INK} strokeWidth={6} />
    {[-1, 1].map((d) => <path key={d} d={`M${d * 30} -204 l ${d * 74} -12 M ${d * 30} -196 l ${d * 74} 8`} stroke={INK} strokeWidth={4} />)}
  </g>
);

/** Nervenzelle, Mitte (0,0), ca. 520 px breit. an 0..1 lässt sie leuchten. */
export const Nervenzelle: React.FC<{ s?: number; an?: number; farbe?: string }> = ({ s = 1, an = 0, farbe = "#ffd23f" }) => (
  <g transform={`scale(${s})`}>
    {an > 0 ? <circle r={190} fill={farbe} opacity={0.28 * an} /> : null}
    {[[INK, 40], [an > 0.5 ? farbe : "#b9a7e0", 26]].map(([f, b], i) => <path key={i} d="M-60 -30 Q -150 -60 -170 -140 M -120 -78 Q -170 -80 -230 -70 M -60 40 Q -140 70 -160 150 M -118 74 Q -170 70 -220 110 M 0 -70 Q 10 -130 -30 -180 M 60 0 Q 170 -20 250 0 M 230 -2 L 280 -50 M 230 -2 L 284 40" stroke={f as string} strokeWidth={b as number} fill="none" strokeLinecap="round" />)}
    <circle r={92} fill={an > 0.5 ? farbe : "#b9a7e0"} {...st} strokeWidth={8} /><circle r={36} fill="#fff" {...st} strokeWidth={6} />
  </g>
);

// ---------------------------------------------------------------------------
// Taxi & Geldfund (26.12.)
// ---------------------------------------------------------------------------
/** Taxi von innen, Blick nach hinten auf die Rückbank, ganzes Bild. In <Szene kulisse="leer"> zuerst zeichnen, dann Figur (Fuß ≈ y 1440), dann <TaxiVorn/>.
 *  `weg` = gefahrene Strecke in px (Lichter ziehen vorbei; bleibt der Wert gleich, steht das Taxi). */
export const TaxiInnen: React.FC<{ weg: number }> = ({ weg }) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2320} fill="#3a3550" />
    <clipPath id="taxi-scheibe"><path d="M110 330 Q 540 250 970 330 L 1040 800 L 40 800 Z" /></clipPath>
    <g clipPath="url(#taxi-scheibe)">
      <rect x={0} y={200} width={1080} height={620} fill="#141a3c" />
      {Array.from({ length: 9 }, (_, i) => {
        const b = 190, x = ((i * b - weg * 0.5) % (9 * b) + 9 * b) % (9 * b) - 300, h = 260 + ((i * 97) % 200);
        return <g key={i}><rect x={x} y={820 - h} width={170} height={h} fill={i % 2 ? "#2a3468" : "#222a57"} />
          {Array.from({ length: 6 }, (_, k) => <rect key={k} x={x + 24 + (k % 2) * 74} y={850 - h + Math.floor(k / 2) * 74} width={46} height={40} fill={(i + k) % 3 ? "#ffd98a" : "#39457f"} />)}</g>;
      })}
      {Array.from({ length: 5 }, (_, i) => {
        const x = ((i * 330 - weg) % 1650 + 1650) % 1650 - 280;
        return <g key={i}><rect x={x} y={470} width={14} height={360} fill="#0b0f24" /><circle cx={x + 7} cy={460} r={90} fill="#ffd23f" opacity={0.18} /><circle cx={x + 7} cy={460} r={30} fill="#ffe9a0" /></g>;
      })}
    </g>
    <path d="M110 330 Q 540 250 970 330 L 1040 800 L 40 800 Z" fill="none" {...st} strokeWidth={16} />
    <path d="M-20 900 Q -20 780 120 780 L 960 780 Q 1100 780 1100 900 L 1100 1500 L -20 1500 Z" fill="#7a4a3a" {...st} />
    {[270, 540, 810].map((x) => <path key={x} d={`M${x} 800 L ${x} 1200`} stroke={INK} strokeWidth={6} opacity={0.4} />)}
    {[190, 890].map((x) => <rect key={x} x={x - 100} y={690} width={200} height={120} rx={36} fill="#8f5a47" {...st} />)}
    <rect x={-20} y={1150} width={1120} height={400} rx={40} fill="#94604c" {...st} />
  </g>
);
/** Vordersitze (verdecken die Beine auf der Rückbank) mit Taxameter. */
export const TaxiVorn: React.FC<{ betrag?: string }> = ({ betrag = "23,40" }) => (
  <g>
    <path d="M-60 1980 L -60 1300 Q -50 1230 60 1230 L 330 1230 Q 440 1230 450 1320 L 470 1980 Z" fill="#24283a" {...st} />
    <path d="M610 1980 L 630 1320 Q 640 1230 750 1230 L 1020 1230 Q 1130 1230 1140 1300 L 1140 1980 Z" fill="#24283a" {...st} />
    <rect x={440} y={1410} width={200} height={570} fill="#1a1d2b" {...st} />
    <rect x={452} y={1480} width={176} height={76} rx={10} fill="#0b0f14" {...st} strokeWidth={5} /><text x={540} y={1535} textAnchor="middle" fontSize={48} fontWeight={900} fill="#ff5a4d" fontFamily={HEAD}>{betrag}</text>
  </g>
);
/** Geldbündel mit Banderole, Mitte (0,0), 150 × 70 px. */
export const Buendel: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-75 -22 L -55 -42 L 95 -42 L 75 -22 Z" fill="#c9efd2" {...st} strokeWidth={5} /><path d="M75 -22 L 95 -42 L 95 16 L 75 36 Z" fill="#6fb285" {...st} strokeWidth={5} />
    <rect x={-75} y={-22} width={150} height={58} fill="#9fd8b0" {...st} strokeWidth={5} />{[-8, 7, 21].map((y) => <path key={y} d={`M-75 ${y} L 75 ${y}`} stroke="#5f9f74" strokeWidth={3} />)}
    <path d="M-20 -22 L 0 -42 L 34 -42 L 14 -22 L 14 36 L -20 36 Z" fill="#ffd23f" {...st} strokeWidth={5} />
  </g>
);
/** Schwarze Geldtasche, Fußpunkt (0,0), 360 × 220 px. `offen` 0..1 lässt die Bündel oben herausschauen. */
export const Geldtasche: React.FC<{ s?: number; offen?: number }> = ({ s = 1, offen = 0 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-80 -200 Q -80 -300 0 -300 Q 80 -300 80 -200" fill="none" stroke={INK} strokeWidth={30} /><path d="M-80 -200 Q -80 -300 0 -300 Q 80 -300 80 -200" fill="none" stroke="#4a5068" strokeWidth={16} />
    {offen > 0 && <g><path d="M-160 -190 L 160 -190 L 130 -240 L -130 -240 Z" fill="#11131c" {...st} />
      {[[-95, 0], [0, -26], [95, 0], [-48, 22], [50, 24]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${-150 + y - 75 * offen}) rotate(${(i - 2) * 5})`}><Buendel s={0.85} /></g>)}</g>}
    <path d="M-180 -10 L -170 -180 Q -168 -200 -148 -200 L 148 -200 Q 168 -200 170 -180 L 180 -10 Q 180 0 160 0 L -160 0 Q -180 0 -180 -10 Z" fill="#2b2f42" {...st} />
    <path d="M-172 -150 L 172 -150" stroke="#4a5068" strokeWidth={10} /><rect x={-60} y={-120} width={120} height={70} rx={10} fill="#3b4058" {...st} strokeWidth={5} />
    <path d="M-148 -196 L 148 -196" stroke="#c9d3dc" strokeWidth={8} strokeDasharray="10 7" />
  </g>
);
/** Deutsches Taxi von außen (hellelfenbein mit Dachschild), Fußpunkt (0,0), ca. 240 px breit bei s=1. */
export const Taxi: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}><rect x={-6} y={-192} width={74} height={34} rx={8} fill="#ffd23f" {...st} strokeWidth={5} /><text x={31} y={-166} textAnchor="middle" fontSize={25} fontWeight={900} fill={INK} fontFamily={HEAD}>TAXI</text><Auto farbe="#f3e8c8" /></g>
);
/** Straßenlaterne, Fußpunkt (0,0), 860 px hoch. Kinder hängen am Mast (z. B. ein Aushang bei y ≈ −430). */
export const Laterne: React.FC<{ an?: boolean; children?: React.ReactNode }> = ({ an = true, children }) => (
  <g>{an && <path d="M-60 -800 L -330 0 L 330 0 L 60 -800 Z" fill="#fff4c2" opacity={0.22} />}
    <rect x={-46} y={-40} width={92} height={40} rx={8} fill="#3b4058" {...st} /><rect x={-16} y={-780} width={32} height={745} fill="#4a5068" {...st} />
    <path d="M-66 -780 L 66 -780 L 44 -870 L -44 -870 Z" fill={an ? "#ffe9a0" : "#c9d3dc"} {...st} /><path d="M-56 -870 L 56 -870 L 0 -905 Z" fill="#3b4058" {...st} />{children}</g>
);
/** Aushang „Tasche verloren“ mit Zeichnung, Mitte (0,0), 300 × 400 px. */
export const Aushang: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s}) rotate(-3)`}><rect x={-150} y={-200} width={300} height={400} rx={6} fill="#fffdf3" {...st} /><rect x={-50} y={-216} width={100} height={34} fill="#ffd23f" opacity={0.85} />
    <text x={0} y={-118} textAnchor="middle" fontSize={54} fontWeight={900} fill={C.red} fontFamily={HEAD}>TASCHE</text><text x={0} y={-64} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.red} fontFamily={HEAD}>VERLOREN</text>
    <g transform="translate(0 90)"><Geldtasche s={0.46} /></g><path d="M-110 126 L 110 126 M -110 158 L 60 158" stroke={C.muted} strokeWidth={9} strokeLinecap="round" /></g>
);
/** Mahnung mit Umschlag-Knick, Mitte (0,0), 360 × 460 px. `frist` = Stempeltext. `erledigt` 0..1 streicht sie durch. */
export const Mahnung: React.FC<{ s?: number; frist?: number; erledigt?: number }> = ({ s = 1, frist = 1, erledigt = 0 }) => (
  <g transform={`scale(${s}) rotate(3)`}><rect x={-180} y={-230} width={360} height={460} rx={8} fill="#fff" {...st} /><rect x={-180} y={-230} width={360} height={104} rx={8} fill={C.red} {...st} />
    <text x={0} y={-158} textAnchor="middle" fontSize={62} fontWeight={900} fill="#fff" fontFamily={HEAD}>MAHNUNG</text>
    {[-84, -44, -4].map((y, i) => <path key={y} d={`M-140 ${y} L ${140 - i * 50} ${y}`} stroke={C.muted} strokeWidth={12} strokeLinecap="round" />)}
    {frist > 0 && <g transform={`translate(0 120) rotate(-8) scale(${frist})`}><rect x={-150} y={-62} width={300} height={124} rx={12} fill="#fff" stroke={C.red} strokeWidth={10} /><text y={-8} textAnchor="middle" fontSize={40} fontWeight={900} fill={C.red} fontFamily={HEAD}>LETZTE FRIST</text><text y={42} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.red} fontFamily={HEAD}>MORGEN</text></g>}
    {erledigt > 0 && <path d={`M-200 200 L ${-200 + 400 * erledigt} ${200 - 400 * erledigt}`} stroke={C.green} strokeWidth={34} strokeLinecap="round" />}</g>
);
/** Strand mit Meer, Sonne und Palme, ganzes Bild (in <Szene kulisse="leer"> zuerst zeichnen). */
export const Strand: React.FC<{ t: number }> = ({ t }) => (
  <g><rect x={-200} y={-200} width={1480} height={1100} fill="#8fdcff" /><circle cx={250} cy={330} r={110} fill="#ffe066" {...st} />
    <rect x={-200} y={760} width={1480} height={400} fill="#1fa3d8" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${-160 + Math.sin(t * 1.4 + i) * 40} ${820 + i * 76} ${"q 45 -30 90 0 t 90 0 ".repeat(8)}`} stroke="#bfefff" strokeWidth={9} fill="none" strokeLinecap="round" />)}
    <path d="M-200 1120 Q 300 1050 1280 1130 L 1280 2120 L -200 2120 Z" fill="#f7dc9a" {...st} />
    <path d="M900 1240 Q 850 860 930 560" stroke={INK} strokeWidth={58} fill="none" strokeLinecap="round" /><path d="M900 1240 Q 850 860 930 560" stroke="#a9743f" strokeWidth={44} fill="none" strokeLinecap="round" />
    {[-165, -120, -60, -15, 30].map((w, i) => <path key={w} transform={`translate(930 560) rotate(${w + Math.sin(t * 1.6 + i) * 3})`} d="M0 0 Q 130 -80 290 20 Q 140 10 0 0 Z" fill={i % 2 ? "#2e9e66" : "#3fb57a"} {...st} />)}</g>
);

// ---------------------------------------------------------------------------
// Party & Fußball (Geburtstagsrätsel, 26.12.2026)
// ---------------------------------------------------------------------------
const GAST_HAUT = ["#f2c29b", "#c98a5e", "#e8b38a", "#8d5a3b", "#f5cfae"];
const GAST_HAAR = ["#3b2a20", "#1d1410", "#c9772f", "#e0a63a", "#d9d6d0", "#7a3b2a"];
const GAST_HEMD = ["#00c2ff", "#00a862", "#8e6cc7", "#ffd23f", "#ff8a3d", "#3d6fb5", "#e0794a"];
/** Partygast als Kopf (Mitte 0,0, Radius 42) mit Schultern; `nr` bestimmt das Aussehen, `du` = Hauptfigur-Farben, `hut` = Partyhut, `koerper={false}` = nur Kopf. */
export const Gast: React.FC<{ nr: number; du?: boolean; hut?: boolean; koerper?: boolean; froh?: boolean }> = ({ nr, du, hut = nr % 3 === 0, koerper = true, froh = true }) => {
  const haut = du ? "#f2c29b" : GAST_HAUT[(nr * 3 + 1) % 5], haar = du ? "#3b2a20" : GAST_HAAR[(nr * 5 + 2) % 6], hemd = du ? "#ff3d7f" : GAST_HEMD[(nr * 4 + 1) % 7];
  return (
    <g>
      {koerper && <path d="M-54 130 L -54 78 Q -52 48 -20 44 L 20 44 Q 52 48 54 78 L 54 130 Z" fill={hemd} {...st} strokeWidth={5} />}
      {nr % 2 === 1 && !du && <path d="M-46 0 Q -54 52 -30 56 L 30 56 Q 54 52 46 0 Z" fill={haar} {...st} strokeWidth={5} />}
      <circle r={42} fill={haut} {...st} strokeWidth={5} />
      <path d="M-43 0 Q -46 -50 0 -50 Q 46 -50 43 0 Q 32 -26 4 -24 Q -28 -24 -43 0 Z" fill={haar} {...st} strokeWidth={5} />
      <circle cx={-15} cy={4} r={5} fill={INK} /><circle cx={15} cy={4} r={5} fill={INK} />
      <path d={froh ? "M-15 18 Q 0 34 15 18" : "M-12 24 L 12 24"} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      {hut && <g><path d="M-24 -44 L 2 -100 L 26 -42 Z" fill={GAST_HEMD[(nr + 2) % 7]} {...st} strokeWidth={5} /><circle cx={2} cy={-100} r={9} fill="#fff" {...st} strokeWidth={4} /></g>}
    </g>
  );
};
/** Wimpelkette über die Bildbreite. */
export const Wimpel: React.FC<{ y?: number }> = ({ y = 170 }) => (
  <g><path d={`M-20 ${y} Q 540 ${y + 120} 1100 ${y}`} fill="none" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 11 }, (_, i) => { const k = (i + 0.5) / 11, yy = y + 240 * k * (1 - k); return <path key={i} d={`M${k * 1120 - 58} ${yy} L ${k * 1120 + 18} ${yy} L ${k * 1120 - 20} ${yy + 72} Z`} fill={GAST_HEMD[i % 7]} {...st} strokeWidth={5} />; })}</g>
);
/** Das blaue Sofa der Kulisse „wohnzimmer“ noch einmal, um Leute dahinter zu stellen. */
export const SofaVorn: React.FC = () => (
  <g><path d="M120 1180 L 120 960 Q 120 900 180 900 L 900 900 Q 960 900 960 960 L 960 1180 Z" fill="#5b7bd5" {...st} />
    <rect x={160} y={1000} width={760} height={130} rx={30} fill="#7d97e0" {...st} /><rect x={100} y={1170} width={880} height={40} rx={14} fill="#4a63b0" {...st} /></g>
);
/** Fußballstadion, ganzes Bild (über die Kulisse „leer“ legen). */
export const Stadion: React.FC = () => (
  <g><rect width={1080} height={1920} fill="#8fd3f5" /><path d="M0 420 L 1080 420 L 1080 900 L 0 900 Z" fill="#5b6478" {...st} />
    {Array.from({ length: 5 }, (_, r) => Array.from({ length: 24 }, (_, i) => <circle key={`${r}-${i}`} cx={i * 46 + (r % 2) * 23} cy={470 + r * 84} r={19} fill={GAST_HEMD[(i * 3 + r * 5) % 7]} opacity={0.55} />))}
    {[110, 970].map((x) => <g key={x}><rect x={x - 9} y={230} width={18} height={200} fill="#8a96a6" {...st} strokeWidth={5} /><rect x={x - 80} y={150} width={160} height={90} rx={10} fill="#fff7b0" {...st} /></g>)}
    <rect y={890} width={1080} height={1030} fill="#4fb35a" />{[0, 1, 2, 3].map((i) => <rect key={i} y={960 + i * 240} width={1080} height={120} fill="#5cc268" />)}
    <path d="M0 890 L 1080 890" stroke="#fff" strokeWidth={14} /><ellipse cx={540} cy={1290} rx={420} ry={90} fill="none" stroke="#fff" strokeWidth={10} /></g>
);
/** Fußball, Mitte (0,0), Radius 60 bei s=1. */
export const Fussball: React.FC<{ s?: number; dreh?: number }> = ({ s = 1, dreh = 0 }) => {
  const eck = (r: number, w: number) => `${(r * Math.sin((w * Math.PI) / 180)).toFixed(1)} ${(-r * Math.cos((w * Math.PI) / 180)).toFixed(1)}`;
  return (
    <g transform={`scale(${s}) rotate(${dreh})`}><circle r={60} fill="#fff" {...st} />
      <path d={`M${[0, 72, 144, 216, 288].map((w) => eck(24, w)).join(" L ")} Z`} fill={INK} />
      {[0, 72, 144, 216, 288].map((w) => <g key={w}><path d={`M${eck(24, w)} L ${eck(42, w)}`} stroke={INK} strokeWidth={5} /><path d={`M${eck(42, w)} L ${eck(57, w - 17)} L ${eck(57, w + 17)} Z`} fill={INK} /></g>)}</g>
  );
};
/** Trikot, Mitte (0,0), ca. 84 px breit. */
export const Trikot: React.FC<{ farbe?: string; s?: number }> = ({ farbe = "#fff", s = 1 }) => (
  <path transform={`scale(${s})`} d="M-18 -34 Q 0 -20 18 -34 L 42 -18 L 32 4 L 24 0 L 24 36 L -24 36 L -24 0 L -32 4 L -42 -18 Z" fill={farbe} {...st} strokeWidth={5} />
);

// ---------------------------------------------------------------------------
// Handy-Grusel (27.12.): großes Handy, Fensterblick mit Vorhang, Wohnungstür von innen
// ---------------------------------------------------------------------------
/** Großes Handy, Mitte (0,0), 460 × 900 px. art: anruf (Hörer grün/rot), nachricht (text erscheint mit textAn 0..1), ende („Aufgelegt“). kinder = Kontaktfoto (Kreis r 120 um 0,0). */
export const HandyGross: React.FC<{ art: "anruf" | "nachricht" | "ende"; t?: number; name?: string; nameAn?: number; fotoAn?: number; text?: string; textAn?: number; uhr?: string; farbe?: string; children?: React.ReactNode }> = ({ art, t = 0, name = "DU", nameAn = 1, fotoAn = 1, text = "", textAn = 1, uhr = "03:00", farbe = "#2b2f3a", children }) => {
  const clip = React.useId();
  const w = Math.sin(t * 9) * 8;
  return (
    <g fontFamily={HEAD} fontWeight={900} textAnchor="middle">
      <rect x={-230} y={-450} width={460} height={900} rx={64} fill={farbe} {...st} strokeWidth={10} />
      <rect x={-204} y={-424} width={408} height={848} rx={44} fill="#16224a" /><rect x={-60} y={-408} width={120} height={26} rx={13} fill="#05070f" />
      <text y={-318} fontSize={76} fill="#fff">{uhr}</text>
      {art !== "nachricht" ? <>
        <g transform={`translate(0 -120) scale(${fotoAn})`}><defs><clipPath id={clip}><circle r={120} /></clipPath></defs><circle r={120} fill="#bfe9ff" /><g clipPath={`url(#${clip})`}>{children}</g><circle r={120} fill="none" stroke="#fff" strokeWidth={10} /></g>
        <text y={110} fontSize={name.length > 4 ? 50 : 96} fill="#ffd23f" transform={`translate(0 110) scale(${nameAn}) translate(0 -110)`}>{name}</text>
        <text y={176} fontSize={36} fill="#cfd8f5">{art === "ende" ? "Aufgelegt" : "ruft an …"}</text>
        {art === "anruf" ? <><g transform={`translate(-105 ${310 + w})`}><circle r={62} fill="#00a862" stroke="#fff" strokeWidth={6} /><path d="M-26 -14 q 26 -22 52 0 l -6 16 l -14 -4 l 0 -8 q -6 -3 -12 0 l 0 8 l -14 4 Z" transform="rotate(-45) scale(1.2)" fill="#fff" /></g>
          <g transform="translate(105 310)"><circle r={62} fill={C.red} stroke="#fff" strokeWidth={6} /><path d="M-26 -4 q 26 -22 52 0 l -6 16 l -14 -4 l 0 -8 q -6 -3 -12 0 l 0 8 l -14 4 Z" transform="scale(1.2)" fill="#fff" /></g></>
          : <circle cy={310} r={62} fill={C.red} stroke="#fff" strokeWidth={6} />}
      </> : <g transform={`translate(0 ${-160})`}>
        <rect x={-186} y={-70} width={372} height={330} rx={36} fill="#f3f5ff" {...st} />
        <text y={-6} fontSize={38} fill="#5b6485">Nachricht von</text><text y={68} fontSize={70} fill={C.accent}>{name}</text>
        <g opacity={textAn}>{text.split("|").map((z, i) => <text key={i} y={140 + i * 54} fontSize={46} fill={INK}>{z}</text>)}</g>
      </g>}
    </g>
  );
};

/** Blick aus dem Fenster in die Nachtstraße (ganzes Bild). Kinder stehen draußen; zu 0..1 zieht den Vorhang zu. */
export const FensterBlick: React.FC<{ zu?: number; children?: React.ReactNode }> = ({ zu = 0, children }) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2320} fill="#1b2350" /><circle cx={790} cy={330} r={62} fill="#fff4c2" />
    {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={(i * 197) % 1080} cy={180 + ((i * 131) % 360)} r={i % 3 ? 4 : 7} fill="#fff" opacity={0.8} />)}
    {[[-60, 640, 300, "#4b3a63"], [240, 520, 260, "#3a4272"], [500, 680, 270, "#54406a"], [770, 560, 380, "#36406b"]].map(([x, y, w, f], i) => (
      <g key={i}><rect x={x as number} y={y as number} width={w as number} height={1130 - (y as number)} fill={f as string} {...st} />
        {[0, 1].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={(x as number) + 45 + c * 110} y={(y as number) + 60 + r * 170} width={60} height={90} rx={6} fill={(i * 3 + r + c) % 5 ? "#232a52" : "#ffe08a"} {...st} strokeWidth={5} />))}</g>))}
    <rect x={-200} y={1120} width={1480} height={800} fill="#55597a" /><path d="M-200 1120 L 1280 1120" stroke={INK} strokeWidth={8} /><rect x={-200} y={1310} width={1480} height={610} fill="#353a55" />
    {children}
    <path d="M40 120 L 1040 120 L 1040 1500 L 40 1500 Z M 540 120 L 540 150 M -400 -400 L -400 2400 L 1480 2400 L 1480 -400 Z" fillRule="evenodd" fill="#c9bfe6" stroke={INK} strokeWidth={8} />
    <rect x={40} y={120} width={1000} height={1380} fill="none" stroke="#f4efe2" strokeWidth={34} /><rect x={22} y={102} width={1036} height={1416} fill="none" stroke={INK} strokeWidth={7} />
    <rect x={-20} y={1490} width={1120} height={60} rx={10} fill="#f4efe2" {...st} />
    {[0, 1].map((s) => <g key={s} transform={s ? "translate(1080 0) scale(-1 1)" : undefined}>
      <path d={`M-60 70 L ${110 + 440 * zu} 70 Q ${90 + 470 * zu} 800 ${120 + 440 * zu} 1580 L -60 1580 Z`} fill="#8e6cc7" {...st} strokeWidth={8} />
      {[0.25, 0.5, 0.75].map((f) => <path key={f} d={`M${(110 + 440 * zu) * f} 76 L ${(110 + 440 * zu) * f} 1574`} stroke="rgba(0,0,0,0.22)" strokeWidth={10} />)}</g>)}
    <rect x={-60} y={44} width={1200} height={32} rx={16} fill="#7a5c3a" {...st} />
  </g>
);

/** Wohnungstür von innen (ganzes Bild), Boden bei BODEN. offen 0..1; Kinder stehen draußen im hellen Treppenhaus. schatten = Füße im Lichtspalt. */
export const WohnungsTuer: React.FC<{ offen?: number; schatten?: number; ruck?: number; children?: React.ReactNode }> = ({ offen = 0, schatten = 0, ruck = 0, children }) => {
  const b = 520 * (1 - 0.86 * offen), clip = React.useId();
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={BODEN + 180} fill="#cfc5e8" /><rect x={-200} y={BODEN - 20} width={1480} height={860} fill="#b9a68f" /><path d={`M-200 ${BODEN - 20} L 1280 ${BODEN - 20}`} stroke={INK} strokeWidth={8} />
      <rect x={390} y={350} width={580} height={910} fill="#f4efe2" {...st} />
      <clipPath id={clip}><rect x={420} y={-300} width={520} height={BODEN + 290} /></clipPath>
      <rect x={420} y={380} width={520} height={880} fill="#fff1c4" {...st} />
      <g clipPath={`url(#${clip})`}><rect x={420} y={1180} width={520} height={80} fill="#d9c08a" />{children}</g>
      <g transform={`translate(${940 - b + ruck} 380)`}>
        <rect width={b} height={864} fill="#8c5b36" {...st} /><rect x={b * 0.14} y={70} width={b * 0.72} height={320} rx={8} fill="#a06c44" {...st} strokeWidth={5} /><rect x={b * 0.14} y={460} width={b * 0.72} height={320} rx={8} fill="#a06c44" {...st} strokeWidth={5} />
        <circle cx={b * 0.5} cy={230} r={18} fill="#ffe9a0" {...st} strokeWidth={5} /><circle cx={b * 0.09} cy={430} r={22} fill="#d9c28a" {...st} strokeWidth={6} />
      </g>
      {offen < 0.05 && <><rect x={424} y={1246} width={512} height={14} fill="#ffe27a" />{[600, 730].map((x) => <rect key={x} x={x} y={1246} width={70} height={14} fill="#2a2030" opacity={schatten} />)}</>}
    </g>
  );
};

// ---------------------------------------------------------------------------
// Logikkarten & Club (Vier-Karten-Rätsel, 28.12.2026)
// ---------------------------------------------------------------------------
/** Rätselkarte (210 × 290, Mitte 0,0) mit zwei Seiten: `dreh` 0 = vorn, 1 = hinten; `rand` färbt den Rahmen, `matt` blendet sie ab. */
export const Logikkarte: React.FC<{ vorn: string; hinten?: string; dreh?: number; rand?: string; matt?: number }> = ({ vorn, hinten = "?", dreh = 0, rand, matt = 0 }) => {
  const text = dreh < 0.5 ? vorn : hinten, frage = text === "?";
  return (
    <g transform={`scale(${Math.max(0.03, Math.abs(Math.cos(dreh * Math.PI)))} 1)`}>
      <rect x={-97} y={-137} width={210} height={290} rx={26} fill={INK} />
      <rect x={-105} y={-145} width={210} height={290} rx={26} fill={frage ? C.accent : "#fff"} stroke={rand ?? INK} strokeWidth={rand ? 16 : 8} />
      <rect x={-84} y={-124} width={168} height={248} rx={16} fill="none" stroke={frage ? "#ffffff88" : "#e3dccd"} strokeWidth={5} />
      <text y={62} fontSize={text.length > 1 ? 120 : 180} fontWeight={900} fontFamily={HEAD} fill={frage ? "#fff" : INK} textAnchor="middle">{text}</text>
      {matt > 0 && <rect x={-105} y={-145} width={210} height={290} rx={26} fill="#8d88a3" opacity={0.72 * matt} />}
    </g>
  );
};
/** Glas in der Hand (Mitte 0,0): Bier mit Schaum, Cola mit Strohhalm oder verdeckter Becher mit Fragezeichen. */
export const Getraenk: React.FC<{ art: "bier" | "cola" | "verdeckt"; s?: number }> = ({ art, s = 1 }) => (
  <g transform={`scale(${s})`}>
    {art === "bier" && <path d="M36 -30 q 36 0 32 34 q -4 30 -36 28" fill="none" stroke={INK} strokeWidth={14} />}
    {art === "cola" && <path d="M6 -40 L 26 -104 L 48 -104" fill="none" stroke={C.red} strokeWidth={10} />}
    <path d="M-40 -56 L 40 -56 L 34 60 L -34 60 Z" fill={art === "bier" ? "#f5b52e" : art === "cola" ? "#5a2a1c" : "#8e95a8"} {...st} strokeWidth={6} />
    {art === "bier" && <path d="M-46 -48 q -8 -32 20 -30 q 14 -22 34 -4 q 34 -8 36 20 q 4 22 -18 18 L -30 -40 Q -44 -38 -46 -48 Z" fill="#fff" {...st} strokeWidth={6} />}
    {art === "verdeckt" && <text y={26} fontSize={64} fontWeight={900} fontFamily={HEAD} fill="#fff" textAnchor="middle">?</text>}
  </g>
);
/** Club bei Nacht (ganzes Bild): Ziegelwand, Tür mit Lichtstrahl, Leuchtröhre „CLUB“ (`schrift`), Teppich. */
export const Club: React.FC<{ t: number; schrift?: boolean }> = ({ t, schrift = true }) => (
  <g>
    <rect width={1080} height={BODEN} fill="#2b2450" /><rect y={BODEN} width={1080} height={1920 - BODEN} fill="#1c1838" />
    {Array.from({ length: 16 }, (_, r) => Array.from({ length: 7 }, (_, i) => <rect key={`${r}-${i}`} x={i * 180 - (r % 2) * 90} y={r * 80} width={168} height={68} rx={8} fill={(i * 5 + r * 3) % 7 === 0 ? "#40356f" : "#352c60"} />))}
    <rect x={330} y={560} width={420} height={BODEN - 560} fill="#120f26" {...st} /><rect x={362} y={592} width={356} height={BODEN - 592} fill="#6a2fa0" />
    {[0, 1, 2].map((i) => <path key={i} d={`M540 592 L ${430 + i * 110 + Math.sin(t * 1.6 + i * 2) * 70 - 45} ${BODEN} l 90 0 Z`} fill={["#ff3d7f", "#00c2ff", "#ffd23f"][i]} opacity={0.4} />)}
    <path d={`M330 ${BODEN} L 750 ${BODEN} L 900 1920 L 180 1920 Z`} fill="#a3183f" />
    {schrift && <text x={540} y={530} fontSize={120} fontWeight={900} fontFamily={HEAD} letterSpacing={14} textAnchor="middle" fill="#ff9cc6" stroke="#ff3d7f" strokeWidth={5}>CLUB</text>}
  </g>
);

// ---------------------------------------------------------------------------
// Zeitreise & Café (28.12.2026): Taschenuhr, Zeitstrudel, Briefkasten, Regen, Cafe, Kalenderblatt
// ---------------------------------------------------------------------------
/** Taschenuhr, Mitte (0,0), Radius 200 bei s=1. `h`/`m` = Zeigerwinkel in Grad (0 = zwölf Uhr); kleiner werdend = läuft rückwärts. */
export const Taschenuhr: React.FC<{ s?: number; h?: number; m?: number; glut?: number }> = ({ s = 1, h = 0, m = 0, glut = 0 }) => (
  <g transform={`scale(${s})`}>
    {glut > 0 && <circle r={260} fill="#ffd23f" opacity={0.28 * glut} />}
    <path d="M0 -252 q -70 -60 0 -96 q 70 36 0 96 Z" fill="none" stroke={INK} strokeWidth={34} /><path d="M0 -252 q -70 -60 0 -96 q 70 36 0 96 Z" fill="none" stroke="#e0a63a" strokeWidth={18} />
    <rect x={-30} y={-262} width={60} height={56} rx={12} fill="#c9862e" {...st} />
    <circle r={212} fill="#e0a63a" {...st} strokeWidth={9} /><circle r={176} fill="#fff8e6" {...st} />
    {Array.from({ length: 60 }, (_, i) => <path key={i} d={`M0 -164 L 0 ${i % 5 ? -156 : -144}`} transform={`rotate(${i * 6})`} stroke={INK} strokeWidth={i % 5 ? 3 : 7} />)}
    {["XII", "III", "VI", "IX"].map((z, i) => <text key={z} x={[0, 108, 0, -108][i]} y={[-92, 16, 126, 16][i]} textAnchor="middle" fontSize={46} fontWeight={900} fill={INK} fontFamily={HEAD}>{z}</text>)}
    <path d="M-10 24 L -7 -86 L 0 -100 L 7 -86 L 10 24 Z" transform={`rotate(${h})`} fill={INK} /><path d="M-7 32 L -4 -134 L 0 -150 L 4 -134 L 7 32 Z" transform={`rotate(${m})`} fill={C.accent} stroke={INK} strokeWidth={4} />
    <circle r={14} fill="#e0a63a" stroke={INK} strokeWidth={5} /><path d="M-120 -108 Q -70 -158 0 -164" stroke="#fff" strokeWidth={12} fill="none" opacity={0.8} strokeLinecap="round" />
  </g>
);
/** Zeitstrudel, ganzes Bild. `dreh` in Grad (negativ = rückwärts). */
export const Zeitstrudel: React.FC<{ dreh: number }> = ({ dreh }) => (
  <g><rect x={-200} y={-200} width={1480} height={2320} fill="#2a1f5c" />
    <g transform={`translate(540 760) rotate(${dreh})`}>{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 0 Q 420 -260 520 -1500 L 1040 -1300 Q 640 -160 0 0 Z" transform={`rotate(${i * 30})`} fill={i % 2 ? "#3d2c85" : "#5136a8"} />)}</g>
    {Array.from({ length: 26 }, (_, i) => { const w = ((i * 137 + dreh * (1 + (i % 3) * 0.4)) * Math.PI) / 180, r = 380 + ((i * 71) % 620); return <circle key={i} cx={540 + Math.cos(w) * r} cy={760 + Math.sin(w) * r} r={5 + (i % 4) * 3} fill="#ffe9a0" />; })}
  </g>
);
/** Briefkasten am Pfosten, Fußpunkt (0,0), ca. 900 px hoch bei s=1. `offen` 0..1 klappt die Tür auf, Kinder liegen im Fach (Mitte 0,-720). */
export const Briefkasten: React.FC<{ s?: number; offen?: number; children?: React.ReactNode }> = ({ s = 1, offen = 0, children }) => (
  <g transform={`scale(${s})`}>
    <rect x={-24} y={-560} width={48} height={560} fill="#7a5c3a" {...st} /><rect x={-190} y={-880} width={380} height={330} rx={26} fill="#3d6fb5" {...st} /><rect x={-160} y={-850} width={320} height={270} rx={14} fill="#16233f" {...st} />
    {children}
    <g transform={`translate(-160 0) scale(${1 - 1.35 * offen} 1)`}><rect x={0} y={-850} width={320} height={270} rx={14} fill="#5b8fd8" {...st} />{offen < 0.6 && <><rect x={70} y={-800} width={180} height={26} rx={10} fill="#16233f" {...st} strokeWidth={5} /><circle cx={285} cy={-700} r={14} fill="#ffd23f" {...st} strokeWidth={5} /></>}</g>
    <path d="M-210 -880 L 0 -960 L 210 -880 Z" fill="#2f5a99" {...st} />
  </g>
);
/** Regen über der Szene (ins svg nach den Figuren). */
export const Regen: React.FC<{ t: number; n?: number }> = ({ t, n = 46 }) => (
  <g>{Array.from({ length: n }, (_, i) => { const y = ((i * 197 + t * (1500 + (i % 5) * 160)) % 2100) - 150, x = ((i * 283) % 1240) - 60 - y * 0.12; return <path key={i} d={`M${x} ${y} l -11 78`} stroke="#bfe3ff" strokeWidth={6} strokeLinecap="round" opacity={0.75} />; })}</g>
);
/** Café von innen, ganzes Bild: Fenster mit Regennacht, Lampen, Tafel. Tisch separat: <CafeTisch/>. */
export const Cafe: React.FC<{ t: number }> = ({ t }) => (
  <g><rect x={-200} y={-200} width={1480} height={1480} fill="#f3c08a" /><rect x={-200} y={960} width={1480} height={320} fill="#a8623c" {...st} />{Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 130 - 120} 960 L ${i * 130 - 120} 1260`} stroke={INK} strokeWidth={5} opacity={0.35} />)}
    <rect x={-200} y={BODEN - 20} width={1480} height={900} fill="#7d5038" {...st} />
    <rect x={90} y={330} width={500} height={480} rx={18} fill="#26305e" {...st} strokeWidth={10} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${120 + ((i * 97) % 440)} ${350 + ((i * 83 + t * 420) % 380)} l -8 52`} stroke="#9fc8f0" strokeWidth={6} strokeLinecap="round" />)}<path d="M340 330 L 340 810 M 90 570 L 590 570" stroke={INK} strokeWidth={10} />
    <rect x={690} y={360} width={300} height={360} rx={12} fill="#2f3b36" stroke="#8c5b36" strokeWidth={18} /><text x={840} y={440} textAnchor="middle" fontSize={54} fontWeight={900} fill="#fff" fontFamily={HEAD}>CAFÉ</text>{[0, 1, 2].map((i) => <path key={i} d={`M730 ${500 + i * 60} L 860 ${500 + i * 60} M 900 ${500 + i * 60} L 950 ${500 + i * 60}`} stroke="#dfe8df" strokeWidth={9} strokeLinecap="round" />)}
    {[230, 800].map((x) => <g key={x}><path d={`M${x} -200 L ${x} 150`} stroke={INK} strokeWidth={7} /><path d={`M${x - 80} 220 Q ${x} 90 ${x + 80} 220 Z`} fill={C.red} {...st} /><path d={`M${x - 80} 224 L ${x - 280} 1260 L ${x + 280} 1260 L ${x + 80} 224 Z`} fill="#fff4c2" opacity={0.16} /></g>)}
  </g>
);
export const CafeTisch: React.FC<{ x: number; y?: number; t?: number }> = ({ x, y = 1070, t = 0 }) => (
  <g transform={`translate(${x} ${y})`}><rect x={-18} y={0} width={36} height={230} fill="#5a3b22" {...st} /><ellipse cx={0} cy={236} rx={120} ry={22} fill="#5a3b22" {...st} /><ellipse cx={0} cy={0} rx={300} ry={46} fill="#fff" {...st} />
    {[-130, 130].map((d) => <g key={d} transform={`translate(${d} -48)`}><Tasse />{[0, 1].map((i) => <path key={i} d={`M${-14 + i * 28} -66 q 14 -18 0 -36 q -14 -18 0 -36`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.5 + 0.35 * Math.sin(t * 3 + i * 2)} />)}</g>)}</g>
);
/** Abreißkalender-Blatt, Mitte (0,0), 300 × 340 bei s=1. */
export const Kalenderblatt: React.FC<{ kopf: string; text: string; s?: number; durch?: number }> = ({ kopf, text, s = 1, durch = 0 }) => (
  <g transform={`scale(${s})`}><rect x={-150} y={-170} width={300} height={340} rx={16} fill="#fffaf0" {...st} strokeWidth={9} /><path d="M-150 -84 L -150 -154 Q -150 -170 -134 -170 L 134 -170 Q 150 -170 150 -154 L 150 -84 Z" fill={C.red} {...st} strokeWidth={9} />
    <text y={-106} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff" fontFamily={HEAD}>{kopf}</text><text y={102} textAnchor="middle" fontSize={text.length > 2 ? 120 : 190} fontWeight={900} fill={INK} fontFamily={HEAD}>{text}</text>
    {durch > 0 && <path d={`M-170 160 L ${-170 + 340 * durch} ${160 - 260 * durch}`} stroke={C.red} strokeWidth={26} strokeLinecap="round" />}</g>
);

// ---------------------------------------------------------------------------
// Kartoffeln & Waage (29.12.): Kartoffel, Kartoffelhaufen, Waage, Tropfen
// ---------------------------------------------------------------------------
export const KNOLLE = "M-62 -6 Q -60 -46 -18 -46 Q 20 -54 50 -32 Q 74 -8 58 22 Q 36 48 -4 44 Q -58 46 -62 -6 Z";
/** Kartoffel, Mitte (0,0), ca. 130 × 95 bei s=1. gesicht = Knopfaugen und Mund, schlapp 0..1 = Schrumpelfalten. */
export const Kartoffel: React.FC<{ s?: number; gesicht?: "froh" | "schock"; schlapp?: number; farbe?: string }> = ({ s = 1, gesicht, schlapp = 0, farbe = "#d9a45b" }) => (
  <g transform={`scale(${s})`}><path d={KNOLLE} fill={farbe} {...st} strokeWidth={6} /><path d="M-40 -26 q 14 -12 32 -10" stroke="#f3cf95" strokeWidth={8} fill="none" strokeLinecap="round" />
    {gesicht ? <g><circle cx={-16} cy={-6} r={gesicht === "schock" ? 10 : 7} fill={gesicht === "schock" ? "#fff" : INK} stroke={INK} strokeWidth={3} /><circle cx={18} cy={-6} r={gesicht === "schock" ? 10 : 7} fill={gesicht === "schock" ? "#fff" : INK} stroke={INK} strokeWidth={3} />
      {gesicht === "schock" ? <g><circle cx={-16} cy={-6} r={3} fill={INK} /><circle cx={18} cy={-6} r={3} fill={INK} /><ellipse cx={1} cy={20} rx={7} ry={10} fill={INK} /></g> : <path d="M-12 14 q 13 14 26 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />}</g>
      : [[-30, 8], [6, -16], [30, 12], [-4, 24]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={5} ry={3} fill="#8c5b2e" />)}
    {schlapp > 0 && <path d="M-50 10 q 12 8 22 0 M 26 -28 q 10 8 20 2 M -20 34 q 14 -8 28 0" stroke="#8c5b2e" strokeWidth={5} fill="none" strokeLinecap="round" opacity={schlapp} />}</g>
);
const HAUFEN = [7, 6, 5, 4, 3, 2].flatMap((n, r) => Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * 104 + ((r * 7 + i * 13) % 5) * 5 - 10, y: -46 - r * 74, d: ((i * 47 + r * 31) % 50) - 25 })));
export const HAUFEN_ANZAHL = HAUFEN.length;
/** Kartoffelhaufen, Fußpunkt (0,0), ca. 760 breit × 490 hoch bei s=1. fall(i) 0..1 lässt Kartoffel i von oben hereinfallen. */
export const Kartoffelhaufen: React.FC<{ s?: number; fall?: (i: number) => number; schlapp?: number; gesicht?: "froh" | "schock" }> = ({ s = 1, fall = () => 1, schlapp = 0, gesicht }) => (
  <g transform={`scale(${s})`}>{HAUFEN.map((p, i) => fall(i) > 0 ? <g key={i} transform={`translate(${p.x} ${p.y - (1 - fall(i)) * 1100}) rotate(${p.d + (1 - fall(i)) * 200})`}><Kartoffel schlapp={schlapp} gesicht={gesicht && [9, 15, 11, 20].includes(i) ? gesicht : undefined} farbe={["#d9a45b", "#cf964c", "#e2b26c"][i % 3]} /></g> : null)}</g>
);
/** Bodenwaage mit Anzeige, Fußpunkt (0,0), 720 breit; Ladefläche bei y = -130. */
export const Waage: React.FC<{ text: string; s?: number; farbe?: string; children?: React.ReactNode }> = ({ text, s = 1, farbe = "#7dffb0", children }) => (
  <g transform={`scale(${s})`}><g transform="translate(0 -128)">{children}</g><rect x={-360} y={-134} width={720} height={34} rx={12} fill="#c9d3dc" {...st} /><path d="M-300 -100 L 300 -100 L 340 0 L -340 0 Z" fill="#3d6fb5" {...st} />
    <rect x={-170} y={-90} width={340} height={80} rx={12} fill="#15241c" {...st} strokeWidth={5} /><text y={-26} textAnchor="middle" fontSize={68} fontWeight={900} fill={farbe} fontFamily={HEAD}>{text}</text></g>
);
/** Wassertropfen, Mitte (0,0), ca. 60 × 84 bei s=1. */
export const Tropfen: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}><path d="M0 -46 Q 32 0 30 16 A 30 28 0 0 1 -30 16 Q -32 0 0 -46 Z" fill="#4fb3e8" {...st} strokeWidth={5} /><path d="M-14 16 q 2 12 12 14" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" /></g>;

// ---------------------------------------------------------------------------
// Chat & Umzug (Dilemma „Die Nachricht“, 30.12.2026)
// ---------------------------------------------------------------------------
export type ChatBlase = { text: string; ich?: boolean; k?: number; farbe?: string };
/** Großes Handy mit Chatverlauf, Mitte (0,0), 460×900. Zeilen mit | trennen (höchstens 13 Zeichen), k = Aufpoppen 0..1, Kinder liegen über dem Display. */
export const ChatGross: React.FC<{ name: string; blasen: ChatBlase[]; an?: number; children?: React.ReactNode }> = ({ name, blasen, an = 1, children }) => {
  let y = -255;
  return (
    <g fontFamily={HEAD} fontWeight={900}>
      <rect x={-230} y={-450} width={460} height={900} rx={64} fill="#2b2f3a" {...st} strokeWidth={10} />
      <rect x={-204} y={-424} width={408} height={848} rx={44} fill="#e9e2f7" />
      <path d="M-204 -290 L -204 -380 Q -204 -424 -160 -424 L 160 -424 Q 204 -424 204 -380 L 204 -290 Z" fill="#8e6cc7" /><circle cx={-140} cy={-345} r={36} fill="#ffd23f" {...st} strokeWidth={5} /><text x={-140} y={-329} textAnchor="middle" fontSize={44} fill={INK}>{name[0]}</text>
      <text x={-86} y={-326} fontSize={52} fill="#fff">{name}</text>
      {blasen.map(({ text, ich, k = 1, farbe }, i) => {
        const z = text.split("|"), b = Math.min(384, Math.max(...z.map((q) => q.length)) * 26 + 48), h = z.length * 52 + 40, oben = y;
        y += h + 26;
        return k <= 0 ? null : <g key={i} transform={`translate(${ich ? 192 : -192} ${oben}) scale(${k})`}>
          <rect x={ich ? -b : 0} width={b} height={h} rx={30} fill={farbe ?? (ich ? "#9be8b8" : "#fff")} {...st} strokeWidth={6} />
          {z.map((q, j) => <text key={j} x={(ich ? -b : 0) + b / 2} y={62 + j * 52} textAnchor="middle" fontSize={44} fill={INK}>{q}</text>)}</g>;
      })}
      <rect x={-204} y={-424} width={408} height={848} rx={44} fill="#0b1030" opacity={0.9 * (1 - an)} />
      {children}
    </g>
  );
};

/** Leergeräumte Wohnung (ganzes Bild): kahle Wand mit hellen Flecken, wo Bilder und Sofa waren, nackte Glühbirne. */
export const LeereWohnung: React.FC = () => (
  <g>
    <rect x={-200} y={-200} width={1480} height={BODEN + 180} fill="#cdd3dd" /><rect x={-200} y={BODEN - 20} width={1480} height={860} fill="#a08a74" /><path d={`M-200 ${BODEN - 20} L 1280 ${BODEN - 20}`} stroke={INK} strokeWidth={8} />
    <Fenster x={90} y={330} w={270} h={330} />
    <rect x={120} y={900} width={840} height={290} rx={20} fill="#dfe4ec" />
    <path d="M540 -200 L 540 210" stroke={INK} strokeWidth={7} /><circle cx={540} cy={250} r={44} fill="#fff4c2" {...st} />
  </g>
);

/** Umzugskarton, Boden (0,0). */
export const Karton: React.FC<{ s?: number; text?: string }> = ({ s = 1, text = "" }) => (
  <g transform={`scale(${s})`}><rect x={-120} y={-170} width={240} height={170} rx={6} fill="#c9925a" {...st} /><path d="M-120 -170 L -165 -215 M 120 -170 L 165 -215" stroke={INK} strokeWidth={20} strokeLinecap="round" /><path d="M-120 -170 L -165 -215 M 120 -170 L 165 -215" stroke="#b07a44" strokeWidth={10} strokeLinecap="round" />
    <text y={-68} textAnchor="middle" fontSize={50} fontWeight={900} fill={INK} fontFamily={HEAD}>{text}</text></g>
);

// ---------------------------------------------------------------------------
// Vorsätze & Gewohnheiten (30.12.2026)
// ---------------------------------------------------------------------------
/** Friedhof als ganzes Bild: Abendhimmel, Hügel, kahler Baum, kleine Steine. `hell` 0..1 lässt die Sonne aufgehen. */
export const Friedhof: React.FC<{ hell?: number }> = ({ hell = 0 }) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2320} fill="#6d6a9c" /><rect x={-200} y={-200} width={1480} height={2320} fill="#bfe9ff" opacity={hell} />
    <circle cx={850} cy={330 - 60 * hell} r={90} fill={hell > 0.5 ? "#ffd23f" : "#fff4c2"} {...st} />
    <path d="M-200 900 Q 200 760 560 860 Q 860 760 1280 880 L 1280 1400 L -200 1400 Z" fill={hell > 0.5 ? "#a5dba0" : "#5f8a72"} {...st} />
    <path d="M90 1000 L 100 620 M 98 760 L 20 660 M 98 700 L 190 590 M 150 640 L 210 640" stroke={INK} strokeWidth={20} fill="none" strokeLinecap="round" />
    {[[900, 960], [1010, 1010], [330, 930]].map(([x, y]) => <path key={x} d={`M${x - 40} ${y} L ${x - 40} ${y - 70} Q ${x - 40} ${y - 110} ${x} ${y - 110} Q ${x + 40} ${y - 110} ${x + 40} ${y - 70} L ${x + 40} ${y} Z`} fill="#b9bdc9" {...st} strokeWidth={6} />)}
    <rect x={-200} y={BODEN - 120} width={1480} height={1000} fill={hell > 0.5 ? "#7fc97a" : "#4c7a5f"} /><path d={`M-200 ${BODEN - 120} L 1280 ${BODEN - 120}`} stroke={INK} strokeWidth={8} />
  </g>
);

/** Grabstein, Fußpunkt (0,0), 460×620. Zeilen als Inschrift, `riss` 0..1 zeichnet einen Sprung. */
export const Grabstein: React.FC<{ s?: number; zeilen: string[]; klein?: string; riss?: number }> = ({ s = 1, zeilen, klein, riss = 0 }) => (
  <g transform={`scale(${s})`} fontFamily={HEAD} fontWeight={900} textAnchor="middle">
    <path d="M-230 0 L -230 -400 Q -230 -620 0 -620 Q 230 -620 230 -400 L 230 0 Z" fill="#c9cdd8" {...st} strokeWidth={10} /><path d="M-190 -20 L -190 -400 Q -190 -580 0 -580" fill="none" stroke="#fff" strokeWidth={12} opacity={0.6} strokeLinecap="round" />
    {zeilen.map((z, i) => <text key={z} y={-360 + i * 112} fontSize={108} fill={INK}>{z}</text>)}
    {klein ? <text y={-110} fontSize={58} fill="#6a6f80">{klein}</text> : null}
    {riss > 0 ? <path d="M60 -616 L 10 -500 L 80 -400 L -20 -290 L 50 -170 L -10 0" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - riss} fill="none" stroke={INK} strokeWidth={14} strokeLinejoin="round" /> : null}
    <ellipse cx={0} cy={4} rx={290} ry={34} fill="#8a6548" {...st} />
  </g>
);

/** Hantel, Mitte (0,0), 300 breit; `gesicht` macht sie lebendig. */
export const Hantel: React.FC<{ s?: number; gesicht?: boolean }> = ({ s = 1, gesicht }) => (
  <g transform={`scale(${s})`}><rect x={-90} y={-18} width={180} height={36} fill="#aeb4c2" {...st} />{[-1, 1].map((k) => <g key={k}><rect x={k * 105 - 30} y={-80} width={60} height={160} rx={16} fill="#ff3d7f" {...st} /><rect x={k * 148 - 16} y={-50} width={32} height={100} rx={10} fill="#ff3d7f" {...st} /></g>)}
    {gesicht ? <g><circle cx={-28} cy={-14} r={22} fill="#fff" {...st} strokeWidth={5} /><circle cx={28} cy={-14} r={22} fill="#fff" {...st} strokeWidth={5} /><circle cx={-24} cy={-14} r={9} fill={INK} /><circle cx={32} cy={-14} r={9} fill={INK} /><path d="M-26 22 Q 0 52 26 22" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" /></g> : null}</g>
);

/** Großer Buzzer auf Sockel, Fußpunkt (0,0). `druck` 0..1 drückt ihn ein. */
export const Startknopf: React.FC<{ s?: number; druck?: number; text?: string }> = ({ s = 1, druck = 0, text = "START" }) => (
  <g transform={`scale(${s})`}>
    <g transform={`translate(0 ${50 * druck})`}><path d="M-170 -190 L -170 -250 Q -170 -350 0 -350 Q 170 -350 170 -250 L 170 -190 Z" fill={druck > 0.5 ? "#ff6a5e" : "#e5342b"} {...st} strokeWidth={10} /><path d="M-120 -270 Q -100 -315 -30 -320" stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.7} /></g>
    <path d="M-230 0 L -200 -200 L 200 -200 L 230 0 Z" fill="#ffd23f" {...st} strokeWidth={10} /><text y={-66} textAnchor="middle" fontSize={104} fontWeight={900} fill={INK} fontFamily={HEAD}>{text}</text>
  </g>
);

/** Kaffeemaschine, Fußpunkt (0,0), 300×400. `lauf` 0..1 füllt die Kanne, Dampf ab 0,3. */
export const Kaffeemaschine: React.FC<{ s?: number; t: number; lauf: number }> = ({ s = 1, t, lauf }) => (
  <g transform={`scale(${s})`}>
    <path d="M-150 0 L -150 -400 L 150 -400 L 150 -280 L -40 -280 L -40 -40 L 150 -40 L 150 0 Z" fill="#e5342b" {...st} strokeWidth={9} strokeLinejoin="round" /><circle cx={-95} cy={-330} r={20} fill={lauf > 0 ? "#7dffb0" : "#fff"} {...st} strokeWidth={5} />
    {lauf > 0 && lauf < 1 ? <path d="M55 -280 L 55 -60" stroke="#6b3f22" strokeWidth={14} strokeDasharray="30 12" strokeDashoffset={-t * 260} /> : null}
    <path d="M-15 -200 L 125 -200 L 115 -44 L -5 -44 Z" fill="#eaf6ff" opacity={0.85} {...st} strokeWidth={7} /><rect x={0} y={-50 - 120 * lauf} width={110} height={120 * lauf} fill="#6b3f22" /><path d="M122 -170 Q 180 -165 172 -120 Q 166 -80 118 -84" fill="none" stroke={INK} strokeWidth={12} />
    {lauf > 0.3 ? [0, 1, 2].map((i) => <path key={i} d={`M${-60 + i * 60} ${-430 - ((t * 60 + i * 30) % 60)} q 24 -28 0 -56 q -24 -28 0 -56`} stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.9 - ((t * 60 + i * 30) % 60) / 90} />) : null}
  </g>
);

/** Zahnbürste für `haelt`, Hand (0,0), Borsten oben. */
export const Zahnbuerste: React.FC = () => <g transform="rotate(20)"><rect x={-10} y={-120} width={20} height={190} rx={10} fill="#00a6d6" {...st} strokeWidth={5} /><rect x={-38} y={-116} width={30} height={58} rx={5} fill="#fff" {...st} strokeWidth={5} /></g>;

/** Badezimmer (ganzes Bild): Fliesen, Spiegel, Waschbecken rechts. */
export const Bad: React.FC = () => (
  <g>
    <rect x={-200} y={-200} width={1480} height={BODEN + 180} fill="#cdeef5" />
    {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${i * 120 - 60} -200 L ${i * 120 - 60} ${BODEN - 20} M -200 ${i * 120} L 1280 ${i * 120}`} stroke="#fff" strokeWidth={7} />)}
    <rect x={-200} y={BODEN - 20} width={1480} height={860} fill="#8fb3c4" /><path d={`M-200 ${BODEN - 20} L 1280 ${BODEN - 20}`} stroke={INK} strokeWidth={8} />
    <rect x={620} y={470} width={330} height={400} rx={40} fill="#eafaff" {...st} strokeWidth={10} /><path d="M670 640 L 780 520 M 690 740 L 880 530" stroke="#fff" strokeWidth={18} strokeLinecap="round" />
    <path d="M740 1060 L 750 1270 L 830 1270 L 840 1060 Z" fill="#fff" {...st} /><path d="M590 960 L 990 960 Q 980 1090 850 1090 L 730 1090 Q 600 1090 590 960 Z" fill="#fff" {...st} /><path d="M790 960 L 790 900 Q 790 875 760 875 L 730 875" stroke="#8a96a6" strokeWidth={22} fill="none" strokeLinecap="round" />
  </g>
);

/** Sparschwein, Fußpunkt (0,0), 360 breit. `froh` 0..1 lässt es hüpfen. */
export const Sparschwein: React.FC<{ s?: number; t?: number; froh?: number }> = ({ s = 1, t = 0, froh = 0 }) => (
  <g transform={`translate(0 ${-24 * froh * Math.abs(Math.sin(t * 9))}) scale(${s})`}>
    {[-90, -30, 50, 110].map((x) => <rect key={x} x={x - 20} y={-60} width={42} height={60} rx={10} fill="#f08fb0" {...st} />)}
    <ellipse cx={0} cy={-150} rx={180} ry={125} fill="#ffb3cb" {...st} strokeWidth={9} /><path d="M-180 -160 q -40 -10 -30 -44 q 22 -18 30 8" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <path d="M70 -260 L 110 -320 L 140 -240 Z" fill="#f08fb0" {...st} /><ellipse cx={176} cy={-140} rx={34} ry={44} fill="#f08fb0" {...st} /><circle cx={168} cy={-146} r={7} fill={INK} /><circle cx={188} cy={-146} r={7} fill={INK} />
    {froh > 0.5 ? <path d="M96 -186 q 16 -24 32 0" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" /> : <circle cx={112} cy={-186} r={13} fill={INK} />}
    <rect x={-60} y={-280} width={110} height={16} rx={8} fill={INK} />
  </g>
);

/** Bushaltestelle, Fußpunkt (0,0): Schild mit Zeilen, Bank rechts davon. */
export const Haltestelle: React.FC<{ zeilen: string[] }> = ({ zeilen }) => (
  <g><rect x={-10} y={-700} width={20} height={700} fill="#6a6f80" {...st} /><rect x={-190} y={-880} width={380} height={230} rx={24} fill="#ffd23f" {...st} strokeWidth={10} />
    {zeilen.map((z, i) => <text key={z} y={-782 + i * 84} textAnchor="middle" fontSize={58} fontWeight={900} fontFamily={HEAD} fill={INK}>{z}</text>)}</g>
);

/** Zielscheibe, Mitte (0,0), Radius 200. */
export const Zielscheibe: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}>{[[200, "#fff"], [150, "#e5342b"], [100, "#fff"], [50, "#e5342b"]].map(([r, f]) => <circle key={r} r={r as number} fill={f as string} {...st} strokeWidth={8} />)}</g>;
/** Dartpfeil, Spitze (0,0), zeigt nach rechts oben. */
export const Pfeil: React.FC<{ farbe?: string }> = ({ farbe = "#00a6d6" }) => <g transform="rotate(-30)"><path d="M0 0 L -130 0" stroke={INK} strokeWidth={12} strokeLinecap="round" /><path d="M-90 0 L -130 -34 L -190 -34 L -160 0 L -190 34 L -130 34 Z" fill={farbe} {...st} strokeWidth={6} /></g>;

// ---------------------------------------------------------------------------
// Silvester & Schreckreflex (31.12.2026)
// ---------------------------------------------------------------------------
/** Eine Feuerwerksblüte ab Sekunde `a` (einmalig, verglüht nach 1,6 s). */
export const Feuerwerk: React.FC<{ t: number; a: number; x: number; y: number; farbe?: string; r?: number }> = ({ t, a, x, y, farbe = "#ffd23f", r = 190 }) => {
  if (t < a || t > a + 1.6) return null;
  const k = ease(t, a, a + 0.7), aus = 1 - ease(t, a + 0.7, a + 1.6);
  return (
    <g transform={`translate(${x} ${y + 40 * (1 - aus)})`} opacity={aus} strokeLinecap="round">
      {Array.from({ length: 14 }, (_, i) => { const w = (i / 14) * Math.PI * 2, R = r * k * (i % 2 ? 1 : 0.68); return <g key={i}><path d={`M${Math.cos(w) * R * 0.45} ${Math.sin(w) * R * 0.45} L ${Math.cos(w) * R} ${Math.sin(w) * R}`} stroke={i % 2 ? farbe : "#fff4c2"} strokeWidth={13} /><circle cx={Math.cos(w) * R} cy={Math.sin(w) * R} r={11} fill="#fff" /></g>; })}
    </g>
  );
};
/** Silvesternacht als ganzes Bild: Himmel, Skyline mit Fenstern, Schnee auf der Straße. */
export const Silvester: React.FC = () => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2320} fill="#1d2350" />
    {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={(i * 263) % 1080} cy={(i * 137) % 640 + 20} r={i % 3 ? 3 : 5} fill="#fff" opacity={0.7} />)}
    {[[-60, 780, 230], [170, 660, 210], [380, 850, 190], [570, 710, 230], [800, 800, 180], [980, 640, 220]].map(([x, y, w], i) => (
      <g key={x}><rect x={x} y={y} width={w} height={BODEN - y} fill={i % 2 ? "#39407c" : "#2d3368"} {...st} /><path d={`M${x} ${y} L ${x + w} ${y}`} stroke="#fff" strokeWidth={18} strokeLinecap="round" />
        {[0, 1, 2].map((z) => [0, 1].map((c) => <rect key={`${z}${c}`} x={x + 34 + c * (w / 2 - 6)} y={y + 60 + z * 130} width={52} height={70} rx={6} fill={(i + z + c) % 3 ? "#ffd98a" : "#20264f"} {...st} strokeWidth={5} />))}</g>))}
    <rect x={-200} y={BODEN - 110} width={1480} height={1000} fill="#dfe8fb" /><path d={`M-200 ${BODEN - 110} L 1280 ${BODEN - 110}`} stroke={INK} strokeWidth={8} />
  </g>
);
/** Riesiger Comic-Böller, Fußpunkt (0,0), rund 300×560. `lunte` 1 = lang … 0 = abgebrannt, `brennt` zeigt den Funken, `gesicht` macht ihn frech. */
export const Boeller: React.FC<{ t: number; s?: number; lunte?: number; brennt?: boolean; gesicht?: boolean }> = ({ t, s = 1, lunte = 1, brennt = true, gesicht }) => {
  const L = Math.max(0.02, lunte), P = (k: number) => [130 * k + 34 * Math.sin(k * 5), -560 - 190 * Math.sin(k * 1.75)];
  const [fx, fy] = P(L);
  return (
    <g transform={`scale(${s})`}>
      <path d={`M0 -560 ${Array.from({ length: 12 }, (_, i) => { const [a, b] = P((L * (i + 1)) / 12); return `L ${a} ${b}`; }).join(" ")}`} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M0 -560 ${Array.from({ length: 12 }, (_, i) => { const [a, b] = P((L * (i + 1)) / 12); return `L ${a} ${b}`; }).join(" ")}`} stroke="#d8c39a" strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-150 -520 L -150 -30 Q 0 40 150 -30 L 150 -520 Z" fill="#e5342b" {...st} strokeWidth={10} />
      <path d="M-150 -430 Q 0 -365 150 -430 L 150 -350 Q 0 -285 -150 -350 Z M-150 -150 Q 0 -85 150 -150 L 150 -70 Q 0 -5 -150 -70 Z" fill="#ffd23f" {...st} strokeWidth={7} />
      <ellipse cy={-520} rx={150} ry={46} fill="#b8241d" {...st} strokeWidth={10} />
      <path d="M-112 -470 L -112 -80" stroke="#fff" strokeWidth={18} strokeLinecap="round" opacity={0.45} />
      {gesicht ? <g><circle cx={-50} cy={-245} r={30} fill="#fff" {...st} /><circle cx={50} cy={-245} r={30} fill="#fff" {...st} /><circle cx={-42} cy={-240} r={12} fill={INK} /><circle cx={42} cy={-240} r={12} fill={INK} /><path d="M-92 -300 L -26 -276 M 92 -300 L 26 -276" stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d="M-48 -190 Q 0 -150 48 -190" stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" /></g> : null}
      {brennt ? <g transform={`translate(${fx} ${fy}) rotate(${Math.floor(t * 15) * 47})`}>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M0 0 L 0 ${-46 - (i % 3) * 24}`} transform={`rotate(${i * 40})`} stroke={i % 2 ? "#ff8a3d" : "#ffd23f"} strokeWidth={13} strokeLinecap="round" />)}<circle r={24} fill="#fff" /></g> : null}
    </g>
  );
};
/** Comic-Explosion um (0,0), Radius ≈ 330 bei s=1. */
export const Knall: React.FC<{ s?: number; text?: string }> = ({ s = 1, text = "PENG!" }) => {
  const stern = (R: number, r: number, n: number, d: number) => Array.from({ length: n * 2 }, (_, i) => { const w = (i / (n * 2)) * Math.PI * 2 + d, q = i % 2 ? r : R * (0.88 + 0.12 * Math.cos(i * 2.3)); return `${i ? "L" : "M"}${(Math.cos(w) * q).toFixed(1)} ${(Math.sin(w) * q).toFixed(1)}`; }).join(" ") + "Z";
  return (
    <g transform={`scale(${s})`}><path d={stern(360, 235, 13, 0)} fill="#ff8a3d" {...st} strokeWidth={12} /><path d={stern(275, 185, 12, 0.2)} fill="#ffd23f" {...st} strokeWidth={8} />
      <text y={42} textAnchor="middle" fontSize={122} fontWeight={900} fontFamily={HEAD} fill="#fff" stroke={INK} strokeWidth={22} paintOrder="stroke" strokeLinejoin="round" transform="rotate(-7)">{text}</text></g>
  );
};
/** Puffotter hinter Glas. Terrarium 470×560, Fußpunkt (0,0); Glasscheibe auf der linken Seite. `stoss` 0..1 schnellt den Kopf an die Scheibe, `glas` lässt sie aufleuchten. */
export const Terrarium: React.FC<{ stoss?: number; glas?: number; t?: number }> = ({ stoss = 0, glas = 0, t = 0 }) => {
  const kx = 40 - 205 * stoss, ky = -330 - 20 * stoss + Math.sin(t * 2.4) * 8 * (1 - stoss);
  return (
    <g>
      <rect x={-260} y={-150} width={520} height={150} fill="#7a5c3a" {...st} strokeWidth={9} /><rect x={-235} y={-640} width={470} height={490} fill="#d9ecc8" {...st} strokeWidth={9} />
      <path d="M-230 -155 L -230 -205 Q -100 -240 20 -205 T 230 -215 L 230 -155 Z" fill="#e8c98a" {...st} strokeWidth={6} /><path d="M170 -210 Q 150 -400 210 -480 M 172 -300 Q 120 -360 110 -420" stroke="#2e9e66" strokeWidth={18} fill="none" strokeLinecap="round" />
      {[[INK, 82], ["#b98a4e", 64]].map(([f, b]) => <path key={f} d={`M-60 -190 Q 190 -150 190 -225 Q 180 -285 20 -250 Q -70 -225 60 -270 Q 150 -300 ${kx + 90} ${ky + 20} L ${kx + 20} ${ky}`} stroke={f as string} strokeWidth={b as number} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
      {[[-40, -190], [40, -178], [120, -182], [178, -220], [110, -262]].map(([x, y]) => <path key={x} d={`M${x - 16} ${y + 16} L ${x} ${y - 20} L ${x + 18} ${y + 16}`} stroke="#5a3b22" strokeWidth={10} fill="none" strokeLinecap="round" />)}
      <g transform={`translate(${kx} ${ky})`}>
        {stoss > 0.4 ? <><path d="M30 -46 Q -70 -96 -82 -58 L -10 0 L -72 62 Q -40 88 34 44 Z" fill="#c4344a" {...st} strokeWidth={8} /><path d="M-66 -66 l 6 44 l 16 -34 M -56 62 l 2 -36 l 18 24" fill="#fff" {...st} strokeWidth={5} /></> : <><path d="M-60 6 l -46 6 m 0 0 l -22 -14 m 22 14 l -20 16" stroke="#e5342b" strokeWidth={8} fill="none" strokeLinecap="round" opacity={Math.sin(t * 6) > 0 ? 1 : 0} /><path d="M44 -44 Q -50 -52 -70 0 Q -50 50 44 42 Q 70 0 44 -44 Z" fill="#b98a4e" {...st} strokeWidth={8} /></>}
        <circle cx={6} cy={-26} r={15} fill="#ffd23f" {...st} strokeWidth={5} /><path d="M4 -36 L 4 -16" stroke={INK} strokeWidth={6} />
      </g>
      <rect x={-252} y={-650} width={30} height={500} rx={6} fill="#9fe3ff" opacity={0.75} {...st} strokeWidth={6} />{glas > 0 ? <rect x={-262} y={-660} width={50} height={520} rx={12} fill="none" stroke="#00c2ff" strokeWidth={14} opacity={glas} /> : null}
      <rect x={-262} y={-690} width={524} height={56} rx={10} fill="#5a3b22" {...st} strokeWidth={9} />
    </g>
  );
};
/** Kopf im Schnitt, Blick nach rechts, Mitte (0,0), rund 640×680. `kurz` 0..1 = Weg Ohr → Hirnstamm, `lang` 0..1 = Weg Ohr → Großhirn, `alarm` lässt den Stamm leuchten. */
export const KopfSchnitt: React.FC<{ kurz?: number; lang?: number; alarm?: number }> = ({ kurz = 0, lang = 0, alarm = 0 }) => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <path d="M-150 360 L -160 215 Q -300 150 -310 -40 Q -310 -330 -20 -340 Q 240 -335 255 -110 L 252 -70 L 322 40 L 262 62 L 266 112 L 240 132 L 246 172 Q 232 232 140 222 L 96 226 L 110 360 Z" fill="#f2c29b" {...st} strokeWidth={12} />
    <path d="M-235 -60 Q -290 -150 -205 -215 Q -160 -300 -60 -280 Q 40 -320 110 -250 Q 200 -220 185 -130 Q 200 -50 110 -40 Q 40 -5 -40 -30 Q -150 20 -235 -60 Z" fill="#f2a5b8" {...st} strokeWidth={9} />
    <path d="M-170 -180 Q -110 -200 -90 -140 M -30 -240 Q -20 -180 -60 -150 M 60 -230 Q 30 -170 90 -140 M 140 -160 Q 100 -110 60 -100 M -150 -90 Q -90 -110 -60 -70" stroke={INK} strokeWidth={7} fill="none" opacity={0.6} />
    {alarm > 0 ? <circle cx={-62} cy={100} r={150} fill="#ff3b30" opacity={0.35 * alarm} /> : null}
    <path d="M-104 -22 Q -60 -40 -14 -22 L -22 70 Q -6 110 -34 130 L -40 345 L -96 345 L -96 130 Q -128 104 -100 70 Z" fill={alarm > 0.5 ? "#ff3b30" : "#ffd23f"} {...st} strokeWidth={9} />
    <path d="M160 50 Q 210 -10 90 -170" pathLength={1} stroke="#6a6150" strokeWidth={14} strokeDasharray="0.06 0.05" fill="none" opacity={lang > 0 ? 1 : 0} strokeDashoffset={-lang} />
    <path d="M150 62 Q 60 20 -44 88" pathLength={1} stroke={INK} strokeWidth={36} strokeDasharray={1} strokeDashoffset={1 - kurz} fill="none" opacity={kurz > 0 ? 1 : 0} /><path d="M150 62 Q 60 20 -44 88" pathLength={1} stroke="#ff3d7f" strokeWidth={20} strokeDasharray={1} strokeDashoffset={1 - kurz} fill="none" opacity={kurz > 0 ? 1 : 0} />
    <path d="M118 96 Q 88 30 132 14 Q 184 4 180 58 Q 176 86 156 98 Q 146 128 126 118 Z" fill="#e8ad82" {...st} strokeWidth={9} /><path d="M134 40 Q 160 34 156 62" stroke={INK} strokeWidth={7} fill="none" />
  </g>
);
/** Riesiges Gesicht von „du“ als ganzes Bild. `zu` 0..1 schließt die Lider, `blick` −1..1, `funke` spiegelt eine Flamme im Auge. */
export const AugenGross: React.FC<{ zu?: number; blick?: number; funke?: boolean; t?: number }> = ({ zu = 0, blick = 0, funke, t = 0 }) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2320} fill="#f2c29b" /><path d="M-200 -200 L 1280 -200 L 1280 420 Q 900 220 560 330 Q 260 420 -200 330 Z" fill="#3b2a20" {...st} strokeWidth={12} />
    <path d="M540 900 Q 610 1080 530 1110 Q 480 1116 462 1090" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" /><ellipse cx={150} cy={1120} rx={110} ry={56} fill="#ff3d7f" opacity={0.3} /><ellipse cx={930} cy={1120} rx={110} ry={56} fill="#ff3d7f" opacity={0.3} />
    {[285, 795].map((x, i) => (
      <g key={x} transform={`translate(${x} 800)`}>
        <path d={i ? "M-170 -330 Q 10 -390 180 -320" : "M-180 -320 Q -10 -390 170 -330"} transform={`translate(0 ${90 * zu})`} stroke={INK} strokeWidth={46} fill="none" strokeLinecap="round" />
        <clipPath id={`auge${i}`}><ellipse rx={205} ry={225} /></clipPath>
        <g clipPath={`url(#auge${i})`}><rect x={-220} y={-240} width={440} height={480} fill="#fff" /><circle cx={blick * 60} cy={10} r={98} fill="#6b4a32" {...st} strokeWidth={10} /><circle cx={blick * 60} cy={10} r={52} fill={INK} />
          {funke ? <path d={`M${blick * 60} 44 Q -38 6 0 ${-44 - 8 * Math.sin(t * 17)} Q 38 6 ${blick * 60} 44 Z`} fill="#ff8a3d" /> : null}<circle cx={blick * 60 - 36} cy={-34} r={24} fill="#fff" />
          <rect x={-220} y={-240} width={440} height={12 + 262 * zu} fill="#e8ad82" /><rect x={-220} y={240 - 206 * zu} width={440} height={240} fill="#e8ad82" /></g>
        <ellipse rx={205} ry={225} fill="none" {...st} strokeWidth={14} />{zu > 0.8 ? <path d="M-196 30 Q 0 96 196 30" stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" /> : null}
      </g>))}
  </g>
);
/** Zitternder Angsthase, Fußpunkt (0,0), rund 420 hoch. */
export const Hase: React.FC<{ t: number; s?: number }> = ({ t, s = 1 }) => (
  <g transform={`translate(${Math.sin(t * 38) * 5} 0) scale(${s})`}>
    {[-1, 1].map((k) => <g key={k} transform={`translate(${k * 44} -330) rotate(${k * 12})`}><ellipse cy={-80} rx={34} ry={110} fill="#f1ede4" {...st} strokeWidth={8} /><ellipse cy={-72} rx={15} ry={76} fill="#ffb3c7" /></g>)}
    <ellipse cy={-110} rx={120} ry={115} fill="#f1ede4" {...st} strokeWidth={8} /><circle cy={-275} r={112} fill="#f1ede4" {...st} strokeWidth={8} />
    {[-1, 1].map((k) => <g key={k}><circle cx={k * 42} cy={-292} r={33} fill="#fff" {...st} strokeWidth={6} /><circle cx={k * 42} cy={-288} r={11} fill={INK} /><ellipse cx={k * 58} cy={-14} rx={52} ry={22} fill="#fff" {...st} /><ellipse cx={k * 44} cy={-170} rx={24} ry={34} fill="#fff" {...st} strokeWidth={6} /></g>)}
    <path d="M-12 -248 L 12 -248 L 0 -234 Z" fill="#ff3d7f" {...st} strokeWidth={5} /><path d="M-30 -206 l 12 -12 l 12 12 l 12 -12 l 12 12 l 12 -12" stroke={INK} strokeWidth={6} fill="none" />
  </g>
);
/** Schutzschild um (0,0), rund 300×360. */
export const Schutzschild: React.FC<{ s?: number; farbe?: string }> = ({ s = 1, farbe = "#00a6d6" }) => (
  <g transform={`scale(${s})`}><path d="M0 -180 Q 80 -130 150 -140 Q 160 80 0 180 Q -160 80 -150 -140 Q -80 -130 0 -180 Z" fill={farbe} {...st} strokeWidth={12} /><path d="M0 -140 Q 60 -104 114 -106 Q 116 60 0 136 Z" fill="#fff" opacity={0.25} /><path d="M-62 0 L -16 48 L 70 -56" stroke="#fff" strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
);

// ---------------------------------------------------------------------------
// Neustart & Fitnessstudio (01.01.2027)
// ---------------------------------------------------------------------------
/** Großes aufgeschlagenes Buch, Mitte (0,0), 920×640. `links`/`rechts` = Kapitelüberschrift (Zeilen mit |), `blatt` 0..1 blättert eine Seite von rechts nach links, Kinder liegen auf den Seiten. */
export const BuchGross: React.FC<{ s?: number; links?: string; rechts?: string; blatt?: number; children?: React.ReactNode }> = ({ s = 1, links = "", rechts = "", blatt = 0, children }) => {
  const kopf = (txt: string, x: number) => txt.split("|").map((z, i) => <text key={i} x={x} y={-215 + i * 92} textAnchor="middle" fontSize={i ? 104 : 58} fontWeight={900} fontFamily={HEAD} fill={i ? INK : "#8a8fa0"}>{z}</text>);
  const b = Math.cos(Math.PI * blatt) * 440;
  return (
    <g transform={`scale(${s})`}>
      <rect x={-476} y={-312} width={952} height={650} rx={26} fill="#8e3b5e" {...st} strokeWidth={11} />
      <path d="M0 -290 Q -220 -340 -446 -296 L -446 306 Q -220 262 0 312 Z" fill="#fffaf0" {...st} /><path d="M0 -290 Q 220 -340 446 -296 L 446 306 Q 220 262 0 312 Z" fill="#fffdf6" {...st} />
      {[0, 1, 2, 3].map((i) => <g key={i} stroke="#d9d3c4" strokeWidth={8} strokeLinecap="round"><path d={`M-396 ${30 + i * 62} L -60 ${30 + i * 62}`} /><path d={`M60 ${30 + i * 62} L 396 ${30 + i * 62}`} /></g>)}
      {kopf(links, -224)}{kopf(rechts, 224)}
      {children}
      {blatt > 0 && blatt < 1 && <path d={`M0 -290 Q ${b / 2} ${-340 - 60 * Math.sin(Math.PI * blatt)} ${b} ${-296 - 90 * Math.sin(Math.PI * blatt)} L ${b} ${306 - 90 * Math.sin(Math.PI * blatt)} Q ${b / 2} ${262 - 60 * Math.sin(Math.PI * blatt)} 0 312 Z`} fill="#f3ead6" {...st} />}
    </g>
  );
};
/** Fitnessstudio als ganzes Bild: Spiegelwand, Fenster, Hantelregal, Gummiboden. */
export const Gym: React.FC = () => (
  <g>
    <rect x={-200} y={-200} width={1480} height={1500} fill="#ffd9a0" /><rect x={-200} y={-200} width={1480} height={480} fill="#ff9f5a" /><path d="M-200 280 L 1280 280" stroke={INK} strokeWidth={8} />
    <rect x={70} y={350} width={940} height={520} rx={16} fill="#cfeefa" {...st} /><path d="M383 350 L 383 870 M 697 350 L 697 870" stroke={INK} strokeWidth={7} />
    {[130, 440, 760].map((x) => <path key={x} d={`M${x} 620 L ${x + 150} 420 M ${x + 50} 680 L ${x + 170} 520`} stroke="#fff" strokeWidth={16} strokeLinecap="round" />)}
    <rect x={60} y={1010} width={960} height={26} rx={8} fill="#8a8fa0" {...st} strokeWidth={6} />
    {[130, 300, 470, 640, 810, 960].map((x, i) => <g key={x} transform={`translate(${x} 980)`}><rect x={-34} y={-8} width={68} height={16} fill="#5a5f70" {...st} strokeWidth={5} />{[-44, 44].map((q) => <rect key={q} x={q - 15} y={-30} width={30} height={60} rx={7} fill={["#ff3d7f", "#00a6d6", "#00a862"][i % 3]} {...st} strokeWidth={5} />)}</g>)}
    <rect x={-200} y={BODEN - 110} width={1480} height={1000} fill="#5b6078" /><path d={`M-200 ${BODEN - 110} L 1280 ${BODEN - 110}`} stroke={INK} strokeWidth={8} />
  </g>
);
/** Laufband, Fußpunkt (0,0), Läufer bei y = -62 draufstellen. `lauf` = zurückgelegte Strecke in px (bewegt die Bandstreifen). */
export const Laufband: React.FC<{ s?: number; lauf?: number }> = ({ s = 1, lauf = 0 }) => (
  <g transform={`scale(${s})`}>
    <path d="M190 -50 L 232 -430" stroke={INK} strokeWidth={34} strokeLinecap="round" /><path d="M190 -50 L 232 -430" stroke="#aeb4c2" strokeWidth={20} strokeLinecap="round" />
    <rect x={150} y={-490} width={140} height={84} rx={16} fill="#2b2f3a" {...st} transform="rotate(-12 220 -450)" /><path d="M176 -440 l 24 0 l 12 -24 l 14 40 l 12 -20 l 22 0" stroke="#7dffb0" strokeWidth={7} fill="none" strokeLinecap="round" />
    <path d="M225 -380 L 110 -370" stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <rect x={-230} y={-62} width={480} height={56} rx={28} fill="#2b2f3a" {...st} />
    {[0, 1, 2, 3, 4].map((i) => { const x = -190 + (((i * 84 - lauf) % 420) + 420) % 420; return <path key={i} d={`M${x} -48 L ${x - 14} -22`} stroke="#8a8fa0" strokeWidth={10} strokeLinecap="round" />; })}
  </g>
);
/** Breites Suchfeld mit Lupe, Mitte (0,0), 820×150. */
export const Suchfeld: React.FC<{ text: string; s?: number }> = ({ text, s = 1 }) => (
  <g transform={`scale(${s})`}><rect x={-410} y={-75} width={820} height={150} rx={75} fill="#fff" {...st} strokeWidth={11} /><text x={-340} y={32} fontSize={92} fontWeight={900} fontFamily={HEAD} fill={INK}>{text}</text>
    <circle cx={318} cy={-8} r={34} fill="none" stroke="#00a6d6" strokeWidth={15} /><path d="M343 18 L 372 46" stroke="#00a6d6" strokeWidth={18} strokeLinecap="round" /></g>
);
/** Batterie, Mitte (0,0), 260×470 hochkant, `voll` 0..1 (grün, gelb, rot). */
export const Batterie: React.FC<{ s?: number; voll: number }> = ({ s = 1, voll }) => (
  <g transform={`scale(${s})`}><rect x={-50} y={-262} width={100} height={50} rx={12} fill="#8a8fa0" {...st} /><rect x={-130} y={-220} width={260} height={455} rx={34} fill="#fff" {...st} strokeWidth={11} />
    <rect x={-106} y={211 - 407 * voll} width={212} height={407 * voll} rx={18} fill={voll > 0.55 ? "#2fbf71" : voll > 0.28 ? "#ffd23f" : "#e5342b"} /></g>
);
/** Pizzastück, Mitte (0,0), Spitze unten. */
export const Pizza: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}><path d="M-90 -70 L 90 -70 L 0 110 Z" fill="#ffd23f" {...st} /><path d="M-104 -70 Q 0 -140 104 -70 Q 100 -44 84 -50 Q 0 -96 -84 -50 Q -100 -44 -104 -70 Z" fill="#c9823a" {...st} />{[[-30, -28], [34, -22], [0, 34]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={19} fill="#e5342b" {...st} strokeWidth={5} />)}</g>
);

// ---------------------------------------------------------------------------
// Zug & Schule (02.01.): Abteil, Zug vor dem Tunnel, Kletterbaum, Knie, Hamster, Klassenfoto, Klassenzimmer
// ---------------------------------------------------------------------------
/** Zugabteil von innen, ganzes Bild. In <Szene kulisse="leer"> zuerst zeichnen, dann Figuren (Fuß ≈ y 1440), dann <ZugTisch/>. `weg` = gefahrene Strecke in px, `tunnel` 0..1 macht das Fenster schwarz. */
export const ZugInnen: React.FC<{ weg: number; tunnel?: number }> = ({ weg, tunnel = 0 }) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#dfe6ee" />
    <rect x={-300} y={-300} width={1680} height={520} fill="#c7d2de" /><path d="M-300 220 H 1380" stroke={INK} strokeWidth={8} />
    <rect x={200} y={120} width={680} height={34} rx={17} fill={tunnel > 0.5 ? "#8d97a3" : "#fff9d6"} {...st} />
    <clipPath id="zug-fenster"><rect x={70} y={300} width={940} height={520} rx={60} /></clipPath>
    <g clipPath="url(#zug-fenster)">
      <rect x={0} y={280} width={1080} height={560} fill="#ffb27a" /><rect x={0} y={280} width={1080} height={200} fill="#7f7fc4" opacity={0.55} />
      <circle cx={770} cy={560} r={74} fill="#fff0b0" />
      {Array.from({ length: 5 }, (_, i) => { const x = ((i * 420 - weg * 0.15) % 2100 + 2100) % 2100 - 420; return <path key={i} d={`M${x} 840 L ${x + 210} ${560 + (i % 2) * 50} L ${x + 420} 840 Z`} fill="#8a6aa8" stroke={INK} strokeWidth={5} />; })}
      <rect x={0} y={720} width={1080} height={120} fill="#4f9a6a" />
      {Array.from({ length: 7 }, (_, i) => { const x = ((i * 260 - weg * 0.6) % 1820 + 1820) % 1820 - 260; return <g key={i}><rect x={x - 9} y={690} width={18} height={80} fill="#5a3d28" /><circle cx={x} cy={660} r={54 + (i % 3) * 10} fill={i % 2 ? "#2f7d55" : "#3b9166"} stroke={INK} strokeWidth={5} /></g>; })}
      {Array.from({ length: 2 }, (_, i) => { const x = ((i * 1100 - weg * 1.6) % 2200 + 2200) % 2200 - 200; return <rect key={i} x={x} y={280} width={34} height={560} fill="#39415a" />; })}
      {tunnel > 0 && <g opacity={tunnel}><rect x={0} y={280} width={1080} height={560} fill="#090b14" />
        {Array.from({ length: 3 }, (_, i) => { const x = ((i * 620 - weg * 1.8) % 1860 + 1860) % 1860 - 300; return <rect key={i} x={x} y={430} width={170} height={16} rx={8} fill="#ffcf6b" opacity={0.75} />; })}</g>}
    </g>
    <rect x={70} y={300} width={940} height={520} rx={60} fill="none" {...st} strokeWidth={18} />
    <path d="M130 760 L 300 360 M 190 780 L 340 430" stroke="#fff" strokeWidth={14} opacity={0.28} strokeLinecap="round" />
    <rect x={-300} y={870} width={1680} height={900} fill="#2f5d8a" {...st} />
    {[[20, 490], [570, 490]].map(([x, w]) => <g key={x}><rect x={x} y={770} width={w} height={560} rx={60} fill="#3d78ad" {...st} /><rect x={x + 95} y={700} width={w - 190} height={130} rx={44} fill="#f2f5f8" {...st} /><path d={`M${x + 60} 900 V 1250 M ${x + w - 60} 900 V 1250`} stroke={INK} strokeWidth={5} opacity={0.3} /></g>)}
  </g>
);
/** Klapptisch vorn im Abteil, verdeckt die Beine der Figuren. */
export const ZugTisch: React.FC = () => (
  <g><rect x={-300} y={1190} width={1680} height={1100} fill="#274b70" {...st} /><rect x={-320} y={1160} width={1720} height={64} rx={22} fill="#e9eef3" {...st} />
    <path d="M90 1290 H 990 V 1700 H 90 Z" fill="#2f5d8a" stroke={INK} strokeWidth={6} opacity={0.6} /></g>
);
/** Zug von außen rast auf einen Tunnel zu, ganzes Bild. `k` 0..1 = wie weit der Zug drin ist. */
export const ZugTunnel: React.FC<{ k: number; t: number }> = ({ k, t }) => (
  <g>
    <rect width={1080} height={1920} fill="#ffb27a" /><rect width={1080} height={520} fill="#7f7fc4" opacity={0.6} /><circle cx={220} cy={420} r={90} fill="#fff0b0" />
    <path d="M-40 1100 L 200 820 L 420 1100 Z" fill="#8a6aa8" {...st} />
    <rect y={1090} width={1080} height={830} fill="#4f9a6a" {...st} /><rect x={-20} y={1150} width={1120} height={60} fill="#8f8577" {...st} /><path d="M0 1150 H 1080" stroke="#dfe6ee" strokeWidth={10} />
    <clipPath id="zug-vor-tunnel"><path d="M-900 0 H 700 V 1400 H -900 Z" /></clipPath>
    <path d="M430 1210 L 470 700 Q 560 330 800 300 Q 1000 290 1200 420 L 1200 1210 Z" fill="#6d5a78" {...st} />
    <path d="M540 1150 V 860 A 190 200 0 0 1 920 860 V 1150 Z" fill="#0b0d18" {...st} strokeWidth={26} stroke="#b9aebf" /><path d="M540 1150 V 860 A 190 200 0 0 1 920 860 V 1150" fill="none" {...st} />
    <g clipPath="url(#zug-vor-tunnel)"><g transform={`translate(${-700 + 1100 * k} ${Math.sin(t * 40) * 3})`}>
      <path d="M-500 1130 V 850 H 330 Q 470 870 560 1060 L 560 1130 Z" fill="#e5342b" {...st} /><rect x={-500} y={1040} width={1050} height={34} fill="#fff" /><path d="M350 890 Q 440 910 490 1010 H 350 Z" fill="#bfe9ff" {...st} />
      {[-450, -290, -130, 30, 190].map((x) => <rect key={x} x={x} y={890} width={120} height={110} rx={16} fill="#fff2b8" {...st} />)}
      {[-420, -250, -60, 110, 300, 440].map((x) => <g key={x}><circle cx={x} cy={1138} r={32} fill="#39415a" {...st} /><path d={`M${x - Math.cos(t * 22) * 26} ${1138 - Math.sin(t * 22) * 26} L ${x + Math.cos(t * 22) * 26} ${1138 + Math.sin(t * 22) * 26}`} stroke="#dfe6ee" strokeWidth={6} /></g>)}
      <circle cx={548} cy={1085} r={18} fill="#fff7b0" {...st} strokeWidth={5} /></g></g>
  </g>
);
/** Schulhof mit großem Kletterbaum, ganzes Bild. Dicker Ast bei (700, 800), Stamm x ≈ 330. */
export const Schulhof: React.FC = () => (
  <g>
    <rect width={1080} height={1920} fill="#bfe9ff" /><circle cx={900} cy={250} r={76} fill="#fff7b0" />
    <rect x={560} y={660} width={600} height={600} fill="#ffd9a0" {...st} /><path d="M530 670 L 860 500 L 1190 670 Z" fill="#d9573f" {...st} />
    {[620, 780, 940].map((x) => [730, 930].map((y) => <rect key={`${x}${y}`} x={x} y={y} width={100} height={120} rx={8} fill="#7fd3ff" {...st} />))}
    <rect y={1250} width={1080} height={670} fill="#8fd18a" {...st} />
    <path d="M230 1290 Q 270 900 240 480 L 420 480 Q 410 720 440 800 L 840 740 L 850 800 L 440 900 Q 420 1100 470 1290 Z" fill="#8a5d3b" {...st} />
    {[[330, 330, 210], [120, 420, 160], [560, 380, 170], [330, 180, 170], [850, 700, 100]].map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill={r > 165 ? "#3fb57a" : "#2e9e66"} {...st} />)}
  </g>
);
/** Knie ganz nah, Mitte (0,0), ca. 640 px breit; `narbe` 0..1 zeichnet die Narbe. */
export const KnieGross: React.FC<{ s?: number; narbe?: number; haut?: string }> = ({ s = 1, narbe = 1, haut = "#f2c29b" }) => (
  <g transform={`scale(${s})`}>
    <path d="M-520 -360 Q -200 -420 60 -330 Q 300 -250 290 20 Q 270 230 250 620 L -60 620 Q -40 300 -90 160 Q -260 110 -520 120 Z" fill={haut} {...st} strokeWidth={10} />
    <path d="M-560 -390 Q -420 -400 -330 -392 L -300 128 Q -420 118 -560 140 Z" fill="#2f3a56" {...st} strokeWidth={10} />
    <path d="M60 -210 Q 190 -170 190 -10 M -10 110 Q 60 130 110 100" stroke={INK} strokeWidth={9} fill="none" opacity={0.35} strokeLinecap="round" />
    <g stroke="#c2415a" strokeLinecap="round" fill="none"><path d="M-70 -150 L 130 20" strokeWidth={22} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - narbe} opacity={narbe > 0.01 ? 1 : 0} />
      {[0.15, 0.4, 0.65, 0.9].map((f) => narbe > f && <path key={f} d={`M${-70 + 200 * f - 26} ${-150 + 170 * f + 30} l 52 -60`} strokeWidth={13} />)}</g>
  </g>
);
/** Hamster, Fußpunkt (0,0), ca. 320 px hoch bei s=1; blinzelt, Backen `voll` 0..1. */
export const Hamster: React.FC<{ s?: number; t?: number; voll?: number }> = ({ s = 1, t = 0, voll = 0.5 }) => (
  <g transform={`scale(${s})`}>
    {[-1, 1].map((d) => <g key={d}><circle cx={d * 92} cy={-280} r={36} fill="#d99a55" {...st} /><circle cx={d * 92} cy={-280} r={17} fill="#f7b9b0" /></g>)}
    <path d="M0 -310 Q 130 -310 140 -180 Q 190 0 0 0 Q -190 0 -140 -180 Q -130 -310 0 -310 Z" fill="#e8ae6a" {...st} /><ellipse cy={-80} rx={92} ry={74} fill="#fff4e0" />
    {[-1, 1].map((d) => <g key={d}><ellipse cx={d * (74 + 12 * voll)} cy={-168} rx={40 + 16 * voll} ry={36 + 10 * voll} fill="#fff4e0" {...st} strokeWidth={5} /><ellipse cx={d * 48} cy={-222} rx={14} ry={t % 2.6 < 0.12 ? 2 : 17} fill={INK} /><circle cx={d * 48 + 5} cy={-228} r={5} fill="#fff" />
      <ellipse cx={d * 62} cy={-4} rx={34} ry={14} fill="#f7b9b0" {...st} strokeWidth={5} /><path d={`M${d * 34} -104 q ${-d * 18} 14 ${-d * 24} -4`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" /></g>)}
    <path d="M-12 -196 H 12 L 0 -182 Z" fill="#d9573f" {...st} strokeWidth={4} /><rect x={-10} y={-172} width={20} height={20} rx={3} fill="#fff" {...st} strokeWidth={4} />
  </g>
);
/** Altes Klassenfoto als Abzug, Mitte (0,0), 860 × 660 px; Kinder (Figuren) hineinlegen: sichtbar ist x ±390, y −290..230. */
export const FotoAbzug: React.FC<{ s?: number; id?: string; titel?: string; sepia?: number; children?: React.ReactNode }> = ({ s = 1, id = "foto-abzug", titel = "", sepia = 0.25, children }) => (
  <g transform={`scale(${s})`}>
    <rect x={-430} y={-330} width={860} height={680} rx={10} fill="#fffaf0" {...st} /><clipPath id={id}><rect x={-390} y={-290} width={780} height={520} /></clipPath>
    <g clipPath={`url(#${id})`}><rect x={-390} y={-290} width={780} height={520} fill="#ffd9a0" /><rect x={-390} y={-290} width={780} height={230} fill="#bfe3d4" /><path d="M-390 -60 H 390" stroke={INK} strokeWidth={5} />{children}<rect x={-390} y={-290} width={780} height={520} fill="#c98a3a" opacity={sepia} /></g>
    <rect x={-390} y={-290} width={780} height={520} fill="none" stroke={INK} strokeWidth={6} />
    <text y={314} textAnchor="middle" fontSize={66} fontWeight={900} fill={INK} fontFamily={HEAD}>{titel}</text>
  </g>
);
/** Klassenzimmer mit Tafel (x 110..970, y 300..760), ganzes Bild. Kinder = Tafelbild. */
export const Klassenzimmer: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g>
    <rect x={-200} width={1480} height={BODEN} fill="#fff1d2" /><rect x={-200} y={BODEN - 20} width={1480} height={700} fill="#d8a873" {...st} />
    <rect x={90} y={280} width={900} height={500} rx={12} fill="#b07a44" {...st} /><rect x={116} y={306} width={848} height={448} fill="#2c6b52" {...st} /><rect x={220} y={780} width={640} height={26} fill="#8a5d3b" {...st} />
    {[300, 380].map((x) => <rect key={x} x={x} y={766} width={56} height={14} rx={7} fill="#fff" stroke={INK} strokeWidth={4} />)}{children}
  </g>
);
/** Hut mit Krempe, um eine Figur (s=1) zu verkleiden: Mitte der Krempe (0,0), Krempe sitzt ~75 px über der Kopfmitte. */
export const Hut: React.FC<{ farbe?: string }> = ({ farbe = "#2b2f45" }) => (
  <g><path d="M-112 4 Q -116 -130 -50 -132 Q 0 -112 50 -132 Q 116 -130 112 4 Z" fill={farbe} {...st} /><rect x={-113} y={-34} width={226} height={34} fill="#d9573f" {...st} strokeWidth={5} /><ellipse cy={6} rx={186} ry={26} fill={farbe} {...st} /></g>
);

// ---------------------------------------------------------------------------
// Landstraße & Hochzeit (Traktor-Rätsel, 02.01.2027). Fahrzeuge schauen nach rechts, Räder stehen auf (0,0).
// ---------------------------------------------------------------------------
/** Landstraße, ganzes Bild: Hügel, Feld, Bäume und Fahrbahn ziehen mit `weg` (Pixel) nach links. */
export const Landstrasse: React.FC<{ weg?: number }> = ({ weg = 0 }) => {
  const zieh = (f: number, breite: number) => -((weg * f) % breite);
  return (
    <g><rect x={-200} y={-200} width={1480} height={1400} fill="#a9e4ff" /><circle cx={860} cy={230} r={95} fill="#ffe066" {...st} />
      <g transform={`translate(${zieh(0.05, 760)} 0)`}>{[0, 760, 1520].map((x) => <g key={x}>{[[120, 330], [520, 480]].map(([cx, cy]) => <path key={cx} transform={`translate(${x + cx} ${cy})`} d="M-110 30 Q -120 -20 -66 -22 Q -40 -74 14 -48 Q 70 -66 80 -18 Q 124 -12 110 30 Z" fill="#fff" {...st} />)}</g>)}</g>
      <g transform={`translate(${zieh(0.12, 900)} 0)`}>{[-900, 0, 900, 1800].map((x) => <path key={x} d={`M${x} 1000 Q ${x + 220} 640 ${x + 460} 820 Q ${x + 680} 660 ${x + 900} 1000 Z`} fill="#8fd18a" {...st} />)}</g>
      <rect x={-200} y={960} width={1480} height={1160} fill="#6fbf6a" {...st} />
      <g transform={`translate(${zieh(0.45, 560)} 0)`}>{[0, 560, 1120, 1680].map((x) => <g key={x} transform={`translate(${x} 1060)`}><rect x={-16} y={-120} width={32} height={120} fill="#8a5a34" {...st} /><circle cx={0} cy={-190} r={92} fill="#3fa45c" {...st} /></g>)}</g>
      <rect x={-200} y={1060} width={1480} height={280} fill="#565c6b" {...st} />
      <g transform={`translate(${zieh(1, 260)} 0)`}>{Array.from({ length: 7 }, (_, i) => <rect key={i} x={i * 260 - 60} y={1096} width={130} height={18} rx={6} fill="#fff" />)}</g></g>
  );
};
/** Rad mit Speichen, `dreh` in Pixel Fahrweg. */
const Rad: React.FC<{ x: number; r: number; dreh: number; nabe?: string }> = ({ x, r, dreh, nabe = "#e6ebf0" }) => (
  <g transform={`translate(${x} ${-r}) rotate(${(dreh / r) * 57.3})`}><circle r={r} fill="#2b2f3a" {...st} /><circle r={r * 0.55} fill={nabe} {...st} strokeWidth={5} /><path d={`M${-r * 0.5} 0 L ${r * 0.5} 0 M 0 ${-r * 0.5} L 0 ${r * 0.5}`} stroke={INK} strokeWidth={7} /></g>
);
/** Offenes Cabrio, 640 px breit. Kinder = Insassen (Figur mit s≈0.66, y≈−70, x −90 bis 60), die Karosserie verdeckt die Beine. */
export const Cabrio: React.FC<{ s?: number; weg?: number; farbe?: string; children?: React.ReactNode }> = ({ s = 1, weg = 0, farbe = "#ffd23f", children }) => (
  <g transform={`scale(${s})`}><ellipse cx={0} cy={4} rx={330} ry={18} fill="rgba(0,0,0,0.2)" />
    <path d="M-190 -215 Q -190 -330 -120 -330 Q -70 -330 -70 -215 Z" fill="#8c3b2e" {...st} />{children}
    <path d="M150 -214 L 92 -345" stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d="M150 -214 L 92 -345 L 120 -345 L 196 -214 Z" fill="#dff5ff" opacity={0.75} {...st} strokeWidth={6} />
    <path d="M-320 -64 L -320 -170 Q -316 -214 -262 -216 L 150 -216 Q 280 -206 316 -160 Q 326 -140 322 -64 Z" fill={farbe} {...st} /><path d="M-60 -206 L -60 -76 M 110 -206 L 110 -76 M -20 -160 L 24 -160" stroke={INK} strokeWidth={7} strokeLinecap="round" opacity={0.7} />
    <rect x={-130} y={-76} width={260} height={46} rx={10} fill={INK} /><rect x={286} y={-160} width={38} height={34} rx={12} fill="#fff4c2" {...st} strokeWidth={6} /><rect x={-332} y={-92} width={664} height={28} rx={12} fill="#c9d3dc" {...st} strokeWidth={6} />
    <Rad x={-200} r={70} dreh={weg} /><Rad x={205} r={70} dreh={weg} /></g>
);
/** Traktor, 560 px breit, mit Rauchwolken. Kinder = Fahrer (Figur mit s≈0.52, x −105, y −215). */
export const Traktor: React.FC<{ s?: number; t: number; weg?: number; children?: React.ReactNode }> = ({ s = 1, t, weg = 0, children }) => (
  <g transform={`scale(${s}) translate(0 ${Math.sin(t * 22) * 2.5})`}><ellipse cx={20} cy={4} rx={290} ry={18} fill="rgba(0,0,0,0.2)" />
    {[0, 1, 2, 3].map((i) => { const p = (t * 0.9 + i / 4) % 1; return <circle key={i} cx={165 - p * 150} cy={-470 - p * 230} r={18 + p * 52} fill="#8b909c" opacity={0.75 * (1 - p)} stroke={INK} strokeWidth={4} />; })}
    <rect x={150} y={-460} width={28} height={180} rx={8} fill="#3b4058" {...st} />
    <rect x={-212} y={-600} width={232} height={400} fill="#dff5ff" opacity={0.55} />{children}
    <path d="M-212 -210 L -212 -600 M 20 -210 L 20 -600" stroke={INK} strokeWidth={14} /><rect x={-244} y={-636} width={296} height={44} rx={14} fill="#2e8b4f" {...st} />
    <path d="M-230 -130 L -230 -240 L 20 -240 L 30 -310 L 236 -300 Q 262 -296 262 -260 L 262 -110 L -100 -96 Z" fill="#3fa45c" {...st} />{[0, 1, 2].map((i) => <path key={i} d={`M${120 + i * 34} -262 L ${120 + i * 34} -190`} stroke={INK} strokeWidth={9} strokeLinecap="round" />)}
    <circle cx={262} cy={-232} r={20} fill="#fff4c2" {...st} strokeWidth={6} /><Rad x={-120} r={128} dreh={weg} nabe="#ffd23f" /><Rad x={190} r={70} dreh={weg} nabe="#ffd23f" /></g>
);
/** Dorfkirche mit Turmuhr, Fußpunkt (0,0), 560 × 900 px. `h`/`m` = Zeigerwinkel in Grad. */
export const Kirche: React.FC<{ s?: number; h?: number; m?: number }> = ({ s = 1, h = 0, m = 0 }) => (
  <g transform={`scale(${s})`}><path d="M-60 0 L -60 -330 L 110 -440 L 280 -330 L 280 0 Z" fill="#fff3dc" {...st} /><path d="M-90 -320 L 110 -456 L 310 -320" stroke="#c2503f" strokeWidth={34} fill="none" strokeLinejoin="round" />
    <rect x={-280} y={-640} width={220} height={640} fill="#fffaf0" {...st} /><path d="M-306 -636 L -170 -880 L -34 -636 Z" fill="#c2503f" {...st} /><path d="M-170 -880 L -170 -960 M -196 -930 L -144 -930" stroke={INK} strokeWidth={12} strokeLinecap="round" />
    <circle cx={-170} cy={-520} r={74} fill="#fff" {...st} />{[[h, 36, 13], [m, 56, 9]].map(([w, l, b]) => <path key={l} d={`M-170 -520 l 0 ${-l}`} transform={`rotate(${w} -170 -520)`} stroke={INK} strokeWidth={b} strokeLinecap="round" />)}
    <path d="M-220 0 L -220 -150 Q -170 -230 -120 -150 L -120 0 Z" fill="#8a5a34" {...st} />{[40, 180].map((x) => <path key={x} d={`M${x - 32} -110 L ${x - 32} -220 Q ${x} -276 ${x + 32} -220 L ${x + 32} -110 Z`} fill="#7fd3ff" {...st} />)}
    <path d="M-50 -296 Q 30 -220 110 -296 Q 190 -220 270 -296" stroke="#ff9ec1" strokeWidth={16} fill="none" strokeLinecap="round" />{[-50, 110, 270].map((x) => <circle key={x} cx={x} cy={-296} r={20} fill={C.accent} {...st} strokeWidth={5} />)}</g>
);
/** Comic-Rakete, liegt waagerecht, Spitze rechts, Mitte (0,0), 460 px lang. `feuer` 0..1 = Flamme. */
export const Rakete: React.FC<{ s?: number; t: number; feuer?: number }> = ({ s = 1, t, feuer = 1 }) => (
  <g transform={`scale(${s})`}>{feuer > 0 && <g transform={`translate(-180 0) scale(${feuer * (1 + 0.12 * Math.sin(t * 45))} 1)`}><path d="M0 -50 Q -150 -60 -290 0 Q -150 60 0 50 Z" fill="#ff8a3d" {...st} /><path d="M0 -26 Q -90 -30 -160 0 Q -90 30 0 26 Z" fill="#ffe066" /></g>}
    <path d="M-170 -52 L -230 -120 L -90 -60 Z M -170 52 L -230 120 L -90 60 Z" fill={C.red} {...st} /><path d="M-190 -60 L 90 -60 Q 200 -50 250 0 Q 200 50 90 60 L -190 60 Z" fill="#fff" {...st} /><path d="M96 -60 Q 200 -50 250 0 Q 200 50 96 60 Z" fill={C.red} {...st} /><circle cx={10} cy={0} r={32} fill="#7fd3ff" {...st} /></g>
);
/** Tacho 0–120 km/h, Mitte (0,0), Radius 300. `wert` stellt die Nadel. */
export const Tacho: React.FC<{ s?: number; wert: number; farbe?: string }> = ({ s = 1, wert, farbe = C.red }) => (
  <g transform={`scale(${s})`}><circle r={300} fill="#232838" {...st} strokeWidth={14} />
    {Array.from({ length: 9 }, (_, i) => { const w = ((-120 + i * 30) * Math.PI) / 180; return <g key={i}><path d={`M${Math.sin(w) * 276} ${-Math.cos(w) * 276} L ${Math.sin(w) * 244} ${-Math.cos(w) * 244}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
      <text x={Math.sin(w) * 196} y={-Math.cos(w) * 196 + 18} textAnchor="middle" fontSize={50} fontWeight={800} fill="#fff" fontFamily={HEAD}>{i * 15}</text></g>; })}
    <path d="M-13 30 L 0 -228 L 13 30 Z" transform={`rotate(${-120 + 2 * Math.min(128, wert)})`} fill={farbe} stroke="#fff" strokeWidth={4} /><circle r={32} fill="#fff" {...st} /></g>
);
/** Briefumschlag, Mitte (0,0), 420 × 270 px. */
export const Brief: React.FC<{ s?: number; text?: string }> = ({ s = 1, text = "" }) => (
  <g transform={`scale(${s})`}><rect x={-210} y={-135} width={420} height={270} rx={10} fill="#fff3d0" {...st} /><path d="M-210 -130 L 0 20 L 210 -130" fill="none" {...st} /><circle cx={0} cy={16} r={34} fill={C.red} {...st} /><text y={104} textAnchor="middle" fontSize={56} fontWeight={900} fill={INK} fontFamily={HEAD}>{text}</text></g>
);
