"""Erzeugt Geräusche für Geschichten (Schritte, Knarren, Ticken, Herzschlag, Wecker, Tür, Rascheln, Konfetti)
und einen düsteren Spannungsteppich; trägt sie in klaenge/katalog.json ein (Gruppe „Geschichte“).
Alles selbst synthetisiert, keine fremden Samples.  Aufruf: werkzeug/.venv/bin/python werkzeug/geschichte_klaenge.py
"""
import json
import subprocess
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

from musik_bauen import PAKET, SR, hall_ir, hp, lp

ZIEL = PAKET / "klaenge" / "geschichte"
RNG = np.random.default_rng(11)
t_ = lambda sek: np.arange(int(SR * sek)) / SR


def bp(x, a, b, o=2):
    return sosfilt(butter(o, [a / (SR / 2), b / (SR / 2)], "band", output="sos"), x)


def hall(x, anteil=0.25, sek=1.4):
    ir = hall_ir(sek)[0]
    from scipy.signal import fftconvolve
    nass = fftconvolve(np.concatenate([x, np.zeros(int(SR * sek))]), ir)[: len(x) + int(SR * sek)]
    trocken = np.concatenate([x, np.zeros(int(SR * sek))])
    return trocken + anteil * nass / (np.abs(nass).max() + 1e-9) * np.abs(x).max()


def schritt():
    t = t_(0.35)
    dumpf = np.sin(2 * np.pi * (70 + 60 * np.exp(-t * 40)) * t) * np.exp(-t * 28)
    kratz = bp(RNG.normal(0, 1, len(t)), 900, 3500) * np.exp(-t * 45) * 0.25
    return hall(dumpf + kratz, 0.35)


def knarren():
    t = t_(0.9)
    f = 180 + 120 * np.sin(2 * np.pi * 1.3 * t) + 40 * RNG.normal(0, 1, len(t)).cumsum() / 400
    puls = (np.sin(2 * np.pi * np.cumsum(f) / SR) > 0.92).astype(float)  # Stick-Slip-Klicks
    x = bp(puls, 300, 2600) + 0.3 * bp(RNG.normal(0, 1, len(t)), 500, 1500) * 0.1
    return hall(x * np.sin(np.pi * t / t[-1]) ** 0.6, 0.3)


def ticken(sek=6.0):
    x = np.zeros(int(SR * sek))
    for i in range(int(sek * 2)):
        t = t_(0.03)
        klick = bp(RNG.normal(0, 1, len(t)), 2500 if i % 2 else 3400, 7000) * np.exp(-t * 300)
        s = int(i * 0.5 * SR)
        x[s:s + len(t)] += klick
    return hall(x, 0.15, 0.6)


def herzschlag():
    t = t_(0.9)
    schlag = lambda a, v: np.where(t >= a, np.sin(2 * np.pi * 52 * (t - a)) * np.exp(-(t - a) * 22) * v, 0)
    return lp(schlag(0.0, 1.0) + schlag(0.28, 0.7), 200)


def wecker(sek=2.4):
    t = t_(sek)
    glocke = sum(np.sin(2 * np.pi * f * t) * a for f, a in [(2350, 1), (3170, 0.6), (4890, 0.35), (1180, 0.4)])
    hammer = (np.sin(2 * np.pi * 22 * t) > 0).astype(float)  # 22 Schläge/s
    return hall(glocke * (0.55 + 0.45 * hammer) * np.minimum(1, (sek - t) * 3), 0.2, 0.8)


def tuer():
    t = t_(0.7)
    knall = lp(RNG.normal(0, 1, len(t)), 500) * np.exp(-t * 18) * 1.5 + np.sin(2 * np.pi * 60 * t) * np.exp(-t * 14)
    klapper = bp(RNG.normal(0, 1, len(t)), 1500, 5000) * np.exp(-t * 9) * 0.15 * (np.sin(2 * np.pi * 37 * t) > 0.3)
    return hall(knall + klapper, 0.45, 1.6)


