#!/usr/bin/env python3
"""FI Ep51 鸡肉别洗 — the UV scene (Hao: 「用那种法医现场…闪着荧光的小点儿到处溅，紫外灯一照，整个荧光小点儿都亮了」).

A top-down kitchen: a raw chicken under the tap, droplets fly out and dry to nothing; the light goes off, a UV
lamp finds the cutting board, then the stove, then the whole bench lights up; food that will not be cooked
lands on the board. A drawing of what he says (示意动画), no numbers.

  venv-jy python make_chicken_uv.py [episode dir]     ->  ~/Movies/FI-videos/assets/inserts/ck_uv.mp4 (1000×900, 30 fps)
                                                           + <dir>/work/ck_uv_beats.json (scene start / hold for fx_v3.json)
Beat times are read from the episode's captions (work/captions_kara.json), so a re-cut re-times the scene.
--stills t1,t2 (scene seconds) writes PNGs next to the film for QA instead of the film.
"""
import json, math, os, random, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

EP = os.path.expanduser(next((a for a in sys.argv[1:] if not a.startswith("--") and "," not in a and not a.replace(".", "").isdigit()), "~/Movies/FI-videos/chicken"))
OUT = os.path.expanduser("~/Movies/FI-videos/assets/inserts"); os.makedirs(OUT, exist_ok=True)
FH = os.path.expanduser("~/Video Studio/work/fonts/SourceHanSansSC-Heavy.otf")
W, H, FPS, S = 1000, 900, 30, 2
INK = (31, 29, 26)

CAPS = json.load(open(f"{EP}/work/captions_kara.json"))
def cap(match):
    return next(c["start"] for c in CAPS if match in c["text"].replace("\n", ""))
tA = cap("因为水其实对细菌")          # tap running, nothing dies
tB = cap("但是你洗的过程中")          # droplets fly
tC = cap("可能会溅到你的案板上")      # UV: the board
tD = cap("可能会溅到你的灶台上")      # UV: the stove
tE = cap("那以后你这个案板")          # the whole bench
tF = cap("不会去加热的食材")          # food that is not cooked lands on the board
tG = cap("这就会造成了感染的风险")    # warning
tNEXT = cap("其实还有一个学术名词")
T0 = round(tA - 0.05, 3); T1 = round(tNEXT + 0.45, 3)      # the scene covers the cut seam at the head of both sentences
OFF = tC - 0.55                                             # lights off
WATER_OFF = OFF - 0.25

random.seed(51)
O = (230, 410)                      # the chicken
BOARD = (470, 360, 700, 720); STOVE = (735, 180, 970, 640)
SALAD_C = (600, 600)

def font(sz): return ImageFont.truetype(FH, sz * S)

def sc(v): return tuple(int(round(x * S)) for x in v)

