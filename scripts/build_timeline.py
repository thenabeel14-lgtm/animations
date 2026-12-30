#!/usr/bin/env python3
"""Measures the audio clips of an episode and builds the frame-locked timeline.json the renderer plays.

  python3 scripts/build_timeline.py projects/<slug>                 build timeline.json
  python3 scripts/build_timeline.py projects/<slug> --todo          list the clips still to make
  python3 scripts/build_timeline.py projects/<slug> --todo --scenes b001,b002
  python3 scripts/build_timeline.py projects/<slug> --save vo_001 "<download link or file>"

This script never talks to the ElevenLabs api. Claude makes every clip with the ElevenLabs MCP
tools, then stores it with --save. Only the python standard library, ffmpeg and ffprobe are needed.

Reads    projects/<slug>/cues.json, projects/<slug>/audio/, assets/audio_cast_config.json, assets/music/
Writes   projects/<slug>/timeline.json, and render copies in renderer/public/audio/ (not in git)
A clip that isn't made yet gets a guessed length and stays silent, so the build always works.
"""
import argparse
import array
import json
import math
import re
import shutil
import subprocess
import sys
import urllib.request
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "renderer" / "public"
MUSIC = ROOT / "assets" / "music"
CAST = ROOT / "assets" / "audio_cast_config.json"
TRACKS = {
    "max_capers": "01_theme_max_capers", "gizmo_lab": "02_theme_gizmo_lab", "heist_sneak": "03_theme_heist_sneak",
    "danger_panic": "04_theme_danger_panic", "dark_horror": "05_theme_dark_horror", "epic_payoff": "06_theme_epic_payoff",
}
STINGERS = ("record_scratch", "sad_trombone", "victory_fanfare")
SILENCE = "SILENCE"
LINK_HOSTS = ("elevenlabsusercontent.com", "storage.googleapis.com")
SFX = re.compile(r"\[SFX:\s*([^\]]+)\]", re.IGNORECASE)
GAP_TAG = re.compile(r"\[(?:PAUSE|TIGHT CUT):\s*(\d+(?:\.\d+)?)\s*s\]", re.IGNORECASE)
BAD_GAP = re.compile(r"\[\s*(?:PAUSE\s*[:\d]|TIGHT)[^\]]*\]?", re.IGNORECASE)
GAP = 6          # frames between two voice lines, "gapFrames" in cues.json changes it
TAIL = 18        # frames kept after the last sound of a scene
EDGE_DB = -45    # quieter than this at the ends of a voice clip is skipped, so gaps are exact
JOIN = 60        # voice gaps shorter than this keep the music down. a 0.8s joke pause is 48
VOICE_LUFS = -16.0
MUSIC_LUFS = -16.0
SFX_PEAK = -7.0
VOICE_PEAK = -3.0
LOOP_FADE = 0.4  # seconds of a stem's end mixed into its start, so the loop has no seam


def fail(message):
    sys.exit(f"error: {message}")


# ---------- measuring ----------

def ffmpeg(*args):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-y", *map(str, args)], check=True, capture_output=True, text=True).stderr


def duration_ms(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True, text=True,
    ).stdout.strip()
    try:
        ms = round(float(out) * 1000)
    except ValueError:
        fail(f"ffprobe can't read {path}")
    if ms <= 0:
        fail(f"{path} is empty")
    return ms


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


def measure(path, kind):
    """Length in ms, the frames to skip at the front, the frames to play, and the level fix in dB."""
    ms = duration_ms(path)
    log = ffmpeg("-i", path, "-af", f"silencedetect=n={EDGE_DB}dB:d=0.02,volumedetect,ebur128", "-f", "null", "-")
    head, tail = quiet_edges(log, ms / 1000) if kind == "voice" else (0.0, ms / 1000)
    peak = float(re.search(r"max_volume: (-?[\d.]+|-inf) dB", log)[1])
    if math.isinf(peak):
        fail(f"{path} is silent")
    if kind == "voice":
        loudness = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1])
        fix = min(VOICE_LUFS - loudness, VOICE_PEAK - peak)
    else:
        fix = SFX_PEAK - peak
    trim = math.floor(head * 60)
    return {"ms": ms, "trim": trim, "frames": math.ceil(tail * 60) - trim, "fixDb": round(fix, 2)}


