# Sound effects

Sounds for the videos and animations. The descriptions are guessed from the file names.

## Music

| File | Length | Format |
|---|---|---|
| `bett_loop.mp3` | 3:41 | MP3, stereo, 48 kHz. Background loop |

## Effects

All effects are mono WAV files at 48 kHz.

| File | Length | Description |
|---|---|---|
| `shepard_fall.wav` | 4.0 s | Shepard-tone fall |
| `synth_fall.wav` | 4.0 s | Falling synth sweep |
| `kalimba.wav` | 3.0 s | Kalimba note |
| `kalimba_ring.wav` | 3.0 s | Kalimba with a long ring |
| `kalimba_soft.wav` | 3.0 s | Soft kalimba |
| `flange_air.wav` | 3.0 s | Air noise with a flanger |
| `air_fall.wav` | 2.1 s | Falling air whoosh |
| `sub_sink.wav` | 1.8 s | Sinking sub-bass hit |
| `tape.wav` | 1.6 s | Tape stop |
| `roll.wav` | 1.3 s | Roll |
| `swell_sting.wav` | 1.3 s | Swell into a sting |
| `air_gate.wav` | 1.2 s | Gated air noise |
| `sweep_hit.wav` | 1.1 s | Sweep into a hit |
| `chop.wav` | 1.0 s | Chop |
| `nblips.wav` | 1.0 s | Series of blips |
| `chirp_hum.wav` | 1.0 s | Chirp with a hum |
| `zap_bloom.wav` | 1.0 s | Zap that blooms out |
| `taps_tone.wav` | 0.95 s | Taps with a tone |
| `nblips_hi.wav` | 0.85 s | High blips |

## Short sounds

Mono WAV files at 48 kHz, about 1 to 2.4 seconds each. The names give no hint of how they sound.

| File | Length |
|---|---|
| `m0.wav` | 1.95 s |
| `m1.wav` | 1.4 s |
| `m2.wav` | 1.65 s |
| `m3.wav` | 1.15 s |
| `m4.wav` | 2.4 s |
| `quick.wav` | 1.0 s |
| `standard.wav` | 1.45 s |
| `soft_1.wav` | 1.5 s |
| `soft_2.wav` | 1.75 s |
| `bright.wav` | 1.25 s |
| `low.wav` | 1.15 s |
| `ref.wav` | 1.45 s |
| `tick.wav` | 1.25 s |
| `blip.wav` | 1.5 s |
| `double.wav` | 1.6 s |
| `glass.wav` | 1.45 s |

`soft_1.wav` and `soft_2.wav` were both uploaded as `soft.wav` but are different files.

## Impacts and air

Mono WAV files at 48 kHz.

| File | Length | Description |
|---|---|---|
| `808.wav` | 2.05 s | 808 bass hit |
| `deep.wav` | 2.05 s | Deep hit |
| `gritty.wav` | 2.15 s | Gritty hit |
| `long.wav` | 2.1 s | Long hit |
| `pro.wav` | 2.1 s | Hit, "pro" variant |
| `punch.wav` | 1.0 s | Punch |
| `reverse.wav` | 1.5 s | Reversed sound |
| `thump.wav` | 1.05 s | Thump |
| `thump_airy.wav` | 0.9 s | Airy thump |
| `thump_deep.wav` | 1.35 s | Deep thump |
| `swell.wav` | 1.35 s | Swell |
| `cape.wav` | 1.35 s | Cape flap |
| `gust.wav` | 1.9 s | Wind gust |
| `jet.wav` | 1.65 s | Jet fly-by |

## UI clicks (`clicks/`)

Very short mono WAV files at 48 kHz for buttons, typing and taps. There are five click types with three variants each. Pick a variant at random on every play so repeated clicks don't sound mechanical.

| Type | Files | Length |
|---|---|---|
| Snap | `snap.wav`, `snap2.wav`, `snap3.wav` | 62 ms |
| Tink | `tink.wav`, `tink2.wav`, `tink3.wav` | 69 ms |
| Soft | `soft.wav`, `soft2.wav`, `soft3.wav` | 94 ms |
| Thock | `thock.wav`, `thock2.wav`, `thock3.wav` | 103 ms |
| Double | `double.wav`, `double2.wav`, `double3.wav` | 103 ms |

