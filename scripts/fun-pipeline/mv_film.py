#!/usr/bin/env python3
"""《星期二晚上》TUESDAY NIGHT — a music video from one evening's photos (2026-12-08, 20:05–20:47: Hao and
Isabelle dancing, jumping and flying the drone at home; 616 Live Photos + 11 clips, unpacked in work/src).

Hao's brief: "炫酷一点…鼓点…一看让大家觉得这是一个专业的 music video", 9:16 for the phone, 电影感.
Home footage: 朋友圈 / Drive only, never the site.

Music: "Funkorama", Kevin MacLeod (incompetech.com), CC BY 4.0 — 101.1 bpm, first downbeat 2.351 s, the band
comes in at bar 2 (7.10 s). Film second = music second; every cut sits on the beat grid below.

  mv_film.py still <tau> [out.jpg]     one frame
  mv_film.py video <t0> <t1> <out>     render a stretch (silent), e.g. the sample 0 16.6
  mv_film.py mux <video> <out> [t0]    add the music from t0, -14 LUFS
Inputs (made by the prep steps in README): work/still/*.jpg (upright, 3024 long side), work/mask/*.png
(Apple Vision person masks at 1512, bin/person_mask), work/index.json, work/src/*.MP4 (the Live Photo clips).
Run with /usr/bin/python3 (cv2, PIL, numpy)."""
import os, sys, json, math, subprocess, functools
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.expanduser(os.environ.get("MV_WORK", "~/Movies/Fun-videos/jump-mv"))
MUSIC = os.path.join(ROOT, "music", "Funkorama.mp3")
W, H, FPS = 1080, 1920, 30

# ---------- the beat grid ----------
BAR = 2.374; BEAT = BAR / 4; T0 = 2.351


def beat_t(k):                     # time of beat k (k = 0 is the first downbeat)
    return T0 + k * BEAT


T_DROP = beat_t(8)                 # 7.10: the band comes in
T_VERSE_END = beat_t(24)           # 16.60

INDEX = {r["name"]: r for r in json.load(open(os.path.join(ROOT, "index.json")))}
ORDER = sorted(INDEX, key=lambda n: INDEX[n]["i"])

# ---------- small maths ----------
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease(p):
    p = clamp(p)
    return p * p * (3 - 2 * p)


def eo(p):
    return 1 - (1 - clamp(p)) ** 3


def pulse(t, t0, d):
    return clamp(1 - (t - t0) / d) if t >= t0 else 0.0


# ---------- sources ----------
@functools.lru_cache(maxsize=24)
def still(name):
    return cv2.imread(os.path.join(ROOT, "still", name + ".jpg"))


@functools.lru_cache(maxsize=24)
def matte(name):
    """Person matte at full size, float 0..1, edges feathered."""
    m = cv2.imread(os.path.join(ROOT, "mask", name + ".png"), 0)
    big = still(name)
    m = cv2.resize(m, (big.shape[1], big.shape[0]), interpolation=cv2.INTER_LINEAR).astype(np.float32) / 255.0
    m = cv2.GaussianBlur(m, (0, 0), 1.6)
    return np.clip((m - 0.35) / 0.4, 0, 1)


@functools.lru_cache(maxsize=4)
def live_frames(name):
    """The Live Photo's own 1.6 s clip, every frame, upright (ffmpeg applies the rotation)."""
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(ROOT, "src", name + ".MP4"), "-map", "0:v:0", "-fps_mode", "passthrough", "-vf", "scale=1920:1440",   # decodes at 1744x1308 (clean aperture)
                        "-f", "rawvideo", "-pix_fmt", "bgr24", "-"],                                  # variable frame rate: one image per stored frame
                       capture_output=True).stdout
    fr = np.frombuffer(p, np.uint8).reshape(-1, 1440, 1920, 3)
    return fr


def place(img, scale, cx, by, out=None):
    """Put img (full photo) into the frame: scaled by `scale`, its horizontal pixel cx at screen x=540,
    its bottom edge at screen y=by."""
    M = np.float32([[scale, 0, 540 - cx * scale], [0, scale, by - img.shape[0] * scale]])
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC,
                          borderMode=cv2.BORDER_CONSTANT, borderValue=0)


# ---------- look ----------
def _grade_lut():
    x = np.arange(256) / 255.0
    s = x + 0.06 * np.sin(np.pi * x) * (x - 0.5) * 2 * 0 + (x - 0.5) * 0.0
    s = 0.5 + (x - 0.5) * 1.08 - 0.035 * np.sin(2 * np.pi * x)          # gentle S, never darker overall
    r = np.clip(s * 1.03 + 0.01, 0, 1)
    g = np.clip(s * 1.00 + 0.005, 0, 1)
    b = np.clip(s * 0.96 + 0.03 * (1 - x), 0, 1)                         # teal in the shadows, warm highlights
    return (np.stack([b, g, r], -1) * 255).astype(np.uint8).reshape(256, 1, 3)


GRADE = _grade_lut()


@functools.lru_cache(maxsize=1)
def _vignette():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt(((xx - W / 2) / (W * 0.72)) ** 2 + ((yy - H / 2) / (H * 0.72)) ** 2)
    return (1 - 0.16 * np.clip(d - 0.55, 0, 1) ** 1.5)[..., None].astype(np.float32)


