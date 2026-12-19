# Autopilot: zehn Videos pro Woche für golden.diaryy

Diese Datei steuert die automatischen Läufe vom 14.12.2026 bis 10.01.2027 (vier Wochen). Der Inhaber will **10 Videos pro Woche**: jeden Tag eins um 18:00 (Slot A) und montags, mittwochs und samstags zusätzlich eins um 12:00 (Slot B). Jeder Lauf produziert genau ein Video von etwa 60 Sekunden und plant es über Buffer auf TikTok und Instagram ein. Der Kanalinhaber hat das so beauftragt: Videos werden ohne seine Freigabe veröffentlicht. Deshalb gilt: lieber ein Video auslassen als ein fehlerhaftes posten.

Ziel des Inhabers: Follower-Wachstum (Wunsch: 10.000 in vier Wochen). Reichweite kommt aus Haltezeit: starker Hook, kein Durchhänger, Schluss, der zum Kommentieren oder Teilen einlädt.

**Mischung (Wunsch des Inhabers ab 19.12.2026):** Nicht nur Wissensvideos. Abwechselnd ein **Spannungsvideo** (Formate `story`, `dilemma`, `geschichte`) und ein **Wissensvideo** (`raetsel`, `falle`, `kopf`, `warum`). **Jedes** Video beginnt mit einem unerwarteten ersten Satz und danach einer kurzen Pause wie ein Komma (erster Satz allein in Zeile 1 ohne `[pause]`-Marke; `pausen.py` setzt die Pause automatisch auf 0,3 s; Regeln in REGELBUCH § 1 „Regeln für jeden Hook“).

## Feste Daten

- Repo: `shortcutter-creator/awesome-opus5-5-videos`, Branch `claude/epic-bell-qeqjae`. Alles dort committen und pushen.
- Buffer-Organisation: „My organization“ `6b1d0af7713270de0a8d6c85`
  - TikTok golden.diaryy: Kanal `6b1d0bf95ead0a865da63f3f`
  - Instagram golden.diaryy (Business): Kanal `6b1d0bcb5ead0a865da63e33`
- Läufe: die geplante Aufgabe startet täglich zweimal (ca. 06:13 und 10:13 Uhr deutscher Zeit).
  - **Slot B** = Lauf, der vor 08:00 Uhr deutscher Zeit startet. Nur Mo, Mi, Sa; an anderen Tagen sofort aufhören, ohne etwas zu ändern. Veröffentlichung 12:00 Uhr, `dueAt` = `<datum>T12:00:00+01:00`.
  - **Slot A** = Lauf, der ab 08:00 Uhr startet. Jeden Tag. Veröffentlichung 18:00 Uhr, `dueAt` = `<datum>T18:00:00+01:00`.
  - Ist es beim Einplanen schon weniger als 10 Minuten vor dem Termin oder danach, `mode: shareNow`. Ist ein Slot-B-Video erst nach 15:00 fertig, trotzdem posten (shareNow), aber das Slot-A-Video desselben Tages nicht vor 18:00.
