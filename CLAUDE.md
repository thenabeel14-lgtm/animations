# animation studio

4k 60 fps stick figure videos that teach physics through story. the look, characters and stories are our own.

## the rules are not optional

there are 7 rule files. **read all 7 in full before planning, scripting, storyboarding, coding, making audio for or rendering any video, even a 5 second test.** they load by themselves at the start of a claude code session. if one isn't in your context (long session, subagent, other tool), open it and read it.

| file | owns |
|---|---|
| `.claude/rules/01-storytelling-and-retention.md` | hook, gaps, order of picture and maths, resets, ending. **top priority** |
| `.claude/rules/02-camera-movements-and-angles.md` | shot sizes, angles, follow, zooms, shake, safe zones |
| `.claude/rules/03-motion-speed-and-smoothness.md` | timing, easing, joints, holds, face |
| `.claude/rules/04-studio-polish-and-visuals.md` | lines, light, blur, flashes, colour, equations |
| `.claude/rules/05-physics-and-environment-fx.md` | real numbers, matter-js, particles, force arrows |
| `.claude/rules/06-voice-and-sfx-design.md` | voice, silence, effects, mix, cue sheet |
| `.claude/rules/07-character-cast-bible.md` | the 6 locked characters: colours, sizes, faces, personality |

### story scripts use the skill

**before writing any story, episode script, outline or beat sheet, load `.claude/skills/high-retention-storyteller/SKILL.md`.** it owns the hook, story structure, banter and output format for finance and wealth episodes. where it differs from 01 on those, the skill wins. everything else in the 7 rule files still applies, above all right numbers (05) and the locked cast (07).

### sound uses the skill

**before planning, making, mixing or rendering any sound, load `.claude/skills/studio-sound-engineer/SKILL.md`.** it owns levels, eq, ducking, panning and mastering, and wins over 06 on those. how it's built is in 06, section 4.

### the cast is locked

**every video uses only the 6 approved rigs in `renderer/src/engine/cast/`: max, gizmo, maya, tank, zippy, bolt.** no other characters, no changed colours, outfits or proportions, no redrawn or simplified versions. the old plain hero in `StudioCharacterRig.tsx` is for the engine demo only. any change needs the user's clear yes first, the steps are in 07.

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
| render | stills looked at, video checked, sound checked on contact frames, cast matches 07 | all 7 |

- at each gate go through the "reject if" list at the end of the matching files. fix every fail
- a rule may be broken **on purpose** only. say which one and why, in the reply and in the episode notes
- finish every video task with a short report: passed, broken on purpose, **not checked**. never say a rule passed if you didn't check it
- look at real frames before saying a shot works. code that runs isn't a shot that works

### where the numbers come from

rules carry tags. `[01]` to `[05]` were measured in `reference-analysis/`, `[test]` in our own setup, `[ext]` is an outside source, `[own]` is our choice with no proof yet. don't call an `[own]` number proven. when our own retention data shows a rule is wrong, tell the user and suggest the change.

## what exists right now

**the engine, `renderer/src/engine/`.** use it, don't rebuild it.

| file | gives you |
|---|---|
| `DeterministicPhysicsWorld.ts` | bodies, ramps, pendulums, throws, drag, exact friction, forces in newtons, contact events. `snapshot(frame)` works in any order |
| `rigPose.ts` + `StudioCharacterRig.tsx` | poses, ik, planted feet, faces. svg rig by default, rive if a `.riv` is in `assets/rigs/` |
| `cast/` | the 6 locked characters, one rig file each, same props. see 07 |
| `cameraTrack.ts` + `VirtualCamera2D.tsx` | follow, zoom, tilt, shake, `findSlot` for text that never covers the action |
| `ParallaxStage25D.tsx` | 4 layers, floor, boxes, blur on the layers behind and in front in a close-up |
| `particles.ts` + `EnvironmentFXLayer.tsx` | shadows, dust, sparks, rings, wind |
| `VectorAndFormulaHUD.tsx` | live arrows, dotted paths, equations |
| `StudioPostProcessing.tsx` | motion blur, grain, vignette |
| `audioMix.ts` + `AudioSyncTrack.tsx` | plays `timeline.json`: voices, effects, stingers, footsteps on the rig's contacts, room tone, looping themes and custom music, with ducking, a voice pocket, crossfades and silence |
| `theme.ts` | the only place for colours |

