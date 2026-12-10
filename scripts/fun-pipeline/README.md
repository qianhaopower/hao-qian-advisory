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

## 2026 · 我的 AI 元年 / My year one with AI (2026-12-10)

Hao's year review: **4:34, forty-eight things**, 1080×1920, 中文 + English, no take — **a working cut, not posted**
(Hao, 2026-12-10: "这个条我们先不着急发，一点点慢慢做"). `year_film.py` draws every frame in
the library's own look — paper, ink, Newsreader / Songti SC, Plex Mono tags, the twelve months across the top with the
page's months in ink, and a counter in the corner (`07 / 48`).

Six cuts in one day, each an answer to him:
- **v1** — a plain ledger, no thesis.
- **v2** — his own notes on the year (theme 「我的 AI 元年」, the turn at the piano in his words), ten things.
- **v3** — "太少了…我有那么多东西呢，什么 Client 呀、SEO 啊，那些你不用截真的图，你可以弄假一点": seventeen things in 70 s,
  drawn pages where no picture exists.
- **v4** — "片长可以加呀": two quiet variations added before the approved passage; twenty things, 1:54.
- **v5** — "州长那个…你就说给州长发了邮件…那个网站可以不用强调那么多，强调其他做出来的东西…我做第1年做了这么多玩意儿，
  你好好看一看，时间可以做长点，做4、5分钟我觉得都没问题": the full cut, built from an inventory of everything he made in
  2026 (17 repositories, the site, the films, his notes). The potholes site is one page; the Premier page says only that
  he emailed; the auto-reply line is gone.
- **v6** — "国际象棋那个去掉吧…那4个地点公开弹琴用 Google Maps…你可以加一些 placeholder，到时候我再给你点照片…鱼什么的照片
  我也挺多…用钢琴开始，让…大家明显知道是我在弹，然后逐渐渐变…大家就知道整个钢琴都是我弹的": the film **opens on the
  pianist** (below), chess is out, the public pianos are a Google Maps page plus four frames waiting for his
  photographs, and two drawn pages wear a "photo slot" tag.

**The opening (v6).** Before v6 the piano was only heard for the first minute and nobody knew it was his. Now the film
starts on the take itself, full frame, at 114.05 s — he reaches for the keys, and the first note of Kiss the Rain
sounds 1.7 s in. "2026" is over the picture from frame 0 (the Moments thumbnail), then the title and the credit
「配乐 · Kiss the Rain · 我自己弹的」. On a note (`OPEN_NOTE`, 6.7 s) the picture closes in and becomes the window of a
page — 「这条片子里的琴，都是我自己弹的。」 — and the first thing of the year dissolves in over that window at 14.2 s.
One slow push (zoom 1.33 → 1.40), head about a quarter of the frame's width, graded as the piano film (`prep open`).

**Drawn, not faked.** Where a real picture exists it is used (photographs, covers, his own films, his own public pages).
Where none exists the page carries a drawing in the library's ink — schematic on purpose, never a made-up screenshot,
and no invented fact or number: "fake" is the picture, not the claim. The one stand-in number is the figure on the
drawn loan calculator, which is a drawing of a calculator.

### The pages

Sources: **site** = this repo's content files; **gh** = `prep github`; **notes** = Hao's own notes on his year (his word,
not checked); **inv** = the 2026-12-10 inventory of his project folders.

