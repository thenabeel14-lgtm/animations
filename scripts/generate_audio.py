#!/usr/bin/env python3
"""Turn a timeline.json into audio files plus a timeline.built.json the renderer reads.

  python3 scripts/generate_audio.py projects/<episode>/timeline.json
  python3 scripts/generate_audio.py projects/<episode>/timeline.json --dry-run      timing guess, no files
  python3 scripts/generate_audio.py projects/<episode>/timeline.json --placeholder  beeps, no api key

Cue text can mix speech and effects: "watch this. [SFX: rubber squeak, dry] told you."
The api key comes from ELEVENLABS_API_KEY in the environment or in .env. It is never printed.
Only the python standard library, ffmpeg and ffprobe are needed.
"""
import argparse
import base64
import hashlib
import json
import math
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "renderer" / "public"
API = "https://api.elevenlabs.io/v1"
SFX = re.compile(r"\[SFX:\s*([^\]]+)\]", re.IGNORECASE)
GAP = 6          # frames between two voice lines
TAIL = 18        # frames kept after the last sound of a scene
JOIN = 45        # voice gaps shorter than this stay ducked
VOICE_LUFS = -16.0
SFX_PEAK = -7.0
VOICE_PEAK = -3.0


def fail(message):
    sys.exit(f"error: {message}")


def api_key():
    key = os.environ.get("ELEVENLABS_API_KEY", "")
    env = ROOT / ".env"
    if not key and env.exists():
        for line in env.read_text().splitlines():
            name, _, value = line.strip().removeprefix("export ").partition("=")
            if name.strip() == "ELEVENLABS_API_KEY":
                key = value.strip().strip("'\"")
    if not key:
        fail("no ELEVENLABS_API_KEY. put it in .env, or use --placeholder / --dry-run")
    return key


def post(path, body, key):
    request = urllib.request.Request(
        f"{API}/{path}", data=json.dumps(body).encode(),
        headers={"xi-api-key": key, "content-type": "application/json"},
    )
    for attempt in range(4):
        try:
            with urllib.request.urlopen(request, timeout=180) as response:
                return response.read()
        except urllib.error.HTTPError as error:
            if error.code in (429, 500, 502, 503) and attempt < 3:
                time.sleep(2 ** (attempt + 1))
                continue
            fail(f"elevenlabs said {error.code}: {error.read().decode(errors='replace')[:400]}")
        except urllib.error.URLError as error:
            fail(f"can't reach elevenlabs: {error.reason}")


def duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        check=True, capture_output=True, text=True,
    ).stdout.strip()
    try:
        seconds = float(out)
    except ValueError:
        fail(f"ffprobe can't read {path.name}")
    if seconds <= 0:
        fail(f"{path.name} is empty")
    return seconds


def level_fix(path, kind):
    """dB to add so every voice line and every effect starts from the same level."""
    log = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "volumedetect,ebur128", "-f", "null", "-"],
        check=True, capture_output=True, text=True,
    ).stderr
    peak = float(re.search(r"max_volume: (-?[\d.]+|-inf) dB", log)[1])
    if math.isinf(peak):
        fail(f"{path.name} is silent")
    if kind == "sfx":
        return round(SFX_PEAK - peak, 2)
    loudness = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1])
    return round(min(VOICE_LUFS - loudness, VOICE_PEAK - peak), 2)


def spoken_words(text):
    return len(re.sub(r"\[[^\]]*\]|<[^>]*>", " ", text).split())


def guess_seconds(kind, text, cue):
    if kind == "sfx":
        return float(cue.get("seconds", 1.0))
    pauses = 0.4 * len(re.findall(r"\[(?:short |long )?pause\]", text))
    return spoken_words(text) / cue.get("wpm", 170) * 60 + pauses + 0.15


