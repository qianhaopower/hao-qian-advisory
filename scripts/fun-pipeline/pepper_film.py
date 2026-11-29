#!/usr/bin/env python3
"""不可能的任务：撒胡椒 — a 46 s spy-thriller parody cut from one 15 s phone clip (IMG_3389.MOV:
a restaurant pepper shaker whose holes are smaller than the cracked pepper inside it).

The joke only works if the precision is real, so every number on screen is measured:
  measure_lid.py     -> work/lid.json     13 holes, diameters from the 4K freeze frame (lid = 38 mm reference)
  measure_grains.py  -> work/grains.json  37 grains, narrowest side (cap skirt = 38 mm reference)
  shake count        -> SHAKES_1 / SHAKES_2 below, from frame-to-frame motion (16 strokes)
Cuts sit on the bar grid of the music (Movement Proposition, Kevin MacLeod, CC BY 4.0, from 99.09 s).

  pepper_film.py still <tau> [out.jpg]   one frame, for checking
  pepper_film.py video                   work/video.mp4
  pepper_film.py audio                   work/audio.wav   (music + drawn UI sounds; no synth pads)
  pepper_film.py mux <out.mp4>           final file, -14 LUFS
PEPPER_LANG=en in front of still / video / mux gives the English edition (work/video_en.mp4): the same cuts and
the same soundtrack, every word on screen in English. PEPPER_POSTER=1 with `still 45.0` gives the site poster.
Run with /usr/bin/python3 (cv2, PIL, numpy, scipy)."""
import os, sys, json, math, subprocess, functools
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.expanduser(os.environ.get("PEPPER_WORK", "~/Movies/Fun-videos/pepper-shaker"))
WORK = os.path.join(ROOT, "work")
MUSIC = os.path.join(ROOT, "music", "Movement_Proposition.mp3")
MUSIC_T0 = 99.09                       # film second 0 = this second of the track (a bar line)
W, H, FPS = 1080, 1920, 30
EN = os.environ.get("PEPPER_LANG", "zh") == "en"   # the English edition: same cuts, same sound, the words on screen in English


def Z(zh, en):
    return en if EN else zh

# ---------- timeline (seconds of film) ----------
BAR = 1.904; BEAT = BAR / 4
T_SW1, T_SW2, T_SW3, T_SW4 = 1.81, 5.26, 9.53, 12.82      # the four bass swells of the quiet section
T_DRIVE = 17.13                                            # full orchestra enters


def B(k):                                                  # bar k of the drive
    return T_DRIVE + k * BAR


T_LIVE1 = T_SW2 - 77 / 30         # 2.69: the first frame starts moving so that frame 77 lands on swell 2
T_GRAIN = T_SW2                   # freeze on the grains
T_LID_LIVE = T_SW4                # live turn to the lid (frames 96 -> 115)
T_LID = T_SW4 + 19 / 30           # 13.45 freeze on the lid
T_HOLE = T_DRIVE                  # zoom into one hole
T_CMP = B(2)                      # 20.94 pass-through diagram
T_FLIP = B(4)                     # 24.75 "硬摇"
T_SHAKE1 = B(5)                   # 26.65
T_CHECK = B(6)                    # 28.55 mid-shake look at the lid
T_CHECK_FREEZE = T_CHECK + 11 / 30
T_SHAKE2 = 30.94
T_REPLAY = B(8)                   # 32.36 four replay punches on the beat
T_DOWN = B(9)                     # 34.27 he gives up and puts it down (frames 305 -> 400)
T_STAMP = B(10)                   # 36.17 last hit of the music
T_PALM = T_DOWN + 95 / 30         # 37.43 open palm, music has ended
T_PALM_FREEZE = T_PALM + 20 / 30  # 38.10 — frames 404-424 are the still, sharp open palm
T_V0, T_V1, T_V2 = 38.30, 39.00, 39.70   # verdict lines
T_END = 42.60                     # end card
T_OUT = 46.00
NFRAMES = int(round(T_OUT * FPS))

SHAKES_1 = [196, 201, 206, 211, 217, 222, 227, 232, 237, 241, 246]   # source frames of each stroke
SHAKES_2 = [278, 283, 288, 293, 298]
SHAKE2_F0, SHAKE2_RATE = 262, 40 / (T_REPLAY - T_SHAKE2)             # frames 262 -> 302


def stroke_times():
    a = [T_SHAKE1 + (f - 196) / 30 for f in SHAKES_1]
    b = [T_SHAKE2 + (f - SHAKE2_F0) / SHAKE2_RATE for f in SHAKES_2]
    return a + b


STROKES = stroke_times()
REPLAYS = [(198, 1.30, 420, 820), (224, 1.60, 400, 860), (284, 1.45, 420, 800), (238, 1.90, 380, 900)]

# ---------- measured data ----------
LID = json.load(open(os.path.join(WORK, "lid.json")))
GR = json.load(open(os.path.join(WORK, "grains.json")))
HOLES = LID["holes"]
HOLE_MM = round(LID["hole_mm_median"], 1)
GRAINS = GR["grains"]
GRAIN_MM = round(GR["short_mm_median"] + 1e-6, 1)
N_PASS = sum(1 for g in GRAINS if g["short_mm"] < LID["hole_mm_median"])
_gcx = float(np.mean([g["cx"] for g in GRAINS])); _gcy = float(np.mean([g["cy"] for g in GRAINS]))
REP_GRAIN = min((g for g in GRAINS if g["long_px"] / g["short_px"] < 1.7),
                key=lambda g: abs(g["short_mm"] - GR["short_mm_median"]) + 0.0006 * math.hypot(g["cx"] - _gcx, g["cy"] - _gcy))
REP_HOLE = min(HOLES, key=lambda h: abs(h["d_mm"] - LID["hole_mm_median"]))
HOLE_ORDER = sorted(range(len(HOLES)), key=lambda i: (round(HOLES[i]["y"] / 130), HOLES[i]["x"]))
CHECK_HOLES = [(975, 1385), (665, 1465), (830, 1520), (980, 1555), (1120, 1585), (675, 1620), (840, 1670),
               (965, 1715), (535, 1730), (670, 1780), (835, 1810), (955, 1850), (650, 1930)]   # frame 264, 4K
CHECK_SPECK = (1410, 2065)        # one of the two crumbs that were on the table before the first shake (seen at frame 184)
SHAKER_BOX = (300, 720, 740, 1555)   # frame 0, 1080-scale

# ---------- colours (RGB) ----------
CYAN = (110, 232, 255); AMBER = (255, 196, 64); RED = (255, 72, 60); GREEN = (96, 255, 160)
WHITE = (255, 255, 255); INK = (12, 14, 18); GOLD = (255, 214, 66)

F_ZH = os.path.expanduser("~/Video Studio/work/fonts/SourceHanSansSC-Heavy.otf")
F_MONO = ("/System/Library/Fonts/Menlo.ttc", 1)
F_NUM = ("/System/Library/Fonts/Supplemental/DIN Condensed Bold.ttf", 0)


# ---------- small maths ----------
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def seg(t, a, b):
    return clamp((t - a) / (b - a)) if b > a else float(t >= a)


def eo(p):                          # ease out
    return 1 - (1 - p) ** 3


def eio(p):                         # ease in-out
    return p * p * (3 - 2 * p)


def lerp(a, b, p):
    return a + (b - a) * p


def pulse(t, t0, d=0.25):           # 1 at t0, back to 0 after d
    return clamp(1 - (t - t0) / d) if t >= t0 else 0.0


# ---------- sources ----------
@functools.lru_cache(maxsize=6)
def _frame(i):
    return cv2.imread(os.path.join(WORK, "frames", "f%04d.jpg" % (i + 1)))


_STILLS = {}


def _still(n):
    if n not in _STILLS:
        _STILLS[n] = cv2.imread(os.path.join(WORK, "k4", "k%04d.jpg" % n))
    return _STILLS[n]


