"""The mix desk: EQ, level and stereo place of every sound, baked into its render copy.

The targets come from .claude/skills/studio-sound-engineer/SKILL.md. Levels are measured on the
stereo sound after its EQ. A short sound is judged by its loudest 0.4 seconds, a voice, music
or room tone by its overall loudness. The ceiling is the highest sample.
"""
import array
import math
import re
import subprocess
import wave
from pathlib import Path

from sfx_library import duration_ms, fail

STEREO = "aresample=48000,aformat=channel_layouts=stereo"
# Holds back loud s and t sounds (5.8 to 8.5 kHz) and leaves everything else alone.
DEESS = ("acrossover=split=5800 8500:order=4th[low][ess][high];"
         "[ess]acompressor=threshold=0.04:ratio=4:attack=1:release=60[soft];[low][soft][high]amix=3:normalize=0")
BUSES = {
    # limit: how many dB the peaks may be pushed down so a quiet voice still reaches its level
    "voice": {"eq": "highpass=f=85,equalizer=f=3200:t=q:w=1:g=2", "after": DEESS, "level": -16, "by": "I", "ceiling": -3, "limit": 6},
    "primary": {"eq": "anull", "level": -11.5, "by": "M", "ceiling": -3},
    "foley": {"eq": "highpass=f=120,lowpass=f=8000", "level": -23, "by": "M", "ceiling": -18},
    "ambience": {"eq": "anull", "level": -40, "by": "I", "ceiling": -26},
}
# At volume 0.12 this is -29.4 LUFS under a voice, at 0.38 it's -19.4 with nobody talking.
MUSIC_LEVEL, MUSIC_LOUDEST = -11.0, -7.6
MUSIC_EQ = "highpass=f=60"
POCKET = "equalizer=f=2500:t=q:w=1.4:g=-3.5"  # the hole in the music the voice sits in
TUCK = -12       # an effect under a voice drops to foley level
STEP_ROOM = 3.5  # footsteps vary by 2.5 dB, close-ups add 1, and they still stay under the ceiling
MAX_PAN = 0.35
EDGE_DB = -45    # quieter than this at the ends of a clip is skipped, so gaps are exact
LOOP_FADE = 0.4  # seconds of a loop's end mixed into its start, so it has no seam


def ffmpeg(*args):
    run = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-y", *map(str, args)], capture_output=True, text=True)
    if run.returncode:
        fail(f"ffmpeg failed: {run.stderr[-600:]}")
    return run.stderr


def quiet_edges(log, seconds, shortest=0.02, slack=0.06):
    """Reads ffmpeg silencedetect output. Returns where the sound really starts and ends."""
    starts = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", log)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    head = ends[0] if starts and ends and starts[0] <= shortest else 0.0
    # A silence still open at the end, or one that closes there. An mp3 says it's up to
    # 2 frames (0.05s) longer than what it decodes to, so "there" needs some slack.
    open_end = len(starts) > len(ends) or (ends and ends[-1] >= seconds - slack)
    tail = starts[-1] if starts and open_end else seconds
    return (head, tail) if tail - head > shortest else (0.0, seconds)


def listen(path, chain="anull"):
    """Loudness overall (I), of the loudest 0.4s (M), highest sample (peak), and the ffmpeg log."""
    # Half a second of extra silence, so a very short sound can be measured too.
    log = ffmpeg("-i", path, "-af", f"silencedetect=n={EDGE_DB}dB:d=0.02,{STEREO},{chain},volumedetect,apad=pad_dur=0.5,ebur128", "-f", "null", "-")
    peak = float(re.search(r"max_volume: (-?[\d.]+|-inf) dB", log)[1])
    if math.isinf(peak):
        fail(f"{path} is silent")
    return {"I": float(re.findall(r"I:\s+(-?[\d.]+) LUFS", log)[-1]), "M": max(float(x) for x in re.findall(r" M:\s*(-?[\d.]+)", log)), "peak": peak, "log": log}


