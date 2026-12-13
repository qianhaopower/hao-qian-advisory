# Video edit pipeline

Two generations live here. `*_v2.py` (from Ep. 5, 2026-08-22) is the
current template — duplicate per episode and edit the episode block at
the top of each file. The un-suffixed files are the Ep. 1 originals, kept
for reference.

Requires: ffmpeg, whisper-cli (whisper.cpp) + ggml-base.en.bin and
ggml-small.en.bin, Python 3 + Pillow, `gh` (media shelf upload).

Order of operations (rules in docs/VIDEO_FORMAT_REFERENCE.md):

0. Transcribe word times with `transcribe_islands.py` (per-island: split
   at silencedetect boundaries, whisper each island, clamp) — a single
   global pass drifts up to ~1.5 s near pauses and puts the karaoke
   highlight on the wrong word (Ep. 8 lesson). Run silencedetect and the
   island transcription on the RAW track (HP80 + gain if whisper needs
   level). **Audio is SIMPLE by default since 2026-09-07** (format doc
   §Audio processing): `audio_simple.py <raw> edl.json <last-word-end>
   <total> out.wav` after the builder, and the composite's audio is
   replaced by that file. `audio_master.py` (chain v3: dereverb + EQ +
   levelers) is opt-in only after an A/B on that take — Ep. 14 came back
   twice with "呲啦" artifacts from it. Verify every word that
   differs from the script with base.en AND small.en on a tight segment:
   models agree → caption what they heard; models disagree → script text
   wins; suffix elisions (-s, -ing) → grammatical form.
1. `builder_v2.py` — silence-based EDL. **Unscripted + "cut the filler"** (Ep. 18): list the
   source intervals in `CONTENT_CUTS` — each one starts and ends on a detected silence — and
   leave that text out of `BLOCKS`; the builder drops the removed tokens before aligning. In
   compose, cover every content-cut junction with a card or footage (start it ~0.45 s / ~0.25 s
   before the junction). `LEAD_PAD` (default 0.06 s) moves to the last still frame when the hands
   are already sweeping at speech onset — the baked cover must not be motion-blurred.
   Base recipe: silence-based EDL (tightens pauses >0.95 s to
   ~0.55 s). SKIP_CUTS = protected pauses, set BEFORE the first cut:
   "working theory:", think-beats after payoff lines, script blank lines.
   WHISPER_PATCH fixes word times that drifted into silences (from
   silencedetect edges). Emits edl.json + caption_words.json.
2. `encode_v2.py` pass 1 — cut & concat from the 4K source. Framing check
   here: if head top >13% / eyes >32% of frame height, add a centred
   9:16 `crop=` before the scale (Ep. 5: `crop=1728:3072:216:768`, 1.25×).
3. `captions_render_v2.py` — karaoke caption state PNGs + ffconcat list.
4. `assets_v2.py` — thumbnail/title frame (closed-mouth frame from the
   silent tail of edited.mp4) and the Newsreader end card. Evidence cards
   follow Ep. 2–4's cards_*.py pattern: paper/ink, Plex Mono label, all
   content in the upper zone (y 300–1100).
5. `compose_v2.py` — layer order is the rule: base → footage (whip
   slide+blur 0.18 s in/out, muted, ≥3.0 s clean hold) → cards/animated
   cards/diagrams → **captions on top** → end card (only after the last
   caption clears) → title frame (**first frame only** — longer flashes).
   ≥3 real-imagery inserts per episode, picked from
   `~/Movies/broll-library/` via `broll-index.json` (bright only, ≥3
   episodes between reuses) — **write `used_in` when you pick**.
6. Loudness: done inside `audio_simple.py` (linear gain to −14 LUFS +
   oversampled true-peak limiter; lands −14.5 / TP −1.5). Do NOT stack
   loudnorm stages — compose_v2's `loudnorm` leveler is bypassed when the
   audio is replaced. If chain v3 is ever opted in, the same rule holds:
   one leveler at most, then linear gain + limiter.
