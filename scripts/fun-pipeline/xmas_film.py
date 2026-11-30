#!/usr/bin/env python3
"""圣诞树 / The Christmas tree at the end of the hall — a 20 s film from one 35 s walk (IMG_3404.MOV:
front door -> a thirty-metre hallway -> the tree).

Hao's brief: the feeling of a very deep space and a very long way ("缩地成寸"), then "哇，圣诞的感觉来了".
Four moves, cut to the music ("Wish Background", Kevin MacLeod, CC BY 4.0 — a waltz, the bass comes in at 7.89 s):
  0.00  the door        the hall, the tree a green dot at the far end
  1.39  crash zoom      on the first note: that is where we are going
        the stretch     dolly zoom — he walks 15 s, the picture widens exactly as the tree grows, so the tree
                        stays one size and the corridor keeps unfolding around it
  6.39  the rush        the zoom lets go: half the hallway in one bar, frames averaged (speed lines at the
                        edges, the tree sharp in the middle)
  7.89  the tree        slow motion, the tree fills the frame, its lights bloom; 12.42 the greeting
Everything is steadied on the tree and the walking is taken out by depth (xmas_track.py, xmas_stab.py,
xmas_map.py) — Hao's note on the first test was that the surroundings shook around a tree that stood still.

  xmas_film.py still <tau> [out.jpg]     one frame from the half-size proxy (fast, for checking)
  xmas_film.py video                     work/film_zh.mp4 + work/film_en.mp4 from the 4K original (one pass, two titles)
  xmas_film.py audio                     work/audio.wav
  xmas_film.py mux <zh|en> <out.mp4>     -16 LUFS, AAC 320k
XMAS_LANG=en with `still` shows the English title. Run with /usr/bin/python3 (cv2, PIL, numpy, scipy)."""
import os, sys, math, subprocess, functools
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d, maximum_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from xmas_map import Walk

ROOT = os.path.expanduser(os.environ.get("XMAS_WORK", "~/Movies/Fun-videos/christmas-tree"))
WORK = os.path.join(ROOT, "work")
SRC = os.path.expanduser(os.environ.get("XMAS_SRC", "~/Downloads/IMG_3404.MOV"))
PROXY = os.path.join(WORK, "proxy.mp4")
MUSIC = os.path.join(ROOT, "music", "Wish_Background.mp3")
LUT = os.path.join(HERE, "..", "video-pipeline", "hlg709.cube")
OW, OH, FPS = 1080, 1920, 30

# ---------- timeline: film second = music second ----------
T_NOTE, T_RUSH, T_LAND, T_TITLE, T_STOP, T_LAST, T_OUT = 1.39, 6.39, 7.89, 12.42, 16.0, 18.44, 20.0
F_DOOR, F_HOLD1, F_LAND, F_TITLE, F_END = 72, 960, 1600, 1760, 1800       # source frames (60 fps)
# after T_STOP the walk has stopped: one frame, and only the slow push of the zoom moves
KEYS = [(0.0, 0), (T_NOTE, F_DOOR), (T_RUSH, F_HOLD1), (T_LAND, F_LAND), (T_TITLE, F_TITLE), (T_STOP, F_END), (T_OUT, F_END)]
FMAP = PchipInterpolator([k[0] for k in KEYS], [k[1] for k in KEYS])
NFRAMES = int(round(T_OUT * FPS))
CRASH = 0.30                               # seconds the crash zoom takes

wk = Walk(WORK)
Z_DOOR, Z_HOLD_END = 1.08, 1.18
H_HOLD = wk.hh[F_HOLD1] * Z_HOLD_END       # the tree's half-height all through the stretch (px of a 1080-wide frame)
TGT_A = (566.0, 790.0)                     # where the tree is held: door and stretch
TGT_B = (530.0, 1000.0)                    # where it comes to rest: low enough to leave the greeting room above it
_PATH = (gaussian_filter1d(wk.cx, 75), gaussian_filter1d(wk.cy, 75))      # the hand's slow aim, for the rush


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease(p):
    p = clamp(p)
    return p * p * (3 - 2 * p)


