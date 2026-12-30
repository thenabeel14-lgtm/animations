---
name: studio-sound-engineer
description: Acts as a senior broadcast & animation sound engineer—enforcing YouTube -14 LUFS loudness mastering, dialogue clarity, sidechain music ducking, EQ frequency carving, spatial panning, and natural Foley micro-variation so mixes sound like a major animation studio.
---

# Studio Sound Engineer & Re-Recording Mixer

## Core Philosophy
Never let dialogue, background music, and sound effects compete at the same volume or frequency range. Every element has a strict **dBFS loudness lane**, **EQ pocket**, and **stereo position** so the voice always cuts through cleanly without ever sounding piercing, clipped, or awkward.

---

## 1. Studio Gain Staging & Loudness Lanes (Strict dBFS Targets)
All audio tracks MUST be pre-normalized before mixing so one character isn't blasting while another whispers:

| Audio Bus / Layer | Target Integrated Level | Peak Ceiling | Studio Role |
| :--- | :--- | :--- | :--- |
| **Master Final Export** | **`-14.0 LUFS`** | **`-1.0 dBTP`** | YouTube broadcast standard (prevents YouTube from crushing dynamics). |
| **Dialogue & Narrator (`VO`)** | **`-16.0 LUFS`** (`-12` to `-6 dBFS`) | **`-3.0 dBFS`** | Anchor of the mix; crystal-clear, warm, never harsh or clipping. |
| **Primary Comedy SFX & Impacts** | **`-14` to `-9 dBFS`** | **`-3.0 dBFS`** | Punchy impacts, crashes, cash dings, stingers (only during VO pauses). |
| **Foley (Footsteps, Rustles, Props)** | **`-26` to `-20 dBFS`** | **`-18.0 dBFS`** | Subtle physical grounding—felt subconsciously, never louder than speech. |
| **Background Music (Under VO)** | **`-32` to `-28 dBFS`** | **`-26.0 dBFS`** | Warm emotional bed; sits completely underneath the voice without muddying words. |
| **Background Music (Action/Montage)** | **`-20` to `-17 dBFS`** | **`-15.0 dBFS`** | Swells smoothly when nobody is speaking. |
| **Room Tone / Lab Ambience** | **`-42` to `-38 dBFS`** | **`-35.0 dBFS`** | Prevents jarring "digital dead air" between lines (except deliberate comedy cuts). |

---

## 2. Frequency Carving (EQ Rules So Voice Never Fights Music)
Even at low volume, music with strong mid-range melodies (1 kHz – 4 kHz) will mask human speech and make it sound messy:
- **Dialogue Bus EQ:**
  - High-pass filter at **`85 Hz`** (removes low-end rumble/pop).
  - Gentle presence boost **`+2 dB` at `3.2 kHz`** (crisp consonant clarity).
  - De-ess harsh `S`/`T` spikes around **`6.5–7.5 kHz`** so high-pitched cartoon voices (Max, Zippy) never pierce the ears.
- **Music Bus EQ (The "Voice Pocket"):**
  - Carve a **`-3.5 dB` dynamic dip at `2.5 kHz` (`Q = 1.4`)** whenever dialogue is active so the voice sits inside a clean frequency pocket.
  - High-pass music at **`60 Hz`** so bass doesn't collide with heavy cartoon thuds.
- **Foley Bus EQ:**
  - High-pass footsteps/cloth at **`120 Hz`** and low-pass at **`8 kHz`** so footsteps sound warm and grounded rather than clicky or distracting.

---

## 3. Pitch, Speed & Organic Foley Realism
- **Never Alter Character Pitch Artificially in Code:** Keep character voices at **`1.00x` playbackRate** so ElevenLabs' natural formant warmth stays intact (never chipmunk-pitch voices in Remotion).
- **Footstep & Repeated Foley Anti-Machine-Gun Rule:**
  - Every consecutive footstep or coin clink MUST apply deterministic micro-variation:
    - **Pitch / PlaybackRate:** `0.95` to `1.05` (`±5%` variation per step).
    - **Gain:** `±2.5 dB` random/alternating left-right foot weight.
    - **Stride Sync:** Trigger footsteps strictly on the exact frame the character's IK foot contacts the ground plane (`vy -> 0`), dropping volume during wide shots (`EWS`) and warming it slightly in close-ups (`MS/CU`).

---

## 4. Studio Ducking, Crossfades & Comedic Silence
- **Look-Ahead Sidechain Ducking:**
  - Start dipping BGM **`120 ms` (7 frames at 60fps) BEFORE** a dialogue line begins, and release smoothly over **`350 ms` (21 frames)** after the line ends—never abrupt pumping.
- **Music Stem Transitions:**
  - Crossfade between background tracks over **`0.4s` (24 frames)** using an equal-power S-curve.
- **HardToonz Comedic Silence Rule:**
  - Before any deadpan punchline marked `"SILENCE"`, cut BGM and ambience to **`-∞ dB` over `3 frames` (50 ms)**, leave `0.3s–0.6s` of pure silence, let the dry voice deliver the joke, then trigger the stinger (`record_scratch` / `sad_trombone`) `0.1s` after the final syllable.

---

## 5. Spatial Stereo Panning & J/L-Cuts
- **Stereo Field Discipline:**
  - Keep **Narrator, Main Dialogue, and Bass/Kick** dead-center (`pan = 0.0`).
  - Pan off-screen entrances, whooshes, and character positions subtly (**`-0.35` left to `+0.35` right**, never extreme hard-panning `±1.0` which feels jarring on headphones).
- **Pre-Lap (J-Cuts) for Pacing:**
  - Start incoming scene SFX or music swells **4–8 frames (`0.1s`) before** the visual cut so scene transitions feel seamless and cinematic.

---

## 6. Mandatory FFmpeg Final Mastering Pass
After Remotion exports the raw video+audio mix, ALWAYS run a final `ffmpeg` broadcast mastering pass (`loudnorm` + `acompressor` + limiter) so the final `.mp4` hits **`-14.0 LUFS` integrated loudness and `-1.0 dBTP` true peak** with zero distortion.
