# Prompt: Website für ein Nagelstudio (moderne, helle Farben)

Diesen Prompt kannst du komplett in Claude, ChatGPT, v0, Lovable, Bolt oder einen anderen KI-Website-Builder kopieren. Alles in `[eckigen Klammern]` durch deine echten Daten ersetzen.

---

## Der Prompt (zum Kopieren)

```text
Erstelle eine moderne, hochwertige One-Page-Website (mit separaten Unterseiten für Impressum und Datenschutz) für ein Nagelstudio. Die Seite soll hell, luftig, feminin-elegant und premium wirken – wie ein Beauty-Label, nicht wie ein Billig-Salon.

## 1. Eckdaten
- Name des Studios: [Glossé Nail Studio]
- Ort: [Musterstraße 12, 10115 Berlin]
- Telefon / WhatsApp: [+49 30 1234567]
- E-Mail: [hallo@glosse-nails.de]
- Instagram: [@glosse.nails]
- Öffnungszeiten: [Di–Fr 10–19 Uhr, Sa 10–16 Uhr, So & Mo geschlossen]
- Online-Buchung: [Link zu Treatwell / Planity / Calendly / Shore – oder eigenes Anfrageformular]
- Sprache: Deutsch, Ansprache „du“, warm, kurz, selbstbewusst. Keine Floskeln.

## 2. Zielgruppe & Ziel
- Frauen (und Männer) von 18–45, stilbewusst, Instagram-affin, aus der Umgebung.
- Hauptziel der Seite: Termin buchen. Zweites Ziel: Vertrauen (Hygiene, Qualität, echte Arbeiten zeigen).
- Der Button „Termin buchen“ muss auf jeder Bildschirmhöhe in max. einem Klick erreichbar sein (sticky Header-Button + mobile Sticky-Bar unten).

## 3. Design-System
Farbpalette (hell, pastellig, modern) – als CSS-Variablen anlegen:
- Hintergrund Creme:        #FBF6F2  (Hauptfläche, exakt dieser Wert – das Hero-Video hat diesen Hintergrund)
- Fläche Weiß:              #FFFFFF
- Blush (Primär):           #F2A3B3
- Blush dunkel (Text/Links):#B4566E  (Kontrast auf Creme ≥ 4.5:1)
- Lavendel:                 #B7A4F0
- Milky Nude:               #E9BFA2
- Koralle:                  #FF8E7E
- Salbei/Mint:              #9FD4C0
- Text:                     #2B2024  (warmes Fast-Schwarz, kein reines Schwarz)
- Text gedämpft:            #75656B
- Linien:                   #EFE3DD
Akzentfarben sparsam einsetzen: Flächen überwiegend Creme/Weiß, Farbe kommt über Bilder, Lack-Swatches und kleine Details.

Typografie (Google Fonts, selbst hosten wegen DSGVO):
- Überschriften: „Fraunces“ (Serif, leicht verspielt, optisch groß, Gewicht 400–600, kursive Variante für einzelne Akzentwörter)
- Fließtext/UI: „Manrope“ (400/500/700)
- H1 fluid: clamp(2.8rem, 7vw, 6.5rem), enge Laufweite (-0.02em), Zeilenhöhe 1.0
- Fließtext 1.0625rem, Zeilenhöhe 1.6, max. 65 Zeichen Breite

Formen & Stil:
- Großzügiger Weißraum, Raster 12 Spalten, max. Breite 1240px, Seitenabstand 16px mobil / 32px Desktop
- Abgerundete Ecken 20–28px, Buttons als Pill (vollständig rund)
- Weiche, warme Schatten (z. B. 0 20px 40px -20px rgba(180,86,110,.25)), keine harten Kanten
- Leichte Glasflächen (backdrop-filter: blur) für Header und Karten über dem Video
- Kleine Glitzer-/Glanz-Details (4-zackige Sterne als SVG) sparsam als Ornament
- Icons: feine Linien-Icons (Lucide/Phosphor), 1.5px Strichstärke

## 4. Aufbau der Seite (Reihenfolge)

1. Header (sticky, transparent → beim Scrollen Glas-Hintergrund)
   Logo-Wortmarke links, Navigation (Leistungen, Preise, Galerie, Studio, Kontakt), rechts Pill-Button „Termin buchen“. Mobil: Burger-Menü als Vollbild-Overlay.

2. Hero mit Scroll-Video (WICHTIGSTES ELEMENT)
   - Vollflächiges Video (lack-hero-1920x1080.mp4, auf Mobil lack-hero-1080x1920.mp4) in einem „sticky“ Container, der ca. 300–350vh hoch ist.
   - Das Video spielt NICHT automatisch ab, sondern wird an die Scroll-Position gekoppelt (video.currentTime = Scroll-Fortschritt × Videodauer, per requestAnimationFrame weich interpoliert).
   - Inhalt des Videos: Nagellackflaschen schweben, die Kappen drehen sich ab, die Flaschen kippen und der Lack fließt nach unten aus dem Bild.
   - Text-Ebenen über dem Video, abhängig vom Fortschritt:
     0–30 %: H1 „Nägel, die man *ansieht*.“ + Subline „Maniküre, Gel & Nail Art in [Berlin-Mitte]“ + Buttons „Termin buchen“ / „Preise ansehen“
     35–70 %: großes Statement „Wir kippen Farbe in deinen Alltag.“
     75–100 %: Hinweis „Scroll weiter – die Farbe fließt mit“
   - Am Ende des Videos laufen Lack-Tropfen (SVG, in den 5 Lackfarben) über die Kante in den nächsten Abschnitt – die Tropfen wachsen mit dem Scrollen nach unten (scroll-gekoppelte Höhe/scaleY), sodass es wirkt, als fließe der Lack aus dem Video in die Seite.
   - Fallbacks: Poster-Bild (lack-hero-*-poster.jpg) bis das Video geladen ist; bei prefers-reduced-motion kein Scroll-Scrubbing, sondern nur das Poster + normaler Hero.
   - Video: muted, playsinline, preload="auto", kein Ton, keine Controls.

3. Vertrauens-Leiste
   4 kurze Punkte mit Icon: „Sterile Instrumente“, „Vegane & HEMA-freie Produkte“, „Termine auch abends“, „4,9 ★ bei 300+ Bewertungen“.

4. Leistungen & Preise
   Karten-Raster (3 Spalten Desktop, 1 Spalte mobil), jede Karte mit Farbpunkt in einer Lackfarbe, Titel, Kurzbeschreibung, Dauer, Preis „ab“:
   - Klassische Maniküre – 45 Min – ab 35 €
   - Shellac / Gel-Lack – 60 Min – ab 45 €
   - Neumodellage Gel – 120 Min – ab 75 €
   - Auffüllen – 90 Min – ab 55 €
   - Nail Art (pro Nagel) – ab 3 €
   - Pediküre mit Lack – 60 Min – ab 49 €
   - Ablösen & Pflege – 30 Min – ab 20 €
   Unter jeder Karte ein Link „Buchen“. Darunter Hinweis: „Preise inkl. MwSt. Nail Art nach Aufwand.“

5. Farb-Swatches / Saison-Kollektion
   Horizontal scrollbare Reihe von Lack-Swatches (runde Farbtupfer mit Glanz-Highlight), Name der Farbe + Hex, z. B. „Blush Hour“, „Lavender Haze“, „Milky Latte“, „Coral Crush“, „Sage Dew“. Beim Hover hebt sich der Swatch leicht an.

6. Galerie
   Masonry-Raster mit 8–12 echten Fotos von Nageldesigns (quadratisch und hochformatig gemischt), sanftes Einblenden beim Scrollen, Klick öffnet Lightbox. Button „Mehr auf Instagram“.

7. Über das Studio / Team
   Zweispaltig: links helles Studiofoto, rechts kurzer Text (3–4 Sätze) + 2–3 Team-Profile (rundes Foto, Name, Spezialgebiet).

8. Hygiene & Qualität
   Kurzer Abschnitt mit 3 Punkten: Instrumente im Sterilisator, Einwegfeilen, Lüftung/Absaugung an jedem Platz.

9. Bewertungen
   Slider/Karussell mit 5–6 Google-Bewertungen (Sterne, Zitat, Vorname, Datum). Durchschnittswert prominent.

10. Gutscheine
    Farbige Band-Sektion (Blush-Verlauf) „Verschenk Glanz“ – Gutscheine im Studio oder per E-Mail, Button „Gutschein anfragen“.

11. FAQ (Akkordeon)
    Wie lange hält Gel? Kann ich mit Naturnägeln kommen? Was, wenn ein Nagel abbricht? Wie storniere ich? Ab welchem Alter? Zahlung mit Karte?

12. Kontakt & Anfahrt
    Adresse, Öffnungszeiten als Tabelle, Telefon (tel:-Link), WhatsApp-Button, Karte als Klick-zum-Laden (DSGVO: Google Maps erst nach Einwilligung laden, vorher statisches Bild).
    Optional: Terminanfrage-Formular (Name, Telefon, Wunschleistung, Wunschtermin, Nachricht, Datenschutz-Checkbox).

13. Footer
    Logo, Kurzinfo, Social Icons, Links zu Impressum, Datenschutz, AGB/Stornobedingungen. Copyright.

## 5. Animationen & Interaktion
- Scroll-Video wie oben beschrieben (Herzstück).
- Elemente blenden beim Scrollen weich ein (opacity + translateY 16px, 500ms, ease-out), gestaffelt 60ms.
- Buttons: beim Hover leicht heller + minimaler Lift, beim Klick scale(0.97).
- Keine Autoplay-Slider, keine blinkenden Effekte, kein Parallax-Overkill.
- prefers-reduced-motion respektieren: alle Animationen aus, Video durch Poster ersetzen.

## 6. Technik
- Reines HTML, CSS und Vanilla-JavaScript (oder Astro/Next.js, falls gewünscht) – kein schweres Framework für eine Onepager-Seite.
- Mobile-first, getestet auf 360px, 390px, 768px, 1280px, 1920px. Kein horizontales Scrollen.
- Bilder als WebP/AVIF mit srcset und loading="lazy" (außer Hero).
- Video: H.264 MP4 mit dichten Keyframes (für flüssiges Scrubben), ca. 3 MB; Hochformat-Version für Handys per JavaScript wählen (matchMedia).
- Lighthouse-Ziel: Performance ≥ 90, Accessibility ≥ 95, SEO 100.

## 7. Barrierefreiheit
- Semantisches HTML (header, nav, main, section mit Überschriften, footer)
- Kontrast mind. WCAG AA; Fokus-Ringe sichtbar (2px Blush dunkel)
- Video ist rein dekorativ: aria-hidden="true"; alle Infos stehen auch als Text da
- Formularfelder mit Labels, Fehlermeldungen im Klartext

## 8. SEO & Local
- Title: „[Glossé Nail Studio] – Nagelstudio in [Berlin-Mitte] | Gel, Shellac & Nail Art“
- Meta-Description (max. 155 Zeichen), Open-Graph-Bild
- Schema.org JSON-LD vom Typ „NailSalon“ mit Adresse, Öffnungszeiten, Telefon, Preisspanne, Bewertung
- Überschriften mit lokalen Keywords („Nagelstudio [Stadtteil]“), aber natürlich formuliert

## 9. Rechtliches (Deutschland)
- Impressum- und Datenschutz-Seite (Platzhaltertext, als solcher markiert)
- Cookie-Banner nur, wenn externe Dienste geladen werden; Schriften lokal hosten
- Keine Google-Maps/Instagram-Einbettung ohne Einwilligung

## 10. Lieferung
- Vollständiger, lauffähiger Code (index.html, styles.css, script.js, /assets)
- Alle Texte fertig ausformuliert auf Deutsch (keine Lorem-Ipsum-Blöcke)
- Bild-Platzhalter mit klaren Dateinamen (z. B. galerie-01.webp) und Alt-Texten
- Kurze Anleitung, wie man Texte, Preise, Farben und Video austauscht
```