def _crop(img, cx, cy, s):
    """Show img so that source point (cx, cy) is at screen centre, at s screen px per source px."""
    ih, iw = img.shape[:2]
    cw, ch = W / s, H / s
    cx = clamp(cx, cw / 2, iw - cw / 2); cy = clamp(cy, ch / 2, ih - ch / 2)
    x0, y0 = cx - cw / 2, cy - ch / 2
    xi, yi = int(math.floor(x0)), int(math.floor(y0))
    xe, ye = min(iw, int(math.ceil(x0 + cw)) + 1), min(ih, int(math.ceil(y0 + ch)) + 1)
    sub = img[yi:ye, xi:xe]
    M = np.float32([[s, 0, -(x0 - xi) * s], [0, s, -(y0 - yi) * s]])
    if s < 0.75:                                            # downscale: average first, then place
        k = 0.5
        sub = cv2.resize(sub, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        M = np.float32([[s / k, 0, -(x0 - xi) * s], [0, s / k, -(y0 - yi) * s]])
    out = cv2.warpAffine(sub, M, (W, H), flags=cv2.INTER_CUBIC if s > 1 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return out, (x0, y0, s)


def live(fi, z=1.0, cx=540, cy=960):
    img = _frame(int(clamp(fi, 0, 442)))
    if z == 1.0:
        return img.copy(), (0.0, 0.0, 1.0)
    return _crop(img, cx, cy, z)


def still(n, cx, cy, z):            # z = 1 shows the whole 4K frame
    return _crop(_still(n), cx, cy, 0.5 * z)


def S(view, x, y):                  # source point -> screen point
    x0, y0, s = view
    return ((x - x0) * s, (y - y0) * s)


def _grade_lut():
    x = np.arange(256) / 255.0
    sc = x - 0.022 * np.sin(2 * np.pi * x)                  # gentle contrast, nothing gets darker overall
    r = np.clip(sc * 1.02 + 0.004, 0, 1); g = np.clip(sc * 1.00 + 0.004, 0, 1)
    b = np.clip(sc * 0.975 + 0.022 * (1 - x) + 0.004, 0, 1)  # a little teal in the shadows, warm highlights
    return (np.stack([b, g, r], -1) * 255).round().astype(np.uint8).reshape(256, 1, 3)


GRADE = _grade_lut()


def grade(img):
    return cv2.LUT(img, GRADE)


# ---------- text ----------
@functools.lru_cache(maxsize=None)
def _font(key, size):
    if key == "zh":
        return ImageFont.truetype(F_ZH, size)
    p, idx = F_MONO if key == "mono" else F_NUM
    return ImageFont.truetype(p, size, index=idx)


def _is_cjk(ch):
    o = ord(ch)
    return o >= 0x2E80 or ch in "·—“”‘’…＞＜×°"


@functools.lru_cache(maxsize=4096)
def sprite(text, size, rgb=WHITE, latin="mono", stroke=0, stroke_rgb=INK, zh_scale=1.0):
    """Text -> premultiplied BGRA. Chinese runs in Source Han Heavy, Latin runs in Menlo Bold or DIN Condensed."""
    runs = []
    for ch in text:
        k = "zh" if _is_cjk(ch) else latin
        if runs and runs[-1][0] == k:
            runs[-1][1] += ch
        else:
            runs.append([k, ch])
    fonts = [(_font(k, int(round(size * (zh_scale if k == "zh" else 1.0)))), s) for k, s in runs]
    pad = stroke + 6
    asc = max((f.getmetrics()[0] for f, _ in fonts), default=size)
    dsc = max((f.getmetrics()[1] for f, _ in fonts), default=0)
    wid = sum(f.getlength(s) for f, s in fonts)
    im = Image.new("RGBA", (int(wid) + 2 * pad + 2, asc + dsc + 2 * pad), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    x = pad
    for f, s in fonts:
        d.text((x, pad + asc), s, font=f, fill=rgb + (255,), anchor="ls", stroke_width=stroke, stroke_fill=stroke_rgb + (255,))
        x += f.getlength(s)
    a = np.asarray(im).astype(np.float32)
    al = a[..., 3:4] / 255.0
    out = np.concatenate([a[..., 2:3] * al, a[..., 1:2] * al, a[..., 0:1] * al, a[..., 3:4]], -1)
    return out


def put(L, spr, x, y, alpha=1.0, anchor="lt", scale=1.0):
    """Composite a premultiplied sprite over the HUD layer. anchor: l/c/r + t/m/b."""
    if alpha <= 0.003:
        return
    if scale != 1.0:
        spr = cv2.resize(spr, None, fx=scale, fy=scale, interpolation=cv2.INTER_LINEAR)
    h, w = spr.shape[:2]
    x = x - (w / 2 if anchor[0] == "c" else w if anchor[0] == "r" else 0)
    y = y - (h / 2 if anchor[1] == "m" else h if anchor[1] == "b" else 0)
    x, y = int(round(x)), int(round(y))
    x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + w, W), min(y + h, H)
    if x1 <= x0 or y1 <= y0:
        return
    s = spr[y0 - y:y1 - y, x0 - x:x1 - x] * alpha
    reg = L[y0:y1, x0:x1].astype(np.float32)
    L[y0:y1, x0:x1] = np.clip(s + reg * (1 - s[..., 3:4] / 255.0), 0, 255).astype(np.uint8)


def text(L, s, x, y, size, rgb=WHITE, alpha=1.0, anchor="lt", latin="mono", stroke=None, scale=1.0, zh_scale=1.0):
    if stroke is None:                                         # small text always carries a thin ink edge (white napkin behind it)
        stroke = 3 if size <= 44 else 0
    if s:
        put(L, sprite(s, size, rgb, latin, stroke, INK, zh_scale), x, y, alpha, anchor, scale)


def typed(s, t, t0, cps=12.0):
    return s[:int(clamp((t - t0) * cps, 0, len(s)))]


def fit(s, size, maxw, latin="num", stroke=0):
    """The largest size <= `size` at which s is no wider than maxw px (English lines run longer than the Chinese they replace)."""
    while size > 14 and sprite(s, size, WHITE, latin, stroke).shape[1] - 2 * (stroke + 6) > maxw:
        size -= 2
    return size


def en_only(s):
    """'PHASE 2 · 测量 MEASURE' -> 'PHASE 2 · MEASURE'."""
    return " ".join("".join(ch for ch in s if ord(ch) < 0x2E80).split())


# ---------- HUD drawing (premultiplied BGRA layer) ----------
def col(rgb, a=1.0):
    return (rgb[2] * a, rgb[1] * a, rgb[0] * a, 255 * a)


def P(p):
    return (int(round(p[0])), int(round(p[1])))


def line(L, p1, p2, rgb=CYAN, a=1.0, th=2):
    if a > 0.003:
        cv2.line(L, P(p1), P(p2), col(rgb, a), th, cv2.LINE_AA)


def box(L, x0, y0, x1, y1, rgb=INK, a=0.5):
    if a > 0.003:
        x0, y0, x1, y1 = [int(round(v)) for v in (max(x0, 0), max(y0, 0), min(x1, W), min(y1, H))]
        if x1 > x0 and y1 > y0:
            reg = L[y0:y1, x0:x1].astype(np.float32)
            L[y0:y1, x0:x1] = np.clip(np.array(col(rgb, a), np.float32) + reg * (1 - a), 0, 255).astype(np.uint8)


def brackets(L, x0, y0, x1, y1, rgb=CYAN, a=1.0, ln=46, th=4):
    for (x, y, dx, dy) in ((x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)):
        line(L, (x, y), (x + dx * ln, y), rgb, a, th); line(L, (x, y), (x, y + dy * ln), rgb, a, th)


def ring(L, c, r, rgb=CYAN, a=1.0, th=2, p=1.0, start=-90):
    if a > 0.003 and r > 0.5:
        cv2.ellipse(L, P(c), (int(round(r)), int(round(r))), 0, start, start + 360 * p, col(rgb, a), th, cv2.LINE_AA)


def dim_line(L, p1, p2, rgb=AMBER, a=1.0, th=3, tick=22, ext=0.0):
    """Engineering dimension: a line with perpendicular end ticks and arrowheads."""
    x1, y1 = p1; x2, y2 = p2
    d = math.hypot(x2 - x1, y2 - y1) or 1
    ux, uy = (x2 - x1) / d, (y2 - y1) / d
    nx, ny = -uy, ux
    line(L, p1, p2, rgb, a, th)
    for (x, y, sgn) in ((x1, y1, 1), (x2, y2, -1)):
        line(L, (x + nx * tick, y + ny * tick), (x - nx * tick, y - ny * tick), rgb, a, th)
        ah = min(18, d * 0.3)
        line(L, (x, y), (x + sgn * ux * ah + nx * ah * 0.45, y + sgn * uy * ah + ny * ah * 0.45), rgb, a, th)
        line(L, (x, y), (x + sgn * ux * ah - nx * ah * 0.45, y + sgn * uy * ah - ny * ah * 0.45), rgb, a, th)
        if ext:
            line(L, (x - nx * tick, y - ny * tick), (x - nx * (tick + ext), y - ny * (tick + ext)), rgb, a * 0.6, 1)


def panel(L, x0, y0, x1, y1, a=1.0, rgb=CYAN, fill=0.55):
    box(L, x0, y0, x1, y1, INK, fill * a)
    brackets(L, x0, y0, x1, y1, rgb, 0.9 * a, ln=18, th=2)


def bigline(L, zh, en, y, a=1.0, size=76, rgb=WHITE, en_rgb=CYAN, pad=34):
    """A plate with one Chinese line and its small English shadow."""
    if a <= 0.003 or not zh:
        return
    if EN:
        size = fit(zh, size + 8, 930)
    sp = sprite(zh, size, rgb, "num", 0)
    w = sp.shape[1]
    se = sprite(en, 25, en_rgb) if en else None
    if se is not None:
        w = max(w, se.shape[1])
    hh = size * 0.78
    panel(L, 540 - w / 2 - pad, y - hh - 6, 540 + w / 2 + pad, y + hh + (44 if en else 6), a)
    put(L, sp, 540, y, a, "cm")
    if se is not None:
        put(L, se, 540, y + hh + 16, a * 0.95, "cm")


def readout(L, label, value, unit, y, a=1.0, vrgb=AMBER, en="", vsize=190, lsize=62, bump=1.0):
    """label  BIG-NUMBER  unit, centred on one plate."""
    if a <= 0.003:
        return
    sl = sprite(label, lsize, WHITE, "num"); sv = sprite(value, vsize, vrgb, "num"); su = sprite(unit, lsize, WHITE, "num")
    if bump != 1.0:
        sv = cv2.resize(sv, None, fx=bump, fy=bump)
    gap = 14
    w = sl.shape[1] + sv.shape[1] + su.shape[1] + 2 * gap
    x = 540 - w / 2
    panel(L, x - 30, y - 118, x + w + 30, y + (118 if en else 92), a)
    put(L, sl, x, y + 6, a, "lm"); x += sl.shape[1] + gap
    put(L, sv, x, y + 12, a, "lm"); x += sv.shape[1] + gap
    put(L, su, x, y + 6, a, "lm")
    if en:
        text(L, en, 540, y + 92, 24, CYAN, a * 0.95, "cm")


def grid(L, a, step=120, off=0.0):
    if a <= 0.003:
        return
    for x in range(int(off) % step, W, step):
        line(L, (x, 0), (x, H), CYAN, a, 1)
    for y in range(int(off) % step, H, step):
        line(L, (0, y), (W, y), CYAN, a, 1)


def chrome(L, t, a=1.0, phase=""):
    """The always-on instrument frame: corners, REC, clock, place, operation name."""
    if a <= 0.003:
        return
    k = eo(seg(t, 0.0, 0.5))
    m = 40
    brackets(L, m, 132, W - m, H - 250, CYAN, 0.75 * a * k, ln=int(64 * k) + 1, th=3)
    if int(t * 2) % 2 == 0:
        cv2.circle(L, (74, 181), 9, col(RED, a), -1, cv2.LINE_AA)
    text(L, "REC  CAM-01  4K", 94, 181, 24, WHITE, 0.92 * a, "lm")
    text(L, Z("OP PEPPERFALL · 落椒行动", "OP PEPPERFALL · EYES ONLY"), 64, 220, 24, CYAN, 0.9 * a * seg(t, 0.25, 0.6), "lm", zh_scale=0.95)
    mm, ss = int(t // 60), t % 60
    text(L, "T+%02d:%05.2f" % (mm, ss), W - 64, 181, 24, WHITE, 0.92 * a, "rm")
    text(L, "MELBOURNE 37.81°S 144.96°E", W - 64, 220, 22, CYAN, 0.9 * a * seg(t, 0.25, 0.6), "rm")
    if phase:
        text(L, en_only(phase) if EN else phase, 540, H - 292, 24, CYAN, 0.85 * a, "cm", zh_scale=0.95)
    for i in range(0, 13):                                   # a ruler on the left edge that creeps with time
        y = 420 + i * 90 + (t * 14) % 90
        line(L, (m, y), (m + (22 if i % 3 == 0 else 12), y), CYAN, 0.5 * a * k, 2)


# ---------- finishing ----------
def finish(base, L, flash=0.0, glitch=0.0, red=0.0, shake=(0, 0)):
    out = base.astype(np.float32)
    if shake != (0, 0):
        L = np.roll(L, shake, axis=(1, 0))
    a = L[..., 3:4].astype(np.float32) / 255.0
    rgb = L[..., :3].astype(np.float32)
    out = out * (1 - a) + rgb
    small = cv2.resize(L[..., :3], (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    glow = cv2.resize(cv2.GaussianBlur(small, (0, 0), 3.2), (W, H), interpolation=cv2.INTER_LINEAR).astype(np.float32)
    out += 0.55 * glow
    if red > 0:
        v = _vignette() * red
        out[..., 2] += 150 * v; out[..., 1] -= 30 * v; out[..., 0] -= 30 * v
    if flash > 0:
        out = out * (1 - flash) + 255 * flash
    out = np.clip(out, 0, 255).astype(np.uint8)
    if glitch > 0:
        d = int(18 * glitch)
        out[..., 2] = np.roll(out[..., 2], d, axis=1); out[..., 0] = np.roll(out[..., 0], -d, axis=1)
        rs = np.random.RandomState(int(glitch * 1000) + 7)
        for _ in range(5):
            y = rs.randint(0, H - 60); hh = rs.randint(10, 60)
            out[y:y + hh] = np.roll(out[y:y + hh], rs.randint(-60, 60), axis=1)
    return out


@functools.lru_cache(maxsize=1)
def _vignette():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.maximum(np.abs(xx - W / 2) / (W / 2), np.abs(yy - H / 2) / (H / 2))
    return np.clip((d - 0.72) / 0.28, 0, 1) ** 1.5


def enhance(img, k):                # the "ENHANCE" unsharp pass
    if k <= 0.01:
        return img
    bl = cv2.GaussianBlur(img, (0, 0), 5)
    return cv2.addWeighted(img, 1 + 1.1 * k, bl, -1.1 * k, 0)


def magnifier(base, n, sx, sy, si, C, R, k, amount=0.7):
    """Paste a round enlargement of 4K still n around source point (sx, sy) onto base, si screen px per source px.
    Returns the source->screen mapping inside the glass (None while it is still closed)."""
    r = int(R * k)
    if r < 8:
        return None
    img = _still(n)
    half = R / si
    x0, y0 = int(round(sx - half)), int(round(sy - half))
    crop = img[y0:y0 + int(round(2 * half)), x0:x0 + int(round(2 * half))]
    big = grade(enhance(cv2.resize(crop, (2 * R, 2 * R), interpolation=cv2.INTER_CUBIC), amount))
    if r != R:
        big = cv2.resize(big, (2 * r, 2 * r), interpolation=cv2.INTER_AREA)
    yy, xx = np.mgrid[-r:r, -r:r]
    m = np.clip((r - np.hypot(xx + 0.5, yy + 0.5)) / 1.5, 0, 1)[..., None].astype(np.float32)
    x1, y1 = int(C[0]) - r, int(C[1]) - r
    reg = base[y1:y1 + 2 * r, x1:x1 + 2 * r].astype(np.float32)
    base[y1:y1 + 2 * r, x1:x1 + 2 * r] = (reg * (1 - m) + big.astype(np.float32) * m).astype(np.uint8)
    kk = r / R
    return lambda x, y: (C[0] + (x - sx) * si * kk, C[1] + (y - sy) * si * kk)


def glass_rim(L, C, r, a, label, src, rgb=CYAN):
    """The rim of the magnifier, its ticks, its label, and the leader back to the thing it enlarges.
    Whatever the HUD drew underneath is wiped first: the glass shows the enlargement, not the overlay behind it."""
    cv2.circle(L, P(C), int(r), (0, 0, 0, 0), -1, cv2.LINE_AA)
    ring(L, C, r, rgb, a, 5)
    ring(L, C, r + 12, rgb, 0.45 * a, 1)
    for i in range(0, 360, 15):
        th = math.radians(i)
        l = 16 if i % 45 == 0 else 8
        line(L, (C[0] + math.cos(th) * (r - l), C[1] + math.sin(th) * (r - l)), (C[0] + math.cos(th) * r, C[1] + math.sin(th) * r), rgb, 0.8 * a, 2)
    d = math.hypot(src[0] - C[0], src[1] - C[1]) or 1
    e = (C[0] + (src[0] - C[0]) / d * (r + 12), C[1] + (src[1] - C[1]) / d * (r + 12))
    if d > r + 30:
        line(L, src, e, rgb, 0.9 * a, 2)
        ring(L, src, 10, rgb, a, 2)
    text(L, label, C[0], C[1] + r + 34, 26, rgb, a, "cm", zh_scale=1.0)


def flash_at(t, t0, d=0.2, peak=0.85):
    return peak * clamp(1 - (t - t0) / d) ** 2 if t >= t0 else 0.0


def glitch_at(t, t0, d=0.1):
    return clamp(1 - (t - t0) / d) if t0 <= t < t0 + d else 0.0


# ---------- scenes ----------
def sc_open(t):
    """0 - 5.26: the mission, the lock, the hand."""
    if t < T_LIVE1:
        base, view = live(0)
    else:
        base, view = live((t - T_LIVE1) * 30)
    base = grade(base)
    L = np.zeros((H, W, 4), np.uint8)
    chrome(L, t, phase="PHASE 1 · 侦察 RECON")
    # mission line
    a1 = seg(t, 0.25, 0.4) * (1 - seg(t, 3.9, 4.2))
    ms = Z("任务：往菜里撒点胡椒", "MISSION: PUT PEPPER ON THE FOOD")
    msz = fit(ms, 84, 880) if EN else 76
    zh = typed(ms, t, 0.35, len(ms) / 1.0)                       # typed over one second in either language
    if a1 > 0:
        full = sprite(ms, msz, WHITE, "num")
        w = full.shape[1]
        my = 384
        panel(L, 540 - w / 2 - 34, my - 66, 540 + w / 2 + 34, my + 104, a1)
        text(L, zh, 540 - w / 2, my, msz, WHITE, a1, "lm", "num")
        if len(zh) < len(ms) and int(t * 6) % 2 == 0:
            cw = sprite(zh, msz, WHITE, "num").shape[1] - 12 if zh else 0
            box(L, 540 - w / 2 + cw + 6, my - 36, 540 - w / 2 + cw + 30, my + 36, CYAN, a1)
        text(L, typed(Z("MISSION: PUT SOME PEPPER ON THE FOOD", "EXPECTED DIFFICULTY: NONE"), t, 1.0, 40), 540, my + 74, 25, CYAN, a1, "cm")
    text(L, Z("绝密 TOP SECRET", "TOP SECRET"), 64, 262, 26, RED, 0.95 * seg(t, 0.1, 0.3) * (1 - seg(t, 4.2, 4.5)), "lm", zh_scale=0.95)
    # searching reticle, then the lock
    x0, y0, x1, y1 = SHAKER_BOX
    if t < T_SW1:
        p = seg(t, 0.5, T_SW1)
        if p > 0:
            cx = 540 + 300 * math.sin(t * 5.1) * (1 - p); cy = 1100 + 260 * math.cos(t * 3.7) * (1 - p) + (1130 - 1100) * p
            ring(L, (cx, cy), 60, CYAN, 0.8, 2); line(L, (cx - 90, cy), (cx + 90, cy), CYAN, 0.6, 1); line(L, (cx, cy - 90), (cx, cy + 90), CYAN, 0.6, 1)
            text(L, "SEARCHING…", cx + 76, cy - 70, 22, CYAN, 0.9, "lm")
    else:
        p = eo(seg(t, T_SW1, T_SW1 + 0.35))
        gone = 1 - seg(t, T_LIVE1 + 0.95, T_LIVE1 + 1.25)         # the hand takes it away
        bx0, by0, bx1, by1 = lerp(60, x0, p), lerp(480, y0, p), lerp(1020, x1, p), lerp(1740, y1, p)
        rgbb = GREEN if p >= 1 else CYAN
        blink = 1.0 if (p < 1 or t > T_SW1 + 0.9 or int((t - T_SW1) * 10) % 2 == 0) else 0.35
        brackets(L, bx0, by0, bx1, by1, rgbb, gone * blink, ln=54, th=5)
        if p >= 1:
            cxm, cym = (x0 + x1) / 2, (y0 + y1) / 2
            line(L, (cxm - 26, cym), (cxm + 26, cym), GREEN, 0.8 * gone, 2); line(L, (cxm, cym - 26), (cxm, cym + 26), GREEN, 0.8 * gone, 2)
            pa = seg(t, T_SW1 + 0.3, T_SW1 + 0.5) * gone
            panel(L, 758, 800, 1040, 1108, pa, GREEN)
            text(L, Z("目标锁定", "TARGET LOCKED"), 776, 846, fit("TARGET LOCKED", 58, 250) if EN else 58, GREEN, pa, "lm", "num")
            text(L, Z("TARGET LOCKED", "PEPPER SHAKER"), 778, 902, 24, WHITE, pa, "lm")
            line(L, (776, 928), (1022, 928), GREEN, 0.6 * pa, 1)
            text(L, Z("类型  胡椒瓶", "FILL  PEPPER"), 778, 962, 26, WHITE, pa, "lm", zh_scale=1.0)
            text(L, Z("数量  1", "QTY   1"), 778, 1002, 26, WHITE, pa, "lm")
            text(L, Z("盖印  STAINLESS", "MARK  STAINLESS"), 778, 1042, 26, WHITE, pa, "lm")
            text(L, Z("威胁  未知", "RISK  UNKNOWN"), 778, 1082, 26, AMBER, pa, "lm")
            line(L, (x1, 900), (758, 900), GREEN, 0.7 * pa, 2)
    # the hand
    ah = seg(t, T_LIVE1 + 0.25, T_LIVE1 + 0.4) * (1 - seg(t, T_LIVE1 + 1.5, T_LIVE1 + 1.8))
    if ah > 0:
        panel(L, 60, 1400, 452, 1508, ah, AMBER)
        text(L, Z("特工出手", "AGENT MOVES IN"), 80, 1440, Z(52, 60), AMBER, ah, "lm", "num")
        text(L, Z("AGENT HAND DETECTED", "HAND DETECTED"), 80, 1484, 22, WHITE, ah, "lm")
    af = seg(t, T_LIVE1 + 1.85, T_LIVE1 + 2.0)
    if af > 0:
        text(L, Z("对焦中… ACQUIRING", "ACQUIRING…"), 540, 384, 34, CYAN, af * (0.5 + 0.5 * (int(t * 8) % 2)), "cm", zh_scale=1.0)
    return finish(base, L, glitch=glitch_at(t, 0.0, 0.12))


def sc_grain(t):
    """5.26 - 12.82: freeze, enhance, outline 37 grains, measure one."""
    g = REP_GRAIN
    pz = eio(seg(t, T_GRAIN + 0.25, T_GRAIN + 1.3))
    p2 = eio(seg(t, T_SW3, T_SW3 + 0.5))
    z1 = lerp(1.0, 1.9, pz)
    z = z1
    cx = lerp(lerp(1080, 640, pz), g["cx"], p2)                 # pan so the chosen grain sits above the glass
    cy = lerp(lerp(1920, 2650, pz), 2830, p2)
    base, view = still(77, cx, cy, z)
    base = grade(enhance(base, 0.5 * seg(t, T_GRAIN + 1.0, T_GRAIN + 1.5)))
    GC, GR_, GSI = (540, 1235), 262, 4.2                        # the magnifier: centre, radius, screen px per 4K px
    mag = magnifier(base, 77, g["cx"], g["cy"], GSI, GC, GR_, eo(seg(t, T_SW3 + 0.1, T_SW3 + 0.5))) if p2 > 0 else None
    L = np.zeros((H, W, 4), np.uint8)
    grid(L, 0.07 * seg(t, T_GRAIN + 0.2, T_GRAIN + 0.6))
    chrome(L, t, phase="PHASE 2 · 测量 MEASURE")
    # captured / enhance tags
    ac = seg(t, T_GRAIN, T_GRAIN + 0.05) * (1 - seg(t, T_GRAIN + 0.9, T_GRAIN + 1.1))
    text(L, Z("定格 IMAGE CAPTURED", "IMAGE CAPTURED"), 540, 300, 34, WHITE, ac, "cm", zh_scale=1.0)
    ae = seg(t, T_GRAIN + 0.5, T_GRAIN + 0.65) * (1 - seg(t, T_SW3 - 0.2, T_SW3))
    if ae > 0:
        panel(L, 250, 262, 830, 346, ae)
        text(L, Z("图像增强 ENHANCE ×%.1f", "ENHANCE ×%.1f") % z1, 540, 304, 38, CYAN, ae, "cm", zh_scale=1.0)
    # scan line and the grain outlines it leaves behind
    ts0, ts1 = T_GRAIN + 1.35, T_GRAIN + 3.35
    ys = lerp(1640 + 250, 1640 + 1900, seg(t, ts0, ts1))            # source y of the scan line
    if ts0 <= t < ts1:
        sy = S(view, 0, ys)[1]
        line(L, (40, sy), (W - 40, sy), CYAN, 0.95, 3)
        for i in range(1, 9):
            line(L, (40, sy - i * 7), (W - 40, sy - i * 7), CYAN, 0.28 * (1 - i / 9), 2)
    n = 0
    fade_others = lerp(1.0, 0.28, p2)
    for q in GRAINS:
        if t >= ts0 and q["cy"] <= ys or t >= ts1:
            n += 1
            tq = ts0 + (ts1 - ts0) * clamp((q["cy"] - 1890) / 1650)
            hot = pulse(t, tq, 0.35)
            pts = np.array([S(view, x, y) for x, y in q["contour"]], np.float32).round().astype(np.int32)
            is_rep = q is g
            a = (0.75 + 0.25 * hot) * (1.0 if is_rep else fade_others)
            cv2.polylines(L, [pts], True, col(WHITE if hot > 0.5 else (AMBER if is_rep and p2 > 0 else CYAN), a), 3 if is_rep and p2 > 0 else 2, cv2.LINE_AA)
    an = seg(t, ts0, ts0 + 0.15) * (1 - seg(t, T_SW3 - 0.2, T_SW3))
    if an > 0:
        panel(L, 60, 1420, 470, 1560, an)
        text(L, Z("已识别颗粒", "GRAINS FOUND"), 80, 1462, Z(34, 42), WHITE, an, "lm", "num")
        text(L, "%02d" % n, 300, 1488, 96, CYAN, an, "lm", "num")
        text(L, Z("GRAINS OUTLINED", "OUTLINED BY SCAN"), 80, 1524, 20, CYAN, an, "lm")
    # the sample list
    al = seg(t, ts1 - 0.4, ts1 - 0.1) * (1 - seg(t, T_SW3 - 0.2, T_SW3))
    if al > 0:
        panel(L, 760, 420, 1040, 1000, al)
        text(L, Z("最窄处 mm", "NARROWEST, mm"), 780, 452, 24, CYAN, al, "lm", zh_scale=1.0)
        k0 = int((t - ts1 + 0.4) * 14)
        for r in range(13):
            q = GRAINS[(k0 + r) % len(GRAINS)]
            text(L, "#%02d   %.2f" % ((k0 + r) % len(GRAINS) + 1, q["short_mm"]), 780, 496 + r * 38, 26, WHITE, al * (0.45 + 0.55 * (r == 6)), "lm")
    # one grain, one dimension — measured inside the glass
    if mag is not None:
        kk = eo(seg(t, T_SW3 + 0.1, T_SW3 + 0.5))
        glass_rim(L, GC, GR_ * kk, 1.0, Z("图像增强 ENHANCE ×%.1f", "ENHANCE ×%.1f") % (GSI / view[2]), S(view, g["cx"], g["cy"]))
        pts = np.array([mag(x, y) for x, y in g["contour"]], np.float32).round().astype(np.int32)
        cv2.polylines(L, [pts], True, col(AMBER, 0.9 * seg(t, T_SW3 + 0.4, T_SW3 + 0.55)), 3, cv2.LINE_AA)
        (bx, by), (bw, bh), ang = cv2.minAreaRect(np.array(g["contour"], np.float32))
        th = math.radians(ang)
        ux, uy = math.cos(th), math.sin(th)                       # box "width" direction
        if bw <= bh:
            us, ul, hs, hl = (ux, uy), (-uy, ux), bw / 2, bh / 2  # short axis, long axis
        else:
            us, ul, hs, hl = (-uy, ux), (ux, uy), bh / 2, bw / 2
        if ul[1] > 0:                                             # the jaws stick out upwards on screen
            ul = (-ul[0], -ul[1])
        ext = min(hl * 0.55, GR_ / GSI - hl - 6)
        ab = eo(seg(t, T_SW3 + 0.45, T_SW3 + 0.75))
        if ab > 0:
            for sg in (-1, 1):                                    # two caliper jaws along the long sides
                j0 = (bx + sg * us[0] * hs - ul[0] * hl, by + sg * us[1] * hs - ul[1] * hl)
                top = hl + ext
                j1 = (bx + sg * us[0] * hs + ul[0] * (top * ab - hl * (1 - ab)), by + sg * us[1] * hs + ul[1] * (top * ab - hl * (1 - ab)))
                line(L, mag(*j0), mag(*j1), AMBER, 0.95, 3)
        pd = eo(seg(t, T_SW3 + 0.6, T_SW3 + 0.95))
        if pd > 0:
            mx, my_ = bx + ul[0] * (hl + ext * 0.6), by + ul[1] * (hl + ext * 0.6)
            dim_line(L, mag(mx - us[0] * hs * pd, my_ - us[1] * hs * pd), mag(mx + us[0] * hs * pd, my_ + us[1] * hs * pd), AMBER, 1.0, 4, 0)
        ar = seg(t, T_SW3 + 0.55, T_SW3 + 0.75)
        land = T_SW3 + 1.2
        val = lerp(0.0, GRAIN_MM, eo(seg(t, T_SW3 + 0.65, land)))
        readout(L, Z("胡椒颗粒 最窄", "PEPPER GRAIN"), "%.1f" % val, Z("毫米", "mm"), 372, ar, AMBER,
                Z("GRAIN MIN WIDTH · MEDIAN OF %d · 抽样 %d 粒" % (len(GRAINS), len(GRAINS)), "NARROWEST SIDE · MEDIAN OF %d GRAINS" % len(GRAINS)),
                bump=1 + 0.12 * pulse(t, land, 0.25))
    return finish(base, L, flash=flash_at(t, T_GRAIN))


def sc_lid(t):
    """12.82 - 20.94: the lid, 13 exits, one diameter."""
    L = np.zeros((H, W, 4), np.uint8)
    if t < T_LID:
        base, view = live(96 + (t - T_LID_LIVE) * 30)
        base = grade(base)
        chrome(L, t, phase="PHASE 2 · 测量 MEASURE")
        bigline(L, Z("下一步：检查出口", "NEXT: INSPECT THE EXITS"), Z("NEXT: INSPECT THE EXITS", ""), 330, seg(t, T_LID_LIVE, T_LID_LIVE + 0.1), 64)
        return finish(base, L, glitch=glitch_at(t, T_LID_LIVE, 0.14))
    lc = LID["lid"]; h = REP_HOLE
    p1 = eio(seg(t, T_LID + 0.1, T_LID + 0.85))
    p2 = eo(seg(t, T_HOLE, T_HOLE + 0.4))
    z = lerp(1.0, 1.5, p1)
    cx = lerp(1080, lc["cx"], p1); cy = lerp(1920, lc["cy"] + 120, p1)
    base, view = still(LID["frame"], cx, cy, z)
    base = grade(enhance(base, 0.45 * seg(t, T_LID + 0.6, T_LID + 1.0)))
    HC, HR, HSI = (540, 1235), 262, 4.0                         # the magnifier over one hole
    mag = magnifier(base, LID["frame"], h["x"], h["y"], HSI, HC, HR, p2) if p2 > 0 else None
    grid(L, 0.07)
    chrome(L, t, phase="PHASE 2 · 测量 MEASURE")
    sc = view[2]
    pre = 1 - seg(t, T_HOLE - 0.15, T_HOLE)
    bigline(L, Z("下一步：检查出口", "NEXT: INSPECT THE EXITS"), Z("NEXT: INSPECT THE EXITS", ""), 330, 1 - seg(t, T_LID + 0.6, T_LID + 0.75), 64)
    # the lid outline = the scale reference
    pe = eo(seg(t, T_LID + 0.3, T_LID + 1.0))
    if pe > 0:
        c = S(view, lc["cx"], lc["cy"])
        cv2.ellipse(L, P(c), (int(lc["a"] / 2 * sc), int(lc["b"] / 2 * sc)), lc["angle"], 0, 360 * pe, col(CYAN, 0.85 * lerp(1.0, 0.5, p2)), 3, cv2.LINE_AA)
        ar = seg(t, T_LID + 0.8, T_LID + 1.0) * pre
        panel(L, 220, 262, 860, 346, ar)
        text(L, Z("比例尺：瓶盖直径 38 毫米", "SCALE: LID DIAMETER = 38 mm"), 540, 304, Z(36, 46), CYAN, ar, "cm", "num", zh_scale=1.0)
    # exits, one by one
    t0 = T_LID + 0.95; dt = 0.2
    n = 0
    for k, i in enumerate(HOLE_ORDER):
        hh = HOLES[i]
        tk = t0 + k * dt
        if t >= tk:
            n += 1
            c = S(view, hh["x"], hh["y"])
            pop = eo(seg(t, tk, tk + 0.18))
            is_rep = hh is h
            rr = max(hh["d_px"], 44) * 0.5 * sc
            ring(L, c, lerp(rr * 3.2, rr * 1.9, pop), WHITE if pop < 1 else (AMBER if is_rep and p2 > 0 else CYAN), 1.0 if (is_rep or p2 == 0) else 0.55, 3)
            if pre > 0:
                text(L, "%02d" % (k + 1), c[0] + rr * 1.9 + 8, c[1] - rr * 1.9 - 4, 24, WHITE, pre, "lb")
    ac = seg(t, t0 - 0.1, t0) * pre
    if ac > 0:
        panel(L, 60, 1420, 470, 1560, ac)
        text(L, Z("出口数量", "EXITS FOUND"), 80, 1462, Z(34, 42), WHITE, ac, "lm", "num")
        text(L, "%02d" % n, 300, 1488, 96, CYAN, ac, "lm", "num")
        text(L, Z("EXITS FOUND", "HOLES IN THE LID"), 80, 1524, 20, CYAN, ac, "lm")
    # one hole, one diameter — measured inside the glass
    if mag is not None:
        glass_rim(L, HC, HR * p2, 1.0, Z("图像增强 ENHANCE ×%.1f", "ENHANCE ×%.1f") % (HSI / sc), S(view, h["x"], h["y"]))
        c = mag(h["x"], h["y"])
        r = h["d_px"] / 2 * HSI * p2
        ae = seg(t, T_HOLE + 0.3, T_HOLE + 0.5)
        ring(L, c, r, AMBER, 1.0, 4, eo(seg(t, T_HOLE + 0.4, T_HOLE + 0.8)))
        for (dx, dy) in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            line(L, (c[0] + dx * r * 1.25, c[1] + dy * r * 1.25), (c[0] + dx * r * 1.9, c[1] + dy * r * 1.9), CYAN, 0.7 * ae, 2)
        pd = eo(seg(t, T_HOLE + 0.7, T_HOLE + 1.05))
        if pd > 0:
            yd = c[1] + r * 1.55
            dim_line(L, (c[0] - r * pd, yd), (c[0] + r * pd, yd), AMBER, 1.0, 4, 16)
            line(L, (c[0] - r, c[1]), (c[0] - r, yd), AMBER, 0.6, 1); line(L, (c[0] + r, c[1]), (c[0] + r, yd), AMBER, 0.6, 1)
        ar = seg(t, T_HOLE + 0.5, T_HOLE + 0.7)
        land = T_HOLE + 1.3
        val = lerp(0.0, HOLE_MM, eo(seg(t, T_HOLE + 0.75, land)))
        readout(L, Z("出口孔径", "EXIT HOLE"), "%.1f" % val, Z("毫米", "mm"), 372, ar, AMBER,
                Z("EXIT DIAMETER · MEDIAN OF %d · 共 %d 孔" % (len(HOLES), len(HOLES)), "DIAMETER · MEDIAN OF %d HOLES" % len(HOLES)),
                bump=1 + 0.12 * pulse(t, land, 0.25))
    return finish(base, L, flash=max(flash_at(t, T_LID), flash_at(t, T_HOLE, 0.16, 0.5)))


@functools.lru_cache(maxsize=1)
def _cmp_backdrop():
    lc = LID["lid"]
    base, _ = still(LID["frame"], lc["cx"], lc["cy"] + 120, 1.5)
    base = cv2.GaussianBlur(grade(base), (0, 0), 16)
    return (base.astype(np.float32) * 0.62 + 12).clip(0, 255).astype(np.uint8)


@functools.lru_cache(maxsize=1)
def _grain_shape():
    """The measured grain's real outline, turned so its narrow side is horizontal, in mm."""
    g = REP_GRAIN
    pts = np.array(g["contour"], np.float32)
    (cx, cy), (w, h), ang = cv2.minAreaRect(pts)
    rot = ang if w <= h else ang + 90                       # make the short side lie along x
    th = math.radians(-rot)
    R = np.array([[math.cos(th), -math.sin(th)], [math.sin(th), math.cos(th)]], np.float32)
    p = (pts - [cx, cy]) @ R.T
    p = p / GR["px_per_mm"]
    wid = p[:, 0].max() - p[:, 0].min()
    return p * (g["short_mm"] / wid) * (GR["short_mm_median"] / g["short_mm"])   # drawn at the median width


def sc_compare(t):
    """20.94 - 24.75: the grain meets the hole, to scale."""
    base = _cmp_backdrop().copy()
    L = np.zeros((H, W, 4), np.uint8)
    grid(L, 0.08)
    chrome(L, t, phase="PHASE 3 · 推演 SIMULATE")
    u = t - T_CMP
    PX = 104.0                                               # px per mm in the diagram
    yp = 960                                                # plate line
    hw = LID["hole_mm_median"] * PX / 2
    a0 = eo(seg(u, 0.0, 0.3))
    bigline(L, Z("通过性分析", "PASS-THROUGH ANALYSIS"), Z("PASS-THROUGH ANALYSIS · TO SCALE", "DRAWN TO SCALE"), 304, a0, 56)
    # the lid in cross-section, with one hole
    line(L, (110, yp), (540 - hw, yp), CYAN, a0, 10); line(L, (540 + hw, yp), (970, yp), CYAN, a0, 10)
    for x in range(120, 970, 28):
        if not (540 - hw - 6 < x < 540 + hw + 6):
            line(L, (x, yp + 8), (x - 16, yp + 30), CYAN, 0.35 * a0, 2)
    text(L, Z("瓶盖 LID", "LID"), 126, yp - 34, 26, CYAN, a0, "lm", zh_scale=1.0)
    yd = yp + 86
    dim_line(L, (540 - hw, yd), (540 + hw, yd), AMBER, a0, 4, 20)
    line(L, (540 - hw, yp), (540 - hw, yd), AMBER, 0.6 * a0, 1); line(L, (540 + hw, yp), (540 + hw, yd), AMBER, 0.6 * a0, 1)
    text(L, Z("孔 %.1f", "HOLE %.1f") % HOLE_MM, 540, yd + 58, 60, AMBER, a0, "cm", "num")
    # the grain falls, bounces twice, stays
    shp = _grain_shape() * PX
    hgt = shp[:, 1].max()
    rest = yp - 5 - hgt
    drops = [(0.35, 0.72, 430.0), (0.72, 1.14, 110.0), (1.14, 1.42, 36.0)]       # (start, land, height)
    y = rest - 430
    if u >= 0.35:
        y = rest
        for (s0, s1, hh) in drops:
            if s0 <= u < s1:
                p = (u - s0) / (s1 - s0)
                y = rest - hh * (1 - p * p) if s0 == 0.35 else rest - hh * 4 * p * (1 - p)
    hit = max(pulse(u, 0.72, 0.18), pulse(u, 1.14, 0.14), pulse(u, 1.42, 0.1))
    gp = (shp + [540, y]).round().astype(np.int32)
    ag = seg(u, 0.15, 0.35)
    cv2.fillPoly(L, [gp], col((132, 112, 70), 0.94 * ag), cv2.LINE_AA)
    cv2.polylines(L, [gp], True, col(WHITE if hit > 0.3 else AMBER, ag), 3, cv2.LINE_AA)
    gw = GR["short_mm_median"] * PX / 2
    ydg = y + shp[:, 1].min() - 54
    dim_line(L, (540 - gw, ydg), (540 + gw, ydg), AMBER, ag, 4, 20)
    text(L, Z("胡椒 %.1f", "PEPPER %.1f") % GRAIN_MM, 540, ydg - 52, 60, AMBER, ag, "cm", "num")
    if u >= 0.72:                                            # where it jams
        for sx in (-1, 1):
            c = (540 + sx * hw, yp - 4)
            ring(L, c, 20 + 26 * hit, RED, 0.95, 4)
    # verdict of the arithmetic
    a1 = seg(u, B(3) - T_CMP, B(3) - T_CMP + 0.12)
    if a1 > 0:
        bl = 1.0 if (u > B(3) - T_CMP + 0.5 or int(u * 10) % 2 == 0) else 0.4
        bigline(L, Z("%.1f ＞ %.1f  过不去", "%.1f ＞ %.1f  DOES NOT FIT") % (GRAIN_MM, HOLE_MM), "", 1232, a1 * bl, 80, RED, RED)
    a2 = seg(u, 2.42, 2.54)
    if a2 > 0:
        readout(L, Z("通过率", "PASS RATE"), "%.2f" % (100.0 * N_PASS / len(GRAINS)), "%", Z(1424, 1436), a2, RED,
                Z("抽样 %d 粒 · 能过 %d 粒", "%d GRAINS SAMPLED · %d FIT") % (len(GRAINS), N_PASS), vsize=150, lsize=58, bump=1 + 0.12 * pulse(u, 2.54, 0.25))
    red = 0.8 * max(pulse(t, B(3), 0.5), 0.6 * pulse(t, B(3) + 0.5, 0.5))
    sh = (int(6 * hit * math.sin(u * 90)), int(8 * hit))
    return finish(base, L, red=red, shake=sh, glitch=glitch_at(t, T_CMP, 0.12))


def counter(L, t, n, a=1.0, y=1380, bump=0.0, tag=""):
    """已摇 N 下 | 倒出 0 粒"""
    if a <= 0.003:
        return
    panel(L, 60, y - 120, 528, y + 104, a)
    panel(L, 552, y - 120, 1020, y + 104, a, RED)
    if EN:                                                      # SHAKES 16 | PEPPER OUT 0
        text(L, "SHAKES", 84, y - 4, 66, WHITE, a, "lm", "num")
        text(L, "%02d" % n, 396, y + 4, 170, CYAN, a, "cm", "num", scale=1 + 0.16 * bump)
        text(L, "STROKES COUNTED", 84, y + 76, 22, CYAN, a, "lm")
        text(L, "PEPPER OUT", 576, y - 4, 66, WHITE, a, "lm", "num")
        text(L, "0", 930, y + 4, 170, RED, a, "cm", "num", scale=1 + 0.08 * bump)
        text(L, "GRAINS DELIVERED", 576, y + 76, 22, RED, a, "lm")
    else:
        text(L, "已摇", 84, y - 4, 54, WHITE, a, "lm", "num")
        text(L, "%02d" % n, 294, y + 4, 170, CYAN, a, "cm", "num", scale=1 + 0.16 * bump)
        text(L, "下", 400, y - 4, 54, WHITE, a, "lm", "num")
        text(L, "SHAKES", 84, y + 76, 22, CYAN, a, "lm")
        text(L, "倒出", 576, y - 4, 54, WHITE, a, "lm", "num")
        text(L, "0", 786, y + 4, 170, RED, a, "cm", "num", scale=1 + 0.08 * bump)
        text(L, "粒", 892, y - 4, 54, WHITE, a, "lm", "num")
        text(L, "GRAINS OUT", 576, y + 76, 22, RED, a, "lm")
    if tag:
        text(L, tag, 540, y - 150, 26, CYAN, a, "cm", zh_scale=1.0)


def n_strokes(t):
    return sum(1 for s in STROKES if s <= t)


def last_stroke_pulse(t, d=0.14):
    return max([pulse(t, s, d) for s in STROKES] + [0.0])


def sc_flip(t):
    """24.75 - 26.65: the data is ignored."""
    u = t - T_FLIP
    base, view = live(150 + u * (46 / (T_SHAKE1 - T_FLIP)))
    base = grade(base)
    L = np.zeros((H, W, 4), np.uint8)
    chrome(L, t, phase="PHASE 4 · 强攻 BRUTE FORCE")
    p = eo(seg(u, 0.0, 0.16))
    sp = sprite("SHAKE IT ANYWAY", fit("SHAKE IT ANYWAY", 190, 900, stroke=10), WHITE, "num", 10) if EN else sprite("特工决定：硬摇", 118, WHITE, "num", 10)
    a = 1 - seg(u, 1.6, 1.85)
    sc = lerp(1.7, 1.0, p)
    box(L, 0, 960 - 120, W, 960 + 150, INK, 0.5 * a * p)
    put(L, sp, 540, 960, a * p, "cm", sc)
    text(L, Z("OVERRIDE · DATA IGNORED · 数据已无视", "AGENT OVERRIDE · DATA IGNORED"), 540, 1078, 28, AMBER, a * seg(u, 0.25, 0.4), "cm", zh_scale=1.0)
    hit = pulse(t, T_FLIP, 0.3)
    return finish(base, L, flash=flash_at(t, T_FLIP, 0.14, 0.6), red=0.5 * hit, shake=(int(10 * hit * math.sin(u * 80)), int(12 * hit * math.cos(u * 70))))


def sc_shake1(t):
    base, view = live(196 + (t - T_SHAKE1) * 30)
    base = grade(base)
    L = np.zeros((H, W, 4), np.uint8)
    chrome(L, t, phase="PHASE 4 · 强攻 BRUTE FORCE")
    k = last_stroke_pulse(t)
    counter(L, t, n_strokes(t), seg(t, T_SHAKE1, T_SHAKE1 + 0.12), bump=k, tag=Z("落点监测中 · DROP ZONE MONITORED", "DROP ZONE MONITORED"))
    return finish(base, L, shake=(0, int(9 * k)), glitch=glitch_at(t, T_SHAKE1, 0.08))


def sc_check(t):
    """28.55 - 30.94: he looks at the lid. Holes open, pepper right behind them."""
    L = np.zeros((H, W, 4), np.uint8)
    if t < T_CHECK_FREEZE:
        base, view = live(253 + (t - T_CHECK) * 30)
        base = grade(base)
        chrome(L, t, phase="PHASE 4 · 强攻 BRUTE FORCE")
        counter(L, t, n_strokes(t), 1.0)
        return finish(base, L)
    u = t - T_CHECK_FREEZE
    p = eio(seg(u, 0.05, 0.5))
    base, view = still(264, lerp(1080, 960, p), lerp(1920, 1760, p), lerp(1.0, 1.85, p))
    base = grade(enhance(base, 0.6 * seg(u, 0.3, 0.6)))
    grid(L, 0.07)
    chrome(L, t, phase="PHASE 4 · 强攻 BRUTE FORCE")
    sc = view[2]
    for k, (x, y) in enumerate(CHECK_HOLES):
        tk = 0.35 + k * 0.035
        if u >= tk:
            ring(L, S(view, x, y), lerp(70, 44, eo(seg(u, tk, tk + 0.15))) * sc, GREEN, 0.95, 3)
    a1 = seg(u, 0.45, 0.57)
    bigline(L, Z("孔没堵，胡椒就在孔后面", "HOLES OPEN. PEPPER RIGHT THERE."), "RE-CHECK · 13 EXITS OPEN · PAYLOAD NOT LEAVING", 330, a1, 70, GREEN, GREEN)
    c = S(view, *CHECK_SPECK)                                  # a small aside for sharp eyes, not a line to read
    a3 = seg(u, 0.8, 0.95)
    if a3 > 0:
        ring(L, c, 30, AMBER, a3, 3)
        line(L, (c[0] - 30, c[1]), (c[0] - 56, c[1]), AMBER, a3, 2)
        panel(L, c[0] - 470, c[1] - 50, c[0] - 56, c[1] + 50, a3, AMBER)
        text(L, Z("这粒：开摇前就在桌上", "ALREADY ON THE TABLE"), c[0] - 263, c[1] - 12, Z(34, 44), WHITE, a3, "cm", "num")
        text(L, Z("ON TABLE BEFORE SHAKE 01", "BEFORE SHAKE 01 · SEE FRAME 184"), c[0] - 263, c[1] + 28, 19, AMBER, a3, "cm")
    return finish(base, L, flash=flash_at(t, T_CHECK_FREEZE))


def sc_shake2(t):
    base, view = live(SHAKE2_F0 + (t - T_SHAKE2) * SHAKE2_RATE)
    base = grade(base)
    L = np.zeros((H, W, 4), np.uint8)
    chrome(L, t, phase="PHASE 4 · 强攻 BRUTE FORCE")
    k = last_stroke_pulse(t)
    counter(L, t, n_strokes(t), 1.0, bump=k, tag=Z("加大力度 · FORCE INCREASED", "FORCE INCREASED"))
    return finish(base, L, shake=(0, int(9 * k)), glitch=glitch_at(t, T_SHAKE2, 0.1))


def sc_replay(t):
    """32.36 - 34.27: four replays on the beat (the count does not move — these are replays)."""
    u = t - T_REPLAY
    i = min(3, int(u / BEAT)); v = u - i * BEAT
    f0, z, cx, cy = REPLAYS[i]
    base, view = live(f0 + v * 30, z * (1 + 0.08 * v / BEAT), cx, cy)
    base = grade(base)
    L = np.zeros((H, W, 4), np.uint8)
    chrome(L, t, phase="PHASE 4 · 强攻 BRUTE FORCE")
    panel(L, 60, 262, 470, 350, 1.0, AMBER)
    text(L, Z("回放 REPLAY %d/4", "REPLAY %d/4") % (i + 1), 82, 306, 38, AMBER, 1.0, "lm", zh_scale=1.0)
    text(L, Z("机位 %d · ×%.1f", "CAM %d · ×%.1f") % (i + 1, z), W - 64, 306, 28, WHITE, 0.9, "rm", zh_scale=1.0)
    hit = pulse(v, 0.0, 0.2)
    counter(L, t, len(STROKES), 1.0, bump=hit)
    return finish(base, L, flash=0.55 * clamp(1 - v / 0.1) ** 2, red=0.55 * hit, shake=(int(8 * hit * math.sin(u * 90)), int(10 * hit)))


@functools.lru_cache(maxsize=1)
def _stamp():
    sp = sprite(Z("任务失败", "MISSION FAILED"), Z(150, 156), RED, "num")
    se = sprite(Z("MISSION FAILED", "OBJECTIVE NOT ACHIEVED"), Z(44, 38), RED)
    w = max(sp.shape[1], se.shape[1]) + 90; h = sp.shape[0] + se.shape[0] + 40
    Lc = np.zeros((h, w, 4), np.uint8)
    if EN:                                                     # the condensed Latin face is thinner than the Chinese: give the stamp a dark ground
        Lc[10:h - 10, 10:w - 10] = col(INK, 0.6)
    cv2.rectangle(Lc, (8, 8), (w - 9, h - 9), col(RED, 1.0), 9, cv2.LINE_AA)
    cv2.rectangle(Lc, (26, 26), (w - 27, h - 27), col(RED, 1.0), 3, cv2.LINE_AA)
    def blit(dst, s, x, y):
        hh, ww = s.shape[:2]
        reg = dst[y:y + hh, x:x + ww].astype(np.float32)
        dst[y:y + hh, x:x + ww] = np.clip(s + reg * (1 - s[..., 3:4] / 255.0), 0, 255).astype(np.uint8)
    blit(Lc, sp, (w - sp.shape[1]) // 2, 18)
    blit(Lc, se, (w - se.shape[1]) // 2, 18 + sp.shape[0] - 14)
    M = cv2.getRotationMatrix2D((w / 2, h / 2), 8, 1.0)
    cs, sn = abs(M[0, 0]), abs(M[0, 1])
    nw, nh = int(h * sn + w * cs), int(h * cs + w * sn)
    M[0, 2] += nw / 2 - w / 2; M[1, 2] += nh / 2 - h / 2
    return cv2.warpAffine(Lc, M, (nw, nh), flags=cv2.INTER_LINEAR).astype(np.float32)


def sc_down(t):
    """34.27 - 37.43: stop, look at the table, put it down. The music's last hit stamps it."""
    u = t - T_DOWN
    base, view = live(305 + u * 30)
    base = grade(base)
    L = np.zeros((H, W, 4), np.uint8)
    chrome(L, t, a=1 - 0.0, phase="PHASE 5 · 清点 ASSESS")
    ac = 1.0 if t < T_STAMP else 0.0                           # the stamp lands on top of everything
    counter(L, t, len(STROKES), ac, tag=Z("停止摇动 · CEASE SHAKING", "CEASE SHAKING"))
    ps = seg(u, 0.15, 0.85)                                    # table sweep
    if 0 < ps < 1:
        sy = lerp(420, 1230, ps)
        line(L, (40, sy), (W - 40, sy), GREEN, 0.95, 3)
        for i in range(1, 9):
            line(L, (40, sy - i * 7), (W - 40, sy - i * 7), GREEN, 0.28 * (1 - i / 9), 2)
    a1 = seg(u, 0.1, 0.2) * (1 - seg(u, 0.85, 0.92))
    bigline(L, Z("桌面扫描中…", "SWEEPING THE TABLE…"), Z("SWEEPING THE TABLE", ""), 330, a1, 64)
    a2 = seg(u, 0.9, 1.0) * ac
    bigline(L, Z("桌面新增：0 粒", "NEW PEPPER ON TABLE: 0"), Z("NEW GRAINS ON TABLE: 0", ""), 330, a2, 76, RED, RED)
    # the stamp
    if t >= T_STAMP:
        p = eo(seg(t, T_STAMP, T_STAMP + 0.13))
        put(L, _stamp(), 540, 900, min(1.0, p * 1.4), "cm", lerp(1.9, 1.0, p))
    hit = pulse(t, T_STAMP, 0.35)
    return finish(base, L, flash=flash_at(t, T_STAMP, 0.16, 0.6), red=0.7 * hit,
                  shake=(int(12 * hit * math.sin(u * 80)), int(14 * hit * math.cos(u * 66))), glitch=glitch_at(t, T_DOWN, 0.08))


def sc_verdict(t):
    """37.43 - 42.9: the music is gone. Open palm. The finding."""
    L = np.zeros((H, W, 4), np.uint8)
    if t < T_PALM_FREEZE:
        base, view = live(400 + (t - T_PALM) * 30)
    else:
        z = 1.0 + 0.035 * eio(seg(t, T_PALM_FREEZE, T_END))
        base, view = still(420, 1080, 1920, z)
    base = grade(base)
    chrome(L, t, a=1 - seg(t, T_PALM, T_PALM + 0.5))
    if t < T_PALM + 0.6:                                       # the stamp leaves with the music
        a = 1 - seg(t, T_PALM, T_PALM + 0.35)
        put(L, _stamp(), 540, 900, a, "cm")
    y0 = 430
    a0 = seg(t, T_V0, T_V0 + 0.05)
    if a0 > 0:
        vs = Z("鉴定结论", "OFFICIAL FINDING")
        vz = Z(52, 64)
        s = typed(vs, t, T_V0, Z(9, len(vs) / 0.45))
        full = sprite(vs, vz, WHITE, "num")
        w = full.shape[1]
        line(L, (540 - w / 2 - 150, y0), (540 - w / 2 - 24, y0), WHITE, 0.9 * a0, 3)
        line(L, (540 + w / 2 + 24, y0), (540 + w / 2 + 150, y0), WHITE, 0.9 * a0, 3)
        text(L, s, 540 - w / 2, y0, vz, WHITE, a0, "lm", "num", stroke=5)
    if t >= T_V1:
        p = eo(seg(t, T_V1, T_V1 + 0.14))
        lead = sprite(Z("这瓶胡椒，完全", "THIS SHAKER DISPENSES"), Z(92, 90), WHITE, "num", 9)
        bw, bh = Z((196, 104), (180, 88))
        tot = lead.shape[1] + bw + 6
        x = 540 - tot / 2
        ys = y0 + 132
        put(L, lead, x, ys, p, "lm", 1.0)
        bx = x + lead.shape[1] + 2
        box(L, bx, ys - bh / 2 + 4, bx + bw, ys + bh / 2 + 4, (0, 0, 0), 1.0 * p)       # the word that cannot be shown
        text(L, Z("已涂黑 REDACTED", "REDACTED"), bx + bw / 2, ys + bh / 2 + 30, 20, WHITE, p, "cm", zh_scale=1.0, stroke=3)
    if t >= T_V2:
        p = eo(seg(t, T_V2, T_V2 + 0.16))
        sp = sprite("BUGGER ALL", fit("BUGGER ALL", 280, 900, stroke=14), GOLD, "num", 14) if EN else sprite("屁也倒不出来", 166, GOLD, "num", 14)
        put(L, sp, 540, y0 + 350, min(1.0, p * 1.5), "cm", lerp(1.8, 1.0, p))
    hit = max(pulse(t, T_V2, 0.4), 0.5 * pulse(t, T_V1, 0.25))
    return finish(base, L, shake=(int(10 * hit * math.sin(t * 90)), int(14 * hit * math.cos(t * 70))))


def sc_end(t):
    """42.9 - 46.4: the target, untouched. Title."""
    u = t - T_END
    base, view = still(0, 1080, 1920, 1.0 + 0.03 * eio(seg(u, 0, 3.5)))
    base = grade(base)
    L = np.zeros((H, W, 4), np.uint8)
    x0, y0, x1, y1 = SHAKER_BOX
    p = eo(seg(u, 0.25, 0.6))
    c0 = S(view, x0 * 2, y0 * 2); c1 = S(view, x1 * 2, y1 * 2)
    brackets(L, lerp(60, c0[0], p), lerp(480, c0[1], p), lerp(1020, c1[0], p), lerp(1740, c1[1], p), GREEN, seg(u, 0.25, 0.35), ln=54, th=5)
    pa = seg(u, 0.6, 0.75)
    panel(L, 758, 800, 1040, 1010, pa, GREEN)
    text(L, Z("目标状态", "TARGET STATUS"), 776, 838, Z(34, 40), WHITE, pa, "lm", "num")
    text(L, Z("完好无损", "INTACT"), 776, 896, Z(58, 76), GREEN, pa, "lm", "num")
    text(L, Z("TARGET INTACT", "NO DAMAGE"), 778, 950, 24, WHITE, pa, "lm")
    text(L, Z("胡椒  一粒没少", "PEPPER LOST  0"), 778, 986, 24, AMBER, pa, "lm", zh_scale=1.0)
    line(L, (c1[0], 900), (758, 900), GREEN, 0.7 * pa, 2)
    a = seg(u, 0.0, 0.25)
    # PEPPER_POSTER=1 (site poster only, never the film): the title block sits ~50 px lower so the
    # site's 4:5 poster crop (rows 228-1578 of the frame) does not shave the first line
    d1, d2, d3, d4, db = (50 + Z(0, 22), 44, 38, 32, 18) if os.environ.get("PEPPER_POSTER") else (0, 0, 0, 0, 0)   # the Latin caps sit higher in their box
    box(L, 0, 170, W, 690 + db, INK, 0.5 * a)
    es = Z("撒胡椒", "IMPOSSIBLE")
    text(L, Z("不可能的任务", "PEPPER :"), 540, 268 + d1, Z(124, 146), WHITE, a, "cm", "num", stroke=8)
    text(L, typed(es, t, T_END + 0.45, len(es) / 0.5), 540, 410 + d1, Z(124, 146), GOLD, a, "cm", "num", stroke=8)
    text(L, Z("PEPPER : IMPOSSIBLE", "16 SHAKES · 0 GRAINS · A TRUE STORY"), 540, 516 + d2, Z(42, 34), CYAN, seg(u, 0.9, 1.1), "cm")
    a3 = seg(u, 1.4, 1.6)
    line(L, (300, 566 + d3), (780, 566 + d3), WHITE, 0.5 * a3, 1)
    ds = Z("拍摄期间，没有一粒胡椒离开瓶子。", "No pepper left the shaker during the making of this film.")
    text(L, ds, 540, 622 + d4, fit(ds, 52, 940, stroke=5) if EN else 44, WHITE, a3, "cm", "num", stroke=5)
    text(L, "Music: “Movement Proposition” Kevin MacLeod (incompetech.com) · CC BY 4.0", 540, 1650, 18, WHITE, 0.85 * a3, "cm", stroke=3)
    fade = seg(t, T_OUT - 0.35, T_OUT)
    out = finish(base, L, glitch=glitch_at(t, T_END, 0.12))
    if fade > 0:
        out = (out.astype(np.float32) * (1 - fade)).astype(np.uint8)
    return out


SCENES = [(T_GRAIN, sc_open), (T_LID_LIVE, sc_grain), (T_CMP, sc_lid), (T_FLIP, sc_compare), (T_SHAKE1, sc_flip),
          (T_CHECK, sc_shake1), (T_SHAKE2, sc_check), (T_REPLAY, sc_shake2), (T_DOWN, sc_replay), (T_PALM, sc_down),
          (T_END, sc_verdict), (T_OUT + 1, sc_end)]


def render(t):
    for end, fn in SCENES:
        if t < end:
            return fn(t)
    return sc_end(t)


# ---------- sound ----------
SR = 48000


def _env(n, a=0.002, d=0.1):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1.0) * np.exp(-np.maximum(t - a, 0) / d)


def s_tick(seed=0):
    rs = np.random.RandomState(seed)
    n = int(SR * 0.03)
    t = np.arange(n) / SR
    return (0.6 * rs.uniform(-1, 1, n) * np.exp(-t / 0.0025) + 0.5 * np.sin(2 * np.pi * (2600 + 500 * rs.rand()) * t) * np.exp(-t / 0.008))


def s_blip(f=1200, dur=0.07, d=0.03):
    n = int(SR * dur); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)) * _env(n, 0.002, d) * 0.7


def s_beep(f=1500, dur=0.3):
    n = int(SR * dur); t = np.arange(n) / SR
    e = np.minimum(t / 0.004, 1) * np.minimum((dur - t) / 0.02, 1)
    return np.sin(2 * np.pi * f * t) * e * 0.5


def _bp(x, lo, hi):
    from scipy import signal
    sos = signal.butter(2, [lo, hi], btype="band", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def _lp(x, f):
    from scipy import signal
    return signal.sosfilt(signal.butter(2, f, btype="low", fs=SR, output="sos"), x)


def s_shutter():
    rs = np.random.RandomState(3)
    n = int(SR * 0.12); t = np.arange(n) / SR
    a = _bp(rs.uniform(-1, 1, n), 900, 7000) * np.exp(-t / 0.012)
    b = np.zeros(n); k = int(SR * 0.05)
    b[k:] = _bp(rs.uniform(-1, 1, n - k), 1500, 9000) * np.exp(-t[:n - k] / 0.009)
    return 1.6 * (a + 0.8 * b)


def s_whoosh(dur=0.5, lo=300, hi=5000, up=True):
    from scipy import signal
    rs = np.random.RandomState(11)
    n = int(SR * dur); t = np.arange(n) / SR
    x = rs.uniform(-1, 1, n)
    out = np.zeros(n)
    k = t / dur
    fc = lo * (hi / lo) ** (k if up else 1 - k)
    blk = 512                                                    # sweep a band-pass in blocks
    zi = None
    for i in range(0, n, blk):
        f = float(fc[min(i + blk // 2, n - 1)])
        sos = signal.butter(2, [f * 0.6, min(f * 1.6, SR * 0.45)], btype="band", fs=SR, output="sos")
        if zi is None:
            zi = signal.sosfilt_zi(sos) * 0
        y, zi = signal.sosfilt(sos, x[i:i + blk], zi=zi)
        out[i:i + blk] = y
    return out * np.sin(np.pi * k) ** 2 * 2.2


def s_boom(big=1.0):
    n = int(SR * 1.4); t = np.arange(n) / SR
    f = 34 + 70 * np.exp(-t / 0.07)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / (0.42 * big)) * np.minimum(t / 0.003, 1)
    rs = np.random.RandomState(5)
    thump = _lp(rs.uniform(-1, 1, n), 240) * np.exp(-t / 0.06) * 2.0
    crack = _bp(rs.uniform(-1, 1, n), 1200, 6000) * np.exp(-t / 0.018) * 0.5
    return np.tanh(1.6 * (body + thump)) * 0.9 + crack


def s_thud():
    n = int(SR * 0.22); t = np.arange(n) / SR
    f = 70 + 130 * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.06) * 0.9


def s_rattle(seed):
    """Cracked pepper against glass and steel: a few hard little clicks."""
    rs = np.random.RandomState(seed)
    n = int(SR * 0.11); out = np.zeros(n)
    for _ in range(rs.randint(5, 9)):
        k = rs.randint(0, int(SR * 0.05))
        m = int(SR * 0.012); t = np.arange(m) / SR
        c = rs.uniform(-1, 1, m) * np.exp(-t / 0.0016)
        c += 0.5 * np.sin(2 * np.pi * rs.uniform(2200, 5600) * t) * np.exp(-t / 0.004)
        out[k:k + m] += c * rs.uniform(0.4, 1.0)
    return _bp(out, 1800, 9000) * 1.3


def s_alarm():
    n = int(SR * 0.42); t = np.arange(n) / SR
    f = np.where((t * 4.76) % 1 < 0.5, 740, 554)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR))
    e = np.minimum(t / 0.005, 1) * np.minimum((0.42 - t) / 0.03, 1)
    return _lp(x, 2600) * e * 0.33


def s_roll(dur=0.5):
    n = int(SR * dur); out = np.zeros(n + SR // 10)
    k = 0; i = 0
    while k < n:
        b = s_blip(900 + 900 * k / n, 0.03, 0.01) * 0.6
        out[k:k + len(b)] += b
        k += int(SR * 0.033); i += 1
    return out


def s_confirm():
    a = s_blip(1319, 0.12, 0.05); b = s_blip(1760, 0.3, 0.12)
    out = np.zeros(int(SR * 0.45)); out[:len(a)] += a; k = int(SR * 0.09); out[k:k + len(b)] += b
    return out


def s_deny():
    a = s_blip(392, 0.16, 0.08); b = s_blip(277, 0.34, 0.16)
    out = np.zeros(int(SR * 0.55)); out[:len(a)] += a; k = int(SR * 0.15); out[k:k + len(b)] += b
    return out * 1.2


def s_scan(dur):
    rs = np.random.RandomState(9)
    n = int(SR * dur); t = np.arange(n) / SR
    x = _bp(rs.uniform(-1, 1, n), 1800, 5200)
    e = np.minimum(t / 0.1, 1) * np.minimum((dur - t) / 0.15, 1) * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * t))
    return x * e * 0.5


def build_audio(out_wav):
    from scipy.io import wavfile
    n = int(SR * (T_OUT + 0.2))
    fx = np.zeros((n, 2))

    def add(t, s, g=1.0, pan=0.0):
        i = int(round(t * SR))
        if i >= n or i < 0:
            return
        s = s[:n - i]
        fx[i:i + len(s), 0] += s * g * (1 - max(pan, 0)); fx[i:i + len(s), 1] += s * g * (1 + min(pan, 0))

    # music: one piece, from a bar line; the quiet section is lifted so a phone speaker still carries it
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", "%.3f" % MUSIC_T0, "-i", MUSIC, "-t", "%.3f" % (T_OUT + 0.2),
                          "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    mu = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    m = np.zeros((n, 2)); m[:min(n, len(mu))] = mu[:n]
    tt = np.arange(n) / SR
    # The ticking section sits 20 dB under the drive: lift it for phone speakers (up to +9 dB), but ride the
    # lift down under its four bass swells so the orchestra's entrance at T_DRIVE is still the loudest thing so far.
    from scipy.ndimage import uniform_filter1d
    env = np.sqrt(np.maximum(uniform_filter1d((m ** 2).mean(axis=1), int(0.25 * SR)), 0)) + 1e-9
    lift = np.clip(10 ** (-19.0 / 20) / env, 1.0, 10 ** (9.0 / 20))
    lift = uniform_filter1d(lift, int(0.12 * SR))
    g = np.where(tt < T_DRIVE - 0.5, lift, np.where(tt < T_DRIVE - 0.05, lift + (1 - lift) * (tt - (T_DRIVE - 0.5)) / 0.45, 1.0))
    g *= np.minimum(tt / 0.04, 1.0)
    m *= g[:, None]
    # end card: the same piece's ticking bars come back under the title (the two bars before our start point)
    raw2 = subprocess.run(["ffmpeg", "-v", "error", "-ss", "%.3f" % (MUSIC_T0 - 2 * BAR), "-i", MUSIC, "-t", "%.3f" % (2 * BAR),
                           "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    tk = np.frombuffer(raw2, dtype=np.float32).reshape(-1, 2).astype(np.float64) * 10 ** (9.0 / 20)
    i0 = int(T_END * SR); tk = tk[:n - i0]
    te = np.arange(len(tk)) / SR
    tk *= (np.minimum(te / 0.3, 1.0) * np.clip((T_OUT - T_END - te) / 0.8, 0, 1))[:, None]
    m[i0:i0 + len(tk)] += tk

    k = 0
    def ticks(t0, count, cps, gain=0.5):
        nonlocal k
        for i in range(count):
            add(t0 + i / cps, s_tick(k), gain); k += 1

    ticks(0.35, 10, 10, 0.55)                                     # mission typed
    for i in range(4):
        add(0.6 + i * 0.3, s_blip(880, 0.05, 0.02), 0.35)         # searching
    add(T_SW1, s_blip(1200, 0.07), 0.6); add(T_SW1 + 0.11, s_blip(1200, 0.07), 0.6); add(T_SW1 + 0.24, s_beep(1800, 0.32), 0.55)
    add(T_LIVE1 + 0.25, s_blip(660, 0.09, 0.05), 0.5); add(T_LIVE1 + 0.36, s_blip(660, 0.09, 0.05), 0.5)
    add(T_GRAIN, s_shutter(), 0.8)
    add(T_GRAIN + 0.3, s_whoosh(0.95, 300, 3200), 0.35)
    ts0, ts1 = T_GRAIN + 1.35, T_GRAIN + 3.35
    add(ts0, s_scan(ts1 - ts0), 0.5)
    for j, q in enumerate(sorted(GRAINS, key=lambda q: q["cy"])):
        tq = ts0 + (ts1 - ts0) * clamp((q["cy"] - 1890) / 1650)
        add(tq, s_blip(1500 + 90 * (j % 7), 0.04, 0.015), 0.4, pan=clamp((q["cx"] - 640) / 900, -0.5, 0.5))
    add(T_SW3 - 0.05, s_whoosh(0.55, 400, 5000), 0.45)
    add(T_SW3 + 0.65, s_roll(0.55), 0.45); add(T_SW3 + 1.2, s_confirm(), 0.6)
    add(T_LID_LIVE - 0.12, s_whoosh(0.45, 500, 6000), 0.5)
    add(T_LID, s_shutter(), 0.8)
    for kk in range(len(HOLES)):
        add(T_LID + 0.95 + kk * 0.2, s_blip(700 * 2 ** (kk / 12.0), 0.09, 0.045), 0.55)
    add(T_HOLE - 0.02, s_boom(0.9), 0.55); add(T_HOLE - 0.1, s_whoosh(0.5, 500, 7000), 0.45)
    add(T_HOLE + 0.75, s_roll(0.55), 0.4); add(T_HOLE + 1.3, s_confirm(), 0.5)
    add(T_CMP - 0.15, s_whoosh(0.4, 600, 5000, up=False), 0.4)
    add(T_CMP + 0.72, s_thud(), 0.8); add(T_CMP + 1.14, s_thud(), 0.55); add(T_CMP + 1.42, s_thud(), 0.35)
    add(B(3), s_alarm(), 0.75); add(B(3) + 0.48, s_alarm(), 0.75)
    add(T_CMP + 2.54, s_boom(0.7), 0.5)
    add(T_FLIP - 0.02, s_boom(1.0), 0.7); add(T_FLIP - 0.2, s_whoosh(0.4, 500, 7000), 0.45)
    for j, s in enumerate(STROKES):
        add(s - 0.02, s_rattle(100 + j), 0.75, pan=-0.15)
        add(s, s_blip(980, 0.035, 0.012), 0.3)                    # the counter ticks over
    add(T_CHECK_FREEZE, s_shutter(), 0.75)
    add(T_CHECK_FREEZE + 0.5, s_confirm(), 0.45); add(T_CHECK_FREEZE + 0.75, s_blip(1100, 0.08), 0.45)
    add(T_CHECK_FREEZE + 1.0, s_deny(), 0.5)
    for i in range(4):
        add(T_REPLAY + i * BEAT - 0.01, s_boom(0.5), 0.4); add(T_REPLAY + i * BEAT, s_rattle(200 + i), 0.7)
        add(T_REPLAY + i * BEAT + 0.16, s_rattle(210 + i), 0.55); add(T_REPLAY + i * BEAT + 0.32, s_rattle(220 + i), 0.55)
    add(T_DOWN + 0.15, s_scan(0.7), 0.45)
    add(T_DOWN + 0.9, s_deny(), 0.65)
    add(T_STAMP - 0.02, s_boom(1.1), 0.8)
    ticks(T_V0, 4, 9, 0.6)                                        # the finding is typed into silence
    add(T_V1, s_thud(), 0.9)
    add(T_V2 - 0.01, s_boom(1.3), 1.0)
    add(T_END - 0.1, s_whoosh(0.4, 400, 4000), 0.3)
    add(T_END + 0.25, s_blip(1200, 0.07), 0.45); add(T_END + 0.36, s_blip(1200, 0.07), 0.45); add(T_END + 0.49, s_beep(1800, 0.3), 0.4)
    ticks(T_END + 0.45, 3, 6, 0.55)
    add(T_END + 1.5, s_blip(1568, 0.5, 0.25), 0.3)

    if os.environ.get("PEPPER_STEMS"):                            # for checking the balance by measurement
        wavfile.write(os.path.join(WORK, "stem_music.wav"), SR, (np.clip(m * 0.9, -1, 1) * 32767).astype(np.int16))
        wavfile.write(os.path.join(WORK, "stem_fx.wav"), SR, (np.clip(fx * 0.5, -1, 1) * 32767).astype(np.int16))
    fx *= np.where((tt >= T_DRIVE) & (tt < T_PALM), 1.5, 1.0)[:, None]   # UI sounds have an orchestra to get over
    mix = m * 0.9 + fx * 0.5
    peak = np.abs(mix).max()
    mix = mix / max(peak, 1e-9) * 0.9
    wavfile.write(out_wav, SR, (mix * 32767).astype(np.int16))
    print("audio", out_wav, "peak-normalised; music from %.2f s" % MUSIC_T0)


# ---------- commands ----------
VIDEO_FILE = "video_en.mp4" if EN else "video.mp4"            # one soundtrack (audio.wav) serves both editions


def cmd_still(t, out):
    cv2.imwrite(out, render(t), [cv2.IMWRITE_JPEG_QUALITY, 92])
    print(out)


def cmd_video(out):
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "%dx%d" % (W, H), "-r", str(FPS), "-i", "-",
                          "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
                          "-c:v", "libx264", "-preset", "slow", "-crf", "17",
                          "-x264-params", "colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv",
                          "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv", out], stdin=subprocess.PIPE)
    for i in range(NFRAMES):
        p.stdin.write(render(i / FPS).tobytes())
        if i % 150 == 0:
            print("frame", i, "/", NFRAMES, flush=True)
    p.stdin.close(); p.wait()
    print(out)


def cmd_mux(out):
    """One gain to -14 LUFS, a limiter for the few peaks above -3 dB, video stream copied."""
    import re
    v = os.path.join(WORK, VIDEO_FILE); a = os.path.join(WORK, "audio.wav")
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", a, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    i_now = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])
    gain = -14.0 - i_now
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", v, "-i", a, "-c:v", "copy",
                    "-af", "volume=%.2fdB,alimiter=limit=0.7:attack=2:release=50:level=disabled" % gain,   # AAC overshoots the sub-booms: leave 3 dB
                    "-ar", "48000", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", "-shortest", out], check=True)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    print(out, "| was %.1f LUFS, gain %+.1f dB | now I = %s LUFS, true peak = %s dBFS" % (
        i_now, gain, re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1], re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1]))


if __name__ == "__main__":
    c = sys.argv[1] if len(sys.argv) > 1 else ""
    if c == "still":
        t = float(sys.argv[2]); cmd_still(t, sys.argv[3] if len(sys.argv) > 3 else os.path.join(WORK, "look", "t%05.2f.jpg" % t))
    elif c == "video":
        cmd_video(os.path.join(WORK, VIDEO_FILE))
    elif c == "audio":
        build_audio(os.path.join(WORK, "audio.wav"))
    elif c == "mux":
        cmd_mux(sys.argv[2])
    elif c == "info":
        print("grain %.1f mm (median %.3f, n=%d) | hole %.1f mm (median %.3f, n=%d) | pass %d | strokes %d | frames %d" % (
            GRAIN_MM, GR["short_mm_median"], len(GRAINS), HOLE_MM, LID["hole_mm_median"], len(HOLES), N_PASS, len(STROKES), NFRAMES))
        print("rep grain", REP_GRAIN["cx"], REP_GRAIN["cy"], REP_GRAIN["short_mm"], "| rep hole", REP_HOLE["x"], REP_HOLE["y"], REP_HOLE["d_mm"])
    else:
        print(__doc__)
