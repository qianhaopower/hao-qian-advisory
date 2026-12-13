#!/usr/bin/env python3
"""FI Ep51 鸡肉别洗 — the probe scene (a drawn film, 1000×900) + the end card (1080×1920).

The probe scene is what he does at home: a cheap food thermometer goes into the thickest part of the leg, the
reading climbs, the display turns green at 75 °C, then 78. A drawing of what he says (示意动画).

  venv-jy python make_chicken_cards.py [episode dir]   ->  ~/Movies/FI-videos/assets/inserts/ck_probe.mp4 + ck_next.png
                                                            + <dir>/work/ck_probe_beats.json
  --stills t1,t2 (scene seconds) writes PNGs into <dir>/work instead of the film.
"""
import json, math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_friction_cards import Cv, OUT, INK, GREY, WHITE, GREEN, RED, GOLD, PINK, MINT, FH, FL

EP = os.path.expanduser(next((a for a in sys.argv[1:] if not a.startswith("--") and "," not in a and not a.replace(".", "").isdigit()), "~/Movies/FI-videos/chicken"))
MUSIC = "音乐 Meditation Impromptu 01 · Kevin MacLeod (incompetech.com) · CC BY 4.0"
W, H, FPS, S = 1000, 900, 30, 2
PAPER = (252, 251, 248)

def font(sz, latin=False): return ImageFont.truetype(FL if latin else FH, int(sz * S))
def sc(v): return tuple(int(round(x * S)) for x in v)
def ease(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)

def ck_next():
    p = Cv(1080, 1920); p.T(540, 150, "关注我", 72, GOLD); p.T(540, 280, "生鸡肉，别洗", 64, INK)
    rows = (("别洗", "水滴会把细菌溅到案板和灶台", "✗", RED), ("做熟", "最厚的地方到 75°C", "✓", GREEN))
    for i, (a, b, c, col) in enumerate(rows):
        y0 = 420 + i * 170
        p.R(110, y0, 970, y0 + 140, fill=WHITE, outline=col, w=5, r=22)
        p.T(150, y0 + 48, a, 42, col, anchor="lm"); p.T(150, y0 + 102, b, 28, GREY, anchor="lm")
        if c == "✓": p.tick(895, y0 + 70, 22, col, 9)
        else: p.L([(875, y0 + 50), (915, y0 + 90)], col, 9); p.L([(915, y0 + 50), (875, y0 + 90)], col, 9)
    p.R(90, 830, 990, 1050, fill=WHITE, outline=GOLD, w=5, r=24)
    p.T(540, 890, "下一条", 40, GOLD); p.T(540, 980, "鸡肉为什么一做就柴", 38, INK)
    p.T(540, 1420, "下一条见", 44, INK); p.T(540, 1490, "Friends Intelligence · 营养智慧", 26, GREY)
    p.T(540, 1840, MUSIC, 20, GREY)
    return p.out()

# ---------- the probe scene ----------------------------------------------------------------------
def beats():
    caps = json.load(open(f"{EP}/work/captions_kara.json"))
    c = lambda m: next(x["start"] for x in caps if m in x["text"].replace("\n", ""))
    return dict(p0=round(c("比如说我家就有一根食物的探针") - 0.2, 3), price=c("几块钱"), p1=c("我就把它扎到鸡腿"), thick=c("最里边的那个部分"),
                p2=c("然后一看它的温度超过75度"), p3=c("甚至有时候超过78度"), p4=c("那我就知道它是安全的了"), end=round(c("当然你温度不能太高") - 0.05, 3))

TIP = (590, 668); ENTRY = (672, 486); UNIT = (812, 300)            # needle tip in the leg, where it enters the skin, the display

