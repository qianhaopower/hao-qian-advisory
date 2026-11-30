#!/usr/bin/env python3
"""Christmas-tree walk — take the walking out of the picture.

Pinning the far tree (xmas_track.py) removes the hand's turning, and by doing so pushes every step's
bounce, sway and surge into the near field: floor, walls and fish tank jitter around a tree that stands
still (Hao, on the first test: "树一直没变，但是四周…还是抖来抖去的"). That jitter is parallax — a camera that
moves a few centimetres shifts near things a lot and far things not at all — so no single shift or crop of
the whole frame can remove it. It has to be undone in proportion to nearness.

Nearness comes free from the walk itself: with the tree pinned, walking forward makes every pixel flow away
from the tree at a rate proportional to 1/depth. So
  rho(p)   = the slow (0.5 s smoothed) outward flow at p, divided by its distance from the tree
  F_t(p)   = this frame's flow  ~  A(t) * r * rho  +  V(t) * rho         r = p - tree
             A = forward speed (surge), V = sideways / up-down speed (sway, bounce)
Per frame the three numbers (A, Vx, Vy) are fitted over the whole picture; their fast part (the gait) is
summed into a displacement, and the render samples each pixel at p + [s(t) * r + b(t)] * rho(p).

  xmas_stab.py <proxy.mp4> <work-dir>            -> <work>/stab.npz (s, bx, by per frame)  +  <work>/rho.f16 (N x 320 x 180)
  xmas_stab.py <proxy.mp4> <work-dir> --refine   one more round on the already-corrected picture: what is left is
                                                 measured again and added (nearness is cleaner the second time)
Run with /usr/bin/python3 (cv2, numpy, scipy). Needs work/track.json."""
import os, sys, json, math
import numpy as np, cv2
from scipy.ndimage import gaussian_filter1d

SRC, WORK = sys.argv[1], sys.argv[2]
REFINE = "--refine" in sys.argv
VP = (540.0, 800.0)                      # where the pinned tree sits, proxy px (1080 x 1920 grid)
AW, AH = 360, 640                        # frames the flow is computed on (proxy / 3)
GW, GH = 180, 320                        # grid the flow fields are stored on (proxy / 6)
SIG_SLOW = 18                            # frames: what counts as "the walk" rather than "the steps"
SIG_HP = 45                              # frames: displacement slower than this is camera drift, left alone

T = json.load(open(os.path.join(WORK, "track.json")))["frames"]
N = len(T)
cx = np.array([t["cx"] for t in T]); cy = np.array([t["cy"] for t in T])
roll = np.array([t["roll"] for t in T]); roll = roll - gaussian_filter1d(roll, 45)


def pin_matrix(f, k=AW / 1080.0):
    """proxy frame -> pinned frame at natural size (tree centre on VP, hand roll removed), scaled by k."""
    a = -roll[f]
    c, s = math.cos(a) * k, math.sin(a) * k
    return np.float32([[c, -s, VP[0] * k - (c * cx[f] - s * cy[f])], [s, c, VP[1] * k - (s * cx[f] + c * cy[f])]])


