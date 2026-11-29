# fun-pipeline — one-off gag films

Films Hao makes for fun from a phone clip. No schedule, no format bible. On the site since 2026-11-29 as the
`fun` series ("Just for Fun") in `src/content/videos.ts`; archive in `~/Movies/Fun-videos/archive/` (+ Drive).

## 不可能的任务：撒胡椒 (2026-11-29)

A 46 s spy-thriller parody of one 15 s clip (`IMG_3389.MOV`, shot 2026-11-25): a restaurant pepper shaker
whose holes are smaller than the cracked pepper inside. Hao's brief: Mission-Impossible seriousness — HUD,
precise measurements following his hand — ending on the absurd finding 「屁也倒不出来」.

The joke needs the precision to be real, so nothing on screen is invented:

| On screen | Where it comes from |
| --- | --- |
| 13 holes, 1.6 mm | `measure_lid.py` on 4K frame 115 — half-depth width of each dark dip; scale = lid ≈ 38 mm (standard 2 oz paneled shaker) |
| grain 2.3 mm at its narrowest | `measure_grains.py` on 4K frame 77 — 37 pale fragments, short side of the tightest box; scale = cap skirt ≈ 38 mm |
| pass rate 0.00 % | 0 of the 37 measured grains are narrower than the median hole |
| 16 shakes | strokes counted from frame-to-frame motion (`SHAKES_1`, `SHAKES_2` in `pepper_film.py`) |
| "this grain was on the table before shake 01" | the two crumbs are already there at frame 184; the first stroke is frame 196 |

The 38 mm reference is an assumption about the shaker model, stated on screen as the scale.

Music: "Movement Proposition", Kevin MacLeod (incompetech.com), CC BY 4.0 — from 99.09 s of the track (a bar
line), cuts on its bar grid (bar = 1.904 s); the same piece's ticking bars return under the end card. Real
music only; the drawn sounds are UI sounds (ticks, beeps, whooshes, impacts). Post text must carry the credit.

### Rebuild

Work folder `~/Movies/Fun-videos/pepper-shaker/` (`music/`, `work/`). The clip is HLG: frames go through the
shared `scripts/video-pipeline/hlg709.cube`.

```sh
W=~/Movies/Fun-videos/pepper-shaker/work; SRC=~/Downloads/IMG_3389.MOV
LUT=scripts/video-pipeline/hlg709.cube
mkdir -p $W/frames $W/k4
# every frame at 1080x1920 (moving shots)
ffmpeg -i $SRC -map 0:v:0 -vf "scale=1080:1920:in_color_matrix=bt2020:flags=lanczos,format=rgb48le,lut3d=$LUT,format=rgb24" -q:v 2 $W/frames/f%04d.jpg
# the freeze frames at 4K: 0 (opening), 77 (grains), 115 (lid), 264 (mid-shake lid), 420 (open palm)
ffmpeg -i $SRC -map 0:v:0 -vf "select='eq(n\,0)+eq(n\,77)+eq(n\,115)+eq(n\,264)+eq(n\,420)',scale=iw:ih:in_color_matrix=bt2020,format=rgb48le,lut3d=$LUT,format=rgb24" -fps_mode passthrough -frame_pts 1 -q:v 1 $W/k4/k%04d.jpg
(cd $W && /usr/bin/python3 ~/Documents/hao-qian-advisory/scripts/fun-pipeline/measure_lid.py 115 \
       && /usr/bin/python3 ~/Documents/hao-qian-advisory/scripts/fun-pipeline/measure_grains.py 77)
/usr/bin/python3 scripts/fun-pipeline/pepper_film.py info            # the measured facts
/usr/bin/python3 scripts/fun-pipeline/pepper_film.py still 19.5      # one frame, to check
/usr/bin/python3 scripts/fun-pipeline/pepper_film.py audio && /usr/bin/python3 scripts/fun-pipeline/pepper_film.py video
/usr/bin/python3 scripts/fun-pipeline/pepper_film.py mux ~/Downloads/胡椒瓶-不可能的任务-v1.mp4
```

`music_scan.py` prints tempo and an energy contour for candidate tracks (used to choose the cue).

### On the site

`/videos/fun-pepper-impossible` (Hao's own name for it: 胡椒瓶：不可完成的任务; the end card keeps 不可能的任务：撒胡椒).

```sh
S=~/Movies/Fun-videos/pepper-shaker/site; mkdir -p $S
# shelf copy: video re-encoded once, the audio stream copied (music never takes a second lossy pass)
ffmpeg -i ~/Downloads/胡椒瓶-不可能的任务-v1.mp4 -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p \
  -x264-params colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv -c:a copy -movflags +faststart $S/fun-pepper-impossible.mp4
gh release upload media $S/fun-pepper-impossible.mp4 --repo qianhaopower/hao-qian-advisory --clobber
# poster: the end card with its title block ~50 px lower, so the site's 4:5 card crop does not shave it
PEPPER_POSTER=1 /usr/bin/python3 scripts/fun-pipeline/pepper_film.py still 45.0 $S/poster-full.jpg   # → public/videos/fun-pepper-impossible/poster.jpg
```

The page carries the CC BY credit through the episode's `credits` field; there is no speech, so its transcript is the on-screen text.

### The English edition (2026-11-29, Hao: "把这个视频做成个英文版，然后再上线")

Same cut, same soundtrack (`work/audio.wav` serves both), every word on screen in English. In `pepper_film.py` each line
is `Z(zh, en)`; `PEPPER_LANG=en` picks the English, `fit()` shrinks a line that runs wider than the frame, and the
counter, the stamp and the end title have their own English layouts (the condensed Latin face is thinner and sits
higher in its box than the Chinese). The punchline 「屁也倒不出来」 is "BUGGER ALL" — the local idiom, same register.

```sh
PEPPER_LANG=en /usr/bin/python3 scripts/fun-pipeline/pepper_film.py still 41.0      # check a frame
PEPPER_LANG=en /usr/bin/python3 scripts/fun-pipeline/pepper_film.py video           # work/video_en.mp4
PEPPER_LANG=en /usr/bin/python3 scripts/fun-pipeline/pepper_film.py mux ~/Downloads/Pepper-Impossible-EN-v1.mp4
PEPPER_POSTER=1 PEPPER_LANG=en /usr/bin/python3 scripts/fun-pipeline/pepper_film.py still 45.0 $S/poster-en-full.jpg
```

On the site it is an **edition**, not a second episode: entry `fun-pepper-impossible-en` with
`editionOf: "fun-pepper-impossible"` — its own page, linked both ways, absent from listings, counts and search.
Before rendering a new language, look at contact sheets of ~25 frames across the film: English lines are longer and
every plate has to be seen once.

Notes for the next one of these:
- Measure, then joke. Numbers that are true are funnier and survive the comment section.
- Full-screen ×6 dives into a phone frame are mush. Keep the picture and open a round magnifier over the detail.
- Text holds: one line per beat; an aside for sharp eyes (the crumb) is a small tag, not a caption.
- AAC overshoots sub-booms by ~3 dB: `mux` limits at 0.7 before encoding.
