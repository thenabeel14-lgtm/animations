#!/usr/bin/env python3
"""Turn raw_videos/*.mp4 into raw-refs/video_XX/ (frames, audio dynamics, transcript).

  .venv/bin/python scripts/preprocess_videos.py                      # everything
  .venv/bin/python scripts/preprocess_videos.py --stages transcript  # one stage

Frame N (1-based) of a folder sits at start_sec + (N - 1) / fps; see manifest.json.
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

# The xet download path needs extra hosts; plain HTTP works with just huggingface.co + its CDN.
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")

import librosa
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
RAW, OUT = ROOT / "raw_videos", ROOT / "raw-refs"
STAGES = ("frames", "audio", "transcript")

HOOK_END = 15
HOOK_FPS, BODY_FPS = 10, 4
SR = 16000
HOP_SEC = 0.05

SPIKE_RISE_DB = 6.0       # jump over the median of the previous 0.5s
SPIKE_FLOOR_DB = -40.0    # ignore spikes quieter than this, relative to the loudest
SPIKE_MIN_GAP_SEC = 0.15
PAUSE_DB = -40.0          # relative to the 95th percentile level
PAUSE_MIN_SEC = 0.30


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-y", *map(str, args)], check=True)


def write_json(path, data):
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


def extract_frames(video, out):
    hook, body = out / "frames_hook", out / "frames_body"
    for folder in (hook, body):
        shutil.rmtree(folder, ignore_errors=True)
        folder.mkdir(parents=True)
    # One decode feeds both folders.
    graph = (
        f"[0:v]split=2[a][b];"
        f"[a]trim=end={HOOK_END},fps={HOOK_FPS},scale=960:-1[hook];"
        f"[b]trim=start={HOOK_END},setpts=PTS-STARTPTS,fps={BODY_FPS},scale=960:-1[body]"
    )
    ffmpeg("-i", video, "-filter_complex", graph,
           "-map", "[hook]", "-q:v", 3, "-frames:v", HOOK_END * HOOK_FPS, hook / "frame_%05d.jpg",
           "-map", "[body]", "-q:v", 3, body / "frame_%05d.jpg")
    write_json(out / "manifest.json", {
        "source": video.name,
        "frames_hook": {"start_sec": 0, "fps": HOOK_FPS, "count": len(list(hook.iterdir()))},
        "frames_body": {"start_sec": HOOK_END, "fps": BODY_FPS, "count": len(list(body.iterdir()))},
    })


def extract_full_hook(video, out):
    """Every source frame of the hook, for frame-by-frame motion work."""
    folder = out / "frames_hook_full"
    shutil.rmtree(folder, ignore_errors=True)
    folder.mkdir(parents=True)
    ffmpeg("-i", video, "-t", HOOK_END, "-fps_mode", "passthrough", "-vf", "scale=960:-1",
           "-q:v", 3, folder / "frame_%05d.jpg")


def analyse_audio(wav, out):
    y, _ = librosa.load(wav, sr=SR, mono=True)
    hop = int(SR * HOP_SEC)
    rms = np.array([np.sqrt(np.mean(y[i:i + hop] ** 2)) for i in range(0, len(y), hop)])
    db = 20 * np.log10(np.maximum(rms, 1e-6))

    # Spikes: a local maximum well above the half second before it.
    back = int(round(0.5 / HOP_SEC))
    rise = np.array([db[i] - np.median(db[max(0, i - back):i]) if i else 0.0 for i in range(len(db))])
    candidates = [
        i for i in range(1, len(db))
        if rise[i] >= SPIKE_RISE_DB and db[i] >= db.max() + SPIKE_FLOOR_DB
        and db[i] >= db[i - 1] and (i + 1 == len(db) or db[i] >= db[i + 1])
    ]
    min_gap = round(SPIKE_MIN_GAP_SEC / HOP_SEC)
    peaks = []
    for i in sorted(candidates, key=lambda i: -rise[i]):
        if all(abs(i - p) >= min_gap for p in peaks):
            peaks.append(i)
    peaks.sort()

    threshold = float(np.percentile(db, 95) + PAUSE_DB)
    edges = np.flatnonzero(np.diff(np.r_[0, (db < threshold).astype(int), 0]))
    pauses = [
        {"start": round(s * HOP_SEC, 2), "end": round(e * HOP_SEC, 2),
         "duration": round((e - s) * HOP_SEC, 2)}
        for s, e in zip(edges[::2], edges[1::2]) if (e - s) * HOP_SEC >= PAUSE_MIN_SEC - 1e-9
    ]
    write_json(out / "audio_dynamics.json", {
        "resolution_sec": HOP_SEC,
        "duration_sec": round(len(y) / SR, 2),
        "sfx_energy_peaks_sec": [round(i * HOP_SEC, 2) for i in peaks],
        "sfx_energy_peaks_detail": [
            {"t": round(i * HOP_SEC, 2), "level_dbfs": round(float(db[i]), 1),
             "rise_db": round(float(rise[i]), 1)} for i in peaks],
        "pause_threshold_dbfs": round(threshold, 1),
        "dramatic_pauses_sec": pauses,
    })


def transcribe(model, name, wav, out):
    # VAD matters: whisper invents speech over music when it is off.
    # Pass samples, not a path: faster-whisper 1.2.1's own loader breaks on PyAV 19.
    audio, _ = librosa.load(wav, sr=SR, mono=True)
    segments, info = model.transcribe(audio, word_timestamps=True, vad_filter=True)
    write_json(out / "transcript.json", {
        "model": name,
        "language": info.language,
        "language_probability": round(info.language_probability, 3),
        "segments": [
            {"start": round(s.start, 2), "end": round(s.end, 2), "text": s.text.strip(),
             "no_speech_prob": round(s.no_speech_prob, 3),
             "words": [{"start": round(w.start, 2), "end": round(w.end, 2),
                        "word": w.word.strip(), "probability": round(w.probability, 3)}
                       for w in s.words or []]}
            for s in segments],
    })


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--stages", nargs="+", choices=STAGES, default=STAGES)
    ap.add_argument("--whisper-model", default="small", help="model name or local folder")
    args = ap.parse_args()

    videos = sorted(RAW.glob("*.mp4"))
    if not videos:
        sys.exit(f"no .mp4 files in {RAW}")
    jobs = [(v, OUT / f"video_{i:02d}") for i, v in enumerate(videos, 1)]

    def prepare(job):
        video, out = job
        out.mkdir(parents=True, exist_ok=True)
        wav = out / "audio_16k_mono.wav"
        if "frames" in args.stages:
            extract_frames(video, out)
            extract_full_hook(video, out)
        if "audio" in args.stages or not wav.exists():
            ffmpeg("-i", video, "-vn", "-ac", 1, "-ar", SR, wav)
        if "audio" in args.stages:
            analyse_audio(wav, out)

    with ThreadPoolExecutor(3) as pool:
        list(pool.map(prepare, jobs))

    for video, out in jobs:
        hook, body = (len(list((out / d).glob("*.jpg"))) for d in ("frames_hook", "frames_body"))
        print(f"{out.name}  hook={hook}  body={body}  total={hook + body}  {video.name}", flush=True)

    if "transcript" in args.stages:
        from faster_whisper import WhisperModel
        try:
            model = WhisperModel(args.whisper_model, device="cpu", compute_type="int8")
        except Exception as e:
            sys.exit(f"transcripts NOT written, could not load whisper '{args.whisper_model}': {e}")
        for _, out in jobs:
            transcribe(model, args.whisper_model, out / "audio_16k_mono.wav", out)
            print(f"{out.name}  transcript.json", flush=True)


if __name__ == "__main__":
    main()
