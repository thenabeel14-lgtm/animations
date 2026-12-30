# 06 voice and sfx design

tags: `[01]` to `[05]` measured from loudness data, `[own]` our choice, `[ext]` outside source. frames are 60 fps.

**all five stories have zero spoken words.** the only voice measured is a sponsor read at 201 words a minute `[01]`. so everything about narration here is ours. the voice explains, the picture tells. if a line repeats what we can see, cut the line.

## 1. voice

| part | words per minute |
|---|---|
| teaching | **165 to 180** |
| hype, chase lines | 185 to 200 |
| the one big line | 130 to 145 |

why not slower: a big edx study found faster teachers kept people watching longer, and slow ones under about 166 did worse `[ext]`. that's lectures, not animation, so watch our own retention.

- count it: `words / speaking seconds * 60`, pauses not counted
- voice covers **max 60%** of the runtime `[own]`
- first line starts by 0:02 if the hook uses voice, max 9 words
- **no words on top of the 3 biggest hits**

### sentence rhythm

- 5 to 12 words a sentence, hard max 16
- one idea per sentence
- pattern: short, short, longer, **punch** (1 to 4 words)
- end the sentence on the important word
- talk to "you". no "in this video", no "let's dive in", no "as you can see"
- say a number once, and round it. the exact one is on screen
- read it out loud. if you run out of breath, split it

## 2. silence

best tool in the references. numbers from `[01]`, all in frames:

| before | gap |
|---|---|
| joke or error | 21 to 27 |
| discovery | 51 to 75 |
| after the climax | 120 to 144 |

- `[04]` puts **silence on the thinking and sound on the doing**
- real silence is digital zero or room tone under -50 dB, not just quiet music
- at least 3 real gaps per minute while teaching `[own]`

### riser to silence to punch

the references mostly **don't** use risers, they use a drop. so the drop is the part that matters:

| step | frames |
|---|---|
| riser climbs `[own]` | 60 to 120 |
| hard stop, everything, music too | 21 to 27, or 60 to 90 for the climax |
| hit, on the contact frame | 1 |
| nothing new | 18+ |

- max **2 risers** per episode. the rest just get the gap
- the level before the biggest hit drops at least **12 dB** below the hit. `[03]` has 13, `[02]` has 17
- **the biggest picture gets the loudest sound.** `[02]` and `[03]` got this wrong, `[04]` got it right

## 3. sound effects

- sound starts on the **contact frame**. up to 2 frames late is ok, early never
- density: 1 to 2 hits a second while teaching, up to 2.5 in a mechanical rhythm `[01]` `[02]` `[04]`. in a wall of sound fewer small hits
- small separate sounds in calm parts, one thick bed in loud parts `[01]` `[02]` `[03]`

| motion | sound |
|---|---|
| under 1 m/s | cloth, soft creak |
| 1 to 5 m/s | step or tap, one per contact |
| over 5 m/s | whoosh. its loudest point is the frame of **top speed**, not the start |
| slide | loop. pitch and volume follow the speed, stops on the exact frame it stops |
| hit | 3 layers: click (0 to 30 ms), body (30 to 200 ms), tail. volume from impact speed |
| symbol lands | small tick, same pitch family all episode |
| number ticking | one tick per change, max 12 a second |

- double the impact speed = about **+6 dB** `[own]`
- same sound twice within 2s: change pitch by 1 to 5% with a seed, the player does it
- big stuff is low, small stuff is high
- one sound owned by the hero, one by the enemy `[own]`

## 4. mix

**`.claude/skills/studio-sound-engineer/SKILL.md` owns the mix.** load it before touching sound. where it differs from this file on levels, eq, ducking, panning or mastering, the skill wins. all of it is built in, don't rebuild it and don't mix by hand:

| where | does |
|---|---|
| `scripts/mix_bus.py` | eq, level and panning of every clip, baked into its render copy |
| `scripts/build_timeline.py` | bus per clip, room tone, early music, stinger timing |
| `audioMix.ts` + `AudioSyncTrack.tsx` | ducking, voice pocket, crossfades, silence, footsteps |
| `scripts/master.py` | the final pass |

**levels before mastering.** short sounds are measured by their loudest 0.4s, the rest by overall lufs. a ceiling is the highest sample, for music the loudest 0.4s

| layer | level | ceiling | library folder |
|---|---|---|---|
| voice | -16 | -3 | |
| big effects, stingers | -11.5 | -3 | `impacts` `whooshes` `ui_money` `comedy` |
| foley | -23 | -18 | `foley` |
| music under a voice, volume **0.12** | about -29.5 | -26 | |
| music alone, volume **0.38** | about -19.5 | -15 | |
| room tone | -40 | -26 | `ambience` |

