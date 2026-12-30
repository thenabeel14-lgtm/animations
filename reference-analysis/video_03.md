# video 03 full audit: Animation vs. Math (Alan Becker)

source: 1280x720, 23.976 fps, 14:02.4 long. story runs 0:00 to 13:50, then "the + end" and about 5s of black. no sponsor.

## how this was checked

- every extracted frame was viewed in order: 150 hook frames (10 fps) and 3,310 body frames (4 fps), 3,460 total, 40 per batch
- cuts, flashes, zooms and shake were then measured on all 20,197 source frames
- times with 2 decimals in the camera, easing and fx tables are frame accurate. other body times come from the 4 fps frames, so they can be off by about 0.13s
- frame counts are at 24 fps. **x2.5 for our 60 fps**. pixels are on 720p. **x3 for 4k**
- sound was measured from loudness data, not listened to

**where the brief and the video don't match**

| the brief expected | what is really there |
|---|---|
| 8 sections | it lists 7. all 7 are below |
| spoken words in the hook | nobody speaks, ever |
| mid-motion entry on frame 1 | a tiny figure lying in the dark, barely visible |
| physical suffering before the first equation | no. `1+1=2` lands at 19s and the first fight is at 4:06 |
| picture first, symbol second | flipped here. the **symbols are the objects** |
| force vectors, speedometers | none. there are live numbers |
| eyes and brows | none. the head is an empty ring |
| dutch tilt | yes, the grid tilts inside the circle from 633.5s |

one more thing: this shows **what** the video does. it can't prove **why** people watch. that needs retention data.

---

### 1. MASTER STORYTELLING & RETENTION ARCHITECTURE (TOP PRIORITY)

**the story in one line:** a stick figure learns maths from `1` upward by poking it, wakes up an equation that fights back, wins too hard, breaks the world, saves the enemy and gets sent home by it.

#### 0:00 to 0:10 hook anatomy

| time | what happens | job |
|---|---|---|
| 0.0 to 1.2 | tiny orange figure lying in the dark, very wide, silent | where is this |
| 1.3 to 1.9 | sits up, first sound at 1.35s | someone's alive |
| 3.42 | hard cut in, about 5x bigger | now you know who to follow |
| 5.0 to 5.3 | stands | |
| 6.0 to 6.5 | looks up | makes **you** want to look up |
| 6.5 to 7.0 | camera pulls up and out, shows a `1` | the question |
| 7.0 to 11 | the `1` floats down like a feather | it's an object, not text |

- **0:00 to 0:03 interrupt:** emptiness and a dot of orange. no action
- **0:03 to 0:07 stakes:** exact words: none. "where am i"
- **0:07 to 0:10 micro payoff:** a plain `1`. weird and simple at once

**weakest hook of the first three.** first touch is at 13.4s, first result (`1+1=2`) at 19.0s. it works for a famous channel. for a new one, start at the poke.

what it does well: **the head turn does the pointing.** the figure looks up about half a second before the camera moves. free viewer steering.

#### the story beats

| # | time | beat | tension |
|---|---|---|---|
| 1 | 0:00 to 1:00 | finds `1`, learns plus, gets to 100, victory arms | play |
| 2 | 1:00 to 1:10 | camera goes huge, figure alone, sits down sad | empty |
| 3 | 1:10 to 1:40 | breaks a bar off `=`, minus is born | play |
| 4 | 1:40 to 1:51 | `−1` turns into `e^(iπ)`. it's scared, opens a door and runs | **first mystery** |
| 5 | 1:51 to 4:01 | looks for it, learns negatives, times, divide, powers, roots, `i` | ladder |
| 6 | 4:01 to 5:15 | `i×i×i` brings `e` back. fight 1 | high |
| 7 | 5:15 to 7:19 | quiet: axes, circle, radians, π, sine and cosine, ribbon | wonder |
| 8 | 7:19 to 8:18 | builds `e^(iπ)` himself. fight 2, now both have tools | high |
| 9 | 8:18 to 8:40 | `e` splits into an army, the figure folds a function into a gun | escalation |
| 10 | 8:40 to 9:41 | shooter: runs, rides lines, steals `∞` | power fantasy |
| 11 | 9:41 to 10:10 | survivors build a giant out of equations, it takes the shot and makes a sword from it | **the turn** |
| 12 | 10:10 to 10:18 | gun lost, on hands and knees inside the circle | all is lost |
| 13 | 10:18 to 11:14 | floats up, turns the circle into a cannon, `r=100` | revenge |
| 14 | 11:14 to 11:45 | the screen goes white, `e` alone under the wreck, the figure jumps into the beam to reach it | **change of heart** |
| 15 | 11:45 to 11:59 | they fall through the floor, it cracks, they escape by the door | rescue |
| 16 | 11:59 to 12:53 | kneels, begs, mimes "home". the beam is still running | quiet, best acting |
| 17 | 12:53 to 13:25 | `e` turns off the beam, builds a portal, they wave | release |
| 18 | 13:25 to 13:57 | `e` is alone, then ζ, φ, δ and something giant arrive. "the + end" | warm, sequel door |