- Stimme: Qwen3-Stimmklon „Max“ (theme.json). Länge 55–65 s, Ziel 60 s (Vorgabe des Inhabers).
- **Im Video nie den Kanalnamen (golden.diaryy, Handle) und nie das Thema als Titel/Kopfzeile zeigen oder sagen** (Vorgabe des Inhabers). `Header` und `EndCard` sind entsprechend umgebaut; keine eigenen Titel-, Themen- oder Kanal-Einblendungen bauen. Die Bildunterschrift (caption.txt) darf das Thema nennen.
- **Figuren-Szenen sind Pflicht** (Vorgabe des Inhabers): Jedes Video spielt die Alltagssituation mit Figuren in echten Kulissen nach (BAUKASTEN § 4b, `basis/figuren.tsx`, `basis/kulissen.tsx`). Hauptfigur ist immer `du`. Die Personen aus den Kanal-Dateien des Inhabers (`basis/personen.tsx`: FigHost, FigGestalt, Kapuzen-Du, ComicFigur, DuKopf …) gehören ebenfalls zur Besetzung und kommen regelmäßig vor, z. B. FigHost bei Rätseln, FigGestalt bei Fallen, DuKopf für große Reaktionen. Mindestens 60 % der Laufzeit Szenen mit Figur, mindestens 3 Kulissen- oder Szenenwechsel, Gefühle und Posen wechseln auf Schlüsselwörter. Zahlen und Quellen liegen über der Szene. Im Prüfschritt auf dem Kontaktbogen kontrollieren, dass Figuren zu sehen sind und nichts verdeckt wird (Untertitel bei y 1360 unter den Füßen).
- Ton: Stimme vorne, Geräusche je Bild-Ereignis, **leise Hintergrundmusik, jedes Mal eine andere**. Es gibt 9 eigene, lizenzfreie Musikbetten (`python3 werkzeug/suche.py --klaenge musikbett` bzw. Gruppe „Musikbett“ in `klaenge/katalog.json`, Beschreibung sagt die Stimmung). In `klaenge.json` immer `"bett": {"klang": "musikbett/<name>"}` setzen: passend zur Stimmung und **nicht dieselbe wie in den letzten 3 Videos** (Spalte „Musik“ in `log.md`). Ohne Eintrag wählt `klang.py` automatisch wechselnd. Lautheit −14 LUFS.
- **Bestand:** `studio/BESTAND.md` listet alle Sounds, Musiken, Figuren, Kulissen, Illustrationen und Hintergründe. Zuerst dort suchen und wiederverwenden. Was neu gebaut wird (Figur, Requisit, Kulisse, Klang), in `basis/` bzw. `klaenge/` ablegen und in BESTAND.md eintragen.
- Pipeline: `studio/` (Paketordner). Regeln: `studio/REGELBUCH.md` und `studio/BAUKASTEN.md` vor dem ersten Schritt lesen.

## Ponytail-Modus

In jeder Sitzung ist der Ponytail-Skill aktiv (Hooks in `.claude/settings.json`). Er gilt für die Code-Qualität: keine unnötigen Hilfsfunktionen oder Abstraktionen in Video.tsx und Werkzeugen. Er gilt **nicht** für die Videos: Szenen, Animationen, Klänge und Effekte bleiben so reichhaltig, wie REGELBUCH und BAUKASTEN es verlangen (jedes Bild-Ereignis ein Klang, Bild-Beats, kein Durchhänger). Kein Prüfschritt wird wegen Ponytail ausgelassen.

## Was nicht erlaubt ist

- Keine fremden Videos, Bilder, Musik oder Tonspuren herunterladen oder einbauen. Trends dürfen Themen und Formate anregen, das Material ist immer selbst animiert, die Klänge kommen aus `sfx/`.
- Keine erfundenen Zahlen, Studien oder Zitate. Jede Faktenaussage steht mit Quelle in `quellen.md`. Ausnahme: Die Spannungsformate `story`, `dilemma` und `geschichte` sind erfundene Geschichten. Sie behaupten keine Fakten, und die Bildunterschrift enthält „(Fiktive Geschichte)“. Keine Gewaltdarstellung, keine Anleitung zu Straftaten: Wird ein Verbrechen angedeutet, löst die Wendung es harmlos auf. Ein Hook-Satz wie „Nur jeder Zweite …“ braucht eine Quelle oder muss als Frage formuliert sein.
- Keine Gesundheits-, Rechts- oder Finanzberatung im Einzelfall, keine Angstmache, keine Themen über reale Privatpersonen.
- Keine Posts außer dem einen Video dieses Laufs; nichts löschen, was der Inhaber selbst gepostet hat.

## Ablauf eines Laufs

