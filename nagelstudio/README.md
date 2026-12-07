# Nagelstudio – Website-Prompt + Scroll-Video

| Datei | Inhalt |
|---|---|
| [`PROMPT.md`](PROMPT.md) | Detaillierter Prompt für die Website (Deutsch) + Prompts für ein fotorealistisches KI-Video |
| [`assets/lack-hero-1920x1080.mp4`](assets/) | Video quer (8 s, 30 fps): Flaschen schweben → Kappen ab → kippen → Lack fließt nach unten |
| `assets/lack-hero-1080x1920.mp4` | Dasselbe im Hochformat fürs Handy |
| `assets/*.webm` | VP9-Ausweichformat |
| `assets/*-poster.jpg` | Standbild (erster Frame) |
| [`index.html`](index.html) | Fertige Demo-Seite: Video ist an die Scroll-Position gekoppelt, Lack-Tropfen laufen in die Seite |
| [`video/scene.html`](video/scene.html) | Quellcode der Animation (Canvas) – Farben/Positionen änderbar |
| [`video/render.js`](video/render.js) | Rendert die Animation zu MP4 (`node render.js 1920 1080 ../assets/lack-hero-1920x1080`) |

**Wichtig beim Hosten:** Der Webserver muss Range-Requests unterstützen (jeder normale Hoster tut das), sonst kann das Video beim Scrollen nicht springen. Lokal testen z. B. mit `npx serve .` – nicht per Doppelklick auf die Datei.

## Fertige Website mit deinem Video (`site/`)

| Datei | Inhalt |
|---|---|
| `site/index.html` | Komplette One-Page-Website „Glossé Nail Studio“ |
| `site/styles.css`, `site/script.js` | Design und Logik (Scroll-Video, Lack-Tropfen, Menü, Formular) |
| `site/media/lack-flow.mp4` / `.webm` | Dein Video, ohne Ton, mit dichten Keyframes fürs Scrollen neu kodiert |
| `site/img/` | Standbilder aus deinem Video + 6 Platzhalter-Fotos (Wikimedia Commons, Credits im Footer) |
| `site/fonts/` | Fraunces + Manrope lokal (DSGVO, kein Google-Fonts-Aufruf) |
| `site/impressum.html`, `site/datenschutz.html` | Rechtsseiten – markierte Stellen ausfüllen |

Lokal ansehen: `npx serve site` und http://localhost:3000 öffnen.
