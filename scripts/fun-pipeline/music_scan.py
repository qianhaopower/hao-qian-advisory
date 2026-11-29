#!/usr/bin/env python3
"""Scan candidate music: length, tempo, energy contour (to pick a cue and cut to its beat)."""
import sys, subprocess, numpy as np
SR = 22050
def load(p):
    raw = subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)
def onset_env(x, hop=512, n=2048):
    win = np.hanning(n)
    frames = np.lib.stride_tricks.sliding_window_view(x, n)[::hop]
    S = np.abs(np.fft.rfft(frames*win, axis=1))
    L = np.log1p(50*S)
    d = np.maximum(L[1:]-L[:-1], 0).sum(axis=1)
    return d, SR/hop
def tempo(env, fps):
    e = env - env.mean()
    ac = np.correlate(e, e, "full")[len(e)-1:]
    lo, hi = int(fps*60/200), int(fps*60/60)
    lag = lo + np.argmax(ac[lo:hi])
    return 60*fps/lag
bars = " ▁▂▃▄▅▆▇█"
for p in sys.argv[1:]:
    x = load(p); dur = len(x)/SR
    env, fps = onset_env(x)
    bpm = tempo(env, fps)
    step = 2.0
    n = int(dur/step)
    rms = np.array([np.sqrt(np.mean(x[int(i*step*SR):int((i+1)*step*SR)]**2)) for i in range(n)])
    db = 20*np.log10(rms+1e-9)
    lo, hi = -40, db.max()
    line = "".join(bars[int(np.clip((d-lo)/(hi-lo),0,1)*8)] for d in db)
    print(f"{p.split('/')[-1]:28s} {dur:6.1f}s  ~{bpm:5.1f} bpm  peak-rms {db.max():.1f} dB")
    print("   " + line + "   (2 s per cell)")
