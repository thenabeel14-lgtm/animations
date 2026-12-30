# video 04 full audit: Animator vs. Animation, the original (Alan Becker)

source: 960x720 (4:3), 30 fps file, 2:01.4 long. story runs 0:00 to 1:56.8, then two text cards. no sponsor.

## how this was checked

- every extracted frame was viewed in order: 150 hook frames (10 fps) and 426 body frames (4 fps), 576 total, 40 per batch
- cuts, still parts and shake were then measured on all 3,642 source frames
- times in the camera, shake and cut tables are frame accurate. other body times come from the 4 fps frames, so they can be off by about 0.13s
- file frames are 30 fps. **x2 for our 60 fps**. pixels are on 720p. **x3 for 4k**
- sound was measured from loudness data, not listened to

**where the brief and the video don't match**

| the brief expected | what is really there |
|---|---|
| 8 sections | it lists 7. all 7 are below |
| spoken words in the hook | none. one **typed** word does the job: `victim` |
| math or physics concept | none. this is a pure fight |
| equations, force vectors, speedometers | none |
| parallax, rim light, glow, depth of field | none. flat drawings on a flat desktop |
| zooms and camera angles | no zoom at all, no angles. only sliding |
| foot dust, sweat, rain | none |

one more thing: this shows **what** the video does. it can't prove **why** people watch. that needs retention data.

---

### 1. MASTER STORYTELLING & RETENTION ARCHITECTURE (TOP PRIORITY)

**the story in one line:** an animator draws a stick figure, names it "victim", it comes alive and uses the drawing program as a weapon against them, wins ground, gets backup, then loses to a dialog box.

#### 0:00 to 0:10 hook anatomy

| time | what happens | job |
|---|---|---|
| 0.0 | a brush dot is already moving in from the left | motion on frame 1 |
| 1.5 to 5.1 | head, body, arms, legs, one stroke at a time | you guess the drawing before it's done |
| 5.9 to 7.0 | right click, "convert to symbol" | real program, feels like a screen recording |
| 7.0 to 8.3 | types `v`, `vi`, `vic`, `vict`, `victi`, **`victim`** | the whole premise in one word |
| 9.1 | dialog gone, half a second of nothing | the breath |
| 9.6 | the drawing moves by itself | the payoff |

- **0:00 to 0:03 interrupt:** an empty white canvas and someone drawing. calm, on purpose
- **0:03 to 0:07 stakes:** exact words spoken: none. exact word typed: `victim`
- **0:07 to 0:10 micro payoff:** it's alive at 9.6s

**best hook of the first four.** creator, creation, bad intentions and the twist, all in under 10 seconds with one word. it tells you who the villain is before the villain does anything.

#### the story beats

| # | time | beat | tension |
|---|---|---|---|
| 1 | 0:00 to 0:09.6 | drawn, named | setup |
| 2 | 0:09.6 to 0:13 | wakes up, checks its own body, stretches, sits | cute |
| 3 | 0:13 to 0:19 | animator spins it in a transform box, it swears back, a black block is painted above it | bullying |
| 4 | 0:19 to 0:28 | tips its box over, block misses, throws the box parts, jumps on the cursor | fights back |
| 5 | 0:28 to 0:39 | dragged into the toolbar. leash with the lasso tool | the world gets bigger |
| 6 | 0:39 to 0:54 | animator draws a gun while the figure makes a bow from the toolbar icons. blue jet down the barrel, gun explodes | arms race |
| 7 | 0:54 to 1:12 | takes eraser and brush. broken timeline frames feed a turret, eraser cuts it open | peak skill |
| 8 | 1:12 to 1:25 | blade and throwing star drawn. finds its own file, paints over "delete" | smart |
| 9 | 1:25 to 1:35 | pulls copies of itself out of the preview, they hang off the cursor in a chain | the turn |
| 10 | 1:35 to 1:51 | a gang with weapons ropes the cursor | total chaos |
| 11 | 1:51 to 1:56.8 | cursor reaches the close button. everybody freezes. "save changes?" no | cold ending |

**the engine under it:** every tool in the program gets used twice, first by one side then by the other.

