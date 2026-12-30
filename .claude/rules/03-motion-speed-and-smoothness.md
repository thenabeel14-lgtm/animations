# 03 motion, speed and smoothness

tags: `[01]` to `[05]` measured, `[own]` our choice, `[ext]` outside source. times are 60 fps frames. this file replaces the old `motion.md`.

## 1. speed is contrast

| mode | frames | when | tag |
|---|---|---|---|
| whip | 1 to 3 per move | hits, releases, grabs | `[01]` `[05]` |
| run | one step every **10** | chase | `[01]` `[02]` |
| boosted run | one step every **5** | powered up | `[03]` |
| acting | 1 to 2 poses a second | thinking, begging | `[03]` |
| hold, acting | **18 to 36** | between beats | `[01]` `[03]` |
| hold, comedy | **21 to 27** | before a joke or an error | `[01]` |
| hold, discovery | **51 to 75** | before a find | `[01]` |
| hold, after a big hit | 60 | let it land | `[own]` |
| hold, grief or climax | **120 to 144** | after the war | `[01]` |

- **slow motion:** no true slow motion was found in any audited video. stillness did that job. ours: max **one** per episode, 0.25x speed, max 90 frames, only right before contact `[own]`
- for slow motion, sample the simulation at finer time steps. never repeat frames
- holds go right before or right after a hit, never in the middle
- in a real hold nothing moves except breathing: 4 px on the chest, 180 frames per breath `[own]`

## 2. curves

**settle (default):** exponential decay. 90% done in 32 frames, 99% in 64.

```ts
const settle = (start: number, end: number, f: number, keep = 0.93) =>
  end + (start - end) * keep ** f;
```

`keep` is 0.92 to 0.94. it comes from 0.84 per frame at 24 fps, measured in `[01]` and close in `[02]` `[03]` `[05]`.

| move | recipe | tag |
|---|---|---|
| hit | wind up **24+**, travel **1 to 3**, hold the impact pose **18** while only effects move | `[05]` |
| big release | visible strain **60**, release in **3** | `[02]` |
| get up | fold **12 to 24**, rise **15 to 18**, sink about 12 px, stop. head leads, feet planted | `[01]` `[03]` |
| sit up | 20, overshoot 20% of the move, settle | `[01]` |
| fall | speeds up until contact, **no slow down before landing** | `[01]` `[04]` |
| catch the look | head turns first, body or camera follows **30** later | `[03]` |
| heavy lift | bent legs, long strain. bigger number, longer strain | `[03]` |

overshoot:
- body parts and light props: 8 to 20%, one bounce only, 8 to 12 frames `[own]`, matches the one measured in `[01]`
- camera, equations, heavy things: **0**
- linear easing only for conveyor belts, clocks and constant speed physics

anticipation:
- before every jump, throw and swing the hero starts
- **none on things that hit the hero.** that's why they feel sudden `[01]` `[02]`

follow through: legs and arms trail the hip by 3 to 6 frames when thrown or swinging `[own]`

## 3. one clock

pose, props and camera update on the same frames. never put a stepped character under a smooth camera, it jitters `[05]` hook. stepped look = hold every pose, prop and camera value for 4 frames `[04]`.

default is full 60 fps for everything.

## 4. joints

- knees and elbows from two bone ik, not from tweened angles
- limb length changes by **max 2%** unless it's planned squash `[own]`. limbs in `[01]` stay steady
- clamp reach to 98% of full length so a knee never snaps straight `[own]`
- knees bend the way the hero faces. no flipping between frames. keep the last side
- planted foot moves **0 px** while it's planted. check it in world space
- acting limbs are soft curves, runs and hits are sharper `[01]`
- **weird joint check:** plot each joint. any single frame jump over 3x the frames around it is a bug, unless it's a planned hit `[own]`
- ragdoll only for being thrown or falling. acting is keyed. blend ragdoll to keyed over 12 to 18 frames `[own]`

## 5. squash, stretch and smear

none seen on any character in the audits. ours, so keep it light `[own]`:

| thing | max | rule |
|---|---|---|
| head | 10% | keep the area: `sy = 1 / sx` |
| body line | 12% | only on landing, back in 10 frames |
| soft props | 25% | |
| rigid physics objects | **0%** | a steel block never squashes, that teaches the wrong thing |

smears: only when something moves over **300 px in one frame**, max 2 frames, in the direction of travel. not on the same frame as motion blur.

## 6. face

none of the audited characters has a face and they act fine with **spine, head angle and hands**. so body first, face second. the face also makes our hero clearly ours `[own]`:

- two eyes and two brows, no nose. mouth only for a shout or pain
- shown in MS and closer. in WS and EWS only the body acts, small faces turn to noise
- blink: close 2, hold 2, open 4 frames. every 150 to 300 frames, uneven, seeded
- eyes move **4 to 6 frames before** the head
- shock: eyes 1.4x and brows up in 3 frames, hold 18
- effort: brows down, eyes 60% open, 2 px tremble every 3 frames
- one change at a time, held at least 18 frames
- test: turn the face off. if the feeling is gone, fix the pose

props can act too: one hinge plus timing is enough `[01]` laptop `[02]` phi

## reject the shot if

- [ ] everything moves at one speed
- [ ] a hit has no wind up or no hold
- [ ] a planted foot slides
- [ ] a fall slows down before landing
- [ ] the pose doesn't read as a black shape
