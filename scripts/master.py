#!/usr/bin/env python3
"""The last step after every render: masters the sound of a video for YouTube.

  python3 scripts/master.py renders/output_4k60.mp4          writes renders/output_4k60_master.mp4

A light compressor, then a limiter, then loudnorm as one plain volume change, so quiet jokes stay
quiet. The picture is copied untouched. The finished file is measured again, and the script fails
unless it's -14 LUFS (0.5 either way) with true peaks at or under -1 dBTP.
"""
import argparse
import re
from pathlib import Path

from mix_bus import ffmpeg
from sfx_library import fail

LOUDNESS, PEAK = -14.0, -1.0
SQUEEZE = "aresample=48000,acompressor=threshold=-16dB:ratio=2:attack=20:release=250:knee=6"


def heard(path, chain="anull"):
    log = ffmpeg("-i", path, "-vn", "-af", f"{chain},ebur128=peak=true", "-f", "null", "-")
    end = log[log.rindex("Summary:"):]
    return [float(re.search(rf"{name}:\s+(-?[\d.]+|-inf) ", end)[1]) for name in ("I", "Peak", "LRA")]


def master(source, target):
    first = heard(source, SQUEEZE)[0]
    if first <= -70:
        fail(f"{source} has no sound")
    gain = LOUDNESS - first
    # AAC can push peaks up a little, so if the finished file is over, go again with a lower limit.
    for ceiling in (-1.5, -2.0, -2.5, -3.0):
        for _ in range(3):  # the limiter takes some loudness away, give it back
            chain = (f"{SQUEEZE},volume={gain:.2f}dB,aresample=192000,alimiter=limit={10 ** (ceiling / 20):.4f}:level=false:latency=true"
                     ":attack=2:release=80,aresample=48000")
            loud, peak, spread = heard(source, chain)
            if abs(loud - LOUDNESS) < 0.1:
                break
            gain += LOUDNESS - loud
        # With these numbers given, loudnorm is one steady volume change and doesn't pump.
        last = (f"loudnorm=I={LOUDNESS}:TP={PEAK}:LRA=50:linear=true:print_format=json:measured_I={loud}:measured_TP={peak}"
                f":measured_LRA={spread}:measured_thresh={loud - 10:.1f}")
        log = ffmpeg("-i", source, "-map", "0:v?", "-map", "0:a:0", "-c:v", "copy", "-af", f"{chain},{last}",
                     "-ar", "48000", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", target)
        loud, peak, _ = heard(target)
        if '"linear"' in log and abs(loud - LOUDNESS) <= 0.5 and peak <= PEAK:
            return loud, peak
    target.unlink()
    fail(f"couldn't reach {LOUDNESS} LUFS under {PEAK} dBTP, got {loud} LUFS and {peak} dBTP. the mix is probably almost silent or one hit is far too loud")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("video", type=Path)
    source = parser.parse_args().video
    if not source.exists():
        fail(f"no file at {source}")
    out = source.with_name(f"{source.stem}_master.mp4")
    loud, peak = master(source, out)
    print(f"{out}: {loud} LUFS, peak {peak} dBTP")