def roast():
    im = Image.new("RGB", (W * S, H * S), PAPER); d = ImageDraw.Draw(im)
    E = lambda box, fill, outline=INK, w=6: d.ellipse(sc(box), fill=fill, outline=outline, width=w * S)
    d.rounded_rectangle(sc((40, 770, 960, 880)), 26 * S, fill=(226, 188, 138), outline=INK, width=6 * S)          # board
    E((80, 716, 790, 850), (247, 245, 240)); E((130, 738, 740, 832), (236, 233, 226), outline=(206, 200, 190), w=3)   # plate
    skin, dark, light = (218, 140, 58), (196, 116, 44), (240, 178, 96)
    E((150, 430, 690, 790), skin)                                                                                   # body
    d.arc(sc((200, 460, 600, 700)), 190, 300, fill=light, width=10 * S)
    E((196, 560, 380, 700), dark)                                                                                   # wing
    d.arc(sc((222, 580, 352, 682)), 200, 330, fill=light, width=6 * S)
    leg = Image.new("RGBA", (420 * S, 300 * S), (0, 0, 0, 0)); ld = ImageDraw.Draw(leg)                              # the leg, toward us
    ld.rounded_rectangle(sc((250, 126, 372, 164)), 16 * S, fill=(250, 242, 228), outline=INK, width=5 * S)
    ld.ellipse(sc((356, 112, 394, 150)), fill=(250, 242, 228), outline=INK, width=5 * S); ld.ellipse(sc((356, 142, 394, 180)), fill=(250, 242, 228), outline=INK, width=5 * S)
    ld.ellipse(sc((30, 50, 290, 240)), fill=(226, 150, 64), outline=INK, width=6 * S)
    ld.arc(sc((60, 74, 250, 200)), 200, 320, fill=light, width=8 * S)
    leg = leg.rotate(-22, resample=Image.BICUBIC, expand=True)
    im.paste(leg, (int(590 * S - leg.width * 0.42), int(668 * S - leg.height * 0.47)), leg)
    for (x, y, c) in ((128, 748, (244, 208, 70)), (706, 792, (244, 208, 70))):                                      # lemon
        E((x - 38, y - 38, x + 38, y + 38), c, w=5); E((x - 22, y - 22, x + 22, y + 22), (250, 232, 140), outline=(226, 190, 60), w=3)
    for (x, y, a) in ((230, 806, 20), (300, 812, -10), (640, 822, 30)):                                              # herbs
        d.line(sc((x - 30, y + 8, x + 30, y - 8)), fill=(86, 140, 70), width=6 * S)
        for k in range(-2, 3): d.line(sc((x + k * 12, y - k * 3, x + k * 12 + 8, y - k * 3 - 14)), fill=(86, 140, 70), width=4 * S)
    return im

BASE = None

def lcd(d, cx, cy, val, ok):
    d.rounded_rectangle(sc((cx - 132, cy - 78, cx + 132, cy + 78)), 26 * S, fill=(58, 60, 68), outline=INK, width=6 * S)
    d.rounded_rectangle(sc((cx - 110, cy - 56, cx + 110, cy + 44)), 12 * S, fill=(138, 214, 138) if ok else (200, 212, 196), outline=INK, width=4 * S)
    d.text((cx * S, (cy - 6) * S), f"{val:.0f}°C", font=font(58, True), fill=(16, 60, 22) if ok else (40, 44, 40), anchor="mm")
    d.ellipse(sc((cx - 12, cy + 52, cx + 12, cy + 72)), fill=(214, 80, 64) if not ok else (90, 200, 96), outline=INK, width=3 * S)

def chip(d, x, y, text, sz, fg, bg, line=None):
    f = font(sz); w = d.textlength(text, font=f) / S; h = sz * 1.6
    d.rounded_rectangle(sc((x - w / 2 - 22, y - h / 2, x + w / 2 + 22, y + h / 2)), int(h / 2 * S), fill=bg, outline=line, width=4 * S if line else 0)
    d.text((x * S, y * S), text, font=f, fill=fg, anchor="mm")