| № | Page | Picture | Fact from |
| --- | --- | --- | --- |
| | **Kiss the Rain** — hands, body, the piano | | |
| — | the opening: "2026 · 我的 AI 元年", then "all the piano in this film is me, playing" | real: the take, from the second he reaches for the keys (`prep open`) | the take |
| 1 | learned to twist balloons, twenty-odd shapes | real: 16 balloon-room photographs | notes |
| 2 | a name, a sign, insurance, a card reader | real: `street-1.jpg` (the stand and its sign) | notes |
| 3 | Valentine's night market: 9 sold, A$75 | real: `street-2.jpg` (EXIF 2026-02-14) | notes |
| 4 | by day managing engineers, weekends twisting Mario | real: `street-6.jpg` (2026-03-13) | site (balloon-archive) |
| 5 | bench +20 kg; squat 80→100, deadlift 60→80, 5 km 27:15 | drawn barbell — **photo slot `gym`** | notes |
| 6 | cut fat twice; abs not visible; 81→80 kg | drawn scale | notes |
| 7 | 5 km in 27:15; 10 km without stopping | drawn track | notes |
| 8 | a 180 L tropical tank | drawn tank, the four fish in `FishSwim.tsx`'s colours — **photo slot `tank`** | notes |
| 9 | every few weeks, a public piano | real: Google Maps of Melbourne and central Sydney, a pin on each of the four places (`prep maps`) | notes (Melbourne Central, Forest Hill, Westfield Doncaster, Martin Place) |
| 10 | some stop, some clap; a passer-by added him on LinkedIn | four frames, one per place — **photo slots `piano-*`**, empty until he sends them | notes |
| 11–12 | four pieces he can play in public · stopped forcing daily practice | real: the take itself, the same seconds you hear (`prep live`) | notes; the take |
| | **Love Story** — paper, then the camera | | |
| 13 | 52 essays, two a week for six months | real: each essay's first figure | site (writing.ts, asserts 52; 25 weeks) |
| 14 | outlined last August, published this June · 222 pages | real cover | notes (outline 2025-08-19); site (books.ts) |
| 15 | thirty-odd copies sold; two libraries hold it | drawn shelf, 32 spines in the cover's colour | notes; site (legal deposit 2026-09-19: NLA + State Library Victoria) |
| 16–17 | his daughter drew the fish; story and drawings hers, labour his and the AI's | real: her pencil page → the printed page | site (books.ts, Fish Fun) |
| 18 | out in July, 400 pages, hardcover; she was six | real: the hardcover in hand (`prep clips`) | site. No day on screen: the site says 24 Jul, the production repo 28/29 Jul |
| 19 | her note: "Goldie 要再大一点" | real: `page-091.jpg` | notes |
| 20 | August: faced a camera | real: his first film (`c_first`) | site (videos.ts, 2026-08-16) |
| 21 | learned lights, sound, cutting; December looked like this | real: Ep. 27 (`c_dec`) | site |
| 22 | 47 films in Chinese on 小红书; fans 22 → 219 | real: four of them playing | site; `docs/VIDEO_SIGNALS_LOG.md` (219 on 2026-11-26) |
| 23 | too tired to film: drew a cartoon instead | real: the generated skit (`c_skit`) | site (fi-also-sugar, 2026-10-03) |
| 24 | 19 in English on LinkedIn; one reached 8,000 people | real: four of them playing | site; signals log (Ep. 23: 8,399 members reached) |
| 25 | the films became 46 cards: one thing today | real: haoqian.co/today, phone screenshot | site (today.ts, 46 cards) |
| 26 | filmed the piano, too | real: the piano film's poster | site |
| 27 | a spy film starring a pepper shaker | real: the film (`c_pepper`) | site |
| 28 | 68 films in all, three and a half hours | real: all 68 posters | site (asserts 68; 12,719 s = 212 min) |
| | **Passacaglia, quiet** — software at walking pace | | |
| 29 | almost ten years a manager; coding again · 17 repos · 950 commits | real: one square per Melbourne day | gh (2026-12-10); notes |
| 30 | January copy-paste; December a team of AIs | drawn: chat → editor, then six agents typing | notes |
| 31 | built himself a "library" | real: haoqian.co, phone screenshot | site |
| 32 | an app · 35 questions · first payment A$19 | real front page + drawn payment card | inv (35 questions); notes (A$19, 05.17) |
| 33 | wrote a program that drew the book's 27 figures | real: three of the figures | site (books.ts); inv (27 JSON specs → SVG → PNG) |
| 34 | wrote a program that cuts film: captions light word by word | real: Ep. 48 with its karaoke captions | this repo (`scripts/xhs-pipeline`) |
| 35 | this film is code, too | real: thirty lines of `year_film.py`, typed out; the tag is its line count | this file |
| — | "thirty-five things. Not done yet." | type only | the count on screen; the joke is the desk's — his to cut |
| | **Passacaglia, the approved passage** — everything else at a run | | |
| 36 | websites for friends and clients · 8 sites | drawn: eight windows, the trade as an icon | inv: café, pie shop, pancake house, hair salon (May, in this repo), butcher, gardener, two mortgage brokers. Trades only, never a name |
| 37 | local SEO for two Japanese restaurants · № 11 → № 4 | drawn results page; the query is a stand-in | inv (two sister restaurants, Aug–Sep); notes (11 → 4) |
| 38 | AI found seven mismatched listings | drawn: seven rows that do not match | notes |
| 39 | a small company with a partner; three paying clients | drawn: three invoices stamped 已付 / PAID | notes; inv (three client folders). No fees, no names |
| 40 | a tool that writes daily posts in each client's voice | real: `public/projects/content-studio.jpg` | inv |
| 41 | a loan tracker for a broker | drawn board, one loan walking it | inv (Sep–Oct) |
| 42 | six loan calculators in three languages | drawn calculator, EN / 中文 / 粵語 | inv |
| 43 | a butcher's 39 products, each photo retouched | drawn: 39 frames | inv (39 products); notes (retouching) |
| 44 | a World Cup toy game · 55 teams | real: `public/projects/world-cup-fighter.jpg` | site (2026-06-08, 55 teams) |
| 45 | the balloon site, twice | real: `public/projects/little-wow-balloons.jpg` | inv (two repositories) |
| 46 | built a pothole counter; emailed it to the Premier | real: spotandfix.au, phone screenshot | the site; his sent mail (2026-12-05) |
| 47 | the site hides a piano the keyboard plays | drawn: keys and key caps as in `HiddenPiano.tsx` | this repo |
| 48 | "Oh, and I have a day job." At its peak, a team of thirty | drawn: a manager's week | notes |
| — | the room; "one of these used to be a full year" … "so what?" … "if it's fun, do it" | real: the take | his own closing paragraph |