**the engine under it:** learn one thing, then use it as something physical. it never stops.

| maths thing | becomes |
|---|---|
| `+1` and `−1` | swords, a clash leaves a `0` (285 to 292s) |
| `×` | sticks to the legs, speed boost (273.5s) |
| `−` | thrown at `e`, flips its direction (275.5s) |
| two 2s | a bow that shoots 4s (292.8 to 294.3s) |
| circle and π | a shield, then a battering ram `8πr²` (465 to 470s) |
| sine on a dot | a laser (497.5s) |
| `9×tan` | a gun `f(•)` (510 to 513s) |
| `∞` | rapid fire upgrade (565 to 570s) |
| integral sign | a giant sword that leaves the shaded area behind it (604s on) |
| ribbon of sine and cosine | a staircase (450 to 452s), then a world-ending beam (635s on) |

**the enemy works the same way.** its powers are only things that are truly equal to it: `cos(π)+i sin(π)`, a series that fires its own terms, four `e`s in two fractions. it changes shape, never identity. that's why it feels fair.

**set-ups that pay off later**

| set up | paid off | gap |
|---|---|---|
| `e` opens a door and leaves, 110s | figure asks for that same door at 738s, gets it at 753s | 10.7 minutes |
| `i×i×i` left on the floor, 241s | figure crashes back into it at 309.5s and uses it to learn | 68s |
| i flips things, four times is home, 241s | the door only leads back: `i⁴ = 1`, 757 to 758s | 8.6 minutes |
| `θ/r=π` left on the floor, 399s | `e` crashes into it and turns it into a weapon, 471s | 72s |
| e needs a hand | at 731.5s it bends its tail into an arm and offers it | 4 minutes after the war starts |
| powers of 4 make 1d, 2d, 3d, 4d, 195 to 200s | the portal climbs dimensions, 788 to 793s | 9.9 minutes |

#### the "visual experience first, math second" law

different version of the rule: **do the thing by accident, then see its name.**

| idea | accident | result on screen |
|---|---|---|
| minus | snaps a bar off `=` and swishes it, 79.8 to 82.5s | `100−1=99`, 84s |
| times | rotates a `+`, 142.5s | `3×3` drawn as rows of ones |
| divide | pulls a stroke off, 154.5s | subtracts 2 three times with a counter |
| `0^`, negative and half powers | keeps tapping the exponent | `4⁰=1`, `4⁻¹=1/4`, `4^½=2` |
| imaginary number | keeps lowering the number in a root, 226 to 230s | `√−1 = i` |
| imaginary axis | throws `i` upward, 318.5s | the axis draws itself along the throw |
| circle | swings an arm, 335s | unit circle |
| `r` and `θ` | peels the arc off and lays it straight, 346 to 352s | length 1 = r |

the best teaching trick: **the ones never lie.** each step is shown with real piles of `1`. `3×4`, `4×3`, `2×6` are the same 12 ones regrouping live (148 to 151s).

honest gap: after about 6:55 the maths stops teaching and becomes decoration. nobody learns taylor series or integrals here. they're rewards for people who know them.

#### attention resets and re-hooks

kind: **T** twist, **S** scale or shot jump, **C** comedy, **N** new rule or tool

