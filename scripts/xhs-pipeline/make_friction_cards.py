#!/usr/bin/env python3
"""FI Ep49 降低阻力 — schematic pages (1280×900, compose_v3 `screens`) + the end card (1080×1920).
Our own drawings of what he says (示意图), not data. Output: ~/Movies/FI-videos/assets/inserts/fr_*.png"""
import os, math
from PIL import Image, ImageDraw, ImageFont
FH = os.path.expanduser("~/Video Studio/work/fonts/SourceHanSansSC-Heavy.otf")
FL = os.path.expanduser("~/Video Studio/work/fonts/Poppins-Bold.ttf")
OUT = os.path.expanduser("~/Movies/FI-videos/assets/inserts"); os.makedirs(OUT, exist_ok=True)
PAPER = (252, 251, 248); INK = (31, 29, 26); GREY = (120, 114, 104); LINE = (210, 205, 195); WHITE = (255, 255, 255)
BLUE = (58, 110, 190); GREEN = (70, 150, 80); RED = (204, 62, 48); GOLD = (212, 160, 23)
PINK = (255, 236, 232); MINT = (232, 245, 233)
_f = {}
S = 2
def font(sz, latin=False):
    k = (sz, latin)
    if k not in _f: _f[k] = ImageFont.truetype(FL if latin else FH, sz * S)
    return _f[k]
class Cv:
    def __init__(s, W=1280, H=900): s.W, s.H = W, H; s.im = Image.new("RGB", (W * S, H * S), PAPER); s.d = ImageDraw.Draw(s.im)
    def T(s, x, y, t, sz, col=INK, anchor="mm", latin=False): s.d.text((x * S, y * S), t, font=font(sz, latin), fill=col, anchor=anchor)
    def R(s, x0, y0, x1, y1, fill=None, outline=None, w=3, r=16): s.d.rounded_rectangle((x0 * S, y0 * S, x1 * S, y1 * S), r * S, fill=fill, outline=outline, width=w * S)
    def L(s, pts, col=INK, w=4): s.d.line([(x * S, y * S) for x, y in pts], fill=col, width=w * S, joint="curve")
    def arrow(s, x0, y0, x1, y1, col=INK, w=5, head=18):
        s.L([(x0, y0), (x1, y1)], col, w); a = math.atan2(y1 - y0, x1 - x0)
        for da in (2.6, -2.6): s.L([(x1, y1), (x1 + head * math.cos(a + da), y1 + head * math.sin(a + da))], col, w)
    def tick(s, x, y, r=11, col=GREEN, w=5): s.L([(x - r, y), (x - r * 0.25, y + r * 0.75), (x + r, y - r * 0.8)], col, w)
    def dash(s, x, y0, y1, col=RED, w=4, seg=14):
        y = y0
        while y < y1: s.L([(x, y), (x, min(y + seg, y1))], col, w); y += seg * 1.8
    def note(s, t): s.T(s.W - 30, s.H - 24, t, 18, GREY, anchor="rm")
    def out(s): return s.im.resize((s.W, s.H), Image.LANCZOS)

DECISIONS = ("袜子在哪", "穿哪件", "短裤还是长裤", "外面冷不冷", "去哪跑", "左拐还是右拐", "公园还是街上")

def fr_resist():
    """the brain adds up the resistance: the run is a small part, the decisions before it are the pile"""
    p = Cv(); p.T(p.W / 2, 62, "大脑在默默计算阻力", 42)
    # left: the run itself
    p.R(70, 130, 420, 600, fill=WHITE, outline=GREEN, w=5, r=24); p.T(245, 185, "跑步本身", 34, GREEN)
    p.R(205, 440, 285, 540, fill=GREEN, outline=None, w=0, r=10); p.T(245, 575, "喘 · 出汗", 24, GREY)
    p.T(245, 300, "不是因为", 26, INK); p.T(245, 345, "它有多累", 26, INK)
    # right: the decisions before it
    p.R(470, 130, 1210, 600, fill=WHITE, outline=RED, w=5, r=24); p.T(840, 185, "出门前十几分钟的决定", 34, RED)
    for i, t in enumerate(DECISIONS):
        col, row = i % 2, i // 2
        x0 = 505 + col * 345; y0 = 235 + row * 86
        if i == 6: x0 = 505 + 172
        p.R(x0, y0, x0 + 320, y0 + 66, fill=PINK, outline=RED, w=3, r=14); p.T(x0 + 160, y0 + 33, t + "？", 26, INK)
    # the meter
    x0, x1, y = 250, 1190, 705
    p.T(150, y, "阻力", 34, INK)
    p.R(x0, y - 28, x1, y + 28, fill=WHITE, outline=INK, w=4, r=28)
    p.R(x0, y - 28, x0 + 90, y + 28, fill=GREEN, outline=None, w=0, r=28)
    p.R(x0 + 70, y - 28, x0 + 800, y + 28, fill=RED, outline=None, w=0, r=0)
    p.R(x0, y - 28, x1, y + 28, fill=None, outline=INK, w=4, r=28)
    xl = x0 + 560; p.dash(xl, y - 52, y + 52, INK, 4); p.T(xl, y - 72, "超过这条线", 22, GREY)
    p.T(p.W / 2, 815, "阻力太强 → 「我干脆就不去了」", 34, RED)
    p.note("示意图 · 按口播内容绘制"); return p.out()