def lerp(a, b, p):
    return a + (b - a) * p


def zoom_at(f, tau):
    fi = int(clamp(f, 0, wk.N - 1))
    zh = H_HOLD / wk.hh[fi]
    if tau < T_NOTE:
        return Z_DOOR
    if tau < T_NOTE + CRASH:
        p = 1 - (1 - (tau - T_NOTE) / CRASH) ** 3
        return Z_DOOR + (zh - Z_DOOR) * p
    if f <= F_HOLD1:
        return max(zh, Z_HOLD_END)
    push = 1.0 + 0.045 * ease((tau - T_TITLE) / (T_OUT - T_TITLE))       # a slow lean towards the tree under the greeting
    return Z_AFTER[fi] * push                                            # after the stretch: as wide as the lock allows


def target_at(f):
    """Fixed while the corridor stretches; then it follows the hand's slow aim (the frame has no room to
    hold it dead centre at 1.1x); then it settles where the tree should stand."""
    fi = int(clamp(f, 0, wk.N - 1))
    a = ease((f - 900) / 200.0)            # fixed -> path
    b = ease((f - 1450) / 350.0)           # path -> rest
    px, py = _PATH[0][fi] + 20, _PATH[1][fi] + 10
    x = lerp(lerp(TGT_A[0], px, a), TGT_B[0], b)
    y = lerp(lerp(TGT_A[1], py, a), TGT_B[1], b)
    return (x, y)


def _zoom_needed():
    """The least zoom at which the frame still covers the picture when the tree is put on its target."""
    z = np.ones(wk.N)
    for f in range(wk.N):
        tx, ty = target_at(f)
        z[f] = max(tx / wk.cx[f], (1080 - tx) / (1080 - wk.cx[f]), ty / wk.cy[f], (1920 - ty) / (1920 - wk.cy[f]))
    return gaussian_filter1d(maximum_filter1d(z, 41) * 1.025, 15)


Z_NEED = _zoom_needed()
# after the stretch the zoom follows the need's smooth envelope, not the need itself (which breathes with every
# sideways drift of the hand and would pump the picture during the rush)
_env = gaussian_filter1d(maximum_filter1d(Z_NEED, 301), 45)
Z_AFTER = np.array([lerp(Z_HOLD_END, max(Z_HOLD_END, _env[f]), ease((f - F_HOLD1) / 140.0)) for f in range(wk.N)])


# ---------- sources ----------
class ProxySource:
    """Half-size SDR copy, read forwards (for stills and tests)."""
    scale = 1.0

    def __init__(self):
        self.cap = cv2.VideoCapture(PROXY); self.pos = -1; self.cur = None

    def get(self, f):
        if f < self.pos:
            self.cap.set(cv2.CAP_PROP_POS_FRAMES, 0); self.pos = -1
        while self.pos < f:
            ok, im = self.cap.read()
            if not ok:
                break
            self.cur = im; self.pos += 1
        return self.cur, None


class FullSource:
    """The 4K HLG original through the shared LUT, read forwards."""
    scale = 2.0

    def __init__(self):
        vf = "scale=iw:ih:in_color_matrix=bt2020,format=rgb48le,lut3d=%s,format=bgr24" % LUT
        self.p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", SRC, "-map", "0:v:0", "-vf", vf, "-f", "rawvideo", "-pix_fmt", "bgr24", "-"],
                                  stdout=subprocess.PIPE, bufsize=2160 * 3840 * 3 * 2)
        self.n = 2160 * 3840 * 3; self.pos = -1; self.cur = None; self.half = None

    def get(self, f):
        while self.pos < f:
            b = self.p.stdout.read(self.n)
            if len(b) < self.n:
                break
            if self.pos + 1 == f:
                self.cur = np.frombuffer(b, np.uint8).reshape(3840, 2160, 3); self.half = None
            self.pos += 1
        return self.cur, self

    def halved(self):
        if self.half is None:
            self.half = cv2.resize(self.cur, (1080, 1920), interpolation=cv2.INTER_AREA)
        return self.half


