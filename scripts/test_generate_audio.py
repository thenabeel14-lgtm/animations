#!/usr/bin/env python3
"""python3 scripts/test_generate_audio.py"""
import base64
import json
import random
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import generate_audio
from generate_audio import check, guess_seconds, join_ranges, layout, missing_voices, quiet_edges, segments, shift_alignment, voice_for

from plan_to_timeline import scenes_from


def clip(id, kind, at, frames, chain=False, bed=False):
    return {"id": id, "kind": kind, "at": at, "frames": frames, "chain": chain, "bed": bed}


class Layout(unittest.TestCase):
    def test_split(self):
        self.assertEqual(
            segments({"text": "watch. [SFX: squeak, dry] see? [short pause] ok"}),
            [("voice", "watch.", None), ("sfx", "squeak, dry", None), ("voice", "see? [short pause] ok", None)],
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

    def test_gap_tags_become_frames_and_leave_the_text(self):
        self.assertEqual(segments({"text": "[PAUSE: 0.8s] it's vintage."}), [("voice", "it's vintage.", 48)])
        self.assertEqual(segments({"text": "[TIGHT CUT: 0.05s] max, no!"}), [("voice", "max, no!", 3)])
        self.assertEqual(segments({"text": "do nothing. [pause: 1s] really."}), [("voice", "do nothing.", None), ("voice", "really.", 60)])

    def test_gaps_are_exact(self):
        def at(gap):
            clips = [clip("a", "voice", 0, 50), dict(clip("b", "voice", 0, 20), gap=gap)]
            return layout([({"id": "s", "frames": 10}, clips)], gap=9)[0][1]["start"]
        self.assertEqual([at(48), at(3), at(0), at(None)], [98, 53, 50, 59])

    def test_a_pause_can_open_a_scene(self):
        placed, _, _ = layout([({"id": "s", "frames": 10}, [dict(clip("a", "voice", 0, 20), gap=48)])])
        self.assertEqual(placed[0]["start"], 48)

    def test_broken_gap_tags_are_refused(self):
        for text in ("[PAUSE 0.8s] hi", "[PAUSE: long] hi", "[TIGHT CUT] hi"):
            with self.assertRaises(SystemExit, msg=text):
                check({"fps": 60, "scenes": [{"id": "s", "cues": [{"id": "a", "text": text}]}]})
        check({"fps": 60, "scenes": [{"id": "s", "cues": [{"id": "a", "text": "hi [pause] there"}]}]})

    def test_each_speaker_gets_their_voice(self):
        timeline = {
            "fps": 60, "voice": {"modelId": "eleven_v3"}, "voices": {"max": {"voiceId": "M"}, "tank": {}},
            "scenes": [{"id": "s", "cues": [{"id": "a", "speaker": "max", "text": "hi"}, {"id": "b", "speaker": "tank", "text": "no"}]}],
        }
        check(timeline)
        self.assertEqual(voice_for({"speaker": "max"}, timeline), {"modelId": "eleven_v3", "voiceId": "M"})
        self.assertEqual(missing_voices(timeline), ["tank"])
        timeline["scenes"][0]["cues"][0]["speaker"] = "bob"
        with self.assertRaises(SystemExit):
            check(timeline)

    def test_quiet_edges(self):
        log = "silence_start: 0\nsilence_end: 0.12 | x\nsilence_start: 0.9\nsilence_end: 1.0\nsilence_start: 1.7\nsilence_end: 2.0"
        self.assertEqual(quiet_edges(log, 2.0), (0.12, 1.7))
        self.assertEqual(quiet_edges("silence_start: 0.9\nsilence_end: 1.0", 2.0), (0.0, 2.0))
        self.assertEqual(quiet_edges("", 2.0), (0.0, 2.0))
        self.assertEqual(quiet_edges("silence_start: 0", 2.0), (0.0, 2.0))

    def test_word_timings_follow_the_trim(self):
        self.assertEqual(
            shift_alignment({"characters": ["a", "b"], "character_start_times_seconds": [0.1, 0.5]}, 0.12),
            {"characters": ["a", "b"], "character_start_times_seconds": [0.0, 0.38]},
        )

    def test_plan_rows_become_scenes(self):
        plan = "| Timecode | x |\n| 0:03–0:08 | **Max:** In 2010.<br>`[TIGHT CUT: 0.05s]` **Bolt:** No. | a | [SFX: whistle] |\n| 0:08–0:12 | *(no words)* | b | [SFX: crash] |"
        a, b = scenes_from(plan)
        self.assertEqual((a["frames"], b["frames"]), (300, 240))
        self.assertEqual([(c.get("speaker"), c["text"]) for c in a["cues"]],
                         [("max", "In twenty ten."), ("bolt", "[TIGHT CUT: 0.05s] No."), (None, "[SFX: whistle]")])
        self.assertTrue(a["cues"][-1]["under"])
        self.assertNotIn("under", b["cues"][0])

    def test_real_voice_is_trimmed_and_the_tag_stays_out(self):
        """A fake elevenlabs reply: 1s of tone with 0.3s of silence before and 0.5s after."""
        with tempfile.TemporaryDirectory() as tmp:
            raw = Path(tmp) / "raw.mp3"
            subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "sine=d=1", "-af", "adelay=300,apad=pad_dur=0.5", str(raw)], check=True)
            reply = {"audio_base64": base64.b64encode(raw.read_bytes()).decode(),
                     "alignment": {"characters": ["a"], "character_start_times_seconds": [0.3]}}
            timeline = {"voice": {"modelId": "eleven_v3"}, "voices": {"tank": {"voiceId": "T", "settings": {"stability": 0.9}}}}
            cue = {"id": "a", "speaker": "tank", "text": "[PAUSE: 0.8s] no."}
            kind, text, gap = segments(cue)[0]
            with mock.patch.object(generate_audio, "post", return_value=json.dumps(reply).encode()) as post:
                made = generate_audio.make(kind, text, cue, timeline, "elevenlabs", "k", Path(tmp) / "out")
                generate_audio.make(kind, text, cue, timeline, "elevenlabs", "k", Path(tmp) / "out")
            self.assertEqual(post.call_count, 1)  # the second time comes from disk, so it isn't paid twice
            path, body, _ = post.call_args[0]
            self.assertIn("text-to-speech/T/", path)
            self.assertEqual((body["text"], body["voice_settings"], gap), ("no.", {"stability": 0.9}, 48))
            self.assertAlmostEqual(generate_audio.duration(made), 1.0, delta=0.03)
            self.assertAlmostEqual(json.loads(made.with_suffix(".json").read_text())["character_start_times_seconds"][0], 0, delta=0.03)
            self.assertEqual(sorted(p.suffix for p in made.parent.iterdir()), [".json", ".wav"])

    def test_join(self):
        self.assertEqual(join_ranges([(100, 150), (0, 60), (300, 320)]), [[0, 150], [300, 320]])

    def test_tags_are_not_words(self):
        self.assertAlmostEqual(guess_seconds("voice", "no grip. [pause]", {"wpm": 120}), 1 + 0.4 + 0.15)


if __name__ == "__main__":
    unittest.main()