def finish(img, t, flash=0.0, shake=(0, 0)):
    out = cv2.LUT(np.clip(img, 0, 255).astype(np.uint8), GRADE).astype(np.float32)
    m = out.mean(2, keepdims=True); out = m + (out - m) * 1.1
    out *= _vignette()
    rs = np.random.RandomState(int(t * FPS) + 11)                       # film grain, a new pattern every frame
    g = rs.normal(0, 5.5, (H // 2, W // 2)).astype(np.float32)
    out += cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR)[..., None]
    if flash > 0:
        out = out * (1 - flash) + 255 * flash
    if shake != (0, 0):
        out = np.roll(out, shake, axis=(1, 0))
    return np.clip(out, 0, 255).astype(np.uint8)


# ---------- type ----------
F_ZH = ("/System/Library/Fonts/Supplemental/Songti.ttc", 0)              # Songti SC Black
F_DIDOT = ("/System/Library/Fonts/Supplemental/Didot.ttc", 2)            # Didot Bold
F_COND = ("/System/Library/Fonts/Supplemental/DIN Condensed Bold.ttf", 0)
F_MONO = ("/System/Library/Fonts/Menlo.ttc", 1)
WHITE = (255, 255, 255); INK = (18, 16, 14)
PALETTE = [(255, 92, 54), (24, 160, 168), (255, 196, 40), (232, 64, 128), (60, 90, 220)]   # RGB: the colour fields


@functools.lru_cache(maxsize=256)
def sprite(text, font, size, rgb=WHITE, tracking=0, outline=0):
    """Text -> (premultiplied BGR float, alpha float). outline > 0 draws the letters as strokes only."""
    f = ImageFont.truetype(font[0], size, index=font[1])
    asc, dsc = f.getmetrics()
    pad = 8 + outline
    w = int(sum(f.getlength(c) + tracking for c in text) - tracking) + 2 * pad
    h = asc + dsc + 2 * pad
    im = Image.new("L", (max(w, 1), h), 0); d = ImageDraw.Draw(im)
    x = pad
    for c in text:
        if outline:
            d.text((x, pad + asc), c, font=f, fill=0, anchor="ls", stroke_width=outline, stroke_fill=255)
        else:
            d.text((x, pad + asc), c, font=f, fill=255, anchor="ls")
        x += f.getlength(c) + tracking
    a = np.asarray(im).astype(np.float32) / 255.0
    col = np.float32(rgb[::-1])
    return a[..., None] * col, a


def put_halo(img, spr, x, y, alpha=1.0, anchor="cm", spread=14, strength=0.55):
    """A soft dark halo first, then the word: readable on a white wall without a plate."""
    rgb, a = spr
    p = spread * 3
    a2 = cv2.GaussianBlur(np.pad(a, p), (0, 0), spread) * 2.2
    put(img, (np.zeros(a2.shape + (3,), np.float32), np.clip(a2, 0, 1) * strength), x, y, alpha, anchor)
    put(img, spr, x, y, alpha, anchor)


def put(img, spr, x, y, alpha=1.0, anchor="cm"):
    rgb, a = spr
    h, w = a.shape
    x = x - (w / 2 if anchor[0] == "c" else w if anchor[0] == "r" else 0)
    y = y - (h / 2 if anchor[1] == "m" else h if anchor[1] == "b" else 0)
    x, y = int(round(x)), int(round(y))
    x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + w, W), min(y + h, H)
    if x1 <= x0 or y1 <= y0 or alpha <= 0.003:
        return
    aa = a[y0 - y:y1 - y, x0 - x:x1 - x, None] * alpha
    img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - aa) + rgb[y0 - y:y1 - y, x0 - x:x1 - x] * alpha


def typed(s, t, t0, dur):
    return s[:int(clamp((t - t0) / dur) * len(s) + 0.999)] if t >= t0 else ""


# ---------- shots ----------
def pick_poses(i0, i1, n, min_sharp=60):
    """n photos from index range [i0, i1), in shooting order, sharp ones first, no two near-identical in a row."""
    cand = [nm for nm in ORDER if i0 <= INDEX[nm]["i"] < i1 and INDEX[nm]["sharp"] >= min_sharp]
    keep, last = [], None
    for nm in cand:
        m = cv2.imread(os.path.join(ROOT, "mask", nm + ".png"), 0) > 128
        if last is not None:
            iou = (m & last).sum() / max(1, (m | last).sum())
            if iou > 0.88:
                continue
        keep.append(nm); last = m
    if len(keep) <= n:
        return keep
    idx = np.linspace(0, len(keep) - 1, n).round().astype(int)
    return [keep[k] for k in idx]


VERSE_POSES = pick_poses(26, 80, 20)
DAD_CX = 2 * 760.0                  # the horizontal centre of his dancing spot, full-size px (the camera never moved)


def verse_slot(t):
    """Which pose is on screen: one per beat, eighth notes in the fill (last two beats)."""
    k = (t - T_DROP) / BEAT
    b = int(k)
    if b >= 14:
        e = int((k - 14) * 2)                                             # 8th notes: 14, 14.5, 15, 15.5
        return 14 + e, b, beat_t(8 + 14) + e * BEAT / 2
    return b, b, beat_t(8 + b)