def dewalk_gain(f):
    """No parallax correction at the front door: he is hardly moving yet, and the door frame is so near that the
    correction bent its iron bars. It comes in once the crash zoom has pushed the door out of the picture."""
    return ease((f - F_DOOR) / 60.0)


def warp(src, f, tau):
    """Source frame f as the film shows it at time tau (float32 BGR, OW x OH)."""
    img, full = src.get(f)
    z = zoom_at(f, tau)
    mx, my = wk.maps(f, z, target_at(f), OW // 2, OH // 2, gain=dewalk_gain(f), src_scale=1.0)
    mx = cv2.resize(mx, (OW, OH), interpolation=cv2.INTER_LINEAR); my = cv2.resize(my, (OW, OH), interpolation=cv2.INTER_LINEAR)
    if full is not None:
        if z < 1.45:                       # the 4K frame is about to be halved anyway: average it first, no shimmer
            img = full.halved()
        else:
            mx = mx * 2.0; my = my * 2.0
    return cv2.remap(img, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT).astype(np.float32)


def samples(tau):
    """Which source frames make this output frame: [(frame, time, weight)]. Shutter open 80 % of the frame."""
    f0 = float(FMAP(clamp(tau, 0, T_OUT))); f1 = float(FMAP(clamp(tau + 0.8 / FPS, 0, T_OUT)))
    span = f1 - f0
    if T_NOTE - 1.0 / FPS <= tau < T_NOTE + CRASH:                       # the crash zoom blurs by zoom, not by travel
        n = 8
        return [(int(round(float(FMAP(tau + 0.8 / FPS * j / n)))), tau + 0.8 / FPS * j / n, 1.0 / n) for j in range(n)]
    if span < 1.2:                                                       # slow motion: one in-between frame (see between())
        fa = int(math.floor(f0)); w = f0 - fa
        return [(fa, tau, 1 - w), (fa + 1, tau, w)] if 0.02 < w < 0.98 else [(fa + (w >= 0.98), tau, 1.0)]
    n = int(min(18, math.ceil(span) + 1))
    fs = sorted(set(int(round(x)) for x in np.linspace(f0, f1, n)))
    return [(f, tau + 0.8 / FPS * (f - f0) / max(span, 1e-6), 1.0 / len(fs)) for f in fs]


# ---------- look ----------
def _grade_lut():
    x = np.arange(256) / 255.0
    sc = x - 0.030 * np.sin(2 * np.pi * x)                               # a little contrast; nothing gets darker overall
    r = np.clip(sc * 1.030 + 0.006, 0, 1); g = np.clip(sc * 1.005 + 0.004, 0, 1); b = np.clip(sc * 0.955 + 0.004, 0, 1)   # warm
    return (np.stack([b, g, r], -1) * 255).astype(np.float32).reshape(256, 1, 3)


GRADE = _grade_lut()


def grade(img):
    out = cv2.LUT(np.clip(img, 0, 255).astype(np.uint8), GRADE.astype(np.uint8)).astype(np.float32)
    m = out.mean(axis=2, keepdims=True)
    return m + (out - m) * 1.14                                          # the reds and greens of the tree


@functools.lru_cache(maxsize=1)
def _twinkle_seed():
    rs = np.random.RandomState(1225)
    return rs.uniform(0, 2 * np.pi, (60, 34)).astype(np.float32), rs.uniform(0.7, 1.9, (60, 34)).astype(np.float32)


def bloom(img, tau, f):
    """The tree's own fairy lights, a little brighter: only SMALL bright points inside the tree get a warm halo that
    breathes. (First try lit every ornament and washed the tree out.)"""
    g = ease((tau - T_LAND + 0.2) / 1.6)
    if g <= 0:
        return img
    fi = int(clamp(f, 0, wk.N - 1))
    z = zoom_at(f, tau); tx, ty = target_at(f)
    hh = wk.hh[fi] * z; hw = hh * 0.62
    sm = cv2.resize(img, (OW // 2, OH // 2), interpolation=cv2.INTER_AREA)
    lum = sm.max(axis=2)
    hp = lum - cv2.GaussianBlur(lum, (0, 0), 3)
    ys, xs = np.mgrid[0:OH // 2, 0:OW // 2].astype(np.float32)
    inside = np.sqrt(((xs * 2 - tx) / hw) ** 2 + ((ys * 2 - ty) / (hh * 1.02)) ** 2) < 1.0
    cand = ((hp > 26) & (lum > 180) & inside).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(cand, 8)
    small = st[:, cv2.CC_STAT_AREA] <= max(14, int((hh / 55.0) ** 2))        # a light, not an ornament
    small[0] = False
    pts = small[lab].astype(np.float32) * np.clip((hp - 26) / 40.0, 0, 1)
    ph, rate = _twinkle_seed()
    tw = 0.55 + 0.45 * np.sin(2 * np.pi * rate * tau + ph)
    pts = pts * cv2.resize(tw, (OW // 2, OH // 2), interpolation=cv2.INTER_CUBIC)
    glow = cv2.GaussianBlur(pts, (0, 0), 2.2) * 1.1 + cv2.GaussianBlur(pts, (0, 0), 8) * 1.5
    glow = cv2.resize(glow, (OW, OH), interpolation=cv2.INTER_LINEAR)[..., None]
    return img + g * glow * np.float32([90, 165, 240])                  # warm white, BGR


# ---------- words ----------
F_SONG = ("/System/Library/Fonts/Supplemental/Songti.ttc", 0)            # Songti SC Black
F_SCRIPT = ("/System/Library/Fonts/Supplemental/SnellRoundhand.ttc", 2)  # Snell Roundhand Black
F_CAPS = ("/System/Library/Fonts/Supplemental/Baskerville.ttc", 4)       # Baskerville SemiBold
F_MONO = ("/System/Library/Fonts/Menlo.ttc", 1)
RED = (178, 24, 30); GREEN = (22, 84, 48); CREAM = (255, 248, 232); INK = (30, 22, 14)


@functools.lru_cache(maxsize=64)
def sprite(text, font, size, rgb, tracking=0, halo=CREAM, spread=10, strength=0.85):
    """Text -> premultiplied float BGRA with a soft halo behind it (light behind dark words on the pale wall,
    dark behind light words on the floor). No plate: the picture stays bright."""
    f = ImageFont.truetype(font[0], size, index=font[1])
    pad = 4 * spread + 12
    w = int(sum(f.getlength(ch) + tracking for ch in text)) + 2 * pad
    asc, dsc = f.getmetrics()
    h = asc + dsc + 2 * pad
    im = Image.new("L", (w, h), 0); d = ImageDraw.Draw(im)
    x = pad
    for ch in text:
        d.text((x, pad + asc), ch, font=f, fill=255, anchor="ls"); x += f.getlength(ch) + tracking
    a = np.asarray(im).astype(np.float32) / 255.0
    sh = np.clip(cv2.GaussianBlur(a, (0, 0), spread) * 1.9 + cv2.GaussianBlur(a, (0, 0), spread * 0.3) * 1.0, 0, 1) * strength
    out = np.zeros((h, w, 4), np.float32)
    for c, (hc, col) in enumerate(zip(halo[::-1], rgb[::-1])):
        out[..., c] = col * a + hc * sh * (1 - a)
    out[..., 3] = a + sh * (1 - a)
    return out


def put(img, spr, cx, cy, alpha=1.0):
    if alpha <= 0.003:
        return
    h, w = spr.shape[:2]
    x, y = int(round(cx - w / 2)), int(round(cy - h / 2))
    x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + w, OW), min(y + h, OH)
    if x1 <= x0 or y1 <= y0:
        return
    s = spr[y0 - y:y1 - y, x0 - x:x1 - x]
    a = s[..., 3:4] * alpha
    img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - a) + s[..., :3] * alpha


TITLE_Y = 205                              # centre of the greeting, in the wall above the tree


def title(img, tau, lang):
    a = ease((tau - T_TITLE) / 0.9)
    if a <= 0:
        return img
    rise = (1 - a) * 18
    a2 = ease((tau - T_TITLE - 0.7) / 0.9)
    if lang == "zh":
        put(img, sprite("圣诞快乐", F_SONG, 176, RED, tracking=20, spread=12), OW / 2 + 10, TITLE_Y + rise, a)
        put(img, sprite("MERRY CHRISTMAS · 2026", F_CAPS, 40, GREEN, tracking=10, spread=7), OW / 2 + 5, TITLE_Y + 140, a2)
    else:
        put(img, sprite("Merry Christmas", F_SCRIPT, 114, RED, tracking=0, spread=12), OW / 2, TITLE_Y + 8 + rise, a)   # 880 px wide: the script face runs long
        put(img, sprite("2026", F_CAPS, 46, GREEN, tracking=18, spread=7), OW / 2 + 9, TITLE_Y + 140, a2)
    a3 = ease((tau - T_TITLE - 1.6) / 0.8) * 0.9
    put(img, sprite("Music: “Wish Background” Kevin MacLeod (incompetech.com) · CC BY 4.0", F_MONO, 19, CREAM, halo=INK, spread=4, strength=0.8), OW / 2, OH - 92, a3)
    return img


_DIS = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)


def between(a, b, w):
    """The picture a fraction w of the way from frame a to frame b, moved along its own motion (a cross-fade of two
    frames 1/60 s apart shows double edges once the film runs slower than half speed)."""
    ga = cv2.cvtColor(cv2.resize(a, (OW // 2, OH // 2), interpolation=cv2.INTER_AREA).astype(np.uint8), cv2.COLOR_BGR2GRAY)
    gb = cv2.cvtColor(cv2.resize(b, (OW // 2, OH // 2), interpolation=cv2.INTER_AREA).astype(np.uint8), cv2.COLOR_BGR2GRAY)
    fl = cv2.resize(_DIS.calc(ga, gb, None), (OW, OH), interpolation=cv2.INTER_LINEAR) * 2.0
    ys, xs = np.mgrid[0:OH, 0:OW].astype(np.float32)
    ia = cv2.remap(a, xs - w * fl[..., 0], ys - w * fl[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    ib = cv2.remap(b, xs + (1 - w) * fl[..., 0], ys + (1 - w) * fl[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    return ia * (1 - w) + ib * w


def render(src, tau, lang=None):
    acc = None; flast = 0
    sm = samples(tau)
    if len(sm) == 2 and sm[1][0] == sm[0][0] + 1 and abs(sm[0][2] + sm[1][2] - 1) < 1e-6 and tau > T_LAND:
        a = warp(src, sm[0][0], tau).copy(); b = warp(src, sm[1][0], tau)
        acc = between(a, b, sm[1][2]); flast = sm[1][0]; sm = []
    for f, t, w in sm:
        fr = warp(src, f, t) * w
        acc = fr if acc is None else acc + fr
        flast = f
    img = grade(acc)
    img = bloom(img, tau, flast)
    fade = ease((T_OUT - tau) / 0.5)                                     # out with the last of the music
    base = img
    outs = []
    for lg in ([lang] if lang else ["zh", "en"]):
        o = title(base.copy(), tau, lg)
        outs.append(np.clip(o * fade, 0, 255).astype(np.uint8))
    return outs if lang is None else outs[0]


# ---------- sound ----------
SR = 48000


def _noise_sweep(dur, f0, f1, seed, shape="rise"):
    """Filtered noise whose band sweeps f0 -> f1: a whoosh (drawn sound, like the UI sounds of the other films)."""
    rs = np.random.RandomState(seed)
    n = int(SR * dur)
    x = rs.uniform(-1, 1, n)
    t = np.arange(n) / n
    fc = f0 * (f1 / f0) ** t
    y = np.zeros(n); lp = 0.0; bp = 0.0
    for i in range(n):                                                   # state-variable band-pass, swept
        g = 2 * math.sin(math.pi * min(fc[i], SR / 6.5) / SR)
        lp += g * bp; hp = x[i] - lp - 0.9 * bp; bp += g * hp; y[i] = bp
    env = np.sin(np.pi * t ** (1.8 if shape == "rise" else 0.6)) ** 1.5
    return y * env / (np.abs(y * env).max() + 1e-9)


def build_audio(out):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-t", str(T_OUT + 0.5), "-i", MUSIC, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    m = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
    n = int(SR * T_OUT)
    m = np.vstack([m, np.zeros((max(0, n - len(m)), 2))])[:n]
    t = np.arange(n) / SR
    fade = np.clip((T_OUT - 0.05 - t) / (T_OUT - 0.05 - T_LAST), 0, 1) ** 1.5      # the piece is cut here: out on the bar
    m *= fade[:, None]
    fx = np.zeros((n, 2))

    def add(t0, x, gain, pan=0.0):
        i = int(t0 * SR)
        if i < 0:
            x = x[-i:]; i = 0
        k = min(len(x), n - i)
        if k > 0:
            fx[i:i + k, 0] += x[:k] * gain * (1 - 0.5 * max(pan, 0)); fx[i:i + k, 1] += x[:k] * gain * (1 + 0.5 * min(pan, 0))

    add(T_NOTE - 0.22, _noise_sweep(0.55, 500, 5200, 1, "fall"), 0.10)                 # the crash zoom
    add(T_RUSH - 0.10, _noise_sweep(T_LAND - T_RUSH + 0.25, 180, 6500, 2, "rise"), 0.16)   # the rush, rising into the landing
    y = m + fx
    import wave
    pcm = (np.clip(y, -1, 1) * 32767).astype(np.int16)
    with wave.open(out, "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes())
    print(out)


# ---------- commands ----------
def encoder(path):
    return subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "%dx%d" % (OW, OH), "-r", str(FPS), "-i", "-",
                             "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "16",
                             "-x264-params", "colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv",
                             "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv", path], stdin=subprocess.PIPE)


def cmd_video():
    src = FullSource()
    enc = {lg: encoder(os.path.join(WORK, "film_%s.mp4" % lg)) for lg in ("zh", "en")}
    for k in range(NFRAMES):
        zh, en = render(src, k / FPS)
        enc["zh"].stdin.write(zh.tobytes()); enc["en"].stdin.write(en.tobytes())
        if k % 30 == 0:
            print("t=%.0f / %.0f  source frame %d" % (k / FPS, T_OUT, int(FMAP(k / FPS))), flush=True)
    for e in enc.values():
        e.stdin.close(); e.wait()
    print("done")


def cmd_mux(lang, out):
    import re
    v = os.path.join(WORK, "film_%s.mp4" % lang); a = os.path.join(WORK, "audio.wav")
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", a, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    i_now = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])
    gain = -16.0 - i_now                    # music, not speech: -16 LUFS like the piano line, so the limiter barely works
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", v, "-i", a, "-c:v", "copy",
                    "-af", "volume=%.2fdB,alimiter=limit=0.8:attack=2:release=80:level=disabled" % gain,
                    "-ar", "48000", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", "-shortest", out], check=True)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    print(out, "| was %.1f LUFS, gain %+.1f dB | now I = %s LUFS, true peak = %s dBFS" % (
        i_now, gain, re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1], re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1]))


if __name__ == "__main__":
    c = sys.argv[1] if len(sys.argv) > 1 else ""
    if c == "still":
        tau = float(sys.argv[2])
        out = sys.argv[3] if len(sys.argv) > 3 else os.path.join(WORK, "look", "film_%05.2f.jpg" % tau)
        cv2.imwrite(out, render(ProxySource(), tau, os.environ.get("XMAS_LANG", "zh")), [cv2.IMWRITE_JPEG_QUALITY, 92]); print(out)
    elif c == "video":
        cmd_video()
    elif c == "audio":
        build_audio(os.path.join(WORK, "audio.wav"))
    elif c == "mux":
        cmd_mux(sys.argv[2], sys.argv[3])
    else:
        print(__doc__)