**Kept out on purpose:** his daughter's health; client names, fees and revenue totals; family money; the Premier's name
and the polling-booth story; his employer's name; the partner's and the company's names. From the inventory: `/pingan`
(unlisted family joke), the unsolicited sample site for a named estate agent, `street-7.jpg` (strangers' children, faces
clear) and `street-4.jpg` (passers-by), the broker's portrait screenshot, the prospects list, and the two home films
(Christmas hallway, Tuesday Night). Chess came out in v6 at his word ("那个没人学"). Still missing from his brief: Gold
Coast (no pictures), his voice (no take).

### Photo slots (v6)

Hao has photographs and will send them ("到时候我再给你点照片…鱼什么的照片我也挺多"). A slot is a file name: drop
`src/photos/<slot>*.jpg` (or .jpeg / .png; convert HEIC with `sips -s format jpeg`) and the page shows it — one picture
fills the window, two to four share it. Until then the page keeps its drawing and wears a dashed tag
(「照片位 · 鱼缸」 / "PHOTO SLOT · FISH TANK"); the four public-piano frames say 「照片待补」. **A cut with a dashed tag or
an empty frame in it is a working cut — never the file he posts.** Before the final: every slot filled, or its page
goes back to the plain drawing (delete the `waiting(...)` line) or is cut.

| Slot | Page | Wanted |
| --- | --- | --- |
| `tank` | 8 | the tank or the fish (his own pictures; the real tank is already on the Fish Fun pages of the site) |
| `gym` | 5 | him lifting, or the bar |
| `piano-melbourne-central`, `piano-forest-hill`, `piano-doncaster`, `piano-martin-place` | 10 | the public piano at each place — check every picture for strangers' faces before it goes in |

The map page is Google's own maps: `prep maps` asks headless Chrome for one screenshot per place with **Google's own red
pin dropped on the place's coordinates**, plus one per map with the pin parked out of frame (the clean base). Headless
Chrome lays the map canvas out a few dozen pixels differently from run to run, so each pin shot is registered to its
base (phase correlation) and the pin's tip carried over — where a pin sits is Google's doing, not arithmetic at this
desk. The film then draws its own red pins and name tags on the clean base, and credits "MAP · GOOGLE MAPS" under the
window. Coordinates were checked at street level the same way (the pin lands on each building).

### The music

