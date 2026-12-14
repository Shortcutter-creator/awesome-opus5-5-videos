// Cover für „Das teure Geschenk“: Frage + großes goldenes Geschenk mit €€€-Schild.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { C, HEAD } from "../../basis/lib";

const Objekt: React.FC = () => (
  <div style={{ position: "relative", width: 560, height: 520 }}>
    <svg width={560} height={520} viewBox="-100 -110 200 190">
      <rect x={-70} y={-60} width={140} height={120} fill="#ffd23f" stroke={C.ink} strokeWidth={6} />
      <rect x={-80} y={-84} width={160} height={36} fill="#ffd23f" stroke={C.ink} strokeWidth={6} />
      <rect x={-12} y={-84} width={24} height={144} fill={C.accent} stroke={C.ink} strokeWidth={5} />
      <path d="M0 -84 q -50 -50 -60 -10 q 10 20 60 10 q 50 10 60 -10 q -10 -40 -60 10 Z" fill={C.accent} stroke={C.ink} strokeWidth={5} />
    </svg>
    <div style={{ position: "absolute", right: -10, top: 250, transform: "rotate(8deg)", background: C.red, border: `8px solid ${C.ink}`, borderRadius: 22, padding: "4px 26px",
      fontFamily: HEAD, fontWeight: 900, fontSize: 110, color: "#fff", boxShadow: `8px 8px 0 ${C.ink}` }}>€€€</div>
  </div>
);

export const Cover: React.FC = () => <CoverFrage zeilen={["MEHR FREUDE?"]} objekt={<Objekt />}/>;
