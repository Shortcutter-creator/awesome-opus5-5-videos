"""Baut eigene, lizenzfreie Hintergrundmusiken (Musikbetten) per Synthese.

Aufruf:  werkzeug/.venv/bin/python werkzeug/musik_bauen.py
Schreibt klaenge/musikbett/<stil>.mp3 (nahtlose Schleifen, ~-14,6 LUFS wie bett_loop)
und trägt sie in klaenge/katalog.json ein (gruppe „Musikbett“). Alles selbst erzeugt, keine fremden Samples.
"""
import json
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
PAKET = Path(__file__).resolve().parent.parent
ZIEL = PAKET / "klaenge" / "musikbett"
RNG = np.random.default_rng(7)

NOTEN = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def hz(midi: float) -> float:
    return 440.0 * 2 ** ((midi - 69) / 12)


def akkord(name: str, oktave: int = 4) -> list[int]:
    """'Am7' -> MIDI-Noten. Unterstützt Dur, m, 7, m7, maj7, sus2, add9."""
    wurzel = name[:2] if len(name) > 1 and name[1] in "#b" else name[:1]
    rest = name[len(wurzel):]
    r = 12 * (oktave + 1) + NOTEN[wurzel]
    stufen = {"": [0, 4, 7], "m": [0, 3, 7], "7": [0, 4, 7, 10], "m7": [0, 3, 7, 10], "maj7": [0, 4, 7, 11],
              "sus2": [0, 2, 7], "add9": [0, 4, 7, 14], "m9": [0, 3, 7, 10, 14]}[rest]
    return [r + s for s in stufen]


def lp(x, f, ordnung=2):
    return sosfilt(butter(ordnung, f, "low", fs=SR, output="sos"), x)


def hp(x, f, ordnung=2):
    return sosfilt(butter(ordnung, f, "high", fs=SR, output="sos"), x)


def huelle(n, a=0.005, d=0.3, s=0.0, r=0.05, laenge=None):
    """ADSR in Sekunden; laenge = Haltezeit bis Release (None: nur Attack+Decay)."""
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    abfall = s + (1 - s) * np.exp(-(t - a).clip(0) / max(d, 1e-4))
    e = np.where(t < a, e, abfall)
    if laenge is not None:
        e = e * np.clip(1 - (t - laenge) / max(r, 1e-4), 0, 1)
    return e


# --- Instrumente ------------------------------------------------------------
def keys(f, dauer, vel=1.0):  # Rhodes-artig
    n = int(SR * (dauer + 0.8)); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3) + 0.12 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t * 6)
    x *= 1 + 0.15 * np.sin(2 * np.pi * 4.5 * t)
    return vel * x * huelle(n, 0.004, 1.2, 0.0, 0.3, dauer)


def pluck(f, dauer, vel=1.0, hell=0.5):  # Karplus-Strong
    n = int(SR * (dauer + 0.6)); p = max(2, int(SR / f))
    buf = RNG.uniform(-1, 1, p); buf = lp(buf, 2000 + 6000 * hell, 1)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return vel * out * huelle(n, 0.001, 9, 0, 0.08, dauer)


def marimba(f, dauer, vel=1.0):
    n = int(SR * min(dauer + 0.6, 1.2)); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 5) + 0.3 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t * 18)
    return vel * x * np.minimum(1, t / 0.002)


def kalimba(f, dauer, vel=1.0):
    n = int(SR * 1.6); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.5) + 0.25 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 12)
    return vel * x * np.minimum(1, t / 0.002)


def pizz(f, dauer, vel=1.0):
    return pluck(f, min(dauer, 0.18), vel, 0.25)


def saege(f, t):
    return 2 * ((f * t) % 1) - 1


def pad(f, dauer, vel=1.0, hell=1200):
    n = int(SR * (dauer + 1.0)); t = np.arange(n) / SR
    x = sum(saege(f * d, t + RNG.uniform(0, 1)) for d in (0.995, 1.0, 1.006)) / 3
    return vel * lp(x, hell) * huelle(n, 0.6, 1.0, 0.8, 0.9, dauer)


def bass(f, dauer, vel=1.0, art="rund"):
    n = int(SR * (dauer + 0.1)); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + (0.4 * lp(saege(f, t), 600) if art == "synth" else 0.15 * np.sin(4 * np.pi * f * t))
    return vel * x * huelle(n, 0.004, 0.5, 0.6, 0.05, dauer)


