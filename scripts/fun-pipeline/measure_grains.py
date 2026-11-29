#!/usr/bin/env python3
"""Measure the cracked-pepper grains on the 4K freeze frame. Reference: the cap skirt in the same
frame (about 38 mm). A grain's passing size = the short side of its tightest box."""
import cv2, numpy as np, json, sys
N = int(sys.argv[1]) if len(sys.argv) > 1 else 77
CAP_MM = 38.0
im = cv2.imread(f"k4/k{N:04d}.jpg")
H, W = im.shape[:2]
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
# cap skirt: metal (bright, grey) rows — find the widest run in the band above the glass shoulder
metal = ((hsv[..., 1] < 45) & (hsv[..., 2] > 120)).astype(np.uint8)
best = (0, 0, 0, 0)
for y in range(1100, 1700, 4):
    row = metal[y, :1300]
    xs = np.flatnonzero(row)
    if len(xs) < 300: continue
    # longest contiguous-ish run (gaps < 25 px)
    cuts = np.flatnonzero(np.diff(xs) > 25)
    starts = np.r_[0, cuts + 1]; ends = np.r_[cuts, len(xs) - 1]
    k = np.argmax(xs[ends] - xs[starts])
    w = xs[ends[k]] - xs[starts[k]]
    if w > best[0]: best = (int(w), int(y), int(xs[starts[k]]), int(xs[ends[k]]))
cap_w, cap_y, cap_x0, cap_x1 = best
px_per_mm = cap_w / CAP_MM
print("cap skirt width", cap_w, "px at y", cap_y, "x", cap_x0, cap_x1, "-> px/mm", round(px_per_mm, 2))
# grains: pale beige fragments inside the body window
x0, x1, y0, y1 = 120, 1120, 1800, 3500
sub = hsv[y0:y1, x0:x1]
pale = ((sub[..., 0] > 12) & (sub[..., 0] < 40) & (sub[..., 1] > 35) & (sub[..., 1] < 150) & (sub[..., 2] > 150)).astype(np.uint8) * 255
pale = cv2.morphologyEx(pale, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
dist = cv2.distanceTransform(pale, cv2.DIST_L2, 5)
pk = (dist == cv2.dilate(dist, np.ones((31, 31), np.uint8))) & (dist > 14)
n, markers = cv2.connectedComponents(pk.astype(np.uint8))
markers = markers + 1; markers[pale == 0] = 0
unknown = (pale > 0) & (~pk)
m2 = markers.copy(); m2[unknown] = 0
m2[pale == 0] = 1
ws = cv2.watershed(cv2.cvtColor(sub, cv2.COLOR_HSV2BGR), m2.astype(np.int32))
grains = []
for k in range(2, n + 1):
    msk = (ws == k).astype(np.uint8)
    a = int(msk.sum())
    if a < 1500: continue
    cs, _ = cv2.findContours(msk, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    c = max(cs, key=cv2.contourArea)
    (cx, cy), (w, h), ang = cv2.minAreaRect(c)
    short, long_ = min(w, h), max(w, h)
    if long_ / max(short, 1) > 2.6 or short < 30: continue
    hull = cv2.convexHull(c)
    if cv2.contourArea(c) / max(cv2.contourArea(hull), 1) < 0.8: continue
    pts = (c.reshape(-1, 2) + [x0, y0]).tolist()
    grains.append(dict(cx=float(cx + x0), cy=float(cy + y0), short_px=float(short), long_px=float(long_),
                       short_mm=float(short / px_per_mm), long_mm=float(long_ / px_per_mm), angle=float(ang), contour=pts))
sm = np.array([q["short_mm"] for q in grains]); lg = np.array([q["long_mm"] for q in grains])
print(len(grains), "grains measured")
print("passing size (short side): median %.2f mm  p10 %.2f  p90 %.2f  min %.2f" % (np.median(sm), np.percentile(sm, 10), np.percentile(sm, 90), sm.min()))
print("long side: median %.2f mm  max %.2f" % (np.median(lg), lg.max()))
json.dump(dict(frame=N, px_per_mm=float(px_per_mm), cap=dict(y=cap_y, x0=cap_x0, x1=cap_x1), cap_mm=CAP_MM,
               grains=grains, short_mm_median=float(np.median(sm)), short_mm_min=float(sm.min()), long_mm_median=float(np.median(lg))),
          open("grains.json", "w"))
vis = im.copy()
cv2.line(vis, (cap_x0, cap_y), (cap_x1, cap_y), (255, 220, 0), 5)
for q in grains:
    cv2.polylines(vis, [np.array(q["contour"], np.int32)], True, (0, 255, 0), 3)
cv2.imwrite("look/grains_measured.jpg", vis[900:3700, 0:1500][::2, ::2], [cv2.IMWRITE_JPEG_QUALITY, 88])