`clicks/double.wav` and `clicks/soft.wav` are different files from `double.wav`, `soft_1.wav` and `soft_2.wav` in the main folder.

```js
const thock = ['', '2', '3'].map(n => new Audio(`sfx/clicks/thock${n}.wav`));
function click() {
  const a = thock[Math.floor(Math.random() * thock.length)];
  a.currentTime = 0;
  a.play();
}
```

## Short hits (`hits/`)

Short mono WAV files at 48 kHz. There are four types with three variants each, plus one rumble. Pick a variant at random, as with the clicks.

| Type | Files | Length |
|---|---|---|
| Punch | `punch.wav`, `punch2.wav`, `punch3.wav` | 0.28 s |
| Sub | `sub.wav`, `sub2.wav`, `sub3.wav` | 0.29 s |
| Kick | `kick.wav`, `kick2.wav`, `kick3.wav` | 0.32 s |
| Air | `air.wav`, `air2.wav`, `air3.wav` | 0.55 s |
| Rumble | `rumble.wav` | 1.4 s |

`hits/punch.wav` is a different file from `punch.wav` in the main folder.

## Pops (`pops/`)

Short, playful mono WAV files at 48 kHz. There are five types with three variants each.

| Type | Files | Length |
|---|---|---|
| Tiny | `tiny.wav`, `tiny2.wav`, `tiny3.wav` | 0.14 s |
| Plink | `plink.wav`, `plink2.wav`, `plink3.wav` | 0.25 s |
| Bubble | `bubble.wav`, `bubble2.wav`, `bubble3.wav` | 0.25–0.29 s |
| Drop | `drop.wav`, `drop2.wav`, `drop3.wav` | 0.30–0.33 s |
| Bloop | `bloop.wav`, `bloop2.wav`, `bloop3.wav` | 0.35–0.39 s |

## Ticks (`ticks/`)

Extremely short mono WAV files at 48 kHz for sliders, dials, scroll steps and toggles. There are five types with three variants each.

| Type | Files | Length |
|---|---|---|
| High | `high.wav`, `high2.wav`, `high3.wav` | 47 ms |
| Ping | `ping.wav`, `ping2.wav`, `ping3.wav` | 50 ms |
| Air | `air.wav`, `air2.wav`, `air3.wav` | 75 ms |
| Detent | `detent.wav`, `detent2.wav`, `detent3.wav` | 84 ms |
| Mid | `mid.wav`, `mid2.wav`, `mid3.wav` | 90 ms |

`ticks/air.wav` is a different file from `hits/air.wav`.

These sounds can fire many times per second, for example while dragging a slider. Use the Web Audio API so overlapping plays don't cut each other off:

```js
const ctx = new AudioContext();
const buffers = await Promise.all(['', '2', '3'].map(n =>
  fetch(`sfx/ticks/detent${n}.wav`).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b))));
function tick() {
  const src = ctx.createBufferSource();
  src.buffer = buffers[Math.floor(Math.random() * buffers.length)];
  src.connect(ctx.destination);
  src.start();
}
```

## Chimes (`chimes/`)

Short melodic mono WAV files at 48 kHz for success states, notifications and rewards. There are seven types with three variants each, plus one extra file.

| Type | Files | Length |
|---|---|---|
| Mid wood | `mid_wood.wav`, `mid_wood2.wav`, `mid_wood3.wav` | 0.32 s |
| Celesta | `celesta.wav`, `celesta2.wav`, `celesta3.wav` | 0.40–0.41 s |
| Glockenspiel | `glock.wav`, `glock2.wav`, `glock3.wav` | 0.41–0.45 s |
| Mid tine | `mid_tine.wav`, `mid_tine2.wav`, `mid_tine3.wav` | 0.43 s |
| Flourish | `flourish.wav`, `flourish2.wav`, `flourish3.wav` | 0.49–0.53 s |
| Pluck | `pluck.wav`, `pluck2.wav`, `pluck3.wav` | 0.49–0.52 s |
| Marimba | `marimba.wav`, `marimba2.wav`, `marimba3.wav` | 0.56–0.61 s |
| Up | `up4.wav` | 0.75 s |

