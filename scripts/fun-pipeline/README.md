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

## 圣诞树 · The Christmas tree at the end of the hall (2026-11-29)

One 35 s walk (`IMG_3404.MOV`, 4K 60 fps HLG): front door → a hallway about thirty metres long → the tree, which is
visible from the first frame as a green dot. Hao's brief: a very deep space and a very long way ("缩地成寸"), then
"哇，圣诞的感觉来了" — he half-remembered the look from a film; its names are **dolly zoom** (the corridor stretches
while the subject keeps its size) and **crash zoom / speed ramp**. 20 s, 中文 + English end title, for 朋友圈.

| Script | What it does |
| --- | --- |
| `xmas_track.py` | The tree's position, size and the hand's roll in every frame: LK corners inside a box seeded on the tree in frame 0, one similarity per frame (RANSAC). Colour was tried first and failed — the fish tank beside the tree is greener than the tree. |
| `xmas_stab.py` | Takes the walking out. With the far tree pinned, each step's bounce, sway and surge show up as parallax in the near field (Hao on the first test: "树一直没变，但是四周…抖来抖去的"). Nearness `rho(p)` is read from the slow outward flow of the walk itself; per frame three numbers (surge, sway, bounce) are fitted to the dense flow and their gait-frequency part is undone in proportion to `rho`. `--refine` runs a second round on the corrected picture. Measured with an independent corner tracker: floor and wall points stray 55–60 % less from their own smooth paths. |
| `xmas_map.py` | The one mapping every render uses: output pixel → pinned picture → parallax undone → source pixel. |
| `xmas_film.py` | The film: timeline on the music, zoom plan, motion blur by averaging source frames, true in-between frames (dense flow) for the slow motion, grade, light bloom, titles, sound, mux. `still` reads the half-size proxy; `video` reads the 4K original and writes the 中文 and English versions in one pass. |
| `xmas_test.py` | The first silent effect test sent to Hao (kept as the record of the plan before stabilisation). |

Timeline (film second = music second; "Wish Background", Kevin MacLeod, CC BY 4.0 — a waltz whose bass enters at 7.89 s):
0 door · 1.39 crash zoom on the first note · stretch until 6.39 (15 s of walking in 5 s, the tree one size) · rush until
7.89 (half the hallway in one bar) · slow motion to the tree · 12.42 the greeting · 16 the walk stops, a slow push · 20 out.

```sh
W=~/Movies/Fun-videos/christmas-tree/work; LUT=scripts/video-pipeline/hlg709.cube
ffmpeg -i ~/Downloads/IMG_3404.MOV -map 0:v:0 -vf "scale=1080:1920:in_color_matrix=bt2020:flags=area,format=rgb48le,lut3d=$LUT,format=yuv420p" \
  -c:v libx264 -preset veryfast -crf 16 -an $W/proxy.mp4                       # every frame, half size, SDR
/usr/bin/python3 scripts/fun-pipeline/xmas_track.py $W/proxy.mp4 $W           # look at $W/look/track_*.jpg
/usr/bin/python3 scripts/fun-pipeline/xmas_stab.py  $W/proxy.mp4 $W && /usr/bin/python3 scripts/fun-pipeline/xmas_stab.py $W/proxy.mp4 $W --refine
/usr/bin/python3 scripts/fun-pipeline/xmas_film.py still 13.2                 # check frames (XMAS_LANG=en for the English title)
/usr/bin/python3 scripts/fun-pipeline/xmas_film.py audio && /usr/bin/python3 scripts/fun-pipeline/xmas_film.py video
/usr/bin/python3 scripts/fun-pipeline/xmas_film.py mux zh ~/Downloads/圣诞树-走廊尽头-v1.mp4
/usr/bin/python3 scripts/fun-pipeline/xmas_film.py mux en ~/Downloads/Christmas-Tree-Hallway-EN-v1.mp4
```

Lessons:
- A locked far point is not a steady picture. Pinning the subject removes rotation and hands all the translation to
  the near field; walking footage needs the parallax undone by depth, and the depth is already in the footage.
- The correction field must be smooth. Used almost raw it bent the iron bars of the front door; blurred wide (48 px)
  and switched off at the door (he is hardly moving there) the lines stay straight.
- Slow motion below half speed needs in-between frames along the motion, not a cross-fade (double edges).
- Light bloom: only small bright points. Lighting every bright ornament washed the tree out.
- Leave the title its own room in the final framing (the tree stops lower and smaller than "as big as possible").

## 2026，记一笔 / The year, written down (2026-12-10)

Hao's year review: 69 s, 1080×1920, 中文 + English, no take ("先不出镜，直接出 v1"; tone 认真走心). `year_film.py`
draws every frame in the library's own look — paper, ink, Newsreader / Songti SC, Plex Mono dates, the twelve months
across the top with the page's months in ink — and nothing on screen is new material:

| On screen | Where it comes from |
| --- | --- |
| 52 essays, 01.31 — 07.25, the running index | `src/content/writing.ts` (the script asserts 52) |
| the Valentine's night market | `public/projects/balloons/street-2.jpg` (EXIF 2026-02-14, Box Hill Twilight Markets) |
| "My book is finally published. It feels good." | the title of his own LinkedIn launch note, June 2026 |
| pencil drawing → printed page | `original-092.jpg` (photographed upside down, turned upright) → `page-092.jpg` |
| the 400-page hardcover in hand | the Fish Fun flip-through on the media shelf |
| the first film | the archived Ep. 1 master, whole frame, as posted |
| 68 films | published, non-edition entries of `src/content/videos.ts`, in order of publication (asserts 68) |
| the music and the last scene | his own Passacaglia: the archived raw `IMG_2838`, the passage he approved for the piano film |

The clock is the piano take (`src = T + OFF`): pages turn on onsets measured from the take, the last scene is the
room the sound was recorded in — the same seconds of the same file, so picture and sound are in sync by construction —
and the last page arrives after the final chord. The pull-out from the hands to the whole room is one eased move
(exponential zoom), not the hard hands → person cut he flagged on the piano film. Audio is the piano line's chain
(take untouched, linear gain to −16 LUFS, safety limiter); the grade of the piano scene is `piano-pipeline/build.py`'s.

The closing line 「但行好事，莫问前程」 is his own working motto (2026-11-02); the English rendering is the desk's.
The film says what happened, not what it meant — any "what I learned" line has to come from him.

```sh
P=scripts/fun-pipeline/year_film.py          # work folder ~/Movies/Fun-videos/year-2026/{src,work}
curl -L -o ~/Movies/Fun-videos/year-2026/src/fish-fun-flip-through.mp4 \
  https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fish-fun-flip-through.mp4
/usr/bin/python3 $P prep                     # audio.wav + the three frame folders (piano ≈ 1 min)
/usr/bin/python3 $P sheet                    # one frame per chapter
/usr/bin/python3 $P video && /usr/bin/python3 $P mux ~/Downloads/2026-记一笔-v1.mp4
YEAR_LANG=en /usr/bin/python3 $P video && YEAR_LANG=en /usr/bin/python3 $P mux ~/Downloads/2026-The-Year-Written-Down-EN-v1.mp4
```

Every headline is checked to fit at one size per language (zh 82 px, en 70 px) — a line that has to shrink is rewritten,
not shrunk. Frame 0 already carries "2026": WeChat Moments uses the first frame as the thumbnail.