def sc_intro(t):
    """0 – 7.10: the date, then a 2.39:1 window on him standing still, the title. The band arrives at 7.10."""
    img = np.zeros((H, W, 3), np.float32)
    band_h = int(W / 2.39)                                                # 452
    by0 = (H - band_h) // 2 - 120
    if True:
        him = t >= beat_t(4)                                              # one bar of her (grinning, frame 1 = the cover), then him
        a = 1.0
        if not him:
            k = t / beat_t(4)
            im = still("IMG_3692")
            z = (W / im.shape[1]) * (1.15 + 0.10 * k)                    # the whole grin in the band
            cy = im.shape[0] * 0.62
            M = np.float32([[z, 0, W / 2 - im.shape[1] / 2 * z], [0, z, by0 + band_h / 2 - cy * z]])
            pic = cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_AREA).astype(np.float32)
        else:
            fr = live_frames("IMG_3472")
            k = (t - beat_t(4)) / (beat_t(8) - beat_t(4))
            f = fr[int(clamp(k * 0.85) * (len(fr) - 1))]
            z = 1.30 + 0.18 * k
            cy = 1440 * 0.17
            M = np.float32([[z * W / 1920, 0, W / 2 - 960 * z * W / 1920], [0, z * W / 1920, by0 + band_h / 2 - cy * z * W / 1920]])
            pic = cv2.warpAffine(f, M, (W, H), flags=cv2.INTER_CUBIC).astype(np.float32)
        if t < T0:                                                        # frame 1 (the cover in 朋友圈): her grin, full frame,
            img = fill_still("IMG_3692", zoom=1.0 + 0.04 * t / T0)       # closing into the letterbox on the first downbeat
            g = eo((t - (T0 - 0.35)) / 0.35)
            if g > 0:
                hb = int((H - band_h) / 2 * g)
                img[:by0 * 0 + int(by0 * g)] = 0; img[H - int((H - by0 - band_h) * g):] = 0
        else:
            img[by0:by0 + band_h] = pic[by0:by0 + band_h] * a
    # the date, typed at the very start, in the dark
    put(img, sprite(typed("2026.12.08  ·  TUESDAY  ·  20:05", t, 0.35, 1.3), F_MONO, 30, (235, 228, 214), tracking=2), 540, by0 - 80, 1 - ease((t - 5.6) / 0.8))
    # the title on bar 1
    ta = beat_t(4)
    a = ease((t - ta) / 0.9)
    put(img, sprite("星期二晚上", F_ZH, 150, (255, 246, 230), tracking=22), 540 + 11, by0 + band_h + 170, a)
    put(img, sprite("TUESDAY  NIGHT", F_DIDOT, 62, (255, 214, 120), tracking=14), 540, by0 + band_h + 300, ease((t - ta - 0.5) / 0.9))
    put(img, sprite("HAO & ISABELLE", F_MONO, 26, (225, 220, 210), tracking=6), 64, H - 230, ease((t - ta - 1.2) / 0.6), "lm")
    put(img, sprite("OFFICIAL MUSIC VIDEO", F_MONO, 22, (170, 166, 158), tracking=6), 64, H - 192, ease((t - ta - 1.4) / 0.6), "lm")
    # a heartbeat on every beat before the band
    lift = 0.0
    for b in range(0, 8):
        lift = max(lift, 0.10 * pulse(t, beat_t(b), 0.25))
    img *= (1 + lift)
    # last half second: the bars of the letterbox begin to open
    return finish(img, t)


def cutout_on(field, nm, scale, by, x_off=0.0, tint=None, alpha=1.0, cx=DAD_CX):
    im = still(nm); m = matte(nm)
    p = place(im, scale, cx - x_off / scale, by).astype(np.float32)
    a = place((m * 255).astype(np.uint8), scale, cx - x_off / scale, by).astype(np.float32)[..., None] / 255.0 * alpha
    if tint is not None:                                                  # an echo: the silhouette in one colour
        p = np.zeros_like(p) + np.float32(tint[::-1])
    return field * (1 - a) + p * a


def sc_verse(t):
    """7.10 – 16.60: his solo, one pose per beat. Bars alternate: the real wall, punched in / the cut-out on colour
    fields with echoes and a giant word behind him. The last two beats are eighth notes."""
    slot, b, t_hit = verse_slot(t)
    nm = VERSE_POSES[min(slot, len(VERSE_POSES) - 1)]
    bar = b // 4
    hit = pulse(t, t_hit, 0.22)
    snare = b % 2 == 1
    if bar in (0, 2):                                                     # the real wall, full bleed
        z = 2268.0
        scale = H / z * (1.0 + 0.05 * hit)
        img = place(still(nm), scale, DAD_CX, H + 6).astype(np.float32)
        if bar == 2:                                                      # echoes of the two poses before
            prev = [VERSE_POSES[max(0, slot - 2)], VERSE_POSES[max(0, slot - 1)]]
            for j, pn in enumerate(prev):
                img = cutout_on(img, pn, scale, H + 6, tint=PALETTE[(b + j) % len(PALETTE)], alpha=0.30 + 0.15 * j)
            img = cutout_on(img, nm, scale, H + 6)
    else:                                                                 # cut-out on a colour field
        col = PALETTE[b % len(PALETTE)]
        img = np.zeros((H, W, 3), np.float32) + np.float32(col[::-1])
        word = "爸爸" if bar == 1 else "SOLO"
        spr = sprite(word, F_ZH if bar == 1 else F_COND, 560 if bar == 1 else 760, (255, 255, 255), outline=10)
        put(img, spr, 540 + 30 * math.sin(t * 2.0), 560, 0.85)
        scale = 1450.0 / 2268 * (1.0 + 0.06 * hit)
        prev = [VERSE_POSES[max(0, slot - 2)], VERSE_POSES[max(0, slot - 1)]]
        for j, pn in enumerate(prev):
            img = cutout_on(img, pn, scale, H, x_off=(-60 if j == 0 else 60), tint=PALETTE[(b + j + 2) % len(PALETTE)], alpha=0.45)
        img = cutout_on(img, nm, scale, H)
    # the credit block, lower left, as music videos do, on the first bar
    a = ease((t - T_DROP - 0.3) / 0.4) * (1 - ease((t - beat_t(8 + 7)) / 0.4))
    if a > 0:
        put(img, sprite("Hao & Isabelle", F_DIDOT, 44, WHITE), 64, H - 300, a, "lm")
        put(img, sprite("《星期二晚上》 TUESDAY NIGHT", F_ZH, 30, (240, 236, 228)), 64, H - 248, a, "lm")
        put(img, sprite("MUSIC  “FUNKORAMA”  KEVIN MACLEOD", F_MONO, 20, (230, 226, 218), tracking=3), 64, H - 206, a * 0.9, "lm")
    sh = (int(10 * hit * (1 if snare else 0) * math.sin(t * 90)), int(12 * hit * (1 if snare else 0)))
    fl = 0.55 * pulse(t, T_DROP, 0.18) + (0.18 * hit if b % 4 == 0 else 0)
    return finish(img, t, flash=fl, shake=sh)


# ---------- after the verse: an edit decision list on the beat grid ----------
NAME = {r["i"]: r["name"] for r in INDEX.values()}
LUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "video-pipeline", "hlg709.cube")


