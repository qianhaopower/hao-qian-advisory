#!/usr/bin/env python3
"""2026 · 我的 AI 元年 / My year one with AI — Hao's year in under two minutes (one-off film, fun line).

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

v4 (the same day, Hao: "片长可以加呀…可以弄长点") is the long cut: 1:54, twenty things. The music is two
stretches of the same take — two quiet variations before the approved passage carry seven things at walking
pace (the balloons, the essays, the app, the two books), a page says "seven things; so far, a normal year"
on their cadence, one silent beat, then the forte entrance and thirteen more at a run.

    year_film.py prep                 # audio, frame folders, GitHub year, site screenshot (once)
    year_film.py still 23.5 [out.jpg] # one frame, to check
    year_film.py sheet                # contact sheet of every chapter
    year_film.py check                # every headline fits at its one size
    year_film.py video                # work/video_<lang>.mp4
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
# v4 (Hao: "片长可以加呀"): two stretches of the same take. A — two quiet variations just before the
# passage he approved, ending on their own cadence (349.43 s) and the breath after it. B — the approved
# passage, forte re-entry … final chord. The four seconds between them hold the stumble
# (docs/PIANO_FORMAT_REFERENCE.md), so they are left out and the film takes one silent beat there —
# a pause you can hear, not a hidden splice nobody here could check by ear.
A_IN, A_OUT, A_T = 306.66, 352.3, 1.0     # A: src in / out, and the film second it starts at
A_FADE = 350.6                            # its last notes fade from here (the take is at −30 dB by 351.5)
MUSIC_IN, MUSIC_OUT = 361.4, 426.2        # B: as in piano-pipeline/build.py (Hao's passage)
MUSIC_T = 47.2                            # the film second of the forte entrance
OFF1 = A_IN - A_T                         # part one: src = T + OFF1
OFF = MUSIC_IN - MUSIC_T                  # part two: src = T + OFF


def T1(src):
    return src - OFF1


def T(src):
    return src - OFF


# pages turn on notes of the take (spectral-flux + bass onsets, src seconds)
BEATS1 = [309.91, 315.29, 320.26, 326.26, 331.30, 336.36, 341.23]   # seven things at walking pace (≈ 5 s)
HINGE, CADENCE = T1(346.50), T1(349.43)   # the page between the two parts; the cadence its second line lands on
BEATS = [361.44, 365.53, 368.97, 371.48, 375.00, 378.30, 382.61, 385.29, 389.88, 392.90, 397.78, 400.55,
         405.58]                          # thirteen more at a run (≈ 3.6 s)
PIANO_IN = T(408.53)                      # the room
CHORD = T(419.55)                         # the final chord
END = CHORD + 2.1                         # the room gives way to the last page
TOTAL = T(MUSIC_OUT) + 2.2
PIANO_A, PIANO_B = 406.8, 423.2           # src span of the one long pull-out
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
def ch_title(t):
    im = page()
    put(im, line("2026", 300, INK), MX - 8, 900)             # there from frame 0: Moments shows the first frame
    fade_up(im, line(Z("我的 AI 元年。", "My year one with AI."), 80, INK), MX, 1030, t, 0.7, dur=0.7)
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
    words(im, t, t0, n, "LITTLE WOW BALLOONS", Z("年初，学拧气球。", "I learned to twist balloons."),
          Z("学会了二十来种造型。", "Twenty-odd shapes."), t0 + 1.7, slow=True)
    x, y, w, h = panel(im)
    tiles, cols, gap, n = shape_tiles(), 4, 12, 222
    x0, y0 = x + (w - (cols * n + (cols - 1) * gap)) // 2, y + (h - (4 * n + 3 * gap)) // 2
    bg = Image.new("RGB", (n, n), SURFACE)
    a, b = t0 + 0.3, t0 + 2.4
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
          Z("半年，一周两篇。", "Two a week, for six months."), t0 + 2.6, slow=True)       # 52 in the 25 weeks between the dates
    x, y, w, h = panel(im)
    tiles = essay_tiles()
    cols, gap, tw, th = 6, 8, 149, 99
    x0, y0 = x + (w - (cols * tw + (cols - 1) * gap)) // 2, y + (h - (9 * th + 8 * gap)) // 2
    bg = Image.new("RGB", (tw, th), SURFACE)
    a, b = t0 + 0.3, t0 + 3.0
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
    words(im, t, t0, n, "05.17", Z("做了个 App。", "Built an app."), Z("第一笔收入：19 澳元。", "First payment: A$19."), pay, slow=True)
    x, y, w, h = panel(im)
    win, ts = app_window(), toast()
    top = y + (h - (win.height + 56 + ts.height)) // 2
    paste_a(im, win, x + (w - win.width) // 2, top)
    k = ease((t - (pay - 0.05)) / 0.35)
    paste_a(im, ts, x + (w - ts.width) // 2, top + win.height + 56 - (1 - k) * 26, k)
    return im


def ch_book(t, t0, n):
    im = page([6])
    words(im, t, t0, n, "06.21 · 222 PAGES", Z("六月，我的书出版了。", "In June, my book came out."),
          Z("到年底，卖了三十几本。", "It has sold thirty-odd copies."), t0 + 1.8, slow=True)
    x, y, w, h = panel(im)
    ch = round(800 * (1.0 + 0.008 * clamp(t - t0, 0, 6)))
    cov = load(f"{PUB}/friendsintelligence/cover.jpg")
    cw = round(ch * cov.width / cov.height)
    framed(im, cov.resize((cw, ch), Image.LANCZOS), x + (w - cw) // 2, y + (h - ch) // 2, BTN)
    return im


def ch_daughter(t, t0, n):
    im = page([7])
    words(im, t, t0, n, "07.24", Z("七月，女儿的书也出版了。", "In July, my daughter's book"),
          Z("她六岁。400 页。", "came out, too. She was six."), Z(t0 + 2.9, t0 + 0.3), slow=True)
    x, y, w, h = panel(im)
    z = 1.0 + 0.008 * clamp(t - t0, 0, 6)
    pw = 884
    # her pencil original (photographed upside down — turned the right way up), then the printed page
    if "pencil" not in _imgs:
        o = load(f"{PUB}/books/fish-fun/original-092.jpg").rotate(180)
        _imgs["pencil"] = o.crop((40, 40, o.width - 40, o.height - 60))
    pencil, printed = _imgs["pencil"], load(f"{PUB}/books/fish-fun/page-092.jpg")
    ph = round(pw * printed.height / printed.width)
    pic = blend(cover_crop(pencil, pw, ph, z), cover_crop(printed, pw, ph, z), smooth((t - (t0 + 1.7)) / 1.3))
    framed(im, pic, x + (w - pw) // 2, y + (h - ph) // 2, BTN)
    return im


def ch_notes(t, t0, n):
    im = page([7])
    words(im, t, t0, n, "400 PAGES · HARDCOVER", Z("她负责提修改意见：", "Her notes for me:"),
          Z("“Goldie 要再大一点。”", "“Make Goldie bigger.”"), t0 + 1.5, slow=True)
    framed(im, seq_frame("flip", round((t - t0 + 0.25) * FPS)), WIN[0], WIN[1])   # the hardcover in hand (prep clips)
    return im


def ch_hinge(t):
    """Between the two stretches of music: seven things down, the cadence, one silent beat."""
    im = page(range(1, 8))
    fade_up(im, line(Z("七件事。", "Seven things."), Z(92, 84), INK), MX, 830, t, HINGE + 0.3, dur=0.6)
    fade_up(im, line(Z("到这儿，都还算正常。", "So far, a normal year."), Z(92, 84), INK), MX, 956, t, CADENCE - 0.1, dur=0.6)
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


SITE_W, SITE_H = 272, 338
SITES = [   # (icon, 中文, English) — the trades in his 2026 repositories, never the businesses' names
    (ic_leaf, "园艺公司", "A gardener"), (ic_cup, "咖啡店", "A café"), (ic_cleaver, "肉店", "A butcher"),
    (ic_house, "贷款经纪", "A mortgage broker"), (ic_house, "又一个贷款经纪", "Another broker"), (ic_nodes, "转介系统", "A referral desk"),
]


def site_window(i):
    icon = SITES[i][0]

    def body(d, s):
        icon(d, s, SITE_W / 2, 146)
        d.rectangle([(SITE_W / 2 - 80) * s, 246 * s, (SITE_W / 2 + 80) * s, 253 * s], fill=LINE)
        d.rectangle([(SITE_W / 2 - 54) * s, 266 * s, (SITE_W / 2 + 54) * s, 273 * s], fill=LINE)
        d.rounded_rectangle([(SITE_W / 2 - 44) * s, 290 * s, (SITE_W / 2 + 44) * s, 314 * s], 4 * s, outline=BTN, width=2 * s)
    return window(("site", icon.__name__), SITE_W, SITE_H, None, body)


def grid6(x, y, w, h, extra=0):
    """Six windows, three across: their top-left corners inside the picture window."""
    gap, rowh = 24, SITE_H + extra
    x0 = x + (w - (3 * SITE_W + 2 * gap)) // 2
    y0 = y + (h - (2 * rowh + 36)) // 2
    return [(x0 + (i % 3) * (SITE_W + gap), y0 + (i // 3) * (rowh + 36)) for i in range(6)]


def ch_sites(t, t0, n):
    im = page(range(4, 13))
    words(im, t, t0, n, "04 — 12", Z("给朋友和客户做网站。", "Built websites for friends"),
          Z(None, "and for clients."), t0 + 0.3)
    x, y, w, h = panel(im)
    for i, (wx, wy) in enumerate(grid6(x, y, w, h, 64)):
        ta = t0 + 0.2 + i * 0.26
        k = ease((t - ta) / 0.35)
        paste_a(im, site_window(i), wx, wy + (1 - k) * 10, k)
        lab = line(Z(SITES[i][1], SITES[i][2]), 34, INK2)
        fade_up(im, lab, wx + (SITE_W - lab[0].width) / 2 + 4, wy + SITE_H + 48, t, ta + 0.1, dur=0.35)
    return im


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
    words(im, t, t0, n, "08 — 09", Z("帮日本餐厅做 SEO。", "SEO for a Japanese restaurant."))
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
    a, b = t0 + 0.35, t0 + 2.3                                 # the year inks in, January to December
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
            spr = window(("agent", i), SITE_W, SITE_H, f"AGENT 0{i + 1}")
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
    turn = t0 + 1.15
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
    words(im, t, t0, n, "08.16 — 12.05", Z("对着镜头说话：68 条。", "Faced a camera. 68 films."),
          Z("新粉丝几百个。", "A few hundred new fans."), t0 + 1.3)
    tiles = episodes_tiles()
    cols, gap, tw, th = 10, 8, 86, 124
    x0 = WIN[0] + (WIN[2] - (cols * tw + (cols - 1) * gap)) // 2
    y0 = WIN[1] + 20
    a, b = t0 + 0.2, t0 + 1.9                                  # first tile … the 68th
    bg = Image.new("RGB", (tw, th), PAPER)
    for i, tile in enumerate(tiles):
        k = ease((t - (a + (b - a) * i / (len(tiles) - 1))) / 0.3)
        if k > 0.003:
            im.paste(blend(bg, tile, k), (x0 + (i % cols) * (tw + gap), y0 + (i // cols) * (th + gap) + int((1 - k) * 6)))
    return im


def ch_pepper(t, t0, n):
    im = page([11])
    words(im, t, t0, n, "11.29", Z("给胡椒瓶拍了部谍战片。", "Shot a spy film."), Z(None, "The star: a pepper shaker."))
    x, y, w, h = panel(im)
    poster = load(f"{PUB}/videos/fun-pepper-impossible/poster.jpg")   # the film's own end card
    ph = round(900 * (1.0 + 0.01 * clamp(t - t0, 0, 4)))
    pw = round(ph * poster.width / poster.height)
    framed(im, poster.resize((pw, ph), Image.LANCZOS), x + (w - pw) // 2, y + (h - ph) // 2, BTN)
    return im


# -- the gym: two more plates on the bar, the lifts as he reports them --
def ch_gym(t, t0, n):
    im = page(range(1, 13))
    words(im, t, t0, n, "PUSH · PULL · LEGS", Z("卧推加了 20 公斤。", "Bench press: up 20 kg."),
          Z("腹肌：还没看见。", "Abs: still not visible."), t0 + 1.0)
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
    return im


# -- the tank (Goldie, Zoey, Lulu and Stella in the colours of the site's FishSwim) and the chessboard --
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


def chess_pieces():
    def draw(d, s, im):
        # the king, in ink
        d.rounded_rectangle([14 * s, 196 * s, 126 * s, 220 * s], 6 * s, fill=INK)
        d.polygon([(34 * s, 196 * s), (50 * s, 84 * s), (90 * s, 84 * s), (106 * s, 196 * s)], fill=INK)
        d.rounded_rectangle([36 * s, 62 * s, 104 * s, 86 * s], 8 * s, fill=INK)
        d.rectangle([64 * s, 8 * s, 76 * s, 64 * s], fill=INK)
        d.rectangle([48 * s, 24 * s, 92 * s, 36 * s], fill=INK)
        # a pawn, in paper
        ox = 170
        d.rounded_rectangle([(ox + 4) * s, 196 * s, (ox + 104) * s, 220 * s], 6 * s, fill=PAPER, outline=INK, width=4 * s)
        d.polygon([((ox + 24) * s, 198 * s), ((ox + 40) * s, 124 * s), ((ox + 68) * s, 124 * s), ((ox + 84) * s, 198 * s)], fill=PAPER, outline=INK, width=4 * s)
        d.ellipse([(ox + 24) * s, 70 * s, (ox + 84) * s, 130 * s], fill=PAPER, outline=INK, width=4 * s)
    return aa("chess", 290, 228, draw)


def ch_fish(t, t0, n):
    im = page(range(1, 13))
    words(im, t, t0, n, "180 L", Z("还养了一缸鱼，", "Also: a fish tank."), Z("学了国际象棋。", "And chess."))
    x, y, w, h = panel(im)
    d = ImageDraw.Draw(im)
    tx, ty, tw, th = x + 70, y + 64, w - 140, 540
    d.rectangle([tx, ty, tx + tw, ty + th], fill=PAPER, outline=INK, width=4)
    d.line([(tx + 4, ty + 46), (tx + tw - 4, ty + 46)], fill=LINE, width=2)            # the water line
    d.rectangle([tx + 4, ty + th - 40, tx + tw - 4, ty + th - 4], fill=HAIR)           # gravel
    d.line([(tx + 4, ty + th - 40), (tx + tw - 4, ty + th - 40)], fill=BTN, width=2)
    plants = aa("plants", tw, 260, lambda dd, s, _: [
        stroke(dd, s, [(px + 12 * math.sin(i * 0.5 + px), 258 - i * hh / 20) for i in range(21)], wd=5, col=BTN)
        for px, hh in ((90, 200), (124, 250), (160, 150), (tw - 170, 230), (tw - 130, 170))])
    paste_a(im, plants, tx, ty + th - 40 - 258)
    tt = t - t0
    for i, (_, _, fw, fx, fy, v, _) in enumerate(FISH):
        paste_a(im, fish(i), tx + fx + v * tt, ty + 60 + fy + 9 * math.sin(2 * math.pi * (0.55 * tt + i * 0.3)))
    bub = aa("bubble", 24, 24, lambda dd, s, _: dd.ellipse([3 * s, 3 * s, 21 * s, 21 * s], outline=FAINT, width=2 * s))
    for j in range(4):
        by = ty + th - 80 - ((tt + 2 + j * 0.7) * 95) % (th - 150)
        paste_a(im, bub, tx + tw - 250 + j * 34 + 8 * math.sin(tt * 3 + j), by)
    # the board and two pieces
    sq, bx, by = 26, x + 96, y + 680
    for r in range(8):
        for c in range(8):
            d.rectangle([bx + c * sq, by + r * sq, bx + (c + 1) * sq - 1, by + (r + 1) * sq - 1], fill=BTN if (r + c) % 2 else PAPER)
    d.rectangle([bx - 3, by - 3, bx + 8 * sq + 2, by + 8 * sq + 2], outline=INK, width=3)
    paste_a(im, chess_pieces(), x + 470, y + 664)
    return im


# -- public pianos: the four places he names, pinned to a keyboard --
PLACES = ["MELBOURNE CENTRAL", "FOREST HILL", "WESTFIELD DONCASTER", "MARTIN PLACE · SYDNEY"]


def ch_public(t, t0, n):
    im = page(range(1, 13))
    words(im, t, t0, n, "EVERY FEW WEEKS", Z("去商场、车站弹琴，", "Played pianos in public."),
          Z("有路人加了我 LinkedIn。", "Made a LinkedIn contact."), t0 + 0.9)
    x, y, w, h = panel(im)
    d = ImageDraw.Draw(im)
    kx, ky, kw, kh = x + 68, y + 610, 800 / 14, 300
    keys = (1, 5, 9, 13)
    shown = [ease((t - (t0 + 0.2 + i * 0.3)) / 0.3) for i in range(4)]
    for i in range(14):
        k = shown[keys.index(i)] if i in keys else 0.0
        d.rectangle([kx + i * kw, ky, kx + (i + 1) * kw, ky + kh], fill=mix(PAPER, BTN, k), outline=INK, width=3)
    for i in range(14):
        if i % 7 in (0, 1, 3, 4, 5) and i < 13:
            d.rectangle([kx + (i + 1) * kw - 17, ky, kx + (i + 1) * kw + 17, ky + 186], fill=INK)
    for i, name in enumerate(PLACES):
        k = shown[i]
        if k <= 0.003:
            continue
        strip = mono(name, 22, INK)
        bw, bh = strip[0].width + 28, 60
        sx = kx + (keys[i] + 0.5) * kw
        bx = clamp(sx - bw / 2, x + 30, x + w - 30 - bw)
        by = y + 440 - i * 124 - (1 - k) * 10
        col = mix(SURFACE, INK, k)
        d.line([(sx, by + bh), (sx, ky + 200)], fill=col, width=3)
        d.ellipse([sx - 8, ky + 192, sx + 8, ky + 208], fill=col)
        d.rectangle([bx, by, bx + bw, by + bh], fill=PAPER, outline=col, width=3)
        put(im, strip, bx + 16, by + 39, k)
    return im


def ch_potholes(t, t0, n):
    im = page([11, 12])
    words(im, t, t0, n, "12.01", Z("做了个数坑的网站，", "Built a pothole counter."),
          Z("发给了州长。", "Sent it to the Premier."))
    shot = load(f"{SRC}/spotandfix-phone.png")                 # spotandfix.au as it is today (prep site)
    framed(im, cover_crop(shot, WIN[2], WIN[3], 1.0 + 0.012 * (t - t0), 0.5, 0.0), WIN[0], WIN[1])
    return im


def email_card():
    """His email of 2026-12-05, set in type: the real subject, the real paragraph."""
    if "email" not in _imgs:
        w, h = WIN[2], WIN[3]
        im = Image.new("RGB", (w, h), SURFACE)
        d = ImageDraw.Draw(im)
        d.rectangle([0, 0, w - 1, h - 1], outline=LINE, width=2)
        cx0, cy0, cx1, cy1 = 44, 84, w - 44, h - 84
        d.rectangle([cx0, cy0, cx1, cy1], fill=PAPER, outline=BTN, width=2)
        px, y = cx0 + 52, cy0 + 86
        for label, val in (("TO", "THE PREMIER OF VICTORIA"), ("CC", "THE MINISTER FOR ROADS"), ("DATE", "05 DEC 2026")):
            put(im, mono(label, 22, FAINT), px, y)
            put(im, mono(val, 22, INK2), px + 110, y)
            y += 46
        y += 8
        d.line([(px, y), (cx1 - 52, y)], fill=LINE, width=2)
        y += 86
        for s in ("One million potholes:", "an IT guy reporting for duty"):
            put(im, line(s, 52, INK, cx1 - cx0 - 104), px, y)
            y += 68
        y += 26
        body = ("You've promised to eliminate one million potholes. I'd like to help. I work in IT, "
                "so I'm no use with a shovel, but I can build a website. So I did:")
        f, cur = font("serif", 40), ""
        rows = []
        for wd in body.split():
            if f.getlength((cur + " " + wd).strip()) > cx1 - cx0 - 104:
                rows.append(cur)
                cur = wd
            else:
                cur = (cur + " " + wd).strip()
        rows.append(cur)
        for r in rows:
            put(im, line(r, 40, INK2, cx1 - cx0 - 104), px, y)
            y += 56
        y += 12
        put(im, line("spotandfix.au", 40, LINK), px, y)
        _imgs["email"] = im
    return _imgs["email"]


def ch_email(t, t0, n):
    im = page([12])
    words(im, t, t0, n, "12.05", Z("州长回信了。", "The Premier wrote back."),
          Z("是一封自动回复。", "It was an auto-reply."), t0 + 2.1)
    im.paste(email_card(), (WIN[0], WIN[1]))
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
    words(im, t, t0, n, "MON — FRI", Z("对了，我白天还要上班。", "Oh, and I have a day job."))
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
    return im


# twenty things: seven at walking pace on the quiet variations, the hinge, thirteen at a run on the
# passage he approved; then the room, then the last page
PART1 = [ch_shapes, ch_balloons, ch_essays, ch_app, ch_book, ch_daughter, ch_notes]
PART2 = [ch_sites, ch_seo, ch_company, ch_code, ch_agents, ch_wall, ch_pepper, ch_gym, ch_fish, ch_public,
         ch_potholes, ch_email, ch_dayjob]
ITEMS = PART1 + PART2
STARTS = [T1(b) for b in BEATS1] + [T(b) for b in BEATS]
assert len(PART1) == len(BEATS1) and len(PART2) == len(BEATS)


def _item(fn, t0, n):
    return lambda t: fn(t, t0, n)


CHAPTERS, NAMES = [(0.0, ch_title)], ["title"]
for _i, (_s, _fn) in enumerate(zip(STARTS, ITEMS)):
    if _i == len(PART1):
        CHAPTERS.append((HINGE, ch_hinge))
        NAMES.append("hinge")
    CHAPTERS.append((_s, _item(_fn, _s, _i + 1)))
    NAMES.append(_fn.__name__[3:])
CHAPTERS += [(PIANO_IN, ch_piano), (END, ch_end)]
NAMES += ["piano", "end"]
FORTE = T(BEATS[0])


def dissolve(k):
    """When chapter k takes over from the one before: (start, end) of its dissolve."""
    t0, fn = CHAPTERS[k]
    if fn is ch_end:
        return t0 - 0.45, t0 + 0.45
    if t0 == FORTE:
        return t0 - 0.07, t0 + 0.03                            # the forte entrance: as good as a cut
    if t0 < FORTE or fn is ch_piano:
        return t0 - 0.3, t0 + 0.1                              # walking pace
    return t0 - 0.2, t0 + 0.08                                 # at a run


def frame(t):
    i = max(k for k in range(len(CHAPTERS)) if k == 0 or dissolve(k)[0] <= t)
    fn = CHAPTERS[i][1]
    if i > 0:
        d0, d1 = dissolve(i)
        if t < d1:
            return blend(CHAPTERS[i - 1][1](t), fn(t), smooth((t - d0) / (d1 - d0)))
    return fn(t)


# ---- prep: sound and the moving pictures ---------------------------------------------------------
def run(cmd, **kw):
    return subprocess.run(cmd, check=True, **kw)


def prep_audio():
    """The piano line's music chain: the take untouched, one linear gain, a safety limiter. The gain is the
    one that puts the approved passage at −16 LUFS (as in v1–v3); the quiet stretch before it gets the same
    gain, so it stays exactly as much quieter as he played it."""
    dur = MUSIC_OUT - MUSIC_IN
    b = (f"atrim={MUSIC_IN}:{MUSIC_OUT},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st={dur - 3.5}:d=3.5")
    a = (f"atrim={A_IN}:{A_OUT},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,"
         f"afade=t=out:st={A_FADE - A_IN:.3f}:d={A_OUT - A_FADE:.3f}")
    base = ["ffmpeg", "-hide_banner", "-nostats", "-y", "-i", PIANO_RAW]
    r = subprocess.run(base + ["-filter_complex", f"[0:a:0]{b},ebur128[a]", "-map", "[a]", "-f", "null", "-"],
                       capture_output=True, text=True)
    i_lufs = float([l for l in r.stderr.splitlines() if l.strip().startswith("I:")][-1].split()[1])
    gain = -16.0 - i_lufs
    print(f"the passage measures {i_lufs} LUFS -> gain {gain:+.1f} dB for both stretches")
    fc = (f"[0:a:0]asplit=2[x][y];[x]{a},adelay={int(A_T * 1000)}:all=1[a1];[y]{b},adelay={int(MUSIC_T * 1000)}:all=1[a2];"
          f"[a1][a2]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur={TOTAL:.3f},volume={gain:.2f}dB,"
          "aresample=192000,alimiter=limit=0.8913:attack=1:release=80:level=disabled,aresample=48000[a]")
    run(base + ["-v", "error", "-filter_complex", fc, "-map", "[a]", "-c:a", "pcm_s24le", f"{WORK}/audio.wav"])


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


def prep_piano():
    """One eased pull-out, hands → the whole room, graded exactly as the piano film
    (piano-pipeline/build.py: HLG→SDR LUT, supersampled zoom, GRADE). A pull-out, not a cut:
    the hard cut from hands to person was the one thing Hao flagged on that film."""
    sys.path.insert(0, f"{REPO}/scripts/piano-pipeline")
    os.environ.setdefault("PIANO_EP", ROOT)
    import build as pb
    os.makedirs(f"{WORK}/piano", exist_ok=True)
    (ax, ay), z0 = pb.HANDS, 2.70
    (bx, by), z1 = pb.WIDE, 1.20
    dur = PIANO_B - PIANO_A
    m0, m1 = 407.71 - PIANO_A, CHORD + OFF - PIANO_A + 0.6     # the move: from before the cut-in … to the chord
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
    run(["ffmpeg", "-v", "error", "-y", "-hwaccel", "videotoolbox", "-ss", f"{PIANO_A:.5f}", "-i", PIANO_RAW,
         "-frames:v", str(round(dur * FPS)), "-vf", ",".join(vf), "-q:v", "2", f"{WORK}/piano/f%05d.jpg"])


def video():
    out = f"{WORK}/video_{LANG}.mp4"
    ff = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
         "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,"
         "setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv",
         "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-an",
         "-colorspace", "bt709", "-color_trc", "bt709", "-color_primaries", "bt709", out], stdin=subprocess.PIPE)
    for n in range(NFRAMES):
        ff.stdin.write(frame(n / FPS).tobytes())
        if n % 150 == 0:
            print(f"{n}/{NFRAMES}", flush=True)
    ff.stdin.close()
    ff.wait()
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
    ts = [2.5] + [e - 0.3 for e in ends[1:-2]] + [P + 2.6, P + 6.2, P + 9.6, CHORD + 0.6, TOTAL - 1.0]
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
        which = sys.argv[2:] or ["audio", "clips", "piano", "github", "site"]
        "audio" in which and prep_audio()
        "clips" in which and prep_clips()
        "piano" in which and prep_piano()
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
        video()
    elif cmd == "mux":
        mux(sys.argv[2])
    else:
        print(f"lang {LANG} · {TOTAL:.2f} s · {NFRAMES} frames")
        for (t0, _), name, nxt in zip(CHAPTERS, NAMES, [c[0] for c in CHAPTERS[1:]] + [TOTAL]):
            print(f"  {t0:6.2f}  {name:10s} {nxt - t0:5.2f} s")
        print(f"  {CADENCE:6.2f}  cadence · {MUSIC_T:6.2f} forte · {CHORD:6.2f} final chord")