def kick(vel=1.0):
    n = int(SR * 0.4); t = np.arange(n) / SR
    f = 45 + 90 * np.exp(-t * 30)
    return vel * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


def snare(vel=1.0, weich=False):
    n = int(SR * 0.25); t = np.arange(n) / SR
    rau = hp(RNG.normal(0, 1, n), 1500 if not weich else 900) * np.exp(-t * (22 if not weich else 14))
    return vel * (0.6 * rau + 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30))


def clap(vel=1.0):
    n = int(SR * 0.2); t = np.arange(n) / SR
    e = sum(np.exp(-np.clip(t - o, 0, None) * 60) * (t >= o) for o in (0, 0.01, 0.022))
    return vel * hp(RNG.normal(0, 1, n), 1000) * e * 0.5


def hat(vel=1.0, offen=False):
    n = int(SR * (0.25 if offen else 0.06)); t = np.arange(n) / SR
    return vel * hp(RNG.normal(0, 1, n), 7000) * np.exp(-t * (14 if offen else 70))


def shaker(vel=1.0):
    n = int(SR * 0.09); t = np.arange(n) / SR
    return vel * hp(RNG.normal(0, 1, n), 5000) * np.sin(np.pi * t / t[-1]) ** 2 * 0.6


# --- Mischpult ---------------------------------------------------------------
class Spur:
    def __init__(self, sek, pan=0.0, hall=0.0, pegel=1.0):
        self.x = np.zeros(int(SR * sek) + SR * 3); self.pan, self.hall, self.pegel = pan, hall, pegel

    def setz(self, sig, t):
        i = int(t * SR); self.x[i:i + len(sig)] += sig[: len(self.x) - i]


def hall_ir(sek=1.8):
    n = int(SR * sek); t = np.arange(n) / SR
    ir = RNG.normal(0, 1, (2, n)) * np.exp(-t * 6.9 / sek)
    return np.stack([lp(ir[0], 6000), lp(ir[1], 6000)]) * 0.03


def mische(spuren, sek, vinyl=0.0, waerme=None):
    n = int(SR * sek); summe = np.zeros((2, len(spuren[0].x))); ir = hall_ir()
    for s in spuren:
        l, r = np.cos((s.pan + 1) * np.pi / 4), np.sin((s.pan + 1) * np.pi / 4)
        st = np.stack([s.x * l, s.x * r]) * s.pegel
        if s.hall:
            st = st + s.hall * np.stack([fftconvolve(s.x, ir[0])[: len(s.x)], fftconvolve(s.x, ir[1])[: len(s.x)]]) * s.pegel
        summe += st
    # nahtlos: Überhang hinter dem Schleifenende auf den Anfang falten
    loop = summe[:, :n].copy(); rest = summe[:, n:]; loop[:, : rest.shape[1]] += rest[:, :n]
    if vinyl:
        knister = (RNG.random((2, n)) > 0.9996) * RNG.normal(0, 0.3, (2, n))
        loop += vinyl * (np.stack([lp(RNG.normal(0, 1, n), 3000), lp(RNG.normal(0, 1, n), 3000)]) * 0.02 + knister)
    if waerme:
        loop = np.stack([lp(loop[0], waerme), lp(loop[1], waerme)])
    return np.tanh(loop / (np.abs(loop).max() + 1e-9) * 1.2) * 0.8


# --- Stile ------------------------------------------------------------------
def raster(bpm, takte):
    schlag = 60 / bpm
    return schlag, takte * 4 * schlag


def stil_lofi():
    s, sek = raster(80, 16); prog = ["Dm9", "G7", "Cmaj7", "Am7"]
    k, b, d, h = Spur(sek, -0.2, 0.35, 0.55), Spur(sek, 0, 0, 0.7), Spur(sek, 0, 0.05, 0.9), Spur(sek, 0.3, 0, 0.25)
    for t in range(16):
        c = akkord(prog[t % 4], 3); t0 = t * 4 * s
        for i, m in enumerate(c):
            k.setz(keys(hz(m), 3.4 * s, 0.4), t0 + i * 0.02 + 0.5 * s * (t % 2))
        b.setz(bass(hz(c[0] - 12), 1.5 * s), t0); b.setz(bass(hz(c[0] - 12), 1.2 * s, 0.7), t0 + 2.5 * s)
        for q in range(4):
            if q in (0,): d.setz(kick(0.9), t0 + q * s)
            if q == 2: d.setz(kick(0.6), t0 + (q + 0.5) * s)
            if q in (1, 3): d.setz(snare(0.45, True), t0 + q * s)
        for e in range(8):
            h.setz(hat(0.5 if e % 2 else 0.8), t0 + e * s / 2 + (0.04 if e % 2 else 0))
    return mische([k, b, d, h], sek, vinyl=1.0, waerme=7000), 80


