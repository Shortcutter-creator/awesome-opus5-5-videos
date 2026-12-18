# Tonspur: Musik + Erzaehler + Kinderlaute (Formant-Synthese) + Geraeusche
import numpy as np, soundfile as sf, os
from scipy.signal import lfilter, resample_poly, butter
SR = 44100; DUR = 90.0
B = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(4)

def load(p):
    a, sr = sf.read(p)
    if a.ndim > 1: a = a.mean(1)
    if sr != SR: a = resample_poly(a, SR, sr)
    return a.astype(np.float64)

# ---------- Kinderstimme (Formant-Synthese) ----------
VOW = {"a": (1050, 1750, 3400), "i": (430, 3000, 3900), "u": (480, 1100, 3200),
       "ae": (950, 2300, 3500), "o": (650, 1150, 3300), "e": (600, 2600, 3600)}
def reson(x, f, bw):
    r = np.exp(-np.pi * bw / SR); th = 2 * np.pi * f / SR
    return lfilter([1 - r], [1, -2 * r * np.cos(th), r * r], x)

def syllable(vowel, dur, f0a, f0b, breath=0.06, vib=0.0, amp=1.0, h=0.04):
    n = int(dur * SR); t = np.arange(n) / SR
    f0 = np.linspace(f0a, f0b, n) * (1 + vib * np.sin(2 * np.pi * 6 * t)) * (1 + 0.01 * rng.standard_normal(n).cumsum() / np.sqrt(n))
    ph = np.cumsum(f0 / SR) % 1.0
    src = np.where(ph < 0.6, np.sin(np.pi * ph / 0.6) ** 2, 0) - 0.35   # Rosenberg-aehnlicher Puls
    src = np.diff(np.concatenate([[0], src]))
    src += breath * rng.standard_normal(n)
    # h-Anlaut: nur Rauschen
    nh = int(h * SR)
    if nh > 0: src[:nh] = 0.25 * rng.standard_normal(nh) * np.linspace(0.3, 1, nh)
    F = VOW[vowel]
    y = reson(src, F[0], 90) * 1.0 + reson(src, F[1], 120) * 0.55 + reson(src, F[2], 200) * 0.25
    env = np.minimum(1, t / 0.015) * np.minimum(1, (dur - t) / 0.04)
    return amp * y * np.clip(env, 0, 1)

def seq(parts):
    """parts: Liste (start, signal)"""
    end = max(s + len(x) / SR for s, x in parts)
    out = np.zeros(int(end * SR) + 10)
    for s, x in parts: i = int(s * SR); out[i:i + len(x)] += x
    return out / (np.abs(out).max() + 1e-9)

def baby_laugh(k=6, f0=480, v="a", gap=0.075, sd=0.0):
    r = np.random.default_rng(int(f0 + k + sd * 10)); parts = []; t = 0
    for i in range(k):
        d = r.uniform(0.1, 0.14); fa = f0 * (1.08 - 0.03 * i) + r.uniform(-15, 15)
        parts.append((t, syllable(v, d, fa, fa * 0.9, h=0.035, amp=1 - 0.05 * i))); t += d + gap + r.uniform(-0.01, 0.02)
    return seq(parts)
def giggle(k=5, f0=640): return baby_laugh(k, f0, "i", 0.06)
def squeal():  # "Juhuu!"
    return seq([(0, syllable("u", 0.16, 520, 600, h=0.0)), (0.2, syllable("u", 0.55, 620, 900, vib=0.03, h=0.05))])
def cry():     # kurzes "Wäh... wäh"
    return seq([(0, syllable("ae", 0.55, 560, 430, vib=0.05, breath=0.1, h=0.0)),
                (0.75, syllable("ae", 0.8, 600, 420, vib=0.06, breath=0.12, h=0.0, amp=0.9))])
def sniff():
    n = int(0.25 * SR); x = rng.standard_normal(n); x = reson(x, 2500, 1500) * np.hanning(n); return x / np.abs(x).max()
def coo():     # "Ooh!"
    return seq([(0, syllable("o", 0.5, 420, 560, vib=0.02, h=0.0))])
def yawn():
    return seq([(0, syllable("a", 1.2, 520, 300, breath=0.25, h=0.08)), (1.15, syllable("o", 0.4, 300, 260, breath=0.3, h=0.0, amp=0.5))])
def babble():  # "ba-ba-ba"
    parts = []; t = 0
    for i, f in enumerate((470, 500, 440)):
        s = syllable("a", 0.16, f, f * 0.95, h=0.0); s[:int(0.03 * SR)] *= np.linspace(0, 1, int(0.03 * SR)) ** 2
        parts.append((t, s)); t += 0.22
    return seq(parts)

