#!/usr/bin/env python3
"""FI Ep52 调料瓶 — the end card (1080×1920). This film is almost all real kitchen footage (Hao, 2 Jan 2027:
「尽量多用一些真实厨房的镜头…很少用自己画的」), so the only drawn thing made here is the card after the last word.

  venv-jy python make_spice_cards.py   ->  ~/Movies/FI-videos/assets/inserts/sp_next.png
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_friction_cards import Cv, OUT, INK, GREY, WHITE, GREEN, RED, GOLD

MUSIC = "音乐 Meditation Impromptu 01 · Kevin MacLeod (incompetech.com) · CC BY 4.0"
FOOTAGE = "厨房镜头 Pexels · Mixkit"

def sp_next():
    p = Cv(1080, 1920); p.T(540, 150, "关注我", 72, GOLD); p.T(540, 280, "调料瓶，记得擦", 64, INK)
    rows = (("摸过生肉", "别直接去拿调料瓶", "✗", RED), ("先备好", "菜和调料一次备齐，洗手再炒", "✓", GREEN), ("擦厨房", "顺手把瓶子也擦一遍", "✓", GREEN))
    for i, (a, b, c, col) in enumerate(rows):
        y0 = 420 + i * 170
        p.R(110, y0, 970, y0 + 140, fill=WHITE, outline=col, w=5, r=22)
        p.T(150, y0 + 48, a, 42, col, anchor="lm"); p.T(150, y0 + 102, b, 28, GREY, anchor="lm")
        if c == "✓": p.tick(895, y0 + 70, 22, col, 9)
        else: p.L([(875, y0 + 50), (915, y0 + 90)], col, 9); p.L([(915, y0 + 50), (875, y0 + 90)], col, 9)
    p.T(540, 1420, "下一条见", 44, INK); p.T(540, 1490, "Friends Intelligence · 营养智慧", 26, GREY)
    p.T(540, 1800, FOOTAGE, 20, GREY); p.T(540, 1840, MUSIC, 20, GREY)
    return p.out()

if __name__ == "__main__":
    out = os.path.join(OUT, "sp_next.png"); sp_next().save(out); print(out)