def stil_pop():
    s, sek = raster(118, 16); prog = ["C", "G", "Am", "F"]
    p, b, d, h, pa = Spur(sek, 0.25, 0.25, 0.5), Spur(sek, 0, 0, 0.7), Spur(sek, 0, 0.03, 0.9), Spur(sek, -0.3, 0, 0.25), Spur(sek, 0, 0.3, 0.18)
    for t in range(16):
        c = akkord(prog[t % 4], 4); t0 = t * 4 * s
        for e in range(8):
            p.setz(pluck(hz(c[[0, 1, 2, 1, 0, 2, 1, 2][e]] + 12 * (e == 4)), s / 2, 0.5, 0.6), t0 + e * s / 2)
        for e in range(4):
            b.setz(bass(hz(c[0] - 24), s * 0.8, 0.8, "synth"), t0 + e * s + s / 2)
        for m in c:
            pa.setz(pad(hz(m), 4 * s, 0.3, 1500), t0)
        for q in range(4):
            d.setz(kick(0.9), t0 + q * s)
            if q in (1, 3): d.setz(clap(0.8), t0 + q * s)
            h.setz(hat(0.8, True), t0 + q * s + s / 2)
    return mische([p, b, d, h, pa], sek), 118


def stil_pizzicato():
    s, sek = raster(104, 16); prog = ["F", "C", "Dm", "Bb"]
    p, m, b, d = Spur(sek, -0.3, 0.2, 0.6), Spur(sek, 0.3, 0.25, 0.5), Spur(sek, 0, 0, 0.6), Spur(sek, 0, 0.05, 0.6)
    melodie = [0, 2, 4, 2, 1, 2, 0, -1]
    for t in range(16):
        c = akkord(prog[t % 4], 4); t0 = t * 4 * s
        for e in range(8):
            if e in (0, 3, 4, 6): p.setz(pizz(hz(c[e % 3]), s / 2, 0.6), t0 + e * s / 2)
        if t % 2 == 0:
            for e, st in enumerate(melodie):
                m.setz(marimba(hz(c[0] + 12 + [0, 2, 4, 5, 7, 9, 11, 12][st % 8] - (12 if st < 0 else 0)), s / 2, 0.45), t0 + e * s / 2)
        b.setz(pizz(hz(c[0] - 24), s, 0.9), t0); b.setz(pizz(hz(c[2] - 24), s, 0.7), t0 + 2 * s)
        for q in range(4):
            d.setz(shaker(0.6), t0 + q * s + s / 2)
            if q == 0: d.setz(kick(0.5), t0)
            if q == 2: d.setz(snare(0.25, True), t0 + q * s)
    return mische([p, m, b, d], sek), 104


def stil_spannung():
    s, sek = raster(96, 16); prog = ["Am", "Am", "F", "E"]
    b, pa, d, h, a = Spur(sek, 0, 0, 0.7), Spur(sek, 0, 0.35, 0.3), Spur(sek, 0, 0.05, 0.8), Spur(sek, 0.35, 0, 0.3), Spur(sek, -0.25, 0.4, 0.3)
    for t in range(16):
        c = akkord(prog[t % 4], 3); t0 = t * 4 * s
        for e in range(8):
            b.setz(bass(hz(c[0] - 12), s / 2 * 0.7, 0.8 if e % 2 == 0 else 0.55, "synth"), t0 + e * s / 2)
        for m in c:
            pa.setz(pad(hz(m + 12), 4 * s, 0.35, 900), t0)
        for e in range(16):
            h.setz(hat(0.7 if e % 4 == 0 else 0.35), t0 + e * s / 4)
        d.setz(kick(0.8), t0); d.setz(kick(0.6), t0 + 2.5 * s)
        if t % 2: d.setz(snare(0.35, True), t0 + 3 * s)
        if t % 4 == 3:
            for e in range(4): a.setz(pluck(hz(c[e % 3] + 24), s / 2, 0.35, 0.8), t0 + (2 + e / 2) * s)
    return mische([b, pa, d, h, a], sek, waerme=9000), 96


