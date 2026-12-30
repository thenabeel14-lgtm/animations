# video 01 full audit: Animation vs. Coding (Alan Becker)

source: 1280x720, 23.976 fps, 9:26.8 long. story runs 0:00 to 8:23.9, then a sponsor read to the end.

## how this was checked

- every extracted frame was viewed in order: 150 hook frames (10 fps) and 2,207 body frames (4 fps), 2,357 total, 40 per batch
- shake, zooms, flashes and cuts were then measured on all 13,589 source frames
- times with 2 or 3 decimals like `300.55` in the camera, easing and fx tables are frame accurate. other body times come from the 4 fps frames, so they can be off by about 0.13s
- frame counts are at 24 fps. **x2.5 for our 60 fps**. pixels are on 720p. **x3 for 4k**
- sound was measured from loudness data, not listened to. where i say "music" that is a guess from the levels

**where the brief and the video don't match**

| the brief expected | what is really there |
|---|---|
| 8 sections | it lists 7. all 7 are below |
| spoken words in the hook | nobody speaks until 8:23.95. the hook is silent acting |
| mid-motion entry on frame 1 | black for 0.5s, then a blinking cursor alone for 3 seconds |
| physical suffering before the first equation | half true. code is typed first, then it becomes physical. see section 1 |
| equations, force vectors, speedometers | none. there is python code, axis ticks and an epoch counter |
| eyes and brows | the figure has no face at all |
| low, high and tilted angles | none. flat side view for the whole story |
| zero-fluff ending | the story ends clean, then 63 seconds of sponsor |

one more thing: this shows **what** the video does. it can't prove **why** people watch. that needs retention data.

---

### 1. MASTER STORYTELLING & RETENTION ARCHITECTURE (TOP PRIORITY)

**the story in one line:** a beginner learns to code, the laptop wakes up and attacks, they win by nuking it, regret it, and use everything they learned to bring it back.

#### 0:00 to 0:10 hook anatomy

| time | what happens | job |
|---|---|---|
| 0.0 to 0.5 | black | nothing yet |
| 0.5 to 3.5 | one white `_` blinks, 0.5s on, 0.5s off, with a sound each time | pattern interrupt by emptiness. the only question is "what is this" |
| 2.7 to 3.6 | the cursor shrinks slightly | tells you the camera is moving, so something is coming |
| 3.6 to 4.9 | camera pulls back, a yellow figure lies next to a laptop | scale reveal. the cursor was huge, the person is small |
| 4.9 to 5.55 | total stillness | makes the next move count |
| 5.55 to 5.88 | sits up in 8 frames | first sign of life |
| 6.2 to 6.9 | hand to head | "where am i", no words needed |
| 7.1 to 8.2 | two holds (0.17s, 0.58s) | thinking |
| 8.17 to 8.84 | folds, then stands | commits to doing something |
| 9.4 to 10.5 | looks at the cursor, thinks | shares the viewer's question |

- **0:00 to 0:03 interrupt:** no conflict and no action. the contrast is a big glyph on black against the usual busy feed
- **0:03 to 0:07 stakes:** exact words spoken: none. threat: none. the gap is just "who is this and what does the cursor want"
- **0:07 to 0:10 micro payoff:** they stand. nothing is solved. the open loop is the cursor hanging above them

**be honest about this hook:** it's slow. first typed letter is at 15.25s, first failure at 18.25s, first physical payoff at 34.25s. this channel had a big audience already. a new channel copying this pace is taking a real risk. steal the curiosity, not the speed.

#### the story beats

| # | time | beat | tension |
|---|---|---|---|
| 1 | 0:00 to 0:15 | wakes in a void with a cursor | low, curious |
| 2 | 0:15 to 0:34 | types `hello`, gets a red `NameError`, keeps failing | small frustration |
| 3 | 0:34 to 0:51 | `print("hi")` works and a real "hi" pops out | first joy |
| 4 | 0:51 to 1:17 | plays with numbers, maths and strings | confidence climbs |
| 5 | 1:17 to 1:25 | `b+a` gives a `TypeError`, laptop shocks them, then near silence | first real pain |
| 6 | 1:25 to 1:40 | fixes it with `str(a)`, gets cocky, shocked again at 1:37.9 | up, then down |
| 7 | 1:40 to 1:52 | the laptop types by itself | **the big twist: it's alive** |
| 8 | 1:52 to 2:25 | chase, wrestle, fight over the code. `RRRAAA` blasts them away | rising |
| 9 | 2:25 to 2:40 | word bombs | high |
| 10 | 2:40 to 3:34 | turtle lines hunt them, ends with `turtle.bye()` | high, one breather at 3:00 |
| 11 | 3:42 to 4:32 | the laptop builds charts as terrain | high, new rules |
| 12 | 4:32 to 4:40 | figure codes a cosine curve in mid-air to land on | clever win |
| 13 | 4:40 to 6:03 | trapped in a pygame window with a red block and a blue ball | peak danger |
| 14 | 6:03 to 6:24 | figure steals the laptop, uses its weapons, shoots the window's X button | power flips |
| 15 | 6:24 to 6:38 | fires `nuke(10)` up, taunts the laptop, nuke comes back down | dread |
| 16 | 6:38 to 6:52 | nuke | climax |
| 17 | 6:52 to 7:40 | black, silence, rubble, finds the broken laptop, types `hello?` | grief |
| 18 | 7:40 to 8:05 | builds a neural net from the rubble numbers | hope |
| 19 | 8:05 to 8:16 | the laptop answers `hello yellow` | release |
| 20 | 8:16 to 8:24 | "the end" | done |

