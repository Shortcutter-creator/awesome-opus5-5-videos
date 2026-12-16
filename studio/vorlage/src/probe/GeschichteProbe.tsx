import React from "react";
import { AbsoluteFill } from "remotion";
import { Figur } from "../basis/figuren";
import { BODEN, Dunkel, Festtafel, Handy, Lichterkette, Muetze, Paket, Schluessel, Szene, Wecker } from "../basis/kulissen";

/** Probebilder für Geschichten-Kulissen (Still „Geschichte-0..3“). */
export const GeschichteProbe: React.FC<{ nr: number }> = ({ nr }) => {
  const t = 1.3;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {nr === 0 && <Szene t={t} kulisse="treppenhaus">
        <Figur t={t} x={430} y={BODEN} look="du" pose="halten" gefuehl="schock" haelt={<Paket s={0.55} />} />
        <Figur t={t} x={860} y={BODEN - 250} s={0.9} look="schatten" pose="stehen" richtung={-1} />
        <Dunkel staerke={0.86} licht={[{ x: 430, y: 760, r: 330 }]} />
      </Szene>}
      {nr === 1 && <Szene t={t} kulisse="dachtuer">
        <rect x={360} y={1236} width={360} height={24} fill="#ffe27a" />
        <Figur t={t} x={300} y={1380} look="du" pose="handy" gefuehl="schock" haelt={<Handy />} />
        <Dunkel staerke={0.8} licht={[{ x: 540, y: 1250, r: 260 }, { x: 330, y: 820, r: 200 }]} />
      </Szene>}
      {nr === 2 && <Szene t={t} kulisse="dachboden">
        <Lichterkette t={t} y={480} />
        <Figur t={t} x={200} y={BODEN} s={0.85} look="oma" pose="winken" gefuehl="lachen" />
        <Figur t={t} x={880} y={BODEN} s={0.9} look="hausmeister" pose="jubeln" gefuehl="lachen" richtung={-1} />
        <Muetze x={880} y={BODEN - 655 * 0.9} s={0.9} />
        <Figur t={t} x={560} y={BODEN} s={0.6} look="kind" pose="jubeln" gefuehl="lachen" />
        <Festtafel t={t} y={1120} />
      </Szene>}
      {nr === 3 && <Szene t={t} kulisse="leer">
        <g transform="translate(300 500)"><Paket s={1.4} wackel={-4} /></g>
        <g transform="translate(780 520)"><Wecker t={t} klingelt={1} s={1.3} /></g>
        <g transform="translate(560 1000)"><Schluessel s={1.6} /></g>
      </Szene>}
    </AbsoluteFill>
  );
};