@functools.lru_cache(maxsize=None)
def centre_x(nm):
    """Horizontal centre of the people, weighted by area (so the bigger, nearer person wins), full-size px."""
    m = cv2.imread(os.path.join(ROOT, "mask", nm + ".png"), 0).astype(np.float32)
    w = m.shape[1]
    if m.sum() < 1000:
        return still(nm).shape[1] / 2
    xs = np.arange(w, dtype=np.float32)
    return float((m.sum(0) * xs).sum() / m.sum()) * still(nm).shape[1] / w


def box_x(nm):
    b = INDEX[nm]["box"]
    return (b[0] + b[2]) / 2 * still(nm).shape[1] / INDEX[nm]["w"] if b else still(nm).shape[1] / 2


def fill_still(nm, zoom=1.0, rot=0.0, cx=None, dy=0.0):
    """The photo filling the 9:16 frame, centred on the people (cx="box": on everyone), optionally pushed in and turned."""
    im = still(nm)
    h, w = im.shape[:2]
    sc = max(H / h, W / w) * zoom
    cx = centre_x(nm) if cx is None else box_x(nm) if cx == "box" else cx
    half = W / 2 / sc
    cx = clamp(cx, half, w - half)
    cy = h / 2 + dy
    halfh = H / 2 / sc
    cy = clamp(cy, halfh, h - halfh) if zoom >= 1 else cy
    M = cv2.getRotationMatrix2D((cx, cy), rot, sc)
    M[0, 2] += W / 2 - cx; M[1, 2] += H / 2 - cy
    return cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_AREA if sc < 1 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT).astype(np.float32)


def cut_on_colour(nm, col, word=None, word_font=None, word_size=600, echo=(), cx=None, t=0.0):
    """The people cut out on a colour field, a giant outline word behind them, coloured echoes of other poses."""
    img = np.zeros((H, W, 3), np.float32) + np.float32(col[::-1])
    if word:
        put(img, sprite(word, word_font or F_COND, word_size, WHITE, outline=10), 540 + 24 * math.sin(t * 2.2), 600, 0.85)
    im = still(nm)
    sc = 1500.0 / im.shape[0]
    c = centre_x(nm) if cx is None else cx
    for j, (en, ecol, dx) in enumerate(echo):
        img = cutout_on(img, en, sc, H, x_off=dx, tint=ecol, alpha=0.45, cx=centre_x(en) if cx is None else cx)
    return cutout_on(img, nm, sc, H, cx=c)


@functools.lru_cache(maxsize=8)
def mov_segment(name, t0, dur, xfrac):
    """A stretch of a 4K HLG clip as 9:16 frames (60 fps), through the shared HLG LUT."""
    x = "(iw-1080)*%.3f" % xfrac
    vf = "scale=-2:1920:in_color_matrix=bt2020:flags=area,format=rgb48le,lut3d=%s,format=bgr24,crop=1080:1920:%s:0" % (LUT, x)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t0), "-t", str(dur), "-i", os.path.join(ROOT, "src", name + ".MOV"),
                          "-map", "0:v:0", "-vf", vf, "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)


@functools.lru_cache(maxsize=8)
def mov_wide(name, t0, dur):
    """A stretch of a 4K HLG clip, the whole 16:9 frame at 1350x760, through the shared HLG LUT."""
    vf = "scale=1350:760:in_color_matrix=bt2020:flags=area,format=rgb48le,lut3d=%s,format=bgr24" % LUT
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t0), "-t", str(dur), "-i", os.path.join(ROOT, "src", name + ".MOV"),
                          "-map", "0:v:0", "-vf", vf, "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, 760, 1350, 3)


def live_fill(nm, k):
    """Frame k of a Live Photo's clip, filling 9:16 around the people."""
    fr = live_frames(nm)
    f = fr[int(clamp(k, 0, len(fr) - 1))]
    sc = H / 1440.0
    cx = centre_x(nm) * 1920.0 / still(nm).shape[1]
    half = W / 2 / sc
    cx = clamp(cx, half, 1920 - half)
    M = np.float32([[sc, 0, W / 2 - cx * sc], [0, sc, 0]])
    return cv2.warpAffine(f, M, (W, H), flags=cv2.INTER_CUBIC).astype(np.float32)


P = PALETTE
GOLD = (255, 214, 120); PINK = (255, 92, 150); CYAN = (60, 220, 255)


@functools.lru_cache(maxsize=None)
def main_x(nm):
    """Centre of the biggest person in the matte (the nearest one), full-size px."""
    m = (cv2.imread(os.path.join(ROOT, "mask", nm + ".png"), 0) > 128).astype(np.uint8)
    n, lab, st, cen = cv2.connectedComponentsWithStats(m)
    if n < 2:
        return still(nm).shape[1] / 2
    j = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    return float(cen[j][0]) * still(nm).shape[1] / m.shape[1]


def frac_x(nm, f):
    return f * still(nm).shape[1]


# ---------- effects ----------
def rgb_split(img, amt):
    if amt < 0.5:
        return img
    d = int(round(amt))
    out = img.copy()
    out[..., 2] = np.roll(img[..., 2], d, axis=1); out[..., 0] = np.roll(img[..., 0], -d, axis=1)
    return out


def zoom_blur(img, amt):
    """Radial streaks from the centre: the punch-in between shots."""
    if amt < 0.01:
        return img
    acc = img.copy(); n = 6
    for j in range(1, n):
        z = 1 + amt * 0.09 * j / n
        M = np.float32([[z, 0, W / 2 * (1 - z)], [0, z, H / 2 * (1 - z)]])
        acc += cv2.warpAffine(img, M, (W, H), borderMode=cv2.BORDER_REFLECT)
    return acc / n


@functools.lru_cache(maxsize=1)
def _leak_base():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    return xx, yy