`up4.wav` is the only file of its type. It is about twice as long as `sweeps/up.wav` to `sweeps/up3.wav`, so it is probably not part of that set.

## Numbered set (`numbered/`)

Short mono WAV files at 48 kHz, uploaded with numbers as names. There are five types (0 to 4) with three variants each. The first digit is the type. A second digit of 2 or 3 marks the variant, and the single digit is the first variant. The names don't say what the sounds are.

| Type | Files | Length |
|---|---|---|
| 0 | `0.wav`, `02.wav`, `03.wav` | 200 ms |
| 1 | `1.wav`, `12.wav`, `13.wav` | 150 ms |
| 2 | `2.wav`, `22.wav`, `23.wav` | 250 ms |
| 3 | `3.wav`, `32.wav`, `33.wav` | 160 ms |
| 4 | `4.wav`, `42.wav`, `43.wav` | 220 ms |

## Sweeps (`sweeps/`)

Short mono WAV files at 48 kHz that move up or down in pitch, judging by their names. Use them for opening and closing, showing and hiding, or expanding and collapsing. There are five types with three variants each.

| Type | Files | Length |
|---|---|---|
| Down | `down.wav`, `down2.wav`, `down3.wav` | 0.29 s |
| Up | `up.wav`, `up2.wav`, `up3.wav` | 0.34–0.35 s |
| Up, high | `up_hi.wav`, `up_hi2.wav`, `up_hi3.wav` | 0.34–0.36 s |
| Down, warm | `down_warm.wav`, `down_warm2.wav`, `down_warm3.wav` | 0.37–0.38 s |
| Arc | `arc.wav`, `arc2.wav`, `arc3.wav` | 0.44–0.46 s |

Pair an up sound with a down sound, for example `up` when a panel opens and `down` when it closes.

## Keyboard (`keys/`)

Mono WAV files at 48 kHz named after mechanical keyboard switch sounds. Use them for typing animations. There are four types with three variants each.

| Type | Files | Length |
|---|---|---|
| Lubed | `lubed.wav`, `lubed2.wav`, `lubed3.wav` | 0.42–0.43 s |
| Medium | `medium.wav`, `medium2.wav`, `medium3.wav` | 0.43–0.50 s |
| Thock | `thock.wav`, `thock2.wav`, `thock3.wav` | 0.45 s |
| Thock, space bar | `thock_space.wav`, `thock_space2.wav`, `thock_space3.wav` | 0.39 s |

`keys/thock*.wav` are different files from `clicks/thock*.wav`. The `keys/` files are about four times as long.

## Foley (`foley/`)

Mono WAV files at 48 kHz of everyday objects and mouth sounds, judging by their names.

| Type | Files | Length |
|---|---|---|
| Floss lid | `floss_lid.wav`, `floss_lid2.wav`, `floss_lid3.wav` | 0.13 s |
| Domino | `domino.wav`, `domino2.wav`, `domino3.wav` | 0.14 s |
| Bamboo tok | `bamboo_tok.wav`, `bamboo_tok2.wav`, `bamboo_tok3.wav` | 0.17 s |
| Switch flip | `switch_flip.wav`, `switch_flip2.wav`, `switch_flip3.wav` | 0.19 s |
| Lip pop | `lip_pop.wav`, `lip_pop2.wav`, `lip_pop3.wav` | 0.22 s |
| Mouth plop | `mouth_plop.wav`, `mouth_plop2.wav`, `mouth_plop3.wav` | 0.26–0.28 s |
| Finger tap on a phone | `finger_phone.wav`, `finger_phone2.wav`, `finger_phone3.wav` | 0.33 s |
| Finger tap on wood | `finger_wood.wav`, `finger_wood2.wav`, `finger_wood3.wav` | 0.34 s |
| Fingertip on a book | `fingertip_book.wav`, `fingertip_book2.wav`, `fingertip_book3.wav` | 0.38 s |
| Bamboo swish | `bamboo_swish.wav`, `bamboo_swish2.wav`, `bamboo_swish3.wav` | 0.48 s |
| Small bell | `small_bell.wav` | 1.66 s |

## Glitch (`glitch/`)

Mono WAV files at 48 kHz for digital glitches, data effects and error states, judging by their names. There are five types with three variants each, plus two single files.