All of it is the one evening's take, `IMG_2838` (Piano-videos archive): Love Story 11–108 s, Kiss the Rain 116–217 s,
the Passacaglia 234–429 s. The film uses four stretches, each ending on a phrase of its own, with a second of silence
between them — **never a hidden splice**: nobody at this desk can check a join by ear, so the pauses are audible and
deliberate.

| | src (s) | ends on | film |
| --- | --- | --- | --- |
| Kiss the Rain | 115.75 – 184.6 | the phrase end at 182.56 (he rated the take usable to 3:13) | 0:02 |
| Love Story | 11.33 – 99.6 | the closing chords 92.6 … 97.3 (usable to 1:39) | 1:12 |
| Passacaglia, two quiet variations | 306.66 – 352.3 | their cadence at 349.43 | 2:41 |
| Passacaglia, the approved passage | 361.4 – 426.2 | the final chord at 419.55 | 3:27 |

Since v6 a stretch may start before its first note: Kiss the Rain runs from the film's first frame (the room, his
hands finding the keys, then the note — its attack used to sit under the fade-in), Love Story from 0.1 s before its
note. And where a piece ends, the page dissolves to the next page's bare paper while the sound fades (`CLEAR`), so
nobody watches hands play in silence. He plays on under each fade: the stretches fade after a phrase-end chord, they
do not stop on one.

357.5 – 361.4 is the stumble (`docs/PIANO_FORMAT_REFERENCE.md`) and is never played. **Not checked by ear:** every
in-point, fade and pause above was placed from measurements (onsets, bass tracing, level); the quiet Passacaglia
variations have never been through his ears at all. Chain: the take untouched, one linear gain per piece (the approved
passage at −16 LUFS; the others trimmed so the film builds −19.5 → −17.5 → −16.4 → −16), a safety limiter; no
compression, no EQ. Kiss the Rain (Yiruma) and Love Story are other people's compositions played by him — fine among
friends, **not for the site** without a licence; the Passacaglia is public domain.

Every page turns on a note of the take (`BEATSK`, `BEATSL`, `BEATS1`, `BEATS`). The app's payment card lands on the
first note of a variation; 「还没完。」 on the cadence; 「但是，管他呢？」 / "So what?" on the final chord. The opening, pages 11–12
and the last scene show him playing what is sounding — the same seconds of the same file, in sync by construction.

```sh
P=scripts/fun-pipeline/year_film.py          # work folder ~/Movies/Fun-videos/year-2026/{src,work}
curl -L -o ~/Movies/Fun-videos/year-2026/src/fish-fun-flip-through.mp4 \
  https://github.com/qianhaopower/hao-qian-advisory/releases/download/media/fish-fun-flip-through.mp4
/usr/bin/python3 $P prep                     # audio · flip-through · his films' clips (downloads 9 episodes, ≈ 450 MB)
                                             # · the live window · screenshots · piano frames · the opening · the maps
                                             # · GitHub year · the potholes site
/usr/bin/python3 $P info                     # the pages and how long each holds
/usr/bin/python3 $P sheet                    # one frame per page
/usr/bin/python3 $P check                    # no headline has to shrink (YEAR_LANG=en for the other edition)
/usr/bin/python3 $P video 4 && /usr/bin/python3 $P mux ~/Downloads/2026-我的AI元年-v6.mp4
YEAR_LANG=en /usr/bin/python3 $P video 4 && YEAR_LANG=en /usr/bin/python3 $P mux ~/Downloads/2026-My-Year-One-with-AI-EN-v6.mp4
```

Every headline fits at one size per language (zh 82 px, en 70 px) — a line that has to shrink is rewritten, not shrunk.
Frame 0 already carries "2026": WeChat Moments uses the first frame as the thumbnail. `video N` renders N frame ranges
in N processes and joins the segments without re-encoding (8,224 frames: about ten minutes with both languages running
on eight cores). Running order: `PART_K` / `PART_L` / `PART_A` / `PART_B` must stay as long as their beat lists. Earlier
cuts: v3 = commit `d05df30`, v4 = `43d70c9`.

## 星期二晚上 · TUESDAY NIGHT — a music video (2026-12-10)