def fr_tonight():
    """the trick: make the morning's decisions the night before"""
    p = Cv(); p.T(p.W / 2, 62, "头天晚上，把决定提前做完", 42)
    p.R(70, 130, 610, 700, fill=WHITE, outline=RED, w=5, r=24); p.T(340, 185, "早上现想", 36, RED)
    p.R(670, 130, 1210, 700, fill=WHITE, outline=GREEN, w=5, r=24); p.T(940, 185, "昨晚备好", 36, GREEN)
    left = ("袜子在哪", "穿哪件", "外面冷不冷", "去哪跑", "左拐右拐")
    right = ("袜子 · 衣服 · 鞋", "牙刷 · 牙膏", "钥匙摆好", "路线想好", "脑子里过几遍")
    for i, (a, b) in enumerate(zip(left, right)):
        y0 = 240 + i * 74
        p.R(120, y0, 560, y0 + 58, fill=PINK, outline=RED, w=3, r=14); p.T(340, y0 + 29, a + "？", 26, INK)
        p.R(720, y0, 1160, y0 + 58, fill=MINT, outline=GREEN, w=3, r=14); p.T(960, y0 + 29, b, 26, INK); p.tick(760, y0 + 29)
    p.T(340, 650, "阻力高 → 不去了", 28, RED); p.T(940, 650, "睁眼照着做 → 出门", 28, GREEN)
    p.T(p.W / 2, 780, "降低阻力 = 明早一个决定都不用做", 36, GOLD)
    p.note("示意图 · 按口播内容绘制"); return p.out()

def fr_gym():
    """week one: practise only the showing up"""
    p = Cv(); p.T(p.W / 2, 62, "第一周：只去，不练", 42)
    steps = ("5 点\n拿钥匙", "开车\n坐公交", "到健身房\n刷卡进门", "休息区\n坐 1 分钟", "抬脚\n回家")
    w, gap, x, y = 196, 40, 70, 150
    for i, t in enumerate(steps):
        x0 = x + i * (w + gap); col = GOLD if i == 3 else BLUE
        p.R(x0, y, x0 + w, y + 150, fill=WHITE, outline=col, w=5, r=20)
        a, b = t.split("\n"); p.T(x0 + w / 2, y + 52, a, 30, INK); p.T(x0 + w / 2, y + 102, b, 30, INK)
        if i < len(steps) - 1: p.arrow(x0 + w + 6, y + 75, x0 + w + gap - 6, y + 75, GREY, 5, 12)
    p.T(p.W / 2, 365, "每天重复 · 一周 5 到 7 次 · 不用锻炼", 34, GOLD)
    # week 1 vs week 2
    for k, (lab, segs) in enumerate((("第一周", ((GREY, 520, "路上的阻力：一样一样练掉"),)), ("第二周", ((GREEN, 190, "只剩健身本身"),)))):
        yy = 500 + k * 130; p.T(150, yy, lab, 34, INK)
        p.R(250, yy - 34, 1190, yy + 34, fill=WHITE, outline=LINE, w=3, r=34)
        for col, ln, txt in segs:
            p.R(250, yy - 34, 250 + ln, yy + 34, fill=col, outline=None, w=0, r=34)
            p.T(250 + ln + 24, yy, txt, 28, INK, anchor="lm")
    p.T(p.W / 2, 790, "真正要面对的阻力，就只有健身", 34, INK)
    p.note("示意图 · 按口播内容绘制"); return p.out()

def fr_next():
    p = Cv(1080, 1920); p.T(540, 150, "关注我", 72, GOLD); p.T(540, 270, "明早想跑步？今晚三步", 46, INK)
    rows = (("1", "东西全摆好", "袜子 · 衣服 · 鞋 · 钥匙"), ("2", "路线想好", "出门往哪拐 · 跑几圈"), ("3", "闭眼过几遍", "从睁眼到跑出门"))
    for i, (n, a, b) in enumerate(rows):
        y0 = 380 + i * 150
        p.R(110, y0, 970, y0 + 124, fill=WHITE, outline=INK, w=4, r=22)
        p.d.ellipse(((140) * S, (y0 + 27) * S, (210) * S, (y0 + 97) * S), fill=GOLD); p.T(175, y0 + 62, n, 38, WHITE, latin=True)
        p.T(240, y0 + 42, a, 36, INK, anchor="lm"); p.T(240, y0 + 90, b, 26, GREY, anchor="lm")
    p.R(90, 880, 990, 1100, fill=WHITE, outline=GOLD, w=5, r=24)
    p.T(540, 940, "下一条", 40, GOLD); p.T(540, 1030, "还是几分钟就能做的小事", 34, INK)
    p.T(540, 1420, "下一条见", 44, INK); p.T(540, 1490, "Friends Intelligence · 运动智慧", 26, GREY)
    return p.out()

STILLS = {"fr_resist": fr_resist, "fr_tonight": fr_tonight, "fr_gym": fr_gym, "fr_next": fr_next}
if __name__ == "__main__":
    for name, fn in STILLS.items(): fn().save(f"{OUT}/{name}.png"); print("done:", name)
