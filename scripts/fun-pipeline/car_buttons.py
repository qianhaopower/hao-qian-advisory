#!/usr/bin/env python3
"""Fun line, film 4 — "I just want to move a box forward" (2026-12-10, for LinkedIn).

Hao rented a car (a Nissan) and sent two photos: the dashboard from the driver's seat (IMG_4227) and
his face afterwards (IMG_4228). Brief: count every button — and every light and readout that only
talks at you — circle them, then his face; the point is "I just want to move a box forward".

Every circle below was placed by hand on the full-resolution photo (4032×3024, coordinates read off
gridded crops); the counters on screen are len() of these lists, so the number is the circles drawn.
Only what the photo shows is counted (no overhead console, no seat controls, nothing behind the wheel).

  /usr/bin/python3 scripts/fun-pipeline/car_buttons.py still <t> [out.png]
  /usr/bin/python3 scripts/fun-pipeline/car_buttons.py film  <out.mp4>

Work dir ~/Movies/Fun-videos/car-buttons/ (src/dash.png, src/face_up.jpg, music/).
Music: "Monkeys Spinning Monkeys", Kevin MacLeod (incompetech.com), CC BY 4.0 — credited on the last frame.
"""
import os, sys, math, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.expanduser("~/Movies/Fun-videos/car-buttons")
W, H, FPS, SR = 1080, 1350, 30, 48000
FB = "/System/Library/Fonts/Supplemental/Arial Black.ttf"
FR = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
RED, YEL, GRN, WHITE = (255, 59, 48), (255, 214, 10), (52, 199, 89), (255, 255, 255)

