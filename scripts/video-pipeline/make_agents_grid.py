#!/usr/bin/env python3
"""make_agents_grid.py — the "20 agents" insert for WT Ep. 27 (Managers, You Can Code Again).

A console of 20 agent tiles, all running; a handful turn gold ("needs you"); a focus ring hops from one to the next
and each one it visits turns teal ("done") — context switching, drawn. Mechanism beat ⇒ a drawn sim, not stock footage.
Used as a compose_v3 "footage" clip (landscape 4:3 → the 1000 px box in the dark world).

    /usr/bin/python3 make_agents_grid.py out.mp4 [--needs 2.7] [--hop 5.15] [--dur 7.8] [--still 6.0 out.png]
    /usr/bin/python3 make_agents_grid.py out.mp4 --write --dur 2.8      # one agent typing a class by itself (greeked code)

--needs  second (clip time) the first tile asks for attention   (cue: "a lot of them need your attention")
--hop    second the focus ring starts hopping                   (cue: "you switch contexts in your head")
Cue times come from the episode's captions; nothing here is a measured fact, the numbers on screen are only the
ones he says ("20 agents").
"""
import math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

def arg(name, default):
    return float(sys.argv[sys.argv.index(name) + 1]) if name in sys.argv else default

OUT = sys.argv[1]
NEEDS, HOP, DUR = arg("--needs", 2.7), arg("--hop", 5.15), arg("--dur", 7.8)
S = 2                                   # supersample
W, H, FPS = 1000, 750, 30
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
POP = os.path.expanduser("~/Video Studio/work/fonts/Poppins-Bold.ttf")
MONO = os.path.join(REPO, "src/assets/og/plex-mono-500.ttf")
pop = lambda s: ImageFont.truetype(POP, int(s * S))
mono = lambda s: ImageFont.truetype(MONO, int(s * S))

PANEL, TILE, TRACK = (22, 22, 28), (36, 37, 46), (58, 60, 72)
MUTED, WHITE, INK = (150, 148, 142), (242, 238, 230), (24, 22, 18)
GOLD, TEAL, TEAL_HI = (245, 197, 24), (24, 104, 98), (64, 190, 172)

COLS, ROWS, TW, TH, GAP = 5, 4, 176, 140, 16
GX = (W - (COLS * TW + (COLS - 1) * GAP)) // 2
GY = 112
ASK = [2, 6, 9, 13, 15, 18]             # the tiles that ask for attention, in the order the ring visits them
ASK_STEP = 0.27                         # seconds between one tile turning gold and the next
DWELL = max(0.30, min(0.42, (DUR - 0.35 - HOP) / len(ASK)))

def tile_xy(i):
    r, c = divmod(i, COLS)
    return GX + c * (TW + GAP), GY + r * (TH + GAP)

def ease(x):
    x = max(0.0, min(1.0, x)); return 1 - (1 - x) ** 3

def lerp(a, b, k):
    return tuple(int(round(a[j] + (b[j] - a[j]) * k)) for j in range(3))

