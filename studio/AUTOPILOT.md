# Autopilot: ein Video pro Werktag für golden.diaryy

Diese Datei steuert den täglichen automatischen Lauf (Mo–Fr, 14.12.2026 bis 08.01.2027). Jeder Lauf produziert genau ein Video von etwa 60 Sekunden und plant es über Buffer auf TikTok und Instagram ein. Der Kanalinhaber hat das so beauftragt: Videos werden ohne seine Freigabe veröffentlicht. Deshalb gilt: lieber ein Video auslassen als ein fehlerhaftes posten.

Ziel des Inhabers: Follower-Wachstum (Wunsch: 10.000 in vier Wochen). Reichweite kommt aus Haltezeit: starker Hook, kein Durchhänger, Schluss, der zum Kommentieren oder Teilen einlädt.

## Feste Daten

- Repo: `shortcutter-creator/awesome-opus5-5-videos`, Branch `claude/epic-bell-qeqjae`. Alles dort committen und pushen.
- Buffer-Organisation: „My organization“ `6b1d0af7713270de0a8d6c85`
  - TikTok golden.diaryy: Kanal `6b1d0bf95ead0a865da63f3f`
  - Instagram golden.diaryy (Business): Kanal `6b1d0bcb5ead0a865da63e33`
- Veröffentlichung: 18:00 Uhr deutscher Zeit am Produktionstag, `dueAt` = `<datum>T18:00:00+01:00`. Ist es beim Einplanen schon nach 17:50 Uhr, `mode: shareNow`.
- Stimme: Qwen3-Stimmklon „Max“ (theme.json). Länge 55–65 s, Ziel 60 s (Vorgabe des Inhabers).
- Pipeline: `studio/` (Paketordner). Regeln: `studio/REGELBUCH.md` und `studio/BAUKASTEN.md` vor dem ersten Schritt lesen.

## Was nicht erlaubt ist

- Keine fremden Videos, Bilder, Musik oder Tonspuren herunterladen oder einbauen. Trends dürfen Themen und Formate anregen, das Material ist immer selbst animiert, die Klänge kommen aus `sfx/`.
- Keine erfundenen Zahlen, Studien oder Zitate. Jede Faktenaussage steht mit Quelle in `quellen.md`. Ein Hook-Satz wie „Nur jeder Zweite …“ braucht eine Quelle oder muss als Frage formuliert sein.
- Keine Gesundheits-, Rechts- oder Finanzberatung im Einzelfall, keine Angstmache, keine Themen über reale Privatpersonen.
- Keine Posts außer dem einen Video des Tages; nichts löschen, was der Inhaber selbst gepostet hat.

## Ablauf eines Laufs

