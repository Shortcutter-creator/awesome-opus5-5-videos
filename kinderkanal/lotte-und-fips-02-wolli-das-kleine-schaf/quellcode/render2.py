# Folge 2: "Wolli, das kleine Schaf" – selbst gezeichnete Gute-Nacht-Geschichte (1080x1920, 30 fps, 90 s)
import math, random, sys, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render as R
from render import W, H, FPS, ease, elastic, paste_c, text_sprite, pop

DUR = 90.0
SS = 3  # Supersampling fuer Sprites

def shaded(size, col, light=(-0.35, -0.4), hi=0.45, lo=0.68):
    """Kugelig schattierter Kreis (3D-Look) als RGBA"""
    s = size
    y, x = np.mgrid[0:s, 0:s].astype(np.float32)
    nx = (x - s / 2) / (s / 2); ny = (y - s / 2) / (s / 2)
    r2 = nx ** 2 + ny ** 2
    mask = np.clip((1 - r2) * s * 0.25, 0, 1)
    nz = np.sqrt(np.clip(1 - r2, 0, 1))
    lx, ly = light; lz = math.sqrt(max(0, 1 - lx * lx - ly * ly))
    d = np.clip(nx * lx + ny * ly + nz * lz, 0, 1)
    shade = lo + (1 - lo) * d
    spec = np.clip((d - 0.86) / 0.14, 0, 1) ** 2 * hi
    c = np.array(col, np.float32)[None, None, :] / 255
    rgb = np.clip(c * shade[..., None] + spec[..., None], 0, 1)
    rgba = np.dstack([rgb, mask]) * 255
    return Image.fromarray(rgba.astype(np.uint8), "RGBA")