def light_leak(img, p, strength=0.35):
    """A warm film light leak sweeping across, p = 0..1."""
    if p <= 0 or p >= 1:
        return img
    xx, yy = _leak_base()
    cx = -300 + 1700 * p; cy = 300 + 900 * p
    g = np.exp(-(((xx - cx) / 520) ** 2 + ((yy - cy) / 900) ** 2))
    env = math.sin(math.pi * p)
    col = np.float32([60, 140, 255])                                     # BGR: orange-pink
    return img + (g * env * strength)[..., None] * col


def burst(img, c, col, t, n=28, a=0.9):
    """Comic speed lines out of a centre, turning slowly."""
    lay = np.zeros((H, W), np.float32)
    rot = t * 0.4
    for j in range(n):
        th = rot + 2 * math.pi * j / n
        w = 0.05 if j % 2 == 0 else 0.03
        pts = np.array([c, (c[0] + 2600 * math.cos(th - w), c[1] + 2600 * math.sin(th - w)),
                        (c[0] + 2600 * math.cos(th + w), c[1] + 2600 * math.sin(th + w))], np.int32)
        cv2.fillConvexPoly(lay, pts, 1.0, cv2.LINE_AA)
    lay = lay[..., None] * a
    return img * (1 - lay) + np.float32(col[::-1]) * lay


def bars(img, p):
    """Cinema letterbox bars sliding in (p 0..1)."""
    h = int(260 * eo(p))
    if h > 0:
        img[:h] = 0; img[H - h:] = 0
    return img


def fill_matte(nm, zoom=1.0, cx=None):
    """The fill_still framing, and the person matte in the same framing."""
    im = still(nm); h, w = im.shape[:2]
    sc = max(H / h, W / w) * zoom
    cx = centre_x(nm) if cx is None else box_x(nm) if cx == "box" else cx
    half = W / 2 / sc; cx = clamp(cx, half, w - half)
    M = np.float32([[sc, 0, W / 2 - cx * sc], [0, sc, H / 2 - h / 2 * sc]])
    pic = cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
    al = cv2.warpAffine(matte(nm), M, (W, H), flags=cv2.INTER_LINEAR)[..., None]
    return pic, al, M


def card(nm, t, u, name, sub, col, cx=None, zoom=1.0):
    """The character card: the world goes grey, the person stays in colour, speed lines, a name slammed in."""
    pic, al, M = fill_matte(nm, zoom, cx)
    g = pic.mean(2, keepdims=True)
    bg = (g * 0.55 + 20) * np.ones(3, np.float32)
    ys, xs = np.nonzero(al[..., 0] > 0.5)
    c = (float(xs.mean()), float(ys.min() + 0.3 * (ys.max() - ys.min()))) if len(xs) else (540, 700)
    bg = burst(bg, c, col, t, a=0.55)
    img = bg * (1 - al) + pic * al
    s = 1.0 + 0.6 * (1 - eo(u / 0.14))
    spr = sprite(name, F_COND if not any(ord(ch) > 0x2E80 for ch in name) else F_ZH, 300, col, tracking=6)
    rgb, a = spr
    if s != 1.0:
        rgb = cv2.resize(rgb, None, fx=s, fy=s); a = cv2.resize(a, None, fx=s, fy=s)
    put_halo(img, (rgb, a), 540, H - 520, clamp(u / 0.06), spread=16, strength=0.7)
    put(img, sprite(sub, F_MONO, 34, WHITE, tracking=8), 540, H - 330, ease((u - 0.15) / 0.2))
    return bars(img, u / 0.18)


def live_clip(nm, u, segs, cx0=None, cx1=None, zoom=1.0):
    """A Live Photo clip with a speed ramp. segs = [(seconds of film, clip frames per film second), ...]."""
    fr = live_frames(nm)
    k = segs[0][2] if len(segs[0]) > 2 else 0
    rem = u
    for seg in segs:
        d, r = seg[0], seg[1]
        step = min(rem, d); k += step * r; rem -= step
        if rem <= 0:
            break
    f = fr[int(clamp(k, 0, len(fr) - 1))]
    sc = H / 1440.0 * zoom
    full = still(nm).shape[1]
    c0 = (centre_x(nm) * 1920.0 / full) if cx0 is None else cx0 * 1920
    c1 = c0 if cx1 is None else cx1 * 1920
    p = clamp(u / max(1e-6, sum(s[0] for s in segs)))
    cx = c0 + (c1 - c0) * ease(p)
    half = W / 2 / sc; cx = clamp(cx, half, 1920 - half)
    M = np.float32([[sc, 0, W / 2 - cx * sc], [0, sc, H / 2 - 720 * sc]])
    return cv2.warpAffine(f, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT).astype(np.float32)


def panels(nms, u, cxs=None, gap=6):
    """Side-by-side panels, each one revealed on an eighth note."""
    n = len(nms); pw = (W - gap * (n - 1)) // n
    img = np.zeros((H, W, 3), np.float32) + 12
    for j, nm in enumerate(nms):
        if u < j * BEAT / 3:
            continue
        im = still(nm); h, w = im.shape[:2]
        sc = H / h * (1.0 + 0.06 * pulse(u, j * BEAT / 3, 0.2))
        cx = main_x(nm) if not cxs or cxs[j] is None else cxs[j] * w
        half = pw / 2 / sc; cx = clamp(cx, half, w - half)
        M = np.float32([[sc, 0, pw / 2 - cx * sc], [0, sc, H / 2 - h / 2 * sc]])
        x0 = j * (pw + gap)
        img[:, x0:x0 + pw] = cv2.warpAffine(im, M, (pw, H), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REFLECT)
    return img


