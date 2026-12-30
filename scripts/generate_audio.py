#!/usr/bin/env python3
"""Turn a timeline.json into audio files plus a timeline.built.json the renderer reads.

  python3 scripts/generate_audio.py projects/<episode>/timeline.json
  python3 scripts/generate_audio.py projects/<episode>/timeline.json --dry-run      timing guess, no files
  python3 scripts/generate_audio.py projects/<episode>/timeline.json --placeholder  beeps, no api key
  ... --scenes b001,b002   only these scenes, written to timeline.part.json. good for a cheap voice test

Cue text can mix speech and effects: "watch this. [SFX: rubber squeak, dry] told you."
Several voices: a "voices" table in the timeline, and "speaker": "max" on each cue.
Exact gaps before a line: "[PAUSE: 0.8s] it's vintage." or "[TIGHT CUT: 0.05s] max, no!"
These two are silence placed on the timeline. They are never sent to elevenlabs.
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
GAP_TAG = re.compile(r"\[(?:PAUSE|TIGHT CUT):\s*(\d+(?:\.\d+)?)\s*s\]", re.IGNORECASE)
BAD_GAP = re.compile(r"\[\s*(?:PAUSE\s*[:\d]|TIGHT)[^\]]*\]?", re.IGNORECASE)
GAP = 6          # frames between two voice lines, "gapFrames" in the timeline changes it
TAIL = 18        # frames kept after the last sound of a scene
EDGE_DB = -45    # quieter than this at the ends of a voice file is cut off, so gaps are exact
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


def quiet_edges(log, seconds, shortest=0.02, slack=0.06):
    """Reads ffmpeg silencedetect output. Returns where the voice really starts and ends."""
    starts = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", log)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    head = ends[0] if starts and ends and starts[0] <= shortest else 0.0
    # A silence still open at the end, or one that closes there. An mp3 says it's up to
    # 2 frames (0.05s) longer than what it decodes to, so "there" needs some slack.
    open_end = len(starts) > len(ends) or (ends and ends[-1] >= seconds - slack)
    tail = starts[-1] if starts and open_end else seconds
    return (head, tail) if tail - head > shortest else (0.0, seconds)


def trim_voice(source, target):
    """Cuts the silence elevenlabs leaves around a line. Returns the seconds cut from the front."""
    log = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(source), "-af", f"silencedetect=n={EDGE_DB}dB:d=0.02", "-f", "null", "-"],
        check=True, capture_output=True, text=True,
    ).stderr
    head, tail = quiet_edges(log, duration(source))
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(source), "-af", f"atrim={head}:{tail},asetpts=PTS-STARTPTS", str(target)],
        check=True,
    )
    return head


def shift_alignment(alignment, head):
    """Moves the word timings by what was cut from the front, so captions and mouths still match."""
    if not alignment:
        return alignment
    return {
        k: [round(max(0.0, t - head), 3) for t in v] if k.endswith("_times_seconds") else v
        for k, v in alignment.items()
    }


def voice_for(cue, timeline):
    """The voice block of this cue's speaker. A timeline with a single "voice" still works."""
    shared = timeline.get("voice", {})
    if "speaker" not in cue:
        return shared
    return {**shared, **timeline.get("voices", {}).get(cue["speaker"], {})}


def spoken_words(text):
    return len(re.sub(r"\[[^\]]*\]|<[^>]*>", " ", text).split())


def guess_seconds(kind, text, cue):
    if kind == "sfx":
        return float(cue.get("seconds", 1.0))
    pauses = 0.4 * len(re.findall(r"\[(?:short |long )?pause\]", text))
    return spoken_words(text) / cue.get("wpm", 170) * 60 + pauses + 0.15


def segments(cue):
    """
    Split "words [SFX: thing] [PAUSE: 0.8s] words" into (kind, text, gap) parts, in order.
    gap is the exact silence before the part in frames, or None for the normal gap.
    """
    parts, gap = [], None
    for piece in re.split(r"(\[SFX:[^\]]+\]|\[(?:PAUSE|TIGHT CUT):[^\]]*\])", cue["text"], flags=re.IGNORECASE):
        effect, silence = SFX.fullmatch(piece), GAP_TAG.fullmatch(piece)
        if silence:
            gap = (gap or 0) + round(float(silence[1]) * 60)
        elif piece.strip():
            parts.append(("sfx", effect[1].strip(), gap) if effect else ("voice", piece.strip(), gap))
            gap = None
    return parts