**the engine under it:** every scene is the same three steps. new tool appears, tool becomes a threat, figure learns the tool and turns it round. it repeats with turtle, charts, pygame and `fire()`, and each time the tool is bigger.

**set-ups that pay off later**

| set up | paid off | gap |
|---|---|---|
| `hello` typed at 0:16 | `hello?` at 7:24, `hello world` at 7:42, `hello yellow` at 8:13 | 7+ minutes |
| cursor on black, pull back at 0:00 | same shot again at 7:39 | 7.5 minutes |
| string loop fires letters at 1:49 | becomes the alphabet gun at 3:11 | 82s |
| `fire(n)` attacks them at 4:29 | they rewrite it and own it at 6:05 | 96s |
| window X button seen at 5:34 | they shoot it to escape at 6:18 | 44s |
| nuke fired up at 6:23 | lands at 6:38 | 15s |
| rubble digits at 6:53 | training data, file named `assorted_nuke_numbers.txt`, at 7:47 | 54s |

#### the "visual experience first, math second" law

this video uses a **loop**, not that law:

1. code is typed (first letter 15.25s)
2. the figure feels the result in their body (failure 18.25s, physical "hi" 34.25s)
3. they edit one thing and feel the change

gap from first code to first physical result: **19 seconds**. that's too slow for us. but once the fight starts the gap drops to about 0.5 to 2s.

the part worth stealing is **one small edit, one huge visible change**:

- 199.0s: `pensize(10)` turns hairline spikes into a white wall
- 177.4s: they edit the turn angle and distance and the line hits the laptop instead of them
- 264.6s: `rotation=90` takes away the title they were hiding behind
- 362.3 to 363.1s: changing one `-` to `*` in the ball's floor check, and the ball falls out of the world

that last one is the best teaching moment in the video. nobody explains a collision check. you see it disappear.

#### attention resets and re-hooks

kind: **T** twist, **S** scale or shot jump, **C** comedy, **N** new rule or tool

