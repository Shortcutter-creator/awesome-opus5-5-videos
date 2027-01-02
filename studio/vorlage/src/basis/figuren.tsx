// Figuren-Baukasten: Cartoon-Personen für echte Alltagsszenen.
// Alles in einem <svg width={1080} height={1920}> verwenden (oder <Szene> aus kulissen.tsx).
// x/y = Fußpunkt, s = Größe (s=1 ≈ 760 px hoch). Füße bei y ≈ 1280 lassen Platz für die Untertitel (y 1360).
import React from "react";
import { C, HEAD } from "./lib";

type Pt = { x: number; y: number };
export type Gefuehl = "neutral" | "froh" | "lachen" | "traurig" | "schock" | "zweifel" | "wuetend" | "verliebt" | "muede" | "stolz" | "zu";
export type Pose = "stehen" | "gehen" | "zeigen" | "jubeln" | "denken" | "schulter" | "schock" | "halten" | "winken" | "sitzen" | "handy" | "huefte";
export type Frisur = "kurz" | "lang" | "zopf" | "locken" | "glatze" | "dutt" | "seite";
export type Look = {
  haut: string; haare: string; frisur: Frisur; oberteil: string; hose: string; schuhe: string;
  brille?: boolean; bart?: boolean; muster?: "streifen" | "punkte"; rock?: boolean;
};

/** Feste Besetzung, damit Zuschauer Figuren wiedererkennen. */
export const BESETZUNG: Record<string, Look> = {
  du: { haut: "#f2c29b", haare: "#3b2a20", frisur: "seite", oberteil: "#ff3d7f", hose: "#2f3a56", schuhe: "#ffffff" },
  freundin: { haut: "#c98a5e", haare: "#1d1410", frisur: "locken", oberteil: "#00c2ff", hose: "#3b3346", schuhe: "#ffd23f" },
  kumpel: { haut: "#e8b38a", haare: "#c9772f", frisur: "kurz", oberteil: "#00a862", hose: "#38404f", schuhe: "#1b1b1b", bart: true },
  oma: { haut: "#f0c7a6", haare: "#d9d6d0", frisur: "dutt", oberteil: "#8e6cc7", hose: "#5b4a6b", schuhe: "#3a2a20", brille: true, rock: true },
  kind: { haut: "#8d5a3b", haare: "#120c08", frisur: "zopf", oberteil: "#ffd23f", hose: "#3d6fb5", schuhe: "#ff3b30" },
  chef: { haut: "#d7a17c", haare: "#2a2a2a", frisur: "glatze", oberteil: "#3a4a6b", hose: "#22283a", schuhe: "#1b1b1b", brille: true, bart: true },
  verkaeuferin: { haut: "#f5cfae", haare: "#e0a63a", frisur: "lang", oberteil: "#ff8a3d", hose: "#2b3040", schuhe: "#1b1b1b", muster: "streifen" },
  hausmeister: { haut: "#e8b896", haare: "#8a8580", frisur: "kurz", oberteil: "#5f7d95", hose: "#3a4250", schuhe: "#3a2a20", bart: true },
  altesich: { haut: "#d8c3b0", haare: "#57504c", frisur: "kurz", oberteil: "#9296a3", hose: "#6c6f7b", schuhe: "#45464e", bart: true },
  darwin: { haut: "#efc8a8", haare: "#ebe6da", frisur: "glatze", oberteil: "#6b4a32", hose: "#3a3330", schuhe: "#1b1b1b", bart: true },
  einstein: { haut: "#f0cba8", haare: "#efece6", frisur: "locken", oberteil: "#7c6a58", hose: "#4a4038", schuhe: "#2b211a" },
  braut: { haut: "#c98a5e", haare: "#1d1410", frisur: "locken", oberteil: "#ffffff", hose: "#ffffff", schuhe: "#ffd23f", rock: true },
  schatten: { haut: "#11131c", haare: "#0b0c12", frisur: "kurz", oberteil: "#0e1018", hose: "#0b0c12", schuhe: "#0b0c12" },
};

