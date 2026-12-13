# XHS format — 樊登 personal account, reverse-engineered

**Benchmark: 樊登's personal Xiaohongshu account** (user id
`5dbc304a000000000100a1be`), chosen by Hao 2026-08-23. Four real notes
downloaded via share links and analysed frame-by-frame + by audio
(whisper zh transcription, EBU R128, spectrograms, 1–4 fps contact
sheets, pixel measurement):

| Note | Topic (tags) | Length | 字/min | Ending |
|---|---|---|---|---|
| 人生的容错率，远比你以为的要高 | 认知/内耗/自我成长 | 96 s | ~301 | **repeats its own key passage as outro loop** |
| 孩子最大的安全感 来自家庭的托底。 | 育儿/家庭教育 | 69 s | ~270 | stops dead on last phrase |
| 记住你是自由的，别拿任何主义框住自己。 | 爱情观/婚姻/单身 | 68 s | ~287 | stops dead ("不至于") |
| 你超厉害，你的背后是数十代人的生生不息。 | 历史/科普/姓氏 | 156 s | ~303 | "关注我，了解有趣的知识" (rare follow-CTA) |

**Important context:** the official 帆书/樊登讀書 brand accounts use a
completely different black-canvas packaging template (analysed
2026-08-23 from YouTube mirrors, superseded — kept in git history).
The personal account we clone is rawer and better suited to a solo
operator. The Mel Robbins study (`FI_FORMAT_REFERENCE.md`) remains the
spec for the later IG/English line.

---

## 1. The big idea

**One continuous selfie take + kinetic typography.** Zero cuts in all
four videos (60–156 s each). The camera never moves; the *frame*
moves: digital zoom pushes, shrink-to-quote-card moments, and a
constant layer of animated coloured words carry all the visual energy.
The set is his real study. Nothing is staged except the words on
screen. Production = talk once, decorate in post.

## 2. Container & set

| Property | Benchmark | Our target |
|---|---|---|
| Delivered | 720×1280, 30 fps, ~1.7 Mbit/s | shoot 4K, deliver 1080×1920, 30 fps |
| Take | **one continuous selfie take, 0 cuts** | same — fluffs are retaken from the top or absorbed by a zoom |
| Set | wall-to-wall home bookshelf, warm daylight, real and slightly messy | Hao's real bookshelf/study corner. Real books only |
| Camera | phone at ~arm's length, lens slightly **below** eye level looking up a touch; face LARGE (head + shoulders fill the frame, top of head sometimes cropped); he leans in and out naturally | same; tripod at chest height 40–60 cm away, or literally handheld-on-desk |
| Wardrobe | plain grey/dark tee with a small chest print | plain tee, no logo (or his own mark later) |
| Grade | **warm + saturated + mid-bright** — measured across 4 notes: R/B warmth 1.21–1.50, mean saturation 0.28–0.33, mean luma 0.44–0.50. Phone-native warmth, never neutral grey | pipeline `"grade":"fandeng"`: wall pulled to warm white (R/B≈1.15), saturation ×1.6, contrast ×1.07, wall luma ~0.84. Neutral-grey correction is banned — it reads 阴间 (Hao, 2026-08-23) |

## 3. Motion vocabulary — CORRECTED 2026-08-23 night: the frame is STATIC

Measured: frame-to-frame size delta 0.00–0.03 px/0.5 s across all four
notes — **no zoom pulses, no drift, no shake**. Everything that moves is
his body. Our earlier per-phrase zoom/drift/shake was invented and read
as jitter (Hao: 抖来抖去). Pipeline now: static baseline; a slow 1.06–
1.10× push (~1.1 s) only at fx-marked peaks; shake opt-in per punch.

### Superseded (kept for history)

1. **Zoom pushes** — scale steps of ~1.05–1.2× landing on phrase
   starts, both directions, a few per 10 s. Smooth, not snapped.
2. **Shrink-to-card** — for a quotable formula the video shrinks into
   a black canvas with the line as big text beside/above it
   ("能托底的托底，不能托底的不能托底"), 1.5–3 s, then back to full.
3. **Freeze-ish emphasis** — big word cards land ON the video at the
   word's moment (giant red 无效 / 都不对 / 都出错 filling the upper
   frame).
4. No transitions, no b-roll, no jump cuts, no speed ramps.

## 4. Typography system (the format's soul)

Layers, all synced to speech:

| Layer | Style | Role |
|---|---|---|
| Base caption | one line, white, soft shadow, rounded-bold sans, ~44–52 px (on 720 wide), centred at **y ≈ 77 %**, 5–12 字 per line, swaps per phrase (~1–2 s) | verbatim subtitles, always on |
| Gold punch words | larger 斜体/书法感 gold-yellow with glow ("给孩子托底", 威胁/恐吓, 经常庆功, 你就很好, 亮点), often with a sparkle/ding moment | the concept nouns — the episode's keywords |
| Red warning words | bold red ("真的找不着工作", 无效, 都不对, 恐惧), sometimes huge | negatives, dangers, the thing to stop doing |
| Accent colours | blue 3D (天际线), pink (谦虚/爱) — one-off flavour | rare, one per video max |
| Doodles | floating white/yellow "??" around his head during acted confusion | the humour beat, 1–2 per video |

Rules: base caption never moves from y 77 %; punch layers appear ON
their spoken word and hold 1–3 s; at most one punch layer on screen at
a time; everything has a soft shadow; no boxes behind text (except the
shrink-to-card moments).

**Measured density (manual count off 4fps contact sheets, 2026-08-23):**
托底 ≈ 16 effect events/min (one every 3–4 s: coloured caption lines,
quote lines, cards, floats, giant words); 容错率 ≈ 8–9/min. Target:
**10–16 events/min — one visible new element every 4–6 seconds.**

**Anti-突兀 grammar (why his feel produced, ours felt pasted):**
1. Effects are STYLED WORDS, almost never emoji/clipart — emoji only as
   a small accent, never standalone.
2. The workhorse layer is the **topline**: a styled second line just
   above the base caption (gold quotes 「…」, red verdicts) — not
   elements floating in empty wall space.
3. Every element EXITS (fade + slight rise, ~0.3 s) — nothing hard-cuts
   off screen.
4. Elements sit near the head/gesture zone, inside the composition.

**Pipeline vocabulary (v4–v6):** the
compositor (`scripts/xhs-pipeline/render.py`, fx.json per episode) does
baked opening title · gold/red/blue/pink punch pops (easeOutBack) ·
whole-line caption colours (`cap_colors`) · **inline keyword colouring
inside caption lines (`cap_marks`) — every line containing the keyword
colours it, the benchmark's signature** · Apple-emoji stickers ·
floating ?? doodles · small brush floaters (对吧? asides) · **toplines (styled second caption line, the density workhorse)** · universal fade+rise exits ·
shrink-to-quote cards · zoom pushes + phrase-level horizontal drift ·
**screen shake on every 咚** · white-wall auto colour neutralize +
exposure. Density target per minute: ~3 punches, ~2 stickers, ~1
card/floater/doodle, keywords marked throughout.

## 5. Audio

- −9.7 to −15.5 LUFS across notes (inconsistent, raw) → we normalise
  to −14 LUFS, LRA ≤ 5.
- **Grade decision 2026-08-23 night: default is `natural`** (phone WB kept, sat ×1.35, con ×1.04, exp ×1.05) — Hao's wall stays paper-white per his own light-locked brand; copying the benchmark's warm cast onto a white wall reads jaundiced. 6-variant matrix in ~/Downloads/xhs-overnight/grade-matrix.jpg awaits his pick.
- **Light BGM bed** under the whole video, far below the voice;
  sparkle/whoosh SFX accompany gold-word pops (felt, not loud).
  Ours: **real music only** — synthesized pads are banned (Hao: 阴间).
  Library: ~/Video Studio/work/bgm/ — 21 Kevin MacLeod tracks
  (incompetech, CC-BY 4.0: post text must carry one line
  "音乐: Kevin MacLeod (incompetech.com)"). fx "bgm":"auto" uses
  default.mp3 (currently Wholesome); per-episode pick by path. BGM
  branch is loudness-normalised to −36 LUFS (fx "bgm_lufs"), ≈22 dB
  under the voice. Procedural SFX from `gen_sfx.py` (咚/ding/sparkle/
  whoosh/pop) stay — they read as UI sounds, not music.