| time | kind | what |
|---|---|---|
| 3.42 | S | cut in |
| 6.8 | T | a `1` |
| 13.8 | N | poke, it answers `=1` |
| 19.0 | N | `1+1=2` |
| 30.5 | S | pull back, counting speeds up |
| 45.25 | N | `(1+1)` |
| 53.5 | C | 20 is heavy to lift |
| 59.0 | T | 100, victory arms |
| 60.14 | S | cut very wide |
| 67.4 | S | cut in |
| 72.5 | N | sum collapses to `1+99` |
| 80.0 | N | minus is born, used as a sword |
| 89.0 | N | down to 0 |
| 94.0 | N | −1 |
| 99.75 | T | −1 turns into `e^(iπ)` |
| 103.5 | C | it flinches |
| 109.75 | T | the door |
| 119.04 | S | cut |
| 126.0 | C | pokes −1 again hoping |
| 136.0 | N | two minuses make a plus |
| 143.0 | N | plus becomes times |
| 148.0 | N | same 12 ones regroup |
| 154.5 | N | divide |
| 159.5 | N | counter |
| 168.75 | C | ÷0 never stops |
| 173.8 | S | cut in |
| 183.75 | N | powers |
| 188.5 | S | 8x8 wall of ones |
| 195.5 | T | it becomes a cube |
| 200.3 | S | 5th power, wall of ones |
| 209.0 | N | power of 0 |
| 217.5 | N | power of half |
| 224.2 | S | chasing the digits of √2 |
| 230.0 | T | `i` |
| 240.75 | T | `e` is back |
| 246.5 | T | it grows teeth |
| 252.5 | T | door trick backfires |
| 256.5 | T | turns into cos and sin |
| 262.5 | N | rides a π arc |
| 273.5 | C | × on the legs |
| 276.0 | C | minus flips it |
| 281.0 | N | ±1 swords |
| 293.0 | N | bow |
| 295.5 | T | catches the arrow |
| 309.5 | T | crashes into the old equation |
| 312.75 | T | the i loses its dot |
| 318.5 | N | imaginary axis |
| 328.75 | N | real axis |
| 335.0 | N | circle |
| 346.0 | N | arc peeled off |
| 356.5 | S | circle grows, pull back |
| 384.0 | N | θ spins the radius |
| 396.75 | T | it counts to π |
| 404.0 | N | π splits into hammers |
| 409.75 | N | sine wave |
| 415.25 | N | cosine wave |
| 425.97 | S | cut in |
| 430.25 | T | waves twist into a ribbon |
| 439.0 | T | he builds `e` himself |
| 440.5 | T | it breaks free |
| 445.0 | N | arc as a sword |
| 450.75 | C | ribbon as stairs |
| 452.65 | T | bow shot |
| 455.0 | T | `e` becomes a series |
| 465.0 | N | circle shield |
| 469.5 | C | ×8 ram |
| 473.25 | T | `e` uses his old formula |
| 477.25 | T | trapped in the circle |
| 488.0 | T | series again |
| 497.5 | T | sine laser |
| 505.0 | T | splits into four |
| 512.0 | N | the gun |
| 516.75 | S | army reveal |
| 521.0 | T | first shot |
| 541.0 | N | shoots a road |
| 549.75 | T | a flock of Σ |
| 563.5 | N | `+7i` lifts him |
| 565.5 | T | steals `∞` |
| 570.0 | T | wipes a whole line |
| 580.0 | N | wall gets thicker each shot |
| 587.0 | T | the giant builds itself |
| 598.75 | T | it catches the shot |
| 604.0 | T | area sword |
| 611.75 | T | thrown back, all lost |
| 618.0 | N | `9i+` lifts the whole circle |
| 624.0 | T | the giant grows more `e`s |
| 633.5 | N | circle becomes a turret |
| 637.2 | T | cannon hit |
| 650.0 | T | the sword breaks |
| 659.6 | S | `r=100` |
| 667.5 | T | full beam |
| 671.5 | T | `e` hides behind its door |
| 676.8 | T | he jumps into his own beam |
| 685.2 | T | the world flips to white |
| 694.5 | T | the floor cracks |
| 700.25 | T | hands on head |
| 709.0 | T | saved through the door |
| 722.5 | T | he begs |
| 731.5 | T | `e` offers a hand |
| 738.25 | C | draws a door in the air |
| 753.0 | T | the door |
| 758.0 | T | it goes nowhere |
| 772.0 | T | beam off |
| 776.5 | T | circle floats down |
| 789.5 | N | portal climbs the dimensions |
| 798.38 | S | close-up goodbye |
| 805.5 | T | gone, `= −1` is left |
| 814.0 | T | ζ walks in |
| 818.0 | S | something giant behind them |
| 829.75 | C | "the + end" |

that's 110 resets in 837 seconds, **about one every 8 seconds**. close to 01 and 02 (7s).

**the longest hole:** 359 to 384s. tiny `r=5` text, a number wiggling, nothing new for about 25 seconds. second one: 111 to 126s.

#### ending

- **emotional punchline:** the enemy sends him home. what's left on screen is `e^(iπ) = −1`, the most famous version of itself, held about 2.5s (805.5 to 808s)
- **last twist:** `e` isn't alone, then a huge dark shape (looks like the letter aleph, a guess) walks off with them
- **text:** "the + end" is a maths joke. shows at 829.75s while the walk is still going, off at 837.21s, then black
- fluff: zero. no sponsor, no subscribe card
- the sad beat and the happy beat are about 8s apart. he leaves, one breath, friends arrive

---

### 2. CAMERA MOVEMENTS, CAMERA ANGLES & VIRTUAL CINEMATOGRAPHY

#### angles and psychological framing

| angle | used? |
|---|---|
| eye level, flat side view | nearly all of it |
| low or high angle | no |
| dutch tilt | yes. 633.5 to 685s the grid leans as the circle turns into a turret. it says "aiming" and "unstable" at once |
| rolled 90° | yes. 685.9 to 691s the floor is vertical and they drift sideways, so nobody knows which way is down |