def segments(cue):
    """Split "words [SFX: thing] words" into parts, in order."""
    text, parts, last = cue["text"], [], 0
    for match in SFX.finditer(text):
        if text[last:match.start()].strip():
            parts.append(("voice", text[last:match.start()].strip()))
        parts.append(("sfx", match[1].strip()))
        last = match.end()
    if text[last:].strip():
        parts.append(("voice", text[last:].strip()))
    return parts


def make(kind, text, cue, timeline, mode, key, folder):
    """Returns the audio file, making it only if this exact line was never made before."""
    voice = timeline.get("voice", {})
    if kind == "voice":
        settings = {"model_id": voice.get("modelId", "eleven_v3"), "voice_settings": voice.get("settings")}
        body = {"text": text, **{k: v for k, v in settings.items() if v}}
        path = f"text-to-speech/{voice.get('voiceId')}/with-timestamps?output_format=mp3_44100_128"
    else:
        body = {"text": text, "prompt_influence": cue.get("promptInfluence", 0.6)}
        if "seconds" in cue:
            body["duration_seconds"] = cue["seconds"]
        if cue.get("loop"):
            body.update(loop=True, model_id="eleven_text_to_sound_v2")
        path = "sound-generation?output_format=mp3_44100_128"
    digest = hashlib.sha256(json.dumps([mode, path, body, cue.get("wpm")], sort_keys=True).encode()).hexdigest()[:12]
    target = folder / f"{'beep-' if mode == 'placeholder' else ''}{kind}-{digest}.mp3"
    if target.exists():
        return target
    folder.mkdir(parents=True, exist_ok=True)
    part = target.with_suffix(".part.mp3")
    if mode == "placeholder":
        seconds = guess_seconds(kind, text, cue)
        source = (
            f"sine=frequency=220:duration={seconds},tremolo=f=5:d=0.7" if kind == "voice"
            else f"anoisesrc=color=brown:duration={seconds}:seed=7,afade=t=out:d={seconds}:curve=exp"
        )
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", source, "-b:a", "128k", str(part)], check=True)
    else:
        if kind == "voice" and not voice.get("voiceId"):
            fail("timeline.json needs voice.voiceId")
        data = post(path, body, key)
        if kind == "voice":
            reply = json.loads(data)
            data = base64.b64decode(reply["audio_base64"])
            target.with_suffix(".json").write_text(json.dumps(reply.get("alignment")))
        part.write_bytes(data)
    part.rename(target)
    return target


def check(timeline):
    seen = set()
    if timeline.get("fps") != 60:
        fail("fps must be 60")
    for scene in timeline["scenes"]:
        for cue in scene.get("cues", []):
            if cue["id"] in seen:
                fail(f"two cues are called {cue['id']}")
            seen.add(cue["id"])
            if "at" not in cue or cue["at"] < 0:
                fail(f"cue {cue['id']} needs an 'at' frame")
            for kind, text in segments(cue):
                if kind == "voice" and "<break" in text and not timeline.get("voice", {}).get("modelId", "eleven_v3").startswith("eleven_multilingual"):
                    fail(f"cue {cue['id']}: this model doesn't take <break>, use [pause]")


def layout(scenes, fps=60):
    """
    Places every clip. Effects sit on their contact frame and never move. A voice line
    waits until nothing else is playing. A scene grows if its sound doesn't fit.
    `scenes` is a list of (scene, clips), each clip with kind, at, frames and chain.
    """
    placed, spans, start = [], [], 0
    for scene, clips in scenes:
        fixed = [c for c in clips if c["kind"] == "sfx" and not c["chain"]]
        done = [dict(c, start=c["at"]) for c in fixed]
        busy = [(c["at"], c["at"] + c["frames"]) for c in fixed if not c["bed"]]
        cursor = 0
        for clip in clips:
            if clip in fixed:
                continue
            begin = max(clip["at"], cursor)
            moved = True
            while moved:
                moved = False
                for a, b in busy:
                    if begin < b and a < begin + clip["frames"]:
                        begin, moved = b + GAP, True
            busy.append((begin, begin + clip["frames"]))
            cursor = begin + clip["frames"] + GAP
            done.append(dict(clip, start=begin))
        end = max([c["start"] + c["frames"] for c in done], default=0)
        frames = max(scene["frames"], end + scene.get("tailFrames", TAIL) if done else 0)
        spans.append({"id": scene["id"], "from": start, "frames": frames, "planned": scene["frames"]})
        for c in sorted(done, key=lambda c: c["start"]):
            placed.append(dict(c, start=start + c["start"], scene=scene["id"], late=c["start"] - c["at"]))
        start += frames
    return placed, spans, start