| software thing | becomes |
|---|---|
| selection box | a cage, then spears (21.25s) |
| pivot circle | a thrown ball (22.25s) |
| lasso | a leash (35 to 38s), later a rope to catch the cursor (101.75s) |
| toolbar icons | bow parts (39 to 45s) |
| colour swatch | the blue tip that jams the gun (48 to 51.75s) |
| eraser | shield, digger, boomerang |
| brush | sword, floor maker, roof maker |
| timeline frames | turret ammo, then armour, clubs and a hammer |
| library preview | an endless supply of friends |
| "delete" in a menu | a word you can paint over |
| close button | the only weapon that works |

**set-ups that pay off later**

| set up | paid off | gap |
|---|---|---|
| named `victim`, 8.3s | `victim` listed in the library, 76.75s | 68s |
| black block lands and stays, 19.75s | in the way, erased, 62.5 to 63.5s | 43s |
| shot timeline breaks, 52.75s | its loose frames feed the turret, 59 to 72s | 6s |
| throwing star drawn as a threat, 76 to 79s | ends up as the gang's shield, 95.75s | 17s |
| leash used on the figure, 35s | same rope used on the cursor, 101.75s | 67s |

#### the "visual experience first, math second" law

no maths here, but the rule underneath is the same: **show the tool doing its normal job, then break it.** you see the lasso select, then it's a rope. nothing is explained because everyone knows what a cursor does.

for us: use an interface people already know (calculator, speedometer, ruler) and let the character abuse it.

#### attention resets and re-hooks

kind: **T** twist, **S** scale or shot jump, **C** comedy, **N** new rule or tool

| time | kind | what |
|---|---|---|
| 1.6 | N | drawing starts |
| 5.9 | N | menu |
| 8.3 | T | `victim` |
| 9.6 | T | it's alive |
| 13.0 | N | transform handles |
| 14.0 | C | spun around |
| 16.3 | C | swears in symbols |
| 17.0 | T | giant block being painted |
| 19.75 | T | slam, box bursts |
| 21.25 | N | throws box lines |
| 23.25 | T | grabs the cursor |
| 27.6 | S | view slides, there's a whole program |
| 31.1 | T | thrown on its back |
| 32.5 | C | swears again, skull |
| 35.0 | N | lasso leash |
| 38.25 | N | bursts free |
| 39.5 | T | animator starts something new |
| 43.75 | N | the bow |
| 46.75 | T | arrow hits the pencil |
| 48.75 | T | green shot |
| 49.75 | T | second shot, timeline burnt |
| 51.25 | N | blue jet into the barrel |
| 52.37 | T | gun explodes |
| 54.5 | N | takes the eraser |
| 57.25 | T | hand rips the bar off |
| 60.0 | N | paints its own road |
| 61.3 | S | slides down to the canvas |
| 63.0 | C | erases the old block |
| 64.0 | T | turret fires |
| 67.25 | N | paints a roof |
| 70.13 | T | eraser cuts the turret |
| 72.5 | S | slides right |
| 74.25 | N | paints steps in the air |
| 76.5 | S | library panel, sees itself |
| 78.75 | T | throwing star misses |
| 80.0 | T | tied up |
| 82.5 | T | right click on its own file |
| 83.0 | C | paints over "delete" |
| 88.0 | T | pulls out a copy |
| 90.0 | T | brush tug of war |
| 92.0 | T | chain of bodies |
| 94.0 | S | slides up, all of them land |
| 95.75 | N | everyone picks a weapon |
| 98.75 | N | sword from a clock hand shape |
| 101.27 | T | hammer slam, whole screen jumps |
| 101.75 | T | cursor roped |
| 107.5 | T | cursor cut at |
| 108.55 | T | cursor dragged, screen jumps |
| 110.9 | T | freeze, "save changes?" |
| 114.1 | S | slides to the dialog |
| 116.6 | T | clicks no |
| 116.8 | S | cut, "the end" |

that's 52 resets in 121 seconds, **about one every 2 seconds**. the fastest so far (01 and 02 are at 7, 03 at 8).

**densest of the four.** nothing longer than about 6 seconds goes by without something new.

#### ending

- **punchline:** `save changes to untitled-1?` no. the villain wins by quitting
- the freeze does the work. all figures stop mid swing from 110.9s, only the cursor still moves, for almost **6 seconds**
- there's a hesitation: it hovers on "no" from about 115.5 to 116.5s before clicking. tiny, and it's the cruelest second in the film
- **hard cut on the click.** no fade, no goodbye
- fluff: about 4.6s of text cards. zero asks