---

## Video einbinden (Scroll-Effekt)

Die fertigen Videos liegen in [`assets/`](assets/):

| Datei | Verwendung |
|---|---|
| `lack-hero-1920x1080.mp4` | Desktop / Tablet quer |
| `lack-hero-1080x1920.mp4` | Smartphone hoch |
| `lack-hero-*-poster.jpg` | Standbild, solange das Video lädt |

Der Kern des Effekts (vollständig umgesetzt in [`index.html`](index.html)):

```html
<section class="pour" style="height: 340vh">
  <div style="position: sticky; top: 0; height: 100vh; overflow: hidden">
    <video id="pour" muted playsinline preload="auto" aria-hidden="true"
           poster="assets/lack-hero-1920x1080-poster.jpg"
           style="width: 100%; height: 100%; object-fit: cover"></video>
  </div>
</section>

<script>
  const v = document.getElementById('pour');
  const portrait = matchMedia('(max-aspect-ratio: 4/5)').matches;
  v.src = portrait ? 'assets/lack-hero-1080x1920.mp4' : 'assets/lack-hero-1920x1080.mp4';
  const sec = v.closest('.pour');
  let target = 0, current = 0;
  addEventListener('scroll', () => {
    const r = sec.getBoundingClientRect();
    target = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  }, { passive: true });
  (function tick() {
    current += (target - current) * 0.15;               // weich nachziehen
    if (v.duration) v.currentTime = current * (v.duration - 0.05);
    requestAnimationFrame(tick);
  })();
</script>
```

