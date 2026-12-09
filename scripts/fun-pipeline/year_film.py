#!/usr/bin/env python3
"""2026, written down — Hao's year in 69 seconds (one-off film, fun line).

A quiet year review in the library's own look (paper, ink, Newsreader / Songti, Plex Mono
dates). No take: every picture is something that already exists — the essay index, the
street stall, the two books, the first film, the 68 posters — and the music is Hao's own
Passacaglia (the passage he approved for the piano film), so the last scene is the room
the sound was recorded in, in sync.

Nothing on screen is invented: counts come from src/content (52 essays, 68 published
films), dates from the same files, the June line is the title of his own launch note.

    year_film.py prep                 # audio + frame folders (once, ~3 min)
    year_film.py still 23.5 [out.jpg] # one frame, to check
    year_film.py sheet                # contact sheet of every chapter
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
EP1 = os.path.expanduser("~/Movies/WT-videos/archive/ep01-speaker-theory/ep01-speaker-theory-master.mp4")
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
MUSIC_IN, MUSIC_OUT = 361.4, 426.2        # as in piano-pipeline/build.py (Hao's passage)
MUSIC_T = 2.6                             # two and a half quiet seconds, then the forte entrance
OFF = MUSIC_IN - MUSIC_T                  # src = T + OFF


def T(src):
    return src - OFF


# onsets measured from the take (spectral flux peaks), src seconds
C1, C2, C3, C4, C5 = T(361.44), T(366.44), T(371.48), T(379.81), T(384.69)
C6, C7, C7B, C8, C9 = T(390.44), T(397.78), T(402.45), T(407.31), T(413.25)
CHORD = T(419.55)                         # the final chord
END = CHORD + 2.1                         # the room gives way to the last page
TOTAL = T(MUSIC_OUT) + 1.2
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
        k = "song" if is_cjk(ch) else "serif"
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
def essays():
    s = open(f"{REPO}/src/content/writing.ts").read()
    rows = re.findall(r'no: "([^"]+)",\s*title: "((?:[^"\\]|\\.)*)",\s*date: "([\d-]+)"', s)
    rows = [(no, title.replace('\\"', '"'), date) for no, title, date in rows]
    rows.sort(key=lambda r: (r[2], r[0]))
    assert len(rows) == 52, len(rows)
    return rows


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


def words(canvas, t, t0, date, l1, l2=None, t2=None, sub=None):
    if date:
        fade_up(canvas, mono(date, 26, FAINT), MX, DATE_Y, t, t0 + 0.05)
    fade_up(canvas, line(l1, HSIZE, INK), MX, H1, t, t0 + 0.15)
    if l2:
        fade_up(canvas, line(l2, HSIZE, INK), MX, H2, t, t2 if t2 is not None else t0 + 1.7)


# ---- chapters: each draws its whole page for film time t ------------------------------------------
def ch_intro(t):
    im = page()
    put(im, line("2026", 300, INK), MX - 8, 900)             # there from frame 0: Moments shows the first frame
    fade_up(im, line(Z("年底了，记一笔。", "The year, written down."), 62, INK2), MX, 1010, t, 0.7, dur=0.7)
    return im


def essay_strip():
    if "essays" not in _imgs:
        rows, rh = essays(), 72
        im = Image.new("RGB", (WIN[2], rh * len(rows) + 4), PAPER)
        d = ImageDraw.Draw(im)
        fn, ft = font("mono", 22), font("serif", 38)
        for i, (no, title, date) in enumerate(rows):
            y = i * rh
            d.line([(0, y), (WIN[2], y)], fill=HAIR, width=2)
            d.text((0, y + 46), f"№ {no}", font=fn, fill=FAINT, anchor="ls")
            while ft.getlength(title) > WIN[2] - 150:
                title = title[:-2].rstrip() + "…"
            d.text((150, y + 48), title, font=ft, fill=INK, anchor="ls")
        d.line([(0, rh * len(rows)), (WIN[2], rh * len(rows))], fill=HAIR, width=2)
        _imgs["essays"] = np.asarray(im, dtype=np.float32)
    return _imgs["essays"]


def ch_essays(t):
    im = page(range(1, 8))
    words(im, t, C1, "01.31 — 07.25", Z("一月，开始写。", "In January, I started writing."),
          Z("到七月，52 篇。", "By July, 52 essays."), C1 + 2.9)
    strip = essay_strip()
    x, y, w, h = WIN
    travel = strip.shape[0] - h
    a, b = C1 + 0.5, C2 - 1.1                                  # the run from № 1 to № 52

    def pos(tt):
        return travel * smooth((tt - a) / (b - a))
    # shutter blur: average the list over the frame's exposure, so the run does not strobe
    acc = np.zeros((h, w, 3), np.float32)
    n = 8
    for k in range(n):
        p = pos(t + (k / n - 0.5) / FPS)
        p0 = int(p)
        fr = p - p0
        seg = strip[p0:p0 + h + 1]
        acc += seg[:h] * (1 - fr) + seg[1:h + 1] * fr if seg.shape[0] > h else seg[:h]
    edge = np.clip(np.minimum(np.arange(h), h - 1 - np.arange(h)) / 44.0, 0, 1)[:, None, None]   # rows fade in and out of the page
    acc = acc / n * edge + np.array(PAPER, np.float32) * (1 - edge)
    lst = Image.fromarray(np.clip(acc + 0.5, 0, 255).astype(np.uint8))
    k = ease((t - C1) / 0.6)
    im.paste(blend(Image.new("RGB", (w, h), PAPER), lst, k), (x, y))
    return im


def ch_balloons(t):
    im = page([2])
    words(im, t, C2, "02.14", Z("二月，情人节的夜市，", "In February, a night market."),
          Z("我在街边扎气球。", "I was twisting balloons."), C2 + 1.5)
    k = (t - C2) / (C3 - C2)
    pic = cover_crop(load(f"{PUB}/projects/balloons/street-2.jpg"), WIN[2], WIN[3], 1.0 + 0.05 * k, 0.5, 0.5)
    framed(im, pic, WIN[0], WIN[1])
    return im


def ch_book(t):
    im = page([6])
    # the June lines are his own: the launch note was titled "My book is finally published. It feels good."
    words(im, t, C3, "06.21", Z("六月，书终于出版了。", "My book is finally published."),
          Z("感觉真好。", "It feels good."), C3 + 3.6)
    x, y, w, h = WIN
    ImageDraw.Draw(im).rectangle([x, y, x + w - 1, y + h - 1], fill=SURFACE, outline=LINE, width=2)
    k = (t - C3) / (C4 - C3)
    ch = round(800 * (1.0 + 0.035 * k))
    cov = load(f"{PUB}/friendsintelligence/cover.jpg")
    cw = round(ch * cov.width / cov.height)
    c = cov.resize((cw, ch), Image.LANCZOS)
    framed(im, c, x + (w - cw) // 2, y + (h - ch) // 2, BTN)
    return im


def ch_daughter(t):
    im = page([7])
    words(im, t, C4, "07.24", Z("七月，女儿的书也出版了。", "In July, my daughter's book"),
          Z(None, "came out, too."), C4 + 0.3)
    x, y, w, h = WIN
    ImageDraw.Draw(im).rectangle([x, y, x + w - 1, y + h - 1], fill=SURFACE, outline=LINE, width=2)
    k = (t - C4) / (C5 - C4)
    z = 1.0 + 0.03 * k
    pw = 884
    # her pencil original (photographed upside down — turned the right way up), then the printed page
    if "pencil" not in _imgs:
        o = load(f"{PUB}/books/fish-fun/original-092.jpg").rotate(180)
        _imgs["pencil"] = o.crop((40, 40, o.width - 40, o.height - 60))
    pencil, printed = _imgs["pencil"], load(f"{PUB}/books/fish-fun/page-092.jpg")
    ph = round(pw * printed.height / printed.width)
    a = cover_crop(pencil, pw, ph, z)
    b = cover_crop(printed, pw, ph, z)
    pic = blend(a, b, smooth((t - (C4 + 2.0)) / 1.5))
    framed(im, pic, x + (w - pw) // 2, y + (h - ph) // 2, BTN)
    return im


def ch_six(t):
    im = page([7])
    words(im, t, C5, "07.24", Z("她六岁。", "She was six."),
          Z("一本 400 页的精装书。", "A 400-page hardcover."), C5 + 1.9)
    framed(im, seq_frame("flip", round((t - C5 + 0.25) * FPS)), WIN[0], WIN[1])
    return im


def ch_camera(t):
    im = page([8])
    words(im, t, C6, "08.16", Z("八月，开始对着镜头说话。", "In August, I started"),
          Z(None, "talking to a camera."), C6 + 0.3)
    x, y, w, h = WIN
    ImageDraw.Draw(im).rectangle([x, y, x + w - 1, y + h - 1], fill=SURFACE, outline=LINE, width=2)
    f = seq_frame("ep1", round((t - C6 + 0.25) * FPS))        # the first film, whole, as it was posted
    framed(im, f, x + (w - f.width) // 2, y + (h - f.height) // 2, BTN)
    return im


def wall_tiles():
    if "tiles" not in _imgs:
        tw, th = 86, 124
        tiles = []
        for _, _, poster in episodes():
            p = load(poster)
            tiles.append(cover_crop(p, tw, th, 1.0, 0.5, 0.42))
        assert len(tiles) == 68, len(tiles)
        _imgs["tiles"] = tiles
    return _imgs["tiles"]


def ch_wall(t):
    im = page(range(8, 13))
    words(im, t, C7, "08.16 — 12.05", Z("然后，一条接一条。", "Then one after another."),
          Z("到十二月，68 条。", "By December, 68 films."), C7B)
    tiles = wall_tiles()
    cols, gap, tw, th = 10, 8, 86, 124
    x0 = WIN[0] + (WIN[2] - (cols * tw + (cols - 1) * gap)) // 2
    y0 = WIN[1] + 20
    a, b = C7 + 0.35, C7B - 0.15                               # first tile … the 68th lands on the onset
    bg = Image.new("RGB", (tw, th), PAPER)
    for i, tile in enumerate(tiles):
        ti = a + (b - a) * i / (len(tiles) - 1)
        k = ease((t - ti) / 0.35)
        if k <= 0.003:
            continue
        px, py = x0 + (i % cols) * (tw + gap), y0 + (i // cols) * (th + gap)
        im.paste(blend(bg, tile, k), (px, py + int((1 - k) * 6)))
    return im


def scrim():
    if "scrim" not in _imgs:
        g = np.zeros((H, W), np.float32)
        ys = np.arange(H, dtype=np.float32)
        g[:] = (np.clip((ys - 1040) / 520, 0, 1) ** 1.5 * 0.62 * 255)[:, None]
        _imgs["scrim"] = Image.fromarray(g.astype(np.uint8))
    return _imgs["scrim"]


LIGHT = (247, 243, 234)


def ch_piano(t):
    """The room the music was recorded in: one slow pull-out from the hands, in sync."""
    im = seq_frame("piano", round((t + OFF - PIANO_A) * FPS)).copy()
    im.paste((0, 0, 0), (0, 0, W, H), scrim())
    y1, y2 = 1400, 1492
    # 1: the music is his, from September
    fade_up(im, mono("09.21", 26, LIGHT), MX, y1 - 104, t, C8 + 0.55, C9 - 0.5)
    fade_up(im, line(Z("你听到的这段钢琴，", "The piano you're hearing?"), HSIZE - 6, LIGHT), MX, y1, t, C8 + 0.65, C9 - 0.5)
    fade_up(im, line(Z("是九月在家里录的。", "Recorded at home, in September."), HSIZE - 6, LIGHT), MX, y2, t, C8 + 1.7, C9 - 0.5)
    # 2: the piece, and who is playing — gone before the last chord
    fade_up(im, mono("PASSACAGLIA · HANDEL – HALVORSEN", 24, LIGHT), MX, y1 - 104, t, C9 + 0.75, CHORD - 1.5)
    fade_up(im, line(Z("我自己弹的。", "That's me playing."), HSIZE - 6, LIGHT), MX, y1, t, C9 + 0.9, CHORD - 1.5)
    return im


def ch_end(t):
    im = page(range(1, 13))
    t0 = END + 0.35
    if LANG == "zh":
        fade_up(im, line("但行好事，", 96, INK), MX, 820, t, t0, dur=0.8)
        fade_up(im, line("莫问前程。", 96, INK), MX, 950, t, t0 + 0.25, dur=0.8)
    else:
        fade_up(im, line("Do good work.", 88, INK), MX, 800, t, t0, dur=0.8)
        fade_up(im, line("Don't ask where", 88, INK), MX, 916, t, t0 + 0.25, dur=0.8)
        fade_up(im, line("the road leads.", 88, INK), MX, 1032, t, t0 + 0.25, dur=0.8)
    yb = 1100 if LANG == "zh" else 1180
    fade_up(im, line(Z("2027 见。", "See you in 2027."), 58, INK2), MX, yb, t, t0 + 1.9, dur=0.7)
    fade_up(im, mono("HAO QIAN · HAOQIAN.CO", 24, FAINT), MX, 1500, t, t0 + 2.4, dur=0.7)
    return im


# (start, page) — a page gives way to the next with a short dissolve that ends just after the onset
CHAPTERS = [(0.0, ch_intro), (C1, ch_essays), (C2, ch_balloons), (C3, ch_book), (C4, ch_daughter),
            (C5, ch_six), (C6, ch_camera), (C7, ch_wall), (C8, ch_piano), (END, ch_end)]


def frame(t):
    i = max(k for k, (t0, _) in enumerate(CHAPTERS) if t0 - 0.3 <= t or k == 0)
    t0, fn = CHAPTERS[i]
    d0, d1 = (t0 - 0.3, t0 + 0.1) if fn is not ch_end else (t0 - 0.45, t0 + 0.45)
    if i > 0 and t < d1:
        return blend(CHAPTERS[i - 1][1](t), fn(t), smooth((t - d0) / (d1 - d0)))
    return fn(t)


# ---- prep: sound and the moving pictures ---------------------------------------------------------
def run(cmd, **kw):
    return subprocess.run(cmd, check=True, **kw)


def prep_audio():
    """The piano line's music chain: the take untouched, linear gain to −16 LUFS, a safety limiter."""
    dur = MUSIC_OUT - MUSIC_IN
    fc = (f"[0:a:0]atrim={MUSIC_IN}:{MUSIC_OUT},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,"
          f"afade=t=out:st={dur - 3.5}:d=3.5,adelay={int(MUSIC_T * 1000)}:all=1,apad=whole_dur={TOTAL:.3f},"
          "volume=GAINdB,aresample=192000,alimiter=limit=0.8913:attack=1:release=80:level=disabled,aresample=48000[a]")
    base = ["ffmpeg", "-hide_banner", "-nostats", "-y", "-i", PIANO_RAW]
    r = subprocess.run(base + ["-filter_complex", fc.replace("GAINdB", "0dB").replace("[a]", ",ebur128[a]"),
                               "-map", "[a]", "-f", "null", "-"], capture_output=True, text=True)
    i_lufs = float([l for l in r.stderr.splitlines() if l.strip().startswith("I:")][-1].split()[1])
    gain = -16.0 - i_lufs
    print(f"measured {i_lufs} LUFS -> gain {gain:+.1f} dB")
    run(base + ["-v", "error", "-filter_complex", fc.replace("GAINdB", f"{gain:.2f}dB"), "-map", "[a]",
                "-c:a", "pcm_s24le", f"{WORK}/audio.wav"])


