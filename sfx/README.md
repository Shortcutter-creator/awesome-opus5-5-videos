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