| time | kind | what |
|---|---|---|
| 3.6 | S | pull back shows the figure |
| 15.25 | N | first letter typed |
| 18.25 | T | red `NameError`, drops the laptop |
| 34.25 | T | "hi" jumps out as a real object |
| 38.25 | C | picks up the word and looks at it |
| 45.5 | C | victory arms |
| 48.0 | N | three copies, three "hi"s |
| 55.5 | N | edits the value, output morphs live |
| 71.0 | T | "string" flies out, knocks them back |
| 77.8 | T | `TypeError`, red lightning |
| 87.0 | N | `str()` fixes it |
| 97.9 | T | `SyntaxError`, shocked again |
| 100.75 | T | the laptop types by itself |
| 106.0 | T | it aims a letter at them |
| 109.5 | N | letters fire in a burst |
| 112.53 | S | first hard cut in the video |
| 114.0 | C | dive tackle |
| 119.75 | C | the laptop barks |
| 128.25 | T | figure breaks its indentation, shocks it back |
| 143.0 | T | roar blasts them off screen |
| 148.1 | T | first explosion |
| 149.4 | S | 3.6x zoom out, figure is a speck |
| 154.3 | N | four bombs at once |
| 162.0 | N | turtle line carries them away |
| 168.5 | C | slides down the line like a pole |
| 173.25 | T | diagonal line hits both |
| 178.76 | T | cut in, line hits the laptop |
| 182.75 | N | endless zigzag chase starts |
| 191.75 | N | alphabet gun |
| 199.0 | S | lines become walls |
| 204.5 | C | figure overtakes the laptop, now it's chased too |
| 210.75 | T | grabs it, types `turtle.bye()` with the wall touching them |
| 216.2 | T | laptop fires again right after they rest |
| 226.2 | N | bar chart grows under their feet |
| 240.0 | N | bars change height every step |
| 244.0 | S | bars become thin poles |
| 250.6 | T | bombs on the poles |
| 252.8 | N | red line plotted through the air |
| 260.5 | C | chart title typed in, figure leans on it to hide |
| 264.6 | C | title rotates away |
| 269.7 | N | `fire(5)` |
| 272.3 | T | codes a curve while falling |
| 286.75 | C | runs face first into a red block |
| 289.0 | S | 10x zoom out, they're inside an app window |
| 296.75 | T | laptop has arrow keys for the block |
| 306.25 | T | we see the key presses, not the block |
| 310.52 | T | block slams down |
| 325.0 | N | blue ball that homes in on them |
| 332.0 | S | block lifts them up the wall |
| 334.75 | T | window buttons, about to be crushed |
| 349.75 | T | grabs the laptop as a shield |
| 362.3 | T | `-` to `*`, ball falls through the floor |
| 368.0 | T | figure fires its own bombs |
| 373.75 | S | fireworks wide shot |
| 379.0 | T | shoots X, the window closes |
| 383.75 | N | `nuke(10)` |
| 390.5 | C | laptop growls and gets a `SyntaxError` for it |
| 392.4 | S | 4.75x zoom out, nuke is falling back |
| 398.4 | T | impact |
| 403.5 | T | blast catches them |
| 412.1 | T | black and silent |
| 429.26 | S | cut to the broken laptop |
| 444.5 | T | `hello?` gets an error, no answer |
| 455.0 | N | types "Memory Model for laptop" |
| 459.1 | S | opening shot repeats |
| 467.5 | S | pull back over the network |
| 486.0 | N | a small window with `_/` inside, the laptop's body as text |
| 492.0 | T | it says hello |

that's 68 resets in 492 seconds, **about one every 7 seconds**, not every 3 to 5. in the fight (1:40 to 6:40) it's about one every 6.4s. the smaller hits inside a scene come much faster than that.

**the best suspense trick:** 384 to 397s. show the nuke turning over in empty sky, cut back to the figure playing around, zoom out so both are in frame, cut back in. the audience knows, the character doesn't. it costs almost nothing to draw. the same idea at 306 to 309s: only show the key presses.

#### ending

- **emotional punchline:** `hello yellow` finishes typing at about 493.5s and holds about 1.5s before the fade starts
- **"the end":** ascii codes turn into letters, done at 499.0s
- **no abrupt cut:** the figure walks in, deletes "the end" (501.25 to 501.75s) and types a text face. that face becomes the sponsor host at 503.9s
- sponsor runs 503.95 to 564.3s, then the figure deletes the face and the video stops on an almost empty frame

story fluff is near zero. total video fluff is 63s, 11% of the runtime.

---

### 2. CAMERA MOVEMENTS, CAMERA ANGLES & VIRTUAL CINEMATOGRAPHY

#### angles and psychological framing

| angle | used? |
|---|---|
| eye level, flat side view | 100% of the story |
| low, worm's eye | no |
| high, bird's eye | no |
| dutch tilt | no. floor lines stay level in every frame viewed |

power is shown by **size and position**, not angle:

- tiny figure in a huge empty frame = lost (149.9s, 289.3s, 416s)
- threat enters from above with the figure at the bottom (309.75s, 334.75s)
- camera closes in for sad moments (437 to 439s) and to show a small detail (362.3s)

#### shot scale

figure height as share of the frame, whenever they're on screen in the story:

| | share |
|---|---|
| smallest 10% | under 7% |
| middle | 17.5% |
| largest 10% | over 30% |
| top 1% | about 49% |

so this is mostly a **wide shot film**. extreme wide for scale, medium for acting. there's never a close-up of the figure in the story. the only close-up is of code, at 362.3 to 363.1s. the biggest framing is the waist-up shot after "the end" at 499.5s.

pattern: extreme wide, then close, then wide. for example 392.6s (3% of the frame) to 394.35s (hard cut back in).

#### hard cuts

**none at all for the first 112.5 seconds.** then these were confirmed on neighbouring frames:

`112.53, 155.16, 170.05, 178.76, 179.10, 198.24, 202.66, 225.48, 231.65, 239.32, 249.71, 264.60, 266.68, 284.70, 297.30, 309.27, 323.11, 371.66, 375.54, 379.55, 387.14, 394.35, 401.86, 418.46, 426.09, 429.26`