| Type | Files | Length |
|---|---|---|
| Mid | `mid.wav`, `mid2.wav`, `mid3.wav` | 0.25 s |
| Hit | `hit.wav`, `hit2.wav`, `hit3.wav` | 0.34 s |
| Data | `data.wav`, `data2.wav`, `data3.wav` | 0.49 s |
| Crush | `crush.wav`, `crush2.wav`, `crush3.wav` | 0.54 s |
| Scramble | `scramble.wav`, `scramble2.wav`, `scramble3.wav` | 0.59 s |
| Stutter | `stutter.wav` | 0.64 s |
| Dropout | `dropout.wav` | 0.74 s |

`glitch/mid*.wav` are different files from `ticks/mid*.wav`.

## Misc (`misc/`)

Mono WAV files at 48 kHz that don't clearly belong to another set. Several share a name with a different file elsewhere in `sfx/`.

| Type | Files | Length |
|---|---|---|
| Chirp | `chirp.wav`, `chirp2.wav`, `chirp3.wav` | 0.41 s |
| Short | `short.wav` | 0.67 s |
| Air | `air.wav` | 0.85 s |
| Burst | `burst.wav` | 0.87 s |
| Rumble | `rumble.wav` | 0.99 s |
| Swell | `swell.wav` | 1.12 s |
| Deep | `deep.wav` | 1.31 s |

`misc/swell.wav`, `misc/deep.wav`, `misc/rumble.wav` and `misc/air.wav` are different files from `swell.wav`, `deep.wav`, `hits/rumble.wav`, `hits/air.wav` and `ticks/air.wav`.

## Taps (`taps/`)

Short mono WAV files at 48 kHz for taps, knocks and button presses. There are five types with three variants each.

| Type | Files | Length |
|---|---|---|
| Knock | `knock.wav`, `knock2.wav`, `knock3.wav` | 152 ms |
| Double | `double.wav`, `double2.wav`, `double3.wav` | 165 ms |
| Airy | `airy.wav`, `airy2.wav`, `airy3.wav` | 170 ms |
| Round | `round.wav`, `round2.wav`, `round3.wav` | 172 ms |
| Deep | `deep.wav`, `deep2.wav`, `deep3.wav` | 176 ms |

`taps/double*.wav` and `taps/deep.wav` are different files from the ones with the same names in `sfx/`, `clicks/` and `misc/`.

## Risers (`risers/`)

Mono WAV files at 48 kHz for building tension before a reveal or a cut, judging by their names. These are single files without variants.

| File | Length |
|---|---|
| `snatch.wav` | 0.64 s |
| `dark.wav` | 0.95 s |
| `rush.wav` | 1.76 s |
| `build.wav` | 1.76 s |
| `swell.wav` | 2.2 s |
| `air.wav` | 2.4 s |
| `tension.wav` | 2.8 s |
| `shepard.wav` | 3.71 s |

`risers/air.wav` and `risers/swell.wav` are different files from the ones with the same names in `sfx/`, `hits/`, `ticks/` and `misc/`.

To land a riser on a cut, start it early by its own length: `fx.play()` at `cutTime - duration`.

## Dings (`dings/`)

Short mono WAV files at 48 kHz. There are five pitches with three variants each. The number in the name is the pitch in Hz, and a trailing 2 or 3 marks the variant: `ding_1930.wav`, `ding_19302.wav`, `ding_19303.wav`. The five pitches are a semitone apart, so you can play them in order as a rising scale, for example for combo counters or progress steps.

| Pitch | Files | Length |
|---|---|---|
| 1822 Hz | `ding_1822.wav`, `ding_18222.wav`, `ding_18223.wav` | 0.26 s |
| 1930 Hz | `ding_1930.wav`, `ding_19302.wav`, `ding_19303.wav` | 0.27 s |
| 2045 Hz | `ding_2045.wav`, `ding_20452.wav`, `ding_20453.wav` | 0.36 s |
| 2167 Hz | `ding_2167.wav`, `ding_21672.wav`, `ding_21673.wav` | 0.30 s |
| 2296 Hz | `ding_2296.wav`, `ding_22962.wav`, `ding_22963.wav` | 0.26 s |