def main():
    wk = None
    if REFINE:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        from xmas_map import Walk
        wk = Walk(WORK)
    cap = cv2.VideoCapture(SRC)
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    F = np.zeros((N, GH, GW, 2), np.float32)             # flow f -> f+1 in proxy px
    Wt = np.zeros((N, GH, GW), np.float32)               # weight: inside the source frame and textured
    prev = None
    ones = np.full((1920, 1080), 255, np.uint8)
    for f in range(N):
        ok, img = cap.read()
        if not ok:
            break
        if wk is not None:                                # the picture as corrected so far
            mx, my = wk.maps(f, 1.0, VP, AW, AH, gain=1.0)
            g = cv2.cvtColor(cv2.remap(cv2.GaussianBlur(img, (0, 0), 1.2), mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), cv2.COLOR_BGR2GRAY)
            valid = ((mx > 1) & (mx < 1078) & (my > 1) & (my < 1918)).astype(np.uint8) * 255
        else:
            M = pin_matrix(f)
            g = cv2.cvtColor(cv2.warpAffine(img, M, (AW, AH), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE), cv2.COLOR_BGR2GRAY)
            valid = cv2.warpAffine(ones, M, (AW, AH), flags=cv2.INTER_NEAREST, borderValue=0)
        if prev is not None:
            fl = dis.calc(prev[0], g, None)
            F[f - 1] = cv2.resize(fl, (GW, GH), interpolation=cv2.INTER_AREA) * (1080.0 / AW)
            gx = cv2.Sobel(prev[0], cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(prev[0], cv2.CV_32F, 0, 1, ksize=3)
            tex = cv2.resize(np.sqrt(gx * gx + gy * gy), (GW, GH), interpolation=cv2.INTER_AREA)
            v = cv2.resize((np.minimum(prev[1], valid) > 0).astype(np.float32), (GW, GH), interpolation=cv2.INTER_AREA)
            Wt[f - 1] = np.clip(tex / 20.0, 0.05, 1.0) * (v > 0.99)
        prev = (g, valid)
        if f % 300 == 0:
            print("flow", f, flush=True)
    F[N - 1] = F[N - 2]; Wt[N - 1] = Wt[N - 2]

    # the slow field and nearness
    S = gaussian_filter1d(F, SIG_SLOW, axis=0, mode="nearest")
    ys, xs = np.mgrid[0:GH, 0:GW].astype(np.float32)
    rx = (xs + 0.5) * (1080.0 / GW) - VP[0]; ry = (ys + 0.5) * (1920.0 / GH) - VP[1]
    r2 = rx * rx + ry * ry
    rho = (S[..., 0] * rx + S[..., 1] * ry) / np.maximum(r2, 1.0)
    rho = np.clip(rho, 0.0, None)
    # Nearness must be SMOOTH across the picture: the first render used it almost raw (1.5 cells of blur) and the
    # iron bars of the front door came out wavy — a displacement that changes from bar to bar bends straight lines.
    # So: a wide blur (8 cells = 48 px), trusting textured places more than blank wall.
    Wbar = gaussian_filter1d(Wt, SIG_SLOW, axis=0, mode="nearest")
    for f in range(N):
        rho[f] = cv2.GaussianBlur(rho[f] * Wbar[f], (0, 0), 8) / (cv2.GaussianBlur(Wbar[f], (0, 0), 8) + 1e-4)
    del Wbar
    far = r2 > 90.0 ** 2                                  # the fit ignores the far end (no parallax there, only noise)

    # per-frame fit of (A, Vx, Vy)
    A = np.ones(N); Vx = np.zeros(N); Vy = np.zeros(N)
    for f in range(N):
        rh = rho[f]; w = Wt[f] * far
        fx, fy = F[f, ..., 0], F[f, ..., 1]
        for it in range(3):
            a11 = np.sum(w * rh * rh * r2); a12 = np.sum(w * rh * rh * rx); a13 = np.sum(w * rh * rh * ry)
            a22 = np.sum(w * rh * rh)
            b1 = np.sum(w * rh * (rx * fx + ry * fy)); b2 = np.sum(w * rh * fx); b3 = np.sum(w * rh * fy)
            Mx = np.array([[a11, a12, a13], [a12, a22, 0.0], [a13, 0.0, a22]]) + np.eye(3) * 1e-9
            sol = np.linalg.solve(Mx, np.array([b1, b2, b3]))
            ex = fx - (sol[0] * rx + sol[1]) * rh; ey = fy - (sol[0] * ry + sol[2]) * rh
            e = np.sqrt(ex * ex + ey * ey)
            w = Wt[f] * far / (1.0 + (e / 1.5) ** 2)       # robust: moving things (the ball) and bad flow count less
        A[f], Vx[f], Vy[f] = sol
    a_fast = A - gaussian_filter1d(A, SIG_SLOW, mode="nearest")
    vx_fast = Vx - gaussian_filter1d(Vx, SIG_SLOW, mode="nearest"); vy_fast = Vy - gaussian_filter1d(Vy, SIG_SLOW, mode="nearest")

    def hp(x):
        c = np.cumsum(x)
        return c - gaussian_filter1d(c, SIG_HP, mode="nearest")

    s, bx, by = hp(a_fast), hp(vx_fast), hp(vy_fast)
    if wk is not None:                                    # this round measured what the last one left
        print("left over after the previous round, at the bottom of the frame (px rms): surge %.2f  sway %.2f  bounce %.2f" % tuple(
            float(np.sqrt(np.mean((d * rho[:, GH - 20, GW // 2]) ** 2))) for d in (s * (1920 - VP[1]), bx, by)))
        s, bx, by = wk.s + s, wk.bx + bx, wk.by + by
        del wk

    # how much of the jitter does the model explain?  (flow minus the slow walk, before and after)
    res0 = res1 = 0.0; wsum = 0.0
    for f in range(0, N, 7):
        rh = rho[f]; w = Wt[f] * far
        dx = F[f, ..., 0] - S[f, ..., 0]; dy = F[f, ..., 1] - S[f, ..., 1]
        ex = dx - (a_fast[f] * rx + vx_fast[f]) * rh; ey = dy - (a_fast[f] * ry + vy_fast[f]) * rh
        res0 += np.sum(w * (dx * dx + dy * dy)); res1 += np.sum(w * (ex * ex + ey * ey)); wsum += np.sum(w)
    print("frame-to-frame jitter (proxy px rms): before %.3f  after %.3f" % (math.sqrt(res0 / wsum), math.sqrt(res1 / wsum)))
    edge = rho[:, GH - 20, GW // 2]                        # nearness at the bottom middle of the frame
    for name, d in (("surge  s*r", s * (1920 - VP[1])), ("sway   bx", bx), ("bounce by", by)):
        amp = d * edge
        print("%s: displacement at the bottom of the frame, px rms %.1f  max %.1f" % (name, float(np.sqrt(np.mean(amp ** 2))), float(np.abs(amp).max())))

    np.savez(os.path.join(WORK, "stab.npz"), s=s, bx=bx, by=by, A=A, Vx=Vx, Vy=Vy, vp=np.array(VP), grid=np.array([GW, GH]))
    rho.astype(np.float16).tofile(os.path.join(WORK, "rho.f16.new"))
    os.replace(os.path.join(WORK, "rho.f16.new"), os.path.join(WORK, "rho.f16"))
    print("saved", N, "frames")


if __name__ == "__main__":
    main()