power is size again. at 596.5s the giant and the figure share a frame at about 25 to 1.

#### shot scale

height of the biggest orange piece on screen as share of the frame, when he's visible (77% of the film):

| | share |
|---|---|
| smallest 10% | under 9% |
| middle | 26% |
| largest 10% | over 46% |
| top 1% | 67% |

bigger than video 01 (17.5%) and 02 (19%). the numbers have to be readable, so the camera stays closer.

#### hard cuts

confirmed by looking at neighbouring frames:

`3.42, 8.55, 60.14, 67.40, 108.11, 119.04, 173.80, 265.85, 299.30, 425.97, 432.68, 453.29, 456.67, 470.85, 475.89, 479.85, 481.61, 500.67, 509.34, 520.10, 545.55, 552.05, 567.86, 577.79, 590.47, 596.47, 610.74, 615.28, 623.87, 636.68, 640.93, 644.64, 661.54, 663.20, 668.42, 672.71, 677.39, 680.60, 699.82, 718.30, 727.27, 765.64, 769.39, 775.78, 798.38, 800.51`

46 total, but look at the split:

| part | cuts | rate |
|---|---|---|
| 0 to 425s, learning | 9 | one every 47s |
| 425 to 805s, war and goodbye | 37 | one every 10s |

**that's a real rule: don't cut while teaching, cut when two sides are fighting.** the lesson needs one unbroken place. the fight needs both faces.

#### zoom curves (measured on the figure's height)

| time | move | change | length | shape |
|---|---|---|---|---|
| 6.46 to 7.0 | look up reveal | 318 to 158 px, **2x** | 0.55s | fast start, soft tail |
| 115.1 to 116.2 | he's lost | 208 to 52, **4x** | 1.1s | ease in and out |
| 224.1 to 224.6 | digits run away | 320 to 96, **3.3x** | 0.5s | ease in and out |
| 231.7 to 232.3 | shock on `i` | 258 to 358, **1.4x** in | 0.6s | small, soft |
| 356.4 to 357.3 | circle grows | 366 to 94, **3.9x** | 0.9s | ease in and out |
| 613.8 to 614.3 | all is lost | 132 to 26, **5x** | 0.5s | whip, then a full hold |
| 616.1 to 616.9 | he decides | 256 to 614 in, but he's also standing up | 0.8s | slow start |
| 618.5 to 619.5 | circle lifts off | 614 to 16, **38x** | 1.0s | 614, 396, 114, 60, 28 |
| 666.4 to 666.5 | cannon | close-up to whole world | 4 frames | whip hidden by the flash |
| 780.8 to 781.4 | goodbye | 308 to 112, **2.8x** | 0.6s | soft |

no overshoot found on any of them.

**the 616 to 619s pair is the best camera move in the film.** push in while he makes up his mind, then blow out 38x when he acts. small thought, huge consequence.

#### follow tracking

- run at 529 to 533s: he drifts about 154 px sideways inside the frame, much looser than video 02 (about 20 px)
- empty frame trick again: 108.1s (one beat), 251.8s, 582s, 610.75s, then the hero or the target slides in

#### impact shake

there's no floor line here, so whole-frame shift was measured. that only works when the shot isn't already moving.

| time | hit | result |
|---|---|---|
| 200.3 | wall of ones lands | small bump, 7, 5, 3, 1 px over 4 frames |
| 452.65 | bow shot | none |
| 521 | first gunshot | none measurable |
| 570 | infinite beam | moves for about 6 frames, too bright to trust the size |
| 667.75 to 668.25 | full cannon | **rumble.** shifts up and down 2 to 12 px and flips direction every frame |
| 725.6 to 727 | the same beam from far away | none, dead still |

so the first shots have **no shake** and only the biggest weapon rumbles. small guns stay clean so the cannon has somewhere to go.

#### composition and safe zones

- maths sits at the figure's chest or reaching height, because he has to touch it
- the two sides of a fight stay left and right: enemy left, hero right, almost always
- text goes tiny in wide shots: `r=5` at 360 to 372s and the army from 517s. lost on a phone

---

### 3. CHARACTER MOVEMENTS, SPEED, SMOOTHNESS & EASING CURVES

#### speed contrast

| mode | example | numbers |
|---|---|---|
| dead still | 62.1 to 67.3s alone, 116.2 to 119s, 619.8 to 622s, 805.8 to 808.9s | 2 to 5s each |
| acting | begging, 720 to 750s | body stays put, only head and arms move, 1 or 2 poses a second |
| boosted run | 273.6 to 275.5s | the silhouette repeats every 2 frames, twice the 4 frame step of videos 01 and 02 |
| melee | 285 to 292s | about one hit a second |
| spin up | portal, 789 to 793s | counts 2, 4, 6, 8, then 21, 27, 33, 51, 83, ∞ |

