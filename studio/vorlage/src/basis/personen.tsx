// Personen aus den Kanal-Dateien des Inhabers (src/videos/kanal), gesammelt an einer Stelle.
// Ergänzen den Figuren-Baukasten (figuren.tsx). Übersicht: npx remotion still src/index.ts Personen out.png
//
// SVG-Gruppen (in <svg 1080×1920> bzw. <Szene>, x/y = Fußpunkt):
//   Du          – Kapuzen-„Du“ mit leuchtenden Augen (greif −1..1, blick, atem)
//   FigDenker   – wie Du, zusätzlich kinn 0..1 (Hand ans Kinn)
//   FigHost     – Spielleiter im Anzug mit Fliege und Mikro (greif, blick, atem)
//   FigGestalt  – geheimnisvolle Kapuzengestalt, rot/blau angestrahlt
//   ComicFigur  – typ "vater" | "mutter", hut 0..1, blick
//   Werfer      – graue Figur im Profil (hand {x,y} lokal, blick in Grad, front 0..1, grins, hut = Zylinder)
//   Gefangener  – Figur mit Hut (f 1|−1 Blickrichtung, hut "s"|"w", dreh, atem)
//   DuKopf      – großer Reaktionskopf (x/y Mitte, r, gefuehl "schock"|"zweifel"|"staunen", schweiss, koerper)
// HTML-Illustrationen (size = Breite in px, als <div style={{position:"absolute"}}> platzieren):
//   PersonIcon, FigurKlein (kleid, hut, arm), Frau (zaehler), Arzt (arm 0..1), Brustbild (Kopf mit Schultern: haut, haar, hemd),
//   FigurBueste (haar "lang"|"kurz"), EmojiKopf (laune −1..1, traene), KopfProfil (Kopf im Profil mit Gedankenblase)
export { Du } from "../videos/kanal/icons_h91";
export { FigDenker } from "../videos/kanal/Figur92";
export { FigHost, FigGestalt } from "../videos/kanal/Figuren91";
export { ComicFigur, EmojiKopf, Gesicht } from "../videos/kanal/icons_h24";
export { Werfer } from "../videos/kanal/icons_h31";
export { Gefangener, Hut } from "../videos/kanal/icons_h90";
export { DuKopf } from "../videos/kanal/CoverNeu";
export { Person as PersonIcon } from "../videos/kanal/icons";
export { Figur as FigurKlein } from "../videos/kanal/icons_h15";
export { Frau, Arzt } from "../videos/kanal/icons_h20";
export { Kopf as Brustbild, Figur as FigurBueste } from "../videos/kanal/icons_h22";
export { Kopf as KopfProfil } from "../videos/kanal/icons_h25";