def make(kind, text, cue, timeline, mode, key, folder):
    """Returns the audio file, making it only if this exact line was never made before."""
    voice = voice_for(cue, timeline)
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
    # A real voice line is stored as wav: it gets trimmed, and a second mp3 pass would hurt it.
    real_voice = kind == "voice" and mode != "placeholder"
    target = folder / f"{'beep-' if mode == 'placeholder' else ''}{kind}-{digest}.{'wav' if real_voice else 'mp3'}"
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
        data = post(path, body, key)
        if real_voice:
            reply = json.loads(data)
            part.write_bytes(base64.b64decode(reply["audio_base64"]))
            cut = target.with_suffix(".part.wav")
            head = trim_voice(part, cut)
            target.with_suffix(".json").write_text(json.dumps(shift_alignment(reply.get("alignment"), head)))
            part.unlink()
            part = cut
        else:
            part.write_bytes(data)
    part.rename(target)
    return target


def missing_voices(timeline):
    """Speakers that talk but have no voiceId yet. Checked before anything is paid for."""
    return sorted({
        cue.get("speaker", "voice")
        for scene in timeline["scenes"] for cue in scene.get("cues", [])
        if any(kind == "voice" for kind, _, _ in segments(cue)) and not voice_for(cue, timeline).get("voiceId")
    })


def check(timeline):
    seen = set()
    if timeline.get("fps") != 60:
        fail("fps must be 60")
    for scene in timeline["scenes"]:
        for cue in scene.get("cues", []):
            if cue["id"] in seen:
                fail(f"two cues are called {cue['id']}")
            seen.add(cue["id"])
            parts = segments(cue)
            if not parts:
                fail(f"cue {cue['id']} has nothing to play")
            if cue.get("at", 0) < 0:
                fail(f"cue {cue['id']} has an 'at' before the scene starts")
            if "at" not in cue and len(parts) == 1 and parts[0][0] == "sfx":
                fail(f"cue {cue['id']} is an effect, it needs an 'at' frame")
            if "speaker" in cue and cue["speaker"] not in timeline.get("voices", {}):
                fail(f"cue {cue['id']}: '{cue['speaker']}' isn't in the voices table")
            for kind, text, _ in parts:
                if kind == "voice" and BAD_GAP.search(text):
                    fail(f"cue {cue['id']}: can't read {BAD_GAP.search(text)[0]}. write [PAUSE: 0.8s] or [TIGHT CUT: 0.05s]")
                if kind == "voice" and "<break" in text and not voice_for(cue, timeline).get("modelId", "eleven_v3").startswith("eleven_multilingual"):
                    fail(f"cue {cue['id']}: this model doesn't take <break>, use [pause]")