def frame(t, B):
    im = BASE.copy(); d = ImageDraw.Draw(im, "RGBA")
    k = ease((t - B["p1"]) / 0.7)                                              # 0 = parked above, 1 = in the leg
    ax, ay = ENTRY[0] - TIP[0], ENTRY[1] - TIP[1]; n = math.hypot(ax, ay); ux, uy = ax / n, ay / n
    back = (1 - k) * (n + 34)                                                  # pulled out along its own axis
    tip = (TIP[0] + ux * back, TIP[1] + uy * back); unit = (UNIT[0] + ux * back * 0.55, UNIT[1] + uy * back * 0.55)
    root = (unit[0] - 40, unit[1] + 74)
    val = 23.0
    if t > B["p1"] + 0.5: val = 23 + 45 * ease((t - B["p1"] - 0.5) / max(0.6, B["p2"] - B["p1"] - 0.5))
    if t > B["p2"]: val = 68 + 7 * ease((t - B["p2"]) / 1.4)
    if t > B["p3"]: val = 75 + 3 * ease((t - B["p3"]) / 1.0)
    ok = val >= 74.95
    # needle: steel outside the meat, a dashed ghost inside
    seen_end = ENTRY if k > 0.98 else tip
    if k > 0.02 and k <= 0.98:                                                  # on the way in: steel down to the skin once the tip has passed it
        passed = (tip[1] > ENTRY[1]); seen_end = ENTRY if passed else tip
    d.line(sc((root[0], root[1], seen_end[0], seen_end[1])), fill=INK, width=13 * S)
    d.line(sc((root[0], root[1], seen_end[0], seen_end[1])), fill=(206, 212, 218), width=7 * S)
    if seen_end is ENTRY:
        m = 9
        for i in range(m):
            if i % 2 == 0:
                a0, a1 = i / m, (i + 1) / m
                d.line(sc((ENTRY[0] + (tip[0] - ENTRY[0]) * a0, ENTRY[1] + (tip[1] - ENTRY[1]) * a0, ENTRY[0] + (tip[0] - ENTRY[0]) * a1, ENTRY[1] + (tip[1] - ENTRY[1]) * a1)),
                       fill=(255, 255, 255, 235), width=6 * S)
        r = 13 + 3 * math.sin(t * 6)
        d.ellipse(sc((tip[0] - r, tip[1] - r, tip[0] + r, tip[1] + r)), fill=(120, 214, 124, 255) if ok else (255, 255, 255, 255), outline=INK, width=4 * S)
    lcd(d, unit[0], unit[1], val, ok)
    if B["p0"] <= t < B["p1"] - 0.1:
        chip(d, 300, 250, "食物探针", 46, WHITE, INK + (255,))
        if t >= B["price"]: chip(d, 300, 340, "几块钱一根", 36, INK, (255, 226, 120, 255), INK + (255,))
    if B["thick"] <= t < B["p2"] + 0.3:
        R = 96 + 4 * math.sin(t * 5)
        for i in range(0, 360, 24): d.arc(sc((TIP[0] - R, TIP[1] - R, TIP[0] + R, TIP[1] + R)), i, i + 14, fill=RED + (255,), width=7 * S)
        chip(d, 330, 330, "扎到最厚的地方", 40, WHITE, RED + (255,))
    if t >= B["p2"] + 0.3 and not (t >= B["p4"]):
        chip(d, 300, 250, "看读数", 40, WHITE, INK + (255,))
    if ok and t < B["p4"]:
        chip(d, 300, 340, "到 75°C 了", 40, WHITE, GREEN + (255,))
    if t >= B["p4"]:
        e = ease((t - B["p4"]) / 0.25); f = font(96 * (0.8 + 0.2 * e))
        d.rounded_rectangle(sc((120, 170, 480, 380)), 36 * S, fill=GREEN + (int(255 * e),), outline=INK + (int(255 * e),), width=7 * S)
        d.text((300 * S, 262 * S), "安全", font=f, fill=(255, 255, 255, int(255 * e)), anchor="mm")
        d.text((300 * S, 346 * S), "75°C 以上", font=font(34), fill=(255, 255, 255, int(255 * e)), anchor="mm")
    d.text(((W - 16) * S, (H - 12) * S), "示意动画", font=font(18), fill=(150, 146, 140, 220), anchor="rm")
    return im.resize((W, H), Image.LANCZOS)

if __name__ == "__main__":
    ck_next().save(f"{OUT}/ck_next.png"); print("done: ck_next")
    B = beats(); BASE = roast()
    json.dump(dict(start=B["p0"], hold=round(B["end"] - B["p0"], 3), beats=B), open(f"{EP}/work/ck_probe_beats.json", "w"), indent=1)
    print(f"probe scene {B['p0']:.2f} → {B['end']:.2f} ({B['end'] - B['p0']:.2f}s)")
    if "--stills" in sys.argv:
        for s in sys.argv[sys.argv.index("--stills") + 1].split(","):
            frame(B["p0"] + float(s), B).save(f"{EP}/work/ck_probe_{float(s):05.2f}.png"); print("still", s)
        sys.exit()
    n = int(round((B["end"] - B["p0"] + 0.5) * FPS)); out = f"{OUT}/ck_probe.mp4"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-crf", "13", "-preset", "medium", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(frame(B["p0"] + i / FPS, B).convert("RGB").tobytes())
    p.stdin.close(); p.wait(); print("done:", out)