---

### 2. CAMERA MOVEMENTS, CAMERA ANGLES & VIRTUAL CINEMATOGRAPHY

#### angles and psychological framing

one angle for the whole film: flat, straight at the screen, like a screen recording. low, high and dutch angles: not present.

power isn't shown by angle or size. it's shown by **who controls the tool.**

#### shot scale

the figure is about 27% of the frame height on the canvas and stays the same size to the end. no zoom was found. the hero size script didn't work here because black is used everywhere, so this was measured from single frames.

#### hard cuts

**one.** 116.8s, to "the end". everything before it is a single take, 116.8 seconds long.

the scan flagged about 40 spots. all the others are windows popping up, the explosion, or fast slides, checked by eye.

#### camera moves, all slides

| time | move | how it moves |
|---|---|---|
| 27.4 to 28.5 | up and left, shows the program | starts slow, then 45 to 52 px per drawing, stops dead |
| 61.3 to 61.9 | down to the canvas | about 18, 36, 54, 36, 18 px per drawing. perfect hill shape |
| 72.3 to 73.0 | right | ease in and out |
| 75.0 to 75.4 | up | 45, 54, 54, 54, 54, 18 px |
| 76.4 to 76.8 | right, library | same style |
| 92.5 to 92.9 | down, follows the chain | 9, 18, 18, 18, 18, 9 px |
| 93.7 to 94.1 | up, much faster | 18, 36, 36, 36, 18, 18 px |
| 114.0 to 114.6 | to the dialog | long soft stop, last steps 9 px |

- each slide is about 0.4 to 1.1s, and ends on a place that has something new
- **the camera only moves when the fight needs a new room.** eight slides in two minutes
- lag behind the hero: the slides start with the action, not after it. no loose follow camera here

#### impact shake

measured by tracking a still piece of the window:

| time | hit | offset per drawing |
|---|---|---|
| 19.75 | block lands | none |
| 31.1 | figure thrown down | none |
| 48.8, 49.7 | green shots | none |
| 52.4 | gun explodes | none for the frame, but the **timeline itself bends** and stays bent |
| 101.30 | hammer slam | up and down: **+18, −18, +9, −9, 0 px**, over in 0.27s |
| 108.57 | cursor yanked | sideways: **−9, +9, +4, 0 px**, over in 0.17s |

best clean shake recipe of all the videos so far. **shake goes the same direction as the hit,** flips every drawing, halves each time, and is saved for two moments.

#### composition and safe zones

- hero on one side, cursor on the other, almost always
- no text to read except the program's own
- the last act puts 6 figures in the top right half of the screen. readable on a monitor, messy on a phone

---

### 3. CHARACTER MOVEMENTS, SPEED, SMOOTHNESS & EASING CURVES

#### the frame rate secret

the file is 30 fps but the art only changes **16 times a second**. checked on pixels: 16.0 changes a second in nearly every busy second. the program's own timeline on screen says `16.0 fps` too.

- everything steps together: figure, cursor, props, camera
- that's why it feels solid and not jittery, even at 16. **one clock for the whole picture**, same rule as our `03-motion-speed-and-smoothness.md`
- while it wakes up (10 to 11s) it's half that, about 8 changes a second

#### speed contrast

| mode | example | numbers |
|---|---|---|
| dead still | 6.4 to 7.0s, 110.9 to 114s for the figures | 0.6s and 3s+ |
| acting | waking up, 9.6 to 13s | about 8 poses a second |
| fighting | 23 to 27s, 95 to 110s | 16 poses a second |
| fall | block, 19.3 to 19.8s | slow start, then faster every drawing, no slow down before contact |

slow motion: not present.

#### easing

- **anticipation:** crouches before every jump (22.5s, 72.75s), arm goes back before a throw (21s, 69 to 69.5s)
- **no settle on hits.** things stop dead when they land. at 16 fps that reads as weight
- **strain:** the painted roof bends like a catapult for about half a second (69.0 to 69.6s) before the eraser flies
- **secondary motion:** legs trail behind when it hangs on the cursor. the best smooth movement in the film