Der Hintergrund des Videos ist exakt `#FBF6F2` – gib dem Abschnitt dieselbe Farbe, dann gibt es keine sichtbare Kante.

---

## Bonus: Prompts für ein fotorealistisches KI-Video

Das mitgelieferte Video ist per Code gerendert (sauber, leicht, passt exakt zur Seite). Wenn du zusätzlich eine fotorealistische Version willst, nimm einen KI-Video-Generator (Sora, Veo, Kling, Runway Gen-4, Luma). Englische Prompts funktionieren dort am besten.

**Variante A – eine durchgehende Einstellung (16:9, 8–10 s):**

```text
Ultra-clean luxury beauty commercial, 16:9, static camera, soft diffused studio light, seamless warm cream background (#FBF6F2), pastel color palette. Five glossy glass nail polish bottles in blush pink, lavender, milky nude, coral and sage green float weightlessly in mid-air, gently bobbing. Their rose-gold and white caps slowly unscrew and drift upward out of frame, revealing the brushes. The bottles then tilt over in a slow, elegant, staggered motion and thick, glossy, viscous nail polish pours out in smooth ribbons, falling straight down and flowing out of the bottom of the frame. Liquid is high-gloss with bright specular highlights, realistic viscosity, no splashes. Shallow depth of field, one bottle in the background slightly out of focus. Minimal, airy, premium, Apple-like product aesthetic. No text, no hands, no logos.
```

**Variante B – Hochformat für Handy (9:16):** denselben Prompt nehmen und `16:9` durch `9:16, vertical composition, bottles arranged in two staggered rows` ersetzen.

**Tipps für den Scroll-Effekt mit KI-Videos:**
- Kamera unbedingt **statisch** lassen („static camera, locked-off shot“) – sonst ruckelt es beim Scrubben.
- Den **Hintergrund-Farbwert** in den Prompt schreiben, damit das Video nahtlos in die Seite übergeht. Notfalls im Schnittprogramm nachfärben.
- Danach mit dichten Keyframes neu kodieren, sonst springt das Video beim Scrollen:

```bash
ffmpeg -i ki-video.mp4 -c:v libx264 -crf 22 -pix_fmt yuv420p -g 3 -bf 0 -movflags +faststart -an lack-hero-1920x1080.mp4
```
