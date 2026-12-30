# 05 physics and environment fx

tags: `[01]` to `[05]` measured in audits, `[test]` tested in our own setup, `[own]` our choice. 60 fps, 4k pixels.

**we teach physics, so the numbers come before the looks.** if a shot looks great and the number is wrong, the shot is wrong.

## 1. two kinds of motion

| | decoration | lesson |
|---|---|---|
| examples | rubble, ragdoll, debris, crowds | the block, ramp, ball or fall we're explaining |
| engine | `DeterministicPhysicsWorld` | `DeterministicPhysicsWorld`, or the **exact formula** |
| shows numbers | never | yes |

our world uses matter-js only for collisions. friction, drag and pendulums are our own code and match the textbook within 2 to 4% `[test]`, see `renderer/tests/physics.test.ts`.

why: matter-js friction isn't real friction `[test]`. a block sliding on a flat floor, slide distance against real physics:

| substeps | 1 | 2 | 4 (ours) | 8 |
|---|---|---|---|---|
| distance | 0.5 to 0.6x | about 1.0 to 1.1x | **1.8x to 1.9x** | 2.5 to 2.6x |

and on a ramp the block crept at every angle and let go at about 30 to 34° for both μ = 0.3 and μ = 0.5. real answers are 16.7° and 26.6°. **never use raw matter-js for a friction lesson.** free fall is fine, it's within 1%, but only with `frictionAir: 0`.

lesson formulas, x in metres, t in seconds:

- fall: `y = ½ g t²`
- sliding: `a = μ g`, stops after `v² / (2 μ g)`
- ramp: slips when `tan θ > μ`, then `a = g (sin θ − μ cos θ)`
- friction points against the sliding. static friction is only as big as it needs to be, up to `μ N`

## 2. scale

- hero is 1158 px tall and stands for 1.7 m, so **1 m = 681 px**
- real gravity: `engine.gravity.scale = 0.00668`, that's 6680 px/s² `[test]`
- `simulate.ts` uses `0.004` right now. that's **about 5.9 m/s²**, about 60% of earth, so it looks floaty. fine for style, but don't print "9.8" next to it
- if a shot uses fake gravity or slow motion, show the changed value or show no number

## 3. deterministic, always

remotion renders frames out of order in parallel tabs. so:

- physics is a **pure function of the frame number**: run from 0, store every pose, look it up. see `renderer/src/simulate.ts`
- fixed step: `1000 / 60 / 4` ms. one video frame is always 1000/60 ms, cut into 4 slices. lock it per episode
- no `Math.random`, no `Date`, no `requestAnimationFrame`, no `useState` for motion. use remotion's `random("seed-" + i)`
- same for particles, shake, blink, grain, wobble
- **test:** run the sim twice, the output must match exactly
- know the defaults: contact friction = the **lower** of the two bodies, static friction and bounce = the **higher** `[test]`
- nothing moves more than half its own thickness per substep, or it tunnels through. make floors 400 px thick

## 4. the world

- **anything drawn is solid.** lines, letters, equations `[01]` `[02]` `[04]`
- the prop reacts to weight: planks bend at the load, ropes sag `[02]`
- damage stays for the whole scene `[04]`
- terrain changes at least twice per episode `[own]`

## 5. effects

each one is triggered by a **contact event** (frame, point, normal, speed), not placed by hand. strength comes from impact speed.

| effect | trigger | recipe | tag |
|---|---|---|---|
| foot dust | foot lands at running speed or harder | 4 to 7 puffs, 20 to 50 px, grow 2x, gone in 18 to 27 frames, drift back at 20% of foot speed | `[own]` |
| landing dust | body or block lands | low flat cloud, about 42 frames | `[02]` |
| slam shards | hard block hit | grey shards in a V from both corners, about 12 frames | `[01]` |
| drag dust | sliding | trail behind the contact, up to 105 frames for a big block | `[01]` |
| friction sparks | metal or stone sliding over 3 m/s | 2 to 4 per frame, 40 to 110 px streaks, live 8 to 14 frames, fly **with** the sliding body's motion, fall with real gravity | `[own]` |
| hit glow | force on a surface | starts at the contact, fades across the face, 30 to 60 frames. brighter and wider = more newtons | `[02]` |
| shockwave ring | impact over 8 m/s only | thin ring, 0 to 900 px in 24 frames, keep 0.88, line 24 to 4 px, fades by the end. half circle on a floor | shape `[01]` `[02]`, numbers `[own]` |
| wind lines | air speed over 5 m/s, or drag is the lesson | 6 to 12 long lines, bend around the body, move at the real air speed, wake behind it | `[own]` |
| explosion | | grow 36, darken and fade 20, debris is made of **what broke** | `[04]` `[01]` |

- dust and debris go **away from the surface**. off a wall sideways, off a ceiling down `[01]`
- no foot dust while walking, on glass or on ice
- max 150 live particles on screen `[own]`
- smoke and dust are grey, never a third accent
- effects never hide the contact point for more than 6 frames

## 6. force and speed overlays

none of the five videos shows a force arrow. **this is our signature.** `[own]`

- arrow starts at the point where the force acts. gravity starts at the centre of mass
- length = `value * k`, one `k` per scene. **double the force, double the length.** no exceptions
- line 14 px, head 48 px, min length 60 px. below that show a dot
- force = solid, accent A. velocity = dashed, ink. the net force = double line
- number and unit next to the tip, one decimal max, 72 px or more
- value updates **every frame from the same data as the motion**, never typed in by hand
- arrow pops on in 6 frames, on the contact frame
- max **3 arrows** at once. for more, show the net one
- balanced forces are drawn equal and opposite, so the viewer sees zero
- a push pair (newton 3) goes on **two different bodies**, same length
- at a hit the number shows for 40 to 60 frames, then goes `[02]` does this with angles

## reject the shot if

- [ ] a printed number doesn't match the motion within 2%
- [ ] friction or a ramp is taught with raw matter-js
- [ ] arrow lengths don't match their values
- [ ] two runs give different frames
- [ ] an effect plays with no contact
