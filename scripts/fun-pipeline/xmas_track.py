#!/usr/bin/env python3
"""Christmas-tree walk (IMG_3404.MOV): where is the tree, and how big, in every frame.

The film's effects (hold the tree still while the corridor stretches, then rush) all need one curve:
the tree's position and size through the walk. The tree is followed from a tight box in frame 0 by the
motion of its own corners: frame to frame, Lucas-Kanade flow on the points inside the box, one similarity
(scale + shift + roll) fitted with RANSAC, the box moved by it. (Finding it by colour failed: the fish tank
beside it is greener than the tree.)

  xmas_track.py <proxy.mp4> <work-dir>     -> <work>/track.json  (+ <work>/look/track_*.jpg to check by eye)
proxy.mp4 = the clip at 1080x1920 SDR, every frame (see README). Run with /usr/bin/python3 (cv2, numpy)."""
import os, sys, json, math
import numpy as np, cv2

SRC, WORK = sys.argv[1], sys.argv[2]
SEED = (546.0, 825.0, 30.0, 51.0)        # frame 0 at 1080x1920: tree centre x, centre y, half-width, half-height

LK = dict(winSize=(21, 21), maxLevel=3, criteria=(cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 30, 0.01))


def corners(gray, cx, cy, hw, hh):
    H, W = gray.shape
    x0, x1 = int(max(0, cx - hw * 0.95)), int(min(W, cx + hw * 0.95))
    y0, y1 = int(max(0, cy - hh * 0.95)), int(min(H, cy + hh * 0.95))
    if x1 - x0 < 8 or y1 - y0 < 8:
        return None
    roi = gray[y0:y1, x0:x1]
    md = max(3, int(min(hw, hh) / 9))
    p = cv2.goodFeaturesToTrack(roi, maxCorners=260, qualityLevel=0.01, minDistance=md, blockSize=5)
    if p is None:
        return None
    p = p.reshape(-1, 2) + [x0, y0]
    return p.astype(np.float32)


def main():
    os.makedirs(os.path.join(WORK, "look"), exist_ok=True)
    cap = cv2.VideoCapture(SRC)
    cx, cy, hw, hh = SEED
    roll = 0.0
    out = []
    prev = None
    i = 0
    while True:
        ok, img = cap.read()
        if not ok:
            break
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        ninl = 0
        if prev is not None:
            p0 = corners(prev, cx, cy, hw, hh)
            if p0 is not None and len(p0) >= 6:
                p1, st, err = cv2.calcOpticalFlowPyrLK(prev, gray, p0, None, **LK)
                back, st2, _ = cv2.calcOpticalFlowPyrLK(gray, prev, p1, None, **LK)
                good = (st.ravel() == 1) & (st2.ravel() == 1) & (np.abs(back - p0).max(axis=1) < 0.7)
                if good.sum() >= 6:
                    M, inl = cv2.estimateAffinePartial2D(p0[good], p1[good], method=cv2.RANSAC, ransacReprojThreshold=1.2, maxIters=2000, confidence=0.995)
                    if M is not None:
                        s = math.hypot(M[0, 0], M[1, 0])
                        if 0.9 < s < 1.12:
                            ncx = M[0, 0] * cx + M[0, 1] * cy + M[0, 2]
                            ncy = M[1, 0] * cx + M[1, 1] * cy + M[1, 2]
                            cx, cy = float(ncx), float(ncy)
                            hw *= s; hh *= s
                            roll += math.atan2(M[1, 0], M[0, 0])
                            ninl = int(inl.sum())
        out.append(dict(f=i, cx=cx, cy=cy, hw=hw, hh=hh, roll=roll, n=ninl))
        if i % 120 == 0 or i in (30, 60, 90):
            dbg = img.copy()
            cv2.rectangle(dbg, (int(cx - hw), int(cy - hh)), (int(cx + hw), int(cy + hh)), (0, 0, 255), 3)
            cv2.putText(dbg, "f%d h=%.0f n=%d" % (i, 2 * hh, ninl), (20, 60), cv2.FONT_HERSHEY_SIMPLEX, 1.6, (0, 255, 255), 4, cv2.LINE_AA)
            cv2.imwrite(os.path.join(WORK, "look", "track_%04d.jpg" % i), cv2.resize(dbg, (360, 640)), [cv2.IMWRITE_JPEG_QUALITY, 85])
            print("frame", i, "c=(%.0f, %.0f) h=%.0f inliers=%d" % (cx, cy, 2 * hh, ninl), flush=True)
        prev = gray
        i += 1
    json.dump(dict(pw=1080, ph=1920, fps=60, frames=out), open(os.path.join(WORK, "track.json"), "w"))
    print("frames", len(out))


if __name__ == "__main__":
    main()