One evening's photos (2026-12-08, 20:05–20:47, at home: Hao and Isabelle dancing against a white wall, jumping in
the playroom, flying the toy drone, then chaos and Mum coming home) → a 52 s 9:16 music video for 朋友圈. Hao's
brief: "炫酷…鼓点…一看就是专业的 music video", 电影感. **Home footage: never on the site.** Music: "Funkorama",
Kevin MacLeod (incompetech.com), CC BY 4.0 — 101.1 bpm, first downbeat 2.351 s, band in at 7.10 s; film second =
music second and every cut sits on that grid.

Source: `Photos-1-001.zip` (616 Live Photos = HEIC + a 1.6–2.9 s MP4 each, 11 MOVs). Prep:

```sh
W=~/Movies/Fun-videos/jump-mv; mkdir -p $W/src $W/still $W/small $W/mask
(cd $W/src && unzip -q ~/Downloads/Photos-1-001.zip)
(cd $W/src && ls *.HEIC | xargs -P 8 -I{} sh -c 'sips -s format jpeg -Z 3024 "$1" --out "'$W'/still/${1%.HEIC}.jpg"' _ {})
# make them upright: PIL ImageOps.exif_transpose on every still (409 of 616 carry an orientation tag)
(cd $W/still && ls | xargs -P 8 -I{} sips -Z 1512 {} --out $W/small/{})
xcrun swiftc -O -o scripts/fun-pipeline/bin/person_mask scripts/fun-pipeline/person_mask.swift -framework Vision -framework AppKit
(cd $W/small && ls | xargs -n 80 ~/Documents/hao-qian-advisory/scripts/fun-pipeline/bin/person_mask $W/mask)   # ~1 min for 616
# index.json: per photo, shooting time (sips creation), sharpness, people box — see the session that built it
/usr/bin/python3 scripts/fun-pipeline/mv_film.py video 0 51.68 $W/work_full.mp4
/usr/bin/python3 scripts/fun-pipeline/mv_film.py mux $W/work_full.mp4 ~/Downloads/星期二晚上-MV-v1.mp4
```

Lessons:
- Person masks on the full 3024 px photo took 6 s each; at 1512 px, 0.17 s. Mask small, upscale the matte.
- Live Photo MP4s are variable frame rate and decode at 1744×1308 (clean aperture): read them with
  `-fps_mode passthrough` and scale to a known size.
- Centre on the people by area-weighted mask x (the nearer person wins); for a pair, centre on the box of both.
- A drone in a vertical crop gets lost: show the whole 16:9 frame in a widescreen window, words on the black.
- White words on a white wall disappear; colour letters over a soft dark halo, no plate.

## "I just want to move a box forward" — the rental car's dashboard (2026-12-10, LinkedIn)

Two photos from Hao (a rental Nissan, driver's-seat view `IMG_4227` + his face `IMG_4228`) → a 23 s 4:5 film for
LinkedIn: every button, knob, port, light and readout circled one by one, faster and faster (red = press / turn /
plug into, yellow = only lights up or tells you something), "115" slams down, cut to his face under the car's own
"DRIVER OVERLOAD" (v1 used the screen's "No Devices Connected" — Hao did not get it), then the three things that move the box (START, D, the pedal) in green.
Not home footage — a public car park.

```sh
W=~/Movies/Fun-videos/car-buttons; mkdir -p $W/src $W/check $W/music
cp ~/Downloads/IMG_4227.HEIC ~/Downloads/IMG_4228.HEIC $W/src/
sips -s format png $W/src/IMG_4227.HEIC --out $W/src/dash.png
sips -s format jpeg $W/src/IMG_4228.HEIC --out $W/src/face.jpg   # then PIL exif_transpose → face_up.jpg
/usr/bin/python3 scripts/fun-pipeline/car_buttons.py still 9.5       # check frames
/usr/bin/python3 scripts/fun-pipeline/car_buttons.py film $W/box-forward-v1.mp4
```

Lessons:
- The count is honest because it is code: each circle is an (x, y, r) read off gridded crops of the full-resolution
  photo, and the counters are `len()` of that list. Only what the photo shows is counted.
- Single-pass `loudnorm` undershot (−15.8 LUFS) and a plain gain + alimiter let peaks to −0.1 dBFS: two-pass `loudnorm` (measure, then `linear=true`) on a stereo mix lands −14 / −1.2 dBTP.