A frequency check confirms the pitch in each name. In the `ding_2045` files the octave below (1022 Hz) is louder than 2045 Hz.

## Blips (`blips/`)

Very short mono WAV files at 48 kHz for UI feedback. There are six types with three variants each.

| Type | Files | Length |
|---|---|---|
| Tink | `tink.wav`, `tink2.wav`, `tink3.wav` | 84–93 ms |
| Thup | `thup.wav`, `thup2.wav`, `thup3.wav` | 99–105 ms |
| Boop | `boop.wav`, `boop2.wav`, `boop3.wav` | 114–120 ms |
| Bloop | `bloop.wav`, `bloop2.wav`, `bloop3.wav` | 118–123 ms |
| Double | `double.wav`, `double2.wav`, `double3.wav` | 151–158 ms |
| Chirp | `chirp.wav`, `chirp2.wav`, `chirp3.wav` | 162–163 ms |

Tink, double, bloop and chirp are different files from the ones with the same names in `clicks/`, `taps/`, `pops/`, `misc/` and `sfx/`.

## Camera shutters (`shutter/`)

Mono WAV files at 48 kHz named after camera shutter types. Use them for screenshots, photo moments and flash effects. There are five types with three variants each.

| Type | Files | Length |
|---|---|---|
| Snap | `snap.wav`, `snap2.wav`, `snap3.wav` | 0.13–0.14 s |
| Quick | `quick.wav`, `quick2.wav`, `quick3.wav` | 0.15–0.16 s |
| DSLR | `dslr.wav`, `dslr2.wav`, `dslr3.wav` | 0.21–0.24 s |
| Film | `film.wav`, `film2.wav`, `film3.wav` | 0.28–0.30 s |
| Mirror | `mirror.wav`, `mirror2.wav`, `mirror3.wav` | 0.32–0.33 s |

`shutter/snap*.wav` and `shutter/quick.wav` are different files from `clicks/snap*.wav` and `quick.wav`.

## Swipes (`swipes/`)

Mono WAV files at 48 kHz for swipes, slides and page turns, judging by their names.

| Type | Files | Length |
|---|---|---|
| Flick | `flick.wav`, `flick2.wav`, `flick3.wav` | 0.57–0.68 s |
| Cloth | `cloth.wav` | 0.68 s |
| Glide | `glide.wav` | 0.74 s |
| Paper | `paper.wav` | 0.77 s |
| Velvet | `velvet.wav` | 1.15 s |

## Typing (`typing/`)

Mono WAV files at 48 kHz of keyboard key presses, judging by their names. Use them for typing animations, picking a random file on every keystroke.

| Type | Files | Length |
|---|---|---|
| Light | `light.wav`, `light2.wav`, `light3.wav` | 0.15–0.16 s |
| Laptop | `laptop.wav`, `laptop2.wav`, `laptop3.wav` | 0.16–0.19 s |
| Clicky | `clicky.wav`, `clicky2.wav`, `clicky3.wav` | 0.19–0.21 s |
| Crisp | `crisp.wav`, `crisp2.wav`, `crisp3.wav` | 0.21–0.23 s |
| Thock | `thock.wav`, `thock2.wav`, `thock3.wav` | 0.29–0.34 s |
| Deep | `deep.wav`, `deep2.wav`, `deep3.wav` | 0.29–0.32 s |

`typing/thock*.wav` and `typing/deep*.wav` are different files from the ones with the same names in `keys/`, `clicks/`, `taps/`, `misc/` and `sfx/`.

## Buttons (`buttons/`)

Short mono WAV files at 48 kHz, 0.12 to 0.2 seconds each. The names don't say exactly what they are. Use them for button presses or steps through a flow. There are six types with three variants each.

| Type | Files | Length |
|---|---|---|
| Blip | `blip.wav`, `blip2.wav`, `blip3.wav` | 0.12 s |
| Soft | `soft.wav`, `soft2.wav`, `soft3.wav` | 0.17–0.18 s |
| Step | `step.wav`, `step2.wav`, `step3.wav` | 0.17–0.19 s |
| Wide | `wide.wav`, `wide2.wav`, `wide3.wav` | 0.19 s |
| Boop | `boop.wav`, `boop2.wav`, `boop3.wav` | 0.19 s |
| Fall | `fall.wav`, `fall2.wav`, `fall3.wav` | 0.20 s |

