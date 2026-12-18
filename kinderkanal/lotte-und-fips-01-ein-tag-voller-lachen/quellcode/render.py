# Renderer fuer "Lotte & Fips – Ein Tag voller Lachen" (1080x1920, 30 fps, 90 s)
import math, random, sys, subprocess, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops, ImageEnhance

W, H, FPS, DUR = 1080, 1920, 30, 90.0
BASE = os.path.dirname(os.path.abspath(__file__)) + "/.."
IMG = BASE + "/img"
FONT = BASE + "/fonts/Fredoka.ttf"

def font(sz):
    f = ImageFont.truetype(FONT, sz)
    try: f.set_variation_by_name("Bold")
    except Exception: pass
    return f

def ease(t): t = max(0, min(1, t)); return t * t * (3 - 2 * t)
def elastic(t):
    if t <= 0: return 0
    if t >= 1: return 1
    return 1 + 2 ** (-10 * t) * math.sin((t - 0.075) * (2 * math.pi) / 0.3)

SC = {k: Image.open(f"{IMG}/s{k}.png").convert("RGB") for k in range(1, 7)}

def kenburns(img, t, z0, z1, cx0, cy0, cx1, cy1, bob=0.0):
    e = ease(t)
    z = z0 + (z1 - z0) * e
    cx = cx0 + (cx1 - cx0) * e; cy = cy0 + (cy1 - cy0) * e + bob
    # inverse affine: output (x,y) -> source
    a = 1 / z
    ox = cx * W - (W / 2) * a; oy = cy * H - (H / 2) * a
    ox = max(0, min(W - W * a, ox)); oy = max(0, min(H - H * a, oy))
    return img.transform((W, H), Image.AFFINE, (a, 0, ox, 0, a, oy), Image.BICUBIC)

# ---------- Sprites ----------
def text_sprite(txt, size, fill, stroke=(255, 255, 255), sw=14, shadow=True):
    f = font(size)
    bb = f.getbbox(txt, stroke_width=sw)
    w, h = bb[2] - bb[0] + 40, bb[3] - bb[1] + 50
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if shadow:
        sh = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(sh).text((20 - bb[0], 32 - bb[1]), txt, font=f, fill=(40, 20, 60, 140), stroke_width=sw, stroke_fill=(40, 20, 60, 140))
        im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(6)))
        d = ImageDraw.Draw(im)
    d.text((20 - bb[0], 20 - bb[1]), txt, font=f, fill=fill, stroke_width=sw, stroke_fill=stroke)
    return im

def paste_c(base, spr, cx, cy, scale=1.0, rot=0.0, alpha=1.0):
    if scale <= 0.01 or alpha <= 0.01: return
    s = spr
    if scale != 1.0: s = s.resize((max(1, int(s.width * scale)), max(1, int(s.height * scale))), Image.BICUBIC)
    if rot: s = s.rotate(rot, Image.BICUBIC, expand=True)
    if alpha < 1.0:
        a = s.getchannel("A").point(lambda v: int(v * alpha)); s = s.copy(); s.putalpha(a)
    base.alpha_composite(s, (int(cx - s.width / 2), int(cy - s.height / 2)))