true slow motion: none seen. **stillness does that job.**

#### easing

- **weight:** 20 is lifted with bent legs and a long strain (53.5 to 58s). `1` floats like a feather (7 to 11s). bigger number, more work
- **anticipation:** hammers go up and stay up 1.0s before the biggest shot (665.25 to 666.25s). earlier shots get about 0.25 to 0.5s
- **follow through:** legs trail when he's thrown (611s) and when he falls (567.9s)
- **settle:** numbers slide to their new place with a soft stop. use 0.93 per frame at 60 fps

#### rig and expressiveness

- same rig as video 02: outline ring head, curved even limbs, no hands, no feet, no face
- his feelings: hand on chin, hands on head (700.25s), sitting with knees up, hands and knees (612 to 616s), forehead on the floor (723 to 729s)
- **`e` is acting with one bendable letter.** it mirrors itself to "turn around", leans, opens its loop into jagged teeth (246.5s), turns its tail into legs, then into a hand (731.5s) and a wave (797s)
- mirrored letter = facing the other way. that one rule makes every glance readable

---

### 4. STUDIO POLISH, LIGHTING & VISUAL CRAFT

#### depth and layers

- black void with one soft grey floor glow. brighter when the camera is far, so wide shots don't die
- grid only exists inside the circle. so you always know if you're inside or out
- real 3d for the door, the cube of ones, the ribbon and the cannon

#### lighting and post

| effect | used? |
|---|---|
| rim light | no |
| glow | only on impacts and beams |
| light on the character | yes. orange goes yellow when the cannon fires (641.5, 643.5s) |
| directional shadow | yes, and it's the best shot: the giant and `e` cast long black streaks in the beam (669.3 to 681s) |
| bloom to pure white | 668.88 to 669.25s, average brightness **255 of 255** |
| full inversion | from 685.2s the world is black lines on white |
| depth of field blur | no |

flash brightness, average frame out of 255:

| time | what | curve per frame |
|---|---|---|
| 200.3 | wall of ones | 13, 22, 25, holds 27 |
| 570.0 | first infinite shot | 16, 33, 29, **41**, 30, 24, 18 |
| 597.9 | caught shot | 8, 42, 44, **45**, 0, 1, 8 |
| 635.4 | first cannon shot | 3, 39, 66, **110**, 94, 74, then climbs 42 to 88 over 0.8s |
| 637.2 | cannon lands | 17, 20, 24, 30, 41, 69, **197**, fades over about 20 frames |
| 648.7 | hits the giant | 23, 60, **166**, fades |
| 667.5 | `r=100` cannon | 25, **201**, 211, 217, slow fall to 122 |
| 668.88 | from the giant's side | 25, **255**, holds 10 frames, stays above 200 |

**brightness is the power level.** average picture light by part: about 9 for the first 10 minutes, 26 at 640s, 83 at 660s, **215 at 680s**, 158 at 700s, then back to 9 by 740s. the film saves white for the moment he goes too far. that's story told by exposure.

photosensitivity: 641.5 to 650s has strong flashes roughly once a second. don't go faster than that, and offer a toned down cut.

#### colour

| colour | meaning |
|---|---|
| black and white | maths |
| grey | counters, dead zeros, shaded area |
| orange | the hero, only him |
| yellow | orange under strong light |

fewest colours of the three so far. **one coloured thing in 14 minutes.** that's why you can find him at 5% of the frame inside a swarm.

#### type choreography

- clean sans for numbers, serif italic for `f`, `n` and ζ
- symbols have weight, get thrown, break and fall over. they never fade in like captions
- multi digit answers count up live
- a spent value explodes into its own long decimals (456 to 470s). the debris is the number
- dead enemy = `0`

---

### 5. REAL-WORLD ENVIRONMENT EFFECTS & PHYSICS SIMULATION

#### ground and terrain

| terrain | time | how it behaves |
|---|---|---|
| flat floor glow | most of it | solid |
| ribbon | 435 to 438s, 450 to 456s | walkable, moves like an escalator |
| circle wall | 476 to 685s | cage, then home base, then turret |
| fired line | 541 to 552s | slope you can ride up |
| under the floor | 685 to 713s | no gravity. black cracks chase them, tagged `√−1`, `√−4`, `√−8` |

**under the floor is the smart one.** the floor is the real line. below it only roots of negative numbers exist. place = idea.

#### particles