def layout(scenes, gap=GAP):
    """
    Places every clip. Effects sit on their contact frame and never move. A voice line
    waits until nothing else is playing. A scene grows if its sound doesn't fit.
    `scenes` is a list of (scene, clips), each clip with kind, at, frames and chain.
    A clip's own "gap" is the silence before it, counted from the last line or the scene start.
    """
    placed, spans, start = [], [], 0
    for scene, clips in scenes:
        fixed = [c for c in clips if c["kind"] == "sfx" and not c["chain"]]
        done = [dict(c, start=c["at"]) for c in fixed]
        busy = [(c["at"], c["at"] + c["frames"]) for c in fixed if not c["bed"]]
        last_end = None
        for clip in clips:
            if clip in fixed:
                continue
            own = clip.get("gap")
            before = gap if own is None else own
            begin = max(clip["at"], (own or 0) if last_end is None else last_end + before)
            moved = True
            while moved:
                moved = False
                for a, b in busy:
                    if begin < b and a < begin + clip["frames"]:
                        begin, moved = b + before, True
            busy.append((begin, begin + clip["frames"]))
            last_end = begin + clip["frames"]
            done.append(dict(clip, start=begin))
        end = max([c["start"] + c["frames"] for c in done], default=0)
        frames = max(scene["frames"], end + scene.get("tailFrames", TAIL) if done else 0)
        spans.append({"id": scene["id"], "from": start, "frames": frames, "planned": scene["frames"]})
        for c in sorted(done, key=lambda c: c["start"]):
            placed.append(dict(c, start=start + c["start"], scene=scene["id"], late=0 if c.get("flow") else c["start"] - c["at"]))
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
    parser.add_argument("--scenes", help="comma separated scene ids, for a test")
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
    if args.scenes:
        wanted = args.scenes.split(",")
        unknown = set(wanted) - {s["id"] for s in timeline["scenes"]}
        if unknown:
            fail(f"no scene called {', '.join(sorted(unknown))}")
        timeline["scenes"] = [s for s in timeline["scenes"] if s["id"] in wanted]
    if mode == "elevenlabs" and missing_voices(timeline):
        fail(f"no voiceId for: {', '.join(missing_voices(timeline))}")
    key = api_key() if mode == "elevenlabs" else None

    scenes, letters = [], {}
    for scene in timeline["scenes"]:
        clips = []
        for cue in scene.get("cues", []):
            cue.setdefault("wpm", voice_for(cue, timeline).get("wpm", 170))
            parts = segments(cue)
            for i, (kind, text, gap) in enumerate(parts):
                # An effect alone sits exactly on its frame. One inside a sentence plays in turn.
                chain = len(parts) > 1
                clip = {
                    "id": cue["id"] + (f"-{i + 1}" if chain else ""), "kind": kind, "text": text, "chain": chain,
                    # No "at" means: right after the line before it.
                    "at": cue.get("at", 0), "flow": "at" not in cue, "gap": gap,
                    "gainDb": cue.get("gainDb", 0), "bed": bool(cue.get("loop") or cue.get("under")), "src": None, "fixDb": 0,
                    "speaker": cue.get("speaker") if kind == "voice" else None,
                }
                if kind == "voice":
                    who = cue.get("speaker", "voice")
                    letters[who] = letters.get(who, 0) + len(text)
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

    placed, spans, total = layout(scenes, timeline.get("gapFrames", GAP))
    music = timeline.get("music")
    if music and not (PUBLIC / music["src"]).exists():
        fail(f"music file renderer/public/{music['src']} is missing")
    built = {
        "episode": timeline["episode"], "fps": 60, "madeWith": mode, "totalFrames": total, "scenes": spans,
        "clips": [
            {"id": c["id"], "kind": c["kind"], "scene": c["scene"], "from": c["start"], "frames": c["frames"],
             "src": c["src"], "gainDb": round(c["gainDb"] + c["fixDb"], 2), "text": c["text"],
             **({"speaker": c["speaker"]} if c["speaker"] else {})}
            for c in placed
        ],
        "voiceRanges": join_ranges([(c["start"], c["start"] + c["frames"]) for c in placed if c["kind"] == "voice"]),
        "music": {"src": music["src"], "gainDb": music.get("gainDb", -8) + VOICE_LUFS - music.get("lufs", -14)} if music else None,
    }
    out = args.timeline.with_name("timeline.part.json" if args.scenes else "timeline.built.json")
    out.write_text(json.dumps(built, indent=2, ensure_ascii=False) + "\n")

    for span in spans:
        grown = span["frames"] - span["planned"]
        print(f"{span['id']}: {span['frames']} frames" + (f" (grew by {grown})" if grown else ""))
    for c in placed:
        if c["late"]:
            print(f"  {c['id']} starts {c['late']} frames later than asked, so nothing talks over anything")
    if letters:
        print("letters sent to the voices: " + ", ".join(f"{k} {v}" for k, v in sorted(letters.items())) + f". {sum(letters.values())} in all")
    print(f"total {total} frames, {total / 60:.1f}s. wrote {out}")


if __name__ == "__main__":
    main()