- `gainDb` on a cue still works, but never past the ceiling
- big effects belong in the gaps, voice lines wait for them. one marked `"under": true` drops 12 dB by itself. a stinger drops when the next line starts
- music is down 7 frames before the first word and takes 21 to come back. gaps under 60 frames stay down, or it pumps
- while someone talks the music fades to a copy with a -3.5 dB hole at 2.5 kHz
- theme to theme is a **24 frame crossfade**. the new music starts **6 frames before the cut**
- an effect may start up to 8 frames before its scene: `"at": -6`. only for whooshes and pre-laps, a hit stays on its contact frame
- `"pan": -0.35` to `0.35` on effects only. voices, music and stingers stay in the middle
- **voices always play at 1.00x speed**
- steps: up to 5% speed and 2.5 dB off. pass the camera zoom with the contact frames and wide shots get quieter steps. the same effect again within 2s is varied too
- room tone plays under everything. `"ambience": "<library sound>"` on a scene changes it
- **before every punchline music and room tone are cut to exactly 0**, over 3 frames, then 0.3s of real silence. any line with a pause of 0.5s or more counts, so `[PAUSE: 0.8s]` does it by itself. `"music_track": "KEEP"` on the line turns it off, only for a pause that isn't a joke. it comes back in 15 frames
- a stinger `at end` starts 0.1s after the last word

**mastering, after every render.** `npm run render:4k` does it by itself. any other render: `python3 scripts/master.py renders/<file>.mp4`. it writes `<file>_master.mp4` at **-14 LUFS, -1 dBTP or lower** and fails if it can't. **only ever deliver the `_master` file**

- youtube turns loud videos down but doesn't turn quiet ones up, and it doesn't squash them `[ext]`. no official page was found for the -14
- check on a phone speaker and on mute

## 5. making the audio

**all elevenlabs audio is made with the elevenlabs mcp tools. never write a script that calls their api, and never ask for an api key.** `scripts/build_timeline.py` only measures and places finished files.

there are two mcp servers. use whichever one is live, they take the same values:

| | voice line | sound effect | music |
|---|---|---|---|
| signed-in connector `Elevenlabs MCP`, **the one we use** | `creative_generate_speech` | `creative_generate_in_flow`, `sfx` | `creative_generate_in_flow`, `music` |
| local `elevenlabs-mcp` from `.mcp.json`, only starts if `ELEVENLABS_API_KEY` is set | `text_to_speech` | `text_to_sound_effects` | `compose_music` |

### the audio director: every episode, in this order, without being asked

when an episode has a `plan.md`, do all of this on your own. don't wait for a prompt, don't ask which music or sounds to use.

**0. plan it.** give every part of the plan's `## music map` a mood and music, see "scoring" below. then `python3 scripts/plan_to_cues.py projects/<slug>/plan.md` makes `cues.json`. check the credits left. if the job doesn't fit, say so before spending

**1. voices first.** `python3 scripts/build_timeline.py projects/<slug> --todo` lists them. one text to speech call per line, one take. store each: `--save vo_001 "<link>"`. it measures them with ffprobe

**2. custom music.** run `--todo` again. it only lists music once every voice in those scenes is made, because the length comes from the real voices. make it at exactly the `duration_seconds` shown, then `--save bgm_001 "<link>"`

**3. sounds.** run `--todo` again. it lists only what the library doesn't have. see "sound library" below

**4. build and check.** `python3 scripts/build_timeline.py projects/<slug> --final` writes `timeline.json` and fails if anything is missing. **never render an episode that fails it**

add `--scenes b001,b002` to `--todo` for a small test. if a main download link is blocked, use the fallback link.

### sound library, `assets/sfx/` + `assets/sfx_library.json`

**look here before making any sound. never pay twice for the same one.**

- a cue like `[SFX: cricket chirp]` finds its sound by name or tag. the build does this by itself
- not found? run `python3 scripts/sfx_library.py find "police whistle"` and look at what's similar. if one fits, reuse it: `sfx_library.py tag <name> "police whistle"`
- only if nothing fits, make it with the mcp sound tool, then store it right away:
  `python3 scripts/sfx_library.py add comedy/cricket_chirp "<link>" --prompt "..." --tags "crickets"`
- `add` refuses a sound that looks like one we have. `--new` only if it really sounds different
- categories: `foley`, `impacts`, `whooshes`, `ui_money`, `comedy`, `ambience`
- names say what it is: `footstep_run_sneaker`, not `sound_12`. one sound per file, nothing baked together
- never edit `sfx_library.json` by hand. `sfx_library.py check` runs with `npm test`