# ---------- Geraeusche ----------
def env(n, a=0.002, d=0.1):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def pop():
    n = int(0.12 * SR); t = np.arange(n) / SR; f = 900 * np.exp(-t * 25) + 350
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.03)
def boing(up=True):
    n = int(0.5 * SR); t = np.arange(n) / SR
    f = (180 + 220 * (1 - np.exp(-t * 8))) if up else (420 - 260 * (1 - np.exp(-t * 6)))
    f = f * (1 + 0.08 * np.sin(2 * np.pi * 14 * t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.2)
def splash():
    n = int(0.7 * SR); x = rng.standard_normal(n)
    b, a = butter(2, [600 / (SR / 2), 6000 / (SR / 2)], "band"); x = lfilter(b, a, x)
    drops = np.zeros(n)
    for k in range(14):
        i = rng.integers(0, n - 4000); m = 3000; tt = np.arange(m) / SR; fr = rng.uniform(900, 2200)
        drops[i:i + m] += np.sin(2 * np.pi * fr * (1 + tt * 6) * tt) * np.exp(-tt * 60) * 0.6
    return (x * env(n, 0.005, 0.18) + drops) / 3
def whoosh():
    n = int(0.6 * SR); x = rng.standard_normal(n); out = np.zeros(n)
    for i in range(0, n, 1024):
        fc = 300 + 3000 * np.sin(np.pi * i / n); b, a = butter(2, [fc * 0.7 / (SR / 2), min(0.99, fc * 1.4 / (SR / 2))], "band")
        out[i:i + 1024] = lfilter(b, a, x[i:i + 1024])
    return out * np.sin(np.pi * np.arange(n) / n) ** 2 * 0.6
def chime(notes=(84, 88, 91, 96), step=0.07):
    out = np.zeros(int((len(notes) * step + 1.6) * SR))
    for k, m in enumerate(notes):
        f = 440 * 2 ** ((m - 69) / 12); n = int(1.5 * SR); t = np.arange(n) / SR
        s = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * env(n, 0.002, 0.5)
        i = int(k * step * SR); out[i:i + n] += s
    return out / np.abs(out).max()
def thud():
    n = int(0.35 * SR); t = np.arange(n) / SR; f = 120 * np.exp(-t * 6) + 50
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.09) + 0.2 * rng.standard_normal(n) * env(n, 0.001, 0.02)
def twinkle_rise():
    return chime((79, 83, 86, 91, 95, 98, 103), 0.12)
def magic():
    return chime((72, 76, 79, 84, 88, 91, 96, 100), 0.05)
def slurp():  # "Mmmh" – Schmatzer
    n = int(0.18 * SR); x = rng.standard_normal(n); return reson(x, 1400, 400) * env(n, 0.005, 0.05) * 0.5

def norm(x, peak=1.0): return x / (np.abs(x).max() + 1e-9) * peak
def pan(x, p):  # p -1..1
    l = np.cos((p + 1) * np.pi / 4); r = np.sin((p + 1) * np.pi / 4); return np.stack([x * l, x * r], 1)

N = int(DUR * SR)
mix_vo = np.zeros((N, 2)); mix_fx = np.zeros((N, 2)); mix_kids = np.zeros((N, 2))
def put(buf, t, x, gain=1.0, p=0.0):
    s = pan(norm(x) * gain, p) if x.ndim == 1 else x * gain
    i = int(t * SR); j = min(N, i + len(s)); buf[i:j] += s[:j - i]

# Erzaehler
VO = {"l1": 2.5, "l2": 10.8, "l3": 20.6, "l4": 28.8, "l5": 38.9, "l6": 45.9, "l7": 52.3, "l8": 60.6, "l9": 72.5, "l10": 83.3}
for k, t in VO.items():
    x = load(f"{B}/../vo/{k}.wav"); put(mix_vo, t, x, 0.9, 0.0)

# Kinderlaute (Lotte: hoeher/heller, Fips: Baby)
K = [
 (7.7, baby_laugh(6, 470), 0.8, 0.25), (8.5, giggle(5, 660), 0.6, -0.3),
 (13.0, babble(), 0.6, 0.25), (16.4, giggle(6, 680), 0.7, -0.3), (17.1, baby_laugh(7, 480), 0.8, 0.3),
 (21.2, squeal(), 0.55, -0.2), (24.0, squeal(), 0.75, -0.2), (24.3, baby_laugh(5, 500), 0.7, 0.25), (26.0, baby_laugh(8, 470, sd=2), 0.8, 0.0),
 (31.6, giggle(4, 700), 0.6, 0.3), (33.0, coo(), 0.6, 0.3), (34.0, giggle(6, 650), 0.7, -0.25), (34.5, baby_laugh(5, 520), 0.7, 0.3),
 (36.7, cry(), 0.75, 0.2), (38.2, sniff(), 0.3, 0.2), (42.6, coo(), 0.5, 0.2), (44.0, baby_laugh(3, 480), 0.5, 0.2),
 (45.2, baby_laugh(8, 470, sd=3), 0.85, 0.25), (45.6, giggle(7, 660), 0.6, -0.3), (49.3, giggle(6, 700), 0.7, -0.2), (50.2, baby_laugh(6, 500, sd=4), 0.75, 0.25),
 (57.8, yawn(), 0.45, 0.2),
 (80.0, yawn(), 0.35, 0.0),
]
for t, x, g, p in K: put(mix_kids, t, x, g, p)

