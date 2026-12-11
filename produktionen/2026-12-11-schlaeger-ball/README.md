# Schläger und Ball (Instagram Reel, 1080×1920, 63,5 s)

Rätselvideo nach dem Cognitive Reflection Test (Shane Frederick, 2005): Hook auf Schwarz, Rätsel, 5 Sekunden Countdown, falsche Antwort, Auflösung, Erklärung, Bonus-Rätsel. Gebaut mit der Gedankenwerk-Pipeline aus `remotion/` und den Effekten aus `sfx/`.

| Datei | Inhalt |
|---|---|
| `video.mp4` | fertiges Video, H.264/AAC, −14 LUFS |
| `cover.jpg` | Cover 1080×1920 |
| `caption.txt` | Bildunterschrift mit Hashtags |
| `skript.txt` | Sprechtext (`{Anzeige|Sprechform}`, `[pause s]`, 5,3 s Countdown-Stille) |
| `quellen.md` | Frederick 2005; „90 %“ im Hook ist ein Aufhänger; Bonus-Antwort Tag 47 |
| `klaenge.json` | 69 Klang-Cues (50 verschiedene Effekte aus `sfx/`) |
| `szenenplan.md` | 8 Szenen mit Wortankern |
| `animation/` | `Video.tsx` und `Cover.tsx` (Remotion) |

Stimme: Qwen3-TTS-Stimmklon „Max“ (lokal, aus `sfx/voices/max.wav`). Look: `pop`.
