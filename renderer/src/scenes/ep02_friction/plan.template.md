# ep02: what if friction suddenly disappeared for 10 minutes?

made by `npm run storyboard:ep02`. don't edit this file by hand, change `renderer/src/scenes/ep02_friction/beats.tsx` or `plan.template.md` and run it again. panels are in `storyboard/`.

- **premise:** friction switches off for ten real minutes, and max has to be standing still when it comes back
- **the one lesson:** with nothing to grip, the only way to change your speed is to throw something the other way
- **hook template:** D, the slider
- **the trick:** the clock on screen is the real video clock. off at 0:03, back at 10:03, over at 10:24
- **win condition, drawn at 8:38:** stand still before the edge of the hill. nothing else counts
- **world rule:** solids can't grip solids. air, glue, gravity and hooking round things still work. nobody breaks this rule, not even for a joke
- **cast:** the 6 locked rigs. max is the lead. the kettlebell (tank's own prop) is called brenda

## 3 cold open options (0:00–0:12)

**1. the door (winner).** max sprints down the hall with a sandwich. zippy pulls the slider mid stride. his legs keep running, his speed never changes, and he sails past the door he was running to.
> **Max:** Door in ten seconds. Watch a professional.
> **Zippy:** Ooh. What's this one do? **Gizmo:** Friction.
> **Max:** Why can't I stop? **Maya:** Because stopping needs friction. **Max:** Then I'll brake! **Tank:** With what?

why it wins: it works on mute, max is moving on frame 1, and "with what?" is the question the whole ending answers.

**2. the lamppost.** max hugs a kettlebell and glides past a lamppost at walking speed, screaming.
> **Max:** Somebody stop me! **Zippy:** But you're so slow! **Max:** I KNOW! **Maya:** Forty seconds, Max.

why not: funniest picture, but it needs the hill explained first. it's better at 8:45.

**3. the smoking shorts.** friction comes back for one second and max grinds to a crawl on his own shorts.
> **Max:** My shorts! They're toast! **Maya:** Look down. **Max:** Why am I still moving?

why not: biggest hit, but it gives away the second hiccup.

## open loops

| loop | opens | question | bridge | closes |
|---|---|---|---|---|
| **macro** | 0:14 | what happens if you're moving when friction comes back? | 5:03, a one second taste of it | 10:03, brenda finds out |
| **1** | 0:35 | can max move at all? | 2:17, the answer is behind him | 3:17, he throws brenda |
| **2** | 2:03 | what's still holding the house up? | 2:51, the lamp hook | 4:43, they get out |
| **3** | 4:50 | what did the hill do to the cars? | 5:28, fifty at the bottom | 7:20, bolt finds the mattresses |
| **4** | 6:09 | can he stop after the garage ride? | 8:38, the sketch | 9:46, he stands still |

## set-ups and pay-offs

| planted | what | pays off |
|---|---|---|
| 0:08 | "with what?" | 9:25, max works it out himself |
| 0:21 | the kettlebell in the back of the shot | 2:58, 3:17, 9:32 |
| 1:45 | "screws don't go anywhere" | 10:18, last line |
| 2:32 | the sandwich that never lands | 8:51, two centimetres short |
| 3:04 | hook, don't grip | 4:05 lever, 6:22 ladder, 9:32 brenda |
| 3:21 | the sum that gets him moving | 9:43, same sum stops him |
| 5:06 | "define again" | 8:21, second hiccup |
| 6:02 | tank and brenda wait at the last lamppost | 9:25 |
| 6:55 | the hedge is his only brake | 7:34, it's one twig |

## first 3 seconds, 0.1s grid

30 cells, 6 frames each. shot: WS side follow, because a pinned hero with a moving hall shows speed on mute.

| cell | time | kind | what |
|---|---|---|---|
| 1 | 0.0 | event | max already mid sprint, first footstep |
| 2 | 0.1 | move | hall slides past |
| 3 | 0.2 | move | sandwich wobbles on his palm |
| 4 | 0.3 | move | second step lands |
| 5 | 0.4 | move | cap lifts off his hair |
| 6 | 0.5 | move | "door in ten seconds" starts |
| 7 | 0.6 | event | door slides into the right side of the frame |
| 8 | 0.7 | move | sprint goes on |
| 9 | 0.8 | move | eyes flick to the door |
| 10 | 0.9 | move | head follows the eyes |
| 11 | 1.0 | move | sandwich starts to tip |
| 12 | 1.1 | move | sandwich tips further |
| 13 | 1.2 | event | he catches it without looking |
| 14 | 1.3 | move | smug face |
| 15 | 1.4 | move | "watch a professional" |
| 16 | 1.5 | move | he runs past zippy and a box with a slider |
| 17 | 1.6 | move | zippy's head turns to the box |
| 18 | 1.7 | move | zippy leans in |
| 19 | 1.8 | event | zippy's hand lands on the slider |
| 20 | 1.9 | move | gizmo's hair pops up behind the box |
| 21 | 2.0 | move | gizmo sees it, mouth opens |
| 22 | 2.1 | move | gizmo reaches out |
| 23 | 2.2 | move | slider starts to move |
| 24 | 2.3 | move | halfway, hall lights dip a little |
| 25 | 2.4 | event | cut in: the label says FRICTION |
| 26 | 2.5 | move | knob passes the middle |
| 27 | 2.6 | move | knob keeps going |
| 28 | 2.7 | move | gizmo's fingers miss it |
| 29 | 2.8 | planned hold | knob one hair from OFF |
| 30 | 2.9 | planned hold | all sound drops out. OFF lands on 3.0 |

## the beats

every beat is one attention reset. the letter in the mechanic column is its kind: **T** twist, **S** scale, **C** comedy, **N** new rule. shot size and its reason are in the camera and mechanic columns.

{{BEATS}}

## music map

| Start | Mood | Track | Stinger |
|---|---|---|---|
{{MUSIC}}

## the numbers

from `renderer/src/scenes/ep02_friction/physics.ts`. two inputs are estimates: max's drag area (0.6 m²) and the grip of shorts on tarmac (0.5).

| when | on screen | real sum |
|---|---|---|
| 0:26 | max 0.0, tank 1.05 m/s | 70 kg at 3 m/s into 200 kg, bounce 0.35 |
| 2:38 | max 0.02 m/s | 0.2 kg × 7 m/s ÷ 70 kg |
| 3:21 | 50 × 1.4 = 70 × 1.0 | both sides are 70 kg m/s |
| 5:28 | 14 s, 50 km/h | 100 m at 10%, air drag on: 14.4 s, 13.8 m/s |
| 5:48 | pile 1.2 m to 0.2 m | not a full puddle. frictionless grains still hold about 5.8° ([Peyneau and Roux](https://arxiv.org/abs/0802.1502)) |
| 6:29 | 6.7 m/s | √(2 g × 2.3 m) |
| 8:21 | 6.5 to 1.6 m/s | one second of braking at 0.5 g |
| 8:25 | 1.4 kJ | the kinetic energy that went missing |
| 8:58 | 1.23 to 1.21 m/s | 0.1 kg cap thrown at 10 m/s |
| 9:32 | 1.0 to 0.58 m/s | 70 ÷ 120 of the speed |
| 9:43 | max 0.0, brenda 1.4 m/s | 120 × 0.57 ÷ 50 |
| 9:53 | brenda 50 km/h | bottom of the hill at 9:58.8, before the clock hits zero |

if he doesn't throw her, he goes over the edge with 19.7 s left and is doing about 31 km/h when friction comes back.

## what we know we're bending

- **real friction-off would do far worse.** many more things in a house would let go in the first minute. we show the ones that read on screen and say the rule once
- the clothes problem gets one joke: gizmo's glue
- the hiccup is ours. it's there so people see the danger at 5:03, before it matters

## rule check

**passed, checked by the build or by eye**
- no beat over 8s, never the same reset kind 3 times in a row
- every line fits its beat at 190 words a minute. voice is 53% of the runtime, limit is 60%
- no words on the big hits at 0:26, 3:17, 5:03, 8:21, 9:43, 10:03
- all 101 panels looked at. only the 6 locked rigs, none mirrored
- only max, tank and brenda have a mass on screen

**broken on purpose**
- average reset is 6.2s, rule 01 wants 5s. the storyteller skill asks for 4 to 8s beats, and it wins on structure
- max is off screen for 6 to 7s in 13 beats, rule 01 wants 5s at most. add a cutaway of him when animating
- the 4 story loops stay open for minutes, not 15s, and two pairs overlap. that's the skill's nested loops

**not checked**
- voices, sounds and music. nothing is made yet
- if the jokes land. nobody has watched it
- light, motion and camera moves. panels are stills