7. QC before Hao sees it: re-transcribe the OUTPUT around every cut
   (small.en, full file — no fragments, no repeats), contact-sheet
   (`fps=1,tile=4x3`), eyeball first frame / every insert window / the
   end-card handoff. **MANDATORY opening check (after four rounds on
   Ep. 8): extract frames 0–45 of the delivered file, compute
   consecutive-frame pixel diffs, and LOOK at the strip. The diff curve
   must be flat through the cover freeze and ramp smoothly into speech —
   any spike is a jump/ghost the viewer will see. Theorising about the
   opening instead of frame-diffing it cost three cuts.**
8. Deliver to ~/Downloads as the three-piece package (final + thumbnail +
   caption). Publish with `scripts/publish-video.sh` (media shelf) once
   Hao approves.

## CapCut build (the 2026-09-25 restyle — Ep. 19 "muscle memory" is the reference)

Hao's LinkedIn videos sat at 30–40 views / 10–20 s watched. He asked for the 小红书 look:
warm grade, the title on frame 1 and staying, big gold punch words beside the head, bordered
centred captions, self-made sim animations instead of stock, a CTA end card. The WT line now
builds through CapCut like the FI line; the ffmpeg compositor (compose_v2/captions_render_v2)
stays for anything Hao wants in the old paper look.

    work dir: ~/Movies/WT-videos/<slug>/            (durable — CapCut drafts reference absolute paths)
    1. builder_ep.py (CONTENT_CUTS, BLOCKS)         -> edl.json, caption_words.json   [scratchpad]
    2. cut + reframe + hlg709 LUT (no saturation bake) -> video_cut.mp4, then the bsf+colr retag
       (frame props keep the HLG tag even with -color_trc bt709 — CapCut would tone-map twice)
    3. audio_simple.py with FREEZE=0 (no cover freeze in this build)  -> audio_cut.wav ; mux -> source_ready.mp4
    4. captions.json: `captions_from_blocks.py caption_words.json captions.json` — ONE CAPTION PER
       BLOCK (a sentence or clause), wrapped inside the caption into 2–3 balanced lines (≤ ~32 chars,
       hard cap ~38; punctuation-aware, no orphan word, never split after a function word). SENTENCE
       LAW (Hao 2026-09-30): a caption is never cut in two mid-clause. Write BLOCKS as clauses.
       fx entries anchor by "match" (substring of a caption) or by "at" (seconds) — use "at" when the
       beat sits inside a sentence.
    5. inserts: make_sim_wt.py scenes (+ PNG stills, Ken Burns is baked by the generator) into <workdir>/inserts/
    6. fx.json (schema = xhs-pipeline/fx_example.json): title / corner_mark / face_frame / toplines / punch /
       cap_colors / inserts / endcard; bgm null, punch sfx null (LinkedIn stays dry)
    7. "$HOME/Video Studio/work/venv-jy/bin/python" to_capcut_wt.py source_ready.mp4 <DraftName>
    8. Hao opens CapCut, eyeballs, exports -> loudness + bt709 check -> shelf/site/archive as usual
Stills: grab face1.png (and any thumbnail) ONLY from the retagged bt709 file — a PNG grabbed
from an HLG-tagged mp4 inherits color_transfer=arib-std-b67 and CapCut renders it as HDR (the
Ep. 19 v1 cover came out red). Every PNG->mp4 bake carries the 709 matrix + tags + bsf retag.
BGM (Hao, 2026-09-25): allowed on the WT line now — a calm CC-BY track from the FI library,
auto-gained 21 dB under the voice; the credit line goes at the end of the LinkedIn caption.
Insert MIX by topic (Hao, 2026-09-28, Ep. 20): an emotional topic (anger, hurt, relief) takes
REAL footage of faces and emotions — angry, frustrated, laughing, a private phone call — and at
most one sim, for the one mechanism beat; sims are for rational topics (systems, flows, counts).
Mood-match still applies (negative beat → serious clip). Emotion clips are thin on the WT shelf:
top up with `build-broll-library.py --only angry,frustrated,stress,...`; the FI shelf
(~/Movies/FI-videos/assets/broll, index.json) has laughing/happy — record `used_in: wt-epNN` there.
Every content-cut junction must sit >=0.3 s inside an insert (start+0.3 <= seam <= end-0.3); the generator
suppresses toplines/punches during inserts, so anchor them on the caption before or after.