def stil_marimba():
    s, sek = raster(112, 16); prog = ["G", "D", "Em", "C"]
    m, b, d, k = Spur(sek, 0.2, 0.2, 0.55), Spur(sek, 0, 0, 0.6), Spur(sek, 0, 0.03, 0.7), Spur(sek, -0.3, 0.3, 0.3)
    muster = [0, 1, 2, 3, 2, 1, 2, 3]
    for t in range(16):
        c = akkord(prog[t % 4], 4) + [akkord(prog[t % 4], 4)[0] + 12]; t0 = t * 4 * s
        for e in range(8):
            m.setz(marimba(hz(c[muster[e]]), s / 2, 0.6 if e % 2 == 0 else 0.4), t0 + e * s / 2)
        b.setz(bass(hz(c[0] - 24), 1.5 * s), t0); b.setz(bass(hz(c[2] - 24), 1.2 * s, 0.7), t0 + 2 * s)
        for q in range(8):
            d.setz(shaker(0.7 if q % 2 else 0.4), t0 + q * s / 2)
        d.setz(kick(0.7), t0); d.setz(kick(0.7), t0 + 2 * s); d.setz(clap(0.5), t0 + s); d.setz(clap(0.5), t0 + 3 * s)
        for mm in c[:3]:
            k.setz(keys(hz(mm), 3.5 * s, 0.25), t0)
    return mische([m, b, d, k], sek), 112


def stil_boombap():
    s, sek = raster(90, 16); prog = ["Fmaj7", "Em7", "Dm7", "Cmaj7"]
    k, b, d, h, pa = Spur(sek, -0.25, 0.25, 0.5), Spur(sek, 0, 0, 0.75), Spur(sek, 0, 0.05, 0.95), Spur(sek, 0.3, 0, 0.25), Spur(sek, 0.1, 0.3, 0.2)
    for t in range(16):
        c = akkord(prog[t % 4], 3); t0 = t * 4 * s
        for i, mm in enumerate(c):
            k.setz(keys(hz(mm), 1.4 * s, 0.4), t0 + i * 0.015); k.setz(keys(hz(mm), 1.2 * s, 0.3), t0 + 2.75 * s + i * 0.015)
        for mm in c[:3]:
            pa.setz(pad(hz(mm + 12), 4 * s, 0.25, 1000), t0)
        b.setz(bass(hz(c[0] - 12), 1.8 * s), t0); b.setz(bass(hz(c[0] - 12), 0.6 * s, 0.7), t0 + 2.5 * s)
        d.setz(kick(1.0), t0); d.setz(kick(0.7), t0 + 1.75 * s); d.setz(kick(0.9), t0 + 2.5 * s)
        d.setz(snare(0.7), t0 + s); d.setz(snare(0.7), t0 + 3 * s)
        for e in range(8):
            h.setz(hat(0.8 if e % 2 == 0 else 0.45), t0 + e * s / 2 + (0.05 if e % 2 else 0))
    return mische([k, b, d, h, pa], sek, vinyl=0.6, waerme=8000), 90