| time | effect | detail |
|---|---|---|
| 289 to 292 | round white glow, then a big grey `0` | one per clash |
| 446 to 450 | white glow and slash arc | sword hits |
| 456 to 470 | number shards | digits spread into a ring, gone in about 0.25s |
| 521 | muzzle flash, ring | bullets drag a tan curve |
| 570 to 576 | beam, tilted lines, row of `0` | lines fade in under 1s |
| 604 to 610 | shaded wedge with a grid | stays about 0.25s behind the sword |
| 637.2, 639.6, 645.4 | sparks, dome, thin horizontal streak, dust | dust is gone in about 1.5s, rubble **stays** |
| 669 to 681 | black streaks around whatever blocks the beam | ragged edges, flicker every frame |
| 681.75 | shadow splash | rescue lands as a dark burst on white |
| 694.5 to 709 | cracks | grow in bursts, thick at the floor, thin at the tip |

- rain, wind, sweat, foot dust: not present

#### telemetry and maths

- live values: sums, counters, exponents, θ from 0.49 to 3.14 (396.75 to 398.5s), series values, `r`
- force, speed or velocity arrows: none

maths checks done with code:

| on screen | right? |
|---|---|
| series terms 1, 3.14i, −4.93, −5.16i, 4.05, 2.55i, −1.33, −0.59i, 0.23, 0.08i | yes, cut off instead of rounded |
| those terms add up to −1 | yes, by about 20 terms |
| `r − θe^(iπ) = r + θ` | yes |
| the giant's arm, `e^(2i² log((1−i)/(1+i)))` | yes, it's another way to write −1 |
| portal sum = `e^π` | yes, 23.14. each term is the volume of an even dimension unit ball, which is what the drawing shows |
| `6÷0` runs forever | fair as a joke. real answer is "undefined" |

nothing wrong was found, but not every tiny label was checked.

can't tell from the video if any motion was simulated or drawn by hand.

---

### 6. AUDIO RHYTHM, VOICE CADENCE & SFX SYNC

#### voice

zero words. words a minute: 0. no captions either.

#### sound density

sudden loudness rises, counted automatically, plus average level:

| part | hits per second | average level |
|---|---|---|
| learning 0 to 240s | 0.75 | about -22 dB |
| fight 1 and circle lesson 240 to 440s | 0.7 | about -21 dB |
| fight 2, army, giant 440 to 610s | 0.55 | about -18 dB |
| cannon and white world 610 to 720s | 0.3 | about -16 dB |
| peace and goodbye 720 to 842s | 1.3 | about -20 dB |

same pattern as 01 and 02: **small clear sounds in calm parts, one wall of sound in loud parts.** loud to quiet gap is only about 6 to 8 dB.

#### silence

true silence: the first 1.25s and the last 2s. nothing else. level drops do the work.

- **best one: 601 to 602.5s.** it sits at -28 dB while the camera creeps toward the giant's face, then -15 dB from 604.5s when the sword swings. about 13 dB of contrast
- 720 to 721s: -29 dB right after the escape, from about -15 dB at 717s. the war ends in your ears first
- 795s: -26 dB before the goodbye

#### risers and hits

- **cannon:** -25 dB at 641s, -16 at 641.5s. short gap, then the shot, again and again
- **the big one:** -21 dB while the hammers are held up (665.5s), then -13.5 by 667.5s
- **sync:** gun fires 570.03s, sound jumps in the same half second. dive back into the circle at 611.7s matches the 611.75s peak
- loudest single peaks: -7.5 dB at 787.4s (the circle shrinks into him), -9.5 at 722.35s, -10.3 at 611.75s, -10.7 at 452.65s
- **odd finding:** the loudest single peak is in the quiet ending, not the war. the white beam is loud on average (-12 to -14 dB) but has no peak on top. same mix problem as video 02

---

### 7. STEALABLE MASTER TECHNIQUES & ANTI-PATTERNS

#### top 5 rules

**1. make the concept a thing you can hold, break and throw.** he doesn't write minus, he snaps it off. for physics: friction is a rough patch you peel off the floor and stick on a wheel.

**2. every lesson must come back as a weapon.** plus becomes a sword 4 minutes later. plan backwards: pick the final fight, list the tools in it, then teach only those.

**3. the enemy may only use true facts about itself.** no random powers. if gravity is the villain it can pull, bend and speed things up. nothing else.

**4. let the hero win too hard.** the turn isn't "the enemy is strong". it's "look what i did". white screen, tiny scared `e`, then he jumps into his own beam.

**5. save cuts and brightness for the war.** 9 cuts in the first 7 minutes, 37 in the next 6. brightness 9, then 215.

#### flaws to avoid

- **slow stretches:** 111 to 126s and 359 to 384s. cut both to under 10s
- **14 minutes.** the enemy shows up at 99.75s and the first fight is at 246s. too late for a new channel
- **clutter:** the Σ flock (549 to 560s) is white on white with a hero at 5%
- **shooter part repeats:** 529 to 541s is run and shoot with no new idea
- **after about 415s it stops teaching.** great spectacle, zero learning for most people. for our show the final fight has to use the lesson, not a harder one
- **the hero is gone for long stretches:** about 582 to 590s, 602 to 608s and 623 to 631.5s
- **don't copy the look.** orange ring-head figure, black void, walking `e^(iπ)`, "animation vs" are his. take the structure and timing only