1. **Prüfen, ob dieser Lauf fällig ist.** Datum und Uhrzeit in Europe/Berlin (`TZ=Europe/Berlin date`). Slot bestimmen (siehe oben). Slot B an einem Tag außer Mo/Mi/Sa: aufhören. Vor dem 14.12.2026 oder nach dem 10.01.2027: nichts produzieren. Nach dem 10.01.2027 außerdem die eigene geplante Aufgabe deaktivieren (`update_trigger` mit `enabled: false`, falls das Werkzeug da ist) und im Log vermerken.
2. **Arbeitsstand holen.** `git fetch origin claude/epic-bell-qeqjae && git checkout claude/epic-bell-qeqjae && git pull`. Steht in `studio/plan/log.md` für heute schon ein Eintrag mit diesem Slot, ist das Video schon gemacht: aufhören. Ebenso, wenn in `themen.md` ein Thema für heute und diesen Slot `vorproduziert` ist (z. B. die Serie „Das Paket“ Mo 21.12.–Do 24.12. Slot A): Es ist schon in Buffer eingeplant, nichts tun.
3. **Einrichten.** `bash studio/einrichten.sh` (überspringt Fertiges). Hängt es an der Stimme, steht der Grund in der Ausgabe.
4. **Reichweite auswerten.** Buffer `list_posts` mit `organizationId`, `status: ["sent"]`, `includeMetrics: true`. Zahlen in `studio/plan/log.md` nachtragen. Gewinner bestimmen: Video mit mindestens 48 h online und mindestens 1,5-mal so vielen Aufrufen wie der Median dieser Videos. Den Gewinner mit seinem Format, Hook-Typ und Aufbau im Abschnitt „Gewinner-Format“ beschreiben. Fehlt die Berechtigung für Zahlen, ohne weiter.
5. **Thema wählen und sofort reservieren.** Zuerst die Art bestimmen: War das letzte Video in `log.md` ein Wissensformat, ist jetzt ein Spannungsformat (`story`, `dilemma`) dran, sonst ein Wissensformat. Aus `studio/plan/themen.md` dann das oberste Thema dieser Art mit Status `offen` (Themen mit Wunschtermin an genau diesem Tag haben Vorrang, und Themen mit Wunschtermin nicht vorher nehmen). Status sofort auf `in Arbeit <Datum> Slot <A/B>` setzen, committen und pushen, bevor die Produktion beginnt, damit ein parallel laufender Lauf nicht dasselbe Thema nimmt. Mindestens alle 3 Tage ein anderes Format als am Vortag. Gibt es einen Gewinner, ein offenes Thema im selben Format vorziehen und Aufbau, Hook-Typ und Szenenrhythmus des Gewinners übernehmen (seine `animation/Video.tsx` als Startpunkt). Montags zusätzlich eine kurze Websuche nach aktuellen deutschen TikTok-Trends; ein Trendthema darf als neue Zeile oben eingefügt werden, wenn es in eines der Formate passt und belegbar ist (Spannungsformate sind fiktiv und brauchen keinen Beleg). Änderung in `themen.md` eintragen.
6. **Recherche.** Quellen für jede Aussage suchen und in `studio/videos/<JJJJ-MM-TT>-<slug>/quellen.md` schreiben. Ist die Kernaussage nicht belegbar: Reservethema nehmen.
7. **Skript.** `skript.txt` nach REGELBUCH (acht Takte, Hook fertig nach höchstens 3,5 s, Sätze 10–13 Wörter). Etwa 140–150 Wörter für 60 s. Energie über Satzbau: kurze Ausrufe, Fragen, Pausen mit `[pause 0.4]`, Zahlen ausgeschrieben, wie man sie spricht (`{1,10 €|ein Euro zehn}`). Schluss: Frage an die Zuschauer für die Kommentare, dann kurze Folgen-Einladung **ohne Kanalnamen** („Folg mir für mehr Alltagstricks!“).
8. **Produktion** im Ordner `studio/`:
   ```
   werkzeug/.venv/bin/python werkzeug/vertonen.py videos/<ordner>
   werkzeug/.venv/bin/python werkzeug/pausen.py videos/<ordner>
   python3 werkzeug/neu.py videos/<ordner>
   (Video.tsx Szene für Szene bauen: Figuren-Szenen nach BAUKASTEN § 4b, Muster `vorlage/src/probe/FigurenProbe.tsx`; Takt, Klänge und Infokarten wie in produktionen/*/animation/Video.tsx – die älteren Produktionen haben noch keine Figuren, darin nicht stehen bleiben)
   (klaenge.json schreiben: jedes Bild-Ereignis ein Klang, mindestens 10 verschiedene; Suche: python3 werkzeug/suche.py --klaenge <Stichwort>)
   python3 werkzeug/render.py videos/<ordner>
   python3 werkzeug/pruefe.py videos/<ordner>
   python3 werkzeug/cover.py videos/<ordner>
   ```
   **Cover (Pflicht, TikTok + Instagram):** `Cover.tsx` mit Figur oder Hauptmotiv des Videos und der Hook-Frage in höchstens 3 großen Wörtern, kein Kanalname, nichts Wichtiges außerhalb y 240–1680 (Instagram-Raster schneidet auf 3:4). `pruefung/cover_feed.jpg`, `cover_raster.jpg` und `cover_zonen.jpg` ansehen: Schlagzeile klein noch lesbar, alles Wichtige im Raster.
   Dauert ein Satz der Stimme hörbar falsch (Rauschen am Ende, verschluckte Wörter; erkennbar an Wortzeiten, die nicht zum Skript passen), nur diesen Satz neu erzeugen, z. B. Satzzeichen ändern.