JPG = ["-q:v", "2", "-pix_fmt", "yuvj444p"]
TO_RGB = "in_color_matrix=bt709:in_range=tv"


def prep_clips():
    os.makedirs(f"{WORK}/ep1", exist_ok=True)
    os.makedirs(f"{WORK}/flip", exist_ok=True)
    # the first film (Ep. 1), whole frame, 484×860
    run(["ffmpeg", "-v", "error", "-y", "-ss", "1.0", "-t", f"{C7 - C6 + 1.2:.2f}", "-i", EP1, "-vf",
         f"fps={FPS},scale=518:920:{TO_RGB}:flags=lanczos,format=rgb24", *JPG, f"{WORK}/ep1/f%05d.jpg"])
    # Fish Fun in hand: the cover, the thickness of 400 pages
    run(["ffmpeg", "-v", "error", "-y", "-ss", "0.9", "-t", f"{C6 - C5 + 1.2:.2f}", "-i", FLIP, "-vf",
         f"fps={FPS},crop=1080:1130:0:360,scale={WIN[2]}:{WIN[3]}:{TO_RGB}:flags=lanczos,format=rgb24", *JPG,
         f"{WORK}/flip/f%05d.jpg"])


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
    m0, m1 = (T(407.31) + OFF - PIANO_A + 0.4), (CHORD + OFF - PIANO_A + 0.6)   # the move: just after the cut-in … the chord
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
    ts = [1.9, C1 + 1.2, C2 - 0.9, C2 + 3.5, C3 + 5.5, C4 + 1.6, C5 - 0.6, C5 + 4.0, C6 + 4.0, C7 + 2.5, C8 - 0.5,
          C8 + 3.5, C9 + 3.2, CHORD + 0.5, END + 0.1, TOTAL - 1.0]
    cw, chh = 270, 480
    sh = Image.new("RGB", (cw * 8, chh * 2), (120, 120, 120))
    for i, t in enumerate(ts):
        sh.paste(frame(t).resize((cw, chh), Image.LANCZOS), ((i % 8) * cw, (i // 8) * chh))
    sh.save(out, quality=88)
    print("wrote", out, [round(x, 2) for x in ts])


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "info"
    os.makedirs(WORK, exist_ok=True)
    if cmd == "prep":
        which = sys.argv[2:] or ["audio", "clips", "piano"]
        "audio" in which and prep_audio()
        "clips" in which and prep_clips()
        "piano" in which and prep_piano()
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
        for t0, fn in CHAPTERS:
            print(f"  {t0:6.2f}  {fn.__name__}")
        print(f"  {CHORD:6.2f}  final chord")