PUNCH FRAME RULE (Hao, Ep. 22): the gold punch word sits beside the head (centre x=80%), so it has only
~200 px to its right. `_punch_layout()` in to_capcut_wt.py measures the real Rubik width, shrinks to 470 px,
wraps a long phrase into two lines and slides the centre left to keep a 48 px right margin. Keep punch text
to one or two words anyway.

B-ROLL TEMPERATURE (Hao, Ep. 22: a clip of one man grabbing another's collar was "太夸张"): real footage
must never be more dramatic than what he says. Workplace tension = a serious conversation, not a fight —
no grabbing, shoving, shouting, thrown papers. Watch the WHOLE window you bake, not only its first frame.

## English v3 chain helpers (since Ep. 27, 2026-12-05)

The WT look is the FI v3 compositor in English mode (`docs/XHS_GRAPHICS_V2_PLAN.md` §11). Two helpers live here so the
chain is not re-typed every episode:

- `wt_post_cut.py <episode dir> ["whisper prompt"]` — run with `/usr/bin/python3` right after
  `scripts/xhs-pipeline/cut_by_edl.py`: the simple voice chain (HP80 → 1.7:1 comp → linear gain to −14 LUFS → oversampled
  limiter), mux to `source_ready.mp4`, `work/audio.wav`, and mlx-whisper English word times in `work/mlx_words.json`.
  Then `blocks_to_captions_en.py` → `kara_align_en.py --retime` → `compose_v3.py fx_v3_en.json`.
- `make_agents_grid.py` — Ep. 27's drawn inserts (a console of 20 agents with a focus ring hopping between the ones
  that ask for attention; `--write` = one agent typing greeked code). A mechanism beat gets a drawn sim; use the file as
  a compose_v3 `footage` clip (4:3 fills the 1000 px box).

Whisper skips a repeated sentence now and then on a full-take pass (Ep. 27: the third read of the opening line was
missing). Before choosing "the last read", run `silencedetect` on the take and transcribe any speech island the full
pass left without words.

The final mix can peak within 0.1 dB of full scale; the upload encode takes `-af volume=-0.8dB` (linear, nothing else).

## Selfie takes: the camera window (since Ep. 28, 2026-12-13)

`wt_window_cut.py <episode dir> [--fps 24] [--paper] [--label "PLACE · DATE"]` replaces `cut_by_edl.py` when the take is a
phone propped on a table: several raws, each framed differently, the face 40–57 % of the frame width. It cuts the EDL
(`[start, end, raw]` keeps from any number of raws), levels the takes against each other (`work/clip_gain.json`), and
bakes every clip into a rounded 9:16 window with the face at the size and place compose_v3 expects
(`work/faces.json`: one Apple Vision face box per raw). `--paper` sets the window on the site's paper (the bright page
Hao prefers; captions then need fx `"caption_plate": true`), without it the surround is the take's own frame blurred.
It ends with two gates: picture and sound within a frame of each other, and the motion inside the window lining up
frame for frame with the raw take.

Lessons kept in the code: a looped still input runs at 25 fps unless told otherwise — with a still as the overlay's
base the whole output ran on a 25 fps clock (picture 1–2 frames late, a frame dropped every second); and `-t` on such
a graph can run one frame long per segment, so segments are written with an exact frame count.

The phone drops to 24 fps in low light: give compose_v3 `"fps": 24` in the fx file rather than converting the take.