`buttons/soft*.wav`, `buttons/boop*.wav` and `buttons/blip.wav` are different files from the ones with the same names in `clicks/`, `blips/` and `sfx/`.

## Mouse clicks (`mouse/`)

Short mono WAV files at 48 kHz. The names (desk, plastic, double) suggest mouse clicks, for example for cursor animations in screen recordings. There are five types with three variants each.

| Type | Files | Length |
|---|---|---|
| Snap | `snap.wav`, `snap2.wav`, `snap3.wav` | 0.13–0.14 s |
| Plastic | `plastic.wav`, `plastic2.wav`, `plastic3.wav` | 0.15 s |
| Wood | `wood.wav`, `wood2.wav`, `wood3.wav` | 0.15–0.16 s |
| Double | `double.wav`, `double2.wav`, `double3.wav` | 0.16 s |
| Desk | `desk.wav`, `desk2.wav`, `desk3.wav` | 0.22–0.26 s |

`mouse/snap*.wav` and `mouse/double*.wav` are different files from the ones with the same names in `clicks/`, `shutter/`, `blips/`, `taps/` and `sfx/`.

## Knocks (`knocks/`)

Very short mono WAV files at 48 kHz of knocks and taps on different surfaces, judging by their names. There are five types with three variants each.

| Type | Files | Length |
|---|---|---|
| Knock | `knock.wav`, `knock2.wav`, `knock3.wav` | 86 ms |
| Finger | `finger.wav`, `finger2.wav`, `finger3.wav` | 90 ms |
| Glass | `glass.wav`, `glass2.wav`, `glass3.wav` | 98 ms |
| Soft | `soft.wav`, `soft2.wav`, `soft3.wav` | 98 ms |
| Double | `double.wav`, `double2.wav`, `double3.wav` | 118 ms |

`knocks/knock*`, `soft*`, `glass.wav` and `double*` are different files from the ones with the same names in `taps/`, `clicks/`, `buttons/`, `mouse/`, `blips/` and `sfx/`.

## Micro (`micro/`)

Extremely short mono WAV files at 48 kHz, 50 to 94 ms each, for subtle UI feedback.

| Type | Files | Length |
|---|---|---|
| Tick | `tick.wav`, `tick2.wav`, `tick3.wav` | 50–61 ms |
| Glass | `glass.wav`, `glass2.wav`, `glass3.wav` | 60–66 ms |
| Crackle | `crackle.wav`, `crackle2.wav`, `crackle3.wav` | 63–72 ms |
| Blip | `blip.wav`, `blip2.wav`, `blip3.wav` | 63–81 ms |
| Soft | `soft.wav`, `soft2.wav`, `soft3.wav` | 72–79 ms |
| Double | `double.wav`, `double2.wav`, `double3.wav` | 91–94 ms |

Most names here also exist in other folders with different files.

## Short ticks (`ticks-short/`)

The shortest sounds in `sfx/`, 32 to 55 ms each, as mono WAV files at 48 kHz. Detent, ping and air share their type names with `ticks/` but are different, shorter files. Use them for rapid feedback such as scrolling through a list or dragging a slider. There are five types with three variants each.

| Type | Files | Length |
|---|---|---|
| Soft | `soft.wav`, `soft2.wav`, `soft3.wav` | 32 ms |
| Detent | `detent.wav`, `detent2.wav`, `detent3.wav` | 36 ms |
| Ping | `ping.wav`, `ping2.wav`, `ping3.wav` | 39 ms |
| Glass | `glass.wav`, `glass2.wav`, `glass3.wav` | 44 ms |
| Air | `air.wav`, `air2.wav`, `air3.wav` | 55 ms |

## Whooshes (`whooshes/`)

Mono WAV files at 48 kHz, 0.65 to 1.7 seconds each. The names suggest whoosh and transition variants for cuts and scene changes. These are single files without variants.