# ---------------------------------------------------------------- the count
# (kind, x, y, r[, tag])  T = you can press / turn / plug into it; I = it only lights up or tells you something
REGIONS = [
    ("screen", (1040, 1075, 3.4), [
        ("T", 769, 1014, 30), ("T", 1029, 948, 42), ("I", 1023, 890, 32), ("I", 1171, 887, 22),
        ("I", 1206, 895, 22), ("I", 1282, 901, 45, "a clock"), ("I", 1035, 1024, 85),
        ("T", 1312, 1045, 30), ("T", 972, 1114, 28), ("T", 1020, 1114, 28), ("T", 1089, 1114, 45),
        ("T", 1221, 1087, 55), ("I", 1045, 1163, 22), ("T", 807, 1194, 35), ("T", 922, 1198, 35),
        ("T", 1052, 1206, 40), ("T", 1181, 1213, 35), ("T", 1304, 1217, 40)]),
    ("under the screen", (1040, 1230, 3.0), [
        ("T", 661, 1179, 75), ("T", 746, 1278, 30), ("T", 815, 1282, 28), ("T", 858, 1286, 28),
        ("T", 931, 1290, 40), ("T", 1052, 1298, 50), ("T", 1171, 1305, 28), ("T", 1271, 1313, 50),
        ("T", 1367, 1317, 28), ("T", 1417, 1217, 75)]),
    ("climate", (1060, 1640, 2.8), [
        ("T", 1047, 1515, 45), ("T", 715, 1666, 95), ("T", 844, 1636, 30), ("I", 818, 1636, 14),
        ("T", 951, 1646, 30), ("T", 1061, 1657, 30), ("I", 1140, 1663, 14), ("T", 1176, 1666, 30),
        ("T", 966, 1698, 30), ("I", 1036, 1705, 14), ("T", 1073, 1710, 30), ("I", 1149, 1715, 14),
        ("T", 1183, 1721, 30), ("T", 1394, 1716, 100)]),
    ("wheel", (2290, 1660, 1.9), [
        ("T", 1707, 1675, 22), ("T", 1707, 1740, 22), ("T", 1772, 1703, 22), ("T", 1825, 1703, 30),
        ("T", 1882, 1703, 22), ("T", 1713, 1793, 30), ("T", 1800, 1793, 30), ("T", 1897, 1800, 30),
        ("T", 2776, 1705, 25), ("T", 2767, 1747, 30), ("T", 2773, 1794, 25), ("T", 2886, 1728, 32),
        ("T", 2883, 1791, 32), ("T", 2675, 1850, 30), ("T", 2774, 1857, 30), ("T", 2865, 1859, 30),
        ("T", 1640, 1486, 35), ("T", 1699, 1494, 35), ("T", 1846, 1506, 55), ("T", 2797, 1582, 45),
        ("T", 2863, 1569, 40)]),
    ("cluster", (2400, 1230, 2.2), [
        ("I", 2351, 1054, 24), ("I", 2530, 1064, 24), ("I", 2335, 1113, 40, "another clock"), ("I", 2410, 1113, 24),
        ("I", 2483, 1121, 35), ("I", 2064, 1245, 175), ("I", 2100, 1292, 20), ("I", 2042, 1343, 45),
        ("I", 2394, 1245, 75), ("I", 2266, 1341, 55), ("I", 2340, 1332, 25), ("I", 2383, 1346, 25),
        ("I", 2492, 1361, 55), ("I", 2735, 1305, 200), ("I", 2735, 1392, 45)]),
    ("wide", None, [
        ("T", 907, 1871, 55), ("T", 1082, 1884, 30), ("T", 1173, 1898, 35), ("T", 1391, 1926, 60),
        ("T", 1010, 2290, 75), ("I", 956, 2216, 18), ("I", 1045, 2208, 18), ("I", 1029, 2233, 18),
        ("I", 1008, 2255, 24), ("I", 1007, 2228, 14),
        ("T", 325, 2939, 95), ("I", 309, 2908, 16), ("I", 368, 2896, 16), ("I", 408, 2928, 16),
        ("I", 253, 2947, 16), ("I", 325, 2959, 16), ("I", 392, 2975, 16), ("I", 388, 2874, 12),
        ("T", 756, 2761, 40), ("I", 776, 2734, 14), ("T", 677, 2880, 40), ("I", 690, 2858, 14),
        ("T", 3177, 1855, 25), ("T", 3387, 1869, 22), ("T", 3288, 1996, 45), ("T", 3575, 2186, 25),
        ("T", 3660, 2183, 25), ("T", 3639, 2302, 45), ("T", 3580, 2393, 28), ("T", 3652, 2392, 28),
        ("T", 3732, 2392, 28), ("I", 3724, 2362, 14), ("T", 3635, 2577, 30), ("T", 3748, 2577, 30),
        ("T", 3668, 2767, 30), ("T", 3781, 2767, 30), ("T", 3740, 2864, 30)]),
]
WIDE = (2016, 1512, 1.0)
FINAL = (1560, 1960, 1.6)                   # the three things needed, closer
ITEMS = []                                   # flattened: dict(kind,x,y,r,tag,cam)
for name, cam, its in REGIONS:
    for it in its:
        ITEMS.append(dict(kind=it[0], x=it[1], y=it[2], r=it[3], tag=it[4] if len(it) > 4 else None,
                          cam=cam or WIDE))
N_T = sum(i["kind"] == "T" for i in ITEMS)
N_I = sum(i["kind"] == "I" for i in ITEMS)
N = len(ITEMS)
NEEDED = [("START", 1391, 1926, 70), ("D", 1010, 2290, 85), ("pedal", 1915, 2150, 0)]   # pedal = an arrow

# ---------------------------------------------------------------- the clock
T_COUNT = 2.7                                   # first circle
DT0, DT1 = 0.20, 0.022                          # gap before the first and the last circle
for k, it in enumerate(ITEMS):
    it["t"] = T_COUNT + sum(DT0 * (DT1 / DT0) ** (j / (N - 1)) for j in range(k))
T_LAST = ITEMS[-1]["t"]
T_SLAM = T_LAST + 0.45
T_FACE = T_SLAM + 1.7
T_FIN = T_FACE + 3.4
T_GREEN = [T_FIN + 0.7 + 0.55 * j for j in range(3)]
T_LINE = T_GREEN[-1] + 0.7
T_END = T_LINE + 3.2


def ease(x):
    x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)