26 in 503 seconds, about one every 19s. there may be a few more hidden behind fast pans, flashes or black frames.

**camera personality = story:** one unbroken view while they learn alone. cutting only starts once there are two sides to cut between.

#### zoom curves (measured on the figure or the red block)

| time | move | change | length | shape |
|---|---|---|---|---|
| 3.6 to 4.9 | hook pull back | figure width 325 to 212 px | 1.3s | long exponential tail, keeps 0.84 per frame |
| 19.0 to 19.9 | push in to the failure | 1.34x | 0.8s | quick ease in, soft landing |
| 82.55 to 83.2 | pull out after hiding | out about 1.2x | 0.65s | the pose changes too, so rough |
| 149.4 to 149.95 | reveal the distance | 3.6x out | 0.55s | fast both ends |
| 288.5 to 289.5 | reveal the app window | **10x out** (136 to 13 px) | 1.0s | eases in over 6 frames, then keeps about 0.72 per frame |
| 300.34 to 300.55 | push in **during** the falling block | 1.4x in | 0.2s | accelerates, stops on impact |
| 392.3 to 392.65 | reveal the nuke | **4.75x out** | 0.35s | whip |

the one at 300.34 is the sneaky one. the camera speeds up with the falling block and stops dead when it lands, so the hit feels heavier than the drawing is.

fast pans that work like cuts: 145.0, 185.7, 229.95, 236.8, 306.2, 254.6 to 254.8, 256.65 to 256.85s.

#### follow tracking

- in clean run shots the figure is almost pinned. sideways drift is only 9 to 19 px (284.8 to 286.9s, 198.4 to 200s, 402 to 403.2s)
- in the busy chase it drifts 60 to 100 px on purpose, so the threat can close in on them (186 to 190s, 193.9 to 195.5s, 205.5 to 207s)
- the figure usually sits near the middle in run shots, with the gap to the threat left open
- **big lag on purpose, 331.95 to 333.46s:** the block shoots up out of frame in about 7 frames. the camera barely moves for the first 0.6s, slowly speeds up, then catches them **1.5 seconds** later. leaving the subject behind is what sells the speed

no overshoot was found on the camera moves measured here. they ease and stop. it's not a bouncy spring.

#### impact shake

measured from the floor line, which should be still:

| time | hit | offset per frame (px at 720p) | frames until still |
|---|---|---|---|
| 300.55 | block slams floor | -12.0, +6.0, +3.2, 0 | 3 |
| 310.52 | block slams floor | -6.8, -3.6, 0 | 2 |
| 325.99 | ball hits floor | -11.6, -5.6, 0 | 2 |
| 327.33 | ball hits floor | -11.6, -6.1, 0 | 2 |
| 336.84 | ball hits **ceiling** | +10.1, -7.0, -3.7, 0 | 3 |
| 376.7 to 377.3 | bomb close up | about ±10 to 20, random | about 14 (0.6s) |

what that means:

- **normal hit:** 7 to 12 px (1 to 1.7% of frame height), about halves each frame, over in 0.08 to 0.13s
- **it's a push, not a wobble.** hit the floor and the camera gets knocked down (floor jumps up on screen). hit the ceiling and it gets knocked up
- **explosion:** random direction, similar size, but 5x longer

at 60 fps: `offset = direction * 36px (4k) * 0.76 ** frame`, stop after 8 frames. for explosions use random directions for 36 frames with a fade. at 10 fps a normal shake is only about 1 frame long, so it can't be judged from `frames_hook/` or `frames_body/`.

#### composition and safe zones

- code sits **above** the figure or laptop and the action stays below. this never changes
- when code gets longer the camera pulls back to fit it, then comes back in (223 to 225s)
- output lands on the floor line and stays there as props
- code outside the current point goes small, dim, or leaves the frame. the active word gets a white box
- it breaks at 200 to 201s, where the white wall draws over the code. it's fine there because you've already read it

---

### 3. CHARACTER MOVEMENTS, SPEED, SMOOTHNESS & EASING CURVES

#### speed contrast

| mode | example | numbers |
|---|---|---|
| dead still | 4.9 to 5.4s, 239.3 to 239.9s, 438.95 to 440.95s | 0.5 to 2s with no main action |
| slow | grief walk 430 to 433s | about 3s to cross a third of the frame, head down |
| run | 205.5s, 284.8s, 402s | one step every 4 frames, about 6 steps a second |
| whip | block at 300.5s | about 160 px in a single frame, then stopped |