9. **Prüfen.** `pruefe.py` muss grün sein bis auf höchstens einen knappen Wert. Länge 55–65 s. Die Prüfbilder ansehen (Read auf die jpg): kein leeres Bild, kein abgeschnittener Text, Untertitel lesbar, Szenen in richtiger Reihenfolge. Ist das Video nicht in Ordnung und lässt sich nicht beheben: nicht posten, im Log mit Grund eintragen.
10. **Ablegen.** Ordner nach `produktionen/<JJJJ-MM-TT>-<slug>/` kopieren wie bei den bisherigen Produktionen (video.mp4, cover.jpg, caption.txt, skript.txt, quellen.md, klaenge.json, szenenplan.md, animation/Video.tsx, animation/Cover.tsx). Danach `python3 studio/werkzeug/cover_anhaengen.py produktionen/<ordner>`: legt `video_upload.mp4` (Cover als 0,5-s-Schlussbild) und `cover_offset.txt` an; beides mitcommitten. Die Arbeitsdateien unter `studio/vorlage/src/videos/<id>/` danach löschen und `python3 -c "import neu; neu.register_schreiben()"` im Ordner `werkzeug/` ausführen, damit die Vorlage schlank bleibt. Committen, pushen.
11. **Einplanen über Buffer.**
    - `upload_asset` mit `url: https://raw.githubusercontent.com/shortcutter-creator/awesome-opus5-5-videos/claude/epic-bell-qeqjae/produktionen/<ordner>/video_upload.mp4` (nicht video.mp4), bei `processing` mit `list_assets` warten, bis `ready`.
    - TikTok: `create_post` mit `channelId` TikTok, `schedulingType: automatic`, `mode: customScheduled`, `dueAt` 18:00, `text` = caption.txt, `assets: [{video:{id, metadata:{thumbnailOffset: <Zahl aus cover_offset.txt>}}}]` (setzt das Cover), `metadata.tiktok: {isAiGenerated: true}`.
    - Instagram: gleiches Asset mit demselben `thumbnailOffset`, `metadata.instagram: {type: "reel", shouldShareToFeed: true, isAiGenerated: true}`.
    - Bei Fehler einmal mit korrigierten Feldern wiederholen, dann aufgeben und im Log vermerken.
12. **Protokoll.** Zeile in `studio/plan/log.md` (Datum mit Slot, z. B. `Mo 14.12.2026 B`, Ordner, Format, Hook, Musik, Post-IDs), Thema in `themen.md` auf `gepostet` setzen. Committen, pushen.

## Parallel laufende Läufe

Slot B und Slot A können sich überschneiden. Deshalb: vor jedem Push `git pull --rebase origin claude/epic-bell-qeqjae`. Konflikte in `log.md` oder `themen.md` lösen, indem beide Zeilen/Änderungen erhalten bleiben. Ordnernamen enthalten das Datum und den Slug, so kommen sich die Videos nicht in die Quere. Nie force-pushen.

## Bildunterschrift (caption.txt)

- Zeile 1: Hook als Frage oder Behauptung, höchstens 80 Zeichen.
- 1–2 Sätze, die neugierig machen, ohne die Auflösung zu verraten.
- Eine Frage an die Leute („Was hast du geantwortet? 👇“).
- Quelle kurz nennen, wenn eine Studie vorkommt.
- 5–7 Hashtags: 2 breite (`#fürdich` `#wissen`), 2–3 zum Thema, 1 zum Format (`#rätsel` `#psychologie` `#lifehack` `#alltag`).

## Erfahrungen aus den ersten Videos

- Wortanker `A("Du")` greift das erste „du“ im ganzen Text. Für spätere Stellen immer `{ab: <Zeit>}` mitgeben, sonst überdeckt eine Szene alles.
- Ein Countdown braucht echte Stille im Skript (`[pause 5.3]`) und Ticks plus Herzschlag aus `sfx/`.
- Qwen hängt manchmal Rauschen an ein Satzende mit Punkt; ein Ausrufezeichen behebt es meist.
- Keine Emojis im Video selbst (Schrift kann sie nicht), nur in der Bildunterschrift.
