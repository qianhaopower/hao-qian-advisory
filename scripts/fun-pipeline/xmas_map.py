#!/usr/bin/env python3
"""Christmas-tree walk — the one mapping every render uses: output pixel -> source pixel.

  output px q  ->  pinned picture u (tree on VP, natural size)       u  = (q / k - target) / zoom + VP
               ->  with the step's parallax undone                    u' = u + gain * [s * (u - VP) + b] * rho(u)
               ->  the frame as shot (roll and position of the hand)  x  = R(roll) (u' - VP) + tree
Inputs: work/track.json (xmas_track.py), work/stab.npz + work/rho.f16 (xmas_stab.py). All in proxy px
(1080 x 1920); `src_scale` = 2 reads the 4K original with the same numbers."""
import os, json, math
import numpy as np, cv2
from scipy.ndimage import gaussian_filter1d


class Walk:
    def __init__(self, work):
        T = json.load(open(os.path.join(work, "track.json")))["frames"]
        self.N = len(T)
        self.cx = np.array([t["cx"] for t in T]); self.cy = np.array([t["cy"] for t in T])
        self.hh_raw = np.array([t["hh"] for t in T])
        self.hh = np.exp(gaussian_filter1d(np.log(self.hh_raw), 12))          # size: smooth, a zoom must not tremble
        r = np.array([t["roll"] for t in T]); self.roll = r - gaussian_filter1d(r, 45)
        self.cxs = gaussian_filter1d(self.cx, 30); self.cys = gaussian_filter1d(self.cy, 30)   # where the hand was aiming
        d = np.load(os.path.join(work, "stab.npz"))
        self.s, self.bx, self.by = d["s"], d["bx"], d["by"]
        self.VP = (float(d["vp"][0]), float(d["vp"][1]))
        self.GW, self.GH = int(d["grid"][0]), int(d["grid"][1])
        self.rho = np.memmap(os.path.join(work, "rho.f16"), np.float16, "r", shape=(self.N, self.GH, self.GW))
        self._grid = {}

    def grid(self, ow, oh):
        if (ow, oh) not in self._grid:
            ys, xs = np.mgrid[0:oh, 0:ow].astype(np.float32)
            self._grid[(ow, oh)] = (xs, ys)
        return self._grid[(ow, oh)]

    def maps(self, f, zoom, target, ow, oh, gain=1.0, src_scale=1.0):
        """map_x, map_y for cv2.remap: where output pixel (x, y) reads from in source frame f.
        target = where the tree sits in the output, in proxy px of a 1080-wide frame."""
        f = int(max(0, min(self.N - 1, f)))
        k = ow / 1080.0
        xs, ys = self.grid(ow, oh)
        ux = (xs / k - target[0]) / zoom + self.VP[0]
        uy = (ys / k - target[1]) / zoom + self.VP[1]
        if gain:
            cell = 1080.0 / self.GW
            rho = cv2.remap(np.asarray(self.rho[f], np.float32), (ux / cell - 0.5).astype(np.float32), (uy / cell - 0.5).astype(np.float32),
                            cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            g = gain * rho
            dx = (self.s[f] * (ux - self.VP[0]) + self.bx[f]) * g
            dy = (self.s[f] * (uy - self.VP[1]) + self.by[f]) * g
            ux = ux + dx; uy = uy + dy
        a = self.roll[f]
        c, s = math.cos(a), math.sin(a)
        rx = ux - self.VP[0]; ry = uy - self.VP[1]
        mx = (c * rx - s * ry + self.cx[f]) * src_scale
        my = (s * rx + c * ry + self.cy[f]) * src_scale
        return mx.astype(np.float32), my.astype(np.float32)