there's no true slow motion in the video. dread comes from **slow turning objects** (nuke, 384.5 to 386.5s) and stillness.

holds always come right **before** a hit or right **after** one, never in the middle.

#### easing

- **settle:** the hook camera keeps 0.84 of the distance each frame. at 60 fps that's 0.93
- **stand up:** fold 8.17 to 8.55s, rise 8.55 to 8.84s (box height 114 to 235 px in 7 frames), sink 4 px, hold
- **sit up:** 8 frames with about 7 px overshoot (20% of the move)
- **falls speed up properly:** the block at 310.31 to 310.48s drops 24, 31, 35, 40, 50 px per frame, then the last jump lands it. some of that is camera movement
- **anticipation:** crouch before every big jump (175 to 176.75s, 250.25s). no anticipation on things that hit them, so hits feel sudden
- **follow through:** legs trail and flip over the body when thrown (145.85s, 234.75s, 312.5s), then a tumble, a flat beat, a push up

#### rig and expressiveness

- solid circle head, about 21% of standing height
- one-piece body line, rounded ends, same thickness everywhere. thickness scales with the camera
- limbs bend as smooth curves in acting (439s back curve) and sharper in runs and hits
- **no eyes, brows, mouth, hands or fingers.** no sweat, no tears
- feeling comes from spine curve, head angle and where the hand goes: hand on head = confused, arms up = win, back rounded over the laptop = grief
- **squash and stretch:** none seen on the figure. limb length looks steady
- **smear or motion blur:** not on the figure. the ball gets a vertical blur at 333.33 to 333.42s, and the turtle star is blurred while it hunts (195.0 to 195.75s)

**the second character:** a laptop with one hinge. it hops by opening and closing, looks by tilting the lid, talks by typing and shows anger in capitals. from 486s it's just `_/` and still reads as the same character. that's the cheapest great acting in the video.

---

### 4. STUDIO POLISH, LIGHTING & VISUAL CRAFT

#### depth and layers

- nearly all of it is one flat layer on pure black. no parallax found
- exceptions: rubble with bright digits in front and grey ones behind (414 to 434s), and soft clouds behind the blast (403.75 to 406s)

#### lighting and post

| effect | used? |
|---|---|
| rim light | no |
| shadows, contact shadows | no |
| depth of field blur | no |
| gradients in normal scenes | no |
| glow | only on explosions, the nuke and the neural net |
| light spill | yes, explosions push the yellow figure and blue charts lighter (232.8s, 250.6s) |
| lens flare | only the nuke (398.4 to 398.75s) |
| full white flash | nuke only (398.65s, 406.16s) |

**the lesson is restraint.** six and a half minutes of flat black makes one glowing nuke feel enormous.

explosion flash, average frame brightness out of 255:

- 148.1s bomb: 2, 9, **54**, 26, 8, 1. **up in 2 frames, gone 3 frames later**
- 250.6s bomb close to camera: 4, 25, **94**, 41, 15, 5. same shape
- nuke: 5, 15, 33, 56, 83, 115, 152, 200, **255**. climbs for 8 frames, then takes over a second to fade

so small blasts snap and the huge one swells. same recipe, slower.

#### colour

| colour | meaning |
|---|---|
| black | everything |
| yellow | the hero, always |
| light grey | the laptop, floors, walls |
| code colours | pale yellow, light blue, salmon strings, yellow brackets |
| red | errors, then danger |
| chart blue, cosine orange | that scene only |

it breaks the "max 2 accents" rule with code colours. it works because the hero owns yellow and the code is small. **yellow brackets share the hero's hue**, which is a small weakness.

#### type choreography

- one monospaced font for everything, code and output
- typing: a block sits on the newest letter and the cursor trails it
- running: the whole code box flashes white or grey, then fades
- while a loop runs, the live value swaps into the code itself (`print(i)` becomes `print(s)`, 109.5s)
- `hi` leaves the code flat, then turns, falls and lies on the floor like an object
- errors: bright red box, dark red a moment later, small error name underneath
- old lines go small and stay (`def fire`, 269s) so the screen stays readable
- repeated shots push old lines up and fade them, like empty shells flying out (207 to 208s)

---

### 5. REAL-WORLD ENVIRONMENT EFFECTS & PHYSICS SIMULATION

#### ground and terrain

| terrain | time | how it behaves |
|---|---|---|
| floor you can't see | 0 to 226s | feet and text line up on one height. nothing is drawn |
| turtle lines | 162 to 214s | solid. they carry, block, and can be slid down |
| bar chart | 226 to 244s | platforms. heights change under the feet |
| error bars | 244 to 257s | thin poles to balance on and hang from |
| chart frame | 257.5 to 270s | top edge works as a roof to run on |
| cosine curve | 272 to 280s | slope. they land and slide |
| app window | 285 to 380s | floor, walls and ceiling all solid |
| number rubble | 414 to 455s | uneven ground, feet sink in it |

