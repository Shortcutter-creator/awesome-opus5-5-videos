# Bestand: alles, was für Videos wiederverwendet werden kann

Alles liegt im Repo (Branch `claude/epic-bell-qeqjae`) und ist in jeder neuen Sitzung da. Vor jedem Video kurz hier nachsehen, statt Neues zu bauen.

## Ton
| Was | Wo | Finden |
|---|---|---|
| 526 Soundeffekte (WAV) | `sfx/` | `python3 studio/werkzeug/suche.py --klaenge <Stichwort>` |
| Klang-Katalog (485 Einträge, ids für `klaenge.json`) | `studio/klaenge/katalog.json` | `suche.py --uebersicht` |
| Effekt-Paket nach Zweck (Click, Pop, Riser, Boom, Sting, Typing, Whoosh, Swipe, Stopp) | `sfx/pakete/` (ZIP + README mit ids) | README |
| Handy-Klänge (neu 27.12., selbst erzeugt): `geschichte/handyklingeln`, `geschichte/vibrieren`, `geschichte/atmen` | `studio/klaenge/geschichte/` | `suche.py --klaenge handy` |
| Zug- und Schulklänge (neu 02.01., selbst erzeugt): `geschichte/zugfahrt`, `geschichte/tunnel`, `geschichte/lichtflackern`, `geschichte/schulglocke` | `studio/klaenge/geschichte/` | `suche.py --klaenge zug` |
| Straßenklänge (neu 02.01., selbst erzeugt): `geschichte/traktor`, `geschichte/hupe` | `studio/klaenge/geschichte/` | `suche.py --klaenge traktor` |
| 9 Hintergrundmusiken (eigene, lizenzfrei) | `studio/klaenge/musikbett/` | Gruppe „Musikbett“; neu erzeugen: `studio/werkzeug/musik_bauen.py` |
| 8 Stimmen für den Stimmklon (Standard: Max) | `studio/stimmen/klon/`, `sfx/voices/` | `studio/theme.json → stimme` |

