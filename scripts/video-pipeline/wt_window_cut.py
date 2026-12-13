#!/usr/bin/env python3
"""wt_window_cut.py — cut a multi-clip selfie take AND put the speaker in a camera window (first used: WT Ep. 28, the
Gold Coast holiday special, eleven night takes on a phone propped low).

    /usr/bin/python3 scripts/video-pipeline/wt_window_cut.py <episode dir> [--fps 24] [--edl edl.json] [--work work]
                                                             [--label "GOLD COAST · 13 DEC 2026"] [--still t out.png]

Why a window: a phone on a table fills the frame with the face (41–57 % of the width in those takes; the wall takes
are ≈ 25 %) and each clip frames him differently. Here every clip is scaled so the face box is FACE_W of the canvas
width and placed so its centre lands where compose_v3 expects it (fx_parts FACE_CX / FACE_CY), inside a rounded
9:16 window; the rest of the canvas is the same frame, blurred and dimmed. compose_v3 then runs unchanged.

Reads   <dir>/<edl>            {"keep": [[start, end, "raw.MOV"], …]}  (raw seconds, any number of raws, same size / fps)
        <dir>/<work>/faces.json     {"IMG_1234.MOV": {"cx": .., "cy": .., "w": ..}}  face box per raw (fractions, Apple Vision)
        <dir>/<work>/clip_gain.json {"IMG_1234.MOV": +7.8}  optional dB per raw so takes sit at one level
Writes  <dir>/<work>/video_cut.mov + audio_cut.wav — the names cut_by_edl.py writes, so wt_post_cut.py follows.
Times snap to the frame grid and every picture segment is written with an exact frame count (a looped still input\nlets -t run a frame long: 12 ms a seam, seconds over a long film); 8 ms audio fades at every seam; the run stops if\npicture and sound end more than a frame apart.
Picture: light denoise + a mild lift (gamma 1.12) — the lamp-lit face is already exposed; pushing further clips the shirt.
"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

def arg(name, default):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default

D = os.path.expanduser(sys.argv[1]); os.chdir(D)
F = float(arg("--fps", 24)); WD = arg("--work", "work"); EDL = arg("--edl", "edl.json"); LABEL = arg("--label", "")
PAPER = "--paper" in sys.argv          # the window on the site's paper instead of on its own blurred frame
W, H = 1080, 1920
WIN_W, WIN_H, WIN_Y, RADIUS = 660, 1170, 158, 34
FACE_W, FACE_CY = 0.355, 0.355                     # face-box width as a share of the canvas; where its centre sits
LOOK = "format=yuv420p,hqdn3d=2:1.5:3:3,eq=gamma=1.12:saturation=0.92"
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
faces = json.load(open(f"{WD}/faces.json"))
gains = json.load(open(f"{WD}/clip_gain.json")) if os.path.exists(f"{WD}/clip_gain.json") else {}
os.makedirs(f"{WD}/wc", exist_ok=True)

# the window's alpha mask and the frame drawn over the finished composite (hairline + optional place-and-date line)
m = Image.new("L", (WIN_W * 4, WIN_H * 4), 0)
ImageDraw.Draw(m).rounded_rectangle([0, 0, WIN_W * 4 - 1, WIN_H * 4 - 1], radius=RADIUS * 4, fill=255)
m.resize((WIN_W, WIN_H), Image.LANCZOS).save(f"{WD}/wc/mask.png")
ox = (W - WIN_W) // 2
top = Image.new("RGBA", (W * 2, H * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(top)
INKC = (31, 29, 26) if PAPER else (255, 255, 255)
d.rounded_rectangle([ox * 2 - 3, WIN_Y * 2 - 3, (ox + WIN_W) * 2 + 2, (WIN_Y + WIN_H) * 2 + 2], radius=RADIUS * 2 + 3, outline=INKC + (70 if PAPER else 150,), width=5)
if LABEL:
    f = ImageFont.truetype(os.path.join(REPO, "src/assets/og/plex-mono-500.ttf"), 52); gap = 13
    ws = [d.textlength(c, font=f) for c in LABEL]; x = W - (sum(ws) + gap * (len(LABEL) - 1)) / 2
    for c, w_ in zip(LABEL, ws): d.text((x, 1742 * 2), c, font=f, fill=((87, 83, 74, 255) if PAPER else (226, 220, 208, 150))); x += w_ + gap
top.resize((W, H), Image.LANCZOS).save(f"{WD}/wc/top.png")
Image.new("RGB", (W, H), (240, 237, 230)).save(f"{WD}/wc/paper.png")     # a touch under the site's paper so the grade's ×1.04 does not clip it

def graph(src):
    fc = faces[os.path.basename(src)]; s = FACE_W / fc["w"]
    sw, sh = int(round(W * s / 2)) * 2, int(round(H * s / 2)) * 2
    x0 = int(max(0, min(sw - WIN_W, fc["cx"] * sw - WIN_W / 2)))
    y0 = int(max(0, min(sh - WIN_H, fc["cy"] * sh - (FACE_CY * H - WIN_Y))))
    return (f"[0:v]{LOOK},split[a][b];"
            f"[a]scale={sw}:{sh}:flags=lanczos,crop={WIN_W}:{WIN_H}:{x0}:{y0}[fg];[fg][1:v]alphamerge[fgm];"
            # paper = the picture's own frames flattened to one colour, so the film's clock stays the camera's (see the 25 fps note below)
            + (f"[b]scale=54:96,format=rgb24,lutrgb=r=240:g=237:b=230,scale={W}:{H}:flags=neighbor,format=yuv420p[bg];" if PAPER else
               f"[b]scale=216:384,gblur=sigma=9,scale={W}:{H}:flags=bicubic,eq=brightness=-0.20:saturation=0.75[bg];") +
            f"[bg][fgm]overlay={ox}:{WIN_Y}[c];[c][2:v]overlay=0:0,format=yuv420p[o]")

if "--still" in sys.argv:
    i = sys.argv.index("--still"); t, out = float(sys.argv[i + 1]), sys.argv[i + 2]
    keep = json.load(open(EDL))["keep"]; acc = 0.0
    for a, b, src in keep:
        if acc + (b - a) > t: break
        acc += b - a
    src = os.path.expanduser(src)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a + (t - acc):.4f}", "-i", src, "-i", f"{WD}/wc/mask.png", "-i", f"{WD}/wc/top.png", "-i", f"{WD}/wc/paper.png",
                    "-filter_complex", graph(src), "-map", "[o]", "-frames:v", "1", out], check=True)
    print(out, os.path.basename(src)); sys.exit()

keep = json.load(open(EDL))["keep"]; vl, al, t = [], [], 0.0
for i, (a, b, src) in enumerate(keep):
    src = os.path.expanduser(src); a = round(a * F) / F; d_ = max(2, round((b - a) * F)) / F; fd = min(0.008, d_ / 4)
    # the stills are looped AT THE FILM'S FRAME RATE: a looped image defaults to 25 fps, and with the paper as the base of
    # the overlay that made the output run on a 25 fps clock — every picture frame 1–2 frames late and one dropped a second
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.6f}", "-t", f"{d_:.6f}", "-i", src, "-framerate", f"{F:g}", "-loop", "1", "-i", f"{WD}/wc/mask.png",
                    "-framerate", f"{F:g}", "-loop", "1", "-i", f"{WD}/wc/top.png", "-framerate", f"{F:g}", "-loop", "1", "-i", f"{WD}/wc/paper.png", "-filter_complex", graph(src), "-map", "[o]", "-an", "-r", f"{F:g}", "-frames:v", str(int(round(d_ * F))),
                    "-c:v", "hevc_videotoolbox", "-b:v", "30M", "-tag:v", "hvc1", "-pix_fmt", "yuv420p", f"{WD}/wc/v{i:03d}.mov"], check=True)
    g = gains.get(os.path.basename(src), 0.0)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.6f}", "-t", f"{d_:.6f}", "-i", src, "-vn", "-ac", "1", "-ar", "48000",
                    "-af", f"volume={g:.2f}dB,afade=t=in:d={fd},afade=t=out:st={d_ - fd:.6f}:d={fd}", f"{WD}/wc/a{i:03d}.wav"], check=True)
    vl.append(f"file 'v{i:03d}.mov'"); al.append(f"file 'a{i:03d}.wav'"); t += d_
    if i % 20 == 0: print(f"seg {i}/{len(keep)}  {t:.1f}s", flush=True)
open(f"{WD}/wc/vlist.txt", "w").write("\n".join(vl)); open(f"{WD}/wc/alist.txt", "w").write("\n".join(al))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{WD}/wc/vlist.txt", "-c", "copy", f"{WD}/video_cut.mov"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{WD}/wc/alist.txt", "-c", "copy", f"{WD}/audio_cut.wav"], check=True)
pv = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{WD}/video_cut.mov"], capture_output=True, text=True).stdout)
pa = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{WD}/audio_cut.wav"], capture_output=True, text=True).stdout)
print(f"{len(keep)} keeps · video {pv:.3f}s · audio {pa:.3f}s · planned {t:.3f}s · drift {1000 * (pv - pa):.0f} ms")
if abs(pv - pa) > 0.045: sys.exit("!! picture and sound differ by more than a frame — do not go on")

# picture-timing gate: the motion inside the window must line up with the raw take frame for frame (0 offset) on a
# handful of keeps — a composite can be the right length and still be late (see the 25 fps note above)
import numpy as np
def _fr(src_, ss, n, vf):
    o = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{ss:.5f}", "-i", src_, "-frames:v", str(n), "-vf", vf + ",format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    return np.frombuffer(o, dtype=np.uint8).astype(np.float32).reshape(-1, 146 * 82)
segs, t = [], 0.0
for a, b, src in keep:
    a = round(a * F) / F; d_ = max(2, round((b - a) * F)) / F; segs.append((t, a, d_, os.path.expanduser(src))); t += d_
long_ = [i for i, s_ in enumerate(segs) if s_[2] >= 2.5]
bad = 0
for i in [long_[k] for k in sorted({0, len(long_) // 4, len(long_) // 2, 3 * len(long_) // 4, len(long_) - 1})]:
    t0, a, d_, src = segs[i]; n = int(d_ * F) - 2
    fc = faces[os.path.basename(src)]; s_ = FACE_W / fc["w"]; sw, sh = int(round(W * s_ / 2)) * 2, int(round(H * s_ / 2)) * 2
    x0 = int(max(0, min(sw - WIN_W, fc["cx"] * sw - WIN_W / 2))); y0 = int(max(0, min(sh - WIN_H, fc["cy"] * sh - (FACE_CY * H - WIN_Y))))
    A = _fr(f"{WD}/video_cut.mov", t0, n, f"crop={WIN_W}:{WIN_H}:{ox}:{WIN_Y},scale=82:146")
    B = _fr(src, a - 4 / F, n + 8, f"scale={sw}:{sh},crop={WIN_W}:{WIN_H}:{x0}:{y0},scale=82:146")
    ma = np.abs(np.diff(A, axis=0)).mean(1); mb = np.abs(np.diff(B, axis=0)).mean(1); ma = (ma - ma.mean()) / (ma.std() + 1e-6)
    sc = []
    for k in range(9):
        g = mb[k:k + len(ma)]; sc.append(float((ma * (g - g.mean()) / (g.std() + 1e-6)).mean()))
    off = int(np.argmax(sc)) - 4; weak = max(sc) < 0.5
    print(f"picture timing, keep {i} at {t0:.1f}s: offset {off:+d} frames (correlation {max(sc):.2f}{', too still to tell' if weak else ''})")
    if off != 0 and not weak: bad += 1
if bad: sys.exit("!! the picture is not frame-aligned with the raw takes — do not go on")