rule to steal: **anything drawn on screen is solid.**

#### particles

| time | effect | detail |
|---|---|---|
| 77.87, 97.95, 390.75, 395.0 | red lightning | jagged bolts from the laptop. shrinks as it repeats |
| 126.5 | white impact lines | slam |
| 145.85, 146.25 | dust and debris | on landing |
| 148.1, 156.1, 156.8, 157.3, 157.8 | explosions | white streaks, orange glow, words fly out |
| 166.5 | foot dust | heels dig in while braced |
| 213.0 | dust | falls after the turtle vanishes |
| 232.8, 250.6, 251.25, 251.65, 252.0, 252.8, 257.4, 257.95 | explosions | numbers fly out instead of words |
| 300.55, 310.52, 314.6 | slam dust | grey shards in a V from both corners, mostly gone in about 0.2s |
| 301.0 to 302.75 | drag dust | long trail behind the sliding block |
| 325.95, 327.25, 328.5 | ball dust | thin streaks at contact |
| 330.75, 332.5 to 335 | wall dust | follows the wall, not the floor |
| 336.8 | ceiling dust | falls downward |
| 368 to 379 | firework bombs | digits, then letters |
| 398.65 to 401 | shockwave dome | thin see-through shell growing past the frame |

- dust is grey, see-through and points **away from the contact surface**
- explosion debris is always the thing the code printed. the bomb list throws words, `string.digits` throws digits
- streamlines, sweat, smoke trails: not present

#### telemetry and maths

force vectors, velocity arrows, trajectory arcs, speedometers and formulas: **none**. closest things:

- axis ticks that keep updating as the chart changes (226 to 280s)
- arrow key read-out `keys = K_LEFT` (296.75 to 356s). it's a live input display and a threat warning in one
- epoch and accuracy counter (479.5 to 485s)
- the ball's code has real physics terms: acceleration, damping (`0.99`), bounce, homing on `yellow.get_pos()` (317.75 to 322.75s)

**our opening:** they show the code and never the forces. if we show the force arrow, the number and the hit together, that's ours and not a copy.

can't tell from the video if any motion was simulated or drawn by hand.

---

### 6. AUDIO RHYTHM, VOICE CADENCE & SFX SYNC

#### voice

- story: **zero words** for 8 minutes 24
- sponsor: 202 words in 60.3s, about **201 words a minute**, quick and with few gaps
- the text face changes mouth shape roughly with the speech. a full host made of about 7 characters

#### sound density

sudden loudness rises, counted automatically:

| part | hits per second |
|---|---|
| hook 0 to 15s | 1.8 |
| learning 15 to 97s | 2.1 |
| fight 97 to 398s | 1.1 |
| grief 413 to 461s | 1.5 |
| rebuild 461 to 496s | 0.4 |

don't read that as "the fight has fewer sounds". steady sound underneath hides small hits. it does show the learning part is built from small separate sounds with gaps between.

#### silence is a story tool

| part | quiet gaps |
|---|---|
| 0 to 97s | 69 |
| 97 to 413.8s | **zero** |
| 413.8 to 461s | 21 |

no gap for over five minutes, then sudden quiet. that fits music starting when the laptop wakes up and stopping after the nuke.

**gaps right before something important** (from `dramatic_pauses_sec`)

| gap | length | what follows |
|---|---|---|
| 4.30 to 5.55 | 1.25s | first movement |
| 14.05 to 15.20 | 1.15s | first letter typed |
| 17.60 to 18.05 | 0.45s | first error |
| 40.80 to 41.65 | 0.85s | "hi" again |
| 54.75 to 55.65 | 0.90s | output changes live |
| 76.45 to 76.80 | 0.35s | `TypeError` about 1s later |
| 82.70 to 83.70 | 1.00s | gets the courage to go back |
| 96.45 to 96.80 | 0.35s | `SyntaxError` about 1s later |
| 413.80 to 415.85 | 2.05s | something moves in the rubble |
| 438.95 to 440.95 | 2.00s | the cursor comes back |
| 442.25 to 443.00 | 0.75s | types `hello?` |
| 456.75 to 459.15 | 2.40s | the opening shot returns |

- comedy and error gaps: 0.35 to 0.45s
- discovery gaps: 0.85 to 1.25s
- grief gaps: 2.0 to 2.4s

