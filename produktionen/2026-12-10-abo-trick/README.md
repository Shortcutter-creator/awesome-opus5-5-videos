# Abo-Trick (Instagram Reel, 1080×1920, 118,8 s)

Erklärvideo nach dem Skript „Dieser Abo-Trick kostet dich jedes Jahr Hunderte Euro“, gebaut mit der Gedankenwerk-Pipeline aus `remotion/` und den Effekten aus `sfx/`.

| Datei | Inhalt |
|---|---|
| `video.mp4` | fertiges Video, H.264/AAC, −14 LUFS |
| `cover.jpg` | Cover 1080×1920 |
| `caption.txt` | Bildunterschrift mit Hashtags |
| `skript.txt` | Sprechtext, eine Zeile je Satz (`{Anzeige|Sprechform}`, `[pause s]`) |
| `quellen.md` | Belege für § 312k BGB, das BGH-Urteil vom 16.07.2026 und „jeder Vierte“ |
| `klaenge.json` | 85 Klang-Cues (73 verschiedene Effekte aus `sfx/`), an Wörter gebunden |
| `szenenplan.md` | 9 Szenen mit Wortankern |
| `animation/` | `Video.tsx` und `Cover.tsx` (Remotion) |

Stimme: Qwen3-TTS-Stimmklon „Max“ (lokal, aus `sfx/voices/max.wav`), Wortzeiten per faster-whisper. Look: `pop`.