VP = VERSE_POSES
# (beat, kind, args) — each shot runs to the next one. Beat 0 = the first downbeat (2.351 s); the band comes in at beat 8.
EDL = [
    # bar 2-3: the two characters, introduced
    (8, "card", dict(i=90, name="爸爸", sub="HAO · DANCER", col=GOLD)),
    (10, "fill", dict(nm=VP[1])), (10.5, "fill", dict(nm=VP[4])), (11, "fill", dict(nm=VP[9])), (11.5, "fill", dict(nm=VP[12])),
    (12, "card", dict(i=358, name="ISABELLE", sub="7 · JUMPER", col=PINK)),
    (14, "fill", dict(i=355)), (14.5, "fill", dict(i=356)), (15, "fill", dict(i=357)), (15.5, "fill", dict(i=354)),
    # bar 4: his solo, echoes behind
    (16, "echo", dict(nm=VP[13], prev=(VP[11], VP[12]))), (17, "echo", dict(nm=VP[15], prev=(VP[13], VP[14]))),
    (18, "echo", dict(nm=VP[17], prev=(VP[15], VP[16]))), (19, "cut", dict(nm=VP[19], col=P[0], word="爸爸", font="zh")),
    # bar 5: her answer — one jump, ramped, held at the top
    (20, "live", dict(i=282, segs=[(0.6, 60, 0), (1.2, 8)], cx0=0.72, word="跳！")),
    (23, "cutf", dict(i=283, col=P[3], cx=0.76, word="ISABELLE")),
    # bar 6: faces, slammed in
    (24, "face", dict(i=169)), (25, "face", dict(i=175)), (26, "face", dict(i=177)), (27, "face", dict(i=178)), (27.5, "face", dict(i=176)),
    # bar 7: her face, the playroom
    (28, "face", dict(i=225)), (29, "face", dict(i=227)), (30, "face", dict(i=232)), (31, "face", dict(i=244)), (31.5, "face", dict(i=233)),
    # bar 8: together, real time
    (32, "live", dict(i=271, segs=[(1.2, 30, 0)], word="JUMP")), (34, "fill", dict(i=272, cx=0.56)), (34.5, "fill", dict(i=274, cx=0.56)), (35, "fill", dict(i=277, cx=0.56)), (35.5, "fill", dict(i=280, cx=0.58)),
    # bar 9: her spin, slowed down
    (36, "live", dict(i=269, segs=[(0.5, 40, 0), (1.4, 10)], cx0=0.66, word="转！")), (39, "cardf", dict(i=273, name="飞起来！", sub="ISABELLE · AIR", col=CYAN, cx=0.70)),
    # bar 10: the kicks, part 1
    (40, "fill", dict(i=326)), (40.5, "fill", dict(i=329)), (41, "fill", dict(i=330)), (41.5, "fill", dict(i=331)),
    (42, "live", dict(i=339, segs=[(0.35, 60, 20), (0.85, 9)])),
    (43.5, "cut", dict(i=339, col=P[0], word="飞踢", font="zh", burst=True)),
    # bar 11: the kicks, part 2 — and three at once
    (44, "live", dict(i=343, segs=[(0.3, 60, 14), (0.9, 10)])), (45.5, "cut", dict(i=343, col=P[4], word="飞踢", font="zh", burst=True)),
    (46, "fill", dict(i=341)), (46.5, "fill", dict(i=342)), (47, "panels", dict(i=(329, 339, 343), cxs=None)),
    # bar 12: her turn — running, jumping, three at once
    (48, "live", dict(i=281, segs=[(0.5, 45, 0), (0.7, 12)], cx0=0.74, zoom=1.1)), (50, "fill", dict(i=281, cx=0.76)), (50.5, "fill", dict(i=282, cx=0.72)),
    (51, "panels", dict(i=(283, 162, 356), cxs=(0.76, 0.42, None))),
    # bar 13: together in the white room, eighth notes
    (52, "fill", dict(i=204)), (52.5, "fill", dict(i=205)), (53, "fill", dict(i=206)), (53.5, "fill", dict(i=207)),
    (54, "fill", dict(i=208)), (54.5, "fill", dict(i=209)), (55, "fill", dict(i=210)), (55.5, "fill", dict(i=212)),
    # bar 14: VS
    (56, "vs", dict(a=339, b=358)), (58, "cut", dict(i=212, col=P[2], echo=(210, 211), word="VS")),
    # bars 15-16: the drone
    (60, "mov", dict(name="IMG_3907", t0=7.0, x=0.3, word="无人机")), (62, "mov", dict(name="IMG_3911", t0=9.4, x=0.5)),
    (64, "mov", dict(name="IMG_3907", t0=16.3, x=0.2)), (65, "mov", dict(name="IMG_3911", t0=25.4, x=0.35)),
    (66, "mov", dict(name="IMG_3911", t0=16.6, x=0.3)), (67, "fill", dict(i=566)),
    # bars 17-19: everything goes sideways, Mum comes home
    (68, "spin", dict(i=443, rot=-14)), (68.5, "spin", dict(i=445, rot=18)), (69, "spin", dict(i=448, rot=-22)), (69.5, "spin", dict(i=452, rot=12)),
    (70, "spin", dict(i=456, rot=-30)), (70.5, "spin", dict(i=457, rot=26)), (71, "spin", dict(i=459, rot=-40)), (71.5, "spin", dict(i=462, rot=50)),
    (72, "fill", dict(i=475, feat=True, cx="box")), (73, "fill", dict(i=476, feat=True, cx="box")), (74, "band", dict(i=479)), (75, "band", dict(i=480, zoom=1.08)),
    (76, "fill", dict(i=586)), (78, "fill", dict(i=566)), (79, "fill", dict(i=605)),
    (80, "end", {}),
]
T_END = beat_t(80)                  # 49.83: the credits
T_OUT = T_END + 6.6


def edl_at(t):
    k = (t - T0) / BEAT
    cur = None
    for j, (b, kind, a) in enumerate(EDL):
        if b <= k + 1e-6:
            cur = (j, b, kind, a)
    return cur


