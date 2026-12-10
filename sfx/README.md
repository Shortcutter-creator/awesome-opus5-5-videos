# Sound effects

Short mono WAV files (48 kHz) to use in the videos and animations.

| File | Length | Description |
|---|---|---|
| `shepard_fall.wav` | 4.0 s | Shepard-tone fall, an endlessly falling pitch |
| `synth_fall.wav` | 4.0 s | Falling synth sweep |
| `flange_air.wav` | 3.0 s | Air noise with a flanger |
| `air_fall.wav` | 2.1 s | Falling air whoosh |
| `sub_sink.wav` | 1.8 s | Sinking sub-bass hit |
| `tape.wav` | 1.6 s | Tape-stop effect |

Usage in an HTML animation:

```html
<audio id="fx" src="sfx/shepard_fall.wav" preload="auto"></audio>
<script>document.getElementById('fx').play();</script>
```
