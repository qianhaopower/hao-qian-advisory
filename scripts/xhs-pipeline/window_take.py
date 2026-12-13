#!/usr/bin/env python3
"""window_take.py — put a too-close take in a camera window so the face is its usual size (FI Ep51 鸡肉别洗, a phone
propped low on a hotel table: Vision face box 0.39–0.42 of the frame width; the wall takes are 0.31).

Hao's rule (2026-11-10, 「不要这种大嘴脸」): never fill the frame with his face; a close low-angle take is windowed,
not cropped. The whole 9:16 frame is scaled so the face box becomes --target of the canvas width and placed so the
face centre lands where compose_v3 expects it (fx_parts FACE_CX / FACE_CY); the rest of the canvas is the same
frame, blurred and a little dimmed. compose_v3 then runs unchanged — with "zoom_in": 1.0, a punch-in would crop
the window.

  python3 window_take.py <in.mov> <out.mov> --face-w 0.405 --face-cx 0.50 --face-cy 0.422 [--target 0.31] [--cy 0.38] [--still t out.png]

--face-* = the Vision face box in the take (fractions of width / height; measure a few frames and average).
The picture keeps its frame count (looped stills run at the film's rate — a looped image defaults to 25 fps and
would re-clock the output); the script stops if the count changes.
"""
import os, subprocess, sys
from PIL import Image, ImageDraw

def arg(name, default):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default

SRC, OUT = sys.argv[1], sys.argv[2]
FW_, FCX, FCY = float(arg("--face-w", 0.405)), float(arg("--face-cx", 0.5)), float(arg("--face-cy", 0.42))
TARGET = float(arg("--target", 0.31)); FPS = float(arg("--fps", 30))
W, H, CX, RADIUS = 1080, 1920, 0.50, 40
CY = float(arg("--cy", 0.38))      # where the face-box centre lands: fx_parts.FACE_CY is 0.355, the wall takes measure 0.355–0.40; 0.38 leaves the hair inside the PIP circle
s = min(1.0, TARGET / FW_)
ww, wh = int(round(W * s / 2)) * 2, int(round(H * s / 2)) * 2
ox = int(round(max(0, min(W - ww, CX * W - FCX * ww)))); oy = int(round(max(0, min(H - wh, CY * H - FCY * wh))))
wd = os.path.join(os.path.dirname(os.path.abspath(OUT)), "win"); os.makedirs(wd, exist_ok=True)
m = Image.new("L", (ww * 4, wh * 4), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, ww * 4 - 1, wh * 4 - 1], radius=RADIUS * 4, fill=255)
m.resize((ww, wh), Image.LANCZOS).save(f"{wd}/mask.png")
top = Image.new("RGBA", (W * 2, H * 2), (0, 0, 0, 0))
ImageDraw.Draw(top).rounded_rectangle([ox * 2 - 3, oy * 2 - 3, (ox + ww) * 2 + 2, (oy + wh) * 2 + 2], radius=RADIUS * 2 + 3, outline=(255, 255, 255, 170), width=5)
top.resize((W, H), Image.LANCZOS).save(f"{wd}/top.png")
GRAPH = (f"[0:v]format=yuv420p,split[a][b];[a]scale={ww}:{wh}:flags=lanczos[fg];[fg][1:v]alphamerge[fgm];"
         f"[b]scale=216:384,gblur=sigma=10,scale={W}:{H}:flags=bicubic,eq=brightness=-0.10:saturation=0.80[bg];"
         f"[bg][fgm]overlay={ox}:{oy}[c];[c][2:v]overlay=0:0,format=yuv420p[o]")
print(f"window {ww}×{wh} at ({ox},{oy}), scale {s:.3f}: face box {FW_:.3f} → {FW_ * s:.3f} of the canvas width")
loop = lambda p: ["-framerate", f"{FPS:g}", "-loop", "1", "-i", p]
if "--still" in sys.argv:
    i = sys.argv.index("--still"); t, out = sys.argv[i + 1], sys.argv[i + 2]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", t, "-i", SRC] + loop(f"{wd}/mask.png") + loop(f"{wd}/top.png") +
                   ["-filter_complex", GRAPH, "-map", "[o]", "-frames:v", "1", out], check=True)
    print(out); sys.exit()
count = lambda p: int(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries", "stream=nb_read_packets",
                                      "-of", "csv=p=0", p], capture_output=True, text=True).stdout.strip().strip(","))
n = count(SRC)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SRC] + loop(f"{wd}/mask.png") + loop(f"{wd}/top.png") +
               ["-filter_complex", GRAPH, "-map", "[o]", "-an", "-r", f"{FPS:g}", "-frames:v", str(n),
                "-c:v", "hevc_videotoolbox", "-b:v", "40M", "-tag:v", "hvc1", "-pix_fmt", "yuv420p", OUT], check=True)
n2 = count(OUT); print(f"{OUT}: {n2} frames (source {n})")
if n2 != n: sys.exit("!! frame count changed — do not go on")