# Geraeusche
FX = [
 (0.05, magic(), 0.35, 0), (0.15, pop(), 0.5, -0.3), (0.45, pop(), 0.5, 0), (0.75, pop(), 0.5, 0.3), (1.1, chime(), 0.25, 0),
 (6.0, chime((88, 91, 96)), 0.2, 0.2),
 (9.75, whoosh(), 0.35, 0), (10.6, pop(), 0.45, -0.3), (11.0, slurp(), 0.4, 0.2), (12.8, boing(False), 0.4, 0.3), (16.4, pop(), 0.4, -0.3),
 (19.25, whoosh(), 0.35, 0), (20.3, splash(), 0.7, -0.2), (20.3, pop(), 0.35, -0.3), (21.4, splash(), 0.7, 0.2), (21.4, pop(), 0.35, 0.3),
 (24.0, splash(), 0.8, 0), (24.0, boing(True), 0.35, 0), (25.9, splash(), 0.7, 0.15),
 (27.75, whoosh(), 0.35, 0), (29.0, chime((91, 95, 98)), 0.2, 0), (31.4, pop(), 0.6, 0.3), (32.6, pop(), 0.6, -0.3), (33.3, pop(), 0.5, 0.1), (34.0, pop(), 0.35, 0.3),
 (35.75, whoosh(), 0.3, 0), (36.25, thud(), 0.7, 0.1), (36.3, boing(False), 0.35, 0.2), (40.0, chime((79, 84, 88, 91)), 0.25, 0),
 (44.75, whoosh(), 0.35, 0), (45.4, pop(), 0.4, -0.3), (47.0, boing(True), 0.35, 0), (49.4, pop(), 0.4, 0.3),
 (53.0, twinkle_rise(), 0.3, 0), (56.4, chime((84, 88, 91, 96, 100)), 0.25, 0),
 (59.7, magic(), 0.3, 0), (65.8, chime((91, 95, 98)), 0.2, -0.3), (66.5, chime((93, 96, 100)), 0.2, 0.3),
 (73.4, boing(True), 0.2, -0.5), (74.9, boing(True), 0.2, 0), (76.4, boing(True), 0.2, 0.5),
 (74.1, pop(), 0.25, -0.2), (75.6, pop(), 0.25, 0), (77.1, pop(), 0.25, 0.2),
 (82.8, magic(), 0.22, 0), (85.2, chime((84, 88, 91, 96)), 0.22, 0),
]
for t, x, g, p in FX: put(mix_fx, t, x, g, p)

# Musik: froehlich 0-56, Schlaflied ab 54
happy = load(f"{B}/happy.wav"); lull = load(f"{B}/lullaby.wav")
mus = np.zeros(N)
h = happy[:int(57 * SR)]; fo = np.ones(len(h)); a, b_ = int(52 * SR), int(57 * SR); fo[a:b_] = np.linspace(1, 0, b_ - a); mus[:len(h)] += h * fo
lstart = int(54 * SR); l = np.tile(lull, 3)[:N - lstart]; fi = np.minimum(1, np.arange(len(l)) / (3 * SR)); mus[lstart:] += l * fi * 0.9
# Ducking unter der Stimme
vo_env = np.abs(mix_vo).max(1); k = int(0.25 * SR)
vo_env = np.convolve(vo_env, np.ones(k) / k, "same"); duck = 1 - 0.45 * np.clip(vo_env / 0.15, 0, 1)
mus = mus * duck * 0.42
mix = pan(mus, 0) + mix_vo + mix_fx * 0.9 + mix_kids * 0.85
# Ausblenden
fade = np.ones(N); fade[-int(1.2 * SR):] = np.linspace(1, 0, int(1.2 * SR)); mix *= fade[:, None]
mix = np.tanh(mix * 1.1) * 0.95
sf.write(f"{B}/mix.wav", mix.astype(np.float32), SR)
print("mix ok", mix.shape)