def render_copy(source, name):
    target = PUBLIC / "audio" / name
    if not target.exists() or target.stat().st_mtime < source.stat().st_mtime:
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, target)
    return target.relative_to(PUBLIC).as_posix()


def seamless(pcm, fade=round(LOOP_FADE * 48000), step=800):
    """
    Stereo samples in, the same music as a loop out: the last bit fades into the first bit,
    and the loop starts right after that first bit. The length is a whole number of video frames.
    """
    length = (len(pcm) // 2 - fade) // step * step
    if length <= fade:
        fail("a music stem is too short to loop")
    loop = pcm[2 * fade:2 * (fade + length)]
    for i in range(fade):
        up, down = math.sin(i / fade * math.pi / 2), math.cos(i / fade * math.pi / 2)
        for c in (0, 1):
            k = 2 * (length - fade + i) + c
            loop[k] = max(-32768, min(32767, round(loop[k] * down + pcm[2 * i + c] * up)))
    return loop


def stem_copy(source):
    """A loopable, level-matched copy of a music stem, so volume 0.38 means the same for all of them."""
    target = PUBLIC / "audio" / "music" / f"{source.stem}.wav"
    if not target.exists() or target.stat().st_mtime < max(source.stat().st_mtime, Path(__file__).stat().st_mtime):
        target.parent.mkdir(parents=True, exist_ok=True)
        log = ffmpeg("-i", source, "-af", f"silencedetect=n={EDGE_DB}dB:d=0.1,volumedetect,ebur128", "-f", "null", "-")
        head, tail = quiet_edges(log, duration_ms(source) / 1000)
        loudness = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1])
        peak = float(re.search(r"max_volume: (-?[\d.]+) dB", log)[1])
        gain = min(MUSIC_LUFS - loudness, -1 - peak)
        raw = subprocess.run(
            ["ffmpeg", "-v", "error", "-i", str(source), "-af", f"atrim={head}:{tail},volume={gain}dB", "-ac", "2", "-ar", "48000", "-f", "s16le", "-"],
            check=True, capture_output=True,
        ).stdout
        with wave.open(str(target), "wb") as out:
            out.setparams((2, 2, 48000, 0, "NONE", "none"))
            out.writeframes(seamless(array.array("h", raw)).tobytes())
    return target.relative_to(PUBLIC).as_posix()


# ---------- cues ----------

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


def stinger_of(scene):
    """"record_scratch" plays on the scene's first frame. {"name": ..., "at": 40 or "end"} moves it."""
    s = scene.get("stinger")
    return {"name": s, "at": 0} if isinstance(s, str) else s and {"at": 0, **s}


def check(sheet, cast):
    seen = set()
    if sheet.get("fps") != 60:
        fail("fps must be 60")
    for scene in sheet["scenes"]:
        if scene.get("music_track", SILENCE) not in (*TRACKS, SILENCE):
            fail(f"scene {scene['id']}: no music track called {scene['music_track']}. use {', '.join(TRACKS)} or {SILENCE}")
        stinger = stinger_of(scene)
        if stinger and stinger["name"] not in STINGERS:
            fail(f"scene {scene['id']}: no stinger called {stinger['name']}. use {', '.join(STINGERS)}")
        for cue in scene.get("cues", []):
            name = f"cue {cue['id']}"
            if cue["id"] in seen:
                fail(f"two cues are called {cue['id']}")
            seen.add(cue["id"])
            parts = segments(cue)
            if not parts:
                fail(f"{name} has nothing to play")
            if cue.get("at", 0) < 0:
                fail(f"{name} has an 'at' before the scene starts")
            if "at" not in cue and len(parts) == 1 and parts[0][0] == "sfx":
                fail(f"{name} is an effect, it needs an 'at' frame")
            if cue.get("speaker", "Narrator") not in cast["cast"]:
                fail(f"{name}: '{cue['speaker']}' isn't in assets/audio_cast_config.json")
            if cue.get("music_track", SILENCE) != SILENCE:
                fail(f"{name}: a cue can only carry {SILENCE}. set themes on the scene")
            for kind, text, _ in parts:
                if kind == "voice" and BAD_GAP.search(text):
                    fail(f"{name}: can't read {BAD_GAP.search(text)[0]}. write [PAUSE: 0.8s] or [TIGHT CUT: 0.05s]")


