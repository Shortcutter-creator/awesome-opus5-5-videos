# KI-Video für die Website Malerbetrieb Brandt

Zwei Prompts für Text-zu-Video-Modelle wie Veo, Sora, Kling oder Runway:

- **A. Imagefilm, 30 Sekunden**, sechs Einstellungen, für die Startseite oder Social Media
- **B. Hintergrund-Loop, 8 Sekunden**, ohne Ton, endlos wiederholbar, für den ersten Bildschirm der Website

Die Prompts sind auf Englisch, weil die meisten Videomodelle damit am verlässlichsten arbeiten. Schrift (Firmenname, Leitsatz, Telefon) wird **nicht** vom Modell erzeugt, weil KI-Schrift fast immer verunstaltet ist. Sie kommt erst im Schnittprogramm dazu.

Wichtig für die Ehrlichkeit der Seite: Das Video zeigt keine echten Mitarbeiter und keine echten Projekte. Deshalb sind keine Gesichter vorgesehen, nur Hände in Arbeitshandschuhen, und es gibt eine Variante ganz ohne Menschen. Auf der Website sollte es als Symbolvideo erkennbar sein, bis eigene Aufnahmen da sind.

---

## A. Imagefilm, 30 Sekunden

### Gesamtprompt (wenn das Modell nur einen Text nimmt)

```
A calm, documentary-style 30-second film for a small family-run house painting business in a mid-sized German city. Tone: sober, honest craftsmanship, quiet, orderly, regional. No people's faces at any time; only gloved hands appear, seen from behind or cropped at the wrist.

Visual style: nearly monochrome. Desaturated warm concrete greys, deep near-black shadows, clean bright whites, hard soft-edged morning daylight from tall windows. The ONLY saturated colour in the entire film is a deep petrol blue (approx. hex #0E5463): the painter's masking tape and the body of the work van. Everything else stays neutral grey, white and black. Fine natural film grain, 35mm lens look, shallow but not extreme depth of field. Slow, steady, deliberate camera: locked-off tripod shots and very slow dolly push-ins, no handheld shake, no drone swoops, no fast cuts. 24 fps, 16:9.

Shot 1 (0-5s): Early morning, quiet residential street with plain post-war German apartment buildings, four storeys, rendered facades, tidy pavements, a few leafless trees. A plain deep petrol-blue panel van without any lettering or logo parks neatly at the kerb. Static wide shot, low morning sun, long soft shadows.

Shot 2 (5-10s): Inside an apartment building stairwell. Grey drop cloths lie flat and neatly taped along the edge of each step, leaving a clear walkway in the middle for residents. The wooden handrail is wrapped in petrol-blue masking tape. Very slow push-in up the stairs. Daylight through a stairwell window.

Shot 3 (10-15s): Close-up of a paint roller rolling white matte paint onto a wall in long, even vertical strokes, a gloved hand on the handle, cropped at the wrist. The wet paint has a soft sheen that turns matte. Side light shows the even texture. Smooth, unhurried rhythm.

Shot 4 (15-20s): Macro shot, the key moment. A gloved hand slowly peels a strip of petrol-blue masking tape away from the edge between a freshly painted white wall and a grey door frame, revealing a perfectly straight, razor-sharp paint line. Hold on the clean line for a beat after the tape is gone.

Shot 5 (20-25s): Exterior. Very slow upward tilt along a freshly painted, smooth, light grey rendered house facade with white window frames, crisp edges at every window reveal. Clear sky, hard daylight, deep shadows under the window sills.

Shot 6 (25-30s): A finished, empty, freshly painted room. White walls, swept floorboards, afternoon light falling across the floor. In the corner a neatly packed tool crate: folded drop cloth, cleaned rollers, a roll of petrol-blue tape on top. The camera holds still. Leave calm empty wall space in the left half of the frame for a text overlay added later.

Sound: no music. Quiet natural room tone, the soft rhythmic sound of the roller, the slow crackle of tape peeling, a distant street outside, a van door closing in shot 1.
```

### Negativprompt

```
faces, people looking at camera, smiling workers, crowds, text, letters, words, logos, signs, writing on the van, watermarks, subtitles, brand names, bright colours, colourful paint, orange, red, yellow, purple, neon, splashes, dripping paint, mess, dirt, paint on the floor, ladders falling, slow motion paint explosions, lens flares, drone shots, fast cuts, shaky handheld camera, cartoon, 3D render look, plastic textures, oversaturated, HDR, glossy commercial look, stock-footage smile, famous landmarks
```

### Einzelprompts (wenn das Modell Clips einzeln erzeugt)

Vor jeden Einzelprompt diesen Stil-Block setzen, damit die Clips zusammenpassen:

