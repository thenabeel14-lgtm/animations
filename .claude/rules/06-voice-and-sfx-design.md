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
- same sound twice within 2s: change pitch by 3 to 6% with a seed
- big stuff is low, small stuff is high
- one sound owned by the hero, one by the enemy `[own]`

## 4. mix

| layer | level against the voice `[own]` |
|---|---|
| voice | 0, the reference |
| big hits | +3 to +6, never over a word |
| small effects | -8 to -12 |
| music, no voice | volume **0.38** |
| **music under voice** | volume **0.12** |

`renderer/src/engine/audioMix.ts` does all of this, don't rebuild it:

- every theme is first matched to -16 LUFS, so 0.38 and 0.12 mean the same for all of them
- music is down 9 frames before the first word and takes 30 to come back up
- gaps under 60 frames between lines: stay down, or it pumps. a 0.8s joke pause is 48, so music stays low through it
- theme to theme is a **15 frame crossfade**
- **before every punchline the music is cut 0.3s early.** any line with a pause of 0.5s or more counts as one, so `[PAUSE: 0.8s]` does it by itself. `"music_track": "KEEP"` on the line turns it off, only for a pause that isn't a joke
- a cut drops music to exactly 0 in **3 frames**, and it comes back in 15
- duck music and beds only. never duck hits, just move them off the words
- final: about **-14 LUFS**, peaks under **-1 dBTP**. that's what most mixing guides say for youtube `[ext]`, no official page was found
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

**footsteps:** the library holds **one single step**. a cue with `"steps": "hero"` plays it on every frame that character's foot lands. pass the real contacts: `<AudioSyncTrack strides={{ "<scene>/hero": footfalls(...) }} />`. never place steps by hand and never use a recorded loop of walking. each step gets its own speed (1 to 4% off) and volume, left and right lean opposite ways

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
- a scene with no `music_track` or `mood` keeps the last one. `SILENCE` on a scene mutes all of it. on a line it mutes from 0.3s before the line until it's said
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
- [ ] a theme plays under a mood it doesn't fit
- [ ] any voice line only repeats what's on screen
