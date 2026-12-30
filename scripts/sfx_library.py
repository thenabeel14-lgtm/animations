#!/usr/bin/env python3
"""The show's shared sound library. A sound is paid for once, then every episode reuses it.

  python3 scripts/sfx_library.py find "police whistle"
  python3 scripts/sfx_library.py add comedy/cricket_chirp "<download link or file>" --prompt "..." --tags "crickets, awkward silence"
  python3 scripts/sfx_library.py tag police_whistle "referee whistle"
  python3 scripts/sfx_library.py check

Files live in assets/sfx/<category>/<name>.mp3, the list is assets/sfx_library.json.
A cue matches a sound by its name or one of its tags. "add" refuses a sound that looks like one
we already have: tag the old one instead, or pass --new if it really is different.
This script never talks to the ElevenLabs api. Sounds are made with the ElevenLabs MCP tools.
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
CATEGORIES = ("foley", "impacts", "whooshes", "ui_money", "comedy", "ambience")
LINK_HOSTS = ("elevenlabsusercontent.com", "storage.googleapis.com")
SKIP_WORDS = {"a", "an", "the", "one", "then", "single", "some", "of"}


def fail(message):
    sys.exit(f"error: {message}")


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


def fetch(source, target):
    """Downloads or copies a finished clip. Nothing lands at the target unless it's real audio."""
    target.parent.mkdir(parents=True, exist_ok=True)
    part = target.with_name(f".{target.stem}.part.mp3")
    try:
        if source.startswith("https://"):
            if urlparse(source).hostname not in LINK_HOSTS:
                fail(f"links must come from {' or '.join(LINK_HOSTS)}")
            with urllib.request.urlopen(source, timeout=60) as reply:
                part.write_bytes(reply.read())
        else:
            shutil.copyfile(source, part)
        ms = duration_ms(part)
        part.replace(target)
    finally:
        part.unlink(missing_ok=True)
    return ms


def words(text):
    """The words that matter, so "one Cricket Chirp" and "cricket_chirp" are the same sound."""
    return tuple(w for w in re.findall(r"[a-z0-9]+", text.lower().replace("_", " ")) if w not in SKIP_WORDS)


def stem(word):
    return re.sub(r"(ing|s)$", "", word) if len(word) > 4 else word


class Library:
    def __init__(self, root=ROOT):
        self.root, self.path = root, root / "assets" / "sfx_library.json"
        self.sounds = json.loads(self.path.read_text())["sounds"] if self.path.exists() else {}

    def file(self, name):
        return self.root / self.sounds[name]["file"]

    def names(self, name):
        return [words(name), *map(words, self.sounds[name]["tags"])]

    def find(self, text):
        """The sound with exactly this name or tag, or None."""
        key = words(text)
        return next((n for n in self.sounds if key and key in self.names(n)), None)

    def similar(self, text):
        """Sounds that share at least half their words with this text. Someone has to look at these."""
        key, out = {stem(w) for w in words(text)}, []
        for name in self.sounds:
            for tag in self.names(name):
                other = {stem(w) for w in tag}
                if key and other and len(key & other) / min(len(key), len(other)) >= 0.5:
                    out.append(name)
                    break
        return out

    def save(self):
        body = {"categories": list(CATEGORIES), "sounds": dict(sorted(self.sounds.items()))}
        self.path.write_text(json.dumps(body, indent=2, ensure_ascii=False) + "\n")

    def add(self, spot, source, prompt, tags, new=False):
        category, _, name = spot.partition("/")
        if category not in CATEGORIES or not re.fullmatch(r"[a-z0-9]+(_[a-z0-9]+)*", name):
            fail(f"'{spot}' must be <category>/<descriptive_name>, category one of {', '.join(CATEGORIES)}")
        for text in (name, *tags):
            if self.find(text):
                fail(f"the library already has '{text}': {self.find(text)}. reuse it")
        close = sorted({n for text in (name, *tags) for n in self.similar(text)})
        if close and not new:
            fail(f"looks like {', '.join(close)}. reuse it with `tag`, or pass --new if it really is a different sound")
        target = self.root / "assets" / "sfx" / category / f"{name}.mp3"
        ms = fetch(source, target)
        self.sounds[name] = {"file": target.relative_to(self.root).as_posix(), "category": category, "tags": tags, "ms": ms, "prompt": prompt}
        self.save()
        return ms

    def tag(self, name, text):
        if name not in self.sounds:
            fail(f"no sound called {name}")
        owner = self.find(text)
        if owner and owner != name:
            fail(f"'{text}' already means {owner}")
        if not words(text):
            fail("that tag has no words in it")
        if not owner:
            self.sounds[name]["tags"].append(text)
            self.save()

    def problems(self):
        out, seen = [], {}
        for name, sound in self.sounds.items():
            if not self.file(name).exists():
                out.append(f"{name}: {sound['file']} is missing")
            elif abs(duration_ms(self.file(name)) - sound["ms"]) > 1:
                out.append(f"{name}: the file isn't {sound['ms']} ms long any more")
            for key in set(self.names(name)):
                if key in seen:
                    out.append(f"{name} and {seen[key]} share the name '{' '.join(key)}'")
                seen[key] = name
        listed = {self.file(n) for n in self.sounds}
        out += [f"{p.relative_to(self.root)} isn't in sfx_library.json" for p in sorted((self.root / "assets" / "sfx").glob("*/*.mp3")) if p not in listed]
        return out


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="do", required=True)
    find = sub.add_parser("find")
    find.add_argument("text")
    add = sub.add_parser("add")
    add.add_argument("spot", metavar="category/name")
    add.add_argument("source", metavar="link_or_file")
    add.add_argument("--prompt", required=True)
    add.add_argument("--tags", default="", help="comma separated")
    add.add_argument("--new", action="store_true")
    tag = sub.add_parser("tag")
    tag.add_argument("name")
    tag.add_argument("text")
    sub.add_parser("check")
    args = parser.parse_args()
    library = Library()
    if args.do == "find":
        hit = library.find(args.text)
        print(f"reuse {library.sounds[hit]['file']}" if hit else f"not in the library. similar: {', '.join(library.similar(args.text)) or 'nothing'}")
    elif args.do == "add":
        tags = [t.strip() for t in args.tags.split(",") if t.strip()]
        print(f"added {args.spot}, {library.add(args.spot, args.source, args.prompt, tags, args.new)} ms")
    elif args.do == "tag":
        library.tag(args.name, args.text)
        print(f"'{args.text}' now plays {args.name}")
    else:
        problems = library.problems()
        print("\n".join(problems) or f"{len(library.sounds)} sounds, all good")
        sys.exit(bool(problems))


if __name__ == "__main__":
    main()
