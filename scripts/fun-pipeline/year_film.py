#!/usr/bin/env python3
"""2026 · 我的 AI 元年 / My year one with AI — Hao's year in four and a half minutes (one-off film, fun line).

A year review in the library's own look (paper, ink, Newsreader / Songti, Plex Mono tags).
No take. The music is his own Passacaglia (the passage he approved for the piano film), so the
last scene is the room the sound was recorded in, in sync.

v1 was a plain ledger with no thesis. v2 followed Hao's own notes on the year (the theme is his:
AI 元年; the turn at the piano is his paragraph) but showed ten things. v3 (2026-12-10, Hao: "太少了
…我有那么多东西呢…不用截真的图，可以弄假一点") is the flood: seventeen things, a page every two or
three seconds, counted 01 / 17 … 17 / 17, and THEN "one of these used to be a full year".
Where a real picture exists it is used (the stall, the covers, her pencil page, the GitHub year,
the 68 posters, the 52 essays' figures, the potholes site, the email). Where none exists — client
websites, the search ranking, the company, the agents, the gym, the public pianos, the tank, the
day job — the page carries a DRAWING in the library's ink, never a faked screenshot. Drawings are
schematic; every fact and number is his (the README lists the source of each).

v4 (the same day, Hao: "片长可以加呀") added two quiet variations before the approved passage: 1:54, twenty things.

v5 (the same day, Hao: "我做第1年做了这么多玩意儿，你好好看一看，时间可以做长点，做4、5分钟我觉得都没问题";
the Premier page says only that he emailed, the potholes site is one page among many) is the full cut: 4:33,
forty-nine things, from an inventory of everything he made in 2026 (repos, the site, the films, the notes).
The music is four stretches of the one evening's take — Kiss the Rain, Love Story, two quiet Passacaglia
variations, then the approved passage — each ending on its own phrase, a second of silence between. Three
dozen things at walking pace, a page that says "thirty-six things; not done yet", the forte entrance, thirteen
more at a run, the room, his paragraph. Moving pictures are his own films (prep eps) and the take itself
(prep live: him playing the piece you are hearing).

v6 (2026-12-10, Hao: "用钢琴开始…大家明显知道是我在弹，然后逐渐渐变…大家就知道整个钢琴都是我弹的"; "国际象棋那个去掉";
"那4个地点公开弹琴用 Google Maps"; "加一些 placeholder，到时候我再给你点照片") is a working cut, not for posting yet
("不着急发，一点点慢慢做"). It opens on the pianist: the take, full frame, from the second he reaches for the keys;
on a note the picture closes in and becomes the window of a page that says the piano is his, and only then does
the count begin (forty-eight things now — chess is out). The public pianos are two pages: Google Maps of the
four places (prep maps), then four frames waiting for his photographs. A page whose picture he has promised
keeps its drawing and wears a dashed "photo slot" tag until the file is in src/photos/ (see SLOTS).

    year_film.py prep                 # audio, frame folders, his films' clips, screenshots, maps, GitHub year (once)
    year_film.py still 23.5 [out.jpg] # one frame, to check
    year_film.py sheet                # contact sheet of every chapter
    year_film.py check                # every headline fits at its one size
    year_film.py video [workers]      # work/video_<lang>.mp4, rendered in parallel frame ranges (default 4)
    year_film.py mux <out.mp4>        # + the music, bt709-tagged
    YEAR_LANG=en ...                  # the English edition (same cut, same sound)

Work folder: ~/Movies/Fun-videos/year-2026/ (src/, work/). Raw piano take: the archived
IMG_2838 (Piano-videos/archive/ep01-passacaglia). Run with /usr/bin/python3 (PIL + numpy).
"""
import os, re, sys, glob, math, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.normpath(os.path.join(HERE, "..", ".."))
ROOT = os.path.expanduser(os.environ.get("YEAR_ROOT", "~/Movies/Fun-videos/year-2026"))
WORK, SRC = f"{ROOT}/work", f"{ROOT}/src"
LANG = os.environ.get("YEAR_LANG", "zh")
PUB = f"{REPO}/public"

PIANO_RAW = os.path.expanduser("~/Movies/Piano-videos/archive/ep01-passacaglia/ep01-passacaglia-raw-IMG_2838.MOV")
FLIP = f"{SRC}/fish-fun-flip-through.mp4"   # the media-shelf copy (books.ts → Fish Fun → video.src)
LUT = f"{REPO}/scripts/video-pipeline/hlg709.cube"

SERIF = f"{REPO}/src/assets/og/newsreader-500.ttf"
MONO = f"{REPO}/src/assets/og/plex-mono-500.ttf"
SONG, SONG_BOLD = "/System/Library/Fonts/Supplemental/Songti.ttc", 1   # Songti SC Bold

W, H, FPS = 1080, 1920, 30
PAPER, SURFACE, LINE, HAIR = (251, 250, 247), (244, 242, 237), (229, 226, 218), (238, 235, 227)
INK, INK2, FAINT, BTN = (31, 29, 26), (87, 83, 74), (138, 133, 122), (201, 196, 184)
MX = 72                                   # page margin
WIN = (MX, 664, W - 2 * MX, 980)          # the picture window: x, y, w, h

# ---- the clock: everything hangs off the piano take ------------------------------------
# v5 (Hao: "时间可以做长点，做4、5分钟我觉得都没问题"): four stretches of the one take — IMG_2838 holds a
# whole evening at the piano — each ending on a phrase of its own, with a second of silence between them.
# Never a hidden splice: nobody at this desk can check a join by ear, so the pauses are audible and deliberate.
#   K  Kiss the Rain   115.75 – 184.6   to the phrase end at 182.56   (he rated the take usable to 3:13)
#   L  Love Story       11.33 –  99.6   to the closing chords 92.6 … 97.3   (usable to 1:39)
#   A  Passacaglia     306.66 – 352.3   two quiet variations, to their cadence at 349.43   (not yet heard by him)
#   B  Passacaglia     361.40 – 426.2   the passage he approved for the piano film: forte … final chord
# 357.5 – 361.4 is the stumble (docs/PIANO_FORMAT_REFERENCE.md) and is never played.
GAP = 1.05                                # the silence between two pieces
K_IN, K_OUT, K_FADE, K_T = 115.75, 184.6, 183.0, 1.7   # the film starts at 114.05: he reaches for the keys, then plays
L_IN, L_OUT, L_FADE = 11.33, 99.6, 97.9
L_T = round(K_T + (K_OUT - K_IN) + GAP, 2)
A_IN, A_OUT, A_FADE = 306.66, 352.3, 350.6
A_T = round(L_T + (L_OUT - L_IN) + GAP, 2)
MUSIC_IN, MUSIC_OUT = 361.4, 426.2        # B: as in piano-pipeline/build.py (Hao's passage)
MUSIC_T = round(A_T + (A_OUT - A_IN) + 0.56, 2)   # the film second of the forte entrance
OFFK, OFFL, OFF1, OFF = K_IN - K_T, L_IN - L_T, A_IN - A_T, MUSIC_IN - MUSIC_T   # src = T + OFFx


def TK(src):
    return src - OFFK


def TL(src):
    return src - OFFL


def T1(src):
    return src - OFF1


def T(src):
    return src - OFF


# pages turn on notes of the take (spectral-flux + bass onsets, src seconds)
OPEN_NOTE = 120.73                         # the note on which the opening picture starts closing in
BEATSK = [128.25, 133.66, 138.91, 143.17, 147.21, 151.78, 156.74, 161.56, 164.86, 169.95, 174.22, 178.05]
BEATSL = [11.35, 20.26, 24.41, 28.35, 32.66, 40.71, 44.85, 49.32, 53.97, 58.10, 66.73, 70.87, 75.18, 79.28, 83.67, 87.92]
BEATS1 = [306.70, 315.29, 320.26, 326.26, 331.30, 336.36, 341.23]
HINGE, CADENCE = T1(346.50), T1(349.43)   # the page before the forte; the cadence its second line lands on
BEATS = [361.44, 365.53, 368.97, 371.48, 375.00, 378.30, 382.61, 385.29, 389.88, 392.90, 397.78, 400.55,
         405.58]
PIANO_IN = T(408.53)                      # the room
CHORD = T(419.55)                         # the final chord
END = CHORD + 2.1                         # the room gives way to the last page
TOTAL = T(MUSIC_OUT) + 2.2
PIANO_A, PIANO_B = 406.8, 423.2           # src span of the one long pull-out
OPEN_SHRINK = TK(OPEN_NOTE)               # v6: the film opens on him playing, full frame, until this note …
OPEN_PAGE = OPEN_SHRINK + 2.6             # … then the picture closes in, and by now it is the window of a page
OPEN_BAND = 300                           # the top of the band of the full frame that ends up in the window
NFRAMES = round(TOTAL * FPS)


def Z(zh, en):
    return en if LANG == "en" else zh


# ---- small maths -------------------------------------------------------------------------
def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def ease(x):                              # ease-out cubic
    x = clamp(x)
    return 1 - (1 - x) ** 3