#### rig and expressiveness

- one thick hand drawn line, about the same width everywhere, outline ring head, no face, no hands, no feet
- redrawn each time, so the line wobbles a bit even when standing. that's what makes it feel alive
- feelings: looks at its own hands (10 to 11s), shakes a fist (16.6s), sits slumped (15.75s), stops and looks before acting (73.75 to 74s)
- **swearing in symbols** (spiral, star, `#!`, skull) is a full personality in half a second

---

### 4. STUDIO POLISH, LIGHTING & VISUAL CRAFT

| effect | used? |
|---|---|
| parallax or depth layers | no |
| glow, rim light, shadows, blur | no |
| camera flash | no real one. the explosion fills the frame with orange instead |
| texture | only on the burn marks (soft black fuzz) |

**colour is rationed:** black and white fight inside a beige program. saturated colour shows up only for danger: neon green shots, orange and red explosion. blue is for whatever the figure picks up.

type: a system font, typed live, plus a serif "the end" that folds flat like a closing blind (118.3 to 118.8s).

honest note: by today's standard it's rough. white background, thin contrast, small icons. **the idea carries it, not the polish.** that should worry anyone starting with shaders.

---

### 5. REAL-WORLD ENVIRONMENT EFFECTS & PHYSICS SIMULATION

#### ground and terrain

| surface | time | how it behaves |
|---|---|---|
| bottom of the canvas | 0 to 27s | invisible floor |
| layer panel, toolbar edge | 28.75 to 61s | ledges |
| self painted road | 59.75 to 61.75s | walks on it while painting it |
| self painted steps | 68.5s, 73 to 74.25s | one stroke, one platform |
| scroll bar | 75.75 to 95s | a wall to climb |

**it draws the ground it's standing on.** best movement idea in the film.

#### particles and breakage

| time | effect | detail |
|---|---|---|
| 19.75 | selection box bursts | side crumples to a zigzag, lines fall like sticks |
| 48.75, 49.75 | green splash | flat blob, breaks into drops, gone in about 0.75s. the burn hole **stays** |
| 52.0 | green sparks | warning about 0.35s before the blast |
| 52.37 to 53.3 | explosion | orange balls grow for about 0.6s, turn brown, then grey, then gone. casing flies off as white boxes |
| 53 to 72 | loose timeline frames | fall one by one, bounce, pile up, the pile stays |
| 70.5 to 72 | cut turret | bottom half drops with all the ammo inside |
| 101.3 | cracks in the bar | stay |

**damage is permanent.** burnt panel, bent timeline, pile of frames, all still there 40 seconds later when the view slides back. it makes the place feel real.

- telemetry, arrows, speedometers: none
- the bouncing looks hand placed or tweened. can't tell from the video

---

### 6. AUDIO RHYTHM, VOICE CADENCE & SFX SYNC

#### voice

zero words. words a minute: 0. the loudness data shows no steady bed under it, so it looks like **sound effects with no music.** that's from the numbers, not from listening.

#### sound density

sudden loudness rises, counted automatically:

| part | hits per second | average level |
|---|---|---|
| 0 to 20s, drawing and waking up | 0.9 | about -22 dB |
| 20 to 40s | 1.4 | about -21 dB |
| 40 to 60s, gun and bow | 1.3 | about -15 dB |
| 60 to 80s, turret | 2.3 | about -15 dB |
| 80 to 100s, tied up, copies | 1.5 | about -20 dB |
| 100 to 121s | 1.1 | about -18 dB, pulled down by the silent end |

169 hits in 121 seconds, 1.4 a second. the turret is a steady machine rhythm.

#### silence

**the most silent of the four.** 63 gaps, and many are true digital zero, not just quiet.

| time | gap | why |
|---|---|---|
| 9.4 to 12.95 | 3.55s | waking up in total silence |
| 13.95 to 15.5 | 1.55s | spun around |
| 29.7 to 31.1 | 1.4s | right before it gets thrown down, -16 dB hit at 31s |
| 83.45 to 85.1 | 1.65s | the "delete" joke |
| 111.5 to 116.85 | **5.35s** | the freeze and the dialog |

- **silence is on the thinking, sound is on the doing**
- no risers at all. gap then hit does the same job

#### sync