# ---------------------------------------------------------------- pictures
_dash = None
def dash_levels():
    global _dash
    if _dash is None:
        im = cv2.cvtColor(cv2.imread(os.path.join(ROOT, "src/dash.png")), cv2.COLOR_BGR2RGB)
        lv = [im]
        for _ in range(3):
            lv.append(cv2.resize(lv[-1], (lv[-1].shape[1] // 2, lv[-1].shape[0] // 2), interpolation=cv2.INTER_AREA))
        _dash = lv
    return _dash


def cam_path():
    """Camera (cx, cy, z) per frame: follows the region of the circle being drawn, critically smoothed."""
    nf = int(math.ceil(T_END * FPS)) + 1
    out = []; cx, cy, lz = WIDE[0], WIDE[1], 0.0
    for f in range(nf):
        t = f / FPS
        if t < T_COUNT - 0.35:
            tx, ty, tz = WIDE[0], WIDE[1], 1.0 + 0.05 * t / T_COUNT
        elif t < T_SLAM:
            cur = ITEMS[0]
            for it in ITEMS:
                if it["t"] <= t + 0.35: cur = it
            tx, ty, tz = cur["cam"]
        elif t < T_FIN:
            tx, ty, tz = WIDE
        else:
            tx, ty, tz = FINAL
        a = 1 - math.exp(-1 / FPS / 0.22)
        if f == 0: cx, cy, lz = tx, ty, math.log(tz)
        cx += (tx - cx) * a; cy += (ty - cy) * a; lz += (math.log(tz) - lz) * a
        out.append((cx, cy, math.exp(lz)))
    return out


def view(cx, cy, z):
    s = W * z / 4032.0
    vw, vh = W / s, H / s
    cx = min(max(cx, vw / 2), 4032 - vw / 2) if vw < 4032 else 2016
    cy = min(max(cy, vh / 2), 3024 - vh / 2) if vh < 3024 else 1512
    return cx, cy, s


def render_dash(cx, cy, s):
    lv = dash_levels(); k = 0
    while k < 3 and s * (2 ** (k + 1)) <= 1.0: k += 1
    src = lv[k]; sk = s * (2 ** k)
    M = np.float32([[sk, 0, W / 2 - sk * cx / 2 ** k], [0, sk, H / 2 - sk * cy / 2 ** k]])
    return cv2.warpAffine(src, M, (W, H), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0))


def to_screen(x, y, cx, cy, s):
    return W / 2 + (x - cx) * s, H / 2 + (y - cy) * s


_fonts = {}
def font(p, n):
    if (p, n) not in _fonts: _fonts[(p, n)] = ImageFont.truetype(p, n)
    return _fonts[(p, n)]


def ring(img, x, y, r, col, th, alpha=1.0):
    over = img.copy()
    cv2.circle(over, (int(x * 4), int(y * 4)), int(r * 4), (0, 0, 0), th + 4, cv2.LINE_AA, shift=2)
    cv2.circle(over, (int(x * 4), int(y * 4)), int(r * 4), col, th, cv2.LINE_AA, shift=2)
    if alpha >= 1: img[:] = over
    else: cv2.addWeighted(over, alpha, img, 1 - alpha, 0, dst=img)


def text_c(d, xy, s, f, fill, anchor="mm", stroke=0):
    d.text(xy, s, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0))


def band(img, y0, y1, a):
    img[y0:y1] = (img[y0:y1].astype(np.float32) * (1 - a)).astype(np.uint8)


def counters(d, nt, ni, a=1.0):
    c = lambda col: tuple(int(v * a) for v in col)
    text_c(d, (W * 0.27, 1150), str(nt), font(FB, 92), c(RED))
    text_c(d, (W * 0.27, 1232), "to press, turn", font(FR, 30), c(WHITE))
    text_c(d, (W * 0.27, 1270), "or plug into", font(FR, 30), c(WHITE))
    text_c(d, (W * 0.73, 1150), str(ni), font(FB, 92), c(YEL))
    text_c(d, (W * 0.73, 1232), "lighting up", font(FR, 30), c(WHITE))
    text_c(d, (W * 0.73, 1270), "or telling me things", font(FR, 30), c(WHITE))


def tag(d, x, y, s, col):
    f = font(FB, 30); tw = d.textlength(s, font=f)
    x0 = min(max(x + 18, 20), W - tw - 44); y0 = y - 78
    d.rounded_rectangle([x0, y0, x0 + tw + 28, y0 + 50], radius=6, fill=col)
    d.text((x0 + 14, y0 + 25), s, font=f, fill=(0, 0, 0) if col == YEL else WHITE, anchor="lm")


def frame_dash(t, cam, circles_alpha=1.0):
    cx, cy, s = view(*cam)
    img = render_dash(cx, cy, s)
    if t >= T_FIN:                                     # the finale dims the dashboard a little
        img = (img.astype(np.float32) * (1 - 0.25 * ease((t - T_FIN) / 0.6))).astype(np.uint8)
    for it in ITEMS:
        if t < it["t"]: continue
        u = (t - it["t"]) / 0.14
        k = 1 + 0.7 * (1 - ease(u))
        x, y = to_screen(it["x"], it["y"], cx, cy, s)
        r = max(it["r"] * s, 11) * k
        th = 4 if it["kind"] == "T" else 3
        if s > 0.45: th += 2
        ring(img, x, y, r, RED if it["kind"] == "T" else YEL, th, min(1.0, ease(u * 2)) * circles_alpha)
    return img, (cx, cy, s)


def render(t, cam):
    if T_FACE <= t < T_FIN:
        return render_face(t)
    calpha = 1.0
    if t >= T_FIN: calpha = 1 - 0.85 * ease((t - T_FIN) / 0.6)
    img, (cx, cy, s) = frame_dash(t, cam, calpha)
    # dark bands top / bottom for words
    band(img, 0, 255, 0.82); band(img, 1085, H, 0.82)
    if T_FIN <= t:                                   # green: what moving a box forward takes
        for j, (nm, x, y, r) in enumerate(NEEDED):
            if t < T_GREEN[j]: continue
            u = (t - T_GREEN[j]) / 0.18; k = 1 + 0.6 * (1 - ease(u))
            sx, sy = to_screen(x, y, cx, cy, s)
            if r: ring(img, sx, sy, r * s * k, GRN, 8)
    pil = Image.fromarray(img); d = ImageDraw.Draw(pil)
    if t < T_COUNT - 0.1:
        a1 = ease((t - 0.2) / 0.3); a2 = ease((t - 1.0) / 0.3)
        text_c(d, (W / 2, 58), "Rented a car.", font(FR, 40), tuple(int(215 * a1) for _ in range(3)))
        text_c(d, (W / 2, 135), "I just want to move", font(FB, 52), tuple(int(255 * a2) for _ in range(3)))
        text_c(d, (W / 2, 202), "a box forward.", font(FB, 52), tuple(int(255 * a2) for _ in range(3)))
    elif t < T_SLAM:
        nt = sum(1 for it in ITEMS if it["t"] <= t and it["kind"] == "T")
        ni = sum(1 for it in ITEMS if it["t"] <= t and it["kind"] == "I")
        text_c(d, (W / 2, 128), "So I counted.", font(FB, 56), WHITE)
        counters(d, nt, ni)
        for it in ITEMS:
            if it["tag"] and it["t"] <= t < it["t"] + 1.6:
                x, y = to_screen(it["x"], it["y"], cx, cy, s)
                tag(d, x, y, it["tag"], YEL)
    elif t < T_FACE:
        text_c(d, (W / 2, 128), "So I counted.", font(FB, 56), WHITE)
        counters(d, N_T, N_I, 0.55)
        u = (t - T_SLAM) / 0.16; k = 1 + 1.2 * (1 - ease(u))
        f = font(FB, int(300 * k))
        text_c(d, (W / 2, H / 2 - 40), str(N), f, WHITE, stroke=10)
        text_c(d, (W / 2, H / 2 + 140), "things. One dashboard.", font(FB, 46), WHITE, stroke=6)
    else:
        text_c(d, (W / 2, 128), "To move the box forward:", font(FB, 50), WHITE)
        for j, (nm, x, y, r) in enumerate(NEEDED):
            if t < T_GREEN[j]: continue
            sx, sy = to_screen(x, y, cx, cy, s)
            a = ease((t - T_GREEN[j]) / 0.2)
            if r:
                text_c(d, (sx, sy - r * s - 34), nm, font(FB, 36), tuple(int(v * a) for v in GRN), stroke=4)
            else:                                       # the pedal is under his shoe: an arrow
                ax0, ay0 = sx + 150, sy - 170
                d.line([(ax0, ay0), (sx + 18, sy - 22)], fill=GRN, width=10)
                d.polygon([(sx + 6, sy - 8), (sx + 50, sy - 22), (sx + 22, sy - 50)], fill=GRN)
                text_c(d, (ax0 + 10, ay0 - 30), "pedal", font(FB, 36), tuple(int(v * a) for v in GRN), stroke=4)
        if t >= T_LINE:
            a = ease((t - T_LINE) / 0.25)
            text_c(d, (W / 2, 1165), f"{N} things.", font(FB, 64), tuple(int(255 * a) for _ in range(3)))
            text_c(d, (W / 2, 1245), "I needed 3.", font(FB, 64), tuple(int(v * a) for v in GRN))
        if t >= T_LINE + 0.8:
            text_c(d, (W / 2, 1322), 'Music: "Monkeys Spinning Monkeys" — Kevin MacLeod (incompetech.com), CC BY 4.0',
                   font(FR, 19), (150, 150, 150))
    return np.asarray(pil)


_face = None
def render_face(t):
    global _face
    if _face is None:
        _face = np.asarray(Image.open(os.path.join(ROOT, "src/face_up.jpg")).convert("RGB"))
    fh, fw = _face.shape[:2]                             # 2316 × 3088, portrait
    u = (t - T_FACE) / (T_FIN - T_FACE)
    z = 1.0 + 0.10 * ease(u)                             # a slow push towards the face
    s = max(W / fw, H / fh) * z
    cx, cy = fw * 0.47, fh * 0.40
    cx = min(max(cx, W / s / 2), fw - W / s / 2); cy = min(max(cy, H / s / 2), fh - H / s / 2)
    M = np.float32([[s, 0, W / 2 - s * cx], [0, s, H / 2 - s * cy]])
    img = cv2.warpAffine(_face, M, (W, H), flags=cv2.INTER_AREA, borderValue=(0, 0, 0))
    if t - T_FACE >= 0.9:
        pil = Image.fromarray(img); d = ImageDraw.Draw(pil)
        a = ease((t - T_FACE - 0.9) / 0.2)
        # one more dashboard warning light, this one for the driver: amber, blinks three times with the chime
        u = t - T_FACE - 0.9
        on = u >= 0.75 or (u % 0.25) < 0.16
        AMB = (255, 176, 0)
        x0, y0, x1, y1 = 90, 1095, W - 90, 1255
        d.rounded_rectangle([x0, y0, x1, y1], radius=16, fill=(12, 12, 12), outline=AMB if on else (60, 60, 60), width=4)
        col = AMB if on else (70, 55, 20)
        tx, ty = x0 + 95, (y0 + y1) / 2                     # warning triangle with "!"
        d.polygon([(tx, ty - 52), (tx + 58, ty + 46), (tx - 58, ty + 46)], fill=col)
        text_c(d, (tx, ty + 12), "!", font(FB, 62), (12, 12, 12))
        f = font(FB, 60)
        d.text((tx + 84, ty), "DRIVER OVERLOAD", font=f, fill=col, anchor="lm")
        img = np.asarray(pil)
    return img


# ---------------------------------------------------------------- sound
def synth():
    n = int(T_END * SR) + SR
    out = np.zeros(n, np.float32)
    def put(t, x, g=1.0):
        i = int(t * SR); j = min(n, i + len(x)); out[i:j] += g * x[: j - i]
    tt = lambda d: np.arange(int(d * SR)) / SR
    for k, it in enumerate(ITEMS):                       # a click per circle, rising as it speeds up
        f = (1900 if it["kind"] == "T" else 1250) * (1 + 0.5 * k / N)
        x = tt(0.03); w = np.sin(2 * np.pi * f * x) * np.exp(-x / 0.008)
        w += 0.3 * np.random.RandomState(k).randn(len(x)) * np.exp(-x / 0.002)
        put(it["t"], w.astype(np.float32), 0.32)
    x = tt(0.9); boom = np.sin(2 * np.pi * (55 + 40 * np.exp(-x / 0.05)) * x) * np.exp(-x / 0.25)
    boom += 0.4 * np.random.RandomState(1).randn(len(x)) * np.exp(-x / 0.03)
    put(T_SLAM, boom.astype(np.float32), 0.9)
    for j in range(3):                                   # the car's warning chime, with the blinking light
        x = tt(0.16); w = np.sin(2 * np.pi * 1046 * x) * np.exp(-x / 0.07) * np.minimum(1, x / 0.004)
        put(T_FACE + 0.9 + 0.25 * j, w.astype(np.float32), 0.45)
    for j, f in enumerate((784, 988, 1175)):             # three dings for the three things needed
        x = tt(1.2); w = (np.sin(2 * np.pi * f * x) + 0.4 * np.sin(2 * np.pi * 2 * f * x)) * np.exp(-x / 0.35)
        put(T_GREEN[j], w.astype(np.float32), 0.4)
    # music: under the intro and the count, gone on the face, back for the finale
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(ROOT, "music/Monkeys_Spinning_Monkeys.mp3"),
                          "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True).stdout
    m = np.frombuffer(raw, np.float32).copy()
    m = m[: n] if len(m) >= n else np.pad(m, (0, n - len(m)))
    tm = np.arange(n) / SR
    g = np.ones(n, np.float32) * 0.35
    g *= np.clip((T_FACE - tm) / 0.04, 0, 1) + np.clip((tm - T_FIN) / 0.4, 0, 1)
    g *= np.clip((T_END - tm) / 1.2, 0, 1)
    out += m * g
    return out[: int(T_END * SR)]


def film(dst):
    cams = cam_path(); nf = int(T_END * FPS)
    tmpv = dst + ".v.mp4"; tmpa = dst + ".a.wav"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "17",
                          "-pix_fmt", "yuv420p", tmpv], stdin=subprocess.PIPE)
    for f in range(nf):
        p.stdin.write(np.ascontiguousarray(render(f / FPS, cams[f])).tobytes())
    p.stdin.close(); p.wait()
    a = synth()
    import wave
    with wave.open(tmpa, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)    # stereo here, so the measured loudness is the posted one
        mono = (np.clip(a / max(1e-6, np.abs(a).max()) * 0.9, -1, 1) * 32767).astype(np.int16)
        w.writeframes(np.repeat(mono, 2).tobytes())
    # two-pass loudnorm, linear: measure first, then one gain to −14 LUFS with a −1.5 dBTP ceiling
    import json
    meas = subprocess.run(["ffmpeg", "-nostats", "-i", tmpa, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                           "-f", "null", "-"], capture_output=True, text=True).stderr
    m = json.loads(meas[meas.rindex("{"):meas.rindex("}") + 1])
    ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
          f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmpv, "-i", tmpa, "-c:v", "copy",
                    "-af", ln, "-ar", "48000", "-ac", "2", "-c:a", "aac", "-b:a", "256k",
                    "-movflags", "+faststart", "-shortest", dst], check=True)
    os.remove(tmpv); os.remove(tmpa)


if __name__ == "__main__":
    print(f"circles: {N_T} to touch + {N_I} that only talk = {N}; count {T_COUNT:.2f}–{T_LAST:.2f}s, "
          f"slam {T_SLAM:.2f}, face {T_FACE:.2f}, finale {T_FIN:.2f}, end {T_END:.2f}")
    if sys.argv[1] == "still":
        t = float(sys.argv[2]); cams = cam_path()
        out = sys.argv[3] if len(sys.argv) > 3 else os.path.join(ROOT, f"check/t{t:05.2f}.png")
        Image.fromarray(render(t, cams[min(len(cams) - 1, int(t * FPS))])).save(out); print(out)
    elif sys.argv[1] == "film":
        film(sys.argv[2])