// Armwinkel in Grad (0 = hängt gerade runter, 90 = waagerecht nach außen, 180 = nach oben, negativ = vor den Körper) für Ober- und Unterarm (beide absolut).
// v = vordere Hand (zum Betrachter), h = hintere. Beine: Winkel ab Hüfte (+ = nach vorn).
type Glieder = { vo: number; vu: number; ho: number; hu: number; bv: number; bh: number; kv: number; kh: number; neig: number; kopf: number };
const POSEN: Record<Pose, Glieder> = {
  stehen: { vo: 12, vu: 6, ho: 12, hu: 6, bv: 3, bh: -3, kv: 0, kh: 0, neig: 0, kopf: 0 },
  gehen: { vo: 12, vu: 22, ho: 12, hu: 22, bv: 0, bh: 0, kv: 0, kh: 0, neig: 3, kopf: 0 },
  zeigen: { vo: 92, vu: 108, ho: 14, hu: 8, bv: 4, bh: -4, kv: 0, kh: 0, neig: -2, kopf: 4 },
  jubeln: { vo: 150, vu: 168, ho: 150, hu: 168, bv: 8, bh: -8, kv: 0, kh: 0, neig: 0, kopf: -6 },
  denken: { vo: 22, vu: -150, ho: 20, hu: -60, bv: 3, bh: -3, kv: 0, kh: 0, neig: 2, kopf: 8 },
  schulter: { vo: 48, vu: 118, ho: 48, hu: 118, bv: 4, bh: -4, kv: 0, kh: 0, neig: 0, kopf: -8 },
  schock: { vo: 112, vu: 188, ho: 112, hu: 188, bv: 10, bh: -10, kv: 0, kh: 0, neig: -6, kopf: -4 },
  halten: { vo: 18, vu: -78, ho: 14, hu: 8, bv: 3, bh: -3, kv: 0, kh: 0, neig: 0, kopf: 6 },
  winken: { vo: 128, vu: 168, ho: 12, hu: 6, bv: 3, bh: -3, kv: 0, kh: 0, neig: 0, kopf: -4 },
  sitzen: { vo: 22, vu: -40, ho: 22, hu: -40, bv: 88, bh: 84, kv: -88, kh: -84, neig: 0, kopf: 0 },
  handy: { vo: 18, vu: -145, ho: 14, hu: 10, bv: 3, bh: -3, kv: 0, kh: 0, neig: 4, kopf: 14 },
  huefte: { vo: 48, vu: -42, ho: 48, hu: -42, bv: 6, bh: -6, kv: 0, kh: 0, neig: 0, kopf: -6 },
};

const rad = (g: number) => (g * Math.PI) / 180;
const misch = (a: Glieder, b: Glieder, k: number): Glieder =>
  Object.fromEntries(Object.keys(a).map((n) => [n, a[n as keyof Glieder] + (b[n as keyof Glieder] - a[n as keyof Glieder]) * k])) as Glieder;

export type FigurProps = {
  x: number; y: number; s?: number; t: number;
  look?: Look | keyof typeof BESETZUNG;
  pose?: Pose; vonPose?: Pose; k?: number;          // k: 0 = vonPose, 1 = pose (Übergang auf ein Wort legen: k = ease(t, a, a + 0.3))
  gefuehl?: Gefuehl; spricht?: boolean; blick?: number; richtung?: 1 | -1;
  haelt?: React.ReactNode;                           // Gegenstand in der vorderen Hand (Mittelpunkt = Hand), in Figur-Größe gezeichnet
  tempo?: number;                                    // Schrittfrequenz für pose="gehen"
  duck?: number;                                     // 0..1 zieht den Kopf zwischen die Schultern (Schreck)
};