def recipe(kind, text, cue, cast):
    """Everything that decides how a clip sounds. If any of it changes, the clip has to be made again."""
    if kind == "sfx":
        return {"kind": "sfx", "text": text, "seconds": cue.get("seconds"), "loop": bool(cue.get("loop"))}
    speaker = cue.get("speaker", "Narrator")
    voice = cast["cast"][speaker]
    return {
        "kind": "voice", "speaker": speaker, "text": text, "voice_id": voice["voice_id"],
        "model_id": voice.get("model_id", cast["model_id"]), "stability": voice["stability"], "style": voice["style"],
    }


def assign_files(recipes, manifest):
    """
    Finds the clip of every recipe by content, not by position, so a new line in the middle of
    the script costs one new clip, not all the ones after it. Clips not made yet get the lowest free number.
    """
    made = {json.dumps(r, sort_keys=True): name for name, r in manifest.items()}
    names, taken = [], set(manifest)
    for r in recipes:
        key = json.dumps(r, sort_keys=True)
        if key not in made:
            prefix, n = "vo" if r["kind"] == "voice" else "sfx", 1
            while f"{prefix}_{n:03d}" in taken:
                n += 1
            made[key] = f"{prefix}_{n:03d}"
            taken.add(made[key])
        names.append(made[key])
    return names


def mcp_call(name, r):
    """What to pass to the ElevenLabs MCP tool for this clip. Both servers take the same values."""
    if r["kind"] == "voice":
        return {"file": name, "tool": "text_to_speech", "text": r["text"], "voice_id": r["voice_id"], "model_id": r["model_id"],
                "stability": r["stability"], "style": r["style"], "speaker": r["speaker"]}
    return {"file": name, "tool": "sound_generation", "text": r["text"], "duration_seconds": r["seconds"], "loop": r["loop"]}


def guess_frames(r, wpm):
    if r["kind"] == "sfx":
        return math.ceil((r["seconds"] or 1.0) * 60)
    return math.ceil((len(re.sub(r"\[[^\]]*\]", " ", r["text"]).split()) / wpm * 60 + 0.15) * 60)


# ---------- timeline ----------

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
        done = [dict(c, start=c["at"], quiet=c["at"]) for c in fixed]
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
            done.append(dict(clip, start=begin, quiet=max(0, begin - before)))
        end = max([c["start"] + c["frames"] for c in done], default=0)
        frames = max(scene["frames"], end + scene.get("tailFrames", TAIL) if done else 0)
        spans.append({"id": scene["id"], "from": start, "frames": frames, "planned": scene["frames"]})
        for c in sorted(done, key=lambda c: c["start"]):
            late = 0 if c.get("flow") else c["start"] - c["at"]
            placed.append(dict(c, start=start + c["start"], quiet=start + c["quiet"], scene=scene["id"], late=late))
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


def music_plan(scenes, spans, placed):
    """
    Themes as back to back segments, and the ranges where music is fully off. A scene with no
    music_track keeps the theme before it. SILENCE holds the theme underneath and mutes it.
    """
    segs, quiet, track = [], [], None
    for scene, span in zip(scenes, spans):
        a, b = span["from"], span["from"] + span["frames"]
        tag = scene.get("music_track")
        if tag == SILENCE:
            quiet.append((a, b))
        elif tag:
            track = tag
        if track and segs and segs[-1]["track"] == track and segs[-1]["to"] == a:
            segs[-1]["to"] = b
        elif track:
            segs.append({"track": track, "from": a, "to": b})
    # On a line, the music drops when the pause before it starts and returns when it's been said.
    quiet += [(c["quiet"], c["start"] + c["frames"]) for c in placed if c.get("mute")]
    return segs, join_ranges(quiet, 1)