**footsteps:** the library holds **one single step**. a cue with `"steps": "hero"` plays it on every frame that character's foot lands. pass the real contacts: `<AudioSyncTrack strides={{ "<scene>/hero": footfalls(...) }} />`. never place steps by hand and never use a recorded loop of walking. each step gets its own speed (1 to 5% off) and volume (2.5 dB at most), left and right lean opposite ways

### scoring: signature themes + custom tracks

| `music_track` | moods it may play under |
|---|---|
| `max_capers` | playful, smug, cheerful |
| `gizmo_lab` | curious, nerdy |
| `heist_sneak` | sneaky, tempting |
| `danger_panic` | panic, chase |
| `dark_horror` | scary, doom |
| `epic_payoff` | triumphant |
| `bgm:<name>` | any other mood: sad, courtroom, arcade, casino, countdown... |
| `SILENCE` | anything |

- signature themes for the beats that come back every episode. that's how people recognise the show
- **custom track** when a scene is a genre parody, a montage or a special place, and a normal theme would feel flat
- a mood no theme fits, for **more than 12 seconds**, always gets a custom track. shorter: custom or `SILENCE`
- never put an upbeat theme on a sad or tense beat. the build stops if the mood and the theme don't match. **don't relabel a mood to get past it**
- a custom track belongs to one stretch of one episode. never use it again somewhere else, the build stops that too
- custom music costs about 15 credits a second

- **never repeat a call because it's slow, it charges again.** wait and check the status. if it says busy, stop and try later
- with the connector, stability and style go in `model_parameters`: `{"voice_settings": {"stability": 0.9, "style": 0}}`
- voices, `stability` and `style` live in `assets/audio_cast_config.json`. change them only there. a changed voice puts all its lines back on the todo list
- only `eleven_multilingual_v2` takes `style`. v3 and v4 ignore it and use tags like `[whispering]`
- pauses from tags aren't frame exact. all gaps are made in the timeline, not in the voice
- write numbers as words: "nine point eight metres per second squared"
- a clip is found by its content in `audio/manifest.json`, so adding one line costs one clip, not a full redo
- free plan audio can't be used in a monetized video

effects: 0.5 to 30s. `prompt_influence` default is 0.3, use 0.5 to 0.7 for exact hits. loop only for steady beds `[ext]`

prompt shape: `source, material, action, size, space, what to leave out`
example: `heavy stone block hits concrete floor, one short low thud, dry room, no music, no echo`

stingers: `record_scratch`, `sad_trombone`, `victory_fanfare`. max one a minute. reuse these files, don't make new ones per episode.

### cue sheet, `projects/<slug>/cues.json`

```json
{
  "fps": 60, "gapFrames": 9, "wpm": 190,
  "custom_music": { "sad_violin": "melodramatic solo violin, slow, instrumental" },
  "scenes": [
    { "id": "b001", "frames": 330, "mood": "playful", "music_track": "max_capers", "stinger": { "name": "sad_trombone", "at": "end" }, "cues": [
      { "id": "v1", "speaker": "Max", "text": "it's vintage." },
      { "id": "v2", "speaker": "Tank", "text": "[PAUSE: 0.8s] it was warm air." },
      { "id": "f1", "at": 0, "text": "[SFX: running footsteps]", "steps": "hero" },
      { "id": "s1", "at": 172, "text": "[SFX: body hits concrete wall, one dull thud, dry, no music]", "seconds": 0.8, "gainDb": 4 }
    ] }
  ]
}
```

- **exact gaps:** start a line with `[PAUSE: 0.8s]` or `[TIGHT CUT: 0.05s]`. it's silence on the timeline and never goes to the voice. without a tag the gap is `gapFrames`
- a line with no `at` plays right after the line before it. no `speaker` means narrator
- a scene with no `music_track` or `mood` keeps the last one. `SILENCE` on a scene mutes all of it. on a line it mutes from 0.35s before the line until it's said
- `stinger` can be just a name, then it plays on the scene's first frame. `"at"` takes a frame or `"end"`, right after the last word
- `"under": true` on an effect lets voices play over it. never use it on the 3 biggest hits
- `at` counts from the start of the scene
- an effect stays on its frame, always. a voice line waits until nothing else plays
- a scene gets longer when its sound doesn't fit
- the script prints every line it moved. a moved line means the script is too tight, fix the words

## reject the mix if

- [ ] a sound starts before its contact
- [ ] a word sits on one of the 3 biggest hits
- [ ] the loudest peak isn't on the biggest picture
- [ ] there's no real silence in the first minute
- [ ] `build_timeline.py --final` fails
- [ ] the file wasn't mastered, or `master.py` failed
- [ ] a theme plays under a mood it doesn't fit
- [ ] any voice line only repeats what's on screen