## Bild
| Was | Wo | Übersicht |
|---|---|---|
| Figuren-Baukasten: 7 Figuren, 12 Posen, 10 Gefühle | `studio/vorlage/src/basis/figuren.tsx` | `src/probe/figuren-szenen.jpg`, `figuren-uebersicht.jpg` |
| Kulissen (neu: `show` = Showbühne mit Scheinwerfern; Requisiten `Tuer` (Show-Tür mit Nummer, `offen` 0..1, zeigt `inhalt` auto/ziege), `Ziege`, `Auto`; außerdem `see` mit Teich, Bäumen, Wiese; `fabrik` mit Fenstern, Laufschiene, Lampen), Requisiten (neu: `Maschine` mit drehendem Zahnrad und Teil-Ausgabe, `Bauteil`, `Stoppuhr` mit Ring), Sprechblasen, Kamera; `Seerosen` (Bedeckung 0..1 auf dem See, für Verdopplungs-/Wachstums-Szenen) | `studio/vorlage/src/basis/kulissen.tsx` | wie oben |
| Reisen & Antarktis (neu 20.12.): Kulissen `flughafen` (Fenster, Flugzeug, Abflugtafel, Sitze), `eis` (Schneefeld, Berge), `polarnacht` (Sterne, Polarlicht); Requisiten `Flugzeug`, `Station` (Forschungsstation auf Stelzen, `licht`), `Koffer`, `Kalender` (180 Kästchen, `durch` = durchgestrichene) | `studio/vorlage/src/basis/kulissen.tsx` | Beispiel: `produktionen/2026-12-20-abschied` |
| Glücksspiel (neu 21.12.): Kulisse `kasino` (dunkelrote Wand, Lampen, grüner Spieltisch); Requisiten `Muenze` (Kopf-/Zahlseite, `flip` für Münzwurf), `Roulette` (Kessel in Aufsicht, `dreh`, `kugel`) | `studio/vorlage/src/basis/kulissen.tsx` | Beispiel: `produktionen/2026-12-21-fuenfmal-kopf` |
| Essen & Festessen (neu 25.12.): `Esstisch` (Decke bis zum Boden), `Essen` (art: braten, pudding, torte, wurst, brot, schoko, banane, eis, kekse; `rest` schrumpft den Braten), `Bauch` (runder, satter Bauch über einer Figur, `knopf`), `Maus` (Labormaus, `satt`, `froh`), `Nervenzelle` (`an` lässt sie leuchten) | `studio/vorlage/src/basis/kulissen.tsx` | Beispiel: `produktionen/2026-12-25-nachtisch` |
| Taxi & Geldfund (neu 26.12.): `TaxiInnen` (Rückbank bei Nacht, `weg` lässt die Lichter ziehen) mit `TaxiVorn` (Vordersitze, Taxameter), `Taxi` (außen), `Geldtasche` (`offen`), `Buendel`, `Laterne` (Kinder hängen am Mast), `Aushang` („Tasche verloren“), `Mahnung` (`frist`, `erledigt`), `Strand` (Meer, Palme) | `studio/vorlage/src/basis/kulissen.tsx` | Beispiel: `produktionen/2026-12-26-taxi-tasche` (dort auch `Schild` A/B, geteiltes Bild, Haken, Millionär) |
| Party & Fußball (neu 26.12.): `Gast` (Partygast-Kopf mit Schultern, `nr` = Aussehen, `hut`, `du`), `Wimpel` (Girlande), `SofaVorn` (Leute dahinter stellen), `Stadion` (ganzes Bild), `Fussball` (`dreh`), `Trikot` | `studio/vorlage/src/basis/kulissen.tsx` | Beispiel: `produktionen/2026-12-26-geburtstag` (dort auch 23er-Menge `Menge` und Personenkreis mit Paar-Linien) |
| Handy-Grusel (neu 27.12.): `HandyGross` (großes Display: `anruf`, `nachricht`, `ende`; Kontaktfoto als Kind), `FensterBlick` (Nachtstraße hinter Fenster, `zu` zieht den Vorhang zu), `WohnungsTuer` (von innen, `offen`, `schatten` = Füße im Lichtspalt, `ruck`; Kinder stehen draußen) | `studio/vorlage/src/basis/kulissen.tsx` | Beispiel: `produktionen/2026-12-27-eigene-nummer` (dort auch `Jacke` und Fremder als Nachtschatten) |
| Logikkarten & Club (neu 28.12.): `Logikkarte` (zwei Seiten, `dreh` 0..1 dreht um, `rand`, `matt`), `Getraenk` (bier, cola, verdeckt), `Club` (ganzes Bild: Ziegelwand, Tür mit Lichtstrahlen, Teppich, `schrift`) | `studio/vorlage/src/basis/kulissen.tsx` | Beispiel: `produktionen/2026-12-28-vier-karten` (dort auch Sonnenbrille `Brille` für `du` als Türsteher, Warteschlange `Schlange`) |
| Zeitreise & Café (neu 28.12.): `Taschenuhr` (`h`/`m` Zeigerwinkel, `glut`), `Zeitstrudel` (ganzes Bild, `dreh`), `Briefkasten` (`offen`, Kinder im Fach), `Regen`, `Cafe` (ganzes Bild) mit `CafeTisch`, `Kalenderblatt` (`kopf`, `text`, `durch`) | `studio/vorlage/src/basis/kulissen.tsx` | Beispiel: `produktionen/2026-12-28-ein-tag-zurueck` (dort auch Sofortbild, geteiltes Bild mit Riss, brechendes Herz) |
| Kartoffeln & Waage (neu 29.12.): `Kartoffel` (`gesicht`, `schlapp`), `Kartoffelhaufen` (27 Stück, `fall` lässt sie einzeln hereinfallen), `Waage` (Bodenwaage mit Anzeige `text`, Kinder stehen auf der Ladefläche), `Tropfen` | `studio/vorlage/src/basis/kulissen.tsx` | Beispiel: `produktionen/2026-12-29-kartoffeln` (dort auch `Tuch` mit Fragezeichen, aufgeschnittene Kartoffel `Schnitt` mit maßstäblichem Anteil, Tafel mit 100 Kästchen) |
| Chat & Umzug (neu 30.12.): `ChatGross` (riesiges Handy mit Chatverlauf: `blasen` mit `text` (Zeilen mit \|), `ich`, `k`, `farbe`; Kinder liegen über dem Display), `LeereWohnung` (ganzes Bild), `Karton` (`text`) | `studio/vorlage/src/basis/kulissen.tsx` | Beispiel: `produktionen/2026-12-30-die-nachricht` (dort auch Handy umdrehen, reißendes Freundschaftsfoto, Zettel an der Wand) |
| Vorsätze & Gewohnheiten (neu 30.12.): `Friedhof` (ganzes Bild, `hell` = Sonnenaufgang), `Grabstein` (`zeilen`, `klein`, `riss`), `Hantel` (`gesicht`), `Startknopf` (`druck`, `text`), `Kaffeemaschine` (`lauf`), `Zahnbuerste` (für `haelt`), `Bad` (ganzes Bild), `Sparschwein` (`froh`), `Haltestelle` (`zeilen`), `Zielscheibe`, `Pfeil` | `studio/vorlage/src/basis/kulissen.tsx` | Beispiel: `produktionen/2026-12-30-wenn-dann` (dort auch Lupe, Klemmbrett Wann/Wo, Podeste, Kniebeugen, 94-Zettel-Tafel) |
| Silvester & Schreckreflex (neu 31.12.): `Silvester` (ganzes Bild: Nacht, Skyline, Schnee), `Feuerwerk` (Blüte ab Sekunde `a`), `Boeller` (`lunte`, `brennt`, `gesicht`), `Knall` (Comic-Explosion, `text`), `Terrarium` (Puffotter hinter Glas, `stoss`, `glas`), `KopfSchnitt` (Gehirn, Hirnstamm, Ohr; `kurz`, `lang`, `alarm`), `AugenGross` (Gesicht von „du“ ganz nah, `zu`, `funke`), `Hase`, `Schutzschild`; Figur: Look `darwin`, Gefühl `zu` (Augen zugekniffen), Prop `duck` (Kopf einziehen) | `studio/vorlage/src/basis/kulissen.tsx`, `figuren.tsx` | Beispiel: `produktionen/2026-12-31-knall` (dort auch Reptilienhaus `Zoo`, Countdown, der vor der Eins knallt) |
| Neustart & Fitnessstudio (neu 01.01.): `BuchGross` (aufgeschlagenes Buch, `links`/`rechts` Kapitelüberschrift, `blatt` blättert um), `Gym` (ganzes Bild), `Laufband` (`lauf`; Läufer bei y −62), `Suchfeld` (`text`), `Batterie` (`voll` 0..1), `Pizza`; Figur: Look `altesich` (graue Version von „du“ mit Bart) | `studio/vorlage/src/basis/kulissen.tsx`, `figuren.tsx` | Beispiel: `produktionen/2027-01-01-neues-kapitel` (dort auch Auszug mit Koffer durch die Tür, Blöcke 3 : 4, Wand mit 52 Montagen) |
| Zug & Schule (neu 02.01.): `ZugInnen` (Abteil, ganzes Bild; `weg` lässt die Landschaft ziehen, `tunnel` 0..1) mit `ZugTisch` (verdeckt die Beine), `ZugTunnel` (Zug von außen, `k`), `Schulhof` (Kletterbaum, ganzes Bild), `KnieGross` (`narbe`), `Hamster` (`voll`), `FotoAbzug` (`titel`, `sepia`; Figuren als Kinder), `Klassenzimmer` (Kinder = Tafelbild), `Hut` | `studio/vorlage/src/basis/kulissen.tsx` | Beispiel: `produktionen/2027-01-02-fremder-im-zug` (dort auch `Fremder` mit Hut, `KindDu` mit Zahnlücke, Klassenfoto `Klasse`, `Zeitung`, `Augen` im Dunkeln, `Konfetti`) |
| Landstraße & Hochzeit (neu 02.01.): `Landstrasse` (ganzes Bild, `weg` in Pixel lässt alles vorbeiziehen), `Cabrio` (offen, Kinder = Insassen, `weg` dreht die Räder), `Traktor` (Rauch, Kinder = Fahrer), `Kirche` (Turmuhr `h`/`m`), `Rakete` (`feuer`), `Tacho` (`wert` 0–120), `Brief` (`text`); Figur: Looks `braut`, `einstein` | `studio/vorlage/src/basis/kulissen.tsx`, `figuren.tsx` | Beispiel: `produktionen/2027-01-02-traktor` (dort auch `Du` mit Fliege, `Braut` mit Schleier und Blumenkranz, Streckenbalken `Strecke`, Rechentafel mit zwei Uhren) |
| Personen aus den Kanal-Dateien (Kapuzen-Du, Spielleiter, Gestalt, Comic-Eltern, Reaktionskopf …) | `studio/vorlage/src/basis/personen.tsx` | `src/probe/personen-uebersicht.png` |
| Illustrationen/Icons der früheren Folgen (Handy, Geld, Küche, Arzt, Gehirn …) | `studio/vorlage/src/videos/kanal/icons*.tsx` | `grep "^export const" …/icons*.tsx` |
| Hintergründe (Bühnen, Papiere, Welten) | `studio/vorlage/src/hintergruende/` | `…/hintergruende/vorschau/` |
| Bausteine (Karten, Chips, Balken, Stempel, Quellen, Untertitel, Übergänge) | `studio/vorlage/src/basis/lib.tsx` | `studio/BAUKASTEN.md` |
| Cover-Stile | `studio/vorlage/src/basis/Cover.tsx`, Vorschauen `remotion/cover/vorschau/` | – |
| Looks (Farben/Schriften) | `studio/looks/`, `studio/theme.json` | – |

## Requisiten aus einzelnen Videos (zum Kopieren)
| Requisit | Datei | Hinweis |
|---|---|---|
| Jacke am Kleiderständer, Preisschild mit Strich + neuem Preis (`Schild`), Rabatt-Aufkleber (`Aufkleber`, Stern mit „−50 %“), Kasse mit Bildschirm | `produktionen/2026-12-18-doppelrabatt/animation/Video.tsx` | exportiert `Jacke`, `Schild`, `Aufkleber`; Ständer und Kasse im selben File |
| Preisschild „Statt 99 € – 49 €“ (Strich, Daumen, Verblassen), Anker, Glücksrad (8 Felder, stoppt per Rotation), Würfel, Haus, Daumen | `produktionen/2026-12-16-rabatt-anker/animation/Video.tsx` | exportiert `Preisschild`, `Anker`; Rest im selben File |

## Fertige Videos (Vorbilder)
`produktionen/<datum>-<slug>/`: Video, Cover, Skript, Quellen, Klangliste, Animation (`animation/Video.tsx`).

## Regel
Kein Material aus fremden Videos, Bildern oder Musik übernehmen. Neues selbst zeichnen oder erzeugen und hier eintragen, damit es beim nächsten Mal wiederverwendet wird.
