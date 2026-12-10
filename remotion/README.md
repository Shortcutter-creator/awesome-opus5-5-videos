# Remotion components

React components for [Remotion](https://www.remotion.dev/) videos in portrait format (1080×1920): animated backgrounds, illustrations, figures and a thumbnail system. Code comments and names are in German.

These files are a partial copy of a larger project. They don't build on their own yet, because some of the files they import are missing (see below).

## `hintergruende/`: backgrounds and stages

Full-screen backgrounds. Each takes `t` (the current second) plus optional `farbe`, `farbe2` and `dichte` props (main color, second color, density).

| File | Components |
|---|---|
| `papiere.tsx` | `HgPapier` (grid paper), `HgKaro` (squared paper), `HgLiniert` (lined notepad), `HgPunktraster` (dot grid with a wave), `HgBlaupause` (blueprint with scan band). Also exports the shared props type `HgP`. |
| `buehnen.tsx` | `HgVerlauf` (drifting gradient), `HgSpotlight` (spotlight with dust), `HgVignette` and `HgFilmkorn` (overlays), `HgStreifen` (moving diagonal stripes) |
| `welten.tsx` | `HgHimmel` (sky with clouds), `HgNachthimmel` (night sky, moon, shooting star), `HgKreidetafel` (chalkboard), `HgKorkwand` (cork board with notes), `HgSchreibtisch` (desk from above) |

## `kanal/`: illustrations, figures and covers

Icons take `size`, an optional `glow` (an X-ray style version) and `style`.

| File | Contents |
|---|---|
| `icons_h02.tsx` | Accordion, wine bottle with flag label, music note, speaker, Eiffel Tower (draws itself), ear, bread, bell, shopping cart, thought bubble |
| `icons_h03.tsx` | Dress on a hanger, price tag, brain, TV, phone |
| `icons_h04.tsx` | Drink can, soda bottle, mouth, wine glass with fill level, blister pack, headphones |
| `icons_h05.tsx` | Flyer with crossed-out prices, gavel, anchor, prize wheel, price label, menu, sale badge, head and shoulders, magnifier |
| `icons_h06.tsx` | Coffee cup with label, star, fries, phone, bottle |
| `icons_h07.tsx` | Parcel, shirt, U-turn arrow, arrow, cash register, door, truck, magnifier, shelf, seal, calendar, key, coin, padlock, thought cloud |
| `Figuren91.tsx` | Three figure concepts sharing one interface: a showman caricature, a game host with a microphone, a hooded figure lit red and blue |
| `Figur92.tsx` | `FigDenker`: the hooded figure with a `kinn` prop that moves the hand to the chin |
| `CoverNeu.tsx` | Thumbnail system with three styles (A "contradiction", B "reaction", C "X-ray tear") and building blocks: text block, stamp, arrow, hand-drawn circle, cartoon face with emotions (`DuKopf`), price tag, tear window, glowing question mark |

## Missing files

The components import these files, which were not uploaded:

- `_basis` (used by `hintergruende/`): `AKZENT`, `C`, `HELL`, `MONO`, `mix`, `zufall`
- `basis/lib` (used by `kanal/`): `C` (colors), `HEAD` and `MONO` (fonts)
- `basis/theme` (used by `CoverNeu.tsx`): `THEME.kanal.name`
- `kanal/icons.tsx`, `icons_h08`, `icons_h09`, `icons_h10`, `icons_h11`, `icons_h14`, `icons_h26`, `icons_h31` and `icons_h91` (the last one provides `Knopf`, `ROT` and `BLAU` for the figures)

`hintergruende/` imports `../_basis`, so `_basis` belongs one level above it. `kanal/` imports `../../basis/lib`, so `basis/` belongs two levels above it.
