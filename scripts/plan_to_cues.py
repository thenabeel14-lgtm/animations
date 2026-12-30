#!/usr/bin/env python3
"""Turn the beat sheet in a plan.md into cues.json, the input of build_timeline.py.

  python3 scripts/plan_to_cues.py projects/ep01/plan.md

One beat is one scene. Lines play back to back with the gaps the plan asks for.
Every sound becomes its own cue, so the shared library can reuse it. They start half a second
apart, under the voice. Move them to their contact frame in cues.json when the shot exists.
Moods, themes, stingers and custom music come from the plan's "music map".
It stops if you changed the scenes by hand, unless you pass --force.
"""
import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

ROW = re.compile(r"^\| (\d+):(\d\d)–(\d+):(\d\d) \|(.*)\|$")
LINE = re.compile(r"^(?:`(\[(?:PAUSE|TIGHT CUT): [\d.]+s\])` )?\*\*(\w+):\*\* (.+)$")
# Rule 06: the voice gets numbers as words.
SAY = {"1928": "nineteen twenty-eight", "2007": "two thousand seven", "2010": "twenty ten", "756": "seven hundred fifty-six"}


def spoken(text):
    text = re.sub(r"\d+", lambda m: SAY.get(m[0], m[0]), text).strip('"')
    if re.search(r"\d", text):
        sys.exit(f"error: add this number to SAY so the voice reads it right: {text}")
    return text


def music_map(plan):
    """
    Rows like "| 1:10 | scary | dark_horror | record_scratch at end |". The time must be the start of a beat.
    Custom tracks are rows like "| bgm:sad_violin | prompt |" in the same section.
    """
    rows, section = {}, plan.partition("## music map")[2].partition("\n## ")[0]
    for time, mood, track, stinger in re.findall(r"^\| (\d+:\d\d) \| (\w*) ?\| ([\w:]*) ?\| ?([\w ]*?) ?\|$", section, re.M):
        name, _, at = stinger.partition(" at ")
        rows[time] = {
            **({"mood": mood} if mood else {}), **({"music_track": track} if track else {}),
            **({"stinger": {"name": name, "at": at} if at else name} if name else {}),
        }
    return rows, dict(re.findall(r"^\| bgm:(\w+) \| (.+?) \|$", section, re.M))


NOT_A_SOUND = re.compile(r"\b(silence|cuts?|hard stop|no room tone|dead air|speeding up|muffled|per piece|\d+ frames)\b")


def sounds_from(text):
    """"0.4s silence, then a huge crunch" is one sound at frame 24. Stage directions are left out."""
    out, at = [], 0
    for piece in text.removeprefix("[SFX:").removesuffix("]").split(","):
        piece = re.sub(r"^then (an? |the )?| ×\d+$| only$", "", piece.strip())
        wait = re.search(r"([\d.]+)s silence", piece)
        if wait:
            at += round(float(wait[1]) * 60)
        elif piece and not NOT_A_SOUND.search(piece):
            out.append((piece, at))
            at += 30
    return out


def scenes_from(plan):
    scenes, tags = [], music_map(plan)[0]
    for row in plan.splitlines():
        match = ROW.match(row)
        if not match:
            continue
        a, b, c, d = map(int, match.groups()[:4])
        cells = [cell.strip() for cell in match[5].split(" | ")]
        beat, cues = f"b{len(scenes) + 1:03d}", []
        silent = cells[0].startswith("*(no words)*")
        for i, line in enumerate([] if silent else cells[0].split("<br>")):
            found = LINE.match(line)
            if not found:
                sys.exit(f"error: can't read this line in {beat}: {line}")
            gap, who, words = found.groups()
            cues.append({"id": f"{beat}-v{i + 1}", "speaker": who, "text": f"{gap + ' ' if gap else ''}{spoken(words)}"})
        for i, (sound, at) in enumerate(sounds_from(cells[-1])):
            effect = {"id": f"{beat}-s{i + 1}", "at": at, "text": f"[SFX: {sound}]", "seconds": 1.5}
            cues.append(effect if silent else {**effect, "under": True, "gainDb": -6})
        scene = {"id": beat, "frames": (c * 60 + d - a * 60 - b) * 60, "tailFrames": 0, **tags.pop(f"{a}:{b:02d}", {}), "cues": cues}
        scenes.append(scene)
    if not scenes:
        sys.exit("error: no beats found in the plan")
    if tags:
        sys.exit(f"error: no beat starts at {', '.join(tags)}, fix the music map")
    return scenes


def stamp(scenes):
    return hashlib.sha256(json.dumps(scenes, sort_keys=True).encode()).hexdigest()[:12]


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("plan", type=Path)
    parser.add_argument("--force", action="store_true", help="throw away hand edits to the scenes")
    args = parser.parse_args()
    out = args.plan.with_name("cues.json")
    scenes = scenes_from(args.plan.read_text())
    old = json.loads(out.read_text()) if out.exists() else {}
    if old and not args.force and old.get("planStamp") != stamp(old["scenes"]):
        sys.exit(f"error: {out} was edited by hand. --force replaces its scenes")
    sheet = {"fps": 60, "gapFrames": old.get("gapFrames", 9), "wpm": old.get("wpm", 190), "planStamp": stamp(scenes),
             "custom_music": music_map(args.plan.read_text())[1], "scenes": scenes}
    out.write_text(json.dumps(sheet, indent=2, ensure_ascii=False) + "\n")
    print(f"{len(scenes)} beats, {sum(s['frames'] for s in scenes) / 60:.0f}s planned. wrote {out}")


if __name__ == "__main__":
    main()
