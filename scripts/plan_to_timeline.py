#!/usr/bin/env python3
"""Turn the beat sheet in a plan.md into a first timeline.json for generate_audio.py.

  python3 scripts/plan_to_timeline.py projects/ep01/plan.md

One beat is one scene. Lines play back to back with the gaps the plan asks for.
Effects all start on frame 0 of their beat, under the voice. Move them to their contact
frame when the shot exists. If a timeline.json is there, its voices are kept and
everything else is replaced. It stops if you changed the scenes by hand, unless you pass --force.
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


def scenes_from(plan):
    scenes = []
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
            cues.append({"id": f"{beat}-v{i + 1}", "speaker": who.lower(), "text": f"{gap + ' ' if gap else ''}{spoken(words)}"})
        effect = {"id": f"{beat}-s1", "at": 0, "text": cells[-1], "seconds": 1.5}
        cues.append(effect if silent else {**effect, "under": True, "gainDb": -6})
        scenes.append({"id": beat, "frames": (c * 60 + d - a * 60 - b) * 60, "tailFrames": 0, "cues": cues})
    if not scenes:
        sys.exit("error: no beats found in the plan")
    return scenes


def stamp(scenes):
    return hashlib.sha256(json.dumps(scenes, sort_keys=True).encode()).hexdigest()[:12]


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("plan", type=Path)
    parser.add_argument("--force", action="store_true", help="throw away hand edits to the scenes")
    args = parser.parse_args()
    out = args.plan.with_name("timeline.json")
    scenes = scenes_from(args.plan.read_text())
    old = json.loads(out.read_text()) if out.exists() else {}
    if old and not args.force and old.get("planStamp") != stamp(old["scenes"]):
        sys.exit(f"error: {out} was edited by hand. --force replaces its scenes")
    voices = old.get("voices", {})
    for scene in scenes:
        for cue in scene["cues"]:
            if "speaker" in cue:
                voices.setdefault(cue["speaker"], {"voiceId": ""})
    timeline = {
        "episode": args.plan.resolve().parent.name, "fps": 60, "gapFrames": old.get("gapFrames", 9),
        "voice": old.get("voice", {"modelId": "eleven_v3", "settings": {"stability": 0.5}, "wpm": 190}),
        "voices": voices, "music": old.get("music"), "planStamp": stamp(scenes), "scenes": scenes,
    }
    out.write_text(json.dumps(timeline, indent=2, ensure_ascii=False) + "\n")
    print(f"{len(scenes)} beats, {sum(s['frames'] for s in scenes) / 60:.0f}s planned, speakers: {', '.join(sorted(voices))}. wrote {out}")


if __name__ == "__main__":
    main()
