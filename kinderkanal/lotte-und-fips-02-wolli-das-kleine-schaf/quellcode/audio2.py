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
def maeh(f0=520, d=0.75):  # Schaf-"Mäh" mit Meckern
    return seq([(0, syllable("ae", d, f0, f0 * 0.85, vib=0.09, breath=0.08, h=0.0))])
VO = {"v1": 3.0, "v2": 10.5, "v3": 25.4, "v4": 42.5, "v5": 55.4, "v6": 67.4, "v7": 82.6}
for k, t in VO.items(): put(mix_vo, t, load(f"{B}/../ep2/vo/{k}.wav"), 0.9, 0)
K = [(8.0, maeh(560), 0.7, 0.1), (12.0, maeh(380, 0.6), 0.35, -0.6), (13.1, maeh(360, 0.6), 0.3, 0.6), (14.2, maeh(400, 0.5), 0.25, 0.4),
     (18.0, giggle(5, 640), 0.6, 0), (20.2, giggle(6, 660), 0.6, 0), (22.3, baby_laugh(5, 520), 0.6, 0),
     (26.7, squeal(), 0.6, -0.3), (28.7, squeal(), 0.6, 0.3), (30.3, giggle(6, 650), 0.6, 0), (31.5, squeal(), 0.75, 0), (32.2, baby_laugh(6, 500), 0.65, 0), (35.0, giggle(5, 680), 0.55, 0),
     (50.0, coo(), 0.6, 0), (57.5, maeh(600, 0.35), 0.35, -0.4), (58.3, maeh(620, 0.35), 0.35, 0), (59.1, maeh(640, 0.35), 0.35, 0.4),
     (60.7, giggle(7, 670), 0.75, 0), (61.6, baby_laugh(9, 510, sd=5), 0.8, 0), (63.6, giggle(8, 690), 0.7, 0),
     (75.6, yawn(), 0.55, 0), (88.0, maeh(420, 0.5), 0.18, 0)]
for t, x, g, p in K: put(mix_kids, t, x, g, p)
FX = [(0.05, magic(), 0.35, 0), (0.2, pop(), 0.5, 0), (0.7, pop(), 0.5, 0), (1.0, chime(), 0.25, 0),
      (17.7, boing(True), 0.4, -0.3), (18.7, boing(True), 0.4, 0.3), (19.7, boing(True), 0.4, -0.3), (20.7, boing(True), 0.4, 0.3), (21.7, boing(True), 0.4, -0.3), (22.7, boing(True), 0.4, 0.3),
      (16.0, twinkle_rise(), 0.25, 0), (24.0, chime((84, 88, 91)), 0.2, 0),
      (26.6, whoosh(), 0.4, -0.3), (27.6, thud(), 0.4, 0.3), (28.6, whoosh(), 0.4, 0.3), (29.6, thud(), 0.4, -0.3),
      (30.6, boing(True), 0.3, 0), (31.85, boing(True), 0.3, 0), (33.1, boing(True), 0.3, 0), (34.35, boing(True), 0.3, 0),
      (39.8, magic(), 0.35, 0.4), (42.8, chime((91, 95, 98)), 0.2, 0.3),
      (57.4, pop(), 0.45, -0.4), (58.2, pop(), 0.45, 0), (59.0, pop(), 0.45, 0.4),
      (70.4, chime((84,)), 0.3, -0.4), (71.55, chime((88,)), 0.3, 0), (72.7, chime((91,)), 0.3, 0.4),
      (79.0, magic(), 0.2, 0), (83.0, chime((84, 88, 91, 96)), 0.22, 0)]
for t, x, g, p in FX: put(mix_fx, t, x, g, p)
happy = load(f"{B}/happy.wav"); lull = load(f"{B}/lullaby.wav")
mus = np.zeros(N)
h = np.tile(happy, 1)[:int(30 * SR)]; fo = np.ones(len(h)); fo[int(24 * SR):] = np.linspace(1, 0, len(h) - int(24 * SR)); mus[:len(h)] += h * fo * 0.8
ls = int(26 * SR); l = np.tile(lull, 4)[:N - ls]; mus[ls:] += l * np.minimum(1, np.arange(len(l)) / (3 * SR))
vo_env = np.abs(mix_vo).max(1); k = int(0.25 * SR)
vo_env = np.convolve(vo_env, np.ones(k) / k, "same"); duck = 1 - 0.45 * np.clip(vo_env / 0.15, 0, 1)
mus = mus * duck * 0.42
mix = pan(mus, 0) + mix_vo + mix_fx * 0.9 + mix_kids * 0.85
fade = np.ones(N); fade[-int(1.2 * SR):] = np.linspace(1, 0, int(1.2 * SR)); mix *= fade[:, None]
mix = np.tanh(mix * 1.1) * 0.95
sf.write(f"{B}/mix2.wav", mix.astype(np.float32), SR); print("mix2 ok")
