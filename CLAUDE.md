# animation studio

4k 60 fps stick figure videos that teach physics through story. the look, characters and stories are our own.

## the rules are not optional

there are 6 rule files. **read all 6 in full before planning, scripting, storyboarding, coding, making audio for or rendering any video, even a 5 second test.** they load by themselves at the start of a claude code session. if one isn't in your context (long session, subagent, other tool), open it and read it.

| file | owns |
|---|---|
| `.claude/rules/01-storytelling-and-retention.md` | hook, gaps, order of picture and maths, resets, ending. **top priority** |
| `.claude/rules/02-camera-movements-and-angles.md` | shot sizes, angles, follow, zooms, shake, safe zones |
| `.claude/rules/03-motion-speed-and-smoothness.md` | timing, easing, joints, holds, face |
| `.claude/rules/04-studio-polish-and-visuals.md` | lines, light, blur, flashes, colour, equations |
| `.claude/rules/05-physics-and-environment-fx.md` | real numbers, matter-js, particles, force arrows |
| `.claude/rules/06-voice-and-sfx-design.md` | voice, silence, effects, mix, cue sheet |

### when rules fight

1. what the user asks for right now
2. safety: flash limit in 04, secrets out of git
3. true physics: numbers on screen are right (05)
4. 01
5. the other files. the file that owns the topic wins

### enforce it

every step has a gate. don't start the next one until it passes.

| step | must exist | check |
|---|---|---|
| plan | one line premise, the one lesson, hook template A to D, win condition | 01 |
| script | reset table, set-up and payoff list, cue sheet draft | 01, 06 |
| storyboard | 0.1s grid for the first 3s, shot size and reason per shot | 01, 02 |
| code | motion, physics and camera as pure functions of the frame | 02 to 05 |
| render | stills looked at, video checked, sound checked on contact frames | all 6 |

- at each gate go through the "reject if" list at the end of the matching files. fix every fail
- a rule may be broken **on purpose** only. say which one and why, in the reply and in the episode notes
- finish every video task with a short report: passed, broken on purpose, **not checked**. never say a rule passed if you didn't check it
- look at real frames before saying a shot works. code that runs isn't a shot that works

### where the numbers come from

rules carry tags. `[01]` to `[05]` were measured in `reference-analysis/`, `[test]` in our own setup, `[ext]` is an outside source, `[own]` is our choice with no proof yet. don't call an `[own]` number proven. when our own retention data shows a rule is wrong, tell the user and suggest the change.

## what exists right now

- `renderer/`: remotion 4, react, matter-js, katex. one 4s test scene, `StickmanPhysics`
- the scene is older than these rules and **breaks several**: plain lines, no shadow, no camera, gravity of about 5.9 m/s². don't copy it as a style example. `simulate.ts` is the right pattern for deterministic physics
- not built yet: camera rig, ik, face, tapered limbs, particles, force arrows, audio. if a shot needs one, build it or say it's missing. don't fake it quietly
- `reference-analysis/`: 5 audits. 05 is a slice of 03, so don't count it as extra proof

## commands

run from `renderer/`:

- `npm run typecheck`
- `npm run still` for one frame
- `npm run render` for the video. goes to `renders/`
- `npm run studio` to preview

fresh machine: `bash scripts/setup_env.sh`

## git

- never commit `.venv/`, `raw-refs/`, renders, api keys
- docs are lowercase, short and plain
- never copy characters, scenes, audio or the colour plus topic combo from the reference videos