def smooth(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


# ---- type --------------------------------------------------------------------------------
_fonts = {}


def font(kind, size):
    key = (kind, size)
    if key not in _fonts:
        if kind == "song":
            _fonts[key] = ImageFont.truetype(SONG, size, index=SONG_BOLD)
        else:
            _fonts[key] = ImageFont.truetype(SERIF if kind == "serif" else MONO, size)
    return _fonts[key]


def is_cjk(ch):
    return ord(ch) >= 0x2E80


def runs(text):
    out = []
    for ch in text:
        k = "song" if is_cjk(ch) or ch == "→" else "serif"       # Newsreader has no arrow
        if out and out[-1][0] == k:
            out[-1][1] += ch
        else:
            out.append([k, ch])
    return out


_lines = {}


def line(text, size, color, maxw=W - 2 * MX):
    """One line of mixed Latin / Chinese on a transparent strip, baseline-aligned.
    Returns (image, baseline y inside the image). Shrinks to fit maxw."""
    key = (text, size, color, maxw)
    if key in _lines:
        return _lines[key]
    while True:
        parts = [(k, s, font(k, size if k == "serif" else round(size * 0.94))) for k, s in runs(text)]
        width = sum(f.getlength(s) for _, s, f in parts)
        if width <= maxw or size <= 30:
            break
        size = int(size * maxw / width) - 1
    base = round(size * 1.15)
    im = Image.new("RGBA", (int(width) + 8, round(size * 1.6)), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    x = 2.0
    for _, s, f in parts:
        d.text((x, base), s, font=f, fill=color + (255,), anchor="ls")
        x += f.getlength(s)
    _lines[key] = (im, base)
    return _lines[key]


def mono(text, size, color, track=0.14):
    key = ("mono", text, size, color, track)
    if key in _lines:
        return _lines[key]
    f = font("mono", size)
    tr = size * track
    width = sum(f.getlength(c) for c in text) + tr * (len(text) - 1)
    base = round(size * 1.15)
    im = Image.new("RGBA", (int(width) + 8, round(size * 1.6)), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    x = 2.0
    for c in text:
        d.text((x, base), c, font=f, fill=color + (255,), anchor="ls")
        x += f.getlength(c) + tr
    _lines[key] = (im, base)
    return _lines[key]


def put(canvas, strip, x, baseline, alpha=1.0, dy=0.0):
    """Paste a text strip with its baseline at `baseline`."""
    if alpha <= 0.003:
        return
    im, base = strip
    if alpha < 0.997:
        im = im.copy()
        im.putalpha(im.getchannel("A").point(lambda v: int(v * alpha)))
    canvas.paste(im, (int(round(x)) - 2, int(round(baseline - base + dy))), im)


def fade_up(canvas, strip, x, baseline, t, t_in, t_out=None, dur=0.55):
    a = ease((t - t_in) / dur)
    if t_out is not None:
        a *= 1 - clamp((t - t_out) / 0.3)
    put(canvas, strip, x, baseline, a, (1 - ease((t - t_in) / dur)) * 14)


# ---- pictures ------------------------------------------------------------------------------
_imgs = {}


def load(path):
    if path not in _imgs:
        _imgs[path] = Image.open(path).convert("RGB")
    return _imgs[path]


def cover_crop(im, w, h, zoom=1.0, cx=0.5, cy=0.5):
    """Fill w×h from im (centre cx, cy in 0..1), zoom ≥ 1 pushes in. Float box = smooth push."""
    iw, ih = im.size
    s = max(w / iw, h / ih) * max(1.0, zoom)
    bw, bh = w / s, h / s
    l = clamp(cx * iw - bw / 2, 0, iw - bw)
    t = clamp(cy * ih - bh / 2, 0, ih - bh)
    return im.resize((w, h), Image.LANCZOS, box=(l, t, l + bw, t + bh))


_seq = {}


def seq_frame(name, i):
    """Frame i of a prepared JPEG sequence (work/<name>/f%05d.jpg), clamped to its ends."""
    if name not in _seq:
        _seq[name] = [None, None, len(glob.glob(f"{WORK}/{name}/f*.jpg"))]
    cache = _seq[name]
    i = int(clamp(i, 0, cache[2] - 1))
    if cache[0] != i:
        cache[0], cache[1] = i, Image.open(f"{WORK}/{name}/f{i + 1:05d}.jpg").convert("RGB")
    return cache[1]


def framed(canvas, im, x, y, border=LINE):
    canvas.paste(im, (x, y))
    ImageDraw.Draw(canvas).rectangle([x, y, x + im.width - 1, y + im.height - 1], outline=border, width=2)


def blend(a, b, k):
    k = clamp(k)
    if k <= 0.003:
        return a
    if k >= 0.997:
        return b
    return Image.blend(a, b, k)


# ---- content read from the site's own files ----------------------------------------------------
def episodes():
    s = open(f"{REPO}/src/content/videos.ts").read()
    eps = []
    for b in re.split(r"\n  \{\n", s):
        slug, pub = re.search(r'slug: "([^"]+)"', b), re.search(r'publishedAt: "([\d-]+)"', b)
        poster = re.search(r'poster: "([^"]+)"', b)
        if slug and pub and poster and 'status: "published"' in b and "editionOf:" not in b:
            eps.append((pub.group(1), slug.group(1), PUB + poster.group(1)))
    eps.sort()
    return eps


# ---- the page furniture ----------------------------------------------------------------------
def page(months=()):
    """Paper, the twelve months across the top (the ones this page is about in ink), a hairline."""
    key = ("page", tuple(months))
    if key not in _imgs:
        im = Image.new("RGB", (W, H), PAPER)
        d = ImageDraw.Draw(im)
        f = font("mono", 26)
        span = W - 2 * MX - f.getlength("12")
        for m in range(1, 13):
            d.text((MX + span * (m - 1) / 11, 214), f"{m:02d}", font=f, anchor="ls",
                   fill=INK if m in months else BTN)
        d.line([(MX, 246), (W - MX, 246)], fill=LINE, width=2)
        _imgs[key] = im
    return _imgs[key].copy()



H1, H2, DATE_Y = 462, 574, 338
HSIZE = 82 if LANG == "zh" else 70
LINK = (72, 105, 140)                                         # the site's blue: links only


def mix(a, b, k):
    return tuple(round(a[i] + (b[i] - a[i]) * k) for i in range(3))


def words(canvas, t, t0, n, tag, l1, l2=None, t2=None, slow=False):
    """A page's words: the mono tag, which thing of the year this is (07 / 20), one or two short lines."""
    d = 0.55 if slow else 0.4
    fade_up(canvas, mono(tag, 26, FAINT), MX, DATE_Y, t, t0 + 0.05, dur=d)
    c = mono(f"{n:02d} / {len(ITEMS):02d}", 26, FAINT)
    fade_up(canvas, c, W - MX - c[0].width + 12, DATE_Y, t, t0 + 0.05, dur=d)
    fade_up(canvas, line(l1, HSIZE, INK), MX, H1, t, t0 + 0.12, dur=d)
    if l2:
        fade_up(canvas, line(l2, HSIZE, INK), MX, H2, t, t2 if t2 is not None else t0 + 0.65, dur=d)


# ---- drawn things ----------------------------------------------------------------------------------
# v3 (Hao: "太少了…那些你不用截真的图，可以弄假一点"): where no picture exists — client sites, the search
# ranking, the company, the gym — the page carries a DRAWING in the library's ink, never a faked
# screenshot. The pictures are schematic; every fact and number under them is his.
def aa(key, w, h, fn, ss=3):
    """A cached anti-aliased RGBA drawing: fn(draw, s, image) draws at ss× and it is scaled down."""
    if key not in _imgs:
        im = Image.new("RGBA", (w * ss, h * ss), (0, 0, 0, 0))
        fn(ImageDraw.Draw(im), ss, im)
        _imgs[key] = im.resize((w, h), Image.LANCZOS)
    return _imgs[key]


def paste_a(canvas, spr, x, y, alpha=1.0):
    if alpha <= 0.003:
        return
    if alpha < 0.997:
        spr = spr.copy()
        spr.putalpha(spr.getchannel("A").point(lambda v: int(v * alpha)))
    canvas.paste(spr, (int(round(x)), int(round(y))), spr)


def panel(im, fill=SURFACE):
    x, y, w, h = WIN
    ImageDraw.Draw(im).rectangle([x, y, x + w - 1, y + h - 1], fill=fill, outline=LINE, width=2)
    return x, y, w, h


def stroke(d, s, pts, wd=5, col=INK, closed=False):
    pts = [(px * s, py * s) for px, py in pts]
    d.line(pts + pts[:2] if closed else pts, fill=col, width=round(wd * s), joint="curve")
    if not closed:
        r = wd * s / 2
        for px, py in (pts[0], pts[-1]):
            d.ellipse([px - r, py - r, px + r, py + r], fill=col)


def window(key, w, h, title=None, body=None):
    """A drawn window: ink outline, a bar with three dots, whatever `body` draws under it."""
    def draw(d, s, im):
        d.rounded_rectangle([1.5 * s, 1.5 * s, (w - 1.5) * s, (h - 1.5) * s], 9 * s, fill=PAPER, outline=INK, width=3 * s)
        d.line([(3 * s, 40 * s), ((w - 3) * s, 40 * s)], fill=INK, width=2 * s)
        for i in range(3):
            cx, cy = (24 + i * 20) * s, 21 * s
            d.ellipse([cx - 5 * s, cy - 5 * s, cx + 5 * s, cy + 5 * s], outline=INK2, width=round(1.7 * s))
        if body:
            body(d, s)
    k = ("window", key)
    if k not in _imgs:
        spr = aa(("window0", key), w, h, draw).copy()
        if title:
            strip, base = mono(title, 16, FAINT)
            spr.alpha_composite(strip, (w - 14 - strip.width, 27 - base))
        _imgs[k] = spr
    return _imgs[k]


# ---- the seventeen things: each draws its whole page for film time t (t0 = its start, n = its number)
def ch_open(t):
    """The film opens on the pianist (Hao: "用钢琴开始…大家明显知道是我在弹，然后逐渐渐变…大家就知道整个钢琴都是
    我弹的"): the take, full frame, from the second he reaches for the keys — the title over it, there from frame 0
    because Moments shows the first frame. On a note the picture closes in and becomes the window of a page that
    says the piano is his; the first thing of the year dissolves in over that window."""
    fr = seq_frame("open", round(t * FPS))
    k = smooth((t - OPEN_SHRINK) / (OPEN_PAGE - OPEN_SHRINK))
    if k <= 0.0:
        im = fr.copy()
    else:
        im = page(ALLY)
        fx, fy, fw, fh = (a + (b - a) * k for a, b in zip((0, 0, W, H), WIN))
        x, y, w, h = round(fx), round(fy), round(fw), round(fh)
        sh = W * fh / fw                                       # the band of the frame that fits the shrinking picture
        sy = min(OPEN_BAND * k, H - sh)
        im.paste(fr.resize((w, h), Image.LANCZOS, box=(0, sy, W, sy + sh)), (x, y))
        ImageDraw.Draw(im).rectangle([x, y, x + w - 1, y + h - 1], outline=LINE, width=2)
    a = 1 - smooth((t - (OPEN_SHRINK - 0.7)) / 0.7)             # the title lets go before the picture moves
    if a > 0.003:
        im.paste((0, 0, 0), (0, 0, W, H), scrim().point(lambda v: int(v * a)))
        put(im, line("2026", 300, LIGHT), MX - 8, 1560, a)
        k1 = ease((t - 0.7) / 0.7)
        put(im, line(Z("我的 AI 元年。", "My year one with AI."), 80, LIGHT), MX, 1690, a * k1, (1 - k1) * 14)
        k2 = ease((t - (K_T + 1.0)) / 0.7)
        cr = line("配乐 · Kiss the Rain · 我自己弹的", 30, LIGHT) if LANG == "zh" else mono("MUSIC · KISS THE RAIN · PLAYED BY ME", 22, LIGHT)
        put(im, cr, MX, 1800, a * k2, (1 - k2) * 14)
    tw = OPEN_PAGE - 0.5
    fade_up(im, mono("ONE EVENING · ONE TAKE", 26, FAINT), MX, DATE_Y, t, tw)
    fade_up(im, line(Z("这条片子里的琴，", "All the piano in this film"), HSIZE, INK), MX, H1, t, tw + 0.1)
    fade_up(im, line(Z("都是我自己弹的。", "is me, playing."), HSIZE, INK), MX, H2, t, tw + 1.1)
    return im


def shape_tiles():
    """Sixteen of the shapes, from the balloon room's own photographs."""
    if "shapes" not in _imgs:
        n, out = 222, []
        for i in range(1, 17):
            tile = cover_crop(load(f"{PUB}/projects/balloons/ig-20260212-{i}.jpg"), n, n)
            ImageDraw.Draw(tile).rectangle([0, 0, n - 1, n - 1], outline=LINE, width=2)
            out.append(tile)
        _imgs["shapes"] = out
    return _imgs["shapes"]


def ch_shapes(t, t0, n):
    im = page([1, 2])
    words(im, t, t0, n, "01 — 02", Z("年初，学拧气球。", "I learned to twist balloons."),
          Z("学会了二十来种造型。", "Twenty-odd shapes."), t0 + 2.2, slow=True)
    x, y, w, h = panel(im)
    tiles, cols, gap, n = shape_tiles(), 4, 12, 222
    x0, y0 = x + (w - (cols * n + (cols - 1) * gap)) // 2, y + (h - (4 * n + 3 * gap)) // 2
    bg = Image.new("RGB", (n, n), SURFACE)
    a, b = t0 + 0.4, t0 + 3.6
    for i, tile in enumerate(tiles):
        k = ease((t - (a + (b - a) * i / (len(tiles) - 1))) / 0.4)
        if k > 0.003:
            im.paste(blend(bg, tile, k), (x0 + (i % cols) * (n + gap), y0 + (i // cols) * (n + gap) + int((1 - k) * 8)))
    return im


def ch_balloons(t, t0, n):
    im = page([2])
    words(im, t, t0, n, "02.14", Z("情人节，去夜市摆摊。", "Valentine's Day at a market."),
          Z("卖了 9 个，收入 75 澳元。", "I sold nine. A$75."), t0 + 1.7, slow=True)
    pic = cover_crop(load(f"{PUB}/projects/balloons/street-2.jpg"), WIN[2], WIN[3], 1.0 + 0.012 * (t - t0), 0.5, 0.5)
    framed(im, pic, WIN[0], WIN[1])
    return im


def essays():
    """Working Theory № 1 … 52, oldest first, each with its first figure if the essay has one."""
    import json
    nos = re.findall(r'\n    no: "([^"]+)"', open(f"{REPO}/src/content/writing.ts").read())[::-1]
    figs = json.load(open(f"{REPO}/src/content/essay-images.json"))
    return [(no, f"{PUB}/writing/images/{figs['wt-' + no][0]}" if "wt-" + no in figs else None) for no in nos]


def essay_tiles():
    if "etiles" not in _imgs:
        tw, th = 149, 99
        out = []
        for no, fig in essays():
            if fig:
                tile = cover_crop(load(fig), tw, th)
            else:
                tile = Image.new("RGB", (tw, th), PAPER)
                ImageDraw.Draw(tile).text((tw / 2, th / 2 + 2), no, font=font("serif", 40), fill=FAINT, anchor="mm")
            ImageDraw.Draw(tile).rectangle([0, 0, tw - 1, th - 1], outline=LINE, width=2)
            out.append(tile)
        assert len(out) == 52, len(out)
        _imgs["etiles"] = out
    return _imgs["etiles"]


def ch_essays(t, t0, n):
    im = page(range(1, 8))
    words(im, t, t0, n, "01.31 — 07.25", Z("写了 52 篇文章。", "Wrote 52 essays."),
          Z("半年，一周两篇。", "Two a week, for six months."), t0 + 3.2, slow=True)       # 52 in the 25 weeks between the dates
    x, y, w, h = panel(im)
    tiles = essay_tiles()
    cols, gap, tw, th = 6, 8, 149, 99
    x0, y0 = x + (w - (cols * tw + (cols - 1) * gap)) // 2, y + (h - (9 * th + 8 * gap)) // 2
    bg = Image.new("RGB", (tw, th), SURFACE)
    a, b = t0 + 0.3, t0 + 3.6
    for i, tile in enumerate(tiles):
        k = ease((t - (a + (b - a) * i / (len(tiles) - 1))) / 0.3)
        if k > 0.003:
            im.paste(blend(bg, tile, k), (x0 + (i % cols) * (tw + gap), y0 + (i // cols) * (th + gap) + int((1 - k) * 6)))
    return im


def app_window():
    """The app's own front page (the site's project picture) in a drawn window."""
    if "appwin" not in _imgs:
        w = 856
        shot = load(f"{PUB}/projects/friends-intelligence-app.jpg").crop((0, 0, 1400, 760))
        sh = round(w * 760 / 1400)
        spr = window("app", w, sh + 44).copy()
        spr.paste(shot.resize((w - 6, sh), Image.LANCZOS), (3, 41))
        ImageDraw.Draw(spr).rectangle([1, 40, w - 2, sh + 42], outline=INK, width=3)
        _imgs["appwin"] = spr
    return _imgs["appwin"]


def toast():
    if "toast" not in _imgs:
        w, h = 720, 270

        def draw(d, s, im):
            d.rounded_rectangle([2 * s, 2 * s, (w - 2) * s, (h - 2) * s], 16 * s, fill=PAPER, outline=INK, width=4 * s)
            cx, cy, r = (w - 92) * s, 150 * s, 44 * s
            d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=INK, width=5 * s)
            stroke(d, s, [(w - 113, 152), (w - 98, 168), (w - 70, 132)], wd=6)
        spr = aa("toast0", w, h, draw).copy()
        label = line("收到一笔付款 · 05.17", 34, INK2) if LANG == "zh" else mono("PAYMENT RECEIVED · 05.17", 22, INK2)
        spr.alpha_composite(label[0], (46, 78 - label[1]))
        amt = line("A$19.00", 116, INK)
        spr.alpha_composite(amt[0], (42, 206 - amt[1]))
        _imgs["toast"] = spr
    return _imgs["toast"]


def ch_app(t, t0, n):
    im = page([1, 2, 5])
    pay = T1(329.46)                                           # the payment lands on the next variation's first note
    words(im, t, t0, n, "05.17 · 35 QUESTIONS", Z("做了个 App。", "Built an app."), Z("第一笔收入：19 澳元。", "First payment: A$19."), pay, slow=True)
    x, y, w, h = panel(im)
    win, ts = app_window(), toast()
    top = y + (h - (win.height + 56 + ts.height)) // 2
    paste_a(im, win, x + (w - win.width) // 2, top)
    k = ease((t - (pay - 0.05)) / 0.35)
    paste_a(im, ts, x + (w - ts.width) // 2, top + win.height + 56 - (1 - k) * 26, k)
    return im


def ch_book(t, t0, n):
    im = page([6])
    words(im, t, t0, n, "06.21 · 222 PAGES", Z("去年八月写下大纲，", "Outlined last August."),
          Z("今年六月，书出版了。", "Published this June."), t0 + 1.6, slow=True)
    x, y, w, h = panel(im)
    ch = round(800 * (1.0 + 0.008 * clamp(t - t0, 0, 6)))
    cov = load(f"{PUB}/friendsintelligence/cover.jpg")
    cw = round(ch * cov.width / cov.height)
    framed(im, cov.resize((cw, ch), Image.LANCZOS), x + (w - cw) // 2, y + (h - ch) // 2, BTN)
    return im


# -- websites for friends and clients: six drawn windows, the trade as a small icon (no names) --
def ic_leaf(d, s, cx, cy):
    top = [(-62 + 124 * i / 32, -36 * math.sin(math.pi * i / 32) ** 0.8) for i in range(33)]
    c, sn = math.cos(math.radians(-38)), math.sin(math.radians(-38))
    rot = lambda p: (cx + p[0] * c - p[1] * sn, cy + p[0] * sn + p[1] * c)
    stroke(d, s, [rot(p) for p in top + [(u, -v) for u, v in top[::-1]]], closed=True)
    stroke(d, s, [rot((-86, 0)), rot((36, 0))])


def ic_cup(d, s, cx, cy):
    d.arc([(cx + 6) * s, (cy - 12) * s, (cx + 60) * s, (cy + 32) * s], -90, 90, fill=INK, width=5 * s)
    d.rounded_rectangle([(cx - 52) * s, (cy - 24) * s, (cx + 28) * s, (cy + 44) * s], 16 * s, fill=PAPER, outline=INK, width=5 * s)
    stroke(d, s, [(cx - 68, cy + 60), (cx + 48, cy + 60)])
    for dx in (-30, -4):
        stroke(d, s, [(cx + dx + 5 * math.sin(i * 0.8), cy - 38 - i * 3.2) for i in range(9)], wd=4)


def ic_cleaver(d, s, cx, cy):
    d.rounded_rectangle([(cx - 66) * s, (cy - 40) * s, (cx + 20) * s, (cy + 32) * s], 8 * s, outline=INK, width=5 * s)
    d.ellipse([(cx - 54) * s, (cy - 28) * s, (cx - 40) * s, (cy - 14) * s], outline=INK, width=4 * s)
    stroke(d, s, [(cx + 24, cy - 26), (cx + 66, cy - 26)], wd=14)


def ic_house(d, s, cx, cy):
    stroke(d, s, [(cx - 62, cy - 2), (cx, cy - 54), (cx + 62, cy - 2)])
    stroke(d, s, [(cx - 46, cy - 14), (cx - 46, cy + 48), (cx + 46, cy + 48), (cx + 46, cy - 14)])
    stroke(d, s, [(cx - 11, cy + 48), (cx - 11, cy + 12), (cx + 11, cy + 12), (cx + 11, cy + 48)], wd=4)


def ic_nodes(d, s, cx, cy):
    ps = [(cx - 50, cy + 30), (cx, cy - 38), (cx + 50, cy + 30)]
    for a, b in ((0, 1), (1, 2), (2, 0)):
        stroke(d, s, [ps[a], ps[b]], wd=4)
    for px, py in ps:
        d.ellipse([(px - 18) * s, (py - 18) * s, (px + 18) * s, (py + 18) * s], fill=PAPER, outline=INK, width=5 * s)


AG_W, AG_H = 272, 338                                         # an agent's window
def grid6(x, y, w, h, extra=0):
    """Six windows, three across: their top-left corners inside the picture window."""
    gap, rowh = 24, AG_H + extra
    x0 = x + (w - (3 * AG_W + 2 * gap)) // 2
    y0 = y + (h - (2 * rowh + 36)) // 2
    return [(x0 + (i % 3) * (AG_W + gap), y0 + (i // 3) * (rowh + 36)) for i in range(6)]


# -- SEO: a drawn results page; one result climbs from eleventh to fourth --
SEO_BARS = [(420, 520), (360, 600), (470, 440), (300, 560), (440, 500), (380, 620), (460, 420), (340, 580), (400, 480), (450, 540)]


def search_bar():
    if "searchbar" not in _imgs:
        w, h = 856, 76

        def draw(d, s, im):
            d.rounded_rectangle([2 * s, 2 * s, (w - 2) * s, (h - 2) * s], 36 * s, fill=PAPER, outline=INK, width=3 * s)
            d.ellipse([28 * s, 24 * s, 52 * s, 48 * s], outline=INK, width=4 * s)
            stroke(d, s, [(49, 45), (60, 56)], wd=4)
        spr = aa("searchbar0", w, h, draw).copy()
        q = line("japanese restaurant near me", 36, INK2)
        spr.alpha_composite(q[0], (80, 50 - q[1]))
        _imgs["searchbar"] = spr
    return _imgs["searchbar"]


def ch_seo(t, t0, n):
    im = page([8, 9])
    words(im, t, t0, n, "08 — 09", Z("帮两家日本餐厅做 SEO。", "Local SEO, two restaurants."))
    x, y, w, h = panel(im, PAPER)
    d = ImageDraw.Draw(im)
    paste_a(im, search_bar(), x + 40, y + 34)
    p = 11 - 7 * smooth((t - (t0 + 0.65)) / 1.15)                # its place on the page: 11th → 4th
    pitch, top = 68, y + 146
    fm, pale = font("mono", 24), mix(LINK, PAPER, 0.45)
    for slot in range(1, 12):
        d.text((x + 50, top + (slot - 1) * pitch + 42), f"{slot:02d}", font=fm, fill=FAINT, anchor="ls")
    for i in range(10):                                        # the ten other results: bumped down as it passes
        s0 = i + 1
        ry = top + (s0 + clamp(s0 + 1 - p) - 1) * pitch
        tw, sw = SEO_BARS[i]
        d.rectangle([x + 120, ry + 17, x + 120 + tw, ry + 28], fill=pale)
        d.rectangle([x + 120, ry + 41, x + 120 + sw, ry + 47], fill=LINE)
    hy = round(top + (p - 1) * pitch)
    d.rectangle([x + 104, hy + 3, x + w - 40, hy + pitch - 7], fill=PAPER, outline=INK, width=3)
    put(im, line(Z("那家日本餐厅", "The restaurant"), 34, INK), x + 124, hy + 43)
    d.rectangle([x + 410, hy + 26, x + 700, hy + 37], fill=mix(LINK, PAPER, 0.15))
    cap = mono("№ 11 → № 4", 30, INK)
    put(im, cap, x + 48, y + 944)
    note = line("大约一个月", 36, INK2) if LANG == "zh" else mono("IN ABOUT A MONTH", 24, INK2)
    put(im, note, x + w - 44 - note[0].width, y + 944)
    return im


# -- the small company: three clients, three paid invoices --
def invoice(i):
    w, h = 252, 600

    def draw(d, s, im):
        d.rectangle([1.5 * s, 1.5 * s, (w - 1.5) * s, (h - 1.5) * s], fill=PAPER, outline=INK, width=3 * s)
        d.rectangle([28 * s, 96 * s, 132 * s, 104 * s], fill=BTN)
        d.line([(28 * s, 140 * s), ((w - 28) * s, 140 * s)], fill=LINE, width=2 * s)
        for j in range(6):
            yy = 176 + j * 46
            d.rectangle([28 * s, yy * s, (150 - (j * 37) % 60) * s, (yy + 7) * s], fill=LINE)
            d.rectangle([(w - 74) * s, yy * s, (w - 28) * s, (yy + 7) * s], fill=LINE)
        d.line([(28 * s, 470 * s), ((w - 28) * s, 470 * s)], fill=INK2, width=2 * s)
        d.rectangle([(w - 110) * s, 494 * s, (w - 28) * s, 506 * s], fill=INK2)
    k = ("invoice", i)
    if k not in _imgs:
        spr = aa(("invoice0",), w, h, draw).copy()
        strip, base = mono(f"CLIENT 0{i + 1}", 20, FAINT)
        spr.alpha_composite(strip, (26, 66 - base))
        _imgs[k] = spr
    return _imgs[k]


def paid_stamp():
    if "paid" not in _imgs:
        n, s = 220, 3
        im = Image.new("RGBA", (n * s, n * s), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        c = n * s / 2
        for r, wd in ((98, 6), (84, 2)):
            d.ellipse([c - r * s, c - r * s, c + r * s, c + r * s], outline=INK, width=wd * s)
        if LANG == "zh":
            d.text((c, c - 4 * s), "已付", font=ImageFont.truetype(SONG, 66 * s, index=SONG_BOLD), fill=INK, anchor="mm")
        else:
            d.text((c + 3 * s, c), "PAID", font=ImageFont.truetype(MONO, 50 * s), fill=INK, anchor="mm")
        _imgs["paid"] = im.rotate(13, Image.BICUBIC).resize((n, n), Image.LANCZOS)
    return _imgs["paid"]


def ch_company(t, t0, n):
    im = page(range(6, 13))
    words(im, t, t0, n, "3 CLIENTS · PAID MONTHLY", Z("合伙开了家小公司。", "Started a small company."),
          Z("三个付费客户。", "Three paying clients."))
    x, y, w, h = panel(im)
    gap = 44
    x0, y0 = x + (w - (3 * 252 + 2 * gap)) // 2, y + (h - 600) // 2
    st = paid_stamp()
    for i in range(3):
        sx = x0 + i * (252 + gap)
        paste_a(im, invoice(i), sx, y0)
        k = clamp((t - (t0 + 0.7 + i * 0.36)) / 0.16)
        if k > 0:                                             # the stamp comes down
            z = 1.5 - 0.5 * ease(k)
            sp = st if k >= 1 else st.resize((round(st.width * z), round(st.height * z)), Image.BICUBIC)
            paste_a(im, sp, sx + 126 - sp.width / 2, y0 + 372 - sp.height / 2, k)
    return im


def github():
    if "gh" not in _imgs:
        import json
        _imgs["gh"] = json.load(open(f"{WORK}/gh/year.json"))
    return _imgs["gh"]


def shade(n):
    return HAIR if n == 0 else BTN if n <= 2 else FAINT if n <= 5 else INK2 if n <= 11 else INK


def ch_code(t, t0, n):
    """The year on GitHub, drawn from the commits themselves (prep github): one square a day."""
    import datetime
    g = github()
    im = page(range(1, 13))
    words(im, t, t0, n, f"{g['repos']} REPOS · {g['commits']} COMMITS",
          Z("当了快十年经理，", "Almost ten years a manager."),
          Z("今年又开始写代码。", "This year, I wrote code again."), t0 + 0.45)
    d = ImageDraw.Draw(im)
    cell, pitch = 29, 33
    bw, bh = 7 * pitch - (pitch - cell), 6 * pitch + 44
    gapx = (WIN[2] - 3 * bw) // 2
    fm = font("mono", 22)
    a, b = t0 + 0.5, t0 + 5.0                                  # the year inks in, January to December
    day0 = datetime.date(2026, 1, 1)
    for m in range(1, 13):
        ox = WIN[0] + ((m - 1) % 3) * (bw + gapx)
        oy = WIN[1] + 6 + ((m - 1) // 3) * bh
        d.text((ox, oy + 24), f"{m:02d}", font=fm, fill=FAINT, anchor="ls")
        first = datetime.date(2026, m, 1)
        nd = ((datetime.date(2026 + m // 12, m % 12 + 1, 1)) - first).days
        for dd in range(nd):
            day = first + datetime.timedelta(dd)
            col, row = day.weekday(), (first.weekday() + dd) // 7
            c = g["days"].get(day.isoformat(), 0)
            k = ease((t - (a + (b - a) * (day - day0).days / 365)) / 0.3) if c else 0.0
            px, py = ox + col * pitch, oy + 44 + row * pitch
            d.rectangle([px, py, px + cell - 1, py + cell - 1], fill=mix(HAIR, shade(c), k))
    return im


# -- January: copy and paste. December: a room of agents typing at once --
def before_panel():
    if "before" not in _imgs:
        w, h = WIN[2], WIN[3]
        im = Image.new("RGB", (w, h), SURFACE)
        ww, wh = 360, 440

        def chat(d, s):
            d.rounded_rectangle([28 * s, 66 * s, 250 * s, 128 * s], 12 * s, outline=BTN, width=2 * s)
            d.rectangle([46 * s, 86 * s, 200 * s, 92 * s], fill=LINE)
            d.rectangle([46 * s, 104 * s, 160 * s, 110 * s], fill=LINE)
            d.rounded_rectangle([28 * s, 156 * s, (ww - 28) * s, 400 * s], 8 * s, fill=SURFACE, outline=INK2, width=2 * s)
            for j in range(7):
                d.rectangle([(48 + (j % 3) * 22) * s, (184 + j * 30) * s, (150 + (j * 53) % 150) * s, (191 + j * 30) * s], fill=INK2 if j % 2 else BTN)

        def editor(d, s):
            d.line([(64 * s, 42 * s), (64 * s, (wh - 3) * s)], fill=LINE, width=2 * s)
            for j in range(11):
                d.rectangle([26 * s, (70 + j * 30) * s, 44 * s, (76 + j * 30) * s], fill=LINE)
                if 2 <= j <= 8:
                    d.rectangle([(84 + ((j - 2) % 3) * 22) * s, (70 + j * 30) * s, (186 + ((j - 2) * 53) % 150) * s, (77 + j * 30) * s],
                                fill=INK2 if (j - 2) % 2 else BTN)
        y0 = 200
        im.paste(window("chat", ww, wh, "CHAT", chat), (54, y0), window("chat", ww, wh, "CHAT", chat))
        im.paste(window("editor", ww, wh, "EDITOR", editor), (w - 54 - ww, y0), window("editor", ww, wh, "EDITOR", editor))
        arrow = aa("arrow", 100, 60, lambda d, s, _: (stroke(d, s, [(8, 30), (88, 30)], wd=5), stroke(d, s, [(66, 10), (90, 30), (66, 50)], wd=5)))
        im.paste(arrow, (w // 2 - 50, y0 + wh // 2 - 30), arrow)
        cap = line("复制 → 粘贴 → 复制 → 粘贴", 44, INK2) if LANG == "zh" else mono("COPY → PASTE → COPY → PASTE", 26, INK2)
        put(im, cap, (w - cap[0].width) / 2 + 4, y0 + wh + 110)
        ImageDraw.Draw(im).rectangle([0, 0, w - 1, h - 1], outline=LINE, width=2)
        _imgs["before"] = im
    return _imgs["before"]


TYPED = [150, 96, 190, 128, 60, 172, 112, 200]                 # the lines an agent types, px


def after_panel(tb):
    """Six agents at work, tb seconds in: each window fills line by line."""
    w, h = WIN[2], WIN[3]
    if "after0" not in _imgs:
        im = Image.new("RGB", (w, h), SURFACE)
        for i, (wx, wy) in enumerate(grid6(0, 0, w, h)):
            spr = window(("agent", i), AG_W, AG_H, f"AGENT 0{i + 1}")
            im.paste(spr, (wx, wy), spr)
        ImageDraw.Draw(im).rectangle([0, 0, w - 1, h - 1], outline=LINE, width=2)
        _imgs["after0"] = im
    im = _imgs["after0"].copy()
    d = ImageDraw.Draw(im)
    for i, (wx, wy) in enumerate(grid6(0, 0, w, h)):
        for j, full in enumerate(TYPED):
            k = clamp((tb - (0.1 + i * 0.06 + j * 0.15)) / 0.28)
            if k <= 0:
                break
            lx, ly = wx + 24 + ((i + j) % 3) * 14, wy + 66 + j * 32
            d.rectangle([lx, ly, lx + full * k, ly + 7], fill=INK2 if (i + j) % 2 else BTN)
            if k < 1:
                d.rectangle([lx + full * k + 5, ly - 5, lx + full * k + 13, ly + 12], fill=INK)
    return im


def ch_agents(t, t0, n):
    im = page(range(1, 13))
    turn = t0 + 1.7
    words(im, t, t0, n, "01 → 12", Z("年初：复制粘贴。", "January: copy and paste."),
          Z("年底：指挥一群 AI。", "December: a team of AIs."), turn + 0.05)
    k = smooth((t - turn) / 0.3)
    pic = before_panel() if k <= 0.003 else blend(before_panel(), after_panel(t - turn), k)
    im.paste(pic, (WIN[0], WIN[1]))
    return im


def episodes_tiles():
    if "tiles" not in _imgs:
        tw, th = 86, 124
        tiles = [cover_crop(load(poster), tw, th, 1.0, 0.5, 0.42) for _, _, poster in episodes()]
        assert len(tiles) == 68, len(tiles)
        _imgs["tiles"] = tiles
    return _imgs["tiles"]


def ch_wall(t, t0, n):
    im = page(range(8, 13))
    words(im, t, t0, n, "08.16 — 12.05 · 212 MIN", Z("一共 68 条，", "68 films in all."),
          Z("加起来三个半小时。", "Three and a half hours."), t0 + 4.6, slow=True)
    tiles = episodes_tiles()
    cols, gap, tw, th = 10, 8, 86, 124
    x0 = WIN[0] + (WIN[2] - (cols * tw + (cols - 1) * gap)) // 2
    y0 = WIN[1] + 20
    a, b = t0 + 0.4, t0 + 4.2                                  # first tile … the 68th
    bg = Image.new("RGB", (tw, th), PAPER)
    for i, tile in enumerate(tiles):
        k = ease((t - (a + (b - a) * i / (len(tiles) - 1))) / 0.3)
        if k > 0.003:
            im.paste(blend(bg, tile, k), (x0 + (i % cols) * (tw + gap), y0 + (i // cols) * (th + gap) + int((1 - k) * 6)))
    return im


# -- the gym: two more plates on the bar, the lifts as he reports them --
def ch_gym(t, t0, n):
    im = page(range(1, 13))
    words(im, t, t0, n, "PUSH · PULL · LEGS", Z("卧推加了 20 公斤。", "Bench press: up 20 kg."),
          Z("深蹲和硬拉也是。", "Squat and deadlift, too."), t0 + 1.2, slow=True)
    if shown(im, t, t0, "gym"):
        return im
    x, y, w, h = panel(im)
    d = ImageDraw.Draw(im)
    cy = y + 210
    d.rectangle([x + 96, cy - 7, x + w - 96, cy + 7], fill=INK2)                       # the bar
    for sx in (x + 96, x + w - 96 - 170):
        d.rectangle([sx, cy - 12, sx + 170, cy + 12], fill=INK2)                      # its sleeves
    for px in (x + 270, x + w - 270 - 46):
        d.rectangle([px, cy - 150, px + 45, cy + 150], fill=INK)                      # 20 kg a side
    k = ease((t - (t0 + 0.55)) / 0.45)
    if k > 0.003:                                                                   # + 10 kg a side
        col = mix(SURFACE, INK, k)
        off = (1 - k) * 90
        d.rectangle([x + 222 - off, cy - 108, x + 222 - off + 37, cy + 108], fill=col)
        d.rectangle([x + w - 222 - 37 + off, cy - 108, x + w - 222 + off, cy + 108], fill=col)
    num = line(str(round(60 + 20 * k)), 190, INK)
    unit = line("kg", 76, INK2)
    nx = x + (w - (num[0].width + unit[0].width + 6)) / 2
    put(im, num, nx, y + 570)
    put(im, unit, nx + num[0].width + 6, y + 570)
    lab = line("卧推", 42, INK2) if LANG == "zh" else mono("BENCH PRESS", 24, FAINT)
    put(im, lab, x + (w - lab[0].width) / 2 + 4, y + 640)
    rows = [(Z("深蹲", "SQUAT"), "80 → 100 KG"), (Z("硬拉", "DEADLIFT"), "60 → 80 KG"), (Z("五公里", "5 KM"), "27:15")]
    for i, (name, val) in enumerate(rows):
        by = y + 760 + i * 78
        d.line([(x + 56, by - 52), (x + w - 56, by - 52)], fill=LINE, width=2)
        put(im, line(name, 40, INK2) if LANG == "zh" else mono(name, 26, INK2), x + 56, by)
        v = mono(val, 30, INK)
        put(im, v, x + w - 50 - v[0].width, by)
    waiting(im, "gym")
    return im


# -- the tank (Goldie, Zoey, Lulu and Stella in the colours of the site's FishSwim) --
FISH = [   # (body, belly, width, x at t0, y, px/s, marks)
    ((227, 164, 39), (244, 205, 116), 240, 60, 150, 70, None),
    ((51, 49, 43), (87, 83, 74), 180, 560, 240, -52, None),
    ((201, 160, 107), (226, 203, 162), 156, 240, 350, 44, "spots"),
    ((234, 228, 214), (246, 242, 232), 166, 470, 40, -40, "stripes"),
]


def fish(i):
    body, belly, w, _, _, v, marks = FISH[i]
    h = round(w * 0.5)

    def draw(d, s, im):
        bx0, bx1 = w * 0.24, w - 3
        d.polygon([(4 * s, (h * 0.14) * s), ((w * 0.34) * s, (h / 2) * s), (4 * s, (h * 0.86) * s)], fill=body, outline=INK, width=3 * s)
        d.ellipse([bx0 * s, 3 * s, bx1 * s, (h - 3) * s], fill=body, outline=INK, width=3 * s)
        d.chord([(bx0 + 8) * s, 12 * s, (bx1 - 8) * s, (h - 9) * s], 20, 160, fill=belly)
        if marks == "spots":
            for fx, fy in ((0.45, 0.36), (0.56, 0.28), (0.62, 0.46), (0.5, 0.56)):
                d.ellipse([(w * fx - 4) * s, (h * fy - 4) * s, (w * fx + 4) * s, (h * fy + 4) * s], fill=(138, 107, 63))
        if marks == "stripes":
            for fx in (0.44, 0.56, 0.68):
                d.rectangle([(w * fx) * s, (h * 0.2) * s, (w * fx + 6) * s, (h * 0.8) * s], fill=(74, 74, 69))
            d.ellipse([bx0 * s, 3 * s, bx1 * s, (h - 3) * s], outline=INK, width=3 * s)
        ex, ey = w * 0.82, h * 0.4
        d.ellipse([(ex - 7) * s, (ey - 7) * s, (ex + 7) * s, (ey + 7) * s], fill=(255, 255, 255), outline=INK, width=s)
        d.ellipse([(ex - 1.5) * s, (ey - 3) * s, (ex + 4.5) * s, (ey + 3) * s], fill=INK)
    spr = aa(("fish", i), w, h, draw)
    if v < 0 and ("fishL", i) not in _imgs:
        _imgs[("fishL", i)] = spr.transpose(Image.FLIP_LEFT_RIGHT)
    return _imgs[("fishL", i)] if v < 0 else spr


# -- public pianos: the four places he names (year notes §9), on Google Maps (Hao: "那4个地点…用 Google Maps") --
MAPS = f"{SRC}/maps"
PLACES = [   # name on the page, lat, lng, map, photo slot — each checked against Google's own pin at street level
    ("MELBOURNE CENTRAL", -37.8103, 144.9630, "melbourne", "piano-melbourne-central"),
    ("FOREST HILL", -37.8356, 145.1649, "melbourne", "piano-forest-hill"),
    ("WESTFIELD DONCASTER", -37.7850, 145.1262, "melbourne", "piano-doncaster"),
    ("MARTIN PLACE · SYDNEY", -33.8678, 151.2097, "sydney", "piano-martin-place"),
]
MAP_VIEW = {   # map: (view centre lat, lng, zoom, where the pin is parked for the clean shot, panel w, h in film px)
    "melbourne": (-37.82, 144.98, 11, (-37.669, 144.841), 936, 600),
    "sydney": (-33.864, 151.175, 13, (-33.891, 151.277), 936, 372),
}
TAG_AT = [(0, -1), (0, 1), (0, -1), (0, 1)]                    # each name tag: above (−1) or below (+1) its pin
G_RED, G_DARK = (234, 67, 53), (165, 30, 22)


def gpin():
    def draw(d, s, im):
        for grow, col in ((3, (255, 255, 255)), (0, G_RED)):
            d.polygon([((7 - grow) * s, 34 * s), (26 * s, (66 + grow * 1.6) * s), ((45 + grow) * s, 34 * s)], fill=col)
            d.ellipse([(4 - grow) * s, (2 - grow) * s, (48 + grow) * s, (46 + grow) * s], fill=col)
        d.ellipse([19 * s, 17 * s, 33 * s, 31 * s], fill=G_DARK)
    return aa("gpin", 52, 72, draw)


def ch_map(t, t0, n):
    im = page(range(1, 13))
    words(im, t, t0, n, "MELBOURNE · SYDNEY", Z("每隔两三周，", "Every few weeks,"),
          Z("去公共场所弹一次琴。", "I play a public piano."), t0 + 0.9, slow=True)
    x, y, w, h = panel(im)
    if "pins" not in _imgs:
        import json
        _imgs["pins"] = json.load(open(f"{MAPS}/pins.json"))
    d = ImageDraw.Draw(im)
    tops = {"melbourne": y, "sydney": y + h - MAP_VIEW["sydney"][5]}
    for name, top in tops.items():
        framed(im, load(f"{MAPS}/{name}.png"), x, top)
    for i, (name, _, _, where, _) in enumerate(PLACES):
        k = ease((t - (t0 + 0.5 + i * 0.45)) / 0.4)
        if k <= 0.003:
            continue
        px, py = _imgs["pins"][name]
        px, py = x + px, tops[where] + py
        paste_a(im, gpin(), px - 26, py - 68 - (1 - k) * 34, k)
        k2 = ease((t - (t0 + 0.75 + i * 0.45)) / 0.35)
        if k2 > 0.003:
            strip = mono(name, 22, INK)
            bw, bh = strip[0].width + 28, 54
            bx = clamp(px - bw / 2 + TAG_AT[i][0], x + 12, x + w - 12 - bw)
            by = py - 68 - 12 - bh if TAG_AT[i][1] < 0 else py + 12
            col = mix(SURFACE, INK, k2)
            d.rectangle([bx, by, bx + bw, by + bh], fill=PAPER, outline=col, width=3)
            put(im, strip, bx + 16, by + 36, k2)
    cr = mono("MAP · GOOGLE MAPS", 18, FAINT)
    put(im, cr, x + w - cr[0].width - 4, y + h + 34, ease((t - (t0 + 0.5)) / 0.5))
    return im


# -- his photographs: pages whose picture he has promised (Hao: "加一些 placeholder，到时候我再给你点照片") --
PHOTOS = f"{SRC}/photos"
SLOTS = {   # slot → what it is waiting for; a file src/photos/<slot>*.jpg fills it (one fills the window, 2–4 share it)
    "tank": Z("鱼缸", "FISH TANK"), "gym": Z("健身房", "GYM"),
    "piano-melbourne-central": "MELBOURNE CENTRAL", "piano-forest-hill": "FOREST HILL",
    "piano-doncaster": "WESTFIELD DONCASTER", "piano-martin-place": "MARTIN PLACE · SYDNEY",
}


def photos(slot):
    return sorted(f for f in glob.glob(f"{PHOTOS}/{slot}*") if f.lower().endswith((".jpg", ".jpeg", ".png")))


def dashed(d, box, col=BTN, dash=20, gap=14, wd=3):
    x0, y0, x1, y1 = box
    for ax, ay, bx, by in ((x0, y0, x1, y0), (x1, y0, x1, y1), (x1, y1, x0, y1), (x0, y1, x0, y0)):
        L = math.hypot(bx - ax, by - ay)
        u = 0.0
        while u < L:
            v = min(L, u + dash)
            d.line([(ax + (bx - ax) * u / L, ay + (by - ay) * u / L), (ax + (bx - ax) * v / L, ay + (by - ay) * v / L)], fill=col, width=wd)
            u += dash + gap


def shown(im, t, t0, slot):
    """His photograph(s) for a slot in the picture window, if they have arrived; False = the page keeps its drawing."""
    ps = photos(slot)[:4]
    if not ps:
        return False
    x, y, w, h = WIN
    push = 1.0 + 0.01 * max(0.0, t - t0)
    if len(ps) == 1:
        framed(im, cover_crop(load(ps[0]), w, h, push), x, y)
    elif len(ps) == 2:
        for i, f in enumerate(ps):
            framed(im, cover_crop(load(f), w, (h - 8) // 2, push), x, y + i * ((h - 8) // 2 + 8))
    else:
        panel(im)
        for i, f in enumerate(ps):
            framed(im, cover_crop(load(f), 462, 484, push), x + 4 + (i % 2) * 466, y + 4 + (i // 2) * 488)
    return True


def waiting(im, slot):
    """The dashed tag a stand-in drawing wears while his photograph has not arrived (a working cut only)."""
    x, y, w, h = WIN
    lab = SLOTS[slot]
    strip = line(f"照片位 · {lab}", 30, INK2) if LANG == "zh" else mono(f"PHOTO SLOT · {lab}", 22, INK2)
    bw, bh = strip[0].width + 36, 60
    bx, by = x + w - bw - 20, y + 20
    d = ImageDraw.Draw(im)
    d.rectangle([bx, by, bx + bw, by + bh], fill=PAPER)
    dashed(d, (bx, by, bx + bw, by + bh), INK2)
    put(im, strip, bx + 18, by + 41)


def ch_heard(t, t0, n):
    """The people who stopped: four frames, one per place, each his photograph once he has sent it."""
    im = page(range(1, 13))
    words(im, t, t0, n, "STRANGERS", Z("有人停下来，有人鼓掌，", "Some stop. Some clap."),
          Z("有路人加了我 LinkedIn。", "Made a LinkedIn contact."), t0 + 1.2, slow=True)
    x, y, w, h = panel(im)
    d = ImageDraw.Draw(im)
    push = 1.0 + 0.01 * max(0.0, t - t0)
    for i, (name, _, _, _, slot) in enumerate(PLACES):
        cx, cy = x + 4 + (i % 2) * 466, y + 4 + (i // 2) * 488
        ps = photos(slot)
        if ps:
            framed(im, cover_crop(load(ps[0]), 462, 484, push), cx, cy)
            continue
        d.rectangle([cx, cy, cx + 461, cy + 483], fill=PAPER)
        dashed(d, (cx + 14, cy + 14, cx + 447, cy + 469))
        a = line("照片待补", 44, INK2) if LANG == "zh" else mono("PHOTO TO COME", 24, INK2)
        put(im, a, cx + (462 - a[0].width) / 2, cy + 236)
        b = mono(name, 20, FAINT)
        put(im, b, cx + (462 - b[0].width) / 2 + 2, cy + 290)
    return im


# -- and the day job: a manager's week, drawn full --
WEEK = [   # per weekday: (start hour from nine, hours, label)
    [(0, .5, "STANDUP"), (.5, 1, "1:1"), (1.5, 1, "1:1"), (2.5, 1.5, "PLANNING"), (4.5, 1, "1:1"), (5.5, 1.5, "REVIEW"), (7, 1, "1:1")],
    [(0, .5, "STANDUP"), (.5, 1.5, "HIRING"), (2, 1, "1:1"), (3, 1, "1:1"), (4.5, 2, "ROADMAP"), (6.5, 1, "1:1"), (7.5, .5, "SYNC")],
    [(0, .5, "STANDUP"), (.5, 1, "1:1"), (1.5, 2, "INCIDENT REVIEW"), (4, 1, "1:1"), (5, 1, "1:1"), (6, 1.5, "STAFFING"), (7.5, .5, "SYNC")],
    [(0, .5, "STANDUP"), (.5, 1, "1:1"), (1.5, 1, "1:1"), (2.5, 1, "DEMO"), (4, 2, "PLANNING"), (6, 1, "1:1"), (7, 1, "1:1")],
    [(0, .5, "STANDUP"), (.5, 1.5, "RETRO"), (2, 1, "1:1"), (3.5, 1, "1:1"), (4.5, 1.5, "REVIEW"), (6, 1, "1:1"), (7, 1, "ALL HANDS")],
]


def ch_dayjob(t, t0, n):
    im = page(range(1, 13))
    words(im, t, t0, n, "MON — FRI", Z("对了，我白天还要上班。", "Oh, and I have a day job."),
          Z("最多的时候带三十来个人。", "At its peak, a team of thirty."), t0 + 1.0)
    x, y, w, h = panel(im, PAPER)
    d = ImageDraw.Draw(im)
    cw, gap, top, hh = 160, 14, y + 104, 104
    fm, fs = font("mono", 22), font("mono", 15)
    for hr in range(9):
        d.line([(x + 40, top + hr * hh), (x + w - 40, top + hr * hh)], fill=HAIR, width=2)
    order = 0
    for c, day in enumerate(("MON", "TUE", "WED", "THU", "FRI")):
        cx = x + 40 + c * (cw + gap)
        d.text((cx + 2, y + 70), day, font=fm, fill=FAINT, anchor="ls")
        for st, dur, label in WEEK[c]:
            order += 1
            if t < t0 + 0.1 + order * 0.022:
                continue
            by = top + st * hh
            d.rectangle([cx, by + 3, cx + cw - 1, by + dur * hh - 4], fill=SURFACE, outline=INK2, width=2)
            d.text((cx + 12, by + 30), label, font=fs, fill=INK2, anchor="ls")
    return im


def scrim():
    if "scrim" not in _imgs:
        ys = np.arange(H, dtype=np.float32)
        g = np.repeat((np.clip((ys - 1040) / 520, 0, 1) ** 1.5 * 0.62 * 255)[:, None], W, axis=1)
        _imgs["scrim"] = Image.fromarray(g.astype(np.uint8))
    return _imgs["scrim"]


LIGHT = (247, 243, 234)
P = PIANO_IN
SAY = [   # (in, out, line 1, line 2) over the piano: his own paragraph, cut to the bone
    (P + 0.45, P + 3.55, Z("以前，一年做成一件，", "One of these used to be"), Z("就算很充实了。", "a full year.")),
    (P + 3.85, P + 7.15, Z("今年有了 AI，", "This year, with AI,"), Z("想法还没凉，就做出来了。", "ideas get built before they cool.")),
    (P + 7.45, CHORD - 0.9, Z("我快 39 岁了，", "I'm almost 39."), Z("大概就是个普通人。", "Probably an ordinary guy.")),
]


def ch_piano(t):
    """The room the music was recorded in: one slow pull-out from the hands, in sync."""
    im = seq_frame("piano", round((t + OFF - PIANO_A) * FPS)).copy()
    im.paste((0, 0, 0), (0, 0, W, H), scrim())
    y1, y2 = 1400, 1492
    credit = line("配乐 · Passacaglia · 我自己弹的", 34, LIGHT) if LANG == "zh" else mono("MUSIC · PASSACAGLIA · PLAYED BY ME", 24, LIGHT)
    fade_up(im, credit, MX, y1 - 108, t, P + 0.45, CHORD - 0.9)
    for t_in, t_out, a, b in SAY:
        fade_up(im, line(a, HSIZE - 6, LIGHT), MX, y1, t, t_in, t_out)
        fade_up(im, line(b, HSIZE - 6, LIGHT), MX, y2, t, t_in + 0.4, t_out)
    # the last chord and the turn land together
    fade_up(im, line(Z("但是，管他呢？", "So what?"), Z(104, 120), LIGHT), MX, 1470, t, CHORD - 0.05, dur=0.3)
    return im


def ch_end(t):
    im = page(range(1, 13))
    t0 = END + 0.35
    fade_up(im, line(Z("有意思就去做，", "If it's fun, do it."), 92, INK), MX, 830, t, t0, dur=0.8)
    fade_up(im, line(Z("想试就试，玩儿呗。", "Just play."), 92, INK), MX, 956, t, t0 + 0.3, dur=0.8)
    fade_up(im, line(Z("2027 见。", "See you in 2027."), 58, INK2), MX, 1100, t, t0 + 2.0, dur=0.7)
    fade_up(im, mono("HAO QIAN · HAOQIAN.CO", 24, FAINT), MX, 1500, t, t0 + 2.5, dur=0.7)
    music = (line("配乐：Kiss the Rain、Love Story、Passacaglia，我自己弹的。", 28, FAINT) if LANG == "zh"
             else mono("MUSIC · KISS THE RAIN · LOVE STORY · PASSACAGLIA", 20, FAINT))
    fade_up(im, music, MX, 1556, t, t0 + 2.8, dur=0.7)
    if LANG != "zh":
        fade_up(im, mono("PLAYED BY ME · ONE EVENING, ONE TAKE", 20, FAINT), MX, 1596, t, t0 + 2.8, dur=0.7)
    return im


# ---- v5: page factories — most pages are a tag, one or two lines, and a picture ----------------------------
SHOT = f"{SRC}/shots"


def simple(months, tag, l1, l2=None, pic=None, t2=1.6, slow=True):
    def fn(t, t0, n):
        im = page(months)
        words(im, t, t0, n, tag, l1, l2, (t0 + t2) if l2 else None, slow=slow)
        if pic:
            pic(im, t, t0)
        return im
    return fn


def fill(path, cx=0.5, cy=0.5, push=0.01):
    """A photograph or a phone screenshot filling the picture window, with a slow push."""
    def draw(im, t, t0):
        framed(im, cover_crop(load(path), WIN[2], WIN[3], 1.0 + push * max(0.0, t - t0), cx, cy), WIN[0], WIN[1])
    return draw


def stand(path, hh=840, push=0.006, border=BTN):
    """An object standing on the surface panel: a cover, a poster, a wide screenshot."""
    def draw(im, t, t0):
        x, y, w, h = panel(im)
        src = load(path)
        ph = round(hh * (1 + push * clamp(t - t0, 0, 9)))
        pw = round(ph * src.width / src.height)
        if pw > w - 48:
            pw = round((w - 48) * (1 + push * clamp(t - t0, 0, 9)) / (1 + push * 9))
            ph = round(pw * src.height / src.width)
        framed(im, src.resize((pw, ph), Image.LANCZOS), x + (w - pw) // 2, y + (h - ph) // 2, border)
    return draw


def clip(name, lead=0.2):
    """One of his own films playing in the window (prep eps)."""
    def draw(im, t, t0):
        framed(im, seq_frame(name, round((t - t0 + lead) * FPS)), WIN[0], WIN[1])
    return draw


def clips4(names, lead=0.2):
    """Four of them at once."""
    def draw(im, t, t0):
        x, y, w, h = panel(im)
        for i, nm in enumerate(names):
            fr = seq_frame(nm, round((t - t0 + lead) * FPS))
            k = ease((t - (t0 + 0.15 + i * 0.22)) / 0.4)
            if k > 0.003:
                im.paste(blend(Image.new("RGB", fr.size, SURFACE), fr, k),
                         (x + 4 + (i % 2) * (fr.width + 4), y + 4 + (i // 2) * (fr.height + 4)))
    return draw


LIVE_A, LIVE_B = 169.3, 186.8                                # src span of the take shown while Kiss the Rain plays


def live(im, t, t0):
    """Him at the piano, playing what you are hearing: the same seconds of the same take."""
    framed(im, seq_frame("live", round((t + OFFK - LIVE_A) * FPS)), WIN[0], WIN[1])


def cn(n):
    d = "零一二三四五六七八九"
    return ("" if n < 20 else d[n // 10]) + "十" + (d[n % 10] if n % 10 else "")


def en_num(n):
    ones = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
    tens = "twenty thirty forty fifty sixty seventy eighty ninety".split()
    return ones[n] if n < 20 else tens[n // 10 - 2] + ("-" + ones[n % 10] if n % 10 else "")


# ---- v5: more drawn pages -------------------------------------------------------------------------------
def ch_scale(t, t0, n):
    im = page(range(1, 13))
    words(im, t, t0, n, "TWICE", Z("减脂试了两回。", "Tried to cut fat. Twice."), Z("腹肌：还没看见。", "Abs: still not visible."),
          t0 + 1.8, slow=True)
    x, y, w, h = panel(im)

    def body(d, s, _):
        d.rounded_rectangle([4 * s, 4 * s, 596 * s, 596 * s], 72 * s, fill=PAPER, outline=INK, width=5 * s)
        d.rounded_rectangle([140 * s, 64 * s, 460 * s, 236 * s], 26 * s, fill=SURFACE, outline=INK, width=4 * s)
        for fx in (186, 414):
            d.ellipse([(fx - 72) * s, 296 * s, (fx + 72) * s, 528 * s], outline=BTN, width=4 * s)
    sx, sy = x + (w - 600) // 2, y + 110
    paste_a(im, aa("scale", 600, 600, body), sx, sy)
    kg = 81 - ease((t - (t0 + 0.9)) / 1.8)                       # his own figures: about 81 kg a year ago, about 80 now
    num, unit = line(f"{kg:.1f}", 112, INK), line("kg", 48, INK2)
    nx = sx + 300 - (num[0].width + unit[0].width + 4) / 2
    put(im, num, nx, sy + 190)
    put(im, unit, nx + num[0].width + 4, sy + 190)
    cap = mono("81 KG → 80 KG", 28, INK2)
    put(im, cap, x + (w - cap[0].width) / 2 + 4, sy + 600 + 96)
    return im


def stadium(u, L, r):
    """A point u (0..1) of the way round a running track: two straights of length L, two half-circles of radius r."""
    s = (u % 1.0) * (2 * L + 2 * math.pi * r)
    if s < L:
        return -L / 2 + s, r
    s -= L
    if s < math.pi * r:
        return L / 2 + r * math.sin(s / r), r * math.cos(s / r)
    s -= math.pi * r
    if s < L:
        return L / 2 - s, -r
    s -= L
    return -L / 2 - r * math.sin(s / r), -r * math.cos(s / r)


def ch_run(t, t0, n):
    im = page(range(1, 13))
    words(im, t, t0, n, "5 KM · 10 KM", Z("五公里，27 分 15 秒。", "Five kilometres in 27:15."),
          Z("十公里也能跑下来。", "Ten, too, without stopping."), t0 + 1.8, slow=True)
    x, y, w, h = panel(im)
    tw, th = 760, 400
    track = aa("track", tw, th, lambda d, s, _: [
        d.rounded_rectangle([(4 + i * 28) * s, (4 + i * 28) * s, (tw - 4 - i * 28) * s, (th - 4 - i * 28) * s], (196 - i * 28) * s,
                            outline=INK if i in (0, 3) else BTN, width=(4 if i in (0, 3) else 2) * s) for i in range(4)])
    tx, ty = x + (w - tw) // 2, y + 110
    paste_a(im, track, tx, ty)
    px, py = stadium(0.62 + (t - t0) * 0.16, tw - th, 200 - 42)
    dot = aa("runner", 36, 36, lambda d, s, _: d.ellipse([3 * s, 3 * s, 33 * s, 33 * s], fill=INK))
    paste_a(im, dot, tx + tw / 2 + px - 18, ty + th / 2 + py - 18)
    secs = round(1635 * ease((t - (t0 + 0.4)) / 2.4))
    clock = line(f"{secs // 60}:{secs % 60:02d}", 190, INK)
    put(im, clock, x + (w - clock[0].width) / 2, y + 760)
    lab = line("五公里", 42, INK2) if LANG == "zh" else mono("5 KM", 26, FAINT)
    put(im, lab, x + (w - lab[0].width) / 2 + 4, y + 840)
    return im


def ch_tank(t, t0, n):
    im = page(range(1, 13))
    words(im, t, t0, n, "180 L", Z("养了一缸热带鱼，180 升。", "A fish tank. 180 litres."), slow=True)
    if shown(im, t, t0, "tank"):
        return im
    x, y, w, h = panel(im)
    d = ImageDraw.Draw(im)
    tx, ty, tw, th = x + 70, y + 110, w - 140, 760
    d.rectangle([tx, ty, tx + tw, ty + th], fill=PAPER, outline=INK, width=4)
    d.line([(tx + 4, ty + 46), (tx + tw - 4, ty + 46)], fill=LINE, width=2)
    d.rectangle([tx + 4, ty + th - 44, tx + tw - 4, ty + th - 4], fill=HAIR)
    d.line([(tx + 4, ty + th - 44), (tx + tw - 4, ty + th - 44)], fill=BTN, width=2)
    plants = aa("plants2", tw, 360, lambda dd, s, _: [
        stroke(dd, s, [(px + 14 * math.sin(i * 0.5 + px), 358 - i * hh / 20) for i in range(21)], wd=5, col=BTN)
        for px, hh in ((90, 260), (126, 340), (164, 190), (tw - 176, 310), (tw - 134, 220))])
    paste_a(im, plants, tx, ty + th - 44 - 358)
    tt = t - t0
    for i, (_, _, fw, fx, fy, v, _) in enumerate(FISH):
        paste_a(im, fish(i), tx + fx + v * tt, ty + 70 + fy * 1.5 + 9 * math.sin(2 * math.pi * (0.5 * tt + i * 0.3)))
    bub = aa("bubble", 24, 24, lambda dd, s, _: dd.ellipse([3 * s, 3 * s, 21 * s, 21 * s], outline=FAINT, width=2 * s))
    for j in range(5):
        by = ty + th - 90 - ((tt + 3 + j * 0.9) * 95) % (th - 160)
        paste_a(im, bub, tx + tw - 250 + j * 34 + 8 * math.sin(tt * 3 + j), by)
    waiting(im, "tank")
    return im


def ch_shelf(t, t0, n):
    """Thirty-odd copies: thirty-two spines in the cover's own colour, a shelf at a time."""
    im = page(range(6, 13))
    words(im, t, t0, n, "06 — 12", Z("到年底，卖了三十几本。", "Thirty-odd copies sold."),
          Z("两家图书馆收进了馆藏。", "Two libraries hold it, too."), t0 + 2.0, slow=True)
    x, y, w, h = panel(im)
    d = ImageDraw.Draw(im)
    if "spine" not in _imgs:
        _imgs["spine"] = load(f"{PUB}/friendsintelligence/cover.jpg").getpixel((36, 36))     # the cover's own ground
    col, per, sw, sh, gap = _imgs["spine"], 11, 54, 210, 12
    x0 = x + (w - (per * sw + (per - 1) * gap)) // 2
    for i in range(32):
        r, c = divmod(i, per)
        by = y + 150 + r * 280 + sh
        k = ease((t - (t0 + 0.3 + i * 0.06)) / 0.3)
        if k > 0.003:
            px, top = x0 + c * (sw + gap), by - sh - (1 - k) * 14
            d.rectangle([px, top, px + sw, by - 1], fill=mix(SURFACE, col, k), outline=mix(SURFACE, INK, k), width=3)
            d.rectangle([px + 14, top + 26, px + sw - 14, top + 32], fill=mix(SURFACE, INK2, k))
    for r in range(3):
        by = y + 150 + r * 280 + sh
        d.rectangle([x + 60, by, x + w - 60, by + 8], fill=INK)
    return im


def pencil092():
    if "pencil" not in _imgs:                                 # photographed upside down — turned the right way up
        o = load(f"{PUB}/books/fish-fun/original-092.jpg").rotate(180)
        _imgs["pencil"] = o.crop((40, 40, o.width - 40, o.height - 60))
    return _imgs["pencil"]


def ch_pencil(t, t0, n):
    im = page([7])
    words(im, t, t0, n, "FISH FUN", Z("女儿把那缸鱼画成了书。", "My daughter drew our fish."),
          Z("这是她的铅笔稿。", "This is her pencil page."), t0 + 1.7, slow=True)
    x, y, w, h = panel(im)
    pw = 884
    printed = load(f"{PUB}/books/fish-fun/page-092.jpg")
    ph = round(pw * printed.height / printed.width)
    framed(im, cover_crop(pencil092(), pw, ph, 1.0 + 0.008 * clamp(t - t0, 0, 6)), x + (w - pw) // 2, y + (h - ph) // 2, BTN)
    return im


def ch_daughter(t, t0, n):
    im = page([7])
    words(im, t, t0, n, "PENCIL → PRINT", Z("故事和草稿是她的，", "The story, the drawings: hers."),
          Z("我和 AI 负责干活。", "The AI and I did the labour."), t0 + 3.4, slow=True)
    x, y, w, h = panel(im)
    z = 1.0 + 0.008 * clamp(t - t0, 0, 9)
    pw = 884
    printed = load(f"{PUB}/books/fish-fun/page-092.jpg")
    ph = round(pw * printed.height / printed.width)
    pic = blend(cover_crop(pencil092(), pw, ph, z), cover_crop(printed, pw, ph, z), smooth((t - (t0 + 1.6)) / 1.6))
    framed(im, pic, x + (w - pw) // 2, y + (h - ph) // 2, BTN)
    return im


def ch_notes(t, t0, n):
    im = page([7])
    words(im, t, t0, n, "HARDCOVER", Z("七月出版：400 页，精装。", "Out in July: 400 pages."),
          Z("那年她六岁。", "She was six."), t0 + 1.5, slow=True)
    framed(im, seq_frame("flip", round((t - t0 + 0.25) * FPS)), WIN[0], WIN[1])   # the hardcover in hand (prep clips)
    return im


def figs(im, t, t0):
    """Three of the book's 27 figures, as the diagram engine drew them."""
    x, y, w, h = panel(im, PAPER)
    spots = [("fig-3-2-workshop-vs-factory.png", 16, 36, 446), ("fig-6-3-fitness-bank-account.png", 474, 36, 446),
             ("fig-0-friends-pillars.png", 198, 386, 540)]
    for i, (name, fx, fy, fw) in enumerate(spots):
        if ("fig", name) not in _imgs:
            src = load(f"{PUB}/books/fi/{name}")
            _imgs[("fig", name)] = src.resize((fw, round(fw * src.height / src.width)), Image.LANCZOS)
        k = ease((t - (t0 + 0.3 + i * 0.5)) / 0.45)
        if k > 0.003:
            pic, dy = _imgs[("fig", name)], int((1 - k) * 8)
            im.paste(blend(Image.new("RGB", pic.size, PAPER), pic, k), (x + fx, y + fy + dy))
            ImageDraw.Draw(im).rectangle([x + fx, y + fy + dy, x + fx + pic.width - 1, y + fy + dy + pic.height - 1],
                                         outline=mix(PAPER, BTN, k), width=2)


def ch_thisfilm(t, t0, n):
    """The film shows its own source: thirty real lines of this file, typed out."""
    src = _imgs.setdefault("source", open(__file__, encoding="utf-8").read().split("\n"))
    im = page([12])
    words(im, t, t0, n, f"{len(src)} LINES OF PYTHON", Z("这条片子，也是代码画的。", "This film is code, too."), slow=True)
    x, y, w, h = panel(im)
    ww, wh = 884, 900
    spr = window("listing", ww, wh, "YEAR_FILM.PY").copy()
    d = ImageDraw.Draw(spr)
    f = font("mono", 19)
    a = next(i for i, s in enumerate(src) if s.startswith("def stadium"))
    shown = int((t - (t0 + 0.3)) / 0.08)
    for j in range(min(30, max(0, shown))):
        d.text((22, 80 + j * 27), f"{a + j + 1:4d}", font=f, fill=BTN, anchor="ls")
        d.text((92, 80 + j * 27), "".join(c if ord(c) < 128 else "·" for c in src[a + j])[:68], font=f, fill=INK2, anchor="ls")
    paste_a(im, spr, x + (w - ww) // 2, y + (h - wh) // 2)
    return im


# -- eight sites for friends and clients: the trade as a small icon, never a name --
def ic_pie(d, s, cx, cy):
    d.pieslice([(cx - 58) * s, (cy - 52) * s, (cx + 58) * s, (cy + 64) * s], 180, 360, outline=INK, width=5 * s)
    stroke(d, s, [(cx - 70, cy + 8), (cx + 70, cy + 8)])
    stroke(d, s, [(cx - 54, cy + 8), (cx - 42, cy + 34), (cx + 42, cy + 34), (cx + 54, cy + 8)])
    for dx in (-22, 0, 22):
        stroke(d, s, [(cx + dx, cy - 28), (cx + dx, cy - 12)], wd=4)


def ic_pancake(d, s, cx, cy):
    for i in range(3):
        yy = cy + 30 - i * 26
        d.ellipse([(cx - 60) * s, (yy - 16) * s, (cx + 60) * s, (yy + 16) * s], fill=PAPER, outline=INK, width=5 * s)
    stroke(d, s, [(cx - 8, cy - 62), (cx + 6, cy - 52), (cx - 6, cy - 44)], wd=4)


def ic_scissors(d, s, cx, cy):
    for sx in (-1, 1):
        d.ellipse([(cx + sx * 34 - 20) * s, (cy + 26) * s, (cx + sx * 34 + 20) * s, (cy + 66) * s], outline=INK, width=5 * s)
        stroke(d, s, [(cx + sx * 24, cy + 30), (cx - sx * 30, cy - 58)])


SITE_W, SITE_H = 208, 262
SITES = [   # (icon, 中文, English) — the trades, never the businesses' names
    (ic_cup, "咖啡店", "A café"), (ic_pie, "派店", "A pie shop"), (ic_pancake, "煎饼店", "A pancake house"),
    (ic_scissors, "理发店", "A hair salon"), (ic_cleaver, "肉店", "A butcher"), (ic_leaf, "园艺", "A gardener"),
    (ic_house, "贷款经纪", "A broker"), (ic_house, "又一个贷款经纪", "Another broker"),
]


def site_window(i):
    icon, k = SITES[i][0], 0.74
    key = ("site8", icon.__name__)
    if key not in _imgs:
        def body(d, s):
            d.rectangle([(SITE_W / 2 - 60) * s, 204 * s, (SITE_W / 2 + 60) * s, 210 * s], fill=LINE)
            d.rectangle([(SITE_W / 2 - 40) * s, 222 * s, (SITE_W / 2 + 40) * s, 228 * s], fill=LINE)
        spr = window("site8", SITE_W, SITE_H, None, body).copy()
        n = round(180 * k)                                    # the icon is drawn at its own size, then reduced
        ic = aa(("icon", icon.__name__), 180, 180, lambda d, s, _: icon(d, s, 90, 90)).resize((n, n), Image.LANCZOS)
        spr.alpha_composite(ic, (SITE_W // 2 - n // 2, 122 - n // 2))
        _imgs[key] = spr
    return _imgs[key]


def ch_sites(t, t0, n):
    im = page(range(4, 13))
    words(im, t, t0, n, "8 SITES", Z("给朋友和客户做网站。", "Built websites for friends"), Z(None, "and for clients."), t0 + 0.3)
    x, y, w, h = panel(im)
    gap, rowh = 16, SITE_H + 66
    x0, y0 = x + (w - (4 * SITE_W + 3 * gap)) // 2, y + (h - (2 * rowh + 30)) // 2
    for i in range(8):
        wx, wy = x0 + (i % 4) * (SITE_W + gap), y0 + (i // 4) * (rowh + 30)
        ta = t0 + 0.2 + i * 0.2
        k = ease((t - ta) / 0.35)
        paste_a(im, site_window(i), wx, wy + (1 - k) * 10, k)
        lab = line(Z(SITES[i][1], SITES[i][2]), 28, INK2)
        fade_up(im, lab, wx + (SITE_W - lab[0].width) / 2 + 4, wy + SITE_H + 42, t, ta + 0.1, dur=0.35)
    return im


INCONS = [(300, 220), (260, 320), (340, 300), (220, 290), (310, 240), (280, 350), (330, 260)]


def ch_incons(t, t0, n):
    im = page([8, 9])
    words(im, t, t0, n, "LOCAL LISTINGS", Z("AI 查出七处信息对不上。", "AI found seven mismatches."))
    x, y, w, h = panel(im, PAPER)
    d = ImageDraw.Draw(im)
    fm = font("mono", 24)
    for i, (a, b) in enumerate(INCONS):
        ry = y + 92 + i * 118
        k = ease((t - (t0 + 0.25 + i * 0.16)) / 0.3)
        d.text((x + 48, ry + 34), f"{i + 1:02d}", font=fm, fill=FAINT, anchor="ls")
        d.rectangle([x + 120, ry + 14, x + 120 + a, ry + 30], fill=mix(LINE, INK2, k))
        d.rectangle([x + 540, ry + 14, x + 540 + b, ry + 30], fill=mix(LINE, INK2, k))
        put(im, mono("≠", 40, INK), x + 462, ry + 38, k)
        d.line([(x + 48, ry + 76), (x + w - 48, ry + 76)], fill=HAIR, width=2)
    return im


STAGES = ["APPLIED", "ASSESSED", "APPROVED", "SETTLED"]


def ch_brokerly(t, t0, n):
    im = page([9, 10])
    words(im, t, t0, n, "09 — 10", Z("做了个贷款进度追踪系统。", "A loan tracker for a broker."))
    x, y, w, h = panel(im)
    d = ImageDraw.Draw(im)
    cw, gap = 204, 14
    x0 = x + (w - (4 * cw + 3 * gap)) // 2
    fm = font("mono", 20)
    for c, name in enumerate(STAGES):
        cx = x0 + c * (cw + gap)
        d.rectangle([cx, y + 60, cx + cw, y + h - 60], fill=PAPER, outline=LINE, width=2)
        d.text((cx + 16, y + 100), name, font=fm, fill=FAINT, anchor="ls")
        d.line([(cx, y + 118), (cx + cw, y + 118)], fill=LINE, width=2)

    def card(cx, cy, hot=False):
        d.rectangle([cx + 12, cy, cx + cw - 12, cy + 92], fill=PAPER if hot else SURFACE, outline=INK if hot else BTN, width=3 if hot else 2)
        d.rectangle([cx + 28, cy + 22, cx + 120, cy + 30], fill=INK2 if hot else BTN)
        d.rectangle([cx + 28, cy + 50, cx + 160, cy + 56], fill=LINE)
    for c, r in ((0, 0), (0, 1), (0, 2), (1, 0), (1, 1), (2, 0), (3, 0), (3, 1), (3, 2)):
        card(x0 + c * (cw + gap), y + 140 + r * 108)
    p = 3 * smooth((t - (t0 + 0.5)) / 2.6)                      # one loan walks the board
    card(x0 + p * (cw + gap), y + 140 + 3 * 108 + 40, True)
    return im


def ch_calc(t, t0, n):
    im = page([6, 9])
    words(im, t, t0, n, "6 CALCULATORS · 3 LANGUAGES", Z("六个贷款计算器，", "Six loan calculators,"), Z("三种语言。", "in three languages."), t0 + 0.4)
    x, y, w, h = panel(im)
    d = ImageDraw.Draw(im)
    cx0, cy0, cw, chh = x + 118, y + 90, 700, 560
    d.rectangle([cx0, cy0, cx0 + cw, cy0 + chh], fill=PAPER, outline=INK, width=3)
    u = smooth((t - (t0 + 0.4)) / 1.8)
    knob = aa("knob", 44, 44, lambda dd, s, _: dd.ellipse([3 * s, 3 * s, 41 * s, 41 * s], fill=PAPER, outline=INK, width=5 * s))
    pos = (0.28 + 0.44 * u, 0.74 - 0.3 * u)
    for i, p in enumerate(pos):
        ly = cy0 + 110 + i * 120
        d.rectangle([cx0 + 60, ly - 3, cx0 + cw - 60, ly + 3], fill=LINE)
        d.rectangle([cx0 + 60, ly - 3, cx0 + 60 + (cw - 120) * p, ly + 3], fill=INK2)
        paste_a(im, knob, cx0 + 60 + (cw - 120) * p - 22, ly - 22)
    val = mono(f"{round(2400 + 1900 * pos[0] - 700 * pos[1]):,}", 96, INK, track=0.04)   # a stand-in figure: the drawing of a calculator
    put(im, val, cx0 + 60, cy0 + 470)
    put(im, mono("PER MONTH", 22, FAINT), cx0 + 64, cy0 + 520)
    names = ("EN", "中文", "粵語")
    for i, nm in enumerate(names):
        bx = x + 138 + i * 230
        d.rectangle([bx, y + 740, bx + 200, y + 824], fill=PAPER, outline=INK, width=3)
        lab = line(nm, 40, INK)
        put(im, lab, bx + (200 - lab[0].width) / 2 + 4, y + 797)
    return im


def ch_butcher(t, t0, n):
    im = page(range(8, 13))
    words(im, t, t0, n, "08 — 12", Z("肉店的 39 样商品，", "A butcher's 39 products,"), Z("照片一张张修过。", "each photo retouched."))
    x, y, w, h = panel(im)
    d = ImageDraw.Draw(im)
    cols, fw, fh, gap = 8, 98, 132, 12
    x0, y0 = x + (w - (cols * fw + (cols - 1) * gap)) // 2, y + 70
    done = (t - (t0 + 0.3)) / 0.085
    for i in range(39):
        px, py = x0 + (i % cols) * (fw + gap), y0 + (i // cols) * (fh + gap)
        k = clamp(done - i)
        d.rectangle([px, py, px + fw, py + fh], fill=mix(HAIR, PAPER, k), outline=mix(BTN, INK, k), width=3 if k >= 1 else 2)
        d.ellipse([px + 22, py + 42, px + fw - 22, py + fh - 42], fill=mix(LINE, INK2, k))
    cnt = mono(f"{int(clamp(done, 0, 39)):02d} / 39", 30, INK)
    put(im, cnt, x + w - 48 - cnt[0].width, y + h - 44)
    return im


BLACKCAPS = {0: "W", 1: "E", 3: "T", 4: "Y", 5: "U"}          # as in HiddenPiano.tsx: home row white keys, the row above black


def keycap(ch, on):
    def draw(d, s, im):
        d.rounded_rectangle([3 * s, 3 * s, 81 * s, 81 * s], 12 * s, fill=BTN if on else PAPER, outline=INK, width=3 * s)
        d.text((42 * s, 44 * s), ch, font=ImageFont.truetype(MONO, 34 * s), fill=INK, anchor="mm")
    return aa(("keycap", ch, on), 84, 84, draw)


def ch_hidden(t, t0, n):
    im = page(range(7, 13))
    words(im, t, t0, n, "HAOQIAN.CO/ABOUT", Z("网站里藏了一架能弹的琴，", "My site hides a piano."),
          Z("用电脑键盘弹。", "Your keyboard plays it."), t0 + 0.9)
    x, y, w, h = panel(im)
    d = ImageDraw.Draw(im)
    kx, ky, kw, kh = x + 68, y + 520, 100, 340
    tune, step = [0, 2, 4, 5, 4, 2, 0, 7], 0.42
    tt = (t - (t0 + 0.5)) / step
    cur = tune[int(tt) % len(tune)] if tt >= 0 and tt % 1 < 0.7 else -1
    for i in range(8):
        d.rectangle([kx + i * kw, ky, kx + (i + 1) * kw, ky + kh], fill=BTN if i == cur else PAPER, outline=INK, width=3)
        paste_a(im, keycap("ASDFGHJK"[i], i == cur), kx + i * kw + 8, y + 370)
    for i, ch in BLACKCAPS.items():
        d.rectangle([kx + (i + 1) * kw - 28, ky, kx + (i + 1) * kw + 28, ky + 210], fill=INK)
        paste_a(im, keycap(ch, False), kx + (i + 1) * kw - 42, y + 230)
    return im


def ch_potholes(t, t0, n):
    im = page([11, 12])
    words(im, t, t0, n, "12.01 — 12.05", Z("做了个数坑的网站，", "Built a pothole counter."),
          Z("给州长发了封邮件。", "Emailed it to the Premier."))
    shot = load(f"{SRC}/spotandfix-phone.png")                 # spotandfix.au as it is today (prep site)
    framed(im, cover_crop(shot, WIN[2], WIN[3], 1.0 + 0.012 * (t - t0), 0.5, 0.0), WIN[0], WIN[1])
    return im


def ch_hinge(t):
    """Between the quiet variations and the forte: the count so far, the cadence, one silent beat."""
    k = len(PART_K) + len(PART_L) + len(PART_A)
    im = page(range(1, 13))
    fade_up(im, line(Z(f"{cn(k)}件事。", f"{en_num(k).capitalize()} things."), Z(92, 84), INK), MX, 830, t, HINGE + 0.3, dur=0.6)
    fade_up(im, line(Z("还没完。", "Not done yet."), Z(92, 84), INK), MX, 956, t, CADENCE - 0.1, dur=0.6)
    return im


# ---- v5: the running order --------------------------------------------------------------------------------
ALLY = range(1, 13)
B = f"{PUB}/projects/balloons"
PART_K = [   # Kiss the Rain: hands, body, the piano itself
    ch_shapes,
    simple([1, 2], "LITTLE WOW BALLOONS", Z("起了名字，做了招牌，", "Gave it a name and a sign,"), Z("买了保险，备了刷卡机。", "insurance, a card reader."),
           fill(f"{B}/street-1.jpg", 0.5, 0.5)),
    ch_balloons,
    simple([3], "03.13", Z("平时管工程师，", "By day: managing engineers."), Z("周末拧马里奥。", "Weekends: twisting Mario."), fill(f"{B}/street-6.jpg")),
    ch_gym, ch_scale, ch_run, ch_tank, ch_map, ch_heard,
    simple(ALLY, "4 PIECES", Z("能公开弹的曲子：四首。", "Four pieces I can play"), Z("这是其中一首。", "in public. This is one."), live, t2=1.4),
    simple(ALLY, "PRACTICE", Z("以前逼自己天天练，", "I stopped forcing practice."), Z("现在想弹才弹。", "Now I play when I want to."), live, t2=1.3),
]   # "all the piano in this film is me" is the opening's line now (ch_open)
PART_L = [   # Love Story: paper, then the camera
    ch_essays, ch_book, ch_shelf, ch_pencil, ch_daughter, ch_notes,
    simple([7], "HER NOTES", Z("她负责提修改意见：", "Her notes for me:"), Z("“Goldie 要再大一点。”", "“Make Goldie bigger.”"),
           stand(f"{PUB}/books/fish-fun/page-091.jpg", hh=600), t2=1.4),
    simple([8], "08.16", Z("八月，开始对着镜头说话。", "In August, I faced a camera."), None, clip("c_first")),
    simple([12], "12.05", Z("学了打灯、收音、剪辑。", "Learned lights, sound, cutting."), Z("十二月的片子长这样。", "December looked like this."), clip("c_dec")),
    simple(range(8, 13), "XIAOHONGSHU · 47 FILMS", Z("中文发小红书：47 条。", "47 films in Chinese,"), Z("粉丝：22 个 → 219 个。", "on RedNote. Fans: 22 → 219."),
           clips4(["g_1", "g_2", "g_3", "g_4"]), t2=3.2),
    simple([10], "10.03", Z("太累的那天，", "Too tired to film one day,"), Z("画了条动画顶上。", "I drew a cartoon instead."), clip("c_skit"), t2=1.3),
    simple(range(8, 13), "LINKEDIN · 19 FILMS", Z("英文发 LinkedIn：19 条。", "19 in English, on LinkedIn."), Z("裁员那条，八千多人看到。", "One reached 8,000 people."),
           clips4(["w_1", "w_2", "w_3", "w_4"]), t2=1.9),
    simple([11], "11.10 · 46 CARDS", Z("把视频做成 46 张卡片：", "Turned films into 46 cards:"), Z("今天只做一件事。", "One thing today."),
           fill(f"{SHOT}/today-tall.png", 0.5, 0.68, push=0.004), t2=1.5),
    simple([9], "09.21", Z("把弹琴也拍成了片子。", "Filmed the piano, too."), None, stand(f"{PUB}/videos/piano-passacaglia/poster.jpg", hh=900)),
    simple([11], "11.29", Z("给胡椒瓶拍了部谍战片。", "Shot a spy film."), Z(None, "The star: a pepper shaker."), clip("c_pepper"), t2=0.4),
    ch_wall,
]
PART_A = [   # Passacaglia, the quiet variations: software at walking pace
    ch_code, ch_agents,
    simple(range(7, 13), "HAOQIAN.CO", Z("给自己建了座“图书馆”，", "Built myself a “library”:"), Z("做过的东西都放进去。", "a home for all I make."),
           fill(f"{SHOT}/home.png", 0.5, 0.0, push=0.004)),
    ch_app,
    simple([6], "27 FIGURES", Z("写了个画图的程序，", "Wrote a program that draws."), Z("书里 27 张图都是它画的。", "It drew the book's 27 figures."), figs, t2=1.5),
    simple(range(8, 13), "CAPTIONS", Z("写了个剪片子的程序，", "Wrote a program to cut film:"), Z("字幕一个字一个字地亮。", "captions light word by word."), clip("c_kara"), t2=1.4),
    ch_thisfilm,
]
PART_B = [   # Passacaglia, the passage he approved: everything else at a run
    ch_sites, ch_seo, ch_incons, ch_company,
    simple(range(6, 13), "CONTENT STUDIO", Z("做了个每天写帖子的工具，", "A tool that writes daily posts"), Z("用的是客户自己的口吻。", "in each client's own voice."),
           stand(f"{PUB}/projects/content-studio.jpg"), t2=0.7, slow=False),
    ch_brokerly, ch_calc, ch_butcher,
    simple([6], "06.08 · 55 TEAMS", Z("趁世界杯做了个小游戏。", "A World Cup toy game."), None, stand(f"{PUB}/projects/world-cup-fighter.jpg"), slow=False),
    simple([1, 2, 5, 11], "TWO VERSIONS", Z("气球店的网站，做了两版。", "The balloon site. Twice."), None, stand(f"{PUB}/projects/little-wow-balloons.jpg"), slow=False),
    ch_potholes, ch_hidden, ch_dayjob,
]
ITEMS = PART_K + PART_L + PART_A + PART_B
STARTS = [TK(b) for b in BEATSK] + [TL(b) for b in BEATSL] + [T1(b) for b in BEATS1] + [T(b) for b in BEATS]
assert (len(PART_K), len(PART_L), len(PART_A), len(PART_B)) == (len(BEATSK), len(BEATSL), len(BEATS1), len(BEATS))
FORTE = T(BEATS[0])
# v6: where a piece ends the picture leaves with the sound — the page dissolves to the next one's bare paper while the
# music fades, so nobody watches hands play in silence (the window on the take is still running at the end of Kiss the Rain)
CLEAR = {TL(BEATSL[0]): TK(K_FADE) + 0.3, T1(BEATS1[0]): TL(L_FADE) + 0.3}


def _item(fn, t0, n):
    return lambda t: fn(t, t0, n)


CHAPTERS, NAMES = [(0.0, ch_open)], ["open"]
for _i, (_s, _fn) in enumerate(zip(STARTS, ITEMS)):
    if _s == FORTE:
        CHAPTERS.append((HINGE, ch_hinge))
        NAMES.append("hinge")
    CHAPTERS.append((_s, _item(_fn, _s, _i + 1)))
    NAMES.append(getattr(_fn, "__name__", "fn")[3:] if getattr(_fn, "__name__", "fn") != "fn" else f"page{_i + 1}")
CHAPTERS += [(PIANO_IN, ch_piano), (END, ch_end)]
NAMES += ["piano", "end"]


def dissolve(k):
    """When chapter k takes over from the one before: (start, end) of its dissolve."""
    t0, fn = CHAPTERS[k]
    if fn is ch_end:
        return t0 - 0.45, t0 + 0.45
    if t0 == FORTE:
        return t0 - 0.07, t0 + 0.03                            # the forte entrance: as good as a cut
    if t0 in CLEAR:
        return CLEAR[t0], t0 - 0.1                             # a new piece: the page clears while the last one fades
    if t0 < FORTE or fn is ch_piano:
        return t0 - 0.3, t0 + 0.1                              # walking pace
    return t0 - 0.2, t0 + 0.08                                 # at a run


PIECES = [(K_T, "Kiss the Rain"), (L_T, "Love Story"), (A_T, "Passacaglia")]


def credit(im, t):
    """As each piece begins, its name at the foot of the page for a few seconds."""
    for t0, name in PIECES[1:]:                                 # the first piece is credited over the opening picture
        a = ease((t - (t0 + 0.8)) / 0.6) * (1 - clamp((t - (t0 + 6.0)) / 0.8))
        if a > 0.003:
            strip = line(f"配乐 · {name} · 我自己弹的", 30, FAINT) if LANG == "zh" else mono(f"MUSIC · {name.upper()} · PLAYED BY ME", 22, FAINT)
            put(im, strip, MX, 1800, a)
    return im


def frame(t):
    i = max(k for k in range(len(CHAPTERS)) if k == 0 or dissolve(k)[0] <= t)
    fn = CHAPTERS[i][1]
    if i > 0:
        d0, d1 = dissolve(i)
        if t < d1:
            return credit(blend(CHAPTERS[i - 1][1](t), fn(t), smooth((t - d0) / (d1 - d0))), t)
    return credit(fn(t), t)


# ---- prep: sound and the moving pictures ---------------------------------------------------------
def run(cmd, **kw):
    return subprocess.run(cmd, check=True, **kw)


def prep_audio():
    """The piano line's music chain: the take untouched, a linear gain per piece, a safety limiter — no
    compression, no EQ. The approved passage is put at −16 LUFS (as in v1–v4). The other stretches measure
    K −22.5, L −19.4, A −16.8 LUFS in the take; each gets its own linear trim (below, relative to the passage's
    gain) so the film opens at about −19.5 and builds: −19.5 → −17.5 → −16.4 → −16. Kiss the Rain and Love
    Story peak at −4 / −3.4 dBFS, so their trims never reach the limiter.
    v6: a stretch may start before its first note (`pre` seconds of the room). Kiss the Rain's first note sounds at
    115.735 and Love Story's at 11.345 — the old in-points (115.75, 11.33) put the attack under the fade-in. Kiss the
    Rain now runs from the film's first frame (the room, his hands finding the keys, then the note, whole); Love
    Story from 0.1 s before its note. The film's clock does not move."""
    dur = MUSIC_OUT - MUSIC_IN
    b = f"atrim={MUSIC_IN}:{MUSIC_OUT},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st={dur - 3.5}:d=3.5"
    base = ["ffmpeg", "-hide_banner", "-nostats", "-y", "-i", PIANO_RAW]
    r = subprocess.run(base + ["-filter_complex", f"[0:a:0]{b},ebur128[a]", "-map", "[a]", "-f", "null", "-"],
                       capture_output=True, text=True)
    i_lufs = float([l for l in r.stderr.splitlines() if l.strip().startswith("I:")][-1].split()[1])
    gain = -16.0 - i_lufs
    print(f"the passage measures {i_lufs} LUFS -> gain {gain:+.1f} dB")
    parts = [f"[s{i}]atrim={a - pre}:{o},asetpts=PTS-STARTPTS,afade=t=in:d={fin},afade=t=out:st={f - a + pre:.3f}:d={o - f:.3f},"
             f"volume={gain + trim:.2f}dB,adelay={int(round((t - pre) * 1000))}:all=1[a{i}]"
             for i, (a, o, f, t, trim, pre, fin) in enumerate(((K_IN, K_OUT, K_FADE, K_T, 1.6, K_T, 0.5),
                                                               (L_IN, L_OUT, L_FADE, L_T, 0.5, 0.1, 0.03),
                                                               (A_IN, A_OUT, A_FADE, A_T, -1.0, 0.0, 0.03)))]
    fc = ("[0:a:0]asplit=4[s0][s1][s2][s3];" + ";".join(parts) +
          f";[s3]{b},volume={gain:.2f}dB,adelay={int(round(MUSIC_T * 1000))}:all=1[a3];"
          f"[a0][a1][a2][a3]amix=inputs=4:normalize=0:duration=longest,apad=whole_dur={TOTAL:.3f},"
          "aresample=192000,alimiter=limit=0.8913:attack=1:release=80:level=disabled,aresample=48000[a]")
    run(base + ["-v", "error", "-filter_complex", fc, "-map", "[a]", "-c:a", "pcm_s24le", f"{WORK}/audio.wav"])


EPS = "https://github.com/qianhaopower/hao-qian-advisory/releases/download/media"
CLIPS = {   # frame folder: (episode on the media shelf, start s, crop top y in the 1080×1920 frame, out w, out h)
    "c_first": ("speaker-theory", 13.5, 260, 936, 980), "c_dec": ("managers-code-again", 33.5, 356, 936, 980),
    "c_skit": ("fi-also-sugar", 2.0, 560, 936, 980), "c_pepper": ("fun-pepper-impossible", 14.0, 400, 936, 980),
    "c_kara": ("fi-thousand-meals", 142.5, 356, 936, 980),
    "g_1": ("fi-contra", 74.0, 150, 462, 484), "g_2": ("fi-lower-friction", 33.5, 330, 462, 484),
    "g_3": ("fi-thousand-meals", 178.0, 330, 462, 484), "g_4": ("fi-also-sugar", 12.0, 700, 462, 484),
    "w_1": ("calm-is-a-must", 6.0, 180, 462, 484), "w_2": ("managers-code-again", 49.0, 330, 462, 484),
    "w_3": ("speaker-theory", 60.5, 260, 462, 484), "w_4": ("positive-feedback", 22.0, 330, 462, 484),
}


def prep_eps():
    """Nine silent seconds from each of his own published films (windows chosen on his face, not the b-roll)."""
    os.makedirs(f"{SRC}/eps", exist_ok=True)
    for name, (ep, ss, y0, w, h) in CLIPS.items():
        f = f"{SRC}/eps/{ep}.mp4"
        if not os.path.exists(f):
            run(["curl", "-sL", "-o", f, f"{EPS}/{ep}.mp4"])
        os.makedirs(f"{WORK}/{name}", exist_ok=True)
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-t", "9.2", "-i", f, "-vf",
             f"fps={FPS},crop=1080:1131:0:{y0},scale={w}:{h}:{TO_RGB}:flags=lanczos,format=rgb24", *JPG, f"{WORK}/{name}/f%05d.jpg"])


def prep_live():
    """The window on the piano while Kiss the Rain plays: him and the keyboard, graded as the piano film."""
    sys.path.insert(0, f"{REPO}/scripts/piano-pipeline")
    os.environ.setdefault("PIANO_EP", ROOT)
    import build as pb
    os.makedirs(f"{WORK}/live", exist_ok=True)
    cx, cy, z = 575, 760, 1.25                                   # 1080-space centre and zoom: head ≈ a quarter of the window
    w, h = 1080 / z, 1080 / z * WIN[3] / WIN[2]
    x0, y0 = max(0, min(1080 - w, cx - w / 2)), max(0, min(1920 - h, cy - h / 2))
    vf = (f"fps={FPS},crop={round(w * 2)}:{round(h * 2)}:{round(x0 * 2)}:{round(y0 * 2)},{pb.TO_SDR},scale={WIN[2]}:{WIN[3]}:flags=lanczos,"
          f"{pb.GRADE},scale=out_color_matrix=bt601:out_range=pc,format=yuvj444p")
    run(["ffmpeg", "-v", "error", "-y", "-hwaccel", "videotoolbox", "-ss", f"{LIVE_A:.3f}", "-i", PIANO_RAW,
         "-frames:v", str(round((LIVE_B - LIVE_A) * FPS)), "-vf", vf, "-q:v", "2", f"{WORK}/live/f%05d.jpg"])


def prep_shots():
    """His own public pages as a phone sees them today."""
    chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    os.makedirs(f"{SRC}/shots", exist_ok=True)
    for name, url, size in (("home", "https://haoqian.co/", "500,700"), ("today-tall", "https://haoqian.co/today", "500,1040")):
        run([chrome, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=2",
             f"--window-size={size}", "--virtual-time-budget=12000", f"--user-data-dir={WORK}/chrome",
             f"--screenshot={SRC}/shots/{name}.png", url], stderr=subprocess.DEVNULL)


JPG = ["-q:v", "2", "-pix_fmt", "yuvj444p"]
TO_RGB = "in_color_matrix=bt709:in_range=tv"


def prep_clips():
    """Fish Fun in hand: the cover, the thickness of 400 pages (the media-shelf flip-through)."""
    os.makedirs(f"{WORK}/flip", exist_ok=True)
    run(["ffmpeg", "-v", "error", "-y", "-ss", "0.9", "-t", "6.1", "-i", FLIP, "-vf",
         f"fps={FPS},crop=1080:1130:0:360,scale={WIN[2]}:{WIN[3]}:{TO_RGB}:flags=lanczos,format=rgb24", *JPG,
         f"{WORK}/flip/f%05d.jpg"])


def prep_github():
    """The year's commits on Hao's own GitHub (default branches), one count per Melbourne day.
    Needs the `gh` CLI logged in as him. Only totals reach the screen: no repo names."""
    import json, datetime, collections
    os.makedirs(f"{WORK}/gh", exist_ok=True)
    gh = lambda *a: subprocess.run(["gh", *a], capture_output=True, text=True).stdout
    repos = [r["name"] for r in json.loads(gh("repo", "list", "qianhaopower", "--limit", "200", "--json", "name,pushedAt,isFork"))
             if not r["isFork"] and r["pushedAt"] >= "2026-01-01"]
    seen, days, active = set(), collections.Counter(), set()
    for r in repos:
        out = gh("api", f"repos/qianhaopower/{r}/commits?since=2026-01-01T00:00:00Z&per_page=100", "--paginate",
                 "-q", ".[] | [.sha, .commit.author.date] | @tsv")
        for row in out.splitlines():
            sha, iso = row.split("\t")[:2]
            if sha in seen:
                continue
            seen.add(sha)
            u = datetime.datetime.strptime(iso, "%Y-%m-%dT%H:%M:%SZ")
            dst = u < datetime.datetime(2026, 4, 4, 16) or u >= datetime.datetime(2026, 10, 3, 16)   # AEDT / AEST
            d = (u + datetime.timedelta(hours=11 if dst else 10)).date()
            if d.year == 2026:
                days[d.isoformat()] += 1
                active.add(r)
    json.dump({"repos": len(active), "commits": sum(days.values()), "active_days": len(days), "days": days},
              open(f"{WORK}/gh/year.json", "w"))
    print(f"{len(active)} repos · {sum(days.values())} commits · {len(days)} days")


def prep_site():
    """spotandfix.au as a phone sees it today."""
    chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    run([chrome, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=2",
         "--window-size=500,700", "--virtual-time-budget=12000", f"--user-data-dir={WORK}/chrome",
         f"--screenshot={SRC}/spotandfix-phone.png", "https://spotandfix.au"], stderr=subprocess.DEVNULL)


def _move(name, src_a, dur, a, b, m0, m1):
    """work/<name>/: `dur` seconds of the take from src_a as ONE eased camera move between two framings
    (((x, y) centre in 1080-space, zoom)), starting m0 and ending m1 seconds in — graded exactly as the piano film
    (piano-pipeline/build.py: HLG→SDR LUT, supersampled zoom, GRADE)."""
    sys.path.insert(0, f"{REPO}/scripts/piano-pipeline")
    os.environ.setdefault("PIANO_EP", ROOT)
    import build as pb
    os.makedirs(f"{WORK}/{name}", exist_ok=True)
    ((ax, ay), z0), ((bx, by), z1) = a, b
    wins = [(2 * x, 2 * y, 2160 / z, 3840 / z) for (x, y, z) in ((ax, ay, z0), (bx, by, z1))]
    wins = [(min(max(cx, w / 2), 2160 - w / 2), min(max(cy, h / 2), 3840 - h / 2), w, h) for cx, cy, w, h in wins]
    x0 = max(0, int(min(cx - w / 2 for cx, cy, w, h in wins) - 8) // 2 * 2)
    y0 = max(0, int(min(cy - h / 2 for cx, cy, w, h in wins) - 8) // 2 * 2)
    x1 = min(2160, int(max(cx + w / 2 for cx, cy, w, h in wins) + 8) // 2 * 2)
    y1 = min(3840, int(max(cy + h / 2 for cx, cy, w, h in wins) + 8) // 2 * 2)
    (sx, sy, _, _), (ex, ey, _, _) = wins
    p = f"clip((t-{m0:.3f})/{m1 - m0:.3f},0,1)"
    e = f"({p}*{p}*(3-2*{p}))"
    z = f"({z0}*pow({z1 / z0:.6f},{e}))"                       # exponential: the same visual speed all the way
    cx = f"({sx - x0:.2f}+({ex - sx:.2f})*{e})"
    cy = f"({sy - y0:.2f}+({ey - sy:.2f})*{e})"
    k = pb.SS / 2
    vf = [f"fps={FPS}", f"crop={x1 - x0}:{y1 - y0}:{x0}:{y0}", pb.TO_SDR,
          f"scale=w='{(x1 - x0) * k}*{z}':h='{(y1 - y0) * k}*{z}':eval=frame:flags=bicubic",
          f"crop={1080 * pb.SS}:{1920 * pb.SS}:x='{cx}*{k}*{z}-{540 * pb.SS}':y='{cy}*{k}*{z}-{960 * pb.SS}'",
          "scale=1080:1920:flags=lanczos", pb.GRADE, "scale=out_color_matrix=bt601:out_range=pc,format=yuvj444p"]
    run(["ffmpeg", "-v", "error", "-y", "-hwaccel", "videotoolbox", "-ss", f"{src_a:.5f}", "-i", PIANO_RAW,
         "-frames:v", str(round(dur * FPS)), "-vf", ",".join(vf), "-q:v", "2", f"{WORK}/{name}/f%05d.jpg"])


def prep_piano():
    """The last scene: one eased pull-out, hands → the whole room. A pull-out, not a cut: the hard cut from hands
    to person was the one thing Hao flagged on the piano film."""
    sys.path.insert(0, f"{REPO}/scripts/piano-pipeline")
    os.environ.setdefault("PIANO_EP", ROOT)
    import build as pb
    _move("piano", PIANO_A, PIANO_B - PIANO_A, (pb.HANDS, 2.70), (pb.WIDE, 1.20),
          407.71 - PIANO_A, CHORD + OFF - PIANO_A + 0.6)        # the move: from before the cut-in … to the chord


def prep_open():
    """The first scene: him and the keyboard, full frame, from the second he reaches for the keys until the first
    thing of the year has taken over the window — one slow push that ends as the picture becomes a page. Head ≈ a
    quarter of the frame's width (never a giant face); the band OPEN_BAND … +1131 of the frame is what the window keeps."""
    _move("open", K_IN - K_T, STARTS[0] + 0.3, ((590, 722), 1.33), ((590, 711), 1.40), 0.0, OPEN_PAGE)


def _gshot(name, pin, view):
    """One Google Maps screenshot (1500×760 CSS at 2×) of `view` with Google's own red pin dropped at `pin`."""
    chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    out = f"{WORK}/maps/{name}.png"
    run([chrome, "--headless=new", "--hide-scrollbars", "--enable-unsafe-swiftshader", "--force-device-scale-factor=2",
         "--window-size=1500,760", "--virtual-time-budget=30000", f"--user-data-dir={WORK}/chrome", f"--screenshot={out}",
         f"https://www.google.com/maps/place/{pin[0]},{pin[1]}/@{view[0]},{view[1]},{view[2]}z"], stderr=subprocess.DEVNULL)
    return np.asarray(Image.open(out).convert("RGB")).astype(np.int16)


def _pin_tip(a, near):
    """The tip of Google's red pin — the lowest point of the largest red blob near where the pin should be."""
    from scipy import ndimage
    r, (nx, ny) = 200, near
    x0, y0 = max(0, int(nx) - r), max(0, int(ny) - r)
    reg = a[y0:int(ny) + r, x0:int(nx) + r]
    lab, n = ndimage.label((reg[:, :, 0] > 185) & (reg[:, :, 1] < 110) & (reg[:, :, 2] < 100))
    assert n, "no red pin near the expected spot"
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    ys, xs = np.nonzero(lab == 1 + int(np.argmax(sizes)))
    assert len(ys) > 800, f"the red thing found is too small to be the pin ({len(ys)} px)"
    return x0 + float(xs[ys >= ys.max() - 3].mean()), y0 + float(ys.max())


def _shift(a, b):
    """(dx, dy): where shot b's map sits relative to shot a's (headless Chrome lays the canvas out a few pixels
    differently from run to run) — phase correlation on the map right of Google's side panel."""
    ga, gb = (v[100:1400, 1100:2900].sum(axis=2).astype(np.float32) for v in (a, b))
    r = np.fft.rfft2(ga - ga.mean()) * np.conj(np.fft.rfft2(gb - gb.mean()))
    c = np.fft.irfft2(r / (np.abs(r) + 1e-6), s=ga.shape)
    dy, dx = np.unravel_index(int(np.argmax(c)), c.shape)
    return (dx - ga.shape[1] if dx > ga.shape[1] // 2 else dx), (dy - ga.shape[0] if dy > ga.shape[0] // 2 else dy)


def prep_maps():
    """Google Maps of the four places (Hao: "那4个地点公开弹琴用 Google Maps"). Where a pin sits is Google's doing,
    not arithmetic at this desk: for every place one screenshot with Google's own pin dropped on its coordinates,
    plus one per map with the pin parked out of frame (the clean base the film draws its own pins on). Each pin
    shot is registered to its base and the pin's tip carried over. src/maps/<map>.png + pins.json (panel px)."""
    import json
    os.makedirs(f"{WORK}/maps", exist_ok=True)
    os.makedirs(MAPS, exist_ok=True)
    pins = {}
    for m, (lat, lng, z, park, pw, ph) in MAP_VIEW.items():
        view = (lat, lng, z)
        kx = 256 * 2 ** z / 360 * 2                                           # screenshot px per degree of longitude
        ky = kx / math.cos(math.radians(lat))
        base = _gshot(f"{m}-base", park, view)
        tips = {}
        for name, plat, plng, where, _ in PLACES:
            if where != m:
                continue
            shot = _gshot(f"{m}-{len(tips)}", (plat, plng), view)
            dx, dy = _shift(base, shot)
            tx, ty = _pin_tip(shot, (1500 + (plng - lng) * kx, 760 + (lat - plat) * ky))
            tips[name] = (tx + dx, ty + dy)
            print(f"  {name}: pin tip at {tx:.0f}, {ty:.0f} in its shot, shift to base {dx:+d}, {dy:+d}")
        cw = round(pw * 990 / 936)                                            # Google's lettering ≈ 1.9× its screen size
        chh = round(cw * ph / pw)
        xs, ys = [p[0] for p in tips.values()], [p[1] for p in tips.values()]
        if m == "melbourne":                                                  # the city at the left, the bay below
            x0, y0 = round(min(xs) - 224), round((min(ys) + max(ys)) / 2 - 0.42 * chh)
        else:                                                                 # the harbour above the pin
            x0, y0 = round(xs[0] - 0.55 * cw), round(ys[0] - 0.70 * chh)
        assert x0 > 1010 and y0 > 0 and x0 + cw < 3000 and y0 + chh < 1440, (m, x0, y0)
        Image.fromarray(base[y0:y0 + chh, x0:x0 + cw].astype(np.uint8)).resize((pw, ph), Image.LANCZOS).save(f"{MAPS}/{m}.png")
        for name, (tx, ty) in tips.items():
            pins[name] = [round((tx - x0) * pw / cw, 1), round((ty - y0) * ph / chh, 1)]
    json.dump(pins, open(f"{MAPS}/pins.json", "w"), ensure_ascii=False, indent=1)
    print("wrote", MAPS, pins)


def video_part(a, b, out):
    ff = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
         "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,"
         "setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv",
         "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-an",
         "-colorspace", "bt709", "-color_trc", "bt709", "-color_primaries", "bt709", out], stdin=subprocess.PIPE)
    for n in range(a, b):
        ff.stdin.write(frame(n / FPS).tobytes())
    ff.stdin.close()
    ff.wait()


def video(workers=4):
    """Render the film in `workers` processes (one frame range each), then join the segments without re-encoding."""
    out = f"{WORK}/video_{LANG}.mp4"
    cuts = [round(NFRAMES * i / workers) for i in range(workers + 1)]
    segs = [f"{WORK}/seg_{LANG}_{i}.mp4" for i in range(workers)]
    procs = [subprocess.Popen([sys.executable, __file__, "part", str(cuts[i]), str(cuts[i + 1]), segs[i]]) for i in range(workers)]
    codes = [p.wait() for p in procs]                          # every worker is waited for: a failure must not leave the rest running
    assert not any(codes), f"a render worker failed: {codes}"
    lst = f"{WORK}/segs_{LANG}.txt"
    open(lst, "w").write("".join(f"file '{s}'\n" for s in segs))
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", out])
    print("wrote", out)


def mux(out):
    tmp = f"{WORK}/mux_{LANG}.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-i", f"{WORK}/video_{LANG}.mp4", "-i", f"{WORK}/audio.wav", "-c:v", "copy",
         "-c:a", "aac", "-b:a", "256k", "-t", f"{TOTAL:.3f}", "-movflags", "+faststart", tmp])
    run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-c", "copy", "-color_primaries", "bt709", "-color_trc", "bt709",
         "-colorspace", "bt709", "-movflags", "+write_colr+faststart", out])
    print("wrote", out)


def sheet(out):
    ends = [t0 for t0, _ in CHAPTERS[1:]] + [TOTAL]
    ts = [2.5, OPEN_SHRINK + 1.4, ends[0] - 0.6] + [e - 0.3 for e in ends[1:-2]] + [P + 2.6, P + 6.2, P + 9.6, CHORD + 0.6, TOTAL - 1.0]
    cw, chh, cols = 270, 480, 9
    sh = Image.new("RGB", (cw * cols, chh * math.ceil(len(ts) / cols)), (120, 120, 120))
    for i, t in enumerate(ts):
        sh.paste(frame(t).resize((cw, chh), Image.LANCZOS), ((i % cols) * cw, (i // cols) * chh))
    sh.save(out, quality=88)
    print("wrote", out, [round(x, 2) for x in ts])


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "info"
    os.makedirs(WORK, exist_ok=True)
    if cmd == "prep":
        which = sys.argv[2:] or ["audio", "clips", "eps", "live", "shots", "piano", "open", "maps", "github", "site"]
        "audio" in which and prep_audio()
        "clips" in which and prep_clips()
        "eps" in which and prep_eps()
        "live" in which and prep_live()
        "shots" in which and prep_shots()
        "piano" in which and prep_piano()
        "open" in which and prep_open()
        "maps" in which and prep_maps()
        "github" in which and prep_github()
        "site" in which and prep_site()
    elif cmd == "check":                                       # no headline may have to shrink to fit
        for n in range(0, NFRAMES, 6):
            frame(n / FPS)
        bad = [k[0] for k in _lines if k[0] != "mono" and
               sum(font(kk, k[1] if kk == "serif" else round(k[1] * 0.94)).getlength(x) for kk, x in runs(k[0])) > k[3]]
        print(LANG, "lines that had to shrink:", bad or "none")
    elif cmd == "still":
        t = float(sys.argv[2])
        out = sys.argv[3] if len(sys.argv) > 3 else f"{WORK}/still_{LANG}_{t:.2f}.jpg"
        frame(t).save(out, quality=92)
        print("wrote", out)
    elif cmd == "sheet":
        sheet(sys.argv[2] if len(sys.argv) > 2 else f"{WORK}/sheet_{LANG}.jpg")
    elif cmd == "video":
        video(int(sys.argv[2]) if len(sys.argv) > 2 else 4)
    elif cmd == "part":
        video_part(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
    elif cmd == "mux":
        mux(sys.argv[2])
    else:
        print(f"lang {LANG} · {TOTAL:.2f} s · {NFRAMES} frames")
        for (t0, _), name, nxt in zip(CHAPTERS, NAMES, [c[0] for c in CHAPTERS[1:]] + [TOTAL]):
            print(f"  {t0:6.2f}  {name:10s} {nxt - t0:5.2f} s")
        print(f"  Kiss the Rain {K_T:.2f} · Love Story {L_T:.2f} · Passacaglia {A_T:.2f} · cadence {CADENCE:.2f} · forte {MUSIC_T:.2f} · final chord {CHORD:.2f}")