/** Eine Person. Blinzelt und atmet von selbst; bei spricht=true bewegt sich der Mund. */
export const Figur: React.FC<FigurProps> = ({ x, y, s = 1, t, look = "du", pose = "stehen", vonPose, k = 1, gefuehl = "neutral", spricht = false, blick = 0, richtung = 1, haelt, tempo = 1.8, duck = 0 }) => {
  const L = typeof look === "string" ? BESETZUNG[look] : look;
  let g = vonPose ? misch(POSEN[vonPose], POSEN[pose], Math.max(0, Math.min(1, k))) : POSEN[pose];
  const atem = Math.sin(t * 2.4) * 3;
  if (pose === "gehen") {
    const ph = Math.sin(t * tempo * Math.PI * 2);
    g = { ...g, bv: 24 * ph, bh: -24 * ph, kv: -Math.max(0, -ph) * 30, kh: -Math.max(0, ph) * 30, vo: 12 - 22 * ph, vu: 26 - 22 * ph, ho: 12 + 22 * ph, hu: 26 + 22 * ph };
  }
  if (pose === "winken") g = { ...g, vu: 168 + Math.sin(t * 9) * 24 };
  if (pose === "jubeln") g = { ...g, vo: g.vo + Math.sin(t * 8) * 8, ho: g.ho - Math.sin(t * 8) * 8 };
  const hops = pose === "jubeln" ? Math.abs(Math.sin(t * 8)) * 18 : pose === "gehen" ? Math.abs(Math.sin(t * tempo * Math.PI * 2)) * 6 : 0;
  const sitzt = pose === "sitzen" || vonPose === "sitzen";

  const BEIN = 230, RUMPF = 230, KR = 118, OA = 112, UA = 104, DICK = 38;
  const huefte: Pt = { x: 0, y: -BEIN - hops + (sitzt ? 70 * (pose === "sitzen" ? k : 1 - k) : 0) };
  const schulterY = huefte.y - RUMPF + atem;
  const neig = rad(g.neig);
  const hals: Pt = { x: Math.sin(neig) * RUMPF, y: schulterY };
  const kopf: Pt = { x: hals.x + Math.sin(rad(g.kopf)) * 20, y: hals.y - KR * 0.92 + 52 * duck };

  const glied = (start: Pt, w1: number, w2: number, l1: number, l2: number, seite: number) => {
    const a1 = rad(w1) * seite, a2 = rad(w2) * seite;
    const m = { x: start.x + Math.sin(a1) * l1, y: start.y + Math.cos(a1) * l1 };
    const e = { x: m.x + Math.sin(a2) * l2, y: m.y + Math.cos(a2) * l2 };
    return { m, e };
  };
  const bein = (w: number, knie: number, dx: number) => {
    const st = { x: huefte.x + dx, y: huefte.y };
    const a1 = rad(w);
    const m = { x: st.x + Math.sin(a1) * BEIN * 0.52, y: st.y + Math.cos(a1) * BEIN * 0.52 };
    const a2 = rad(w + knie);
    const e = { x: m.x + Math.sin(a2) * BEIN * 0.5, y: m.y + Math.cos(a2) * BEIN * 0.5 };
    return { st, m, e };
  };
  const ink = (d: string, w: number, col: string, key?: string) => (
    <g key={key}>
      <path d={d} stroke={C.ink} strokeWidth={w + 12} fill="none" />
      <path d={d} stroke={col} strokeWidth={w} fill="none" />
    </g>
  );
  const pfad = (...p: Pt[]) => `M${p.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(" L ")}`;

  const sv = { x: hals.x + 66, y: schulterY + 26 }, sh = { x: hals.x - 66, y: schulterY + 26 };
  const av = glied(sv, g.vo, g.vu, OA, UA, 1), ah = glied(sh, g.ho, g.hu, OA, UA, -1);
  const bv = bein(g.bv, g.kv, 30), bh = bein(g.bh, g.kh, -30);
  const hand = (p: Pt, key: string) => <circle key={key} cx={p.x} cy={p.y} r={21} fill={L.haut} stroke={C.ink} strokeWidth={6} />;
  const schuh = (p: Pt, key: string) => <ellipse key={key} cx={p.x + 16} cy={p.y + 4} rx={36} ry={16} fill={L.schuhe} stroke={C.ink} strokeWidth={6} />;

  // Gesicht
  const blink = (t % 3.7) < 0.12 || ((t + 1.3) % 5.9) < 0.1 ? 0.1 : 1;
  const augeY = kopf.y + 4, bx = blick * 9;
  const augen = gefuehl === "lachen" || gefuehl === "stolz"
    ? [-1, 1].map((sd) => <path key={sd} d={`M${kopf.x + sd * 40 - 16} ${augeY + 4} Q ${kopf.x + sd * 40} ${augeY - 14} ${kopf.x + sd * 40 + 16} ${augeY + 4}`} stroke={C.ink} strokeWidth={8} fill="none" />)
    : gefuehl === "zu"
      ? [-1, 1].map((sd) => <path key={sd} d={`M${kopf.x + sd * 58} ${augeY - 16} L ${kopf.x + sd * 24} ${augeY + 2} L ${kopf.x + sd * 58} ${augeY + 20}`} stroke={C.ink} strokeWidth={9} fill="none" />)
    : gefuehl === "verliebt"
      ? [-1, 1].map((sd) => <path key={sd} d={herz(kopf.x + sd * 40, augeY, 17)} fill={C.accent} stroke={C.ink} strokeWidth={4} />)
      : [-1, 1].map((sd) => {
        const gross = gefuehl === "schock" ? 1.35 : 1;
        const zu = gefuehl === "muede" ? 0.45 : 1;
        return (
          <g key={sd}>
            <ellipse cx={kopf.x + sd * 40} cy={augeY} rx={19 * gross} ry={23 * gross * blink * zu} fill="#fff" stroke={C.ink} strokeWidth={5} />
            {blink > 0.5 && <circle cx={kopf.x + sd * 40 + bx + 3} cy={augeY + 3} r={(gefuehl === "schock" ? 8 : 10) * zu} fill={C.ink} />}
          </g>
        );
      });
  const brauen: Record<Gefuehl, [number, number]> = { neutral: [0, -34], froh: [-6, -38], lachen: [-6, -40], traurig: [-16, -32], schock: [-4, -48], zweifel: [12, -34], wuetend: [20, -30], verliebt: [-6, -40], muede: [6, -30], stolz: [-10, -36], zu: [18, -34] };
  const [bw, by] = brauen[gefuehl];
  const brauenEl = [-1, 1].map((sd) => {
    const w = gefuehl === "zweifel" ? (sd < 0 ? -14 : 14) : bw * sd * -1;
    return <path key={sd} d={`M${kopf.x + sd * 40 - 20} ${augeY + by} L ${kopf.x + sd * 40 + 20} ${augeY + by}`} stroke={L.haare === "#d9d6d0" ? "#8a8580" : C.ink} strokeWidth={8}
      transform={`rotate(${w} ${kopf.x + sd * 40} ${augeY + by})`} />;
  });
  const auf = spricht ? Math.abs(Math.sin(t * 13)) * 0.8 + 0.2 * Math.abs(Math.sin(t * 5.3)) : 0;
  const mx = kopf.x + 2, my = kopf.y + 58;
  const mund = (() => {
    if (auf > 0.08) return <ellipse cx={mx} cy={my} rx={22} ry={6 + 18 * auf} fill="#7a1f2b" stroke={C.ink} strokeWidth={5} />;
    switch (gefuehl) {
      case "froh": case "verliebt": case "stolz": return <path d={`M${mx - 30} ${my - 6} Q ${mx} ${my + 24} ${mx + 30} ${my - 6}`} stroke={C.ink} strokeWidth={7} fill="none" />;
      case "lachen": return <path d={`M${mx - 34} ${my - 10} Q ${mx} ${my + 40} ${mx + 34} ${my - 10} Z`} fill="#7a1f2b" stroke={C.ink} strokeWidth={6} />;
      case "traurig": return <path d={`M${mx - 26} ${my + 10} Q ${mx} ${my - 12} ${mx + 26} ${my + 10}`} stroke={C.ink} strokeWidth={7} fill="none" />;
      case "schock": return <ellipse cx={mx} cy={my + 6} rx={18} ry={26} fill="#7a1f2b" stroke={C.ink} strokeWidth={6} />;
      case "zweifel": return <path d={`M${mx - 24} ${my + 4} L ${mx + 24} ${my - 6}`} stroke={C.ink} strokeWidth={7} />;
      case "wuetend": return <path d={`M${mx - 26} ${my + 8} Q ${mx} ${my - 4} ${mx + 26} ${my + 8}`} stroke={C.ink} strokeWidth={8} fill="none" />;
      case "zu": return <path d={`M${mx - 32} ${my + 4} L ${mx - 16} ${my - 8} L ${mx} ${my + 4} L ${mx + 16} ${my - 8} L ${mx + 32} ${my + 4}`} stroke={C.ink} strokeWidth={7} fill="none" />;
      case "muede": return <ellipse cx={mx} cy={my + 2} rx={12} ry={8} fill="#7a1f2b" stroke={C.ink} strokeWidth={5} />;
      default: return <path d={`M${mx - 20} ${my} Q ${mx} ${my + 8} ${mx + 20} ${my}`} stroke={C.ink} strokeWidth={7} fill="none" />;
    }
  })();

  const haareHinten = L.frisur === "lang" ? <path d={`M${kopf.x - KR + 4} ${kopf.y - 10} Q ${kopf.x - KR - 10} ${kopf.y + 150} ${kopf.x - 70} ${kopf.y + 160} L ${kopf.x + 70} ${kopf.y + 160} Q ${kopf.x + KR + 10} ${kopf.y + 150} ${kopf.x + KR - 4} ${kopf.y - 10} Z`} fill={L.haare} stroke={C.ink} strokeWidth={7} />
    : L.frisur === "zopf" ? <g><circle cx={kopf.x - KR + 4} cy={kopf.y - 40} r={36} fill={L.haare} stroke={C.ink} strokeWidth={7} /><circle cx={kopf.x + KR - 4} cy={kopf.y - 40} r={36} fill={L.haare} stroke={C.ink} strokeWidth={7} /></g>
      : L.frisur === "dutt" ? <circle cx={kopf.x} cy={kopf.y - KR - 18} r={44} fill={L.haare} stroke={C.ink} strokeWidth={7} /> : null;
  const haareVorn = (() => {
    const o = kopf.y - KR, l = kopf.x - KR, r = kopf.x + KR;
    switch (L.frisur) {
      case "glatze": return <path d={`M${l + 6} ${kopf.y + 10} Q ${l - 4} ${kopf.y - 30} ${l + 20} ${kopf.y - 40} M ${r - 6} ${kopf.y + 10} Q ${r + 4} ${kopf.y - 30} ${r - 20} ${kopf.y - 40}`} stroke={L.haare} strokeWidth={22} fill="none" />;
      case "locken": return <g>{Array.from({ length: 9 }, (_, i) => { const w = Math.PI * (0.95 + i * 0.137); return <circle key={i} cx={kopf.x + Math.cos(w) * KR * 0.98} cy={kopf.y + Math.sin(w) * KR * 0.98 - 6} r={40} fill={L.haare} stroke={C.ink} strokeWidth={6} />; })}</g>;
      case "seite": return <path d={`M${l - 6} ${kopf.y + 6} Q ${l - 10} ${o - 30} ${kopf.x + 10} ${o - 26} Q ${r + 20} ${o - 18} ${r + 4} ${kopf.y - 4} Q ${kopf.x + 40} ${o + 34} ${kopf.x - 30} ${o + 40} Q ${l + 26} ${o + 60} ${l + 14} ${kopf.y + 10} Z`} fill={L.haare} stroke={C.ink} strokeWidth={7} />;
      case "kurz": return <path d={`M${l} ${kopf.y} Q ${l - 6} ${o - 16} ${kopf.x} ${o - 20} Q ${r + 6} ${o - 16} ${r} ${kopf.y} Q ${r - 10} ${o + 36} ${kopf.x} ${o + 30} Q ${l + 10} ${o + 36} ${l} ${kopf.y} Z`} fill={L.haare} stroke={C.ink} strokeWidth={7} />;
      default: return <path d={`M${l - 4} ${kopf.y + 14} Q ${l - 8} ${o - 24} ${kopf.x} ${o - 24} Q ${r + 8} ${o - 24} ${r + 4} ${kopf.y + 14} Q ${r - 16} ${o + 40} ${kopf.x + 10} ${o + 44} Q ${l + 30} ${o + 30} ${l - 4} ${kopf.y + 14} Z`} fill={L.haare} stroke={C.ink} strokeWidth={7} />;
    }
  })();

  const rumpfPfad = `M${huefte.x - 62} ${huefte.y + 6} L ${hals.x - 74} ${schulterY + 40} Q ${hals.x - 72} ${schulterY} ${hals.x - 36} ${schulterY} L ${hals.x + 36} ${schulterY} Q ${hals.x + 72} ${schulterY} ${hals.x + 74} ${schulterY + 40} L ${huefte.x + 62} ${huefte.y + 6} Z`;
  const extra = gefuehl === "schock" ? <path d={`M${kopf.x + KR - 6} ${kopf.y - 50} q 14 26 0 40 q -14 -14 0 -40 Z`} fill="#7fd3ff" stroke={C.ink} strokeWidth={4} />
    : gefuehl === "wuetend" ? <path d={`M${kopf.x + KR - 30} ${kopf.y - KR + 6} l 24 -6 l -6 24 M ${kopf.x + KR - 6} ${kopf.y - KR + 34} l 24 -6`} stroke={C.red} strokeWidth={7} fill="none" />
      : gefuehl === "muede" ? <text x={kopf.x + KR + 6} y={kopf.y - KR + 10} fontSize={46} fontWeight={800} fill={C.ink}>z</text> : null;

  return (
    <g transform={`translate(${x} ${y}) scale(${s * richtung} ${s})`} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={0} cy={6} rx={120} ry={18} fill="rgba(0,0,0,0.12)" />
      {haareHinten}
      {ink(pfad(sh, ah.m, ah.e), DICK - 4, L.oberteil, "ah")}
      {hand(ah.e, "hh")}
      {ink(pfad(bh.st, bh.m, bh.e), DICK + 4, L.hose, "bh")}
      {schuh(bh.e, "sh")}
      {ink(pfad(bv.st, bv.m, bv.e), DICK + 4, L.hose, "bv")}
      {schuh(bv.e, "sv")}
      {L.rock && <path d={`M${huefte.x - 70} ${huefte.y - 30} L ${huefte.x - 92} ${huefte.y + 80} L ${huefte.x + 92} ${huefte.y + 80} L ${huefte.x + 70} ${huefte.y - 30} Z`} fill={L.hose} stroke={C.ink} strokeWidth={7} />}
      <path d={rumpfPfad} fill={L.oberteil} stroke={C.ink} strokeWidth={7} />
      {L.muster === "streifen" && [0.3, 0.55, 0.8].map((f) => <path key={f} d={`M${huefte.x - 66 + 8} ${schulterY + RUMPF * f} L ${huefte.x + 66 - 8} ${schulterY + RUMPF * f}`} stroke="rgba(255,255,255,0.55)" strokeWidth={14} />)}
      <path d={`M${hals.x - 28} ${schulterY + 2} Q ${hals.x} ${schulterY + 30} ${hals.x + 28} ${schulterY + 2}`} fill={L.haut} stroke={C.ink} strokeWidth={6} />
      <circle cx={kopf.x} cy={kopf.y} r={KR} fill={L.haut} stroke={C.ink} strokeWidth={7} />
      <ellipse cx={kopf.x - KR + 2} cy={kopf.y + 10} rx={16} ry={24} fill={L.haut} stroke={C.ink} strokeWidth={6} />
      <ellipse cx={kopf.x + KR - 2} cy={kopf.y + 10} rx={16} ry={24} fill={L.haut} stroke={C.ink} strokeWidth={6} />
      {haareVorn}
      {(gefuehl === "froh" || gefuehl === "verliebt" || gefuehl === "lachen") && [-1, 1].map((sd) => <ellipse key={sd} cx={kopf.x + sd * 62} cy={kopf.y + 40} rx={16} ry={9} fill={C.accent} opacity={0.35} />)}
      {L.bart && <path d={`M${kopf.x - 70} ${kopf.y + 30} Q ${kopf.x - 60} ${kopf.y + KR + 10} ${kopf.x} ${kopf.y + KR + 14} Q ${kopf.x + 60} ${kopf.y + KR + 10} ${kopf.x + 70} ${kopf.y + 30} Q ${kopf.x} ${kopf.y + 92} ${kopf.x - 70} ${kopf.y + 30} Z`} fill={L.haare === "#2a2a2a" ? "#4a4a4a" : L.haare} stroke={C.ink} strokeWidth={5} />}
      {augen}
      {brauenEl}
      {L.brille && [-1, 1].map((sd) => <circle key={sd} cx={kopf.x + sd * 40} cy={augeY} r={30} fill="none" stroke={C.ink} strokeWidth={6} />)}
      {L.brille && <path d={`M${kopf.x - 10} ${augeY} L ${kopf.x + 10} ${augeY}`} stroke={C.ink} strokeWidth={6} />}
      <path d={`M${kopf.x + 4} ${kopf.y + 18} q 10 14 -4 18`} stroke={C.ink} strokeWidth={5} fill="none" opacity={0.6} />
      {mund}
      {extra}
      {ink(pfad(sv, av.m, av.e), DICK - 4, L.oberteil, "av")}
      {haelt && <g transform={`translate(${av.e.x} ${av.e.y})`}>{haelt}</g>}
      {hand(av.e, "hv")}
    </g>
  );
};

