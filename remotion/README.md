# Remotion components

React components for [Remotion](https://www.remotion.dev/) videos in portrait format (1080×1920): animated backgrounds, illustrations, figures and a thumbnail system. Code comments and names are in German.

These files are a partial copy of a larger project. They don't build on their own yet, because a few files are missing (see below).

## Layout

```
remotion/
  remotion.config.ts  render settings (JPEG frames, overwrite output)
  REGELBUCH.md        rulebook for building a video (German)
  BAUKASTEN.md        quick reference for building a scene (German)
  looks/              four ready-made looks for theme.json
  werkzeug/           Python tools: voice-over, render, check, cover, sounds
  index.ts            registers Root
  Root.tsx            compositions: "Probe" plus every video in videos/register.ts
  basis/              shared building blocks, with preview clips in vorschau/
  videos/register.ts  list of videos (written by a script, empty here)
  videos/_vorlage/    template for a new video (Video.tsx, Cover.tsx)
  videos/kanal/       illustrations, thumbnails, figures, end sequence
  cover/vorschau/     12 example cover images (PNG)
  mitmach/vorschau/   preview clips of audience-interaction elements (no code yet)
  fonts/              four .woff2 font files
  hintergruende/      animated backgrounds, with preview clips in vorschau/
```

## `hintergruende/`: backgrounds and stages

Full-screen backgrounds. Each takes `t` (the current second) plus optional `farbe`, `farbe2` and `dichte` props (main color, second color, density).

| File | Components |
|---|---|
| `papiere.tsx` | `HgPapier` (grid paper), `HgKaro` (squared paper), `HgLiniert` (lined notepad), `HgPunktraster` (dot grid with a wave), `HgBlaupause` (blueprint with scan band). Also exports the shared props type `HgP`. |
| `buehnen.tsx` | `HgVerlauf` (drifting gradient), `HgSpotlight` (spotlight with dust), `HgVignette` and `HgFilmkorn` (overlays), `HgStreifen` (moving diagonal stripes) |
| `welten.tsx` | `HgHimmel` (sky with clouds), `HgNachthimmel` (night sky, moon, shooting star), `HgKreidetafel` (chalkboard), `HgKorkwand` (cork board with notes), `HgSchreibtisch` (desk from above) |

**Previews:** `hintergruende/vorschau/` has a 5-second clip of each background, rendered at 304×540 (a scaled-down 9:16), 30 fps, no sound. Each file is named after its component without the `Hg` prefix, in lower case (`karo.mp4` shows `HgKaro`).

[papier](hintergruende/vorschau/papier.mp4) · [karo](hintergruende/vorschau/karo.mp4) · [liniert](hintergruende/vorschau/liniert.mp4) · [punktraster](hintergruende/vorschau/punktraster.mp4) · [blaupause](hintergruende/vorschau/blaupause.mp4) · [verlauf](hintergruende/vorschau/verlauf.mp4) · [spotlight](hintergruende/vorschau/spotlight.mp4) · [vignette](hintergruende/vorschau/vignette.mp4) · [filmkorn](hintergruende/vorschau/filmkorn.mp4) · [streifen](hintergruende/vorschau/streifen.mp4) · [himmel](hintergruende/vorschau/himmel.mp4) · [nachthimmel](hintergruende/vorschau/nachthimmel.mp4) · [kreidetafel](hintergruende/vorschau/kreidetafel.mp4) · [korkwand](hintergruende/vorschau/korkwand.mp4) · [schreibtisch](hintergruende/vorschau/schreibtisch.mp4)

## Rulebook, reference and looks

- **`REGELBUCH.md`** is the rulebook Claude reads before building a video: format (1080×1920, 30 fps, 60–80 s), the 8-beat script structure, hook types, sourcing rules (every number needs a source in `quellen.md`), language and pacing, layout zones, cover rules, caption and the review checklist. It refers to Python tools under `werkzeug/` (`vertonen.py`, `neu.py`, `render.py`, `pruefe.py`, `cover.py`, …) which are in `werkzeug/` (see below).
- **`BAUKASTEN.md`** is the short reference for filling the template: data from `woerter.json`, timing helpers, components from `basis/lib`, layout, proven patterns and how to pick sound effects per visual event.
- **`looks/`** holds four looks: `neutral` (paper white, ink, blue), `papier` (kraft paper, terracotta, Fraunces titles, dark explanation part), `nacht` (dark grey, cool blue, frame switch) and `pop` (vanilla yellow, pink, Bricolage Grotesque). Each sets `farben`, `schrift`, `untertitel` colors, `mechanik_wechsel.art` and `figur.farbe`. They are not complete `theme.json` files: `kanal`, `format`, `cover`, and the caption fields `an`, `y` and `groesse` still have to come from the base `theme.json`.
- **`videos/LIESMICH.txt`** says that each finished video goes into its own folder `<date>-<topic>` with `video.mp4`, `cover.jpg` and `caption.txt`.

## `basis/`: shared building blocks

| File | Contents |
|---|---|
| `theme.ts` | Reads colors, fonts and format from `theme.json`. Exports the palette `C`, fonts `HEAD`/`TEXT`/`MONO`, `FPS`, `W`, `H`, and color helpers `rgba`, `mische`, `hell`, `kontrast`, `lesbar` |
| `schriften.ts` | Loads one of 14 bundled Google Fonts (via `@remotion/google-fonts`) by the name set in `theme.json` |
| `lib.tsx` | Timing helpers (`ease`, `lin`, `pop`, `life`, `countUp`), word anchors from the voice-over (`at`, `endOf`), word-by-word captions (`Captions`, `makeChunks`), `Stage` background with optional dark "mechanism" switch, `Header`, `Card`, `Chip`, `SourceCard`, `Bar`, `Stamp`, `EndCard` |
| `Cover.tsx` | Three cover styles (`CoverFrage`, `CoverVergleich`, `CoverNah`) kept inside a 3:4 safe zone for the Instagram grid |
| `Probe.tsx` | Five-second look test showing every building block with the current theme |

**Previews:** `basis/vorschau/` has 5-second clips (304×540, 30 fps, no sound) of the building blocks. Going by the names: [buehne](basis/vorschau/buehne.mp4), [chips](basis/vorschau/chips.mp4), [balken](basis/vorschau/balken.mp4), [quellenkarte](basis/vorschau/quellenkarte.mp4), [stempel](basis/vorschau/stempel.mp4), [endkarte](basis/vorschau/endkarte.mp4), [roentgen-wechsel](basis/vorschau/roentgen-wechsel.mp4), [zaehler](basis/vorschau/zaehler.mp4), [untertitel](basis/vorschau/untertitel.mp4) show `Stage`, `Chip`, `Bar`, `SourceCard`, `Stamp`, `EndCard`, the dark switch (`mech`/`Wechsel`), a counting number (`countUp`) and the word-by-word captions (`Captions`).

## `videos/_vorlage/`: template for a new video

In the original project a script copies these two files into a new video folder and replaces `__THEMA__` with the topic. Both import `../../basis/`, so they work from any folder directly under `videos/`.

- `Video.tsx` is a ready-to-render skeleton in 8 beats (hook, source, turn, mechanism, transfer, rule, punchline, exit). Every "HIER" block is a placeholder. Timings come from word anchors in `woerter.json`, the voice-over's word timings, which a separate script produces next to the file.
- `Cover.tsx` picks one of the three cover styles from `theme.json` → `cover.stil` (`frage`, `vergleich` or `nah`).

## `cover/vorschau/`: example covers

Fourteen still images at 540×960 (half of 1080×1920). Nine are complete covers, the last five show single building blocks on the paper background. The channel name appears as the placeholder "Dein Kanal". The covers resemble the styles in `videos/kanal/CoverNeu.tsx` and `basis/Cover.tsx`.

| File | Shows |
|---|---|
| [`bild-fuellend.png`](cover/vorschau/bild-fuellend.png) | Traffic jam from above filling the frame, red glow around a block of cars, headline "Dieser Stau hat keinen Grund" and a tilted question bar |
| [`dunkel-frage.png`](cover/vorschau/dunkel-frage.png) | Dark stage, red-and-white question "Findest du die Lösung?", four figures in top hats with numbered labels, answer bar "1, 2, 3 oder 4?" |
| [`papier-roentgen.png`](cover/vorschau/papier-roentgen.png) | Light paper top and dark X-ray bottom split by a glowing diagonal, shopping cart half drawn and half X-rayed |
| [`bold-hell.png`](cover/vorschau/bold-hell.png) | Two-tone headline "Keine Hitze" on paper, microwave cut diagonally into normal and X-ray view, stamp "Was dann?" |
| [`textblock.png`](cover/vorschau/textblock.png) | Text only: "Dein Titel gross." in large black and red type |
| [`reaktion.png`](cover/vorschau/reaktion.png) | Shocked cartoon face, hand-drawn circle around a dashed ball, curved arrow, headline "Wo ist der Ball?" |
| [`roentgen-riss.png`](cover/vorschau/roentgen-riss.png) | Shocked face with the top of the head torn open to a glowing X-ray question mark, headline "Dein Gehirn lügt." |
| [`widerspruch.png`](cover/vorschau/widerspruch.png) | Yellow background, claim "Der Ball fliegt hoch." contradicted by a red stamp "Denkst du.", worried face, dashed ball and question mark |
| [`zwei-karten.png`](cover/vorschau/zwei-karten.png) | Dark background, question "Leerlauf spart Sprit?", two cards comparing neutral (0,8 l/h, red) and in gear (0,0 l/h, green), bar "Bergab im Gang: 0 Liter" |
| [`logo-karte.png`](cover/vorschau/logo-karte.png) | Building block: tilted "Dein Logo" card |
| [`pfeil-kringel.png`](cover/vorschau/pfeil-kringel.png) | Building block: red hand-drawn circle with a curved arrow |
| [`riss-fenster.png`](cover/vorschau/riss-fenster.png) | Building block: torn paper window showing a dark grid with a question mark |
| [`etikett.png`](cover/vorschau/etikett.png) | Building block: tilted price tag "34 $" |
| [`stempel.png`](cover/vorschau/stempel.png) | Building block: red stamp "Denkst du." |

## `mitmach/`: audience-interaction elements (previews only)

`mitmach/vorschau/` holds 18 preview clips of elements that ask viewers to take part, such as comment, poll, quiz, true or false, pick A or B, guess, countdown, rating, reveal, follow, share, save and "part 2", plus `like-teilen`, `tipp-finger` (a tapping finger) and `folgen-karte`. Same format as the background previews: 5 seconds, 304×540, 30 fps, no sound. The code that draws these elements has not been uploaded yet.

[kommentar](mitmach/vorschau/kommentar.mp4) · [umfrage](mitmach/vorschau/umfrage.mp4) · [quiz](mitmach/vorschau/quiz.mp4) · [wahr-falsch](mitmach/vorschau/wahr-falsch.mp4) · [waehle-ab](mitmach/vorschau/waehle-ab.mp4) · [schaetz](mitmach/vorschau/schaetz.mp4) · [rate-countdown](mitmach/vorschau/rate-countdown.mp4) · [stopp-rate](mitmach/vorschau/stopp-rate.mp4) · [bewertung](mitmach/vorschau/bewertung.mp4) · [enthuellung](mitmach/vorschau/enthuellung.mp4) · [community-frage](mitmach/vorschau/community-frage.mp4) · [folgen](mitmach/vorschau/folgen.mp4) · [teilen](mitmach/vorschau/teilen.mp4) · [speichern](mitmach/vorschau/speichern.mp4) · [teil2](mitmach/vorschau/teil2.mp4) · [like-teilen](mitmach/vorschau/like-teilen.mp4) · [tipp-finger](mitmach/vorschau/tipp-finger.mp4) · [folgen-karte](mitmach/vorschau/folgen-karte.mp4)

## `fonts/`

`bricolage-grotesque-800-latin.woff2`, `bricolage-grotesque-800-latinext.woff2`, `instrument-sans-400-latin.woff2` and `jetbrains-mono-500-latin.woff2`. All three families are Google Fonts under the SIL Open Font License. None of the code here references these files; `basis/schriften.ts` loads its fonts through `@remotion/google-fonts` instead, and Instrument Sans isn't among its 14 fonts.

## `videos/kanal/`: illustrations, figures and covers

Icons take `size`, an optional `glow` (an X-ray style version) and `style`.

| File | Contents |
|---|---|
| `icons_h02.tsx` | Accordion, wine bottle with flag label, music note, speaker, Eiffel Tower (draws itself), ear, bread, bell, shopping cart, thought bubble |
| `icons_h03.tsx` | Dress on a hanger, price tag, brain, TV, phone |
| `icons_h04.tsx` | Drink can, soda bottle, mouth, wine glass with fill level, blister pack, headphones |
| `icons_h05.tsx` | Flyer with crossed-out prices, gavel, anchor, prize wheel, price label, menu, sale badge, head and shoulders, magnifier |
| `icons_h06.tsx` | Coffee cup with label, star, fries, phone, bottle |
| `icons_h07.tsx` | Parcel, shirt, U-turn arrow, arrow, cash register, door, truck, magnifier, shelf, seal, calendar, key, coin, padlock, thought cloud |
| `icons.tsx` | Base set of flat line illustrations the other files follow (same `size`/`glow`/`style` props) |
| `icons_h08.tsx` | Burger with falling layers, pie chart, brain, balance scale, price tag, speaker, apple, chocolate bar |
| `icons_h09.tsx` | Hot dog, cup, price tag with slot for text, roast chicken, banknote, decoy duck, butter, glass, padlock, box, warehouse |
| `icons_h10.tsx` | Floor plan with a walking route (`Plan`, `routeAt`), compass, magnifier, bag, candle, cushion, plant, museum, plane, candy, shelf, U-turn arrow, stopwatch, flag |
| `icons_h11.tsx` | Sports car with jet flames, roadster, upside-down ramp with a driving path (`Rampe`, `rampenBahn`), camera, anchor, steering wheel, cake, crown, boxes, coin |
| `icons_h12.tsx` | Laptop from the side with a tilting lid, phone with spirit level, sun, car key, sweater, parcel, tick and cross |
| `icons_h13.tsx` | Smartphone with lock-screen time, tablet, wristwatch, wall clock, fruit table, pizza, screen, die, viewer, target, poster, box, living room |
| `icons_h14.tsx` | Rotating faceted diamond, engagement ring, pay packet, heart, office tower, sign, anchor, speech bubble, card terminal, form, voucher, typewriter sheet |
| `icons_h15.tsx` | Early shopping cart, folding chair turning into a cart (`Umbau`), full-body figure, sweat drops, basket, pram, shelf, coin stack, bar, bakery, tip jar, coin, banknote, shop door |
| `icons_h19.tsx` | Tyre with wear, star, guide booklet, car from 1900, workbench, food cloche, anonymous tester, map, petrol pump, wrench, beer mug, baking-powder sachet |
| `icons_h20.tsx` | Retro pedometer with rolling counter, footprint, stethoscope, Japan flag, older woman, spray bottle, deodorant, jar, hang tag, doctor, dumbbell, heart, megaphone |
| `icons_h21.tsx` | Light bulb that switches on, handshake, name card, factory, stopwatch, fine ticket, bin, shopping bag, printer, battery, phone |
| `icons_h22.tsx` | Retro mouthwash bottle with banner, head in profile, breath cloud, clipboard, medical encyclopedia that opens in 3D, figure, heart, ring, tube, jar, serum, name tag, arrow, foot, stomach, empty room, gavel |
| `icons_h23.tsx` | Sugar cube, butter, heart warning sign, banknote, beam balance, journal that opens, file folder, letter, archive box, cream jar, muesli, toothpaste, hang tag |
| `icons_h24.tsx` | Illustrations for episode 24 (bronze, silver and keeping up with the neighbours) |
| `icons_h25.tsx` | Comma as a separate object, price with a movable comma (`PreisText`), hanging sign, head with speech bubble, syllable tile, mouth, menu, receipt, shop tile, hairdresser price list, till, balance, guest dot |
| `icons_h26.tsx` | Smartphone with touch grid, pointing hand (glove, conductive tip, sausage), stylus, cross-section of a resistive screen, sausage, snowflake, speaker silhouette, laptop from above, lightning bolt, push arrow |
| `icons_h27.tsx` | Illustrations for episode 27 (elevator safety brake) |
| `icons_h31.tsx` | Stick-figure thrower with arm and gaze control, ball, imagined ball, brain, eye, catching hand |
| `icons_h33.tsx` | Illustrations for episode 33 (microwave) |
| `icons_h90.tsx` | Illustrations for format test #90 (hat puzzle with four prisoners) |
| `icons_h91.tsx` | Illustrations for format test #91 (red or blue button), including `Knopf`, `ROT` and `BLAU` used by the figures |
| `icons_h100s.tsx` | Drawings for #100s (traffic jam without a cause), including small comic speech bubbles |
| `Thumbs.tsx` | Thumbnails for the episodes, built from the icon files |
| `Thumbs33.tsx`, `Thumbs90.tsx`, `Thumbs98.tsx`, `Thumbs100s.tsx` | Thumbnails for single episodes |
| `nachspann.tsx` | End sequence that keeps a video above 61.5 seconds: the end card stays, a comment question builds word by word, then a "write it in the comments" chip and a typing bubble. Also exports `endeLang()` to compute the length |
| `Figuren91.tsx` | Three figure concepts sharing one interface: a showman caricature, a game host with a microphone, a hooded figure lit red and blue |
| `Figur92.tsx` | `FigDenker`: the hooded figure with a `kinn` prop that moves the hand to the chin |
| `CoverNeu.tsx` | Thumbnail system with three styles (A "contradiction", B "reaction", C "X-ray tear") and building blocks: text block, stamp, arrow, hand-drawn circle, cartoon face with emotions (`DuKopf`), price tag, tear window, glowing question mark |

**Previews:** `videos/kanal/vorschau/` has clips of the figures and the end sequence, same format as above: [fig-showmaster](videos/kanal/vorschau/fig-showmaster.mp4), [fig-spielleiter](videos/kanal/vorschau/fig-spielleiter.mp4), [fig-gestalt](videos/kanal/vorschau/fig-gestalt.mp4), [fig-denker](videos/kanal/vorschau/fig-denker.mp4), [du-kopf](videos/kanal/vorschau/du-kopf.mp4), [nachspann](videos/kanal/vorschau/nachspann.mp4). The first three match the concepts in `Figuren91.tsx`, `fig-denker` matches `Figur92.tsx`, `du-kopf` the cartoon face in `CoverNeu.tsx`.

## `werkzeug/`: Python tools

Command-line tools that drive the whole workflow. They use only the Python standard library plus `ffmpeg`/`ffprobe` and `npx remotion`. The local voices (Piper, Qwen3-TTS, faster-whisper) are installed into their own `werkzeug/.venv` by `stimme_einrichten.py`. `requirements.txt` lists no required packages.

| File | What it does |
|---|---|
| `gemeinsam.py` | Shared helpers: package paths, `.env`, loading and checking `theme.json`, video folders, calling ffmpeg and Remotion, ElevenLabs API |
| `check.py` | Start check: Python ≥ 3.11, Node ≥ 18, npx, ffmpeg, template installed, voice set up, `theme.json` valid (`--json`, `--online`) |
| `stimme_einrichten.py` | One-time setup of the free local voices: Qwen3-TTS voice clone (`--qwen`, Apple-chip Mac and 64-bit Windows), voice from a description (`--qwen-design`), Piper as fallback; `--probe` writes test clips |
| `stimmen.py` | Lists voices: local ones (`--lokal`) or the ones in your ElevenLabs account (`--deutsch`, `--probe <voice_id>`) |
| `lokal.py` | Called by `vertonen.py`: speaks text locally (Piper or Qwen, sentence cache) and finds word timings with faster-whisper |
| `vertonen.py` | Turns `skript.txt` into `voice.wav` (−16 LUFS, 48 kHz) and `woerter.json`; `{display|spoken}` for numbers, `[pause 1.6]` for intended silence |
| `pausen.py` | Shortens speech pauses that are too long (after a sentence max 0.38 s, after a comma 0.22 s); word timings move along |
| `neu.py` | Creates `Video.tsx` and `Cover.tsx` for a video from the template and rewrites `videos/register.ts` |
| `suche.py` | Searches the building-block and sound catalogs by keyword (`--bausteine`, `--klaenge`, `--id`, `--uebersicht`) |
| `klang.py` | Mixes voice, music bed and sound effects from `klaenge.json` (time by second or by spoken word, level, pan, pitch) |
| `render.py` | Renders the video and normalizes the sound to −14 LUFS; mixes sounds when `klaenge.json` exists |
| `pruefe.py` | Quality check of a finished video: length, voice from frame 0, pace, visual beats per second, longest still stretch, loudness, hard cuts, captions, placeholders, umlauts; writes contact sheets to `pruefung/` |
| `cover.py` | Renders `cover.jpg` plus check images (feed size 280 px, 3:4 profile grid crop, safe zone) |
| `look.py` | Applies a look from `looks/` to `theme.json` (keeps a backup, checks contrast); `--zurueck` restores it |
| `probe.py` | Renders a test frame and a 5-second clip of the `Probe` composition in the current look |

Workflow for one video: `vertonen.py` → `pausen.py` → `neu.py` → build the scenes → `render.py` → `pruefe.py` → `cover.py`.

**Folder layout the tools expect.** They take the folder above `werkzeug/` as the package root and look for `vorlage/src/` (the Remotion code, which is what this `remotion/` folder holds), `vorlage/public/`, `videos/`, `theme.json`, `looks/`, `klaenge/katalog.json`, `bausteine/katalog.json`, `stimmen/klon/stimmen.json` and `.env`. In this repo the Remotion code is not under `vorlage/src/`, so the tools won't find it without moving things around.

## Missing files

All imports between the uploaded files now resolve. Still missing:

- `theme.json` (the files in `looks/` cover only part of it). `basis/theme.ts` loads it from `../../../theme.json`, so it sits outside this folder in the original project. It needs these fields: `kanal.name`, `kanal.einzeiler`, `kanal.handle`; `farben.hintergrund`, `flaeche`, `raster`, `text`, `text_leise`, `linie`, `negativ`, `positiv`, `markierung`, `akzent`, `dunkel_hintergrund`, `dunkel_akzent`, `dunkel_text`; `schrift.titel`, `text`, `mono`, `titel_gewicht`; `format.fps`, `breite`, `hoehe`; `mechanik_wechsel.art`; `cover.stil`; `untertitel` (`an`, `y`, `groesse`, `farbe`, `aktiv`, `pille`)
- `_basis`, used by `hintergruende/` (`AKZENT`, `C`, `HELL`, `MONO`, `mix`, `zufall`)
- a `package.json` with `remotion`, `@remotion/cli` and `@remotion/google-fonts`
- `woerter.json` and the audio file for any real video built from the template
- for the tools in `werkzeug/`: the catalogs `klaenge/katalog.json` and `bausteine/katalog.json`, the voice references in `stimmen/klon/` (`stimmen.json` plus WAVs), `.env.example`, and the `theme.json` fields the tools read on top of the ones above: `stimme` (`anbieter`, `voice_id`, `tempo`, …), `abspann`, `geraeusche`, `format.laenge_ziel_s` and `format.lautheit_lufs`