def frame(t):
    im = Image.new("RGB", (W * S, H * S), PANEL); d = ImageDraw.Draw(im)
    R = lambda box, rad, **kw: d.rounded_rectangle([int(v * S) for v in box], radius=int(rad * S), **kw)
    # which tiles are asking / done at time t
    asked = {i: NEEDS + k * ASK_STEP for k, i in enumerate(ASK)}
    done = {i: HOP + (k + 1) * DWELL - 0.10 for k, i in enumerate(ASK)}
    n_ask = sum(1 for i in ASK if t >= asked[i] and t < done[i])
    n_done = sum(1 for i in ASK if t >= done[i])
    # header HUD
    d.text((GX * S, 34 * S), "AGENTS", font=mono(26), fill=MUTED)
    shown = sum(1 for i in range(20) if t >= 0.05 + i * 0.035)
    hud = f"{shown} running"
    if t >= NEEDS and n_ask: hud_r, col = f"{n_ask} need you", GOLD
    elif n_done == len(ASK): hud_r, col = "all clear", TEAL_HI
    else: hud_r, col = "", MUTED
    f = pop(34)
    x = (W - GX) * S
    if hud_r:
        w = d.textlength(hud_r, font=f); d.text((x - w, 26 * S), hud_r, font=f, fill=col); x -= w + 26 * S
        d.ellipse([x - 3 * S, 46 * S, x + 5 * S, 54 * S], fill=MUTED); x -= 22 * S
    w = d.textlength(hud, font=f); d.text((x - w, 26 * S), hud, font=f, fill=WHITE)
    # tiles
    for i in range(20):
        t_in = 0.05 + i * 0.035
        if t < t_in: continue
        k_in = ease((t - t_in) / 0.25)
        x0, y0 = tile_xy(i)
        grow = (1 - k_in) * 10
        state, fill, fg = "running", TILE, WHITE
        if i in asked and t >= asked[i]:
            k = ease((t - asked[i]) / 0.18); fill = lerp(TILE, GOLD, k); state = "needs you"; fg = lerp(WHITE, INK, k)
            grow -= 3 * math.sin(min(1.0, (t - asked[i]) / 0.3) * math.pi)          # one small pop as it lights
        if i in done and t >= done[i]:
            k = ease((t - done[i]) / 0.18); fill = lerp(GOLD, TEAL, k); state = "done"; fg = lerp(INK, WHITE, k)
        R((x0 + grow, y0 + grow, x0 + TW - grow, y0 + TH - grow), 16, fill=fill)
        if k_in < 0.6: continue
        d.text(((x0 + 16) * S, (y0 + 8) * S), f"{i + 1:02d}", font=pop(40), fill=fg)
        if state == "running":
            # a small progress track with a moving segment, each tile on its own phase
            bx0, bx1, by = x0 + 16, x0 + TW - 16, y0 + TH - 26
            R((bx0, by, bx1, by + 8), 4, fill=TRACK)
            ph = ((t * (0.55 + (i * 7 % 5) * 0.09)) + i * 0.137) % 1.0
            sx = bx0 + (bx1 - bx0 - 44) * ph
            R((sx, by, sx + 44, by + 8), 4, fill=TEAL_HI)
            d.text(((x0 + 16) * S, (y0 + 74) * S), "running", font=mono(20), fill=MUTED)
        elif state == "needs you":
            d.text(((x0 + 16) * S, (y0 + 88) * S), "needs you", font=pop(26), fill=fg)
        else:
            d.text(((x0 + 16) * S, (y0 + 88) * S), "done", font=pop(26), fill=fg)
            cx, cy = (x0 + TW - 40) * S, (y0 + 36) * S                                  # a drawn tick (no glyph needed)
            d.line([(cx - 14 * S, cy), (cx - 4 * S, cy + 11 * S), (cx + 16 * S, cy - 13 * S)], fill=WHITE, width=5 * S, joint="curve")
    # the focus ring
    if t >= HOP - 0.25:
        k = (t - HOP) / DWELL
        j = max(0, min(len(ASK) - 1, int(math.floor(k)))) if k >= 0 else 0
        cur = tile_xy(ASK[j]); prev = tile_xy(ASK[j - 1]) if (j > 0 and k >= 0) else cur
        m = ease(((k - j) if k >= 0 else 1.0) / 0.38)
        x0 = prev[0] + (cur[0] - prev[0]) * m; y0 = prev[1] + (cur[1] - prev[1]) * m
        a = ease((t - (HOP - 0.25)) / 0.25)
        if t < HOP + len(ASK) * DWELL + 0.15:
            pad = 7 + (1 - a) * 14
            R((x0 - pad, y0 - pad, x0 + TW + pad, y0 + TH + pad), 22, outline=WHITE, width=int(6 * S))
    return im.resize((W, H), Image.LANCZOS)