#### risers and hits

- **nuke:** no clean riser. level sits near -20 dB, steps up to about -16 dB at 398.0s, then jumps to about -7 dB at 398.75s. it stays loud (about -10 dB) for 10 seconds, then fades to near silence by 413.8s
- loudest story hit: **-5.9 dB at 398.85s**, the nuke. second: -6.3 dB at 178.95s, the line hitting the laptop
- after that 178.8s hit there's a drop to about -28 dB and the laptop goes still for a second. big hit, then nothing
- **sync:** measured peaks land within 0.05 to 0.15s of the picture: 310.52 picture, 310.6 sound. 325.99 and 326.1. 336.84 and 336.95. the sound data only has 0.05s steps

---

### 7. STEALABLE MASTER TECHNIQUES & ANTI-PATTERNS

#### top 5 rules

**1. one small edit, one massive consequence.** change a single number on screen and let the world break. best example: `-` to `*` at 362s. for physics: change `g`, mass or friction by one digit while the character is mid-air.

**2. weapon, victim, owner.** every tool first hurts the hero, then gets understood, then gets used by the hero. three beats per concept, then a bigger concept. it teaches without explaining.

**3. push the camera in the direction of the hit.** 12 px at 720p, halve it each frame, done in 3 frames. zoom in during the fall and stop on the contact frame. dust points away from the surface.

**4. save one thing for the climax.** no glow, no lens flare, no white frame until you need it. no hard cut until the story has two sides. no silence during the fight, then 2 full seconds after it.

**5. bring the first thing back with a new meaning.** `hello` is a test at 0:16, a prayer at 7:24 and an answer at 8:13. plan the last line first, then plant it in the opening.

#### flaws to avoid

- **15 seconds before anything is typed.** fine for a channel people already love, risky for a new one. get to the first physical payoff in under 5s
- **unreadable code walls.** 317.25 to 321s, 293 to 295.5s, 467.75 to 484s. the last one is about **17 seconds with no character on screen**, the longest gap in the story
- **the epoch counter runs backwards.** it goes 180, 190, then 100, 110 (479.75 to 481s). it does the same jump at about 472s too. comment sections love catching this. our numbers have to be right
- **near empty frames** at 289.25 to 290.25s and 415 to 418.4s. the figure is a speck, worse on a phone
- **code hard to follow in a chase.** by 270s you can't read it before it fires. show one line, not five
- **no payoff on what each line means.** great for feeling, weak for learning. that's our gap to fill
- **don't copy the look.** yellow figure, grey laptop, black void and "animation vs" are his. take the timing and the structure only

#### use this in our 60 fps renderer

| thing | value at 60 fps, 4k |
|---|---|
| hit shake | 36 px in the hit direction, x0.76 per frame, 8 frames |
| explosion shake | 30 to 60 px random, about 36 frames, fading |
| bomb flash | up in 5 frames, down in 8 |
| huge blast | up in 20 frames, down over 60+ |
| push in on a fall | 1.4x over 12 frames, stop on contact |
| reveal pull back | 4 to 10x over 20 to 60 frames |
| camera settle | keep 0.93 of the distance per frame |
| run | one step every 10 frames |
| pause before a joke or error | 21 to 27 frames |
| pause before a discovery | 51 to 75 frames |
| pause after the climax | 120+ frames |
| resets | one every 6 to 8s for long videos |

---

## appendix: frame batch log

each row is one viewed batch.