def kitchen():
    im = Image.new("RGB", (W * S, H * S), (233, 228, 218)); d = ImageDraw.Draw(im)
    R = lambda box, r, fill, outline=INK, w=5: d.rounded_rectangle(sc(box), r * S, fill=fill, outline=outline, width=w * S)
    E = lambda box, fill, outline=INK, w=5: d.ellipse(sc(box), fill=fill, outline=outline, width=w * S)
    d.rectangle(sc((0, 0, W, 72)), fill=(246, 244, 239))                        # wall tiles
    for x in range(0, W, 125): d.line(sc((x, 0, x, 72)), fill=(222, 217, 207), width=2 * S)
    d.line(sc((0, 72, W, 72)), fill=INK, width=4 * S)
    # sink
    R((40, 130, 420, 690), 34, (203, 208, 213)); R((66, 156, 394, 664), 26, (170, 178, 186), w=4)
    E((208, 560, 252, 604), (96, 102, 110), w=4)
    for a in range(0, 360, 60):
        d.line(sc((230 + 8 * math.cos(math.radians(a)), 582 + 8 * math.sin(math.radians(a)), 230 + 17 * math.cos(math.radians(a)), 582 + 17 * math.sin(math.radians(a)))), fill=(60, 64, 70), width=2 * S)
    # the chicken (whole, raw, seen from above)
    skin, shade = (247, 211, 193), (232, 186, 168)
    E((176, 300, 214, 352), skin); E((246, 300, 284, 352), skin)                # wing tips
    E((118, 372, 176, 452), skin); E((284, 372, 342, 452), skin)                # wings
    E((150, 322, 310, 500), skin)                                               # body
    d.arc(sc((176, 346, 284, 470)), 200, 340, fill=shade, width=4 * S)
    d.line(sc((230, 350, 230, 470)), fill=shade, width=3 * S)
    for sx in (-1, 1):                                                          # drumsticks
        cx = 230 + sx * 44
        leg = Image.new("RGBA", (120 * S, 170 * S), (0, 0, 0, 0)); ld = ImageDraw.Draw(leg)
        ld.ellipse(sc((22, 10, 98, 118)), fill=skin, outline=INK, width=5 * S)
        ld.rounded_rectangle(sc((50, 104, 70, 150)), 8 * S, fill=(250, 240, 228), outline=INK, width=4 * S)
        ld.ellipse(sc((42, 140, 62, 162)), fill=(250, 240, 228), outline=INK, width=4 * S); ld.ellipse(sc((58, 140, 78, 162)), fill=(250, 240, 228), outline=INK, width=4 * S)
        leg = leg.rotate(-sx * 24, resample=Image.BICUBIC, expand=True)
        im.paste(leg, (int(cx * S - leg.width / 2), int(506 * S - leg.height / 2)), leg)
    # tap
    R((204, 40, 256, 120), 12, (188, 194, 200)); R((216, 96, 244, 282), 13, (206, 212, 218)); R((250, 58, 334, 84), 12, (188, 194, 200))
    E((322, 52, 356, 90), (214, 80, 64))
    # fruit that is ready to eat
    E((500, 112, 676, 288), (250, 248, 242)); E((520, 132, 656, 268), (238, 234, 224), w=3)
    for (x, y, c) in ((560, 176, (214, 60, 52)), (616, 186, (232, 170, 50)), (586, 232, (120, 170, 70))):
        E((x - 34, y - 34, x + 34, y + 34), c, w=4); d.line(sc((x, y - 34, x + 6, y - 46)), fill=INK, width=4 * S)
    # cutting board + knife
    R(BOARD, 22, (226, 188, 138)); E((572, 380, 598, 406), (233, 228, 218), w=4)
    for y in (470, 560, 650): d.line(sc((492, y, 678, y + 6)), fill=(206, 166, 116), width=3 * S)
    d.polygon(sc((492, 452, 520, 440, 524, 600, 492, 612)), fill=(214, 220, 226), outline=INK); d.line(sc((492, 452, 520, 440, 524, 600, 492, 612, 492, 452)), fill=INK, width=4 * S)
    R((494, 604, 524, 694), 10, (84, 70, 60), w=4)
    # stove
    R(STOVE, 20, (52, 52, 58))
    for cy in (300, 500):
        for r in (78, 56, 34): d.ellipse(sc((852 - r, cy - r, 852 + r, cy + r)), outline=(120, 120, 128), width=3 * S)
    E((784, 432, 920, 568), (96, 98, 106)); E((802, 450, 902, 550), (128, 130, 138), w=3)                  # a pan
    R((906, 548, 962, 574), 10, (40, 40, 44), w=4)
    for x in (800, 852, 904): E((x - 13, 606, x + 13, 632), (200, 200, 206), w=3)
    # phone + mug
    R((760, 700, 846, 868), 14, (38, 40, 46)); R((768, 712, 838, 856), 8, (88, 132, 190), w=2)
    E((880, 716, 968, 804), (250, 248, 242)); E((896, 732, 952, 788), (120, 82, 56), w=3); R((960, 744, 990, 776), 10, None, w=5)
    # sponge
    R((432, 760, 506, 806), 10, (244, 206, 70)); d.rectangle(sc((436, 764, 502, 778)), fill=(96, 160, 92))
    return im.resize((W, H), Image.LANCZOS)

