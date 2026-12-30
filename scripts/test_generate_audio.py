#!/usr/bin/env python3
"""python3 scripts/test_generate_audio.py"""
import random
import unittest

from generate_audio import guess_seconds, join_ranges, layout, segments


def clip(id, kind, at, frames, chain=False, bed=False):
    return {"id": id, "kind": kind, "at": at, "frames": frames, "chain": chain, "bed": bed}


class Layout(unittest.TestCase):
    def test_split(self):
        self.assertEqual(
            segments({"text": "watch. [SFX: squeak, dry] see? [short pause] ok"}),
            [("voice", "watch."), ("sfx", "squeak, dry"), ("voice", "see? [short pause] ok")],
        )

    def test_voice_waits_for_a_hit(self):
        placed, _, _ = layout([({"id": "a", "frames": 100}, [clip("v", "voice", 40, 50), clip("hit", "sfx", 60, 30)])])
        by = {c["id"]: c["start"] for c in placed}
        self.assertEqual(by, {"hit": 60, "v": 96})

    def test_scene_grows_and_pushes_the_next(self):
        _, spans, total = layout([
            ({"id": "a", "frames": 100}, [clip("v", "voice", 80, 60)]), ({"id": "b", "frames": 50}, []),
        ])
        self.assertEqual([s["from"] for s in spans], [0, 158])
        self.assertEqual(total, 208)

    def test_never_overlaps(self):
        r = random.Random(1)
        for _ in range(500):
            clips = [
                clip(str(i), r.choice(["voice", "sfx"]), r.randrange(300), r.randrange(5, 120), chain=r.random() < 0.3)
                for i in range(8)
            ]
            placed, spans, _ = layout([({"id": "a", "frames": 200}, clips)])
            for a in placed:
                self.assertLessEqual(a["start"] + a["frames"], spans[0]["frames"])
                for b in placed:
                    if a is not b and "voice" in (a["kind"], b["kind"]):
                        self.assertFalse(a["start"] < b["start"] + b["frames"] and b["start"] < a["start"] + a["frames"])

    def test_join(self):
        self.assertEqual(join_ranges([(100, 150), (0, 60), (300, 320)]), [[0, 150], [300, 320]])

    def test_tags_are_not_words(self):
        self.assertAlmostEqual(guess_seconds("voice", "no grip. [pause]", {"wpm": 120}), 1 + 0.4 + 0.15)


if __name__ == "__main__":
    unittest.main()
