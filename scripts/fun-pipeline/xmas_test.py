#!/usr/bin/env python3
"""Christmas-tree walk — effect test (silent, half size): does the corridor stretch?

One 35 s walk from the front door to the tree (IMG_3404.MOV). Three moves, all driven by work/track.json:
  1. crash zoom   the door, then a snap to the far end: that is where we are going
  2. the stretch  dolly zoom: he walks, the picture widens by exactly as much as the tree grows, so the
                  tree stays the same size while the corridor keeps unfolding around it
  3. the rush     the lock lets go: the rest of the corridor at ~6x with the frames averaged (blur at
                  the edges, the tree sharp in the middle), landing in slow motion at the tree
  xmas_test.py <proxy.mp4> <work-dir> [out.mp4]
Run with /usr/bin/python3 (cv2, numpy, scipy)."""
import os, sys, json, math, subprocess
import numpy as np, cv2
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d

SRC, WORK = sys.argv[1], sys.argv[2]
OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(WORK, "test_v0.mp4")
OW, OH, FPS = 540, 960, 30
K = OW / 1080.0                                        # output px per proxy px at zoom 1

T = json.load(open(os.path.join(WORK, "track.json")))["frames"]
N = len(T)
cx = np.array([t["cx"] for t in T]); cy = np.array([t["cy"] for t in T])
hh = np.exp(gaussian_filter1d(np.log(np.array([t["hh"] for t in T])), 12))      # size: smooth (a zoom must not tremble)
roll = np.array([t["roll"] for t in T]); roll = roll - gaussian_filter1d(roll, 45)   # only the hand's wobble, not the drift

# ---------- the plan (seconds of film -> source frame) ----------
F_HOLD0, F_HOLD1, F_RUSH1 = 72, 960, 1800
KEYS = [(0.0, 0), (1.2, F_HOLD0), (6.7, F_HOLD1), (8.9, F_RUSH1), (14.4, N - 1)]
Fmap = PchipInterpolator([k[0] for k in KEYS], [k[1] for k in KEYS])
T_CRASH0, T_CRASH1 = 0.95, 1.2
DUR = KEYS[-1][0]
Z_MIN = 1.18                                           # room for the lock to move the frame
H_HOLD = hh[F_HOLD1] * Z_MIN                           # the tree's half-height during the stretch (proxy px)
TARGET = (540.0, 770.0)                                # where the tree sits while it is locked (proxy px)


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease(p):
    return p * p * (3 - 2 * p)


def zoom_for(f, tau):
    """zoom and lock weight for source frame f shown at film time tau."""
    fi = int(clamp(f, 0, N - 1))
    z_hold = H_HOLD / hh[fi]
    if tau < T_CRASH0:
        return Z_MIN, 1.0
    if tau < T_CRASH1:
        p = 1 - (1 - (tau - T_CRASH0) / (T_CRASH1 - T_CRASH0)) ** 3
        return Z_MIN + (z_hold - Z_MIN) * p, 1.0
    if f <= F_HOLD1:
        return max(z_hold, Z_MIN), 1.0
    p = ease(clamp((f - F_HOLD1) / (F_RUSH1 - F_HOLD1)))
    return Z_MIN + (1.0 - Z_MIN) * p, 1.0 - p


def matrix(f, tau):
    fi = int(clamp(f, 0, N - 1))
    z, w = zoom_for(f, tau)
    sx = w * cx[fi] + (1 - w) * 540.0; sy = w * cy[fi] + (1 - w) * 960.0          # this source point ...
    tx = w * TARGET[0] + (1 - w) * 540.0; ty = w * TARGET[1] + (1 - w) * 960.0    # ... lands here (proxy px, before K)
    a = -roll[fi] * w
    c, s = math.cos(a) * z * K, math.sin(a) * z * K
    return np.float32([[c, -s, tx * K - (c * sx - s * sy)], [s, c, ty * K - (s * sx + c * sy)]])


def main():
    cap = cv2.VideoCapture(SRC)
    pos = -1
    cur = None

    def get(f):
        nonlocal pos, cur
        while pos < f:
            ok, im = cap.read()
            if not ok:
                break
            cur = im; pos += 1
        return cur

    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "%dx%d" % (OW, OH), "-r", str(FPS), "-i", "-",
                            "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)
    nout = int(DUR * FPS)
    for k in range(nout):
        tau = k / FPS
        f0 = float(Fmap(tau)); f1 = float(Fmap(min(DUR, tau + 0.8 / FPS)))        # shutter open for 80 % of the frame
        idx = sorted(set(int(round(x)) for x in np.linspace(f0, max(f0, f1), max(1, min(18, int(f1 - f0) + 1)))))
        acc = np.zeros((OH, OW, 3), np.float32)
        for f in idx:
            im = get(f)
            acc += cv2.warpAffine(im, matrix(f, tau), (OW, OH), flags=cv2.INTER_AREA if zoom_for(f, tau)[0] * K < 0.75 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        enc.stdin.write((acc / len(idx)).round().astype(np.uint8).tobytes())
        if k % 60 == 0:
            print("t=%.1f src=%d n=%d zoom=%.2f" % (tau, int(f0), len(idx), zoom_for(f0, tau)[0]), flush=True)
    enc.stdin.close(); enc.wait()
    print(OUT)


if __name__ == "__main__":
    main()