def salad_sprite():
    n = 210; im = Image.new("RGBA", (n * S, n * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse(sc((6, 6, n - 6, n - 6)), fill=(250, 248, 242), outline=INK, width=5 * S)
    d.ellipse(sc((26, 26, n - 26, n - 26)), fill=(240, 236, 226), outline=(200, 196, 186), width=3 * S)
    rnd = random.Random(7)
    for i in range(9):                                                           # lettuce
        a = i * 40 + rnd.uniform(-10, 10); r = rnd.uniform(18, 48); x = n / 2 + r * math.cos(math.radians(a)); y = n / 2 + r * math.sin(math.radians(a))
        d.ellipse(sc((x - 34, y - 26, x + 34, y + 26)), fill=rnd.choice(((132, 184, 84), (156, 204, 98), (110, 164, 72))), outline=INK, width=3 * S)
    for (x, y) in ((78, 84), (132, 76), (108, 134)):                             # tomato
        d.ellipse(sc((x - 24, y - 24, x + 24, y + 24)), fill=(222, 66, 52), outline=INK, width=4 * S)
        d.ellipse(sc((x - 12, y - 12, x + 12, y + 12)), fill=(240, 120, 96))
    return im.resize((n, n), Image.LANCZOS)

def inside(p, box, m=0): return box[0] + m <= p[0] <= box[2] - m and box[1] + m <= p[1] <= box[3] - m

def make_drops():
    drops, rnd = [], random.Random(51)
    def add(x, y, k=1.0):
        ang = math.atan2(y - O[1], x - O[0]); dist = math.hypot(x - O[0], y - O[1])
        t0 = tB + 0.25 + rnd.random() ** 0.8 * max(0.6, (WATER_OFF - 0.5) - (tB + 0.25))
        drops.append(dict(x=x, y=y, a=ang, r=rnd.uniform(2.6, 5.8) * k, st=rnd.uniform(1.0, 2.3), t0=t0, fl=0.2 + dist / 1500 + rnd.uniform(0, 0.1),
                          sat=[(rnd.uniform(8, 20), rnd.uniform(-0.5, 0.5), rnd.uniform(1.2, 2.4)) for _ in range(rnd.choice((0, 0, 1, 1, 2)))]))
    while len(drops) < 150:                                                      # the spray: dense near the sink, thinning out
        u = rnd.random(); dist = rnd.uniform(110, 260) if u < 0.5 else rnd.uniform(260, 470) if u < 0.86 else rnd.uniform(470, 800)
        ang = rnd.uniform(-math.pi, math.pi)
        if rnd.random() < 0.55: ang = rnd.uniform(-0.9, 0.75)                    # more toward the board and the stove
        x, y = O[0] + dist * math.cos(ang), O[1] + dist * math.sin(ang) * 0.92
        if 12 < x < W - 12 and 12 < y < H - 12 and math.hypot(x - O[0], y - O[1]) > 100: add(x, y)
    for box, n in ((BOARD, 16), (STOVE, 14), ((500, 112, 676, 288), 7), ((760, 700, 846, 868), 4), ((204, 40, 356, 120), 5)):
        for _ in range(n): add(rnd.uniform(box[0] + 14, box[2] - 14), rnd.uniform(box[1] + 14, box[3] - 14), 1.05)
    return drops

def glow_image(points):
    """every dot lit: a neon core on a soft halo, RGB float 0..1 (added to the dark kitchen)"""
    core = Image.new("L", (W * S, H * S), 0); d = ImageDraw.Draw(core)
    for p in points:
        x, y, r, st, a = p["x"], p["y"], p["r"], p.get("st", 1.0), p.get("a", 0.0)
        blob = Image.new("L", (int(r * st * 2 * S) + 8, int(r * 2 * S) + 8), 0)
        ImageDraw.Draw(blob).ellipse((4, 4, blob.width - 4, blob.height - 4), fill=255)
        blob = blob.rotate(-math.degrees(a), resample=Image.BICUBIC, expand=True)
        core.paste(255, (int(x * S - blob.width / 2), int(y * S - blob.height / 2)), blob)
        for dist, da, rr in p.get("sat", []):
            sx, sy = x + dist * math.cos(a + da), y + dist * math.sin(a + da)
            d.ellipse(sc((sx - rr, sy - rr, sx + rr, sy + rr)), fill=255)
    core = core.resize((W, H), Image.LANCZOS)
    c = np.asarray(core, np.float32) / 255
    h1 = np.asarray(core.filter(ImageFilter.GaussianBlur(5)), np.float32) / 255
    h2 = np.asarray(core.filter(ImageFilter.GaussianBlur(16)), np.float32) / 255
    g = np.zeros((H, W, 3), np.float32)
    for k, col in ((c, (0.74, 1.00, 0.30)), (h1 * 1.6, (0.46, 1.00, 0.12)), (h2 * 1.9, (0.22, 0.74, 0.08))):
        g += k[..., None] * np.array(col, np.float32)
    return np.clip(g + c[..., None] * 0.12, 0, 1.6)

BASE = np.asarray(kitchen(), np.float32) / 255
SALAD = salad_sprite()
DROPS = make_drops()
GLOW = glow_image(DROPS)
_r7 = random.Random(77)
SALAD_DOTS = [dict(x=SALAD_C[0] + _r7.uniform(-62, 62), y=SALAD_C[1] + _r7.uniform(-58, 58), r=_r7.uniform(2.4, 4.6), st=1.2, a=_r7.uniform(0, 3)) for _ in range(13)]
GLOW_SALAD = glow_image(SALAD_DOTS)
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)

def ease(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)

def chip(d, x, y, text, sz=30, fg=(255, 255, 255), bg=(20, 18, 24, 230), line=None):
    f = font(sz); w = d.textlength(text, font=f) / S; h = sz * 1.5
    d.rounded_rectangle(sc((x - w / 2 - 18, y - h / 2, x + w / 2 + 18, y + h / 2)), int(h / 2 * S), fill=bg, outline=line, width=3 * S if line else 0)
    d.text((x * S, y * S), text, font=f, fill=fg, anchor="mm")

NEON = (190, 255, 90); VIOLET = (196, 150, 255); RED = (255, 76, 60)

def frame(t):
    img = BASE.copy()
    ov = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    # water
    if t < WATER_OFF:
        k = int(t * 12) % 3
        d.rounded_rectangle(sc((221, 276, 239, 336)), 8 * S, fill=(150, 206, 242, 235))
        for i in range(4):
            y = 282 + ((i * 17 + k * 6) % 52); d.line(sc((226, y, 226, y + 8)), fill=(240, 250, 255, 255), width=2 * S)
        for i in range(7):                                                       # the splash ring on the bird
            a = i * 0.9 + k * 0.5; r = 16 + 5 * ((i + k) % 3)
            d.ellipse(sc((230 + r * math.cos(a) - 4, 340 + r * 0.6 * math.sin(a) - 4, 230 + r * math.cos(a) + 4, 340 + r * 0.6 * math.sin(a) + 4)), fill=(200, 232, 250, 230))
    # droplets: in flight, then a wet mark that dries to nothing
    for p in DROPS:
        if t < p["t0"]: continue
        u = (t - p["t0"]) / p["fl"]
        if u < 1.0:
            e = 1 - (1 - u) ** 2; x = O[0] + (p["x"] - O[0]) * e; y = O[1] + (p["y"] - O[1]) * e - 26 * math.sin(math.pi * u)
            r = p["r"] * (1.0 + 0.9 * math.sin(math.pi * u))
            tx, ty = x - 16 * math.cos(p["a"]), y - 16 * math.sin(p["a"])
            d.line(sc((tx, ty, x, y)), fill=(170, 214, 244, 150), width=int(max(2, r) * S))
            d.ellipse(sc((x - r, y - r, x + r, y + r)), fill=(120, 190, 240, 255), outline=(40, 90, 150, 255), width=S)
        else:
            dry = (t - p["t0"] - p["fl"]) / 1.5; al = int(255 * max(0.0, 0.85 - 0.85 * ease(dry)))
            if al > 4:
                r = p["r"] * 1.25
                d.ellipse(sc((p["x"] - r * p["st"], p["y"] - r, p["x"] + r * p["st"], p["y"] + r)), fill=(130, 196, 240, al), outline=(60, 110, 170, al), width=S)
    # the food that will not be cooked
    if t >= tF:
        e = ease((t - tF) / 0.55); sx, sy = SALAD_C[0], SALAD_C[1] + (1 - e) * 420
        sp = SALAD.resize((SALAD.width * S, SALAD.height * S), Image.BILINEAR)
        ov.alpha_composite(sp, (int(sx * S - sp.width / 2), int(sy * S - sp.height / 2)))
    o = np.asarray(ov.resize((W, H), Image.LANCZOS), np.float32) / 255
    img = img * (1 - o[..., 3:4]) + o[..., :3] * o[..., 3:4]
    keep = np.full((H, W, 1), 0.05, np.float32)
    if t >= tF:
        sa = Image.new("L", (W, H), 0); sa.paste(SALAD.split()[3], (int(sx - SALAD.width / 2), int(sy - SALAD.height / 2)))
        keep = keep + 0.42 * (np.asarray(sa, np.float32) / 255)[..., None]
    # lights off, UV on
    u = ease((t - OFF) / 0.32)
    if u > 0:
        gray = (0.2126 * img[..., 0] + 0.7152 * img[..., 1] + 0.0722 * img[..., 2])[..., None]
        dark = gray * np.array((0.085, 0.05, 0.26), np.float32) + np.array((0.030, 0.012, 0.085), np.float32) + img * keep
        # the lamp
        lamp_on = ease((t - (tC - 0.22)) / 0.25)
        b = ((BOARD[0] + BOARD[2]) / 2, (BOARD[1] + BOARD[3]) / 2 - 10); s_ = ((STOVE[0] + STOVE[2]) / 2, (STOVE[1] + STOVE[3]) / 2 + 20)
        m = ease((t - tD) / 0.5); cx, cy = b[0] + (s_[0] - b[0]) * m, b[1] + (s_[1] - b[1]) * m; rad = 215.0
        f = ease((t - tE) / 1.0)
        cx, cy = cx + (W / 2 - cx) * f, cy + (H / 2 - cy) * f; rad = rad + f * 1100
        cx += 7 * math.sin(t * 2.3); cy += 5 * math.sin(t * 3.1 + 1)             # a hand holds it
        dist = np.sqrt((XX - cx) ** 2 + (YY - cy) ** 2)
        M = np.clip((rad - dist) / 70.0, 0, 1) * lamp_on
        M = M * M * (3 - 2 * M)
        gain = 1.0 - 0.72 * f
        lit = dark + M[..., None] * gain * (gray * np.array((0.30, 0.11, 0.62), np.float32) + np.array((0.03, 0.0, 0.07), np.float32))
        tw = 0.93 + 0.07 * math.sin(t * 9.0)
        lit = lit + GLOW * (M * tw)[..., None]
        if t >= tF + 0.75: lit = lit + GLOW_SALAD * (M * tw * ease((t - tF - 0.75) / 0.5))[..., None]
        img = img * (1 - u) + lit * u
    img = np.clip(img, 0, 1)
    # labels
    lb = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(lb); has = False
    def show(a, b): return a <= t < b
    if show(T0, tB - 0.1): chip(d, 230, 762, "水杀不死细菌", 34); has = True
    if show(tB + 0.6, OFF - 0.1): chip(d, 230, 762, "水滴 · 肉眼看不见", 34); has = True
    if show(OFF + 0.15, T1):
        chip(d, 118, 36, "紫外灯下", 28, fg=VIOLET, bg=(26, 12, 52, 235), line=VIOLET + (255,)); has = True
    if show(tC, tD + 0.25): chip(d, 585, 318, "案板", 38, fg=NEON, bg=(10, 24, 8, 235), line=NEON + (255,)); has = True
    if show(tD + 0.25, tE + 0.5): chip(d, 852, 140, "灶台", 38, fg=NEON, bg=(10, 24, 8, 235), line=NEON + (255,)); has = True
    for i, (x, y, txt) in enumerate(((330, 150, "水龙头"), (588, 318, "水果"), (803, 668, "手机"))):
        if show(tE + 1.0 + i * 0.55, tF + 0.2): chip(d, x, y, txt, 32, fg=NEON, bg=(10, 24, 8, 235), line=NEON + (255,)); has = True
    if t >= tG:
        k = ease((t - tG) / 0.25); r = 128 + 6 * math.sin((t - tG) * 7)
        d.ellipse(sc((SALAD_C[0] - r, SALAD_C[1] - r, SALAD_C[0] + r, SALAD_C[1] + r)), outline=RED + (int(255 * k),), width=9 * S)
        chip(d, SALAD_C[0], SALAD_C[1] - 172, "不加热 · 直接入口", 36, fg=(255, 255, 255), bg=(190, 36, 26, int(240 * k)), line=None); has = True
    f18 = font(18); d.text(((W - 16) * S, (H - 18) * S), "示意动画", font=f18, fill=(150, 146, 140, 200) if u < 0.5 else (150, 140, 190, 200), anchor="rm"); has = True
    if has:
        l = np.asarray(lb.resize((W, H), Image.LANCZOS), np.float32) / 255
        img = img * (1 - l[..., 3:4]) + l[..., :3] * l[..., 3:4]
    return (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)

if __name__ == "__main__":
    json.dump(dict(start=T0, hold=round(T1 - T0, 3), off=round(OFF, 3), beats=dict(tA=tA, tB=tB, tC=tC, tD=tD, tE=tE, tF=tF, tG=tG)), open(f"{EP}/work/ck_uv_beats.json", "w"), indent=1)
    print(f"scene {T0:.2f} → {T1:.2f} ({T1 - T0:.2f}s); lights off {OFF:.2f}; {len(DROPS)} drops")
    if "--stills" in sys.argv:
        for s in sys.argv[sys.argv.index("--stills") + 1].split(","):
            Image.fromarray(frame(T0 + float(s))).save(f"{EP}/work/ck_uv_{float(s):05.2f}.png"); print("still", s)
        sys.exit()
    n = int(round((T1 - T0 + 0.5) * FPS))                                        # half a second of tail so the reader never runs dry
    out = f"{OUT}/ck_uv.mp4"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-crf", "13", "-preset", "medium", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(frame(T0 + i / FPS).tobytes())
        if i % 90 == 0: print(f"  {i}/{n}", flush=True)
    p.stdin.close(); p.wait(); print("done:", out)
