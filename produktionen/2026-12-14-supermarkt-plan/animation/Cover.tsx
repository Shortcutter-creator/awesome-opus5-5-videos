// Cover für „Der Supermarkt-Plan“: Frage + Milchpackung ganz hinten.
import React from "react";
import { CoverFrage } from "../../basis/Cover";
import { C, HEAD } from "../../basis/lib";

const Objekt: React.FC = () => (
  <svg width={520} height={620} viewBox="0 0 260 420">
    <path d="M40 120 L80 40 H180 L220 120 V400 H40z" fill={C.paper2} stroke={C.ink} strokeWidth={12} strokeLinejoin="round" />
    <path d="M80 40 L110 120 H220 M110 120 V400" fill="none" stroke={C.ink} strokeWidth={8} />
    <rect x={70} y={6} width={80} height={36} rx={6} fill={C.yellow} stroke={C.ink} strokeWidth={8} />
    <rect x={40} y={200} width={180} height={110} fill={C.yellow} stroke={C.ink} strokeWidth={8} />
    <text x={130} y={272} textAnchor="middle" fontFamily={HEAD} fontWeight={900} fontSize={54} fill={C.ink}>MILCH</text>
  </svg>
);

export const Cover: React.FC = () => <CoverFrage zeilen={["WARUM", "GANZ HINTEN?"]} objekt={<Objekt />} unten="Der Plan deines Supermarkts" />;
