#!/usr/bin/env python3
"""Turn the beat sheet in a plan.md into cues.json, the input of build_timeline.py.

  python3 scripts/plan_to_cues.py projects/ep01/plan.md

One beat is one scene. Lines play back to back with the gaps the plan asks for.
Effects all start on frame 0 of their beat, under the voice. Move them to their contact
frame in cues.json when the shot exists. Themes and stingers come from the plan's
"music map" table. Music also goes silent before each of Tank's paused lines.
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
    """Rows like "| 1:10 | dark_horror | record_scratch at end |". The time must be the start of a beat."""
    rows = {}
    section = plan.partition("## music map")[2].partition("\n## ")[0]
    for time, track, stinger in re.findall(r"^\| (\d+:\d\d) \| (\w*) \| ?([\w ]*?) ?\|$", section, re.M):
        name, _, at = stinger.partition(" at ")
        rows[time] = {**({"music_track": track} if track else {}), **({"stinger": {"name": name, "at": at} if at else name} if name else {})}
    return rows


def scenes_from(plan):
    scenes, tags = [], music_map(plan)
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
            cue = {"id": f"{beat}-v{i + 1}", "speaker": who, "text": f"{gap + ' ' if gap else ''}{spoken(words)}"}
            if who == "Tank" and gap and "PAUSE" in gap:
                cue["music_track"] = "SILENCE"
            cues.append(cue)
        effect = {"id": f"{beat}-s1", "at": 0, "text": cells[-1], "seconds": 1.5}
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
    sheet = {"fps": 60, "gapFrames": old.get("gapFrames", 9), "wpm": old.get("wpm", 190), "planStamp": stamp(scenes), "scenes": scenes}
    out.write_text(json.dumps(sheet, indent=2, ensure_ascii=False) + "\n")
    print(f"{len(scenes)} beats, {sum(s['frames'] for s in scenes) / 60:.0f}s planned. wrote {out}")


if __name__ == "__main__":
    main()