1. **Prüfen, ob heute ein Lauf fällig ist.** Datum in Europe/Berlin. Wochenende oder nach dem 08.01.2027: nichts produzieren. Nach dem 08.01.2027 außerdem die eigene geplante Aufgabe deaktivieren (`update_trigger` mit `enabled: false`, falls das Werkzeug da ist) und im Log vermerken.
2. **Arbeitsstand holen.** `git fetch origin claude/epic-bell-qeqjae && git checkout claude/epic-bell-qeqjae && git pull`. Steht in `studio/plan/log.md` für heute schon ein Eintrag, ist das Video schon gemacht: aufhören.
3. **Einrichten.** `bash studio/einrichten.sh` (überspringt Fertiges). Hängt es an der Stimme, steht der Grund in der Ausgabe.
4. **Reichweite auswerten.** Buffer `list_posts` mit `organizationId`, `status: ["sent"]`, `includeMetrics: true`. Zahlen in `studio/plan/log.md` nachtragen. Gewinner bestimmen: Video mit mindestens 48 h online und mindestens 1,5-mal so vielen Aufrufen wie der Median dieser Videos. Den Gewinner mit seinem Format, Hook-Typ und Aufbau im Abschnitt „Gewinner-Format“ beschreiben. Fehlt die Berechtigung für Zahlen, ohne weiter.
5. **Thema wählen.** Aus `studio/plan/themen.md` das Thema für heute. Gibt es einen Gewinner, ein offenes Thema im selben Format vorziehen und Aufbau, Hook-Typ und Szenenrhythmus des Gewinners übernehmen (seine `animation/Video.tsx` als Startpunkt). Montags zusätzlich eine kurze Websuche nach aktuellen deutschen TikTok-Trends; ein Trendthema darf ein Thema der Woche ersetzen, wenn es in eines der vier Formate passt und belegbar ist. Änderung in `themen.md` eintragen.
6. **Recherche.** Quellen für jede Aussage suchen und in `studio/videos/<JJJJ-MM-TT>-<slug>/quellen.md` schreiben. Ist die Kernaussage nicht belegbar: Reservethema nehmen.
7. **Skript.** `skript.txt` nach REGELBUCH (acht Takte, Hook fertig nach höchstens 3,5 s, Sätze 10–13 Wörter). Etwa 140–150 Wörter für 60 s. Energie über Satzbau: kurze Ausrufe, Fragen, Pausen mit `[pause 0.4]`, Zahlen ausgeschrieben, wie man sie spricht (`{1,10 €|ein Euro zehn}`). Schluss: Frage an die Zuschauer für die Kommentare, dann kurze Folgen-Einladung („Folg golden.diaryy für mehr …“).
8. **Produktion** im Ordner `studio/`:
   ```
   werkzeug/.venv/bin/python werkzeug/vertonen.py videos/<ordner>
   werkzeug/.venv/bin/python werkzeug/pausen.py videos/<ordner>
   python3 werkzeug/neu.py videos/<ordner>
   (Video.tsx Szene für Szene bauen; Vorbilder: produktionen/*/animation/Video.tsx)
   (klaenge.json schreiben: jedes Bild-Ereignis ein Klang, mindestens 10 verschiedene; Suche: python3 werkzeug/suche.py --klaenge <Stichwort>)
   python3 werkzeug/render.py videos/<ordner>
   python3 werkzeug/pruefe.py videos/<ordner>
   python3 werkzeug/cover.py videos/<ordner>
   ```
   Dauert ein Satz der Stimme hörbar falsch (Rauschen am Ende, verschluckte Wörter; erkennbar an Wortzeiten, die nicht zum Skript passen), nur diesen Satz neu erzeugen, z. B. Satzzeichen ändern.
9. **Prüfen.** `pruefe.py` muss grün sein bis auf höchstens einen knappen Wert. Länge 55–65 s. Die Prüfbilder ansehen (Read auf die jpg): kein leeres Bild, kein abgeschnittener Text, Untertitel lesbar, Szenen in richtiger Reihenfolge. Ist das Video nicht in Ordnung und lässt sich nicht beheben: nicht posten, im Log mit Grund eintragen.
10. **Ablegen.** Ordner nach `produktionen/<JJJJ-MM-TT>-<slug>/` kopieren wie bei den bisherigen Produktionen (video.mp4, cover.jpg, caption.txt, skript.txt, quellen.md, klaenge.json, szenenplan.md, animation/Video.tsx, animation/Cover.tsx). Die Arbeitsdateien unter `studio/vorlage/src/videos/<id>/` danach löschen und `python3 -c "import neu; neu.register_schreiben()"` im Ordner `werkzeug/` ausführen, damit die Vorlage schlank bleibt. Committen, pushen.
11. **Einplanen über Buffer.**
    - `upload_asset` mit `url: https://raw.githubusercontent.com/shortcutter-creator/awesome-opus5-5-videos/claude/epic-bell-qeqjae/produktionen/<ordner>/video.mp4`, bei `processing` mit `list_assets` warten, bis `ready`.
    - TikTok: `create_post` mit `channelId` TikTok, `schedulingType: automatic`, `mode: customScheduled`, `dueAt` 18:00, `text` = caption.txt, `assets: [{video:{id}}]`, `metadata.tiktok: {isAiGenerated: true}`.
    - Instagram: gleiches Asset, `metadata.instagram: {type: "reel", shouldShareToFeed: true, isAiGenerated: true}`.
    - Bei Fehler einmal mit korrigierten Feldern wiederholen, dann aufgeben und im Log vermerken.
12. **Protokoll.** Zeile in `studio/plan/log.md` (Datum, Ordner, Format, Hook, Post-IDs), Thema in `themen.md` auf `gepostet` setzen. Committen, pushen.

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
