# hook motion breakdown (0:00 to 0:15)

measured on every source frame, then checked by eye on the moments listed here. per-frame numbers are in `data/video_XX_motion.json`, made by `scripts/analyze_motion.py`.

frame counts are in 24 fps frames (30 for `video_04`). for our 60 fps output, multiply a 24 fps count by 2.5. "px" is on the 1280x720 source, so x3 for 4k.

## the patterns that repeat

**1. settles are exponential, not generic ease-in-out.** each frame keeps a fixed share of the distance left.

| move | video | kept per 24 fps frame |
|---|---|---|
| camera pull-back at 3.8s | 01 | 0.84 |
| camera pull-back at 9.1s | 02 | 0.82 |
| the "1" lowering into frame at 8.6s | 03 | 0.86 |
| tumble slide at 0.3s | 05 | 0.82 |
| camera pull-back at 6.6s | 03 | 0.73 |

four of the five sit between 0.82 and 0.86. at 0.84 a move is 90% done in about 0.55s. the 0.73 one is a weaker fit because it eases in first.

**2. slow build, instant release.**
- `video_05` hammer swing: slow windup until 11.34s, impact pose and flash at 11.39s. those are neighbouring frames, with no in-between and no smear. the pose then holds about 7 frames (0.3s) while only the sparks and glow fade
- `video_02` line launch: the circle stretches at 7.0s, strains for about 1.1s, then the line shoots out at 8.17s at roughly 40 px per frame

**3. getting up has three parts: fold, rise, settle.**
- `video_01`: folds forward 8.17 to 8.55s, rises 8.55 to 8.84s (box height 114 to 235 px in 7 frames), sinks 4 px, holds
- `video_03`: leans in 4.84 to 5.0s, waits about 0.1s, rises 5.17 to 5.42s (194 to 304 px in 6 frames), then creeps up the last 4 px

the head leads and the feet stay planted.

**4. they stop moving a lot.** character holds inside the first 15s:
- `video_01`: 0.50s at 4.9s, 0.58s at 7.6s, 0.33s twice near 10s
- `video_03`: 1.4s at 7.1s while the "1" comes down, 0.67s at 10.1s, 0.75s at 11.0s
- `video_05`, the fight one: 1.13s at 1.9s

**5. drawing rate changes with energy.** share of frames with a new character drawing:

| video | new drawings | feel |
|---|---|---|
| 01 | 55% | calm acting, mix of every frame and every 2nd frame |
| 03 | 69% | calm, lots of tiny drift |
| 04 | 40% (30 fps) | almost all on every 2nd frame, so about 15 drawings a second |
| 05 | 83% | fight, nearly every frame |

`video_02` is left out because the character is only a dash on a line.

## video by video

**01, coding.** a blinking cursor alone for 3.5s, on a steady 0.5s on/off beat with a sound on each. the first character shows up at about 3.6s as the camera pulls back. no hard cuts in the hook.

**02, geometry.** a dot grows from nothing at 1.1s. one shape, being poked from inside, for 7 seconds. the character isn't visible until 8.17s. no hard cuts.

**03, math.** character on screen from frame 1, tiny, lying down. hard cut at 3.42s makes them 4.3x bigger. second cut at 8.55s, 2x bigger. the "1" gets a camera pull-back to make room for it.

**04, the original.** a stick figure gets drawn live, done by about 5s. it first moves on its own at 9.63s. going from drawing to alive is the hook. first move is a squash, 4 drawings on twos, then a hold.

**05, ultimate fight.** starts mid-action with the character coming out of the circle wall at 0.17s, lands, tumbles, stops by about 1.1s. the wide shot then holds over a second before anything else hits. cut to wide right after the hammer hit, at 11.68s. fastest on-screen move is 69 px in one frame at 10.26s.

## a flaw not to copy

`video_05`, 9.76 to 10.05s: the character is posed on every 2nd frame while the camera moves every frame. the character jitters about 25 px left and right against the screen. it looks like camera shake in the data but it isn't. at 60 fps this would be worse.

## what this can't tell you

- it covers the 15s hooks only, not the full videos
- it measures the whole character, not each joint
- camera motion is only measured for 01 and 05, and in 05 only when the camera is slow enough. fast moments in 05 are on-screen speed, camera included
- in `frames_hook/` and `frames_body/`, a frame can be off its listed time by up to half a sampling step (0.05s and 0.125s). use `frames_hook_full/` for timing
- nothing here shows what makes people watch. that needs retention data
