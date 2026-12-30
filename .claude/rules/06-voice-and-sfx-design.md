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
| music, no voice | -8 |
| **music under voice** | **duck by 12 dB** |

ducking: music volume times **0.251** (that's -12 dB)

```ts
// f = frame, vo = [startFrame, endFrame][]. pure function, so it renders the same in any order.
const duck = (f: number, vo: [number, number][]) => {
  const amount = Math.max(0, ...vo.map(([a, b]) =>
    f < a ? 1 - (a - f) / 9 : f > b ? 1 - (f - b) / 30 : 1));
  return 10 ** ((-12 * amount) / 20);
};
```

- down in 9 frames, starting **before** the first word. back up in 30
- gaps under 45 frames between lines: stay down, or it pumps. join those ranges first
- duck music and beds only. never duck hits, just move them off the words
- final: about **-14 LUFS**, peaks under **-1 dBTP**. that's what most mixing guides say for youtube `[ext]`, no official page was found
- check on a phone speaker and on mute

## 5. elevenlabs format

check their docs before generating, models and tags change `[ext]`.

- **v3 and v4 don't take `<break>` tags.** use tags like `[pause]`, `[short pause]`, `[long pause]`, plus punctuation and line breaks
- older models: `<break time="0.4s" />`, up to 3s. too many makes the voice unstable
- pauses from tags aren't frame exact. **generate line by line and place the gaps in the timeline.** all gaps in section 2 are made there, not in the voice
- write numbers as words: "nine point eight metres per second squared"
- one voice and one settings block per speaker, saved per episode
- get timestamps with the audio. captions and mouth moves read from them
- api key comes from the environment. **never in a file or commit**

effects: length 0.5 to 30s, leave it out to let it pick. `prompt_influence` default is 0.3, use 0.5 to 0.7 for exact hits. `loop: true` only for steady beds `[ext]`

prompt shape: `source, material, action, size, space, what to leave out`
example: `heavy stone block hits concrete floor, one short low thud, dry room, no music, no echo`

### cue sheet

one per episode, `projects/<episode>/timeline.json`. `scripts/generate_audio.py` turns it into sound files and `timeline.built.json`, which the video reads.

```json
{
  "episode": "no-grip", "fps": 60,
  "voice": { "voiceId": "...", "modelId": "eleven_v3", "settings": { "stability": 0.5 } },
  "music": { "src": "audio/no-grip/music.mp3", "gainDb": -8 },
  "scenes": [
    { "id": "slip", "frames": 330, "cues": [
      { "id": "v01", "at": 20, "text": "no grip. [short pause] no control.", "wpm": 170 },
      { "id": "s01", "at": 172, "text": "[SFX: body hits concrete wall, one dull thud, dry, no music]", "seconds": 0.8, "gainDb": 4 }
    ] }
  ]
}
```

- **several speakers:** add `"voices": { "max": { "voiceId": "..." }, ... }` and put `"speaker": "max"` on each cue. a speaker uses the shared `voice` block for anything it doesn't set
- **exact gaps:** start a line with `[PAUSE: 0.8s]` or `[TIGHT CUT: 0.05s]`. it's silence on the timeline and never goes to the voice. without a tag the gap is `gapFrames`, 6 if you don't set it
- a line with no `at` plays right after the line before it
- `"under": true` on an effect lets voices play over it. never use it on the 3 biggest hits
- the silence elevenlabs leaves around a line is cut off, so gaps are exact
- `at` counts from the start of the scene
- an effect stays on its frame, always. a voice line waits until nothing else plays
- a scene gets longer when its sound doesn't fit
- `"loop": true` marks a bed that voice may play over
- the script prints every line it moved. a moved line means the script is too tight, fix the words

## reject the mix if

- [ ] a sound starts before its contact
- [ ] a word sits on one of the 3 biggest hits
- [ ] the loudest peak isn't on the biggest picture
- [ ] there's no real silence in the first minute
- [ ] any voice line only repeats what's on screen
