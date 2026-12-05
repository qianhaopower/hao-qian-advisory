#!/usr/bin/env python3
"""FI Ep50 D and D (Dealing / Dwelling) — schematic page (1280×900, compose_v3 `screens`) + the end card (1080×1920).
Our own drawings of what he says (示意图). The end card carries the music credit at its foot (rule since 2026-12-05:
no pinned comment, the CC BY attribution is baked into the film). Output: ~/Movies/FI-videos/assets/inserts/dd_*.png"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_friction_cards import Cv, OUT, INK, GREY, WHITE, GREEN, RED, GOLD, PINK, MINT, S
MUSIC = "音乐 Meditation Impromptu 01 · Kevin MacLeod (incompetech.com) · CC BY 4.0"

def dd_two():
    p = Cv(); p.T(p.W / 2, 62, "同一件事，两个 D", 42)
    p.R(70, 130, 610, 720, fill=WHITE, outline=GREEN, w=5, r=24); p.T(340, 185, "Dealing  处理", 36, GREEN)
    p.R(670, 130, 1210, 720, fill=WHITE, outline=RED, w=5, r=24); p.T(940, 185, "Dwelling  瞎琢磨", 36, RED)
    left = ("应急资金够几个月", "三、六、九个月的账", "健康情况怎么样", "可以去找谁聊")
    right = ("万一被裁了怎么办", "万一找不到工作怎么办", "万一他不理我怎么办", "万一面试过不了怎么办")
    for i, (a, b) in enumerate(zip(left, right)):
        y0 = 250 + i * 84
        p.R(120, y0, 560, y0 + 64, fill=MINT, outline=GREEN, w=3, r=14); p.T(350, y0 + 32, a, 26, INK); p.tick(152, y0 + 32)
        p.R(720, y0, 1160, y0 + 64, fill=PINK, outline=RED, w=3, r=14); p.T(940, y0 + 32, b + "？", 25, INK)
    p.T(340, 650, "能导出一个具体行动", 28, GREEN); p.T(940, 650, "反复咀嚼，没有行动", 28, RED)
    p.T(p.W / 2, 800, "在 Dealing 就继续 · 在 Dwelling 就停", 36, GOLD)
    p.note("示意图 · 按口播内容绘制"); return p.out()

def dd_next():
    p = Cv(1080, 1920); p.T(540, 150, "关注我", 72, GOLD); p.T(540, 270, "焦虑的时候，问自己一句", 44, INK)
    p.T(540, 360, "我现在是哪个 D？", 56, INK)
    rows = (("Dealing", "在处理 · 能导出一个行动", "继续", GREEN), ("Dwelling", "瞎琢磨 · 反复咀嚼", "停", RED))
    for i, (a, b, c, col) in enumerate(rows):
        y0 = 470 + i * 170
        p.R(110, y0, 970, y0 + 140, fill=WHITE, outline=col, w=5, r=22)
        p.T(150, y0 + 48, a, 40, col, anchor="lm", latin=True); p.T(150, y0 + 100, b, 26, GREY, anchor="lm")
        p.T(880, y0 + 70, c, 44, col)
    p.R(90, 880, 990, 1100, fill=WHITE, outline=GOLD, w=5, r=24)
    p.T(540, 940, "下一条", 40, GOLD); p.T(540, 1030, "还是几分钟就能做的小事", 34, INK)
    p.T(540, 1420, "下一条见", 44, INK); p.T(540, 1490, "Friends Intelligence · 认知与情绪", 26, GREY)
    p.T(540, 1840, MUSIC, 20, GREY)
    return p.out()

STILLS = {"dd_two": dd_two, "dd_next": dd_next}
if __name__ == "__main__":
    for name, fn in STILLS.items(): fn().save(f"{OUT}/{name}.png"); print("done:", name)