#### use this in our 60 fps renderer

| thing | value at 60 fps, 4k |
|---|---|
| look up, then camera moves | head first, camera 30 frames later |
| reveal pull back | 2x over 33 frames, soft tail |
| lost and alone pull back | 4x over 66 frames, then hold 120+ |
| decision push, action blow out | in over 48 frames, out 38x over 60 |
| small hit | no shake |
| medium hit | 20, 15, 9, 3 px over 10 frames |
| biggest weapon | rumble 6 to 36 px, flip every 2 to 3 frames, for 30 frames |
| big impact flash | full in 3 frames, fade over 50 |
| hold before the biggest shot | 60 frames |
| area trail behind a swing | lives 15 frames |
| quiet before the attack | about 13 dB down for 90 frames |
| cuts | one every 45s teaching, one every 10s fighting |

---

## appendix: frame batch log

each row is one viewed batch.

| frames | time | what's in it |
|---|---|---|
| hook 1 to 40 | 0 to 3.9 | lying in the dark, sits up, cut in |
| hook 41 to 80 | 4.0 to 7.9 | stands, looks up, `1` revealed |
| hook 81 to 120 | 8.0 to 11.9 | `1` floats down, cut in |
| hook 121 to 150 | 12.0 to 14.9 | pokes it, `=1` |
| 1 to 40 | 15.00 to 24.75 | bar pulled off `=`, `1+1=2` |
| 41 to 80 | 25.00 to 34.75 | `=3`, pull back, counts up to 10 |
| 81 to 120 | 35.00 to 44.75 | 11 and 12, pulls out a 2 |
| 121 to 160 | 45.00 to 54.75 | brackets, 20, starts lifting it |
| 161 to 200 | 55.00 to 64.75 | reaches 100, victory arms, cut very wide |
| 201 to 240 | 65.00 to 74.75 | alone, cut in, sits sad, `1+99=100` |
| 241 to 280 | 75.00 to 84.75 | breaks off a minus, `100−1`, 98 |
| 281 to 320 | 85.00 to 94.75 | counts down to 0, −1 |
| 321 to 360 | 95.00 to 104.75 | puzzled, −1 turns into `e^(iπ)`, it flinches |
| 361 to 400 | 105.00 to 114.75 | runs, door, gone, he searches |
| 401 to 440 | 115.00 to 124.75 | pull back, cut, `−1=−1` |
| 441 to 480 | 125.00 to 134.75 | pokes −1 again, −2, −3, thinks |
| 481 to 520 | 135.00 to 144.75 | double minus, plus becomes times, 3×3 |
| 521 to 560 | 145.00 to 154.75 | ones regroup, 12=6×2, slash |
| 561 to 600 | 155.00 to 164.75 | divide with a counter |
| 601 to 640 | 165.00 to 174.75 | 6÷3, 6÷1, 6÷0 column, cut in |
| 641 to 680 | 175.00 to 184.75 | ÷ to minus, `6+6`, 6×6=36 |
| 681 to 720 | 185.00 to 194.75 | 6², wall of ones, 4² |
| 721 to 760 | 195.00 to 204.75 | cube, 4th and 5th power, 1024 |
| 761 to 800 | 205.00 to 214.75 | powers down to 4⁰, 1/4, half power |
| 801 to 840 | 215.00 to 224.75 | square root, √2 digits |
| 841 to 880 | 225.00 to 234.75 | √1, √0, `i` |
| 881 to 920 | 235.00 to 244.75 | 2i, i×i=−1, `e` returns |
| 921 to 960 | 245.00 to 254.75 | teeth, chase, door trick, −e |
| 961 to 1000 | 255.00 to 264.75 | dive, cos and sin form, π arc |
| 1001 to 1040 | 265.00 to 274.75 | chase, × on legs, minus thrown |
| 1041 to 1080 | 275.00 to 284.75 | −e flips, standoff with ±1 swords |
| 1081 to 1120 | 285.00 to 294.75 | sword clashes, bow built and fired |
| 1121 to 1160 | 295.00 to 304.75 | arrow caught, tiny figures in the air |
| 1161 to 1200 | 305.00 to 314.75 | both arc up, crash into the old equation, i loses its dot |
| 1201 to 1240 | 315.00 to 324.75 | imaginary axis, 5i, −i, real axis |
| 1241 to 1280 | 325.00 to 334.75 | real axis, both axes |
| 1281 to 1320 | 335.00 to 344.75 | circle, radians, leftover 0.283 |
| 1321 to 1360 | 345.00 to 354.75 | arc peeled straight, cloned |
| 1361 to 1400 | 355.00 to 364.75 | circle grows, `θr=` |
| 1401 to 1440 | 365.00 to 374.75 | r=5, r=7, r=3 |
| 1441 to 1480 | 375.00 to 384.75 | θ wiggled, not much happens, tilting bar |
| 1481 to 1520 | 385.00 to 394.75 | r=1, θ/r, counts to π |
| 1521 to 1560 | 395.00 to 404.75 | π, arms up, π splits into two hammers |
| 1561 to 1600 | 405.00 to 414.75 | weapon poses, sine wave |
| 1601 to 1640 | 415.00 to 424.75 | cosine wave, both |
| 1641 to 1680 | 425.00 to 434.75 | cut in, i added, ribbon, cut in |
| 1681 to 1720 | 435.00 to 444.75 | walks the ribbon, builds `e`, it breaks free, thrown |
| 1721 to 1760 | 445.00 to 454.75 | arc sword clashes, stairs, bow, series form |
| 1761 to 1800 | 455.00 to 464.75 | terms fired as missiles, takes π |
| 1801 to 1840 | 465.00 to 474.75 | shield, ×8 ram, `e` thrown back, new formula |
| 1841 to 1880 | 475.00 to 484.75 | trapped in the growing circle, reeled in |
| 1881 to 1920 | 485.00 to 494.75 | ring, series again, dodging |
| 1921 to 1960 | 495.00 to 504.75 | dot grabbed, sine laser, `9×`, recovers |
| 1961 to 2000 | 505.00 to 514.75 | `e` splits, army grows, gun assembled |
| 2001 to 2040 | 515.00 to 524.75 | walks to the wall, army reveal, fires |
| 2041 to 2080 | 525.00 to 534.75 | runs and shoots, wall |
| 2081 to 2120 | 535.00 to 544.75 | wall, road fired, radius ride |
| 2121 to 2160 | 545.00 to 554.75 | airborne, Σ flock, cut |
| 2161 to 2200 | 555.00 to 564.75 | swarm, falls, army below, `+7i` |
| 2201 to 2240 | 565.00 to 574.75 | steals ∞, falls back in, infinite shots |
| 2241 to 2280 | 575.00 to 584.75 | beam at the wall, wall thickens, squeezes out |
| 2281 to 2320 | 585.00 to 594.75 | survivors rebuild, equations stack up |
| 2321 to 2360 | 595.00 to 604.75 | giant finished, close-up, shot caught, ∫ sword |
| 2361 to 2400 | 605.00 to 614.75 | sword swings, gun lost, thrown into the circle |
| 2401 to 2440 | 615.00 to 624.75 | stands, `9i+`, circle rises, giant refills |
| 2441 to 2480 | 625.00 to 634.75 | giant with its army, circle turns into a turret |
| 2481 to 2520 | 635.00 to 644.75 | cannon shots, army hit |
| 2521 to 2560 | 645.00 to 654.75 | beams close in, sword breaks, giant falls |
| 2561 to 2600 | 655.00 to 664.75 | `r=10×10`, giant can't rise, re-aims |
| 2601 to 2640 | 665.00 to 674.75 | full beam, white, `e` behind its door, he builds a ball |
| 2641 to 2680 | 675.00 to 684.75 | rolls into the beam, shadow streaks, lands next to `e` |
| 2681 to 2720 | 685.00 to 694.75 | world flips to white, drifting under the floor |
| 2721 to 2760 | 695.00 to 704.75 | cracks chase, hands on head, he swims to `e` |
| 2761 to 2800 | 705.00 to 714.75 | grabs `e`, `×i`, door, out, landing |
| 2801 to 2840 | 715.00 to 724.75 | lying together, beam overhead, he kneels and bows |
| 2841 to 2880 | 725.00 to 734.75 | beam far shot, `e` offers a hand |
| 2881 to 2920 | 735.00 to 744.75 | mimes home, draws a door |
| 2921 to 2960 | 745.00 to 754.75 | `×` between them, `e` jumps, opens the door |
| 2961 to 3000 | 755.00 to 764.75 | door goes nowhere, he slumps, `e` leaves |
| 3001 to 3040 | 765.00 to 774.75 | `e` reaches the cannon, beam ends, circle comes down |
| 3041 to 3080 | 775.00 to 784.75 | circle lands, he steps in, series form |
| 3081 to 3120 | 785.00 to 794.75 | portal grows through the dimensions |
| 3121 to 3160 | 795.00 to 804.75 | wave goodbye, he fades |
| 3161 to 3200 | 805.00 to 814.75 | `= −1`, `e` alone, ζ and φ arrive |
| 3201 to 3240 | 815.00 to 824.75 | δ joins, giant shape passes, they walk off |
| 3241 to 3280 | 825.00 to 834.75 | long walk, "the + end" |
| 3281 to 3310 | 835.00 to 842.25 | text off, black |