# ---------- commands ----------

def save_clip(project, name, source, wanted):
    if name not in wanted:
        fail(f"{name} isn't on the --todo list")
    folder = project / "audio"
    folder.mkdir(exist_ok=True)
    part, target = folder / f".{name}.part.mp3", folder / f"{name}.mp3"
    if source.startswith("https://"):
        if urlparse(source).hostname not in LINK_HOSTS:
            fail(f"links must come from {' or '.join(LINK_HOSTS)}")
        with urllib.request.urlopen(source, timeout=60) as reply:
            part.write_bytes(reply.read())
    else:
        shutil.copyfile(source, part)
    ms = duration_ms(part)
    part.replace(target)
    book = folder / "manifest.json"
    manifest = json.loads(book.read_text()) if book.exists() else {}
    manifest[name] = wanted[name]
    book.write_text(json.dumps(dict(sorted(manifest.items())), indent=2, ensure_ascii=False) + "\n")
    print(f"saved {target}, {ms} ms")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("project", type=Path)
    parser.add_argument("--todo", action="store_true")
    parser.add_argument("--scenes", help="with --todo: only these scene ids, comma separated")
    parser.add_argument("--save", nargs=2, metavar=("NAME", "LINK_OR_FILE"))
    args = parser.parse_args()
    project = args.project.resolve()
    if not re.fullmatch(r"[a-z0-9-]+", project.name):
        fail("the project folder must be lowercase letters, numbers and dashes")
    sheet, cast = json.loads((project / "cues.json").read_text()), json.loads(CAST.read_text())
    check(sheet, cast)

    book = project / "audio" / "manifest.json"
    manifest = json.loads(book.read_text()) if book.exists() else {}
    manifest = {name: r for name, r in manifest.items() if (project / "audio" / f"{name}.mp3").exists()}
    flat = [
        (scene, cue, i, part, recipe(part[0], part[1], cue, cast))
        for scene in sheet["scenes"] for cue in scene.get("cues", []) for i, part in enumerate(segments(cue))
    ]
    names = assign_files([row[-1] for row in flat], manifest)
    todo = {name: row[-1] for name, row in zip(names, flat) if name not in manifest}

    if args.save:
        return save_clip(project, args.save[0], args.save[1], todo)
    if args.todo:
        only = set(args.scenes.split(",")) if args.scenes else None
        if only and only - {s["id"] for s in sheet["scenes"]}:
            fail(f"no scene called {', '.join(sorted(only - {s['id'] for s in sheet['scenes']}))}")
        rows = {n: r for n, (scene, *_, r) in zip(names, flat) if n in todo and (not only or scene["id"] in only)}
        for name, r in rows.items():
            print(json.dumps(mcp_call(name, r), ensure_ascii=False))
        letters = sum(len(r["text"]) for r in rows.values() if r["kind"] == "voice")
        print(f"{len(rows)} clips to make, {letters} letters of speech", file=sys.stderr)
        return

    kinds = {name: row[-1]["kind"] for name, row in zip(names, flat) if name in manifest}
    with ThreadPoolExecutor(4) as pool:
        measured = dict(zip(kinds, pool.map(lambda n: measure(project / "audio" / f"{n}.mp3", kinds[n]), kinds)))

    by_scene = {scene["id"]: [] for scene in sheet["scenes"]}
    for name, (scene, cue, i, (kind, text, gap), r) in zip(names, flat):
        chain = len(segments(cue)) > 1
        size = measured.get(name) or {"ms": None, "trim": 0, "frames": guess_frames(r, cue.get("wpm", sheet.get("wpm", 170))), "fixDb": 0}
        src = render_copy(project / "audio" / f"{name}.mp3", f"{project.name}/{name}.mp3") if name in measured else None
        by_scene[scene["id"]].append({
            # An effect alone sits exactly on its frame. One inside a sentence plays in turn.
            "id": cue["id"] + (f"-{i + 1}" if chain else ""), "kind": kind, "text": text, "chain": chain, "src": src,
            # No "at" means: right after the line before it.
            "at": cue.get("at", 0), "flow": "at" not in cue, "gap": gap, "gainDb": round(cue.get("gainDb", 0) + size["fixDb"], 2),
            "bed": bool(cue.get("loop") or cue.get("under")), "mute": cue.get("music_track") == SILENCE and i == 0,
            "ms": size["ms"], "trim": size["trim"], "frames": size["frames"], "speaker": r.get("speaker"),
        })
    placed, spans, total = layout([(s, by_scene[s["id"]]) for s in sheet["scenes"]], sheet.get("gapFrames", GAP))

    missing_music = set()
    for scene, span in zip(sheet["scenes"], spans):
        stinger = stinger_of(scene)
        if not stinger:
            continue
        source = MUSIC / "stingers" / f"{stinger['name']}.mp3"
        size = measure(source, "stinger") if source.exists() else {"ms": None, "trim": 0, "frames": 90, "fixDb": 0}
        if not source.exists():
            missing_music.add(stinger["name"])
        voices = [c["start"] + c["frames"] for c in placed if c["scene"] == scene["id"] and c["kind"] == "voice"]
        at = max(voices, default=span["from"]) if stinger["at"] == "end" else span["from"] + stinger["at"]
        placed.append({
            "id": f"{scene['id']}-stinger", "kind": "stinger", "scene": scene["id"], "start": at, "late": 0, "text": stinger["name"],
            "src": render_copy(source, f"music/{source.name}") if source.exists() else None, "gainDb": size["fixDb"],
            "ms": size["ms"], "trim": 0, "frames": min(size["frames"], total - at), "speaker": None,
        })

    segs, silences = music_plan(sheet["scenes"], spans, placed)
    for seg in segs:
        source = MUSIC / f"{TRACKS[seg['track']]}.mp3"
        seg["src"] = stem_copy(source) if source.exists() else None
        if not source.exists():
            missing_music.add(seg["track"])

    tags = {s["id"]: s for s in sheet["scenes"]}
    timeline = {
        "episode": project.name, "fps": 60, "totalFrames": total, "clipsMissing": len(todo),
        "scenes": [{**span, "music_track": tags[span["id"]].get("music_track"), "stinger": (stinger_of(tags[span["id"]]) or {}).get("name")} for span in spans],
        "clips": [
            {"id": c["id"], "kind": c["kind"], "scene": c["scene"], "from": c["start"], "frames": c["frames"], "trim": c["trim"], "ms": c["ms"],
             "src": c["src"], "gainDb": c["gainDb"], "text": c["text"], **({"speaker": c["speaker"]} if c["speaker"] else {})}
            for c in sorted(placed, key=lambda c: c["start"])
        ],
        "voiceRanges": join_ranges([(c["start"], c["start"] + c["frames"]) for c in placed if c["kind"] == "voice"]),
        "music": segs, "silences": silences,
    }
    out = project / "timeline.json"
    out.write_text(json.dumps(timeline, indent=2, ensure_ascii=False) + "\n")

    for span in spans:
        if span["frames"] != span["planned"]:
            print(f"{span['id']}: {span['frames']} frames (grew by {span['frames'] - span['planned']})")
    for c in placed:
        if c["late"]:
            print(f"  {c['id']} starts {c['late']} frames later than asked, so nothing talks over anything")
    if todo:
        print(f"{len(todo)} clips not made yet, their length is a guess. see --todo")
    if missing_music:
        print(f"no file in assets/music for: {', '.join(sorted(missing_music))}. silent for now")
    print(f"total {total} frames, {total / 60:.1f}s. wrote {out}")


if __name__ == "__main__":
    main()