def stale(target, source):
    return not target.exists() or target.stat().st_mtime < max(source.stat().st_mtime, Path(__file__).stat().st_mtime)


def bus_copy(source, target, bus, pan=0.0):
    """
    Writes the finished copy of one clip. Returns its length in ms, the frames to skip at the
    front, the frames to play, and "room": how many dB it can still go up before its ceiling.
    """
    b, ms = BUSES[bus], duration_ms(source)
    heard = listen(source, b["eq"])
    gain = min(b["level"] - heard[b["by"]], b["ceiling"] - heard["peak"] + b.get("limit", 0))
    if stale(target, source):
        chain = [STEREO, b["eq"], f"volume={gain:.2f}dB", b.get("after", "anull")]
        if b.get("limit"):
            chain.append(f"alimiter=limit={10 ** (b['ceiling'] / 20):.4f}:level=false:latency=true")
        # Panning only turns the far side down, so nothing gets louder than its ceiling.
        chain.append(f"pan=stereo|c0={min(1, 1 - pan):.3f}*c0|c1={min(1, 1 + pan):.3f}*c1")
        target.parent.mkdir(parents=True, exist_ok=True)
        ffmpeg("-i", source, "-af", ",".join(chain), "-ar", "48000", "-c:a", "pcm_s16le", target)
    head, tail = quiet_edges(heard["log"], ms / 1000)
    if bus != "voice":
        tail = ms / 1000  # an effect keeps its tail, but its first sound must land on the contact frame
    trim = math.floor(head * 60)
    return {"ms": ms, "trim": trim, "frames": math.ceil(tail * 60) - trim, "room": round(max(0.0, b["ceiling"] - heard["peak"] - gain), 2)}


def seamless(pcm, fade=round(LOOP_FADE * 48000), step=800):
    """
    Stereo samples in, the same sound as a loop out: the last bit fades into the first bit,
    and the loop starts right after that first bit. The length is a whole number of video frames.
    """
    length = (len(pcm) // 2 - fade) // step * step
    if length <= fade:
        fail("this sound is too short to loop")
    loop = pcm[2 * fade:2 * (fade + length)]
    for i in range(fade):
        up, down = math.sin(i / fade * math.pi / 2), math.cos(i / fade * math.pi / 2)
        for c in (0, 1):
            k = 2 * (length - fade + i) + c
            loop[k] = max(-32768, min(32767, round(loop[k] * down + pcm[2 * i + c] * up)))
    return loop


def write_wav(source, target, chain, loop):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(source), "-af", chain, "-ac", "2", "-ar", "48000", "-f", "s16le", "-"], check=True, capture_output=True).stdout
    target.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(target), "wb") as out:
        out.setparams((2, 2, 48000, 0, "NONE", "none"))
        out.writeframes(seamless(array.array("h", raw)).tobytes() if loop else raw)


def music_copies(source, target, loop):
    """
    The music as it is, and a second copy with the voice pocket cut out. The player fades from
    one to the other while someone talks. Returns the pocket file and the level fix in dB.
    """
    heard, pocket = listen(source, MUSIC_EQ), target.with_name(f"{target.stem}-pocket.wav")
    wanted = min(MUSIC_LEVEL - heard["I"], MUSIC_LOUDEST - heard["M"])
    baked = min(wanted, -1 - heard["peak"])  # the file can't go over full scale, the player adds the rest
    if stale(target, source) or stale(pocket, source):
        head, tail = quiet_edges(heard["log"], duration_ms(source) / 1000)
        for file, eq in ((target, "anull"), (pocket, POCKET)):
            write_wav(source, file, f"atrim={head}:{tail},{STEREO},{MUSIC_EQ},volume={baked}dB,{eq}", loop)
    return pocket, round(wanted - baked, 2)


def tone_copy(source, target):
    """A room tone loop at its level."""
    b = BUSES["ambience"]
    heard = listen(source, b["eq"])
    if stale(target, source):
        write_wav(source, target, f"{STEREO},{b['eq']},volume={min(b['level'] - heard['I'], b['ceiling'] - heard['peak'])}dB", True)