- Phone-distance voice, small room, no treatment. Lav mic will beat
  the benchmark — fine.

## 6. Delivery & language

- **270–305 字/分钟, zero pauses ≥ 0.35 s.** One breath rolls into the
  next thought. The energy is a friend mid-rant, not a lecturer.
- **He acts both sides of dialogues**, switching voice: the anxious
  parent ("我不给他饭吃"), the inner monologue ("不生气不生气、没有
  没有没有"), then himself answering. 1–2 acted beats per video.
- Rhetorical checks straight to camera: 对吗？ 够了。 就很好。
- Concrete named examples (梅西 and his 毛病 list: 个子低/不会演电影/
  不会做算术/中文都不会/论语也没读过/坐飞机碳排放高 — absurdist
  escalation is the humour engine).
- Colloquial fillers kept: 咱就拿…来说, 烂七八糟, 你就赶紧做饭去吧.
- **Structure:** ① dramatic claim or acted quote in the first 2 s
  (你儿子将来真的找不着工作，我不给他饭吃 / 你不是普通人，你是皇帝
  的后代) ② mechanism in plain talk ③ one vivid example with the
  absurd list ④ turn it on the viewer's real life (孩子/家长/自己)
  ⑤ ending: usually just stops on the strongest line; occasionally
  **repeats the core passage verbatim as an outro loop**; 关注我 CTA
  exists but is rare — we use it never or almost never.

### 正文 blank lines (2026-10-26, Hao)
小红书 swallows empty lines on paste. In every posting package (`content-src/video-scripts/fi-xhs-epNN-*.md`) the 正文 section is written with a line holding only U+2800 (⠀, braille blank; U+3164 was swallowed on 2026-10-27) between paragraphs, so copying straight out of the .md works. Hand-over = the link to the .md file (Hao copies from the file; text copied out of the terminal loses the blank lines). Do not paste the 正文 into the reply. Never plain empty lines in 正文.

## 7. Cover (封面) — a designed still, same template every time

Same selfie frame as the video + **two big centred text lines in the
lower half (y ≈ 55–85 %)**: white bold + the key phrase in **gold
brush-calligraphy style**, e.g. 人生容错率 / **高到无法想象**;
别拿"**主义**"绑架自己. Cover text is punchier than the note title —
it's written separately. One corner mark possible (有趣的知识). Face
looks straight into the lens.

### COVER CONTENT LAW (2026-10-16, Hao — 家法, with the numbers)

The cover is the graded real face + the two title lines. NOTHING pasted on afterwards: no cartoon, no cut-out
prop, no sticker, no drawn bowl/plate/bulb/chips/bug. Data from the posted covers: composited covers clicked
2.0 / 2.4 / 3.0 %, clean face covers 9.1 / 10.5 / 11.4 % — four times. If a prop belongs on the cover, the
only legal way is to SHOOT it: the cover frame is re-taken with the real thing in hand (the BDNF football cover,
real ball, 9.2 % — verified). The tools cover_bulb.py / biceps_fibres.py / belly_bulge.py / cover_terms.py /
cover_plate.py / cover_fries.py stay in the repo as history and are not used for covers. The colour law below
still applies on top (baked grade, cheek match, 封面对比.png, 22 % headroom).

### COVER EYES LAW (2026-10-22, Hao — Ep32 fitness and Ep33 肥胖 both opened on a blink)
Frame 1 is the cover, and a blink there ships as the thumbnail. Before handing over any draft, look at frame 1 of `source_ready.mp4` (a face crop is enough). If the eyes are closed or half-closed, move the cover a few tenths of a second, never more:
- if he has not started speaking yet, start the first EDL segment 0.1–0.5 s later at the first open-eyes frame;
- if speech starts too early for that, take the open-eyes frame from within the first ~0.5 s of `source_ready.mp4`, crop it to the film's reframe (scale × `reframe_scale`, shifted by `reframe_y`), and set it as fx `face_frame` with `hold` 0.2 (Ep32 v4 precedent). It is a real frame from the film, so the COVER CONTENT LAW holds; the grade is baked as usual.
Note it in the delivery table ("封面帧:0.35 s 睁眼帧").

### COVER TITLE AT THE WAIST (2026-11-01, Hao — Ep38 零食 cover cut off on the phone)
The 小红书 profile grid shows the cover as a 3:4 crop of the 9:16 frame: the top and bottom ~12.5 % of
the frame are gone. A title block at the top of the frame (old `title_y` 0.035) loses its first line
there ("第一口 80% 的爽" with the 零食别买大包装 line missing). So the cover title sits at the waist:
`compose_v3` default `title_y` 0.56 (both lines land between the chest and the belt in the 3:4 crop;
CapCut path: same place). Check the 3:4 crop of frame 1 in the 封面对比 pair, not only the full frame.
Repair for an already-posted film (Ep38 precedent): render frame 0 with `--stills 0.0` from an fx copy
with `title_y` 0.56, prepend it as a 0.1 s head (stream-copy concat), and rebuild the audio with
`adelay=100` so A/V stay aligned (a plain concat left the audio 49 ms late); nothing else changes.

### COVER TITLE WEIGHT (2026-11-04, Hao — Ep40 睡眠 cover: 「黄字好像变细了,不是很清晰」)
The v3 renders drew the gold cover line in the brush face (LXGW WenKai Medium, stroke 5) — thin and soft next to the
CapCut-era covers (Source Han Heavy with a thick ink stroke). From Ep42 both cover lines are Source Han Heavy: gold 128 px
with a 9 px ink stroke, white 96 px with a 7 px ink stroke (`compose_v3`; fx `"title": {"face": "brush"}` restores the
old brush look only on purpose). Ep40 and Ep41 ship as rendered. Check the cover title on the phone-size 封面对比 pair:
it must read as heavy as the Ep37 练到瘫 cover.

### COVER COLOUR LAW (2026-10-12, after three episodes of 「封面惨白」 — Hao: 加上规则,省得再犯)

The cover must look like a frame OF the film, not a paler cousin of it. Three things went wrong in a row
(Ep24 ball frame, Ep25 biceps frame, Ep26 belly frame) and each is now a check, not a memory:

1. **Same grade, baked.** The main track carries the series grade (CapCut saturation +0.35, contrast +0.06,
   brightness +0.05). The frame-1 face still gets the SAME grade baked into the image in PIL
   (`to_capcut.py` writes `face1_graded.png` and uses that) — never as keyframes on a still segment, which
   do not reach the thumbnail. `cover_options.py` previews with the same grade, so the mock-up Hao picks
   from is what the post will show.
2. **Match the face to the film, not the wall to the wall.** A cover frame from another clip (a gag, a
   prop, a different take) is exposed differently. Before any mock-up: take a random frame of the TALK,
   sample a cheek patch and a wall patch in both, and compare (a) cheek RGB, (b) face/wall luminance
   ratio. Fix by per-channel gain / brightness on the cover frame until both are within a few points;
   Hao judges 脸的光对墙的对比, so that ratio is the number that matters. Write the two rows in the report.
3. **Show the pair.** Deliver `~/Downloads/<topic>-封面对比.png` — left a graded talk frame, right the graded
   cover — alongside the 三选 sheet. If the pair does not read as one film, the cover is not ready.
4. **Headroom.** Head top sits at ≈22 % of the frame height like the talk covers (measure it); a gag
   frame shot looser gets cropped and scaled (×1.09, top 300 px) until it matches — 上方留白太高 is a
   Hao note from Ep26.
5. **Props.** A big coloured prop (green ball) shifts the phone's white balance and the eye's read; prefer
   a frame where the prop is small or the cast is neutralised before step 2.

- COVER EYES GATE (Hao 2026-11-18, Ep45 呼吸 went out with a blink on frame 1 although the desk had "checked by
  eye": 「别让我光闭眼，封面别让我踩那些闭眼的」): the cover is MEASURED, never eyeballed. `cover_eyes.py`
  (Apple Vision landmarks → eye aspect ratio; open ≥ 0.20, pick ≥ 0.23 on two consecutive samples) runs inside
  compose_v3: before rendering it checks frame 0 / `cover_src_t`, and when the eyes are shut it sets `cover_src_t`
  to the first open-eyes moment in the first 2.8 s and writes it back into the fx file; after rendering it checks
  frame 0 of the final film and refuses the hand-over (exit 1) when shut. No open moment in the window → the
  render stops (`cover_eyes_override: true` is the only way past, and it goes in the hand-over note). The site
  poster takes the same pick on the posted file. A hand-over line reads «cover gate: frame 0 OPEN (EAR x/y)».
  POSTER (2026-12-05, Ep48 一千顿饭: the site poster came from 0.1 s of the 1080p copy — three frames past the
  measured cover — and read 0.21/0.20, a half-blink): `close_out.py` now takes a v3 film's poster from frame 0
  of the posted export and measures it again; a shut poster stops the close-out.

## 8. Post text

Title = one striking sentence (the claim, with a full stop). The
description body is **nothing but 3–7 topic tags** (#育儿 #认知 …).
No prose, no links, no 中文版在路上 pitch — for our line the honest
positioning line goes in the *comment section* as our own pinned
comment instead, once per episode.

## 9. What Hao does (per episode)

1. Script from his rambles: 250–450 字 (≈ 60–100 s at his pace), one
   claim, one acted beat, one absurd list, mark punch words in the
   text: `{金:关键词}` `{红:警示}` `{??}`.
2. Sit in the study corner, phone below eye level at arm's length,
   plain tee, PromptSmart big-font narrow window; read FAST (native
   pace + 10 %), roll through mistakes, act the dialogue beats.
   One good take of the whole thing (retake whole, it's ≤ 100 s).
3. Cutting room: zoom pushes on phrase starts, base captions from
   whisper (verified against script), punch layers from the markup,
   shrink-card if the script has a quotable formula, faint BGM + SFX,
   −14 LUFS, export 1080×1920 + designed cover (template §7, gold
   calligraphy font: a free-commercial 书法体, e.g. 霞鹜文楷 bold or
   演示系列; decide once, keep forever).
4. Publish: striking one-line title + tags only. Batch-record 3,
   publish ~1/day.

### The posting click-path (from Hao's Loom of the Ep41 post, 2026-11-07 — the steps a future agent would replay)
Web, Chrome, `creator.rednote.com` (rednote 创作服务平台), already logged in as 不内耗的人生 (the `creator.xiaohongshu.com` address is logged out in his Chrome):
1. 发布笔记 → 上传视频: the file from `~/Downloads` (the exact upload file named in the posting .md). Wait for the
   upload bar; 设置封面 defaults to frame 1 — leave it (our cover IS frame 1).
2. 标题: copy the `## 标题` line from the posting .md; paste. ≤ 20 字.
3. 正文: copy the `## 正文` block from the .md (U+3000 lines keep the paragraphs); paste. Each `#tag` opens a topic
   popup — pick the matching 话题 so the tag turns into a link (he clicks the first suggestion each time).
4. 内容设置: 添加地点 (skip), 原创声明 toggle ON → confirm the 「笔记完成原创声明」 dialog (tick + 声明原创);
   自主声明 / 可见范围 / 定时发布 left at defaults (publish now, 公开).
5. 发布 → 「发布成功」; the 笔记管理 grid then shows the new note first.
6. 置顶评论: RETIRED 2026-12-05 (he never posted them) — see the automation notes below.
**Automated since 2026-12-05 (Ep49 降低阻力 — the desk posted it; Hao: 「每次我点也挺烦的」).** What actually works:
- **Site: `https://creator.rednote.com/new/home`** — his Chrome is logged in there as 不内耗的人生. `creator.xiaohongshu.com` is
  logged OUT in that Chrome (it redirects to the SMS login page); never start there.
- **Tools:** Claude in Chrome. In the VS Code chat they exist only after Hao sends a message starting with `@browser`
  (mid-conversation is fine); `/chrome` → "Enabled by default" makes it permanent.
- **Step 1, the file** (230 MB; the extension's own upload stops at 10 MB and its clicks never open the native chooser):
  click 上传视频 with the extension so the button holds focus, then by OS keyboard (`osascript`, System Events): activate
  Chrome, AXRaise the "rednote Creator Center" window, check it is frontmost, Space → the file sheet opens → Cmd+Shift+G,
  paste the path, Return, Return. Check frontmost before every keystroke; save and restore his clipboard. Hao approved
  this keyboard step (「选2，全交给你」); he must not touch the computer for that minute.
- **Steps 2–3:** `type` the title (counter n/20), then each paragraph + Enter + one U+3000 + Enter.
- **Tags, one at a time:** `type` "#tag", wait 2 s, screenshot, click the row that matches EXACTLY (#跑步 and #运动 were the
  second row), zoom to see it turned blue, then the next. A click on a popup that has already closed lands on the
  recommended-topic chips below and inserts a wrong topic (one Backspace removes a topic chip).
- **Step 4:** 原创声明 switch → tick 「我已阅读并同意《原创声明须知》」 → 声明原创. Then 内容类型声明 (the dropdown under it) →
  内容来源声明 → 自主拍摄 (row reads 「自主拍摄 · 拍摄于 <date>」) — Hao sets this every time. Close that menu by clicking an
  empty part of the page (Escape does nothing; the × clears the choice). 公开可见, 定时发布 off, no 地点.
- **Step 5: STOP before 发布** (Hao: 「最后你点击那个发送的时候，你停一下吧，让我看一眼」) — send him screenshots of the filled
  form and wait for his word. After 发布 → 「发布成功」; 笔记管理 shows the note first, tagged 审核中.
- **Step 6 is retired — no pinned comment** (Hao, 2026-12-05: 「置顶评论就算了吧…以前我都没有发…没有什么太多用」). He never
  posted one, so 28 episodes' packages carried a comment nobody saw. From Ep50 a package has NO 置顶评论 section and the
  hand-over never asks for one. What the comment used to carry now lives elsewhere:
  the MUSIC CREDIT (the bed is Kevin MacLeod's "Meditation Impromptu 01", CC BY 4.0 — attribution is a licence
  condition, not a courtesy) is one small grey line at the foot of the END CARD, baked into the film
  (「音乐 Meditation Impromptu 01 · Kevin MacLeod (incompetech.com) · CC BY 4.0」), and a `credits` entry on the site
  episode (added to seq 19 and 23–49 on 2026-12-05); SOURCES stay in the package's note lines for the desk's record,
  and a source goes into the 正文 only when the claim needs it.
- The 笔记管理 list gives every note's real post time (China time) — use it for `publishedAt` instead of guessing.

## 10. Integrity rules

- We clone geometry, motion, typography logic, pacing, structure —
  never his wording, his 帆书 marks, his tee print, or his examples.
- Content = Friends Intelligence manuscript + Hao's own words only.
- No fabricated dialogues presented as real events: acted beats are
  obviously theatrical, same as the benchmark.
- Honest positioning (英文版已出版，中文版在路上) lives in a pinned
  comment, not shouted every video.


## 11. Effect atlas

The complete quantified inventory of his overlay language lives in
`docs/xhs-effect-atlas.json` (layers, colours, sizes, positions, motion
and audio rules, TODOs: comment-card, white-flash opening, multi-line
accumulated captions, avatar end watermark, illustration sourcing).
Every pipeline template must trace to an atlas entry — nothing invented.


## Framing rule (2026-08-30)
Headroom ≤ 8%: white space above the head thin, eyes near upper-quarter line. Benchmark head nearly touches frame top. Check before every take; pipeline can rescue old takes via fx reframe_scale/reframe_y.
### CLOSE TAKE → CAMERA WINDOW (2026-12-14, Ep51 鸡肉别洗 — a phone propped low on a hotel table)
Measure before the first render: the Apple Vision face box of the take against the frame width. The wall takes are
0.31 (Ep49, Ep50); the hotel take was 0.39–0.42. Hao's rule from 2026-11-10 (「不要这种大嘴脸」) says a close low-angle
take is windowed, never cropped tighter and never left full-frame: `scripts/xhs-pipeline/window_take.py <in> <out>
--face-w … --face-cx … --face-cy …` scales the whole 9:16 frame so the face box is 0.31 of the canvas and puts it in a
rounded window on its own blurred frame, the face centre where compose_v3 expects it. Then `"zoom_in": 1.0` in the fx
(a punch-in would crop the window). A dim take gets its exposure lift BEFORE the window (cheek luma against a wall
take, one `curves` pass in post_cut.py); the sync gate runs on the cut before either changes the picture.
## Insert rules (2026-08-30, Hao)
- Text-bearing inserts keep the bottom ~28% of the canvas EMPTY (caption safe zone); labels inside the image must never collide with each other.
- While an insert is on screen: base captions stay, but NO toplines/punches/floaters (generator suppresses with a warning).
- Insert grammar (measured): hard cuts in/out, ~3s each, ~1 per 22s; motion = slow push baked into the clip.
- Sources: CapCut built-in library (Hao drags into planned slots) or AI-generated images in ~/Movies/FI-videos/assets/inserts/.

- Base captions ALWAYS carry a black outline (width ~18 in CapCut units) — white-on-white over bright inserts was invisible (2026-08-30).

- Inserts fade in/out ~0.3s via alpha keyframes (hard cuts sting the eye on white-wall footage). Opening = brush white+gold two-liner over the chest (FD style); persistent brush corner mark top-left; end card = book-anchored (endcard fx key), bgm covers it and fades out.


---

# PRODUCTION LAW — locked 2026-08-30 after v1–v17 (every rule was paid for)

**The pipeline**: record → `transcribe.py` (zh) → PROOFREAD captions.json
(whisper tail-hallucination check on long takes; known typo classes: 咒→昼,
偏正→偏振; anchors must be grepped from THIS episode's captions) → fx.json →
`to_capcut.py` → open CapCut → eyeball → export. Backends kept: to_jianying.py
(future JY 5.9/Windows full-auto), render.py (Python fallback).

## Recording (check before EVERY take)
- Headroom ≤8%, eyes near upper-quarter line. Rescue: fx reframe_scale/_y.
- Lav clipped inside collar, transmitter at the SIDE, not centre-chest.
- Lamps bounce off ceiling, never direct; ceiling light on; 1.2–1.5m off the wall.
- Room LF hum + reverb (the 嗡嗡): SOLVED — the WT sound-engineering
  chain landed as `scripts/video-pipeline/audio_master.py`. FI inherits
  it (see Audio chain step 0). The hum is the downstairs fridge; it
  cycles — listen for it before a take, or let the chain kill it.

## Audio chain (order is law)
0. **VOICE = SIMPLE CHAIN (Hao 2026-09-07 "弄简单点", applied to FI from Ep8 2026-09-10)**:
   highpass 80 → gentle 1.7:1 compressor → linear gain to −14 LUFS → oversampled
   true-peak limiter. NOTHING spectral (no dereverb, no EQ match, no expander, no
   dynamic loudnorm). One ffmpeg pass inside the trim step; measure LUFS after.
   audio_master.py (chain v3, below) is OPT-IN only after an A/B on that take —
   Ep7 shipped on it and Hao passed it by ear, but the WT Ep14 artifacts (呲啦)
   came from exactly those spectral stages. When Hao hears a problem: compare raw
   vs output at the same moment, REMOVE a stage, never add one.
0b. (legacy, opt-in) **VOICE MASTER**: `scripts/video-pipeline/audio_master.py <raw> raw.mp4`
   (bootstraps its own .venv-audio). One command = dereverb (room-fitted
   Lebart, 0.24s -> ~0.18s) + adeclick + HP80 (fridge) + EQ match to the
   Galloway LTAS + de-esser + pause-hiss expander + 1.7:1 comp + loudnorm
   -14. It REPLACES steps 1-2 below for the voice (they live inside it);
   steps 1-2 are kept for legacy/rescue use only. Measured on XHS raws
   IMG_2623/24/32 (2026-09-03): same room, same mic — applies as-is.
   NEVER add afftdn on top (eats >1.6kHz speech detail — WT measured).
   BGM/sfx mixing stays AFTER the master, on the mixed bus, as below.
   EQ curve is fitted to the collar mic position; if the clip position
   changes, ask the WT thread to refit (takes vary: IMG_2623 vs 2624
   showed a 14dB HF swing from mic placement alone — pin the position).
1. declick GENTLE by default: ffmpeg adeclick=w=20:o=75:t=1 ONLY (right
   character, no waveform patching). The patch-repair pass is RESERVED for
   very clicky takes (>2.5 impulses/s) and even then median+20dB max —
   patches on voiced speech cause robotic warble (Ep3, 2026-09-02), and
   the +14dB pass chewed sibilants (2026-08-30). Always export a diff×8
   track when patching; it must contain zero intelligible speech.
2. loudnorm VOICE to −14 (inside source_ready.mp4). Never normalise a mix.
3. BGM ratio: benchmark voice-to-bed = 17–23dB → generator AUTO-GAINS the
   bed to 21 dB under the measured voice (fx bed_under_db; Ep10 2026-09-14:
   Hao could not hear the bed at 21 under — the level was correct and matched
   Ep9, but a sparse walking-bass track under 9 inserts disappears, so a
   thin-textured track gets 17, the loud end of the band. Measure the track
   across the USED span, not just overall, before blaming the gain) (ebur128 on both; fixed 0.20 was
   only right for Bossa — Wallpaper is 10.5 dB hotter, Ep6 v1 shipped ~10 dB
   under). sfx 0.15. BGM track: non-repetitive (autocorr <0.4), longer
   than the video, from ~/Movies/FI-videos/assets/ (CapCut can't read
   ~/Video Studio). Bed extends under the endcard, 2.5s fade-out.

## Picture
- Grade "natural" only: keep phone WB, sat×1.35, con×1.04, exp×1.05
  (CapCut: saturation 0.35 / contrast 0.06 / brightness 0.05).
  Warm-cast or neutral-grey grading = banned (阴间, twice).
- ROOM EXPOSURE KNOB (Ep10, hotel tungsten 2026-09-14): when a take is not the
  usual white wall, fx "grade" {saturation,contrast,brightness} may match the
  SERIES look — measure the raw first (home takes sit at luma ~0.61, R/B ~1.05,
  sat ~0.085; the hotel read 0.51 / 1.16 / 0.152, so it went sat 0.20 bright 0.14).
  Matching his own back catalogue is allowed; inventing a new look is not, and
  the default numbers stay untouched for white-wall takes. Show an A/B still.
- Motion: static baseline. Zoom only at fx-marked peaks (slow, ~1.1s).
  Cards snap 0.2s/0.25s. ALL scale keyframes gathered+sorted+deduped
  (out-of-order anchors caused a 115s slow-shrink).

## Text system (CapCut fonts/sizes locked)
- ASIAN FACE RULE (2026-09-26, Hao: 小红书在那边发,人脸尽量用中国人或亚洲人的脸,有共鸣). Whenever an insert shows a person's face (skin, smile, eating, family), pick an East Asian face from the shelf first; a non-Asian face only when the shelf has nothing that fits and the moment needs a person. The shelf is harvested with mixkit tags asian-woman / asian-man / asian-family / chinese-* / japanese-* / korean-* — top it up before an episode that needs faces, and check the frame, not the tag (mixkit's "asian" and "chinese" tags mostly return flags and buildings).
- **THREE LEVERS (signals desk, full funnel 2026-10-04 — docs/VIDEO_SIGNALS_LOG.md).** (1) COVER LAW: the most picture-making sentence of the film goes on the cover as the big text (≤6 + ≤6 characters, grown to fill the width, readable in the 3:4 feed crop at thumbnail size); the post title says the SAME thing as the cover; make 2–3 cover mock-ups side by side (`work/cover_options.png`) and let Hao pick. (2) LENGTH LAW: 3–4 minutes at most, usually less; for every passage ask "删了这段,论证断不断?" — a recap, a second telling of the mechanism, an aside that does not carry the argument all go. (3) FIRST-2-SECONDS LAW: frame 1 + sentence 1 are a situation or a metaphor about the viewer, never "今天我们来讲讲 / 我们经常听说"; if the take opens with a warm-up, COLD-OPEN: move the most concrete sentence of the film to the front (a structural cut, every seam whisper-checked) and drop the warm-up. A cold-open sentence must STAND ON ITS OWN — never one that begins 这些/那些/那么这种情况下 or leans on what came before (Ep22 v1: 「这些小火花就会到处乱蹦」 felt cut in from the middle; Hao had it put back). If no sentence stands alone, keep his natural opening question and only trim the 「今天我们来讲」 clause. And never cut the QUESTION that sets up an answer (Ep22: 「大自然已经给了我们答案」 with no question before it). When handing a draft to Hao, list the cover candidates and the first sentence separately so he can choose.
- CLAUSE SOURCE (2026-10-04, Ep21 — a fast take with only four real pauses): when the phrase-level transcript (`work/words.json`, written by transcribe.py) carries punctuation, `build_captions.py` takes clause TEXT boundaries from that punctuation (every whisper segment boundary counts as a clause end, except inside an English term) and uses the speech islands only as the time ruler (exact at island edges, linear inside). The island-only path stays as the fallback for takes whisper returns without punctuation (Ep19). Either way: read every caption before generating and fix line breaks in `work/caption_edits.json`.
- CORRECTIONS POLICY (Hao, 2026-10-04): 不用要求特别科学、特别精准,不用加那么多更正勘误,除非是巨大的错误,意思差不多对就行. So: fix whisper spellings silently; a correction card or topline only for an error that would mislead someone's behaviour (wrong dose, wrong food to avoid, a claim about a real person). Simplified mechanisms and rough numbers stay as he said them; nuance goes in the pinned comment at most.
- FLOATER WEIGHT LAW (2026-10-01, Ep19 — Hao: 上方偶尔蹦出来的小黄字线太细,基本看不见,重点还是加粗,以前也见过这个情况). Every pop-up word he is meant to read (floaters, toplines, punch) is a heavy face, bold, with a black outline; the thin brush face (默陌手写) is not used for information any more. Floaters: 俪金黑 bold 11 + outline 40.
- OPENING CALM LAW (2026-10-01, Ep19 — Hao: 第一秒的薯条太晃,没看清字幕就变了,晃眼). The first insert after the cover is a steady or slow-motion clip and holds at least 4.5 s; the second insert does not start until the first sentence has finished. Never two inserts inside the first five seconds.
- **CAPTION CHAIN v3 (2026-10-01, Ep19) — how one sentence stays one caption.** `build_captions.py` now takes its clauses from the AUDIO, not from whisper's punctuation or token times (Ep19: no punctuation at all, token times on a 1–2 s grid → clauses merged across sentences). ISLAND LAW: speech islands = stretches between real pauses (≥0.30 s below −45 dBFS; an island over 4.2 s is cut again at its deepest micro-pause); each island is transcribed on its own to learn how much text it holds, and the accurate full-context text is laid onto the islands by sequence alignment, each boundary snapped to the best word boundary within ±5 characters. The island's own start/end are the caption times. SENTENCE LAW (CLAUDE.md "Caption law"): one clause = one caption; a clause wider than 14 wraps INSIDE its caption (2–3 lines, `\n`), never into a second caption. STUB RULE: a clause under 5 units joins the clause it opens or finishes (space, not comma). PROOFREAD: spelling in `work/fix.json` (applied before alignment so jieba sees real words), line breaks and word moves in `work/caption_edits.json` (`set` / `move_head` / `move_tail`, each naming the caption by index AND a text it must contain) — the builder stays the only writer of captions.json.
- **CAPTION GATE — HARD RULE (2026-09-30, Hao: 字幕的问题已经出现过好几次了,加一个比较强的规则).** to_capcut.py refuses to build a draft unless captions.json was written by build_captions.py (hash in work/captions_gate.json), has no comma inside any line, no line opening on 的/了/地/得/中/上/下/里, and no line under 0.3 s. Proofreading goes into work/fix.json and the builder is re-run; hand-editing captions.json is not a path any more.
- CLAUSE LAW (2026-09-30, Ep18 — Hao, second time: 一句话不能拆两行、逗号不能在字幕中间、字幕要和嘴对齐). Captions for the CUT source are built by `build_captions.py` (input: `whisper-cli -ml 1 -oj` tokens + work/audio.wav), not by transcribe.py's chunker: the token stream is cut into CLAUSES at punctuation and at real pauses (≥0.45 s of silence); a clause ≤14 width is ONE line and is never split; a longer clause splits at the jieba boundary that reads best (near the middle, right part starts with a natural opener, no preposition/adjective dangling at the left end, never inside a word); a stub (<4) is glued to its neighbour with a SPACE, never a comma; no commas inside or at the end of any line. ONSET LAW: whisper's token times sit on a 1–2 s grid, so every clause start is snapped to the nearest speech onset in the audio (10 ms RMS rising edge, ±0.6 s, never before the previous clause) and the line times inside a clause are shared in proportion to width — that is what keeps the words on his lips. Check before generate: `lines with commas: 0`, no line shorter than 0.3 s.
- ONE-TRACK BGM LAW (2026-09-30, Hao: 音乐中间换过几次,尽量不要换,重头开始第一首就够). One episode = one piece of music, crossfade-looped to length (`assets/bed_meditation_loop.mp3` = Meditation Impromptu ×4, 780 s). `bed_special_long.mp3` (three tracks crossfaded) is retired for regular episodes; a new bed = one KM track looped the same way (acrossfade d=3).
- PORTRAIT INSERT LAW (2026-09-26, Ep16 v1: two shelf clips were referenced by their 1280×720 originals in `assets/broll/` and CapCut placed them as a small box in the middle of the frame — Hao: 应该弄全屏的). An insert is always the 1080×1920 file: shelf clips go in as `assets/inserts/clip_<id>.mp4` (centre crop), never `assets/broll/<id>.mp4`; to_capcut.py now probes every insert and bakes the crop itself if a landscape file slips through.
- CAPTION WIDTH LAW (2026-09-24, third time a line ran off the screen — Ep8 26字, Ep14
  38字): to_capcut.py now SPLITS any caption heavier than 14字 (Latin ≈ 0.55) at a
  punctuation mark or the midpoint, time divided by weight, and asserts the maximum
  before writing the draft. The auto-shrink below is only a fallback for 13–14字.
  Never rely on proofreading to catch width; the code does it.
  - WORD LAW (2026-09-26, Ep16: 「相关」「一些」 were cut in half across two caption lines — Hao: 一个中文单词不能截在字幕的两头, and this had happened before): when a line must be split without punctuation, the cut goes to the jieba word boundary nearest the weight midpoint (`_seg` in to_capcut.py; jieba lives in venv-jy). Manual splits at proofread time follow the same rule — look at the two halves as words, not character counts.
- Captions: 中黑体 bold 8.5 (auto-shrink >13字, floor 5.2), white,
  BLACK BORDER width 18 (white-on-white was invisible), y −0.54.
- Toplines: 俪金黑 10.5 gold/red/white, y −0.33, 弹入+向上溶解.
- Punch: 俪金黑 16 (≤3字; 4字→12.5, 5字+→10.5), gold rot −4 / red straight, thick
  borders, 晃动 loop on gold. Position = BESIDE THE HEAD (transform_x 0.60, y 0.10 ≈
  screen x 80%, eye level) — never on the face.
- **FACE RULE (Hao 2026-09-10, Ep8 「一致性」 landed on his forehead):** pop-up text
  (punch / floaters / doodles / stickers) NEVER covers the face. Face band = x 30–70%,
  y 15–60% of the frame; the generator pushes any pop placed inside it out to x 80%/20%.
  Toplines/captions live below the chin by design (y −0.33 / −0.54).
- Opening title: 庞门体 16(white)/18(gold), border 70, chest height, **max 9字 white /
  8字 gold per line** (Ep8: a 10字 gold line ran off both edges; generator now shrinks
  longer lines),
  **NO intro animation — full title on frame 1** (thumbnail rule), outro 溶解.
- Corner mark: 默陌手写 6.5 white, border 45, top-left, full duration.
- PILLAR BADGE (Hao 2026-09-24: "封面上直接写这是哪一种智慧"): every episode carries fx
  "pillar": {"zh": "营养智慧", "en": "Nutrition Intelligence"} → top-RIGHT, two lines
  (俪金黑 7.5 gold over 中黑体 4.3 white caps), full duration, so it reads on frame 1 /
  the cover and throughout. Mirrors the corner mark (align=2, x 0.48). The seven:
  财富智慧 Financial · 关系智慧 Relationship · 学习智慧 Information · 情绪智慧 Emotional ·
  营养智慧 Nutrition · 运动智慧 Dynamic · 睡眠智慧 Sleep. Multi-pillar specials use 七种智慧.
- Floaters 9.5 brush. Emoji retired. Nothing invented outside the FD atlas.

## CAPTION ALIGNMENT + KARAOKE LAW (2026-11-01, Hao — Ep39 认知解离: 「黄字效果非常好,完全对上。以后我们的字幕都用这种,尤其是对齐」)

Every FI film from Ep39 on carries **word karaoke captions**: one white line, and ONLY the word being spoken is gold
(`#F5C518`, same stroke) — not a progressive fill, not the whole line. The gold must be on the word that is actually
coming out of his mouth, to tens of milliseconds; a wrong word lit is worse than no karaoke (Hao, on the first sample).

How the timing is made (the chain is law — no step may be skipped or replaced by "even spacing"):
1. `kara_words.py` — mlx-whisper (large-v3-turbo, `word_timestamps=True`) over `work/audio.wav` → `work/mlx_words.json`.
   Its word starts come from DTW on cross-attention: ±50–130 ms and early-biased. whisper.cpp's `-dtw` does not work
   with our quantised ggml (every `t_dtw` = −1) and its `-ml 1` tokens drift up to 0.5 s in dense speech — neither is a source.
2. `kara_align.py captions.json work/audio.wav work/mlx_words.json --retime` — per caption line: caption chars ↔ whisper chars
   (difflib) → rough times → monotonic DP snap onto the audio's own syllable onsets (300–3400 Hz envelope rising through
   45 % of each nucleus peak; Mandarin = one syllable per character). ~70 % of characters land on an onset, the rest keep
   the whisper time. Output `work/kara_chars.json` (`"<start>|<line>": [[char, t0, t1], …]`).
3. `--retime` also fixes the caption windows: a line whose first syllable was spoken before its window opened starts at
   that syllable (−0.05 s), and the previous line ends there → `work/captions_kara.json`. Ep39 measured the old
   `build_captions` starts LATE on 143 of 246 lines (median 0.48 s, p90 1.09 s, max 1.95 s — 「你要认识到」 was spoken
   1.5 s before its caption). So the re-timed file is the caption track, karaoke or not.
4. `compose_v3` reads `work/captions_kara.json` and `work/kara_chars.json` by default when they exist (fx `captions` /
   `kara_chars` override; `caption_karaoke: "word"` is the default when the chars file exists, `false` turns it off, `"fill"`
   is the rejected progressive style — never ship it). Words = jieba segmentation of the caption line.
5. Re-timing moves every `match` anchor, so after step 3 run `--stills` once and close any `short face run < 1.2 s` the
   shift opened (extend the preceding scene's hold to touch the next scene — Ep39 needed five), and re-check `!! no caption
   matches`: a match that spanned a caption's line break must be re-pointed at the first line.
6. **Captions are the top layer, always** (Hao 2026-11-02, Ep40): a full-black chapter card used to hide the caption for its 3 s — the line stays visible over chapter cards, screens, footage and every graphic. Ep40 shipped with the old behaviour; Ep41 on uses the fix.
7. QA: frame-step one dense sentence (e.g. 「我现在要完蛋了」) and confirm each word turns gold on its own syllable
   onset; a 20 s `--range` sample to Hao before the full render on any episode where the audio chain changed.

## FLASH GATE (2026-10-13, Ep27 — Hao: 14–16 秒之间我的脸闪了一下,做一个最小时长的 gate)

A sliver of the face between two inserts, or a very short insert, reads as a flicker. `to_capcut.py` refuses the
draft when any insert is under 1.5 s or any face gap between consecutive inserts is between 0.05 s and 1.2 s
(touching inserts are fine, a real return to the face of ≥1.2 s is fine). Fix by lengthening the earlier insert
(stills can be re-rendered longer — term cards went 3.2 → 4.6 s) or by a negative `offset` on the next one.
`--no-flash-gate` bypasses, never for a posted cut.

## Inserts (真视频 b-roll)
- Real footage first: FI shelf ~/Movies/FI-videos/assets/broll/ (Mixkit
  free-commercial, luma-filtered; harvester fetch_life_broll.py) + WT shelf.
  Diagrams (paper-style) only for numbers/mechanisms.
- Faces: Asian preferred, white OK (XHS audience) — enforced at pick time.
- NO REPEATS INSIDE AN EPISODE (Hao 2026-09-19): every insert appears ONCE. I had
  been reusing one clip at the top and the tail as a deliberate "bookend" (Ep10's
  contra scene, Ep11's face-to-face clip) — he reads it as the edit running out of
  material, not as a callback. One asset, one slot; if a beat needs a callback,
  make a different asset for it.
- B-ROLL FLOOR (Hao 2026-11-08, Ep42 视觉 v1 — 7 clips in 3:54 read as 「好像没有加什么 B-roll」, in a
  knowledge-leaning batch): real footage is not optional when an episode leans on diagrams and
  pages. Floor = 3 clips per minute of film (one every ~20 s) and no stretch longer than 45 s without
  one, performance beats excepted (fx "no_footage" spans). Measured basis: Ep39–41 ran 2.1–3.5/min.
  SHOW THE VERB: when he says 走/跑/世界在倒退, the viewer sees someone walking, someone running, the
  world going past first-person — not a card. Ancestors = fire + silhouettes + a predator, never a
  modern cauldron (Ep42: 「你弄一个锅,那怎么可能是祖先的」). compose_v3 prints `footage: n = x/min`
  and lints `B-ROLL FLOOR` / `no footage between`; a render that lints is not finished.
- Grammar: ~3s each, ≥3 per min (see floor), 0.3s alpha fade in/out, bottom 28% of
  text-bearing images left empty, toplines/punches auto-suppressed during
  inserts, inserts ≥ hold+0.5s apart (overlap guard drops with a warning).
- Landscape sources: centre-crop 405:720 → 1080×1920 bake into assets/inserts/.

## Head & tail
- Frame 1 = face + full title (the feed thumbnail). NO insert may be anchored to a
  caption starting inside the face_frame window — it used to crash the generator with
  SegmentOverlap (Ep11); to_capcut.py now skips it with a warning. Anchor the opening
  insert to the SECOND line instead.
- SUPPRESSION IS A SPAN TEST: a topline/punch/floater is dropped when its whole
  span (start + hold) overlaps an insert window, not just its start. Shorten the
  hold rather than losing the element (Ep11: 2.0s → 1.4s saved two).
- End card = the BOOK: cover + 今天讲的是·〈pillar〉智慧 + Sleep Intelligence
  等 + 《Friends Intelligence》七种智慧之一 + 英文版已出版·中文版在路上;
  3.5s, fade-in, bgm rides under it. No spoken 关注我 in the video.
  CTA LINE (Hao 2026-09-10, since 收藏/评论/转发 carry the XHS ranking): the end
  card carries ONE gold line under the book text — 觉得有用就点赞收藏 · 后面继续讲
  睡眠、关系、饮食 (endcard_<pillar>_cta.png). Text only, never spoken, never 关注.

## Process law (for the agent)
- PAUSE TRIM LAW (Hao 2026-11-08 — tired late takes leave 1.5–4 s holes: 「明显中间间隔比较长的那种停顿
  还是减一下」): after the first cut chain + kara_words.py, run `trim_gaps.py work/edl.json
  work/mlx_words.json` — every silence ≥ 1.2 s between words is shortened to 0.5 s (cut from the
  middle of the pause, no syllable touched) — then re-run the chain + kara_align on the new timeline.
  A pause that IS the performance (breathing in/holding/out, holding a smile, listening, eyes closed
  for the exercise) stays: pass its start time in `--skip`. Restarts, repeated sentences and a wrong
  claim go in `--cut a-b`. Look at the gap list with the words around it before cutting; never trim
  blind.
  OPENING, zero tolerance (Hao 2026-11-08, Ep42 v2: 「前几秒怎么那么怪……人动了一下……前三五秒那块空的
  还是比较多」): the film starts 0.25 s before the first word — the settling shuffle after he presses
  record never reaches the film (trim_gaps `--lead`, default on); inside the first 8 s every gap ≥ 0.6 s
  is shortened (`--head 8 --head-min 0.6`); and a soft preamble (「最近……」「今天……」「我下面……」) is
  not a hook — when the first concrete sentence can stand alone, open on it (Ep42: 「央行连续加息，大家
  压力都暴大」). The cover title runs 3 s over whatever is there, so a scene that would start under it
  takes an `offset` past 3.0 — frame 1 is always his face.
- FACT CHECK LAW (Hao 2026-11-08, Ep42 opening: 「今年已经加了三次息了」 — the RBA had hiked five
  times in 2026, Feb/Mar/May/Sep/Nov 3, cash rate 4.85 %): every number and news claim in his
  opening is checked against a primary/news source before the render. Wrong = cut the clause (the
  sentence still flows) and let a real page (ABC/RBA screenshot via real_assets.py) carry the right
  number on screen; never a correction card, never an on-screen footnote (corrections policy).
- After every scripted patch: grep the file for the new symbols BEFORE
  claiming it landed (a silent .replace() no-op shipped an unfixed v8).
- NEVER run two `fetch_life_broll.py` passes at once: both rewrite index.json and
  the second clobbers the first (19 orphan clips on Ep10, recovered by re-probing
  the folder). One pass at a time, one scarce category per pass.
- After every draft generation: read the draft JSON and count segments
  per track before telling Hao it's there.
- All media CapCut touches lives under ~/Movies/FI-videos/.
- Old draft versions: tell Hao which to delete; one live version at a time.

- FRAME-1 FACE RULE — STRENGTHENED 2026-09-03 after three published covers shipped squints/glares (frame 0 = the worst instant: post-record-tap blink/tension).
  ① RECORDING: after pressing record, DO NOT SPEAK — look at the lens, relax the brows, give a slight about-to-share smile, HOLD 2 SECONDS, then start. That posed beat exists solely for the cover (every big account poses covers).
  ② PIPELINE: fx "face_frame" is MANDATORY every episode. Selection criteria: eyes fully open, brows relaxed, mouth closed or softly open (never mid-word), head level or slightly tilted, overall friendly-about-to-share — never 瞪/凶. Agent pulls candidates (prefer the posed 2s; else sentence-gap frames where the mouth just closed), shows the pick to Hao for a nod, then freezes it over the first 0.35s.
  ③ The exported cover jpg / XHS cover must be this same frame.

- EXPORT RULE (2026-09-02): CapCut export = 1080p / 30fps / bitrate "recommended" — never 4K, never high-bitrate (XHS re-encodes anyway). Target ≤250MB for ~4min; >300MB means wrong settings. Oversized exports: ffmpeg -crf 22 recompress before phone transfer.

- INSERT MOOD RULE — sharpened 2026-09-10 (Ep8: "tired worker at a laptop" for 关系让人累 and
  "hand turning a key" for 回家以后 both failed): an insert shows the FEELING of the beat, never
  the noun in the sentence. Test per clip: would a viewer feel the line without hearing it?
  Also: check 6 frames before baking — landscape clips with the subject at the edge die in the
  9:16 centre crop (16293/27591 became blank walls).
- INSERT MOOD RULE (Hao 2026-09-05): every insert must match the emotional tone of the beat AND the episode (a warm couple episode gets smiling/embracing/talking couples — never crying, clinical, workplace, or odd clips). Mood is checked by eye on a contact sheet at pick time, per clip. Keep the shelf growing (hundreds) so clips are not reused across episodes.
- POSED PRE-ROLL RULE: the 2s cover-face pause is trimmed out of source_ready (keep ~0.8s), face_frame still overlays frame 1; music alone over a silent opening reads as too loud.

## WORD CLOUD → GATHER (Ep15, 2026-09-25 — Hao's own gesture idea)
When he reads a list on camera, fx "wordcloud" puts each word on screen AS he says it and
KEEPS it there (23 fixed slots: 8 per side column, 7 in the chest band — never the face
band), coloured by category, then on the caption where he closes his hands every word
flies to one point over ~1.4 s, shrinks away, and one big gold word pops (「糖」). Words
are real text tracks (one track per word, position/scale keyframes), so they sit over
his video and his gesture stays visible — never a full-frame insert for this. While the
cloud is up: no toplines in the chest band, no punches beside the head (slots collide).
Offsets per word come from the caption start + where the word falls inside the line.

## SIM ANIMATION STYLE — Hao's preferred illustration language (approved 2026-09-21, Ep13)
"这些动画做得非常好,以后也按这种风格来做。" When a beat can be SHOWN as a little world with
someone moving through it, build a sim instead of a static diagram or stock footage.
Reference implementation: `scripts/xhs-pipeline/make_supermarket_sim.py` (reuse its Cv /
Path / shopper / hud / fly helpers — copy the file per episode, keep the engine).
- THE LOOK: top-down "video game" map on the paper palette — tile floor with a faint grid,
  ink walls, furniture as rounded blocks with small coloured products, green = what you
  came for, red = what tempts you, gold = the insight. A small character with a body,
  head, hair and a prop (the cart), a soft shadow and a walking bob. Drawn at 2x and
  downsampled (LANCZOS) — no jagged edges. Source Han Heavy for every label.
- IT TELLS A STORY, IT DOESN'T DECORATE: the character walks an eased polyline path and
  leaves footprints; things happen BECAUSE of where they are (end-caps pulse as they
  pass, items arc into the cart with a floating "+名字"); a game HUD on top carries the
  score that makes the point (计划外 +5 vs +0, 步数 658 vs 337, a draining 意志力 bar).
  Build scenes in contrasting PAIRS (the wrong way, then the right way) — same map,
  different path, different score.
- SLOW AND LONG: 6–10 s per scene, one idea per scene, ease in and out, let the viewer
  follow the character. Hold = asset length − 0.1. This is the opposite of the 3 s b-roll
  grammar; a sim replaces 2–3 stock inserts.
- LAYOUT: title y≈120, HUD bar y 220–330, the world y 380–1330, nothing important below
  y 1340 (captions). Each scene is its own asset (no repeats); save three stills per scene
  and eyeball a contact sheet before generating the draft.
- GOTCHAS paid for: draw checkboxes/ticks as shapes (the font's √ is a radical sign);
  never reuse a parameter name as a loop variable inside a sprite function (`k` scaled
  the shopper to 66x); render scenes in parallel processes (8 scenes ≈ 6 min).
- The pixel-art inserts of Ep10 (make_pixel_inserts.py) and the stick-figure cliff of the
  special are cousins of this style; when in doubt, prefer THIS one — a smooth top-down
  world with a character, a path and a score.

## GENERATED SKIT (Ep20 这也是糖, 2026-10-03 — Hao: 「远超我的预期，还挺有意思的」)
For a day with no take: a fully drawn two-character skit on one of the line's topics (Ep20 is
the sequel to Ep15: a shopper asks 「这是啥」 ten times, a clerk with a straight face answers 糖).
Engine: `scripts/xhs-pipeline/make_sugar_skit.py` (run with /usr/bin/python3 — it has numpy).
A new skit = new ITEMS + new lines in build(); `--stills` for the contact sheet, `--audio` to
redo only the sound.
- NO AI VOICE: characters speak in game-style babble blips (a bright chirp, a low "bom"); every
  line is in a speech bubble, so the film reads with the sound off. One music bed, −14 LUFS.
  The agent cannot hear it — Hao listens before posting.
- READ TIME (Hao, v1: 让人起码把每一个糖看清): even in a quick-fire run, every word the viewer
  must read stays on screen ≥ 1.8 s, and its name card is up ~0.9 s before the verdict lands.
- REAL BODIES (Hao, v1: 身体太草了，不要一个大圆圈): shoulders, arms, legs, clothes, a prop
  (hoodie + jeans + basket; collar + apron + folded arms). Heads and faces can stay simple.
- HAND-MADE, NOT GENERATED: outlines boil every 5 frames, one handwriting font for the lively
  character and the heavy font for the stern one, static paper grain. No stock footage needed.
- RESULT (2026-10-04): 209 曝光, 2.0% CTR, 35 views, 42.9% gone in 2 s, 0 saves, 0 follows.
  The cartoon cover and the 1.7 s static title opening failed; the body is untested. A
  standalone skit carries no face and builds no following — the characters belong INSIDE a
  face episode as a 15–20 s bit. If a standalone is ever tried again: Hao's face on the cover,
  the first stamp inside the first second, and the list held long enough to save.
- STRUCTURE OF THE BODY (liked by Hao, unproven with viewers): title + seal + pillar badge → three slow beats →
  a quick run → the long pause → the one honest exception (the apple: whole fruit is not free
  sugar) → a tag joke true to the piece (姓唐) → recap card with the source → the book card.
- FACTS still get the fact pass; the recap card names the source (WHO 2015).
- CLOSE-OUT: the mp4 is posted as-is; the same file goes to the media shelf with
  `gh release upload media` (no publish-video.sh re-encode); poster = frame 1; site transcript =
  the dialogue; archive = master + cover + posting.md + a copy of the generator (there is no raw).

## LONG-FORM GRAMMAR (the 2026-09-20 special, 9 min — for anything over ~4 min)
- The short-episode density (10–16 events/min) does NOT scale; a long piece runs ~4/min:
  chapter cards as the skeleton (person card = chapter card), 2–3 drawn illustrations for
  the metaphors people will remember, ONE thesis card shown as distinct variants (never the
  same asset twice), toplines only on the quotable lines, no doodles/floaters.
- CHART SCENES are held 10–12 s (Ep14: an 8 s six-point chart was "来不及看完"); a
  point-by-point build needs ~1 s per point plus 3 s to read the line.
- READING TIME (Hao on v1: 来不及看完): a card is held for its text — person/chapter cards
  ~5.8 s, list cards ~6.2 s, illustrations ~5–6 s, small fact cards ≥4.2 s. Rule of thumb:
  0.25 s per character on the card, never under 4 s. Bake the asset longer than the hold.
- Footage found next to the take is NOT automatically his b-roll — the piano clips in
  Downloads belonged to another project. Ask, or use only what he names.
- Internal cuts: `cut_by_edl.py` (frame-grid EDL, re-encode, 8 ms seam fades). Pick cuts at
  silence valleys, whisper-check every seam on AUDIO first, then cut video. Every seam on the
  locked-off shot sits under an insert (start+0.3 ≤ seam ≤ end−0.3) and is verified in the
  draft JSON. Sync gate on the head AND a cross-correlation on the last segment.
- Re-transcribe the cut source. When merging whisper's shredded English into readable
  lines, map time along the ORIGINAL chunk boundaries (piecewise), not linearly over the
  span — a linear split drifted up to ~1 s and uncovered two seams.
- Real people named on screen = a fact pass first (names, titles, numbers); his slips stay
  in the audio and get a correction topline; claims that can't be verified are left spoken
  but never reinforced on screen; a pseudonym stays a pseudonym.
- Music for > 5 min: concat approved low-periodicity tracks, each normalised to the same
  LUFS, 5 s crossfades; bed 20 dB under.
- Keep a PROGRESS.md in a durable work dir under ~/Movies/FI-videos/ (the scratchpad does
  not survive a session) and timestamp each phase.

## Episode checklist v2 (locked 2026-09-05 — the Ep6 level is the baseline)
1. PROBE LANGUAGE of every new file before touching it (an EN WT take sat next to the zh one).
2. Cover-face candidates from the posed opening → pick eyes-open/smiling → face1.png → fx face_frame.
3. Measure speech onset (per-second RMS); trim source_ready to onset−0.8s; then TRANSCRIBE THE TRIMMED SOURCE.
   **A/V SYNC LAW (Ep7, 2026-09-06 — Hao saw lips 0.78s behind the voice):** the trim must RE-ENCODE the video
   (`ffmpeg -ss <cut> -i raw -c:v hevc_videotoolbox -b:v 50M -tag:v hvc1 -c:a aac`). NEVER `-c:v copy` on a
   trim: HEVC copy cuts at the previous keyframe and keeps sync only through container start_time offsets,
   which audio_master.py (and any re-mux) silently drops. GATE: run `avsync_check.py <raw> <cut> <source_ready>`
   after building source_ready and before to_capcut — it checks stream start_times = 0, frame 0 == raw@cut,
   and audio lag ≤ 33 ms by cross-correlation. No PASS, no draft.
4. Proofread: known typo classes (腺肝→腺苷, 偏正→偏振, 咒→昼, 退黑素→褪黑素, 脑白筋→脑白金, 泪干见影→立竿见影, 高中屋里→高中物理, English fragments joined) + tail-hallucination strings (未经许可不得翻唱或使用 / 优优独播剧场 / 感谢观看 / 字幕由… / 订阅…) + duplicate-start chunks + the SILENT-TAIL variant (Ep7: whisper re-used an earlier phrase as a 6s chunk over trailing silence — always RMS-check where speech actually ends and cut source_ready at speech end + ~0.5s; no silent tail under music).
4b. fx "pillar" {zh,en} is MANDATORY (cover badge, top-right). Check it on frame 1.
5. fx: density target 1 insert per ~22s, 3-4 punches, 8-12 toplines — but on a SHORT
   episode count events per minute instead (benchmark 10-16/min): Ep11 fit only 6
   toplines in 18 caption chunks and still ran 14.6/min. Anchors are captions, so a
   78s piece simply has fewer of them; anchors copied from THIS captions.json; run the anchor-miss check before generating; re-run it after ANY retranscribe.
6. Inserts: harvest a fresh category batch per episode via `fetch_life_broll.py --cats a,b,c --target N` (downloads follow category ORDER until the target — put the scarce categories first or run a second pass), mood-check on a contact sheet, Asian faces preferred, bake vertical; mark `used_in` in the shelf index.
7. Per-pillar end card (endcard_sleep / endcard_relationship / … — build the pillar's card the first time it appears).
8. Generate → read draft JSON → count segments per track → only then report.
8b. POST TITLE ≤ 20 字 (Hao 2026-09-21; it is also 小红书's own title limit) — count every character incl. punctuation, all three options; the on-screen cover title keeps its own ≤9/≤8 rule.
9. Export (Hao) → he posts the export directly (no compression since 2026-09-25) → phone → title/body/tags/pinned comment from the episode package.
10b. SITE (2026-09-12): the haoqian.co entry ships with the archive — `scripts/publish-video.sh <master.mov> fi-<slug> 0.1` (media release), poster = frame 0.1s of the master, captions.vtt from the CapCut caption track, entry in src/content/videos.ts + edge in connections.ts, tsc clean, push. Then move the site mp4 into archive/epNN/-site-1080p.mp4.
10c. CARD (2026-11-10): the episode's ONE action joins the /today deck (今天只做一件事) with the site entry — one object in `src/content/today.ts` (`do` in lines of ≤ 9 characters, `why` from the episode's own key points, optional `when`, and `en: { do, why, when? }` — the same card in English for /today/en, a translation, never different advice), plus its drawing as a scene keyed by the slug in `src/components/today/CardArt.tsx` (368 × 236, same hand as the others; without one the card borrows its pillar's drawing). An episode with no single thing to DO gets no card — say so in the hand-over instead of inventing one.
10. ARCHIVE (2026-09-12): raw + master .mov + upload + posting.md → ~/Movies/FI-videos/archive/epNN-slug/ (named epNN-slug-{raw-IMG_xxxx.MOV,master.mov,upload-xhs.mp4,posting.md}), update archive/README.md, rsync to Google Drive My Drive/FI-videos/archive/. The master .mov is the platform-neutral file for any other platform. Trash superseded CapCut drafts; one live draft per episode.

- COMPRESS RULE RETIRED (Hao 2026-09-25): he posts the CapCut export as-is (~500 MB is fine, XHS allows 20 GB). No 上传版 any more; the archive keeps raw + master (= what was posted) + site-1080p. The old rule for the record:
- COMPRESS RULE (Hao 2026-09-05): every CapCut export is compressed by the agent WITHOUT being asked — the moment a new FI-*.mov lands in Downloads, produce <题>-上传版.mp4 (crf22, ~80MB) and hand that name over; the raw export is never what goes to the phone.

## 2026-10-31 · v3 剪法（小Lin说 零件 + 真图）

从 Ep35 纤维起，FI 的剪法改为 `compose_v3.py`（不经 CapCut）：规则、零件库和逐集步骤见 `docs/XHS_GRAPHICS_V2_PLAN.md` §6–§10。
本文件的封面法、正文法、归档法不变。