- block slam: picture 19.70 to 19.77s, sound peak 19.75s at -1.2 dB
- hammer: picture 101.27 to 101.30s, peak 101.55s in the same burst, -1.2 dB
- cursor yank: 108.57s, peak 108.8s, -1.2 dB
- loudest sounds land on the biggest hits. **02 and 03 got this wrong, this one gets it right**

---

### 7. STEALABLE MASTER TECHNIQUES & ANTI-PATTERNS

#### top 5 rules

**1. put the premise in one word on screen.** `victim`. no narrator needed. ours could be a slider labelled "gravity" and a hand reaching for it.

**2. every tool works for both sides.** first it hurts the hero, then the hero steals it. that makes a fight a conversation.

**3. nothing resets.** burns stay, piles stay, bent things stay bent. cheap to do and it makes the world believable.

**4. show two builds racing in one frame.** 39.5 to 47s: gun on the right, bow on the left. the viewer's eyes do the cutting.

**5. end with something small.** after all that chaos, one boring button. scale down, not up.

#### flaws to avoid

- **last act is a blur.** 95 to 110s has 5 or 6 identical figures in different corners. nobody can follow which one matters. give each one a colour or keep it to three
- **the hero gets lost in the copies.** after 91s you can't tell the original anymore, so the ending hits a bit less
- the brush, scribbles and pencil cursor are tiny, near invisible on a phone
- the blue swatch from 48s to the jet at 51.25s goes by fast. easy to miss **why** the gun blew up
- **no lesson.** great fight, nothing learned. our version has to add the concept
- **don't copy the look.** stick figure against a cursor in a drawing program is his. take "the tool is the weapon" and the timing

#### use this in our 60 fps renderer

| thing | value at 60 fps, 4k |
|---|---|
| big hit shake | 54, −54, 27, −27, 0 px along the hit direction, new value every 4 frames |
| medium hit shake | −27, 27, 12, 0 px, every 4 frames |
| normal hit | no shake |
| slide to a new room | 24 to 40 frames, ease in and out |
| stepped look, if wanted | 15 poses a second (hold 4 frames), camera steps too |
| breath before the twist | 30 frames |
| warning sparks before a blast | 20 frames |
| explosion | grow 36 frames, darken and fade 20 |
| gap before a hit | 60 to 90 frames of silence |
| last freeze | 180+ frames, then hard cut on the click |

---

## appendix: frame batch log

each row is one viewed batch.

| frames | time | what's in it |
|---|---|---|
| hook 1 to 40 | 0 to 3.9 | brush comes in, head, body, both arms drawn |
| hook 41 to 80 | 4.0 to 7.9 | legs drawn, menu, dialog, typing starts |
| hook 81 to 120 | 8.0 to 11.9 | `victim`, ok, box, it comes alive |
| hook 121 to 150 | 12.0 to 14.9 | stretches, sits, transform handles, spun around |
| 1 to 40 | 15.00 to 24.75 | lands, swears, block painted and dropped, box parts thrown, grabs the cursor |
| 41 to 80 | 25.00 to 34.75 | swings on the cursor, view slides to the program, shaken off, thrown down, swears |
| 81 to 120 | 35.00 to 44.75 | lasso leash, swung around, bursts free, gun drawn while the bow is built |
| 121 to 160 | 45.00 to 54.75 | gun finished, arrow, green shots, blue jet, explosion, bent timeline |
| 161 to 200 | 55.00 to 64.75 | takes eraser and brush, bar ripped off, turret drawn, paints a road, erases the block |
| 201 to 240 | 65.00 to 74.75 | turret fire, roof, eraser thrown, turret cut open, slide right, blade drawn |
| 241 to 280 | 75.00 to 84.75 | blade scribbled out, library panel, throwing star, tied up, "delete" painted over |
| 281 to 320 | 85.00 to 94.75 | climbs, copies pulled out, brush lost, chain of bodies on the cursor, slide up |
| 321 to 360 | 95.00 to 104.75 | everyone picks a weapon, hammer slam, cursor roped |
| 361 to 400 | 105.00 to 114.75 | rope fight, sword swings, cursor reaches the close button, freeze, dialog |
| 401 to 426 | 115.00 to 121.25 | clicks no, "the end", credit, black |