```
STYLE: calm documentary, nearly monochrome desaturated warm greys and clean whites, deep blacks, soft hard-edged daylight, the only colour is deep petrol blue (#0E5463), fine film grain, 35mm look, locked-off or very slow dolly, 24 fps, 16:9, no faces, no text, no logos.
```

1. **Ankunft (5 s):** `Wide static shot, early morning, quiet residential street of plain four-storey post-war German apartment buildings with rendered facades, leafless trees, long soft shadows. A plain deep petrol-blue panel van with no lettering parks neatly at the kerb. Sound: distant street, engine stops, van door closes.`
2. **Treppenhaus (5 s):** `Interior stairwell of an apartment building. Grey drop cloths lie flat and neatly taped along each step, leaving a clear walkway in the middle. The wooden handrail is wrapped in petrol-blue masking tape. Very slow push-in up the stairs, daylight from a stairwell window. Sound: quiet room tone, a door far above.`
3. **Rolle (5 s):** `Close-up of a paint roller applying white matte paint to a wall in long, even vertical strokes, a gloved hand on the handle cropped at the wrist. Side light shows the even texture as the sheen turns matte. Sound: soft rhythmic roller.`
4. **Die saubere Kante (5 s):** `Macro shot. A gloved hand slowly peels petrol-blue masking tape away from the edge between a freshly painted white wall and a grey door frame, revealing a perfectly straight razor-sharp paint line. Hold on the clean line after the tape is gone. Sound: slow crackle of tape.`
5. **Fassade (5 s):** `Exterior, very slow upward tilt along a freshly painted smooth light grey rendered facade with white window frames and crisp edges at every window reveal. Clear sky, hard daylight, deep shadows under the sills. Sound: light wind, birds far away.`
6. **Fertig (5 s):** `A finished, empty, freshly painted room, white walls, swept floorboards, afternoon light across the floor. In the corner a neatly packed tool crate with folded drop cloth, cleaned rollers and a roll of petrol-blue tape on top. Static camera. Calm empty wall in the left half of the frame for a text overlay. Sound: near silence, faint street outside.`

**Variante ohne Menschen:** In den Einstellungen 3 und 4 die Hand weglassen. Dann zeigt Einstellung 3 eine frisch gerollte Wand, über die langsam das Licht wandert, und Einstellung 4 einen bereits abgezogenen Klebestreifen, der neben der fertigen Kante auf dem Boden liegt.

### Schrift im Schnitt (nicht vom Modell)

Schriften wie auf der Website: Oswald Bold in Großbuchstaben für Überschriften, Archivo für den Rest. Farben: Schrift fast schwarz (#1B1C1F) oder hellgrau (#F1EFEC), Akzent Petrolblau (#0E5463).

| Zeit | Einblendung |
| --- | --- |
| 0–5 s | unten links klein: *Malerbetrieb Brandt, Kassel* |
| 15–20 s | nichts, die Kante spricht für sich |
| 25–30 s | links groß: **SAUBER GESTRICHEN. ZUM FESTEN TERMIN.**, darunter klein: *Angebot anfragen* und die Telefonnummer aus kontakt.txt, darüber das Logo aus logo.svg |

---

## B. Hintergrund-Loop für die Website, 8 Sekunden

Für den ersten Bildschirm der Website, stumm, hinter dem Leitsatz. Ohne Menschen, ohne Schnitt, damit der Loop nicht ablenkt.

```
A seamless 8-second looping shot for a website background. Interior of a freshly painted, empty apartment stairwell in a plain post-war German building: clean white walls, grey stone steps, a wooden handrail, a tall window. Soft morning daylight moves very slowly across the white wall as if a thin cloud passes. The camera is completely static. Nearly monochrome: desaturated warm greys, clean whites, deep soft shadows; the only colour is a short strip of deep petrol-blue masking tape (#0E5463) still on the edge of one step. Fine film grain, 35mm look, 24 fps, 16:9. Nothing else moves. The last frame matches the first exactly so it loops without a visible jump. Keep the left 60 percent of the frame calm and evenly lit, with no strong detail, so white or dark text can sit on top. No people, no text, no logos, no sound.
```

Negativprompt wie bei A, zusätzlich: `camera movement, zoom, cuts, flicker, sudden light change`.

**Technik für die Website:** als MP4 (H.264) und WebM exportieren, unter 3 MB, 1920 × 1080, eingebunden mit `autoplay muted loop playsinline`. Für Besucher, die in ihrem System „Bewegung reduzieren“ eingestellt haben, zeigt die Seite stattdessen ein Standbild aus dem Video. Hallmarks Prüfung verlangt das, und der Text muss auf dem Video weiterhin gut lesbar bleiben.