def wolli(eyes="open", mouth="smile", body=(252, 248, 240), face=(120, 95, 105), bow=True, size=560):
    S = size * SS; im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    c = S / 2
    def blob(cx, cy, r, col=body):
        b = shaded(int(r * 2), col); im.alpha_composite(b, (int(cx - r), int(cy - r)))
    # Beine
    d = ImageDraw.Draw(im)
    for lx in (-0.22, -0.07, 0.1, 0.25):
        d.rounded_rectangle([c + lx * S - S * 0.035, c + S * 0.12, c + lx * S + S * 0.035, c + S * 0.36], radius=int(S * 0.03), fill=face + (255,))
        d.ellipse([c + lx * S - S * 0.042, c + S * 0.32, c + lx * S + S * 0.042, c + S * 0.38], fill=(80, 60, 70, 255))
    # Wollkoerper: Kranz aus Kugeln + Mitte
    for k in range(14):
        a = k / 14 * 2 * math.pi
        blob(c + math.cos(a) * S * 0.24, c - S * 0.02 + math.sin(a) * S * 0.15, S * 0.12)
    blob(c, c - S * 0.03, S * 0.24)
    for k in range(6):
        a = k / 6 * 2 * math.pi + 0.3
        blob(c + math.cos(a) * S * 0.12, c - S * 0.05 + math.sin(a) * S * 0.08, S * 0.1)
    # Kopf vorne rechts
    hx, hy = c + S * 0.2, c - S * 0.1
    # Ohren
    d = ImageDraw.Draw(im)
    for sx, ang in ((-1, 25), (1, -25)):
        ear = Image.new("RGBA", (int(S * 0.2), int(S * 0.1)), (0, 0, 0, 0))
        ImageDraw.Draw(ear).ellipse([0, 0, ear.width - 1, ear.height - 1], fill=face + (255,))
        ImageDraw.Draw(ear).ellipse([ear.width * 0.25, ear.height * 0.3, ear.width * 0.85, ear.height * 0.7], fill=(240, 160, 170, 255))
        ear = ear.rotate(ang + (0 if sx < 0 else 180), expand=True, resample=Image.BICUBIC)
        im.alpha_composite(ear, (int(hx + sx * S * 0.15 - ear.width / 2), int(hy - S * 0.06 - ear.height / 2)))
    head = shaded(int(S * 0.3), face, hi=0.3, lo=0.75)
    head = head.resize((int(S * 0.27), int(S * 0.3)))
    im.alpha_composite(head, (int(hx - head.width / 2), int(hy - head.height / 2)))
    # Wolllocke auf dem Kopf
    for k in range(5):
        blob(hx - S * 0.07 + k * S * 0.035, hy - S * 0.14 - math.sin(k / 4 * math.pi) * S * 0.02, S * 0.045)
    d = ImageDraw.Draw(im)
    # Augen
    ey = hy - S * 0.01
    for sx in (-1, 1):
        ex = hx + sx * S * 0.058
        if eyes == "open" or eyes == "wide":
            rr = S * (0.042 if eyes == "open" else 0.05)
            d.ellipse([ex - rr, ey - rr * 1.15, ex + rr, ey + rr * 1.15], fill=(255, 255, 255, 255))
            pr = rr * 0.72
            d.ellipse([ex - pr, ey - pr * 1.05 + rr * 0.1, ex + pr, ey + pr * 1.05 + rr * 0.1], fill=(45, 30, 40, 255))
            d.ellipse([ex - pr * 0.6, ey - pr * 0.8, ex - pr * 0.05, ey - pr * 0.25], fill=(255, 255, 255, 255))
            d.ellipse([ex + pr * 0.2, ey + pr * 0.3, ex + pr * 0.45, ey + pr * 0.55], fill=(255, 255, 255, 220))
        elif eyes == "happy":
            d.arc([ex - S * 0.038, ey - S * 0.02, ex + S * 0.038, ey + S * 0.05], 200, 340, fill=(45, 30, 40, 255), width=int(S * 0.012))
        elif eyes == "half":
            d.chord([ex - S * 0.04, ey - S * 0.045, ex + S * 0.04, ey + S * 0.045], 0, 180, fill=(45, 30, 40, 255))
            d.line([ex - S * 0.045, ey, ex + S * 0.045, ey], fill=(45, 30, 40, 255), width=int(S * 0.01))
        else:  # closed
            d.arc([ex - S * 0.038, ey - S * 0.04, ex + S * 0.038, ey + S * 0.02], 20, 160, fill=(45, 30, 40, 255), width=int(S * 0.012))
        d.ellipse([ex - S * 0.035 + sx * S * 0.02, ey + S * 0.05, ex + S * 0.025 + sx * S * 0.02, ey + S * 0.08], fill=(255, 140, 160, 170))
    # Schnauze & Mund
    mx, my = hx, hy + S * 0.075
    d.ellipse([mx - S * 0.018, my - S * 0.02, mx + S * 0.018, my - S * 0.002], fill=(70, 45, 55, 255))
    if mouth == "smile":
        d.arc([mx - S * 0.035, my - S * 0.02, mx + S * 0.035, my + S * 0.03], 20, 160, fill=(70, 45, 55, 255), width=int(S * 0.008))
    elif mouth == "laugh":
        d.chord([mx - S * 0.04, my - S * 0.005, mx + S * 0.04, my + S * 0.06], 0, 180, fill=(140, 50, 70, 255))
        d.chord([mx - S * 0.025, my + S * 0.025, mx + S * 0.025, my + S * 0.058], 180, 360, fill=(240, 120, 140, 255))
    elif mouth == "yawn":
        d.ellipse([mx - S * 0.025, my + S * 0.0, mx + S * 0.025, my + S * 0.06], fill=(140, 50, 70, 255))
    elif mouth == "o":
        d.ellipse([mx - S * 0.014, my + S * 0.008, mx + S * 0.014, my + S * 0.036], fill=(140, 50, 70, 255))
    # Schleife
    if bow:
        bx, by = c - S * 0.05, c - S * 0.2
        for sx in (-1, 1):
            d.polygon([(bx, by), (bx + sx * S * 0.08, by - S * 0.045), (bx + sx * S * 0.08, by + S * 0.045)], fill=(255, 120, 160, 255))
        d.ellipse([bx - S * 0.022, by - S * 0.022, bx + S * 0.022, by + S * 0.022], fill=(255, 170, 200, 255))
    sh = im.getchannel("A").filter(ImageFilter.GaussianBlur(S * 0.004))
    im.putalpha(sh)
    return im.resize((size, size), Image.LANCZOS)