| File | Length |
|---|---|
| `short.wav` | 0.65 s |
| `windy.wav` | 0.77 s |
| `swell.wav` | 0.81 s |
| `tonal.wav` | 0.81 s |
| `cymbal.wav` | 0.90 s |
| `dark.wav` | 0.92 s |
| `gritty.wav` | 0.93 s |
| `reverse.wav` | 1.06 s |
| `long.wav` | 1.12 s |
| `breath.wav` | 1.24 s |
| `ring.wav` | 1.68 s |

Short, swell, dark, gritty, reverse and long are different files from the ones with the same names in `sfx/`, `misc/` and `risers/`.

## Swishes (`swishes/`)

Mono WAV files at 48 kHz. The names suggest fast swishes through the air, such as a stick, blade, cane, whip or sleeve, for quick motion, slashes and snappy transitions.

| Type | Files | Length |
|---|---|---|
| Flick | `flick.wav`, `flick2.wav`, `flick3.wav` | 0.32 s |
| Bright | `bright.wav`, `bright2.wav`, `bright3.wav` | 0.34–0.35 s |
| Blade | `blade.wav`, `blade2.wav`, `blade3.wav` | 0.37–0.39 s |
| Stick | `stick.wav`, `stick2.wav`, `stick3.wav` | 0.53–0.62 s |
| Zing | `zing.wav`, `zing2.wav`, `zing3.wav` | 0.54–0.59 s |
| Tight | `tight.wav`, `tight2.wav`, `tight3.wav` | 0.54–0.55 s |
| Cane | `cane.wav` | 0.70 s |
| Heavy | `heavy.wav` | 0.77 s |
| Reverse | `reverse.wav` | 0.77 s |
| Soft | `soft.wav` | 0.88 s |
| Whip | `whip.wav` | 0.91 s |
| Whistle | `whistle.wav` | 1.00 s |
| Crisp | `crisp.wav` | 1.06 s |
| Sleeve | `sleeve.wav` | 1.09 s |

`cane2.wav`, `cane3.wav`, `soft2.wav` and `soft3.wav` were not uploaded. `swishes/flick*.wav`, `soft.wav`, `reverse.wav` and `crisp.wav` are different files from the ones with the same names in `swipes/` and other folders.

## Impacts (`impacts/`)

Long mono WAV files at 48 kHz, 2.8 to 6.2 seconds each. The names suggest cinematic hits with a long tail, for logo reveals, title cards or the end of a video.

| File | Length |
|---|---|
| `punch.wav` | 2.85 s |
| `classic.wav` | 4.80 s |
| `metal.wav` | 5.02 s |
| `blast.wav` | 5.76 s |
| `deep.wav` | 6.20 s |
| `swell.wav` | 6.23 s |

`impacts/punch.wav`, `deep.wav` and `swell.wav` are different files from the ones with the same names in other folders.

## Accents (`accents/`)

Mono WAV files at 48 kHz, 1.7 to 2.1 seconds each, for highlights, sparkles and short transitions, judging by their names.

| File | Length |
|---|---|
| `zip_ping.wav` | 1.66 s |
| `spark.wav` | 1.84 s |
| `soft_bloom.wav` | 1.85 s |
| `whoosh_glass.wav` | 1.91 s |
| `reverse_bloom.wav` | 2.13 s |

## M series (`m-series/`)

Mono WAV files at 48 kHz named `m0` to `m5`, 1.7 to 2.5 seconds each. The names don't say what they are. They are a different set from `m0.wav` to `m4.wav` in the main `sfx/` folder, with different files and lengths.

| File | Length |
|---|---|
| `m0.wav` | 2.3 s |
| `m1.wav` | 2.0 s |
| `m2.wav` | 1.8 s |
| `m3.wav` | 2.5 s |
| `m4.wav` | 1.8 s |
| `m5.wav` | 1.7 s |

## Short clicks (`clicks-short/`)

Extremely short mono WAV files at 48 kHz, 37 to 62 ms each, for crisp UI clicks. There are five types with three variants each.

| Type | Files | Length |
|---|---|---|
| Tink | `tink.wav`, `tink2.wav`, `tink3.wav` | 37 ms |
| Snap | `snap.wav`, `snap2.wav`, `snap3.wav` | 47 ms |
| Soft | `soft.wav`, `soft2.wav`, `soft3.wav` | 53 ms |
| Mouse | `mouse.wav`, `mouse2.wav`, `mouse3.wav` | 54 ms |
| Glass | `glass.wav`, `glass2.wav`, `glass3.wav` | 62 ms |