def credits(t):
    img = np.zeros((H, W, 3), np.float32)
    u = t - T_END
    lines = [("星期二晚上", F_ZH, 96, (255, 246, 230), 14), ("TUESDAY  NIGHT", F_DIDOT, 44, (255, 214, 120), 10), ("", None, 40, None, 0),
             ("出演   Hao & Isabelle", F_ZH, 40, WHITE, 2), ("特别出演   妈妈", F_ZH, 40, WHITE, 2), ("无人机   Hao & Isabelle", F_ZH, 40, WHITE, 2),
             ("摄影   一部手机 · 一个遥控器", F_ZH, 40, WHITE, 2), ("地点   家里的游戏室", F_ZH, 40, WHITE, 2), ("时间   2026.12.08  20:05 – 20:47", F_ZH, 40, WHITE, 2),
             ("", None, 40, None, 0), ("MUSIC  “FUNKORAMA”  KEVIN MACLEOD (INCOMPETECH.COM) · CC BY 4.0", F_MONO, 20, (200, 196, 188), 2)]
    y = H * 0.30 - 60 * eo(u / 6.0)
    for j, (s, f, sz, col, tr) in enumerate(lines):
        if s:
            put(img, sprite(s, f, sz, col, tracking=tr), 540, y, ease((u - 0.25 * j) / 0.6))
        y += sz * 1.75
    fade = ease((T_OUT - t) / 1.0)
    return finish(img * fade, t)


def _nm(a):
    return a["nm"] if "nm" in a else NAME[a["i"]]


def _cx(nm, a):
    c = a.get("cx")
    if isinstance(c, float):
        return frac_x(nm, c)
    return c


def sc_edl(t):
    j, b, kind, a = edl_at(t)
    t_hit = beat_t(b)
    u = t - t_hit
    hit = pulse(t, t_hit, 0.22)
    nb = EDL[j + 1][0] if j + 1 < len(EDL) else b + 1
    flash = 0.0; shake = (0, 0)
    if kind == "end":
        return credits(t)
    nm = _nm(a) if ("nm" in a or isinstance(a.get("i"), int)) else None
    if kind == "fill":
        img = fill_still(nm, zoom=a.get("zoom", 1.0) * (1 + 0.06 * hit), cx=_cx(nm, a))
        if a.get("feat"):
            pa = ease((t - beat_t(72) - 0.1) / 0.3)
            put_halo(img, sprite("feat. 妈妈", F_ZH, 56, WHITE), 64, H - 320, pa, "lm")
            put(img, sprite("SPECIAL GUEST", F_MONO, 22, GOLD, tracking=5), 64, H - 255, pa, "lm")
    elif kind in ("card", "cardf"):
        img = card(nm, t, u, a["name"], a["sub"], a["col"], cx=_cx(nm, a))
        flash = 0.6 * hit
        shake = (int(14 * hit * math.sin(t * 80)), int(16 * hit))
    elif kind == "echo":
        im = still(nm)
        scale = H / im.shape[0] * (1.0 + 0.05 * hit)
        img = place(im, scale, DAD_CX, H + 6).astype(np.float32)
        for n, pn in enumerate(a["prev"]):
            img = cutout_on(img, pn, scale, H + 6, tint=P[(b + n) % len(P)], alpha=0.35 + 0.15 * n)
        img = cutout_on(img, nm, scale, H + 6)
    elif kind == "face":
        z = 1.0 + 0.25 * (1 - eo(u / 0.3))
        img = fill_still(nm, zoom=z)
        flash = 0.35 * hit
        col = P[int(b * 2) % len(P)]
        img = img * (1 - 0.2 * hit) + np.float32(col[::-1]) * 0.2 * hit
    elif kind == "live":
        img = live_clip(nm, u, a["segs"], a.get("cx0"), a.get("cx1"), a.get("zoom", 1.0))
    elif kind in ("cut", "cutf"):
        echo = tuple((NAME[e], P[(b + n + 1) % len(P)], (-70 if n % 2 == 0 else 70)) for n, e in enumerate(a.get("echo", ())))
        col = a["col"]
        if kind == "cutf":                                                  # one person out of a pair, framed on her
            pic, al, M = fill_matte(nm, 1.15, _cx(nm, a))
            img = np.zeros((H, W, 3), np.float32) + np.float32(col[::-1])
            ys, xs = np.nonzero(al[..., 0] > 0.5)
            c = (float(xs.mean()), float(ys.mean())) if len(xs) else (540, 900)
            img = burst(img, c, WHITE, t, a=0.35)
            img = img * (1 - al) + pic * al
        else:
            img = np.zeros((H, W, 3), np.float32) + np.float32(col[::-1])
            if a.get("burst"):
                img = burst(img, (540, 820), WHITE, t, a=0.4)
            w = a.get("word")
            if w:
                put(img, sprite(w, F_ZH if a.get("font") == "zh" else F_COND, 520 if a.get("font") == "zh" else 700, WHITE, outline=10), 540 + 24 * math.sin(t * 2.2), 600, 0.85)
            im = still(nm); sc = 1500.0 / im.shape[0]
            for n, (en, ecol, dx) in enumerate(echo):
                img = cutout_on(img, en, sc, H, x_off=dx, tint=ecol, alpha=0.45, cx=centre_x(en))
            img = cutout_on(img, nm, sc, H, cx=centre_x(nm))
        flash = 0.5 * hit
        shake = (int(14 * hit * math.sin(t * 80)), int(16 * hit))
    elif kind == "panels":
        img = panels([NAME[i] for i in a["i"]], u, a.get("cxs"))
        flash = 0.3 * hit
    elif kind == "vs":
        img = panels([NAME[a["a"]], NAME[a["b"]]], u, None, gap=10)
        s = 1.0 + 0.8 * (1 - eo((u - BEAT) / 0.15)) if u >= BEAT else 0
        if u >= BEAT:
            rgb, al_ = sprite("VS", F_COND, 380, GOLD, tracking=4)
            rgb = cv2.resize(rgb, None, fx=s, fy=s); al_ = cv2.resize(al_, None, fx=s, fy=s)
            put_halo(img, (rgb, al_), 540, 960, 1.0, spread=18, strength=0.8)
        flash = 0.4 * max(hit, pulse(t, t_hit + BEAT, 0.2))
        shake = (int(16 * pulse(t, t_hit + BEAT, 0.3) * math.sin(t * 80)), 0)
    elif kind == "mov":
        dur = (nb - b) * BEAT + 0.1
        fr = mov_wide(a["name"], a["t0"], round(dur + 0.2, 2))
        f = fr[int(clamp(u * 60, 0, len(fr) - 1))]
        img = np.zeros((H, W, 3), np.float32)
        z = 1.0 + 0.04 * hit
        bh = int(608 * 1.25)
        big = cv2.resize(f, (int(1080 * 1.25 * z), int(bh * z)), interpolation=cv2.INTER_AREA).astype(np.float32)
        x0 = int((big.shape[1] - W) * a["x"]); y0 = (big.shape[0] - bh) // 2
        top = (H - bh) // 2
        img[top:top + bh] = big[y0:y0 + bh, x0:x0 + W]
        ta = ease((t - beat_t(60)) / 0.25)
        put(img, sprite("无人机", F_ZH, 150, (255, 246, 230), tracking=24), 540, top - 210, ta)
        put(img, sprite("PILOTS  ·  HAO & ISABELLE", F_MONO, 26, GOLD, tracking=6), 540, top - 90, ta * 0.95)
        put(img, sprite("CAM-01 · %s · %.1fs" % (a["name"].replace("IMG_", ""), a["t0"] + u), F_MONO, 22, (170, 166, 158), tracking=3), 540, top + bh + 70, ta * 0.8)
        if b == 60:
            flash = 0.5 * hit
    elif kind == "spin":
        r = a["rot"] * (0.6 + 0.4 * eo(u / (0.5 * BEAT)))
        img = fill_still(nm, zoom=1.35, rot=r)
        flash = 0.15 * hit
        shake = (int(16 * hit * math.sin(t * 70)), int(10 * hit))
    elif kind == "band":
        im = still(nm)
        z = a.get("zoom", 1.0) * (1 + 0.03 * hit)
        bw = int(W * z); bh = int(im.shape[0] * bw / im.shape[1])
        pic = cv2.resize(im, (bw, bh), interpolation=cv2.INTER_AREA).astype(np.float32)
        img = np.zeros((H, W, 3), np.float32)
        x0 = (bw - W) // 2; top = (H - bh) // 2
        img[max(top, 0):top + bh] = pic[max(0, -top):, x0:x0 + W][:H]
    # words that ride on a shot
    word = a.get("word")
    if word and kind in ("fill", "face", "live"):
        wa = ease(u / 0.1) * (1 - ease((t - beat_t(b + 2)) / 0.3))
        s = 1.0 + 0.5 * (1 - eo(u / 0.14))
        rgb, al_ = sprite(word, F_ZH if any(ord(ch) > 0x2E80 for ch in word) else F_COND, 300 if word != "JUMP" else 420, GOLD, tracking=8)
        rgb = cv2.resize(rgb, None, fx=s, fy=s); al_ = cv2.resize(al_, None, fx=s, fy=s)
        put_halo(img, (rgb, al_), 540, 360, wa, spread=18, strength=0.75)
    elif word and kind == "cutf":
        put_halo(img, sprite(word, F_DIDOT, 140, WHITE, tracking=8), 540, 300, ease(u / 0.12), spread=16, strength=0.6)
    # the house style, on every beat: a punch-in on the downbeats, colour fringes on the snare, light leaks every two bars
    kb = (t - T0) / BEAT
    on_shot_start = abs(kb - b) < 1e-6 or u < 0.13
    if b == int(b) and int(b) % 4 == 0 and u < 0.13:
        img = zoom_blur(img, 1 - u / 0.13)
    sn = max(pulse(t, beat_t(math.floor(kb)), 0.14) if math.floor(kb) % 2 == 1 else 0.0, 0.0)
    img = rgb_split(img, 16 * sn)
    lp = ((kb - 8) % 8) / 2.0
    img = light_leak(img, lp, 0.32)
    return finish(img, t, flash=flash, shake=shake)