WOLLI = {(e, m): wolli(e, m) for e, m in [("open", "smile"), ("closed", "smile"), ("happy", "laugh"), ("wide", "o"),
                                         ("happy", "smile"), ("half", "smile"), ("half", "yawn"), ("open", "laugh")]}
OTHER_OPEN = wolli("open", "smile", body=(238, 236, 248), face=(105, 90, 110), bow=False, size=320)
OTHER_SLEEP = wolli("closed", "smile", body=(238, 236, 248), face=(105, 90, 110), bow=False, size=320)
BIGSTAR = {k: R.face_star_sprite(150, *k) for k in [("open", "smile"), ("open", "sing"), ("closed", "smile")]}

# ---------- Hintergrund ----------
def sky_arr(top, mid, bot):
    t = np.linspace(0, 1, H)[:, None]
    top, mid, bot = (np.array(x, np.float32) for x in (top, mid, bot))
    col = np.where(t < 0.55, top + (mid - top) * (t / 0.55), mid + (bot - mid) * ((t - 0.55) / 0.45))
    return np.repeat(col[:, None, :], W, 1)
SKY_DAY = sky_arr((120, 170, 240), (255, 190, 170), (255, 220, 150))
SKY_SET = sky_arr((90, 90, 190), (240, 130, 150), (255, 170, 100))
SKY_NIGHT = sky_arr((18, 16, 60), (52, 40, 120), (100, 70, 160))

def hills_layer():
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    def hill(base, amp, freq, ph, col, col2):
        ys = [base - amp * math.sin(x / W * math.pi * freq + ph) for x in range(0, W + 8, 8)]
        m = Image.new("L", (W, H), 0); dm = ImageDraw.Draw(m)
        dm.polygon([(0, H)] + [(i * 8, y) for i, y in enumerate(ys)] + [(W, H)], fill=255)
        g = np.linspace(0, 1, H)[:, None, None]
        c1, c2 = np.array(col, np.float32), np.array(col2, np.float32)
        arr = np.repeat((c1 + (c2 - c1) * np.clip((g - base / H) * 4, 0, 1)), W, 1)
        layer = Image.fromarray(arr.astype(np.uint8)).convert("RGBA"); layer.putalpha(m.filter(ImageFilter.GaussianBlur(2)))
        im.alpha_composite(layer)
    hill(1180, 90, 1.6, 0.4, (150, 200, 120), (110, 170, 90))
    hill(1330, 110, 1.2, 2.2, (120, 195, 95), (80, 150, 70))
    hill(1480, 60, 2.0, 1.0, (105, 185, 80), (70, 140, 60))
    d = ImageDraw.Draw(im); rnd = random.Random(8)
    # Blumen und Grashalme
    for _ in range(140):
        x = rnd.uniform(0, W); y = rnd.uniform(1480, H)
        d.line([x, y, x + rnd.uniform(-6, 6), y - rnd.uniform(14, 30)], fill=(70, 150, 60, 255), width=3)
    for _ in range(46):
        x = rnd.uniform(20, W - 20); y = rnd.uniform(1500, H - 30); r = rnd.uniform(8, 14)
        col = rnd.choice([(255, 255, 255), (255, 200, 220), (255, 230, 120), (200, 180, 255)])
        for k in range(5):
            a = k / 5 * 2 * math.pi
            d.ellipse([x + math.cos(a) * r - r * 0.6, y + math.sin(a) * r - r * 0.6, x + math.cos(a) * r + r * 0.6, y + math.sin(a) * r + r * 0.6], fill=col + (255,))
        d.ellipse([x - r * 0.45, y - r * 0.45, x + r * 0.45, y + r * 0.45], fill=(255, 200, 60, 255))
    return im
HILLS = hills_layer()