def join_ranges(ranges, gap=JOIN):
    out = []
    for a, b in sorted(ranges):
        if out and a - out[-1][1] < gap:
            out[-1][1] = max(out[-1][1], b)
        else:
            out.append([a, b])
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("timeline", type=Path)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--dry-run", action="store_true")
    group.add_argument("--placeholder", action="store_true")
    args = parser.parse_args()
    mode = "dry-run" if args.dry_run else "placeholder" if args.placeholder else "elevenlabs"

    timeline = json.loads(args.timeline.read_text())
    check(timeline)
    if not re.fullmatch(r"[a-z0-9-]+", timeline["episode"]):
        fail("episode must be lowercase letters, numbers and dashes")
    folder = PUBLIC / "audio" / timeline["episode"]
    key = api_key() if mode == "elevenlabs" else None

    scenes = []
    for scene in timeline["scenes"]:
        clips = []
        for cue in scene.get("cues", []):
            parts = segments(cue)
            for i, (kind, text) in enumerate(parts):
                # An effect alone sits exactly on its frame. One inside a sentence plays in turn.
                chain = len(parts) > 1
                clip = {
                    "id": cue["id"] + (f"-{i + 1}" if chain else ""), "kind": kind, "text": text, "chain": chain,
                    "at": cue["at"], "gainDb": cue.get("gainDb", 0), "bed": bool(cue.get("loop")), "src": None, "fixDb": 0,
                }
                if mode == "dry-run":
                    seconds = guess_seconds(kind, text, cue)
                else:
                    path = make(kind, text, cue, timeline, mode, key, folder)
                    seconds = duration(path)
                    clip["src"] = path.relative_to(PUBLIC).as_posix()
                    clip["fixDb"] = level_fix(path, kind)
                clip["frames"] = math.ceil(seconds * 60)
                clips.append(clip)
        scenes.append((scene, clips))

    placed, spans, total = layout(scenes)
    music = timeline.get("music")
    if music and not (PUBLIC / music["src"]).exists():
        fail(f"music file renderer/public/{music['src']} is missing")
    built = {
        "episode": timeline["episode"], "fps": 60, "madeWith": mode, "totalFrames": total, "scenes": spans,
        "clips": [
            {"id": c["id"], "kind": c["kind"], "scene": c["scene"], "from": c["start"], "frames": c["frames"],
             "src": c["src"], "gainDb": round(c["gainDb"] + c["fixDb"], 2), "text": c["text"]}
            for c in placed
        ],
        "voiceRanges": join_ranges([(c["start"], c["start"] + c["frames"]) for c in placed if c["kind"] == "voice"]),
        "music": {"src": music["src"], "gainDb": music.get("gainDb", -8) + VOICE_LUFS - music.get("lufs", -14)} if music else None,
    }
    out = args.timeline.with_name("timeline.built.json")
    out.write_text(json.dumps(built, indent=2, ensure_ascii=False) + "\n")

    for span in spans:
        grown = span["frames"] - span["planned"]
        print(f"{span['id']}: {span['frames']} frames" + (f" (grew by {grown})" if grown else ""))
    for c in placed:
        if c["late"]:
            print(f"  {c['id']} starts {c['late']} frames later than asked, so nothing talks over anything")
    print(f"total {total} frames, {total / 60:.1f}s. wrote {out}")


if __name__ == "__main__":
    main()