def stil_synthwave():
    s, sek = raster(100, 16); prog = ["Am", "F", "C", "G"]
    pa, ar, b, d, h = Spur(sek, 0, 0.3, 0.35), Spur(sek, 0.3, 0.35, 0.35), Spur(sek, 0, 0, 0.7), Spur(sek, 0, 0.1, 0.85), Spur(sek, -0.3, 0, 0.25)
    for t in range(16):
        c = akkord(prog[t % 4], 4); t0 = t * 4 * s
        for mm in c:
            pa.setz(pad(hz(mm), 4 * s, 0.4, 2200), t0)
        for e in range(16):
            ar.setz(pluck(hz(c[e % 3] + 12 * ((e // 3) % 2)), s / 4, 0.4, 0.9), t0 + e * s / 4)
        for e in range(8):
            b.setz(bass(hz(c[0] - 24), s / 2 * 0.8, 0.8, "synth"), t0 + e * s / 2)
        for q in range(4):
            d.setz(kick(0.9), t0 + q * s)
            if q in (1, 3): d.setz(snare(0.7), t0 + q * s)
            h.setz(hat(0.6), t0 + q * s + s / 2)
    return mische([pa, ar, b, d, h], sek), 100


def stil_kalimba():
    s, sek = raster(96, 16); prog = ["D", "A", "Bm", "G"]
    ka, b, d, pa = Spur(sek, 0.15, 0.35, 0.55), Spur(sek, 0, 0, 0.55), Spur(sek, 0, 0.05, 0.6), Spur(sek, -0.2, 0.35, 0.2)
    figur = [(0, 0), (0.75, 2), (1.5, 1), (2, 3), (2.75, 2), (3.5, 1)]
    for t in range(16):
        c = akkord(prog[t % 4], 4); c = c + [c[0] + 12]; t0 = t * 4 * s
        for pos, st in figur:
            ka.setz(kalimba(hz(c[st]), s, 0.6), t0 + pos * s)
        for mm in c[:3]:
            pa.setz(pad(hz(mm), 4 * s, 0.3, 1100), t0)
        b.setz(bass(hz(c[0] - 24), 2 * s, 0.8), t0); b.setz(bass(hz(c[1] - 24), 1.5 * s, 0.6), t0 + 2.5 * s)
        d.setz(kick(0.6), t0); d.setz(kick(0.5), t0 + 2.5 * s); d.setz(snare(0.3, True), t0 + s); d.setz(snare(0.3, True), t0 + 3 * s)
        for q in range(8):
            d.setz(shaker(0.4), t0 + q * s / 2)
    return mische([ka, b, d, pa], sek), 96


STILE = {
    "lofi_chill": (stil_lofi, "ruhig, warm, Lo-Fi – für Erklär- und Kopf-Themen"),
    "pop_upbeat": (stil_pop, "fröhlich, treibend – für Tipps und Aha-Momente"),
    "pizzicato_frech": (stil_pizzicato, "verschmitzt, verspielt – für Alltagsfallen und Tricks"),
    "spannung_puls": (stil_spannung, "gespannt, pulsierend – für Rätsel und Enthüllungen"),
    "marimba_hell": (stil_marimba, "hell, leicht – für Alltagsfragen und Warum-Themen"),
    "boombap_warm": (stil_boombap, "entspannt, groovig – für Psychologie und Denkfehler"),
    "synthwave": (stil_synthwave, "energisch, modern – für Zahlen, Technik, Rekorde"),
    "kalimba_sanft": (stil_kalimba, "sanft, freundlich – für Gefühls- und Feiertagsthemen"),
}


def main():
    ZIEL.mkdir(parents=True, exist_ok=True)
    katfile = PAKET / "klaenge" / "katalog.json"
    kat = json.loads(katfile.read_text(encoding="utf-8"))
    kat["klaenge"] = [k for k in kat["klaenge"] if k.get("gruppe") != "Musikbett"]
    eintraege = [("bett_loop", None, "der ursprüngliche Loop: neutral, modern")]
    for name, (fn, beschr) in STILE.items():
        mp3 = ZIEL / f"{name}.mp3"
        if not mp3.exists():
            audio, bpm = fn()
            audio = np.tile(audio, (1, int(np.ceil(72 * SR / audio.shape[1]))))  # ≥ 72 s: ein Video braucht keine Schleifennaht (MP3 ist nicht lückenlos)
            with tempfile.TemporaryDirectory() as tmp:
                wav = Path(tmp) / "x.wav"
                wavfile.write(wav, SR, (audio.T * 32767).astype(np.int16))
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-af", "loudnorm=I=-14.6:TP=-3:LRA=11",
                                "-ar", "48000", "-b:a", "160k", str(mp3)], check=True)
            print(f"{name}: {len(audio[0]) / SR:.1f} s, {bpm} BPM")
        eintraege.append((name, None, beschr))
    if not (ZIEL / "bett_loop.mp3").exists():
        (ZIEL / "bett_loop.mp3").symlink_to(Path("../../../sfx/bett_loop.mp3"))
    for name, _, beschr in eintraege:
        datei = ZIEL / f"{name}.mp3"
        dauer = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(datei)],
                                     capture_output=True, text=True, check=True).stdout)
        kat["klaenge"].append({"id": f"musikbett/{name}", "gruppe": "Musikbett", "datei": f"klaenge/musikbett/{name}.mp3", "dauer": dauer,
                               "spitze_s": 0.0, "spitze_db": 0.0, "varianten": 1, "art": ["musikbett", name], "beschreibung_en": beschr})
    katfile.write_text(json.dumps(kat, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(eintraege)} Musikbetten im Katalog")


if __name__ == "__main__":
    main()