Tink, snap, soft and glass are different files from the ones with the same names in `clicks/`, `ticks-short/` and other folders.

## Rolls (`rolls/`)

Mono WAV files at 48 kHz, 0.55 to 0.75 seconds each. Names like framelock and fastroll suggest digital rolls, for numbers counting up, text decoding or a slot-machine style reveal.

| Type | Files | Length |
|---|---|---|
| Fast roll | `fastroll.wav`, `fastroll2.wav`, `fastroll3.wav` | 0.55 s |
| Data | `data.wav` | 0.67 s |
| Crunchy | `crunchy.wav` | 0.71 s |
| Standard | `standard.wav` | 0.71 s |
| Frame lock | `framelock.wav` | 0.73 s |
| Sparse | `sparse.wav` | 0.75 s |

`rolls/data.wav` and `rolls/standard.wav` are different files from `glitch/data.wav` and `standard.wav`.

## M series, long (`m-series-long/`)

A third set of mono WAV files at 48 kHz named `m0` to `m5`, 3.6 to 4.4 seconds each. They are different files from `m-series/` and from `m0.wav` to `m4.wav` in the main `sfx/` folder.

| File | Length |
|---|---|
| `m0.wav` | 4.2 s |
| `m1.wav` | 4.0 s |
| `m2.wav` | 4.2 s |
| `m3.wav` | 3.6 s |
| `m4.wav` | 4.2 s |
| `m5.wav` | 4.4 s |

## Surface taps (`surface-taps/`)

Short mono WAV files at 48 kHz, 120 to 153 ms each, of taps and knocks on different surfaces, judging by their names. The set is similar to `knocks/` but slightly longer. There are five types with three variants each.

| Type | Files | Length |
|---|---|---|
| Finger | `finger.wav`, `finger2.wav`, `finger3.wav` | 121 ms |
| Soft | `soft.wav`, `soft2.wav`, `soft3.wav` | 130 ms |
| Table | `table.wav`, `table2.wav`, `table3.wav` | 135 ms |
| Knuckle | `knuckle.wav`, `knuckle2.wav`, `knuckle3.wav` | 152 ms |
| Glass | `glass.wav`, `glass2.wav`, `glass3.wav` | 153 ms |

Finger, soft and glass are different files from the ones with the same names in `knocks/` and other folders.

## Switches (`switches/`)

Short mono WAV files at 48 kHz of switches, judging by their names. Use `on` and `off` as a pair for toggles. There are five types with three variants each.

| Type | Files | Length |
|---|---|---|
| Micro | `micro.wav`, `micro2.wav`, `micro3.wav` | 0.12 s |
| Off | `off.wav`, `off2.wav`, `off3.wav` | 0.13–0.14 s |
| On | `on.wav`, `on2.wav`, `on3.wav` | 0.17 s |
| Latch | `latch.wav`, `latch2.wav`, `latch3.wav` | 0.21–0.22 s |
| Rocker | `rocker.wav`, `rocker2.wav`, `rocker3.wav` | 0.23–0.24 s |

## Voices (`voices/`)

Mono WAV files at 24 kHz, named after first names. They are probably one voice sample per speaker. The files have not been listened to, so the content is not described here.

| File | Length |
|---|---|
| `lena.wav` | 6.8 s |
| `max.wav` | 7.3 s |
| `ben.wav` | 7.5 s |
| `mara.wav` | 7.8 s |
| `jonas.wav` | 7.9 s |
| `klaus.wav` | 8.5 s |
| `hannes.wav` | 9.6 s |
| `dylan.wav` | 12.6 s |

These files use 24 kHz, unlike the rest of `sfx/`, which uses 48 kHz. Browsers resample automatically.

## Usage in an HTML animation

```html
<audio id="music" src="sfx/bett_loop.mp3" loop preload="auto"></audio>
<audio id="fx" src="sfx/kalimba.wav" preload="auto"></audio>
<script>
  document.getElementById('music').play();
  document.getElementById('fx').play();
</script>
```

Browsers only play sound after a click or tap on the page.