| frames | time | what's in it |
|---|---|---|
| hook 1 to 40 | 0 to 3.9 | black, cursor, pull back starts |
| hook 41 to 80 | 4.0 to 7.9 | lies still, sits up, thinks |
| hook 81 to 120 | 8.0 to 11.9 | stands, looks at the cursor, reaches |
| hook 121 to 150 | 12.0 to 14.9 | kneels, picks up the laptop |
| 1 to 40 | 15.00 to 24.75 | `hello`, `NameError`, push in, starts `print()` |
| 41 to 80 | 25.00 to 34.75 | failed runs, "hi" pops out |
| 81 to 120 | 35.00 to 44.75 | picks up "hi", runs it again |
| 121 to 160 | 45.00 to 54.75 | celebrates, three copies, `a = 1` |
| 161 to 200 | 55.00 to 64.75 | live edits, add, subtract, multiply, divide |
| 201 to 240 | 65.00 to 74.75 | `//`, strings |
| 241 to 280 | 75.00 to 84.75 | string adding, `TypeError`, hides |
| 281 to 320 | 85.00 to 94.75 | `str(a)`, `len()` |
| 321 to 360 | 95.00 to 104.75 | `SyntaxError`, laptop types by itself |
| 361 to 400 | 105.00 to 114.75 | letter shots, `for` loop burst, chase, dive |
| 401 to 440 | 115.00 to 124.75 | wrestle, "bark" |
| 441 to 480 | 125.00 to 134.75 | fight over the condition, `IndentationError` |
| 481 to 520 | 135.00 to 144.75 | `isprintable`, `RRRAAA` roar |
| 521 to 560 | 145.00 to 154.75 | crash landing, first bomb, wide shot, `print(*bomb)` |
| 561 to 600 | 155.00 to 164.75 | bomb dodging, `import turtle`, line pushes them |
| 601 to 640 | 165.00 to 174.75 | braces, slides down, diagonal line |
| 641 to 680 | 175.00 to 184.75 | edits the turtle, line hits laptop, quiet beat, zigzag starts |
| 681 to 720 | 185.00 to 194.75 | chase, alphabet gun |
| 721 to 760 | 195.00 to 204.75 | `pensize(10)`, `speed('fastest')`, white walls |
| 761 to 800 | 205.00 to 214.75 | both run, `turtle.bye()`, rest |
| 801 to 840 | 215.00 to 224.75 | gun again, chart code |
| 841 to 880 | 225.00 to 234.75 | bar chart, number bombs, climbing |
| 881 to 920 | 235.00 to 244.75 | falls, bars reshuffle, error bars |
| 921 to 960 | 245.00 to 254.75 | poles, bombs, red line, hanging |
| 961 to 1000 | 255.00 to 264.75 | laptop rides the line, `TITLE` as cover |
| 1001 to 1040 | 265.00 to 274.75 | title rotates, `fire(5)`, fall, cosine curve |
| 1041 to 1080 | 275.00 to 284.75 | `fire(10)`, curve extended, pygame code |
| 1081 to 1120 | 285.00 to 294.75 | red block, window reveal, key code |
| 1121 to 1160 | 295.00 to 304.75 | block controlled by keys, slam, drag |
| 1161 to 1200 | 305.00 to 314.75 | key presses only, slam, jump over the block |
| 1201 to 1240 | 315.00 to 324.75 | pushes against the block, long ball code |
| 1241 to 1280 | 325.00 to 334.75 | ball bounces, pinned on the wall, lifted up |
| 1281 to 1320 | 335.00 to 344.75 | hangs from the block, falls, juggled in the air |
| 1321 to 1360 | 345.00 to 354.75 | lands by the laptop, uses it as a shield |
| 1361 to 1400 | 355.00 to 364.75 | scrolls the code, `-` to `*`, ball falls away |
| 1401 to 1440 | 365.00 to 374.75 | rewrites `fire`, digit bombs, fireworks |
| 1441 to 1480 | 375.00 to 384.75 | shoots X, window closes, `nuke(10)` |
| 1481 to 1520 | 385.00 to 394.75 | nuke turns over, taunting, `SyntaxError`, wide reveal |
| 1521 to 1560 | 395.00 to 404.75 | laptop escapes, nuke lands on it, blast wave |
| 1561 to 1600 | 405.00 to 414.75 | white flash, mushroom cloud, black, rubble |
| 1601 to 1640 | 415.00 to 424.75 | climbs out, looks round, walks |
| 1641 to 1680 | 425.00 to 434.75 | finds the broken laptop |
| 1681 to 1720 | 435.00 to 444.75 | tries to fix it, bows, `hello?` |
| 1721 to 1760 | 445.00 to 454.75 | no answer, starts the neural net |
| 1761 to 1800 | 455.00 to 464.75 | fade, black, cursor, `hello world` |
| 1801 to 1840 | 465.00 to 474.75 | text becomes numbers, network lights up |
| 1841 to 1880 | 475.00 to 484.75 | training |
| 1881 to 1920 | 485.00 to 494.75 | window with `_/`, `hello yellow` |
| 1921 to 1960 | 495.00 to 504.75 | fade, "the end", text face |
| 1961 to 2000 | 505.00 to 514.75 | sponsor, text face talking |
| 2001 to 2040 | 515.00 to 524.75 | sponsor screens |
| 2041 to 2080 | 525.00 to 534.75 | text face, clip from the story |
| 2081 to 2120 | 535.00 to 544.75 | python course |
| 2121 to 2160 | 545.00 to 554.75 | course demos, free trial, link |
| 2161 to 2200 | 555.00 to 564.75 | qr code, 20% off, goodbye |
| 2201 to 2207 | 565.00 to 566.50 | figure deletes the face |