export const herz = (cx: number, cy: number, r: number) =>
  `M${cx} ${cy + r * 0.9} C ${cx - r * 1.6} ${cy - r * 0.2} ${cx - r * 0.7} ${cy - r * 1.3} ${cx} ${cy - r * 0.45} C ${cx + r * 0.7} ${cy - r * 1.3} ${cx + r * 1.6} ${cy - r * 0.2} ${cx} ${cy + r * 0.9} Z`;

/** Sprechblase (HTML, über dem svg). x/y = Spitze (Mund der Figur), Blase sitzt darüber. */
export const Sprechblase: React.FC<{ t: number; a: number; b?: number; x: number; y: number; text: string; breite?: number; links?: boolean; denken?: boolean; art?: "fluestern" | "rufen" }> = ({ t, a, b = Infinity, x, y, text, breite = 520, links, denken, art }) => {
  if (t < a || t > b + 0.25) return null;
  const p = Math.min(1, Math.max(0, (t - a) / 0.18)), q = t > b ? 1 - (t - b) / 0.25 : 1;
  const sc = (0.6 + 0.4 * p) * (p < 1 ? 1 + 0.08 * Math.sin(p * Math.PI) : 1);
  const left = links ? x - breite + 60 : x - 60;
  return (
    <div style={{ position: "absolute", left, top: y - 40, width: breite, transform: `translateY(-100%) scale(${sc})`, transformOrigin: links ? "90% 100%" : "10% 100%", opacity: q }}>
      <div style={{ background: art === "rufen" ? C.yellow : "#fff", border: `6px ${art === "fluestern" ? "dashed" : "solid"} ${C.ink}`, borderRadius: denken ? 80 : 40, padding: "26px 34px", fontFamily: HEAD,
        fontWeight: art === "fluestern" ? 600 : art === "rufen" ? 900 : 800, fontSize: art === "rufen" ? 64 : art === "fluestern" ? 46 : 52, lineHeight: 1.1, color: art === "fluestern" ? "#555" : C.ink,
        fontStyle: art === "fluestern" ? "italic" : "normal", textAlign: "center", boxShadow: `8px 8px 0 ${C.ink}`,
        transform: art === "rufen" ? `rotate(${Math.sin(t * 40) * 1.5}deg)` : undefined }}>{text}</div>
      {denken
        ? <div style={{ position: "absolute", [links ? "right" : "left"]: 40, bottom: -46, width: 30, height: 30, borderRadius: 99, background: "#fff", border: `5px solid ${C.ink}` }} />
        : <svg width={70} height={60} style={{ position: "absolute", [links ? "right" : "left"]: 36, bottom: -50 }}><path d={links ? "M10 0 L60 0 L58 54 Z" : "M10 0 L60 0 L12 54 Z"} fill="#fff" stroke={C.ink} strokeWidth={6} /><path d="M14 -3 L56 -3" stroke="#fff" strokeWidth={10} /></svg>}
    </div>
  );
};
