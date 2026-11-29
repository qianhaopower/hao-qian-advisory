#!/usr/bin/env python3
"""Measure the shaker lid and its holes on the 4K freeze frame (real pixels, one stated reference:
the lid of a standard 2 oz paneled shaker is about 38 mm across)."""
import cv2, numpy as np, json, sys
N = int(sys.argv[1]) if len(sys.argv) > 1 else 115
LID_MM = 38.0
im = cv2.imread(f"k4/k{N:04d}.jpg")
ox, oy = 100, 1500
roi = im[oy:3100, ox:1900]
g = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)
hsv = cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)
# lid = bright, low-saturation metal
m = ((hsv[..., 2] > 150) & (hsv[..., 1] < 60)).astype(np.uint8) * 255
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (81, 81)))
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))
cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
c = max(cs, key=cv2.contourArea)
hull = cv2.convexHull(c)
(ex, ey), (ea, eb), eang = cv2.fitEllipse(hull)
print("lid ellipse centre", round(ex), round(ey), "axes", round(ea), round(eb), "angle", round(eang, 1))
major = max(ea, eb)
px_per_mm = major / LID_MM
# holes = dark dips inside the lid: black-hat, then per-hole FWHM
gs = cv2.GaussianBlur(g, (0, 0), 3)
bh = cv2.morphologyEx(gs, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (121, 121)))
lidmask = np.zeros_like(g); cv2.ellipse(lidmask, ((ex, ey), (ea * 0.86, eb * 0.86), eang), 255, -1)
bh[lidmask == 0] = 0
t = (bh > 0.30 * bh.max()).astype(np.uint8)
n, lab, st, cen = cv2.connectedComponentsWithStats(t)
holes = []
for i in range(1, n):
    a = st[i, cv2.CC_STAT_AREA]
    if a < 150: continue
    cx, cy = cen[i]
    # FWHM of the dip around this centre: local floor vs local metal level
    r = 70
    x0, y0 = int(cx) - r, int(cy) - r
    patch = gs[y0:y0 + 2 * r, x0:x0 + 2 * r].astype(np.float32)
    floor = np.percentile(patch, 1); top = np.percentile(patch, 75)
    half = (floor + top) / 2
    core = (patch < half).astype(np.uint8)
    nn, ll, ss, cc = cv2.connectedComponentsWithStats(core)
    k = ll[r, r] if ll[r, r] > 0 else (1 + np.argmax(ss[1:, cv2.CC_STAT_AREA]) if nn > 1 else 0)
    if k == 0: continue
    area = ss[k, cv2.CC_STAT_AREA]
    d = 2 * np.sqrt(area / np.pi)
    # stamped letters near the rim also read as dark dips: real holes sit within 0.345 x lid width of the centre
    if np.hypot(cx - ex, cy - ey) > 0.345 * major: continue
    holes.append(dict(x=float(cx + ox), y=float(cy + oy), d_px=float(d), d_mm=float(d / px_per_mm), depth=float(top - floor)))
holes.sort(key=lambda h: (round(h["y"] / 120), h["x"]))
ds = np.array([h["d_mm"] for h in holes])
print(len(holes), "holes; px/mm", round(px_per_mm, 2))
for h in holes: print("  (%.0f, %.0f)  d = %.0f px = %.2f mm  depth %.0f" % (h["x"], h["y"], h["d_px"], h["d_mm"], h["depth"]))
print("hole diameter: median %.2f mm, min %.2f, max %.2f" % (np.median(ds), ds.min(), ds.max()))
out = dict(frame=N, lid=dict(cx=float(ex + ox), cy=float(ey + oy), a=float(ea), b=float(eb), angle=float(eang)),
           px_per_mm=float(px_per_mm), lid_mm=LID_MM, holes=holes, hole_mm_median=float(np.median(ds)))
json.dump(out, open("lid.json", "w"), indent=1)
vis = roi.copy()
cv2.ellipse(vis, ((ex, ey), (ea, eb), eang), (255, 220, 0), 4)
for i, h in enumerate(holes):
    cv2.circle(vis, (int(h["x"] - ox), int(h["y"] - oy)), int(h["d_px"] / 2), (0, 255, 0), 3)
    cv2.putText(vis, str(i + 1), (int(h["x"] - ox) + 30, int(h["y"] - oy) - 30), cv2.FONT_HERSHEY_SIMPLEX, 1.4, (0, 255, 255), 3)
cv2.imwrite("look/lid_measured.jpg", vis[::2, ::2], [cv2.IMWRITE_JPEG_QUALITY, 88])