def fence_sprite():
    w, h = 1080 * 2, 300 * 2
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    wood, dark, light = (200, 140, 85, 255), (150, 95, 55, 255), (235, 180, 120, 255)
    for y in (0.35, 0.65):
        d.rounded_rectangle([0, h * y - 22, w, h * y + 22], radius=14, fill=wood, outline=dark, width=6)
        d.line([10, h * y - 10, w - 10, h * y - 10], fill=light, width=6)
    for k in range(7):
        x = 90 + k * (w - 180) / 6
        d.rounded_rectangle([x - 34, h * 0.08, x + 34, h], radius=20, fill=wood, outline=dark, width=6)
        d.polygon([(x - 34, h * 0.12), (x, 0), (x + 34, h * 0.12)], fill=wood, outline=dark)
        d.line([x - 14, h * 0.15, x - 14, h * 0.95], fill=light, width=8)
    return im.resize((w // 2, h // 2), Image.LANCZOS)
FENCE = fence_sprite()

def sun_sprite(r=170):
    S = r * 4; im = Image.new("RGBA", (S * 2, S * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse([S - S * 0.72, S - S * 0.72, S + S * 0.72, S + S * 0.72], fill=(255, 200, 120, 90))
    im = im.filter(ImageFilter.GaussianBlur(S * 0.1)); d = ImageDraw.Draw(im)
    d.ellipse([S - S * 0.5, S - S * 0.5, S + S * 0.5, S + S * 0.5], fill=(255, 210, 110, 255))
    d.ellipse([S - S * 0.38, S - S * 0.42, S + S * 0.3, S + S * 0.26], fill=(255, 235, 160, 255))
    return im.resize((r * 2, r * 2), Image.LANCZOS)
SUN = sun_sprite()

SPR2 = {
    "t1": text_sprite("Wolli", 230, (255, 150, 190)),
    "t2": text_sprite("das kleine Schaf", 92, (130, 110, 230), sw=12),
    "maeh": text_sprite("Mäh!", 140, (255, 170, 60)),
    "nur": text_sprite("Nur Wolli nicht!", 96, (255, 120, 150), sw=12),
    "boing": text_sprite("Boing!", 120, (120, 200, 255)),
    "huepf": text_sprite("Hüpf!", 140, (255, 200, 60)),
    "huepf2": text_sprite("Hüpf!", 140, (130, 220, 120)),
    "juhu": text_sprite("Juhuu!", 130, (255, 140, 200)),
    "ooh": text_sprite("Ooh!", 130, (255, 225, 120), stroke=(60, 50, 140), sw=12),
    "hihi": text_sprite("Hihihi!", 140, (255, 130, 180)),
    "n1": text_sprite("1", 150, (255, 255, 255), stroke=(90, 90, 180), sw=12),
    "n2": text_sprite("2", 150, (255, 255, 255), stroke=(90, 90, 180), sw=12),
    "n3": text_sprite("3", 150, (255, 255, 255), stroke=(90, 90, 180), sw=12),
    "gn": text_sprite("Gute Nacht!", 150, (255, 225, 120), stroke=(60, 50, 140), sw=14),
    "zzz": R.SPR["zzz"],
}

def night_k(t):  # 0 Tag .. 1 Nacht
    return ease((t - 16.0) / 12.0)

def sky_at(t):
    k = night_k(t)
    if k < 0.5: a = SKY_DAY * (1 - k * 2) + SKY_SET * (k * 2)
    else: a = SKY_SET * (1 - (k - 0.5) * 2) + SKY_NIGHT * ((k - 0.5) * 2)
    return Image.fromarray(a.astype(np.uint8)).convert("RGBA")

def grade(img, k):
    if k <= 0: return img
    a = np.asarray(img).astype(np.float32) / 255
    night = a[..., :3] * np.array([0.34, 0.4, 0.75]) + np.array([0.02, 0.03, 0.1])
    out = a[..., :3] * (1 - k) + night * k
    return Image.fromarray(np.dstack([np.clip(out, 0, 1) * 255, a[..., 3] * 255]).astype(np.uint8), "RGBA")

GRADE_CACHE = {}
def world_ground(k):
    q = round(k * 40) / 40
    if q not in GRADE_CACHE:
        g = HILLS.copy(); g.alpha_composite(FENCE, (0, 1260))
        GRADE_CACHE[q] = grade(g, q)
    return GRADE_CACHE[q]

STARS = [(random.uniform(40, W - 40), random.uniform(60, 1050), random.uniform(0, 6.28), random.uniform(0.6, 1.2)) for _ in range(40)]
SHEEP_POS = [(130, 1650), (950, 1690), (820, 1500)]
COUNT_STARS = [(250, 330), (560, 230), (840, 360)]

def wolli_state(t):
    """Position, Hoehe, Ausdruck, Drehung"""
    x, y, jump, face, rot, sc = 540, 1590, 0, ("open", "smile"), 0, 1.0
    if t < 8: x = 540
    if 7.9 < t < 9.6: face = ("open", "laugh")
    if 17.3 < t < 23.5:  # Boing boing
        u = (t - 17.3) % 1.0; jump = math.sin(u * math.pi) * 200; face = ("happy", "laugh")
    if 26.0 < t < 30.0:  # ueber den Zaun und zurueck
        if t < 28.0: u = (t - 26.0) / 1.4; x = 540 - math.sin(min(1, u) * math.pi / 2) * 0 + (min(1, u)) * 0
        jumps = [(26.6, 300, 760), (28.6, 760, 300)]
        for t0, xa, xb in jumps:
            u = (t - t0) / 1.1
            if 0 <= u <= 1: x = xa + (xb - xa) * u; jump = math.sin(u * math.pi) * 420; face = ("wide", "o") if u < 0.5 else ("happy", "laugh"); rot = (-12 if xb > xa else 12) * math.cos(u * math.pi)
            elif u > 1: x = xb
    if t < 26.0 and t > 23.5: x = 540 + (300 - 540) * ease((t - 23.5) / 2.4)
    if 30.0 <= t < 37.5:  # weiter huepfen
        u = (t - 30.0) % 1.25; x = 300 + 120 * math.sin((t - 30) * 0.9); jump = math.sin(min(1, u / 0.8) * math.pi) * 180 if u < 0.8 else 0; face = ("happy", "laugh")
    if 37.5 <= t < 55.0: x = 300 + (540 - 300) * ease((t - 37.5) / 2.0); face = ("open", "smile")
    if 49.8 < t < 52.5: face = ("wide", "o")
    if 55.0 <= t < 67.0:
        face = ("open", "smile")
        if 60.6 < t < 66.0:  # Lachanfall: rollt hin und her
            face = ("happy", "laugh"); rot = math.sin((t - 60.6) * 7) * 14; jump = abs(math.sin((t - 60.6) * 7)) * 40
    if 67.0 <= t < 81.0:
        face = ("open", "smile")
        if t > 73.5: face = ("half", "smile")
        if 75.6 < t < 77.4: face = ("half", "yawn")
    if t >= 81.0:
        face = ("closed", "smile"); x = 540; sc = 1.0
    breathe = 1 + 0.015 * math.sin(t * 3.2)
    return x, y - jump, face, rot, sc * breathe * 1.4

def frame_at(t):
    k = night_k(t)
    f = sky_at(t)
    # Sterne und Mond
    if k > 0.3:
        for i, (x, y, ph, scl) in enumerate(STARS):
            a = (k - 0.3) / 0.7 * (0.45 + 0.55 * max(0, math.sin(t * 1.7 + ph)))
            paste_c(f, R.SPARK_B, x, y, scl * 0.7, 0, a)
        mk = ("closed", "smile") if t > 81 else ("open", "smile")
        paste_c(f, R.MOON[mk], 830, 330 - (k - 0.3) * 60, 0.55, math.sin(t * 0.7) * 3, min(1, (k - 0.3) * 2))
    # Sonne geht unter
    if k < 0.9:
        sy = 700 + k * 650
        paste_c(f, SUN, 260, sy, 1.0, 0, 1 - k)
    # Wolken
    for i, (cy, spd, ci) in enumerate(((520, 9, 0), (760, -6, 1), (980, 5, 1))):
        x = (W / 2 + (i - 1) * 420 + t * spd) % (W + 600) - 300
        paste_c(f, R.CLOUDS[ci], x, cy, 0.8, 0, 0.85 - 0.45 * k)
    f.alpha_composite(world_ground(k))
    # andere Schafe: gehen schlafen ab 11.5 s
    for i, (x, y) in enumerate(SHEEP_POS):
        sl = t > 12.0 + i * 1.1
        spr = OTHER_SLEEP if sl else OTHER_OPEN
        spr = grade(spr, k) if k > 0.05 else spr
        paste_c(f, spr, x, y + (0 if not sl else 12), 1.0 if not sl else 0.95, 0, 1)
        if sl and k > 0.4:
            uu = (t - 12 - i) % 3.0
            paste_c(f, SPR2["zzz"], x + 100 + uu * 30, y - 150 - uu * 60, 0.35 + uu * 0.1, 8, min(1, uu, 3 - uu) * (k - 0.4) / 0.6)
    # Wolli
    x, y, face, rot, sc = wolli_state(t)
    w = WOLLI[face]
    if k > 0.05: w = grade(w, k * 0.55)
    # Schatten
    sh = Image.new("RGBA", (300, 60), (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse([0, 0, 299, 59], fill=(20, 30, 20, 90))
    hgt = 1590 - y
    paste_c(f, sh.filter(ImageFilter.GaussianBlur(6)), x, 1800, max(0.4, 1 - hgt / 700), 0, 0.8)
    squash = 1.0
    paste_c(f, w, x, y, sc, rot, 1)
    # Effekte & Texte
    if t < 3.6:
        R.textpop.__globals__["SPR"].update(SPR2)
        R.textpop(f, t, "t1", 0.2, W / 2, 470, 3.3, -5, False)
        R.textpop(f, t, "t2", 0.7, W / 2, 640, 2.8, 0, False)
        R.particles_sparkles(f, t, 0, 3.6, seed=3, n=10, region=(60, 300, W - 60, 800))
    R.textpop(f, t, "maeh", 8.0, x + 260, 1120, 1.6, 8)
    R.textpop(f, t, "nur", 16.3, W / 2, 720, 2.6, -3)
    for j in range(5):
        R.textpop(f, t, "boing", 17.4 + j * 1.0 + 0.4, 760 if j % 2 else 320, 1050, 0.8, 6 if j % 2 else -6)
    R.textpop(f, t, "huepf", 26.7, 380, 900, 1.2, -8)
    R.textpop(f, t, "huepf2", 28.7, 700, 900, 1.2, 8)
    R.textpop(f, t, "juhu", 31.5, W / 2, 820, 1.8, -4)
    R.particles_hearts(f, t, 31.0, 36.5, seed=5, n=7, cx=x, cy=1350)
    # kleiner Stern kommt (40-67), wird zum Zaehl-Stern
    if 39.8 < t < 81.5:
        u = ease((t - 39.8) / 3.0)
        sx = 900 - 120 * u + math.sin(t * 1.4) * 30; sy = 200 + 840 * u + math.sin(t * 2) * 20
        spr = BIGSTAR[("open", "sing")] if (42.5 < t < 49.6 and int(t * 5) % 2) or (67.5 < t < 70 and int(t * 5) % 2) else BIGSTAR[("open", "smile")]
        if t > 79: spr = BIGSTAR[("closed", "smile")]
        a = min(1, (t - 39.8) * 2, (81.5 - t) * 2)
        # Glitzerspur beim Herabfliegen
        if t < 43.5:
            for j in range(10):
                uj = ease(max(0, (t - 39.8 - j * 0.08) / 3.0))
                paste_c(f, R.SPARK_S, 900 - 120 * uj, 200 + 840 * uj, 1.0 - j * 0.07, t * 50, (1 - j / 10) * a)
        paste_c(f, spr, sx, sy, 0.75, math.sin(t * 2) * 8, a)
    R.textpop(f, t, "ooh", 50.0, x + 250, 1110, 1.8, 6)
    # Schaefchen zaehlen: Gedankenblasen mit Wolli selbst (57-60)
    for i, t0 in enumerate((57.4, 58.2, 59.0)):
        u = t - t0
        if 0 <= u < 3.4:
            bx = 240 + i * 300; by = 900
            s_, a_ = elastic(min(1, u / 0.4)), min(1, (3.4 - u) / 0.4)
            bub = Image.new("RGBA", (260, 230), (0, 0, 0, 0)); bd = ImageDraw.Draw(bub)
            bd.ellipse([5, 5, 255, 205], fill=(255, 255, 255, 235), outline=(200, 190, 240, 255), width=6)
            paste_c(f, bub, bx, by, s_, 0, a_)
            paste_c(f, WOLLI[("open", "smile")], bx, by - 10, 0.33 * s_, 0, a_)
            R.textpop(f, t, ("n1", "n2", "n3")[i], t0 + 0.1, bx + 90, by - 120, 3.2, 0, False)
    R.textpop(f, t, "hihi", 60.8, W / 2, 1290, 2.6, -5)
    R.particles_hearts(f, t, 61.0, 66.0, seed=9, n=8, cx=W / 2, cy=1300)
    # Sterne zaehlen (70-74)
    for i, (cx, cy) in enumerate(COUNT_STARS):
        t0 = 70.4 + i * 1.15
        if t > t0:
            u = t - t0; a = min(1, u * 3)
            paste_c(f, R.SPARK, cx, cy, (0.8 + elastic(min(1, u / 0.5)) * 1.4) * (1 + 0.1 * math.sin(t * 4 + i)), t * 30, a)
            R.textpop(f, t, ("n1", "n2", "n3")[i], t0, cx, cy + 150, 1.6, 0, False)
    # Schluss
    if t > 81.0:
        u = t - 81.0
        for j in range(3):
            uu = (u - j * 0.9) % 2.7
            if u - j * 0.9 >= 0: paste_c(f, SPR2["zzz"], x + 230 + uu * 50, 1330 - uu * 110, 0.5 + uu * 0.25, 10, min(1, uu * 2, 2.7 - uu))
        R.textpop(f, t, "gn", 83.0, W / 2, 760, 6.0, 0, False)
    # Kamera: sanfter Zoom je Abschnitt
    z = 1.1 + 0.05 * math.sin(t * 0.21) ** 2
    if 55 < t < 67: z += 0.08 * ease((t - 55) / 3) * (1 - ease((t - 64) / 3))
    if t > 81: z += 0.12 * ease((t - 81) / 6)
    cy = 0.66 if t < 81 else 0.74
    if z > 1.001:
        a_ = 1 / z; ox = W / 2 - W / 2 * a_; oy = cy * H - (H * cy) * a_
        f = f.transform((W, H), Image.AFFINE, (a_, 0, ox, 0, a_, oy), Image.BICUBIC)
    if t < 0.3: f = Image.blend(Image.new("RGBA", (W, H), (255, 255, 255, 255)), f, t / 0.3)
    if t > DUR - 1.2: f = Image.blend(f, Image.new("RGBA", (W, H), (0, 0, 0, 255)), ease((t - (DUR - 1.2)) / 1.2))
    return f.convert("RGB")

R.SPR.update(SPR2)

if __name__ == "__main__":
    part, nparts, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    N = int(DUR * FPS); a, b = part * N // nparts, (part + 1) * N // nparts
    if len(sys.argv) > 4:
        for ts in sys.argv[4].split(","): frame_at(float(ts)).save(f"{out}_{ts}.jpg", quality=88)
        sys.exit()
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for n in range(a, b):
        p.stdin.write(frame_at(n / FPS).tobytes())
        if n % 150 == 0: print(part, n, flush=True)
    p.stdin.close(); p.wait()