# ---- second insert: one agent writing code by itself ("you can force your agents to do it") -------------------------
PURPLE, IDENT, COMMENT = (160, 132, 255), (214, 214, 222), (64, 190, 172)
# a class with a factory method, greeked: (indent, [(units, colour), ...]); only the first line is real words
CODE = [(0, "// factory method"),
        (0, [(5, PURPLE), (9, IDENT), (1, MUTED)]),
        (1, [(6, PURPLE), (7, IDENT), (4, GOLD), (1, MUTED)]),
        (2, [(6, PURPLE), (10, IDENT)]),
        (2, [(4, PURPLE), (5, IDENT), (8, GOLD), (1, MUTED)]),
        (1, [(1, MUTED)]),
        (1, [(6, PURPLE), (8, IDENT), (3, GOLD), (1, MUTED)]),
        (2, [(6, PURPLE), (4, IDENT), (9, IDENT)]),
        (2, [(6, PURPLE), (12, GOLD)]),
        (1, [(1, MUTED)]),
        (0, [(1, MUTED)])]
UNIT, LH = 15, 50

def frame_write(t):
    im = Image.new("RGB", (W * S, H * S), PANEL); d = ImageDraw.Draw(im)
    R = lambda box, rad, **kw: d.rounded_rectangle([int(v * S) for v in box], radius=int(rad * S), **kw)
    d.text((GX * S, 34 * S), "AGENT 07", font=mono(26), fill=MUTED)
    f = pop(34); lab = "writing"; w = d.textlength(lab, font=f); x = (W - GX) * S - w
    d.text((x, 26 * S), lab, font=f, fill=WHITE)
    pr = 6 + 2 * math.sin(t * 7)
    d.ellipse([x - (26 + pr) * S, (50 - pr) * S, x - (26 - pr) * S, (50 + pr) * S], fill=TEAL_HI)
    R((GX, 104, W - GX, H - 26), 18, fill=TILE)
    total = sum(len(l[1]) if isinstance(l[1], str) else sum(n for n, _ in l[1]) + len(l[1]) for l in CODE)
    budget = total * ease_lin(t / max(0.5, DUR - 0.45))            # everything is on the page a beat before the cut
    cur = None
    for k, (indent, body) in enumerate(CODE):
        y = 132 + k * LH
        d.text(((GX + 22) * S, (y - 4) * S), f"{k + 1:>2}", font=mono(22), fill=TRACK)
        x0 = GX + 84 + indent * 44
        if budget <= 0: continue
        if isinstance(body, str):
            n = int(min(len(body), budget)); budget -= len(body)
            d.text((x0 * S, (y - 6) * S), body[:n], font=mono(26), fill=COMMENT)
            cur = (x0 + d.textlength(body[:n], font=mono(26)) / S + 6, y)
            continue
        x = x0
        for n, col in body:
            if budget <= 0: break
            m = int(min(n, budget)); budget -= n + 1
            if m < 1: break
            R((x, y + 4, x + m * UNIT, y + 22), 9, fill=col)
            cur = (x + m * UNIT + 8, y); x += n * UNIT + UNIT
    if cur and t < DUR - 0.4:
        R((cur[0], cur[1] - 2, cur[0] + 12, cur[1] + 28), 2, fill=WHITE)
    return im.resize((W, H), Image.LANCZOS)

def ease_lin(x):
    return max(0.0, min(1.0, x))

if "--write" in sys.argv:
    frame = frame_write

if "--still" in sys.argv:
    frame(float(sys.argv[sys.argv.index("--still") + 1])).save(sys.argv[sys.argv.index("--still") + 2]); sys.exit()
ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                       "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-pix_fmt", "yuv420p", OUT], stdin=subprocess.PIPE)
for n in range(int(DUR * FPS)):
    ff.stdin.write(frame(n / FPS).tobytes())
ff.stdin.close(); ff.wait()
print(f"{OUT}: {DUR:g}s" + ("" if "--write" in sys.argv else f", needs at {NEEDS:g}s, ring from {HOP:g}s, dwell {DWELL:.2f}s per tile"))