def bubble_sprite(r):
    S = r * 4
    im = Image.new("RGBA", (S * 2, S * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for i, col in enumerate([(255, 120, 200, 90), (120, 200, 255, 90), (255, 240, 120, 80)]):
        d.ellipse([S - S + i * 3, S - S + i * 2, S + S - i * 3, S + S - i * 2], outline=col, width=max(2, S // 14))
    d.ellipse([S - S, S - S, S + S, S + S], fill=(255, 255, 255, 25))
    d.ellipse([S - S * 0.55, S - S * 0.7, S - S * 0.15, S - S * 0.35], fill=(255, 255, 255, 200))
    return im.resize((r * 2, r * 2), Image.LANCZOS)

def heart_sprite(r, col=(255, 90, 140)):
    S = r * 4; im = Image.new("RGBA", (S * 2, S * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    pts = []
    for k in range(200):
        t = k / 200 * 2 * math.pi
        x = 16 * math.sin(t) ** 3; y = -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
        pts.append((S + x * S / 18, S + y * S / 18))
    d.polygon(pts, fill=col + (255,), outline=(255, 255, 255, 255), width=S // 10)
    d.ellipse([S - S * 0.55, S - S * 0.5, S - S * 0.25, S - S * 0.2], fill=(255, 255, 255, 170))
    return im.resize((r * 2, r * 2), Image.LANCZOS)

def star_shape(d, cx, cy, ro, ri, fill, outline=None, width=0, n=5, rot=-90):
    pts = []
    for k in range(n * 2):
        rr = ro if k % 2 == 0 else ri
        a = math.radians(rot + k * 180 / n)
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d.polygon(pts, fill=fill, outline=outline, width=width)

def sparkle_sprite(r, col=(255, 245, 180)):
    S = r * 4; im = Image.new("RGBA", (S * 2, S * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    star_shape(d, S, S, S, S * 0.22, col + (255,), n=4, rot=-90)
    glow = im.filter(ImageFilter.GaussianBlur(S * 0.25))
    im = Image.alpha_composite(glow, im)
    return im.resize((r * 2, r * 2), Image.LANCZOS)

def face_star_sprite(r, eyes="open", mouth="smile"):
    S = r * 4; pad = int(S * 0.5)
    im = Image.new("RGBA", (S * 2 + pad * 2, S * 2 + pad * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    c = S + pad
    star_shape(d, c, c, S, S * 0.5, (255, 214, 70, 255), outline=(255, 170, 40, 255), width=S // 14)
    star_shape(d, c - S * 0.08, c - S * 0.1, S * 0.62, S * 0.3, (255, 236, 140, 255))
    ex = S * 0.22; ey = c + S * 0.02
    for sx in (-1, 1):
        x = c + sx * ex
        if eyes == "open":
            d.ellipse([x - S * 0.09, ey - S * 0.12, x + S * 0.09, ey + S * 0.12], fill=(70, 40, 30, 255))
            d.ellipse([x - S * 0.03, ey - S * 0.08, x + S * 0.03, ey - S * 0.02], fill=(255, 255, 255, 255))
        else:
            d.arc([x - S * 0.1, ey - S * 0.08, x + S * 0.1, ey + S * 0.08], 20, 160, fill=(70, 40, 30, 255), width=S // 22)
        d.ellipse([x - S * 0.12 + sx * S * 0.06, ey + S * 0.12, x + S * 0.08 + sx * S * 0.06, ey + S * 0.24], fill=(255, 140, 120, 150))
    if mouth == "sing":
        d.ellipse([c - S * 0.08, c + S * 0.14, c + S * 0.08, c + S * 0.32], fill=(150, 50, 60, 255))
    else:
        d.arc([c - S * 0.14, c + S * 0.06, c + S * 0.14, c + S * 0.28], 20, 160, fill=(120, 50, 40, 255), width=S // 18)
    glow = Image.new("RGBA", im.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
    gd.ellipse([c - S * 1.2, c - S * 1.2, c + S * 1.2, c + S * 1.2], fill=(255, 220, 120, 90))
    glow = glow.filter(ImageFilter.GaussianBlur(S * 0.35))
    im = Image.alpha_composite(glow, im)
    return im.resize((im.width // 4, im.height // 4), Image.LANCZOS)

def moon_sprite(eyes="open", mouth="smile"):
    S = 1600; im = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    c = S // 2; R = int(S * 0.36)
    glow = Image.new("RGBA", (S, S), (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
    gd.ellipse([c - R * 1.05, c - R * 1.05, c + R * 1.05, c + R * 1.05], fill=(255, 230, 150, 55))
    glow = glow.filter(ImageFilter.GaussianBlur(R * 0.12))
    body = Image.new("L", (S, S), 0); bd = ImageDraw.Draw(body)
    bd.ellipse([c - R, c - R, c + R, c + R], fill=255)
    bd.ellipse([c - R + R * 0.95, c - R - R * 0.25, c + R + R * 0.95, c + R - R * 0.25], fill=0)
    col = Image.new("RGBA", (S, S), (255, 226, 120, 255))
    # sanfter Verlauf fuer 3D-Look
    grad = Image.linear_gradient("L").resize((S, S)).rotate(35)
    light = Image.new("RGBA", (S, S), (255, 248, 205, 255))
    col = Image.composite(light, col, grad.point(lambda v: 255 - v))
    im = Image.alpha_composite(glow, im)
    im.paste(col, (0, 0), body)
    d = ImageDraw.Draw(im)
    # Krater
    for (x, y, rr) in [(-0.55, -0.35, 0.09), (-0.3, 0.55, 0.07), (-0.75, 0.2, 0.05)]:
        d.ellipse([c + x * R - rr * R, c + y * R - rr * R, c + x * R + rr * R, c + y * R + rr * R], fill=(240, 200, 100, 255))
    # Gesicht (nach rechts schauend, im Inneren der Sichel)
    fx, fy = c - R * 0.42, c - R * 0.02
    if eyes == "open":
        d.ellipse([fx - R * 0.1, fy - R * 0.14, fx + R * 0.1, fy + R * 0.14], fill=(70, 45, 40, 255))
        d.ellipse([fx - R * 0.02, fy - R * 0.1, fx + R * 0.05, fy - R * 0.03], fill=(255, 255, 255, 255))
    elif eyes == "half":
        d.chord([fx - R * 0.1, fy - R * 0.14, fx + R * 0.1, fy + R * 0.14], 0, 180, fill=(70, 45, 40, 255))
        d.line([fx - R * 0.12, fy, fx + R * 0.12, fy], fill=(70, 45, 40, 255), width=int(R * 0.03))
    else:
        d.arc([fx - R * 0.11, fy - R * 0.08, fx + R * 0.11, fy + R * 0.1], 15, 165, fill=(70, 45, 40, 255), width=int(R * 0.035))
    d.ellipse([fx - R * 0.16, fy + R * 0.16, fx + R * 0.08, fy + R * 0.3], fill=(255, 150, 130, 170))
    mx, my = fx + R * 0.06, fy + R * 0.38
    if mouth == "yawn":
        d.ellipse([mx - R * 0.09, my - R * 0.06, mx + R * 0.09, my + R * 0.16], fill=(150, 60, 60, 255))
    else:
        d.arc([mx - R * 0.1, my - R * 0.08, mx + R * 0.1, my + R * 0.08], 20, 160, fill=(120, 60, 40, 255), width=int(R * 0.03))
    # Schlafmuetze
    cap = [(c - R * 0.55, c - R * 0.78), (c + R * 0.05, c - R * 0.98), (c + R * 0.55, c - R * 1.25)]
    d.polygon([(c - R * 0.75, c - R * 0.6), (c + R * 0.1, c - R * 0.95), (c + R * 0.75, c - R * 1.45)], fill=(120, 140, 255, 255))
    d.polygon([(c - R * 0.75, c - R * 0.6), (c + R * 0.1, c - R * 0.95), (c + R * 0.05, c - R * 0.85), (c - R * 0.72, c - R * 0.5)], fill=(255, 255, 255, 255))
    d.ellipse([c + R * 0.68, c - R * 1.52, c + R * 0.86, c - R * 1.34], fill=(255, 255, 255, 255))
    return im.resize((S // 2, S // 2), Image.LANCZOS)

def cloud_sprite(w, h, col=(235, 235, 255), alpha=255):
    S = 2; im = Image.new("RGBA", (w * S, h * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    rnd = random.Random(w * 7 + h)
    for k in range(7):   # obere Buckel
        cx = (0.2 + 0.6 * k / 6) * w * S; cy = (0.48 - 0.16 * math.sin(math.pi * k / 6)) * h * S
        r = (0.13 + 0.07 * math.sin(math.pi * k / 6)) * w * S
        d.ellipse([cx - r, cy - r * 0.9, cx + r, cy + r * 0.9], fill=col + (alpha,))
    for k in range(6):   # untere Buckel
        cx = (0.16 + 0.68 * k / 5) * w * S; cy = 0.66 * h * S; r = 0.12 * w * S
        d.ellipse([cx - r, cy - r * 0.75, cx + r, cy + r * 0.75], fill=col + (alpha,))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    sh.paste((170, 170, 230, int(alpha * 0.6)), (0, 0), im.getchannel("A").transform(im.size, Image.AFFINE, (1, 0, 0, 0, 1, -int(0.08 * h * S))))
    out = Image.alpha_composite(sh, im)
    return out.filter(ImageFilter.GaussianBlur(1.5)).resize((w, h), Image.LANCZOS)

def sheep_sprite(r):
    S = r * 4; im = Image.new("RGBA", (S * 3, S * 3), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    c = S * 1.5
    for (lx) in (-0.45, -0.15, 0.2, 0.5):
        d.rounded_rectangle([c + lx * S - S * 0.07, c + S * 0.3, c + lx * S + S * 0.07, c + S * 0.75], radius=int(S * 0.05), fill=(90, 70, 80, 255))
    for k in range(10):
        a = k / 10 * 2 * math.pi
        d.ellipse([c + math.cos(a) * S * 0.5 - S * 0.3, c + math.sin(a) * S * 0.3 - S * 0.3, c + math.cos(a) * S * 0.5 + S * 0.3, c + math.sin(a) * S * 0.3 + S * 0.3], fill=(255, 255, 255, 255))
    d.ellipse([c - S * 0.55, c - S * 0.35, c + S * 0.55, c + S * 0.4], fill=(255, 255, 255, 255))
    hx = c + S * 0.75; hy = c - S * 0.15
    d.ellipse([hx - S * 0.28, hy - S * 0.25, hx + S * 0.28, hy + S * 0.3], fill=(110, 85, 95, 255))
    d.ellipse([hx - S * 0.42, hy - S * 0.12, hx - S * 0.18, hy + S * 0.02], fill=(110, 85, 95, 255))
    for ex in (-0.08, 0.12):
        d.arc([hx + ex * S - S * 0.06, hy - S * 0.02, hx + ex * S + S * 0.06, hy + S * 0.08], 200, 340, fill=(255, 255, 255, 255), width=S // 30)
    d.ellipse([hx - S * 0.3, hy - S * 0.42, hx + S * 0.1, hy - S * 0.15], fill=(255, 255, 255, 255))
    return im.resize((S * 3 // 4, S * 3 // 4), Image.LANCZOS)

def note_sprite(r, col):
    S = r * 4; im = Image.new("RGBA", (S * 2, S * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse([S * 0.5, S * 1.2, S * 1.1, S * 1.65], fill=col + (255,))
    d.rectangle([S * 1.0, S * 0.35, S * 1.1, S * 1.4], fill=col + (255,))
    d.polygon([(S * 1.05, S * 0.35), (S * 1.6, S * 0.6), (S * 1.6, S * 0.85), (S * 1.05, S * 0.62)], fill=col + (255,))
    glow = im.filter(ImageFilter.GaussianBlur(S * 0.12))
    return Image.alpha_composite(glow, im).resize((r * 2, r * 2), Image.LANCZOS)

def vignette(strength=0.55):
    y, x = np.ogrid[0:H, 0:W]
    d = np.sqrt(((x - W / 2) / (W * 0.62)) ** 2 + ((y - H / 2) / (H * 0.62)) ** 2)
    v = np.clip(1 - strength * np.clip(d - 0.35, 0, 1) ** 1.4, 0, 1)
    return Image.fromarray((v * 255).astype(np.uint8))
VIG = vignette()

def night_grade(img, k):
    """k in 0..1: Tag -> Nacht"""
    if k <= 0: return img
    a = np.asarray(img).astype(np.float32) / 255
    lum = a @ np.array([0.3, 0.55, 0.15])
    night = a * np.array([0.36, 0.42, 0.78]) + np.array([0.02, 0.03, 0.1])
    night = night * 0.8 + (lum[..., None] * np.array([0.25, 0.3, 0.62])) * 0.2
    # warmes Lampenlicht oben links
    yy, xx = np.mgrid[0:H, 0:W]
    lamp = np.exp(-(((xx - 220) / 520) ** 2 + ((yy - 520) / 700) ** 2))[..., None]
    night = night + lamp * np.array([0.32, 0.2, 0.05]) * lum[..., None] * 1.2
    out = a * (1 - k) + night * k
    out = np.clip(out, 0, 1)
    return Image.fromarray((out * 255).astype(np.uint8))

# ---------- Vorab-Sprites ----------
random.seed(5)
SPR = {
    "title1": text_sprite("Lotte", 190, (255, 120, 90)),
    "amp": text_sprite("&", 150, (255, 205, 60)),
    "title2": text_sprite("Fips", 190, (90, 200, 170)),
    "sub": text_sprite("Ein Tag voller Lachen", 74, (120, 110, 230), sw=10),
    "mmh": text_sprite("Mmmh!", 150, (255, 180, 60)),
    "ohoh": text_sprite("Oh-oh!", 130, (255, 120, 90)),
    "pitsch": text_sprite("PITSCH!", 150, (70, 170, 255)),
    "patsch": text_sprite("PATSCH!", 150, (120, 210, 90)),
    "juhu": text_sprite("Juhuu!", 140, (255, 200, 40)),
    "plopp": text_sprite("Plopp!", 120, (255, 110, 190)),
    "plopp2": text_sprite("Plopp!", 100, (120, 180, 255)),
    "autsch": text_sprite("Autsch!", 120, (120, 150, 255)),
    "hihi": text_sprite("Hihi!", 140, (255, 110, 160)),
    "haha": text_sprite("Hahaha!", 130, (255, 190, 50)),
    "kitzel": text_sprite("Kitzel kitzel!", 100, (150, 110, 240), sw=12),
    "story": text_sprite("Gute-Nacht-Geschichte", 82, (255, 225, 120), stroke=(60, 50, 140), sw=10),
    "zzz": text_sprite("Zzz", 110, (200, 210, 255), stroke=(60, 60, 140), sw=10),
    "gn": text_sprite("Gute Nacht!", 150, (255, 225, 120), stroke=(60, 50, 140), sw=14),
    "eins": text_sprite("1", 130, (255, 255, 255), stroke=(90, 90, 180), sw=10),
    "zwei": text_sprite("2", 130, (255, 255, 255), stroke=(90, 90, 180), sw=10),
    "drei": text_sprite("3", 130, (255, 255, 255), stroke=(90, 90, 180), sw=10),
}
BUB = [bubble_sprite(r) for r in (40, 60, 85, 110)]
HEART = heart_sprite(46); HEART2 = heart_sprite(34, (255, 150, 90))
SPARK = sparkle_sprite(30); SPARK_S = sparkle_sprite(16); SPARK_B = sparkle_sprite(22, (210, 225, 255))
STAR_O = face_star_sprite(70, "open", "smile"); STAR_S = face_star_sprite(70, "open", "sing"); STAR_C = face_star_sprite(70, "closed", "smile")
MOON = {k: moon_sprite(*k) for k in [("open", "smile"), ("half", "smile"), ("half", "yawn"), ("closed", "smile")]}
SHEEP = sheep_sprite(70)
NOTES = [note_sprite(34, c) for c in [(255, 220, 120), (200, 210, 255), (255, 170, 220)]]
CLOUDS = [cloud_sprite(560, 260), cloud_sprite(420, 200, (215, 215, 250)), cloud_sprite(700, 300, (245, 245, 255))]
DROP = Image.new("RGBA", (40, 60), (0, 0, 0, 0)); ImageDraw.Draw(DROP).ellipse([8, 14, 32, 56], fill=(140, 200, 255, 230)); ImageDraw.Draw(DROP).polygon([(20, 0), (10, 26), (30, 26)], fill=(140, 200, 255, 230)); ImageDraw.Draw(DROP).ellipse([13, 30, 20, 40], fill=(255, 255, 255, 220))
TEAR = DROP.resize((30, 45))

def night_sky(seed=2):
    a = np.zeros((H, W, 3), np.float32)
    t = np.linspace(0, 1, H)[:, None]
    top = np.array([25, 20, 80]); mid = np.array([70, 50, 150]); bot = np.array([150, 110, 200])
    a[:] = (np.where(t < 0.6, top + (mid - top) * (t / 0.6), mid + (bot - mid) * ((t - 0.6) / 0.4)))[:, :, None].transpose(0, 2, 1) if False else 0
    for y in range(H):
        tt = y / H
        a[y] = top + (mid - top) * (tt / 0.6) if tt < 0.6 else mid + (bot - mid) * ((tt - 0.6) / 0.4)
    im = Image.fromarray(a.astype(np.uint8)).convert("RGBA")
    rnd = random.Random(seed); d = ImageDraw.Draw(im)
    for k in range(260):
        x, y, r = rnd.uniform(0, W), rnd.uniform(0, H * 0.8), rnd.choice([1, 1, 2, 2, 3])
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 240, rnd.randint(120, 255)))
    return im
SKY = night_sky()
SKY_STARS = [(random.uniform(60, W - 60), random.uniform(80, H * 0.65), random.uniform(0, 6.28), random.uniform(0.6, 1.2)) for _ in range(28)]

# ---------- Szenen-Timeline ----------
def pop(t, t0, dur=1.6):
    """Skalierung und Alpha fuer Text-Pop"""
    u = t - t0
    if u < 0 or u > dur: return 0, 0
    s = elastic(min(1, u / 0.45)); a = 1 if u < dur - 0.3 else (dur - u) / 0.3
    return s, a

def particles_bubbles(frame, t, t0, t1, seed=1, n=14):
    rnd = random.Random(seed)
    for i in range(n):
        sp = BUB[rnd.randrange(4)]; x0 = rnd.uniform(80, W - 80); ph = rnd.uniform(0, 1); spd = rnd.uniform(0.07, 0.14)
        life = ((t - t0) * spd + ph) % 1.0
        y = H + 150 - life * (H + 300); x = x0 + math.sin((t + i) * 1.3) * 40
        if t0 <= t <= t1: paste_c(frame, sp, x, y, 1.0, 0, min(1, (t - t0) * 2, (t1 - t) * 2))

def particles_hearts(frame, t, t0, t1, seed=3, n=8, cx=W / 2, cy=H * 0.45):
    if not (t0 <= t <= t1): return
    rnd = random.Random(seed)
    for i in range(n):
        d0 = t0 + rnd.uniform(0, max(0.1, t1 - t0 - 1.5)); u = t - d0
        if u < 0 or u > 2.0: continue
        x = cx + rnd.uniform(-330, 330) + math.sin(u * 3 + i) * 30; y = cy - u * 260 + rnd.uniform(-60, 60)
        paste_c(frame, HEART if i % 2 else HEART2, x, y, 0.6 + elastic(min(1, u / 0.4)) * 0.5, math.sin(u * 4) * 12, min(1, (2.0 - u) / 0.5))

def particles_sparkles(frame, t, t0, t1, seed=4, n=12, region=(0, 0, W, H)):
    if not (t0 <= t <= t1): return
    rnd = random.Random(seed)
    for i in range(n):
        x, y = rnd.uniform(region[0], region[2]), rnd.uniform(region[1], region[3]); ph = rnd.uniform(0, 6.28); f = rnd.uniform(1.5, 3)
        k = max(0, math.sin(t * f + ph)) ** 2
        paste_c(frame, SPARK if i % 3 else SPARK_S, x, y, 0.5 + k * 0.8, t * 40, k * min(1, (t - t0) * 2, (t1 - t) * 2))

def splash(frame, t, t0, cx, cy, seed=7, n=26):
    u = t - t0
    if u < 0 or u > 1.3: return
    rnd = random.Random(seed)
    for i in range(n):
        ang = rnd.uniform(-math.pi * 0.95, -math.pi * 0.05); sp = rnd.uniform(500, 1100)
        x = cx + math.cos(ang) * sp * u; y = cy + math.sin(ang) * sp * u + 1300 * u * u
        rot = -math.degrees(math.atan2(math.sin(ang) * sp + 2600 * u, math.cos(ang) * sp)) - 90
        paste_c(frame, DROP, x, y, rnd.uniform(0.6, 1.3), rot, min(1, (1.3 - u) / 0.4))

def textpop(frame, t, key, t0, x, y, dur=1.6, rot=0, wobble=True):
    s, a = pop(t, t0, dur)
    if s > 0: paste_c(frame, SPR[key], x, y, s, rot + (math.sin((t - t0) * 9) * 4 if wobble else 0), a)

# Szenen: (start, ende, bild, kenburns-parameter)
SCENES = [
    (0.0, 10.0, 1, (1.18, 1.04, 0.5, 0.55, 0.5, 0.5)),
    (10.0, 19.5, 2, (1.02, 1.16, 0.5, 0.55, 0.62, 0.5)),
    (19.5, 28.0, 3, (1.14, 1.02, 0.45, 0.45, 0.5, 0.55)),
    (28.0, 36.0, 5, (1.03, 1.15, 0.5, 0.5, 0.42, 0.42)),
    (36.0, 45.0, 4, (1.16, 1.05, 0.55, 0.45, 0.5, 0.5)),
    (45.0, 60.0, 6, (1.03, 1.2, 0.5, 0.5, 0.5, 0.42)),
    (60.0, 83.0, 0, None),   # Mond-Geschichte (gezeichnet)
    (83.0, 90.0, 6, (1.25, 1.38, 0.5, 0.5, 0.5, 0.47)),
]
XF = 0.45  # Ueberblendung

def scene_frame(idx, t):
    st, en, k, kb = SCENES[idx]
    u = (t - st) / (en - st)
    if k == 0: return moon_frame(t, st, en)
    bob = math.sin(t * 2.2) * 0.003
    base = kenburns(SC[k], u, *kb, bob=bob).convert("RGBA")
    if idx == 5:  # Abend: Uebergang in die Nacht ab 52 s
        nk = ease((t - 52.0) / 4.0)
        if nk > 0: base = night_grade(base.convert("RGB"), nk * 0.92).convert("RGBA")
    if idx == 7:
        base = night_grade(base.convert("RGB"), 0.95).convert("RGBA")
        base = Image.composite(base, Image.new("RGBA", (W, H), (10, 8, 30, 255)), VIG)
    f = base
    # --- Overlays je Szene ---
    if idx == 0:
        particles_sparkles(f, t, 2.0, 10, seed=11, n=10, region=(40, 150, W - 40, 900))
        particles_hearts(f, t, 6.0, 9.5, seed=12, n=6, cy=H * 0.5)
        # Titel
        if t < 3.0:
            ta = 1 if t < 2.6 else (3.0 - t) / 0.4
            textpop(f, t, "title1", 0.15, W / 2 - 150, 420, 2.85, -6, False)
            textpop(f, t, "amp", 0.45, W / 2 + 40, 560, 2.55, 0, False)
            textpop(f, t, "title2", 0.75, W / 2 + 180, 690, 2.25, 6, False)
            textpop(f, t, "sub", 1.1, W / 2, 880, 1.9, 0, False)
    elif idx == 1:
        textpop(f, t, "mmh", 10.6, 300, 420, 1.8, -8)
        textpop(f, t, "ohoh", 12.8, 760, 380, 1.7, 7)
        textpop(f, t, "hihi", 16.4, 330, 470, 1.8, -6)
        particles_sparkles(f, t, 10, 19.5, seed=21, n=6, region=(100, 200, W - 100, 1000))
        particles_hearts(f, t, 16.5, 19.4, seed=22, n=5, cx=W * 0.55, cy=H * 0.5)
    elif idx == 2:
        textpop(f, t, "pitsch", 20.3, 300, 360, 1.3, -10)
        textpop(f, t, "patsch", 21.4, 770, 470, 1.3, 9)
        textpop(f, t, "juhu", 24.0, W / 2, 330, 2.0, -4)
        for ts, cx in ((20.3, 380), (21.4, 700), (24.0, 520), (25.9, 650)):
            splash(f, t, ts, cx, 1560, seed=int(ts * 10))
        textpop(f, t, "haha", 26.0, 700, 560, 1.8, 6)
    elif idx == 3:
        particles_bubbles(f, t, 28, 36, seed=31, n=16)
        textpop(f, t, "plopp", 31.4, 760, 560, 1.2, 8)
        textpop(f, t, "plopp2", 32.6, 300, 760, 1.2, -8)
        textpop(f, t, "hihi", 34.0, 760, 420, 1.7, 5)
    elif idx == 4:
        textpop(f, t, "autsch", 36.3, 760, 420, 1.6, 8)
        # Traene
        u = t - 37.0
        if 0 <= u < 1.2: paste_c(f, TEAR, 652, 1010 + u * 140, 1.0, 0, min(1, (1.2 - u) * 3))
        particles_hearts(f, t, 40.0, 45.0, seed=41, n=10, cx=W * 0.5, cy=H * 0.48)
        particles_sparkles(f, t, 40.0, 45.0, seed=42, n=8, region=(100, 300, W - 100, 1100))
    elif idx == 5:
        textpop(f, t, "haha", 45.4, 300, 420, 1.8, -7)
        textpop(f, t, "kitzel", 47.0, W / 2, 330, 2.0, 4)
        textpop(f, t, "hihi", 49.4, 780, 470, 1.8, 6)
        particles_hearts(f, t, 45.5, 51.5, seed=51, n=8, cy=H * 0.5)
        # Nacht-Sterne tauchen auf
        if t > 53:
            for i, (x, y, ph, sc) in enumerate(SKY_STARS[:14]):
                k2 = ease((t - 53 - i * 0.15) / 1.2) * (0.55 + 0.45 * math.sin(t * 2 + ph))
                paste_c(f, SPARK_B, x, y * 0.7, sc * 0.9, 0, k2)
        if t > 56.2:
            textpop(f, t, "story", 56.4, W / 2, 360, 3.6, 0, False)
    elif idx == 7:
        for i, (x, y, ph, sc) in enumerate(SKY_STARS):
            k2 = 0.5 + 0.5 * math.sin(t * 1.6 + ph)
            paste_c(f, SPARK_B, x, y * 0.6, sc * 0.8, 0, k2 * 0.9)
        u = t - 84.0
        for j in range(3):
            uu = (u - j * 0.9) % 2.7
            if u - j * 0.9 >= 0: paste_c(f, SPR["zzz"], 760 + uu * 60, 640 - uu * 120, 0.5 + uu * 0.25, 10, min(1, uu * 2, (2.7 - uu)))
        textpop(f, t, "gn", 85.2, W / 2, 1600, 4.6, 0, False)
    return f

def moon_frame(t, st, en):
    f = SKY.copy()
    u = t - st
    # langsame Wolkenbewegung
    for i, (cy, spd, ci) in enumerate(((1500, 18, 0), (1700, -12, 1), (1250, 10, 2))):
        x = (W / 2 + (i - 1) * 380 + u * spd)
        paste_c(f, CLOUDS[ci], x, cy, 1.0, 0, 0.9)
    # funkelnde Sterne im Hintergrund
    for i, (x, y, ph, sc) in enumerate(SKY_STARS):
        k = 0.45 + 0.55 * max(0, math.sin(t * 1.8 + ph))
        paste_c(f, SPARK_B, x, y, sc * 0.7, 0, k)
    # Mond auf grosser Wolke
    if t < 70: mk = ("open", "smile")
    elif t < 81.4: mk = ("half", "yawn") if 79.8 < t < 81.3 else ("half", "smile")
    else: mk = ("closed", "smile")
    if 62.2 < t < 62.4 or 66.0 < t < 66.2: mk = ("closed", "smile")  # Blinzeln
    zoom = 1.0 + 0.06 * ease(u / (en - st))
    bob = math.sin(t * 1.2) * 18
    paste_c(f, CLOUDS[2], W / 2 + 20, 1150 + bob * 0.6, 1.35 * zoom, 0, 1)
    paste_c(f, MOON[mk], W / 2 + 40, 820 + bob, 0.95 * zoom, math.sin(t * 0.8) * 3, min(1, u * 1.5))
    # singende Sternchen (ab 66 s)
    if t > 65.8:
        for i, (ox, oy) in enumerate(((-360, 420), (370, 380), (-300, 1260), (330, 1220))):
            a = ease((t - 65.8 - i * 0.35) / 0.8)
            if a <= 0: continue
            spr = STAR_C if t > 81.5 else (STAR_S if int((t + i * 0.3) * 2.2) % 2 else STAR_O)
            paste_c(f, spr, W / 2 + ox, 820 + oy * 0.6 - 150 + math.sin(t * 2 + i) * 20, 0.9 * a, math.sin(t * 2 + i) * 8, a)
        # Noten steigen auf
        for j in range(8):
            ph = j * 0.55; uu = (t - 66.5 - ph) % 4.4
            if t - 66.5 - ph < 0 or t > 81.5: continue
            x = W / 2 + ((j % 4) - 1.5) * 220 + math.sin(uu * 2 + j) * 40
            paste_c(f, NOTES[j % 3], x, 1050 - uu * 160, 1.0, math.sin(uu * 3) * 15, min(1, uu * 2, (4.4 - uu) / 1.0))
    # Schaefchen springen (72.8 - 79)
    for i, t0 in enumerate((73.4, 74.9, 76.4)):
        uu = (t - t0) / 1.8
        if 0 <= uu <= 1:
            x = -140 + uu * (W + 280); y = 1500 - math.sin(uu * math.pi) * 520
            paste_c(f, SHEEP, x, y, 1.0, -math.cos(uu * math.pi) * 18, 1)
        nk = ("eins", "zwei", "drei")[i]
        textpop(f, t, nk, t0 + 0.7, W / 2 + (i - 1) * 260, 520, 1.3, 0, False)
    # Zzz am Ende
    if t > 81.6:
        for j in range(3):
            uu = (t - 81.6 - j * 0.8) % 2.4
            if t - 81.6 - j * 0.8 >= 0: paste_c(f, SPR["zzz"], W / 2 + 230 + uu * 60, 600 - uu * 120, 0.5 + uu * 0.25, 10, min(1, uu * 2, 2.4 - uu))
    return f

def frame_at(t):
    cur = [i for i, s in enumerate(SCENES) if s[0] <= t < s[1]]
    i = cur[0] if cur else len(SCENES) - 1
    f = scene_frame(i, t)
    # Ueberblendung zur naechsten Szene
    st, en = SCENES[i][0], SCENES[i][1]
    if i + 1 < len(SCENES) and t > en - XF:
        nxt = scene_frame(i + 1, t)
        a = ease((t - (en - XF)) / XF)
        # kleiner "Zoom-Pop" in die naechste Szene
        f = Image.blend(f, nxt, a)
    # Einblenden / Ausblenden
    if t < 0.3: f = Image.blend(Image.new("RGBA", (W, H), (255, 255, 255, 255)), f, t / 0.3)
    if t > DUR - 1.2: f = Image.blend(f, Image.new("RGBA", (W, H), (0, 0, 0, 255)), ease((t - (DUR - 1.2)) / 1.2))
    return f.convert("RGB")

if __name__ == "__main__":
    part, nparts, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    N = int(DUR * FPS)
    a, b = part * N // nparts, (part + 1) * N // nparts
    if len(sys.argv) > 4:  # Einzelbilder testen
        for ts in sys.argv[4].split(","):
            frame_at(float(ts)).save(f"{out}_{ts}.jpg", quality=88)
        sys.exit()
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for n in range(a, b):
        p.stdin.write(frame_at(n / FPS).tobytes())
        if n % 150 == 0: print(part, n, flush=True)
    p.stdin.close(); p.wait()