- `src/demo/` + `projects/engine-demo/`: three short shots that use every module. it's a test of the engine, **not an episode**, so it has no story, hook or ending
- `CastBiblePreview` is the approved cast sheet. `assets/rigs/cast_preview.html` is the same with controls
- `cast/motion.ts` moves the cast: pose blends, a run with planted feet, hand positions. the old brake and slam poses in `rigPose.ts` still only drive the old hero
- `StickmanPhysics` is the old test scene. breaks the rules, don't copy it
- engine limits: friction acts at the centre of a body, so blocks don't tip from it. a body under a stack doesn't feel the extra weight in its friction. a rolling ball is treated as a solid cylinder. no ragdoll yet
- rive mode was tested with one sample file, not with a character of ours
- the 6 themes, 3 stingers and the first library sounds are real elevenlabs files. 7 voice lines exist, all in the demo. no custom track yet
- `reference-analysis/`: 5 audits. 05 is a slice of 03, so don't count it as extra proof

## where we stopped (30 dec 2026)

- ep01 is written and planned in `projects/ep01/plan.md`. the full episode isn't voiced or animated yet
- `projects/ep01_demo30s/` is a 30 second test of its opening, scenes in `renderer/src/scenes/ep01_demo30s/`, composition `Ep01Demo30s`. the picture is done. 4 of max's lines and 13 sounds still have to be made (`--todo` lists them), then `--final`, both renders and mastering
- **next step, waiting for the user's yes:** voice the cold open, about 176 credits, and send a mastered mix to listen to
- making all of ep01 still needs 226 voice lines, 2 custom tracks and about 122 sounds, roughly 7,800 elevenlabs credits. about 6,000 were left this month on the free plan, which doesn't allow commercial use
- not checked yet: the de-esser on real voices (listen to max and zippy), and if a music cut before all 58 punchlines feels choppy. `KEEP` on a line stops its cut
- one room tone test render froze, cause unknown. if a render sits still, restart it
- the storyteller skill's example "apr doubles every month" is wrong maths. don't use it as a fact
- update or remove this part when it's no longer true

## commands

run from `renderer/`:

- `npm run typecheck`
- `npm test` for physics, joints, camera, effects, the cast lock and audio timing. **run it after every engine change**
- `npm run studio` to preview
- `npm run cast:board` and `npm run cast:page` for the cast sheet
- `npm run render:4k` for `MainVideo`. goes to `renders/`
- `npm run still` and `npm run render` are for the old test scene

sound, from the repo root:

- **voices, effects and music are made with the elevenlabs mcp tools, never with api scripts or an api key**
- **the audio director runs by itself on every episode, nobody has to ask for it.** full steps in rule 06, section 5:
  1. all voices first, stored as `projects/<slug>/audio/vo_XXX.mp3` and measured
  2. custom music for every scene whose mood no signature theme fits, as `bgm_XXX.mp3`, made to the measured length
  3. every sound comes from `assets/sfx_library.json` first. only make what's missing, and add it to the library right away
  4. `build_timeline.py --final` has to pass before any render
  5. every render is mastered to -14 LUFS with `scripts/master.py`. `npm run render:4k` does it by itself. only deliver the `_master` file
- `python3 scripts/plan_to_cues.py projects/<slug>/plan.md` turns a beat sheet into `cues.json`
- `python3 scripts/build_timeline.py projects/<slug>` measures the clips and writes `timeline.json`. `--todo` shows the next clips to make, `--save` stores one. never edit `timeline.json` by hand
- `scripts/mix_bus.py` gives every clip its eq, level and panning during the build. don't mix by hand
- `python3 scripts/sfx_library.py find|add|tag|check` is the shared sound library
- run the build once on a fresh clone before rendering, it makes the render copies of the audio
- the 7 voices are in `assets/audio_cast_config.json`, the show's music is in `assets/music/`, shared sounds in `assets/sfx/`

fresh machine: `bash scripts/setup_env.sh`

## git

- never commit `.venv/`, `raw-refs/`, renders, `.env`, api keys
- docs are lowercase, short and plain
- never copy characters, scenes, audio or the colour plus topic combo from the reference videos
