#!/usr/bin/env python3
"""Measures the audio of an episode and builds the frame-locked timeline.json the renderer plays.

  python3 scripts/build_timeline.py projects/<slug> --todo          the next clips to make: voices, then music, then effects
  python3 scripts/build_timeline.py projects/<slug> --todo --scenes b001,b002
  python3 scripts/build_timeline.py projects/<slug> --save vo_001 "<download link or file>"
  python3 scripts/build_timeline.py projects/<slug>                 build timeline.json
  python3 scripts/build_timeline.py projects/<slug> --final         build, and fail if anything is missing

This script never talks to the ElevenLabs api. Claude makes every clip with the ElevenLabs MCP
tools and stores it: voices and custom music with --save, effects with sfx_library.py add.

Reads    projects/<slug>/cues.json, projects/<slug>/audio/, assets/audio_cast_config.json, assets/music/, assets/sfx/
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
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from sfx_library import Library, duration_ms, fail, fetch, words

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "renderer" / "public"
MUSIC = ROOT / "assets" / "music"
CAST = ROOT / "assets" / "audio_cast_config.json"
TRACKS = {
    "max_capers": "01_theme_max_capers", "gizmo_lab": "02_theme_gizmo_lab", "heist_sneak": "03_theme_heist_sneak",
    "danger_panic": "04_theme_danger_panic", "dark_horror": "05_theme_dark_horror", "epic_payoff": "06_theme_epic_payoff",
}
# The only moods a signature theme may play under. Any other mood needs custom music or SILENCE.
MOODS = {
    "max_capers": ("playful", "smug", "cheerful"), "gizmo_lab": ("curious", "nerdy"), "heist_sneak": ("sneaky", "tempting"),
    "danger_panic": ("panic", "chase"), "dark_horror": ("scary", "doom"), "epic_payoff": ("triumphant",),
}
STINGERS = ("record_scratch", "sad_trombone", "victory_fanfare")
SILENCE = "SILENCE"
KEEP = "KEEP"        # on a paused line: don't cut the music before it
CUSTOM = "bgm:"      # music_track "bgm:sad_violin" plays the episode's own track of that name
PUNCH_GAP = 30       # a pause this long means a punchline follows, so the music cuts out
CUT_EARLY = 18       # 0.3s: how long before the punchline the music is cut
LONG_MOOD = 12 * 60  # a new mood longer than this has to get its own track
BGM_SPARE = 0.5      # seconds of custom music past the end of its scenes, for the crossfade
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


# ---------- measuring ----------

def ffmpeg(*args):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-y", *map(str, args)], check=True, capture_output=True, text=True).stderr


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
    head, tail = quiet_edges(log, ms / 1000)
    if kind != "voice":
        tail = ms / 1000  # an effect keeps its tail, but its first sound must land on the contact frame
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


def music_copy(source, name, loop):
    """A level-matched copy of a music file, so volume 0.38 means the same for all of them."""
    target = PUBLIC / "audio" / f"{name}.wav"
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
            out.writeframes(seamless(array.array("h", raw)).tobytes() if loop else raw)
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


def check_music(sheet):
    """Every scene with music has a mood that fits it, and a custom track belongs to one stretch of the story."""
    custom, track, mood, used = sheet.get("custom_music", {}), None, None, []
    for scene in sheet["scenes"]:
        name, tag = f"scene {scene['id']}", scene.get("music_track")
        mood = scene.get("mood", mood)
        if tag and tag not in (*TRACKS, SILENCE) and not (tag.startswith(CUSTOM) and tag[len(CUSTOM):] in custom):
            fail(f"{name}: no music called {tag}. use {', '.join(TRACKS)}, {SILENCE}, or {CUSTOM}<name> with a prompt in custom_music")
        if tag == SILENCE:
            continue
        if tag and tag != track:
            track = tag
            if tag in used and tag.startswith(CUSTOM):
                fail(f"{name}: {tag} already played in another part of the story. every custom track is used once")
            used.append(tag)
        if track and not mood:
            fail(f"{name} has music but no mood")
        if track in MOODS and mood not in MOODS[track]:
            fits = [t for t, moods in MOODS.items() if mood in moods]
            better = f"use {fits[0]}" if fits else f"no signature theme fits. over {LONG_MOOD // 60}s make custom music, under that custom music or {SILENCE}"
            fail(f"{name}: {track} doesn't fit the mood '{mood}'. {better}")
    for name in custom:
        if not re.fullmatch(r"[a-z0-9_]+", name) or CUSTOM + name not in used:
            fail(f"custom music '{name}' is never used, or its name isn't lowercase_with_underscores")


def check(sheet, cast):
    seen = set()
    if sheet.get("fps") != 60:
        fail("fps must be 60")
    check_music(sheet)
    for scene in sheet["scenes"]:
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
            if cue.get("music_track", SILENCE) not in (SILENCE, KEEP):
                fail(f"{name}: a cue can only carry {SILENCE} or {KEEP}. set themes on the scene")
            if cue.get("steps") and (len(parts) > 1 or parts[0][0] != "sfx"):
                fail(f"{name}: steps only work on one single effect")
            for kind, text, _ in parts:
                if kind == "voice" and BAD_GAP.search(text):
                    fail(f"{name}: can't read {BAD_GAP.search(text)[0]}. write [PAUSE: 0.8s] or [TIGHT CUT: 0.05s]")


def recipe(text, cue, cast):
    """Everything that decides how a clip sounds. If any of it changes, the clip has to be made again."""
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
            prefix, n = "vo" if r["kind"] == "voice" else "bgm", 1
            while f"{prefix}_{n:03d}" in taken:
                n += 1
            made[key] = f"{prefix}_{n:03d}"
            taken.add(made[key])
        names.append(made[key])
    return names


def guess_frames(text, wpm):
    return math.ceil((len(re.sub(r"\[[^\]]*\]", " ", text).split()) / wpm * 60 + 0.15) * 60)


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
            done.append(dict(clip, start=begin, quiet=max(0, begin - CUT_EARLY)))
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
    Music as back to back segments, and the ranges where it's fully off. A scene with no
    music_track keeps the one before it. SILENCE holds the theme underneath and mutes it.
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
    # Before a punchline the music is cut 0.3s early, and returns when it's been said.
    quiet += [(c["quiet"], c["start"] + c["frames"]) for c in placed if c.get("mute")]
    return segs, join_ranges(quiet, 1)


def mutes(cue, first, gap):
    """Every line after a long pause is a punchline, so the music cuts out. KEEP on the cue turns that off."""
    tag = cue.get("music_track")
    return first and tag == SILENCE or tag != KEEP and gap is not None and gap >= PUNCH_GAP


# ---------- commands ----------

class Episode:
    def __init__(self, project):
        self.project, self.folder = project, project / "audio"
        self.sheet, self.cast, self.library = json.loads((project / "cues.json").read_text()), json.loads(CAST.read_text()), Library()
        check(self.sheet, self.cast)
        book = self.folder / "manifest.json"
        manifest = json.loads(book.read_text()) if book.exists() else {}
        self.manifest = {name: r for name, r in manifest.items() if self.file(name).exists()}
        self.place()
        self.place_music()

    def file(self, name):
        return self.folder / f"{name}.mp3"

    def place(self):
        """Every voice and effect on its frame."""
        rows = [(scene, cue, i, *part) for scene in self.sheet["scenes"] for cue in scene.get("cues", []) for i, part in enumerate(segments(cue))]
        lines = [recipe(text, cue, self.cast) for _, cue, _, kind, text, _ in rows if kind == "voice"]
        names = assign_files(lines, self.manifest)
        self.voices, self.voice_scenes = dict(zip(names, lines)), {}
        sounds = {text: cue.get("sound") or self.library.find(text) for _, cue, _, kind, text, _ in rows if kind == "sfx"}
        for sound in sounds.values():
            if sound and sound not in self.library.sounds:
                fail(f"no sound called {sound} in the library")
        files = {n: (self.file(n), "voice") for n in names if n in self.manifest}
        files |= {f"sfx:{n}": (self.library.file(n), "sfx") for n in sounds.values() if n}
        with ThreadPoolExecutor(4) as pool:
            measured = dict(zip(files, pool.map(lambda f: measure(*f), files.values())))

        self.new_sounds, by_scene, queue = {}, {scene["id"]: [] for scene in self.sheet["scenes"]}, iter(names)
        for scene, cue, i, kind, text, gap in rows:
            chain = len(segments(cue)) > 1
            if kind == "voice":
                name = next(queue)
                self.voice_scenes.setdefault(name, set()).add(scene["id"])
                size, asset = measured.get(name), f"projects/{self.project.name}/audio/{name}.mp3"
                src = f"{self.project.name}/{name}.mp3"
                guess = guess_frames(text, cue.get("wpm", self.sheet.get("wpm", 170)))
            else:
                sound = sounds[text]
                size, asset = measured.get(f"sfx:{sound}"), self.library.sounds[sound]["file"] if sound else None
                src = f"sfx/{self.library.sounds[sound]['category']}/{sound}.mp3" if sound else None
                guess = math.ceil(cue.get("seconds", 1.0) * 60)
                if not sound:
                    todo = self.new_sounds.setdefault(words(text), {"text": text, "seconds": cue.get("seconds"), "loop": bool(cue.get("loop")), "scenes": set()})
                    todo["scenes"].add(scene["id"])
            by_scene[scene["id"]].append({
                # An effect alone sits exactly on its frame. One inside a sentence plays in turn.
                "id": cue["id"] + (f"-{i + 1}" if chain else ""), "kind": kind, "text": text, "chain": chain,
                "src": render_copy(ROOT / asset, src) if size else None, "asset": asset if size else None,
                # No "at" means: right after the line before it.
                "at": cue.get("at", 0), "flow": "at" not in cue, "gap": gap, "bed": bool(cue.get("loop") or cue.get("under") or cue.get("steps")),
                "mute": kind == "voice" and mutes(cue, i == 0, gap), "steps": cue.get("steps"),
                "gainDb": round(cue.get("gainDb", 0) + (size["fixDb"] if size else 0), 2),
                "ms": size and size["ms"], "trim": size["trim"] if size else 0, "frames": size["frames"] if size else guess,
                "speaker": cue.get("speaker", "Narrator") if kind == "voice" else None,
            })
        self.placed, self.spans, self.total = layout([(s, by_scene[s["id"]]) for s in self.sheet["scenes"]], self.sheet.get("gapFrames", GAP))

    def place_music(self):
        """Stingers, signature themes, and custom tracks cut to the measured length of their scenes."""
        self.no_file = set()
        for scene, span in zip(self.sheet["scenes"], self.spans):
            stinger = stinger_of(scene)
            if not stinger:
                continue
            source = MUSIC / "stingers" / f"{stinger['name']}.mp3"
            if not source.exists():
                self.no_file.add(stinger["name"])
                continue
            size = measure(source, "sfx")
            spoken = [c["start"] + c["frames"] for c in self.placed if c["scene"] == scene["id"] and c["kind"] == "voice"]
            at = max(spoken, default=span["from"]) if stinger["at"] == "end" else span["from"] + stinger["at"]
            self.placed.append({
                "id": f"{scene['id']}-stinger", "kind": "stinger", "scene": scene["id"], "start": at, "late": 0, "text": stinger["name"],
                "src": render_copy(source, f"music/{source.name}"), "asset": source.relative_to(ROOT).as_posix(), "gainDb": size["fixDb"],
                "ms": size["ms"], "trim": size["trim"], "frames": min(size["frames"], self.total - at), "speaker": None, "steps": None,
            })

        self.segs, self.silences = music_plan(self.sheet["scenes"], self.spans, self.placed)
        custom = [seg for seg in self.segs if seg["track"].startswith(CUSTOM)]
        wanted = [{"kind": "bgm", "name": seg["track"][len(CUSTOM):], "prompt": self.sheet["custom_music"][seg["track"][len(CUSTOM):]]} for seg in custom]
        self.new_music, unmade = {}, self.voices.keys() - self.manifest.keys()
        for seg, r, name in zip(custom, wanted, assign_files(wanted, self.manifest)):
            seconds = math.ceil(((seg["to"] - seg["from"]) / 60 + BGM_SPARE) * 10) / 10
            scenes = {s["id"] for s in self.spans if seg["from"] <= s["from"] < seg["to"]}
            made = name in self.manifest
            # The clip has to reach the end of the crossfade. A longer one is just cut off.
            if made and duration_ms(self.file(name)) < (seg["to"] - seg["from"]) / 60 * 1000 + 250:
                made = False
                print(f"{name} is too short for its scenes now, it has to be made again", file=sys.stderr)
            if not made:
                waits = any(self.voice_scenes[v] & scenes for v in unmade)
                self.new_music[name] = {"recipe": r, "seconds": max(3.0, seconds), "scenes": scenes, "waits": waits}
            source = self.file(name) if made else None
            seg.update(loop=False, asset=source and source.relative_to(ROOT).as_posix(),
                       src=source and music_copy(source, f"{self.project.name}/{name}", False))
        for seg in self.segs:
            if seg in custom:
                continue
            source = MUSIC / f"{TRACKS[seg['track']]}.mp3"
            if not source.exists():
                self.no_file.add(seg["track"])
            seg.update(loop=True, asset=source.relative_to(ROOT).as_posix() if source.exists() else None,
                       src=music_copy(source, f"music/{source.stem}", True) if source.exists() else None)

    def missing(self):
        return len(self.voices.keys() - self.manifest.keys()) + len(self.new_music) + len(self.new_sounds) + len(self.no_file)

    def todo(self, only):
        """The next step, one clip per line. Music waits for the voices, because it's made to their exact length."""
        ids = {s["id"] for s in self.sheet["scenes"]}
        if only - ids:
            fail(f"no scene called {', '.join(sorted(only - ids))}")
        wanted = lambda scenes: not only or scenes & only
        voices = {n: r for n, r in self.voices.items() if n not in self.manifest and wanted(self.voice_scenes[n])}
        music = {n: m for n, m in self.new_music.items() if wanted(m["scenes"])}
        sounds = [s for s in self.new_sounds.values() if wanted(s["scenes"])]
        if voices:
            step, rows = "1 of 3, voices", [
                {"file": n, "tool": "text_to_speech", **{k: v for k, v in r.items() if k != "kind"}} for n, r in voices.items()]
        elif any(not m["waits"] for m in music.values()):
            step, rows = "2 of 3, custom music", [
                {"file": n, "tool": "compose_music", "prompt": m["recipe"]["prompt"], "duration_seconds": m["seconds"], "instrumental": True}
                for n, m in music.items() if not m["waits"]]
        else:
            step, rows = "3 of 3, new sounds for the library", [
                {"tool": "sound_generation", "text": s["text"], "duration_seconds": s["seconds"], "loop": s["loop"],
                 **({"look_at_first": close} if (close := self.library.similar(s["text"])) else {})} for s in sounds]
        for row in rows:
            print(json.dumps(row, ensure_ascii=False))
        letters = sum(len(r["text"]) for r in voices.values())
        reused = {c["asset"] for c in self.placed if c["kind"] == "sfx" and c["asset"]}
        print(f"step {step}: {len(rows)} to make" + (f", {letters} letters of speech" if voices else ""), file=sys.stderr)
        print(f"left in all: {len(voices)} voices, {len(music)} music tracks, {len(sounds)} new sounds. {len(reused)} sounds come from the library", file=sys.stderr)
        if any(m["waits"] for m in music.values()):
            print("music waits until every voice in its scenes is made", file=sys.stderr)

    def save(self, name, source):
        wanted = {n: r for n, r in self.voices.items() if n not in self.manifest}
        for n, m in self.new_music.items():
            if m["waits"]:
                if n == name:
                    fail(f"{name} waits for the voices in its scenes, its length isn't known yet")
            else:
                wanted[n] = m["recipe"]
        if name not in wanted:
            fail(f"{name} isn't on the --todo list")
        store(self.folder, name, source, wanted[name])

    def build(self):
        tags = {s["id"]: s for s in self.sheet["scenes"]}
        timeline = {
            "episode": self.project.name, "fps": 60, "totalFrames": self.total, "clipsMissing": self.missing(),
            "scenes": [{
                **span, "music_track": tags[span["id"]].get("music_track"), "mood": tags[span["id"]].get("mood"),
                "stinger": (stinger_of(tags[span["id"]]) or {}).get("name"),
            } for span in self.spans],
            "clips": [
                {"id": c["id"], "kind": c["kind"], "scene": c["scene"], "from": c["start"], "frames": c["frames"], "trim": c["trim"], "ms": c["ms"],
                 "src": c["src"], "asset": c["asset"], "gainDb": c["gainDb"], "text": c["text"],
                 **({"speaker": c["speaker"]} if c["speaker"] else {}), **({"steps": c["steps"]} if c["steps"] else {})}
                for c in sorted(self.placed, key=lambda c: c["start"])
            ],
            "voiceRanges": join_ranges([(c["start"], c["start"] + c["frames"]) for c in self.placed if c["kind"] == "voice"]),
            "music": self.segs, "silences": self.silences,
        }
        out = self.project / "timeline.json"
        out.write_text(json.dumps(timeline, indent=2, ensure_ascii=False) + "\n")
        for span in self.spans:
            if span["frames"] != span["planned"]:
                print(f"{span['id']}: {span['frames']} frames (grew by {span['frames'] - span['planned']})")
        for c in self.placed:
            if c["late"]:
                print(f"  {c['id']} starts {c['late']} frames later than asked, so nothing talks over anything")
        if self.missing():
            print(f"{self.missing()} clips not made yet, their length is a guess. see --todo")
        if self.no_file:
            print(f"no file in assets/music for: {', '.join(sorted(self.no_file))}. silent for now")
        print(f"total {self.total} frames, {self.total / 60:.1f}s. wrote {out}")


def store(folder, name, source, r):
    ms = fetch(source, folder / f"{name}.mp3")
    book = folder / "manifest.json"
    manifest = json.loads(book.read_text()) if book.exists() else {}
    manifest[name] = r
    book.write_text(json.dumps(dict(sorted(manifest.items())), indent=2, ensure_ascii=False) + "\n")
    print(f"saved {name}.mp3, {ms} ms")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("project", type=Path)
    parser.add_argument("--todo", action="store_true")
    parser.add_argument("--scenes", default="", help="with --todo: only these scene ids, comma separated")
    parser.add_argument("--save", nargs=2, metavar=("NAME", "LINK_OR_FILE"))
    parser.add_argument("--final", action="store_true")
    args = parser.parse_args()
    project = args.project.resolve()
    if not re.fullmatch(r"[a-z0-9-]+", project.name):
        fail("the project folder must be lowercase letters, numbers and dashes")
    episode = Episode(project)
    if args.save:
        episode.save(*args.save)
    elif args.todo:
        episode.todo({s for s in args.scenes.split(",") if s})
    else:
        episode.build()
        if args.final and episode.missing():
            fail(f"not ready to render, {episode.missing()} clips are missing")


if __name__ == "__main__":
    main()
