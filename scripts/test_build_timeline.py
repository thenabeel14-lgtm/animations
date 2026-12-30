#!/usr/bin/env python3
"""python3 scripts/test_build_timeline.py"""
import array
import json
import random
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import build_timeline
from build_timeline import assign_files, check, join_ranges, layout, music_plan, mutes, recipe, segments
from master import master
from mix_bus import BUSES, bus_copy, listen, music_copies, quiet_edges, seamless
from plan_to_cues import music_map, scenes_from, sounds_from
from sfx_library import Library


ROOT_SRC = build_timeline.PUBLIC / "audio"
CAST = {"model_id": "m", "cast": {n: {"voice_id": n[0], "stability": 0.5, "style": 0.1} for n in ("Max", "Tank", "Narrator")}}


def sheet(*cues, **scene):
    return {"fps": 60, "scenes": [{"id": "s", "frames": 60, "cues": list(cues), **scene}]}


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
                check(sheet({"id": "a", "text": text}), CAST)
        check(sheet({"id": "a", "text": "hi [pause] there"}), CAST)

    def test_quiet_edges(self):
        log = "silence_start: 0\nsilence_end: 0.12 | x\nsilence_start: 0.9\nsilence_end: 1.0\nsilence_start: 1.7\nsilence_end: 2.0"
        self.assertEqual(quiet_edges(log, 2.0), (0.12, 1.7))
        self.assertEqual(quiet_edges("silence_start: 0.9\nsilence_end: 1.0", 2.0), (0.0, 2.0))
        self.assertEqual(quiet_edges("", 2.0), (0.0, 2.0))
        self.assertEqual(quiet_edges("silence_start: 0", 2.0), (0.0, 2.0))

    def test_plan_rows_become_scenes(self):
        plan = "| Timecode | x |\n| 0:03–0:08 | **Max:** In 2010.<br>`[TIGHT CUT: 0.05s]` **Bolt:** No. | a | [SFX: whistle] |\n| 0:08–0:12 | *(no words)* | b | [SFX: crash] |"
        a, b = scenes_from(plan)
        self.assertEqual((a["frames"], b["frames"]), (300, 240))
        self.assertEqual([(c.get("speaker"), c["text"]) for c in a["cues"]],
                         [("Max", "In twenty ten."), ("Bolt", "[TIGHT CUT: 0.05s] No."), (None, "[SFX: whistle]")])
        self.assertTrue(a["cues"][-1]["under"])
        self.assertNotIn("under", b["cues"][0])

    def test_plan_music(self):
        plan = ("| 0:00–0:03 | **Max:** Hi.<br>`[PAUSE: 0.8s]` **Tank:** No. | a | [SFX: x] |\n| 0:03–0:05 | *(no words)* | b | [SFX: y] |\n"
                "## music map\n| 0:00 | smug | max_capers | |\n| 0:03 | | SILENCE | sad_trombone at end |\n| bgm:arcade | 8-bit. |\n")
        a, b = scenes_from(plan)
        self.assertEqual((a["music_track"], b["music_track"], b["stinger"]), ("max_capers", "SILENCE", {"name": "sad_trombone", "at": "end"}))
        self.assertEqual((a["mood"], music_map(plan)[1]), ("smug", {"arcade": "8-bit."}))
        check({"fps": 60, "scenes": [a, b]}, CAST)
        with self.assertRaises(SystemExit):
            scenes_from(plan.replace("| 0:03 | |", "| 0:04 | |"))

    def test_wrong_names_are_refused(self):
        line = {"id": "a", "text": "hi"}
        for bad in (sheet(line, music_track="polka"), sheet(line, stinger="boing"), sheet({**line, "speaker": "Bob"}), sheet({**line, "music_track": "max_capers"})):
            with self.assertRaises(SystemExit):
                check(bad, CAST)
        check(sheet({**line, "speaker": "Tank", "music_track": "SILENCE"}, mood="sneaky", music_track="heist_sneak", stinger="sad_trombone"), CAST)

    def test_a_new_line_costs_one_new_clip(self):
        r = [recipe(t, {"speaker": "Max"}, CAST) for t in ("one", "two", "three")]
        self.assertEqual(assign_files(r, {}), ["vo_001", "vo_002", "vo_003"])
        # Saving out of order doesn't move the others.
        self.assertEqual(assign_files(r, {"vo_002": r[1]}), ["vo_001", "vo_002", "vo_003"])
        made = dict(zip(("vo_001", "vo_002", "vo_003"), r))
        new = recipe("new", {"speaker": "Max"}, CAST)
        self.assertEqual(assign_files([r[0], new, r[1], r[2], r[0]], made), ["vo_001", "vo_004", "vo_002", "vo_003", "vo_001"])

    def test_music_segments_and_silences(self):
        scenes = [{"music_track": "max_capers"}, {}, {"music_track": "SILENCE"}, {"music_track": "max_capers"}, {"music_track": "dark_horror"}]
        spans = [{"from": i * 100, "frames": 100} for i in range(5)]
        line = {"mute": True, "quiet": 20, "start": 68, "frames": 30}
        segs, quiet = music_plan(scenes, spans, [line])
        self.assertEqual(segs, [{"track": "max_capers", "from": 0, "to": 394}, {"track": "dark_horror", "from": 394, "to": 500}])
        self.assertEqual(quiet, [[20, 98], [200, 300]])

    def test_music_has_a_third_of_a_second_of_silence_before_the_punchline(self):
        placed, _, _ = layout([({"id": "s", "frames": 10}, [clip("a", "voice", 0, 50), dict(clip("b", "voice", 0, 20), gap=48)])])
        self.assertEqual((placed[1]["quiet"], placed[1]["start"]), (77, 98))

    def test_measure_skips_the_quiet_ends(self):
        """1s of tone with 0.3s of silence before and 0.5s after."""
        with tempfile.TemporaryDirectory() as tmp:
            raw = Path(tmp) / "raw.mp3"
            subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "sine=d=1", "-af", "adelay=300,apad=pad_dur=0.5", str(raw)], check=True)
            voice, effect = (bus_copy(raw, Path(tmp) / f"{b}.wav", b) for b in ("voice", "primary"))
        self.assertAlmostEqual(voice["trim"], 18, delta=1)
        self.assertAlmostEqual(voice["frames"], 60, delta=2)
        self.assertEqual(effect["trim"], voice["trim"])
        self.assertGreater(effect["frames"], voice["frames"] + 20)

    def test_saved_clips_replace_the_guess(self):
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp) / "ep"
            project.mkdir()
            raw = Path(tmp) / "raw.mp3"
            subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "sine=d=1", str(raw)], check=True)
            r = recipe("one", {"speaker": "Max"}, CAST)
            build_timeline.store(project / "audio", "vo_001", str(raw), r)
            self.assertEqual(json.loads((project / "audio" / "manifest.json").read_text()), {"vo_001": r})
            with self.assertRaises(SystemExit):
                build_timeline.store(project / "audio", "vo_002", "https://example.com/a.mp3", r)

    def test_loops_have_no_seam_and_whole_frames(self):
        ramp = array.array("h", [v for i in range(10000) for v in (i, -i)])
        loop = seamless(ramp, fade=1000)
        self.assertEqual(len(loop) // 2 % 800, 0)
        self.assertGreater(len(loop), 0)
        # The last sample of the loop is the one that came just before its first sample.
        self.assertAlmostEqual(loop[-2], ramp[2 * 999], delta=30)
        self.assertEqual(loop[0], ramp[2 * 1000])

    def test_every_long_pause_cuts_the_music(self):
        self.assertEqual([mutes({}, True, g) for g in (48, 3, None)], [True, False, False])
        self.assertFalse(mutes({"music_track": "KEEP"}, True, 48))
        self.assertTrue(mutes({"music_track": "SILENCE"}, True, 3))

    def test_music_must_fit_the_mood(self):
        def scenes(*rows, **custom):
            return {"fps": 60, "custom_music": custom, "scenes": [
                {"id": f"s{i}", "frames": 60, "cues": [], **{k: v for k, v in zip(("mood", "music_track"), row) if v}} for i, row in enumerate(rows)]}
        ok = [scenes(("smug", "max_capers"), (None, None), ("sad", "bgm:violin"), (None, "SILENCE"), (None, "bgm:violin"), ("scary", "dark_horror"), violin="p"),
              scenes(("smug", "max_capers"), ("sad", "SILENCE"), ("playful", "max_capers"))]
        bad = [scenes(("sad", "max_capers")), scenes(("smug", "max_capers"), ("sad", None)), scenes((None, "max_capers")), scenes(("sad", "bgm:violin")),
               scenes(("sad", "bgm:violin"), ("smug", "max_capers"), ("sad", "bgm:violin"), violin="p"), scenes(("smug", "max_capers"), violin="p")]
        for good in ok:
            check(good, CAST)
        for i, wrong in enumerate(bad):
            with self.assertRaises(SystemExit, msg=i):
                check(wrong, CAST)

    def test_sounds_are_split_so_they_can_be_reused(self):
        self.assertEqual(sounds_from("[SFX: whistle, paper slam]"), [("whistle", 0), ("paper slam", 30)])
        self.assertEqual(sounds_from("[SFX: 0.4s silence, then a huge crunch]"), [("huge crunch", 24)])
        self.assertEqual(sounds_from("[SFX: crash ×4, hard stop]"), [("crash", 0)])

    def test_library_never_pays_twice(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "assets").mkdir()
            raw = root / "raw.mp3"
            subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "sine=d=1", str(raw)], check=True)
            library = Library(root)
            library.add("comedy/cricket_chirp", str(raw), "p", ["crickets"])
            again = Library(root)
            self.assertEqual([again.find(t) for t in ("one cricket chirp", "Crickets", "whistle", "")], ["cricket_chirp", "cricket_chirp", None, None])
            self.assertEqual((again.file("cricket_chirp").exists(), again.problems()), (True, []))
            for spot, tags in (("comedy/cricket_chirp", []), ("comedy/bugs", ["crickets"]), ("comedy/loud_chirp", []), ("music/new_thing", [])):
                with self.assertRaises(SystemExit, msg=spot):
                    again.add(spot, str(raw), "p", tags)
            again.add("comedy/loud_chirp", str(raw), "p", [], new=True)
            again.tag("cricket_chirp", "awkward silence")
            self.assertEqual(Library(root).find("awkward silence"), "cricket_chirp")
            with self.assertRaises(SystemExit):
                again.tag("loud_chirp", "crickets")
            again.file("loud_chirp").unlink()
            self.assertEqual(len(again.problems()), 1)

    def test_todo_goes_voices_then_music_then_sounds(self):
        with tempfile.TemporaryDirectory() as tmp:
            project = Path(tmp) / "ep"
            project.mkdir()
            tone = lambda s: subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"sine=d={s}", str(Path(tmp) / f"{s}.mp3")], check=True)
            tone(2), tone(6)
            (project / "cues.json").write_text(json.dumps({"fps": 60, "custom_music": {"violin": "sad violin"}, "scenes": [{
                "id": "a", "frames": 60, "tailFrames": 0, "mood": "sad", "music_track": "bgm:violin", "cues": [
                    {"id": "v", "speaker": "Max", "text": "one two three."}, {"id": "s", "at": 0, "under": True, "text": "[SFX: zzz unheard of]"}]}]}))
            work = ROOT_SRC / "ep"
            try:
                e = build_timeline.Episode(project)
                self.assertEqual((e.missing(), e.new_music["bgm_001"]["waits"]), (3, True))
                with self.assertRaises(SystemExit):
                    e.save("bgm_001", str(Path(tmp) / "6.mp3"))
                with mock.patch.object(build_timeline, "ROOT", Path(tmp)):
                    e.save("vo_001", str(Path(tmp) / "2.mp3"))
                    (Path(tmp) / "projects").symlink_to(tmp)
                    e = build_timeline.Episode(project)
                    # Music is as long as the measured voice, plus room for the crossfade.
                    self.assertAlmostEqual(e.new_music["bgm_001"]["seconds"], 2.5, delta=0.6)
                    self.assertFalse(e.new_music["bgm_001"]["waits"])
            finally:
                shutil.rmtree(work, ignore_errors=True)

    def test_every_bus_hits_its_lane(self):
        with tempfile.TemporaryDirectory() as tmp:
            raw = Path(tmp) / "raw.mp3"
            for quiet in (-30, 0):
                noise = f"anoisesrc=c=pink:d=2:a=0.5:seed=1,volume={quiet}dB"
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", noise, str(raw)], check=True)
                for name, bus in BUSES.items():
                    out = Path(tmp) / f"{name}{quiet}.wav"
                    bus_copy(raw, out, name)
                    heard = listen(out)
                    self.assertLessEqual(heard["peak"], bus["ceiling"] + 0.1, name)
                    if heard["peak"] < bus["ceiling"] - 0.2 or name == "voice":
                        self.assertAlmostEqual(heard[bus["by"]], bus["level"], delta=0.6, msg=name)

    def test_panning_only_turns_the_far_side_down(self):
        with tempfile.TemporaryDirectory() as tmp:
            raw, out = Path(tmp) / "raw.mp3", Path(tmp) / "out.wav"
            subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "sine=d=1", str(raw)], check=True)
            bus_copy(raw, out, "primary", -0.35)
            left, right = (listen(out, f"pan=stereo|c0=c{c}|c1=c{c}")["peak"] for c in (0, 1))
        self.assertAlmostEqual(left - right, 3.74, delta=0.15)
        sound = {"id": "a", "at": 0, "text": "[SFX: x]"}
        check(sheet({**sound, "pan": 0.35}), CAST)
        for bad in ({**sound, "pan": 1}, {"id": "a", "text": "hi", "pan": 0.1}, {**sound, "at": -4}):
            with self.assertRaises(SystemExit):
                check(sheet(bad), CAST)

    def test_music_has_a_pocket_for_the_voice(self):
        with tempfile.TemporaryDirectory() as tmp:
            raw, out = Path(tmp) / "raw.mp3", Path(tmp) / "m.wav"
            subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "sine=f=2500:d=3:r=48000", str(raw)], check=True)
            pocket, _ = music_copies(raw, out, False)
            self.assertAlmostEqual(listen(out)["I"] - listen(pocket)["I"], 3.5, delta=0.2)

    def test_master(self):
        with tempfile.TemporaryDirectory() as tmp:
            raw, out = Path(tmp) / "raw.mp4", Path(tmp) / "out.mp4"
            subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "color=s=64x64:d=6", "-f", "lavfi", "-i",
                            "anoisesrc=c=pink:d=6:a=0.2:seed=1,volume=if(between(t\\,2\\,3)\\,0\\,1):eval=frame", "-c:a", "aac", str(raw)], check=True)
            loud, peak = master(raw, out)
            self.assertAlmostEqual(loud, -14, delta=0.5)
            self.assertLessEqual(peak, -1)
            log = subprocess.run(["ffmpeg", "-i", str(out), "-af", "silencedetect=n=-80dB:d=0.7", "-f", "null", "-"], capture_output=True, text=True).stderr
            self.assertIn("silence_start: 2.", log)  # a comedy silence stays silent

    def test_join(self):
        self.assertEqual(join_ranges([(100, 150), (0, 60), (300, 320)]), [[0, 150], [300, 320]])


if __name__ == "__main__":
    unittest.main()