def rascheln():
    t = t_(0.9)
    huelle = np.abs(np.convolve(RNG.normal(0, 1, len(t)), np.ones(900) / 900, "same")) * 8
    return bp(RNG.normal(0, 1, len(t)), 1800, 9000) * huelle * np.sin(np.pi * t / t[-1])


def konfetti():
    t = t_(1.2)
    plopp = np.sin(2 * np.pi * (300 * np.exp(-t * 30) + 120) * t) * np.exp(-t * 35)
    funkeln = sum(np.where(t > a, np.sin(2 * np.pi * f * (t - a)) * np.exp(-(t - a) * 9), 0) * 0.25
                  for a, f in zip(RNG.uniform(0.05, 0.6, 14), RNG.uniform(2500, 6000, 14)))
    rauschen = hp(RNG.normal(0, 1, len(t)), 3000) * np.exp(-t * 6) * 0.2
    return plopp + funkeln + rauschen


def drone(sek=80.0):
    """Düsterer Teppich: tiefe Quinte + reibende kleine Sekunde, Wind, langsames Atmen. Nahtlos durch ganze Perioden."""
    t = t_(sek)
    ton = sum(a * np.sin(2 * np.pi * f * t + 3 * np.sin(2 * np.pi * 0.05 * t)) for f, a in [(55, 1), (82.4, 0.5), (58.3, 0.35), (110.2, 0.25)])
    wind = lp(hp(RNG.normal(0, 1, len(t)), 200), 900) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 20)) * 0.6
    atem = 0.6 + 0.4 * np.sin(2 * np.pi * t / 10)
    x = (ton * atem + wind)
    return np.stack([x, np.roll(x, int(0.013 * SR))])


KLAENGE = {  # name: (funktion, beschreibung)
    "schritt": (schritt, "dumpfer Schritt auf Holztreppe"),
    "knarren": (knarren, "knarrende Holzstufe oder Tür"),
    "ticken": (ticken, "Uhr tickt, 6 s (mit laenge kürzen)"),
    "herzschlag": (herzschlag, "ein Herzschlag (lub-dub)"),
    "wecker": (wecker, "Weckerklingeln 2,4 s"),
    "tuer": (tuer, "Tür knallt zu, mit Hall"),
    "rascheln": (rascheln, "Papier raschelt, Zettel unter der Tür"),
    "konfetti": (konfetti, "Partyknaller mit Funkeln"),
    "drone": (drone, "düsterer Spannungsteppich 80 s, als bett nutzbar"),
}


def main():
    ZIEL.mkdir(parents=True, exist_ok=True)
    katfile = PAKET / "klaenge" / "katalog.json"
    kat = json.loads(katfile.read_text(encoding="utf-8"))
    kat["klaenge"] = [k for k in kat["klaenge"] if not k["id"].startswith("geschichte/")]
    for name, (fn, beschr) in KLAENGE.items():
        x = fn()
        x = x / (np.abs(x).max() + 1e-9) * 0.89  # Spitze ≈ −1 dBFS; klang.py regelt den Pegel
        st = x.T if x.ndim == 2 else x
        datei = f"klaenge/geschichte/{name}.wav"
        wavfile.write(PAKET / datei, SR, (st * 32767).astype(np.int16))
        if name == "drone":  # lange Datei klein halten
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(PAKET / datei), "-af", "loudnorm=I=-14.6:TP=-3:LRA=11",
                            "-b:a", "128k", str(PAKET / datei.replace(".wav", ".mp3"))], check=True)
            (PAKET / datei).unlink()
            datei = datei.replace(".wav", ".mp3")
        mono = x.mean(0) if x.ndim == 2 else x
        kat["klaenge"].append({"id": f"geschichte/{name}", "gruppe": "Geschichte", "datei": datei,
                               "dauer": round(len(mono) / SR, 3), "spitze_s": round(int(np.abs(mono).argmax()) / SR, 3),
                               "spitze_db": -1.0, "varianten": 1, "art": ["geschichte", name], "beschreibung_en": beschr})
        print(f"geschichte/{name}: {len(mono) / SR:.1f} s")
    katfile.write_text(json.dumps(kat, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
