#!/usr/bin/env python3
"""wt_post_cut.py — everything between cut_by_edl and the captions for an English WT episode (v3 chain, since Ep. 23).

    /usr/bin/python3 scripts/video-pipeline/wt_post_cut.py <episode dir> ["whisper prompt with the episode's terms"]

Expects <dir>/work/video_cut.mov + <dir>/work/audio_cut.wav (from scripts/xhs-pipeline/cut_by_edl.py). Writes:
  <dir>/work/voice.wav       the simple voice chain: HP80 → gentle comp 1.7:1 → LINEAR gain to −14 LUFS → oversampled
                             limiter at −1.5 dBTP (no spectral stages — Hao's audio rule; artefact ⇒ remove a stage)
  <dir>/source_ready.mp4     the cut picture (stream copy) + that voice
  <dir>/work/audio.wav       16 kHz mono, for the aligners
  <dir>/work/mlx_words.json  mlx-whisper large-v3-turbo English word times: [[word, start, end, prob], …]
Run with /usr/bin/python3 (the interpreter that has mlx_whisper). Next: blocks_to_captions_en.py → kara_align_en.py --retime.
"""
import json, os, subprocess, sys

def R(c):
    subprocess.run(c, shell=True, check=True)

def meas(f):
    o = subprocess.run(f'ffmpeg -i "{f}" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null -', shell=True, capture_output=True, text=True).stderr
    j = json.loads(o[o.rfind("{"):o.rfind("}") + 1])
    return float(j["input_i"]), float(j["input_tp"]), float(j["input_lra"])

def main():
    d = os.path.expanduser(sys.argv[1]); prompt = sys.argv[2] if len(sys.argv) > 2 else None
    os.chdir(d)
    PRE = "highpass=f=80,acompressor=threshold=-30dB:ratio=1.7:attack=5:release=180:makeup=1"
    LIM = "aresample=192000,alimiter=limit=0.8413:attack=3:release=60:level=disabled,aresample=48000"
    R(f'ffmpeg -y -v error -i work/audio_cut.wav -af "{PRE}" work/pre.wav')
    i, tp, lra = meas("work/pre.wav")
    R(f'ffmpeg -y -v error -i work/pre.wav -af "volume={-14 - i + 0.3:.2f}dB,{LIM}" work/voice.wav')
    i2, tp2, _ = meas("work/voice.wav")
    if i2 < -14.4:   # the limiter ate a little: one linear top-up, never a second compressor
        R(f'ffmpeg -y -v error -i work/voice.wav -af "volume={-14 - i2 + 0.2:.2f}dB,{LIM}" work/voice2.wav')
        os.replace("work/voice2.wav", "work/voice.wav"); i2, tp2, _ = meas("work/voice.wav")
    print(f"voice: I={i2} LUFS  TP={tp2} dBTP")
    R("ffmpeg -y -v error -i work/video_cut.mov -i work/voice.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart source_ready.mp4")
    R("ffmpeg -y -v error -i source_ready.mp4 -vn -ac 1 -ar 16000 work/audio.wav")
    dur = subprocess.run("ffprobe -v error -show_entries format=duration -of csv=p=0 source_ready.mp4", shell=True, capture_output=True, text=True).stdout.strip()
    import mlx_whisper
    r = mlx_whisper.transcribe("work/audio.wav", path_or_hf_repo="mlx-community/whisper-large-v3-turbo", language="en",
                               word_timestamps=True, initial_prompt=prompt, condition_on_previous_text=False)
    words = [[w["word"], round(float(w["start"]), 3), round(float(w["end"]), 3), round(float(w.get("probability", 0)), 2)]
             for s in r["segments"] for w in s["words"]]
    json.dump(words, open("work/mlx_words.json", "w"), ensure_ascii=False)
    print(f"source_ready.mp4 {dur}s · {len(words)} words")
    for s in r["segments"]:
        print(f"{s['start']:7.2f} {s['end']:7.2f} {s['text'].strip()}")

if __name__ == "__main__":
    main()