def render(t):
    if t < T_DROP:
        return sc_intro(t)
    return sc_edl(t)


# ---------- commands ----------
def cmd_video(t0, t1, out):
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "%dx%d" % (W, H), "-r", str(FPS), "-i", "-",
                          "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "17",
                          "-x264-params", "colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv", out], stdin=subprocess.PIPE)
    n0, n1 = int(round(t0 * FPS)), int(round(t1 * FPS))
    for k in range(n0, n1):
        p.stdin.write(render(k / FPS).tobytes())
        if k % 60 == 0:
            print("t=%.1f" % (k / FPS), flush=True)
    p.stdin.close(); p.wait(); print(out)


def cmd_mux(video, out, t0=0.0):
    import re
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video], capture_output=True, text=True).stdout)
    tmp = out + ".music.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t0), "-t", str(dur), "-i", MUSIC, "-af", "afade=t=out:st=%.2f:d=0.6" % (dur - 0.6), "-ar", "48000", tmp], check=True)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    gain = -14.0 - float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-i", tmp, "-c:v", "copy", "-af", "volume=%.2fdB,alimiter=limit=0.8:level=disabled" % gain,
                    "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", "-shortest", out], check=True)
    os.remove(tmp); print(out)


if __name__ == "__main__":
    c = sys.argv[1] if len(sys.argv) > 1 else ""
    if c == "still":
        t = float(sys.argv[2]); o = sys.argv[3] if len(sys.argv) > 3 else os.path.join(ROOT, "look", "mv_%05.2f.jpg" % t)
        cv2.imwrite(o, render(t), [cv2.IMWRITE_JPEG_QUALITY, 90]); print(o)
    elif c == "video":
        cmd_video(float(sys.argv[2]), float(sys.argv[3]), sys.argv[4])
    elif c == "mux":
        cmd_mux(sys.argv[2], sys.argv[3], float(sys.argv[4]) if len(sys.argv) > 4 else 0.0)
    else:
        print(__doc__)
