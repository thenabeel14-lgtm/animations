# 02 camera movements and angles

tags: `[01]` to `[05]` measured, `[own]` our choice, `[ext]` outside source. 60 fps, 4k pixels.

**the camera moves for a reason:** new room, new threat, new feeling. if you can't name the reason, hold it still.

## 1. shot sizes

share = the hero's full standing height divided by frame height. our rig is about 1158 px tall at zoom 1, which is 54%.

| shot | share | zoom on our rig | use for |
|---|---|---|---|
| EWS | under 10% | under 0.19 | lost, scale reveal. 2s max |
| WS | 10 to 35% | 0.19 to 0.65 | default for action |
| MS | 35 to 110% | 0.65 to 2.0 | acting, thinking |
| CU | 110 to 250% | 2.0 to 4.7 | feeling, contact point |
| ECU | over 250% | over 4.7 | one detail: number, fingertip, crack |

the ranges are ours. the middle shot in the references is 17.5% `[01]`, 19% `[02]`, 26% `[03]`. aim for **25% or more**, people watch on phones.

transitions:
- **show scale:** EWS, then hard cut in, then WS `[01]`
- **emotion:** WS to MS push, 3x over **30 frames** `[02]`
- **decide, then act:** push in over 48 frames, blow out over 60 `[03]` the best move in the set
- **big close-up:** save the first one for the last third `[02]` waits 8 minutes for it
- don't jump between two sizes less than 1.4x apart. it looks like a mistake `[own]`

## 2. angles

the references are almost all flat eye level, and they show power with **size and position**. so angles are our extra, use them rarely.

| angle | means | how in 2d | tag |
|---|---|---|---|
| eye level | normal, fair | default, at least 80% of shots | `[01]` to `[05]` |
| low | threat is huge | horizon in the bottom 15%, threat scaled up 1.3 to 1.6x, lines lean inward | `[own]` |
| high | hero is small, helpless | horizon in the top 20%, lots of floor, long shadow | `[own]` |
| dutch | unstable, aiming | rotate 5 to 12°, ease in over 30 frames | idea `[03]` 633s, numbers `[own]` |

- dutch goes back to 0 the moment control returns
- never use an angle on a shot where the viewer has to read a slope. a tilted camera lies about the ramp
- cheaper than any angle: pull back until the big thing is the small one `[02]` 339s

## 3. follow

- measured: hero stays almost pinned in runs, drift of 27 to 63 px `[01]` `[02]`
- in a chase let it drift 180 to 300 px so the threat can close in `[01]`
- spring is **critically damped**, so zero overshoot. none of the audited moves had overshoot. a bouncy camera isn't our style

```ts
// one 60 fps frame, run in 4 small steps. precompute the whole track from frame 0,
// like simulate.ts. never keep camera state between renders.
const dt = 1 / 240;
for (let i = 0; i < 4; i++) {
  v += (w * w * (target - cam) - 2 * w * v) * dt;
  cam += v * dt;
}
```

steady lag is `2 * speed / w`. tested at 2400 px/s:

| `w` | lag | feel |
|---|---|---|
| 20 | 230 px | tight chase |
| 14 | 333 px | normal |
| 8 | 590 px | loose, threat closing in |

to pin the hero in a run, aim the target ahead by `2 * speed / w`.

- **left behind shot:** hold the camera 36 frames while the subject launches, catch up by frame 90 `[01]` 332s. best way to sell speed
- pose and camera share one clock. if poses are stepped, step the camera too `[04]`. hooks.md has the jitter you get otherwise

## 4. zooms and slides

| move | change | frames | shape |
|---|---|---|---|
| look up, then reveal | 2x out | camera starts 30 after the head turn, runs 33 | soft tail `[03]` |
| whip zoom | 4 to 5x | 18 to 30 | fast both ends `[01]` `[03]` |
| scale reveal | 4 to 10x out | 24 to 80, hero keeps moving | ease in over 15, then keep 0.88 per frame `[01]` `[02]` |
| push on a fall | 1.4x in | 12 | speeds up, **stops dead on contact** `[01]` |
| slide to a new room | one screen | 24 to 66 | ease in and out `[04]` |
| settle, everything else | any | about 32 for 90% | keep **0.93** of the distance per frame `[01]` `[02]` |

a slide or reveal always ends on something new.

## 5. cuts

- teaching: about one every 45s. fighting: about one every 10s `[03]`
- no cut until the story has two sides `[01]`
- pull back to make room for something new, hard cut in to show a reaction `[03]`
- cut on contact or on a look, never in the middle of a wind up `[own]`

## 6. impact shake

in the direction of the hit. floor hit = up and down, side hit = left and right.

| hit | curve in px | tag |
|---|---|---|
| light | none | `[03]` `[04]` |
| normal | `36 * 0.76 ** f`, one way push, 8 frames | `[01]` |
| heavy | 30, damped swing that flips every 3 frames, fades over 12 to 20 | `[02]` |
| huge, max 2 per episode | 54, -54, 27, -27, 0, new value every 4 frames | `[04]` |
| explosion | random 30 to 60, fades over 36 | `[01]` |
| main weapon | rumble 6 to 36, flips every 3 frames, 30 frames | `[03]` |

- starts on the contact frame, never before
- random shake uses remotion's `random(seed)`, never `Math.random`
- shake moves the world, not the text. equations stay still `[own]`

## 7. parallax

not found in any audited video. ours, `[own]`:

| layer | speed against the camera |
|---|---|
| front blur objects | 1.35 |
| hero, floor, props | **1.0, always** |
| far grid and skyline | 0.35 |
| sky | 0.1 |

these four live in `DEPTH` in `ParallaxStage25D.tsx`. text and maths aren't in any layer, they sit on the screen.

max 4 layers. off during any shot where a distance or speed is being measured.

## 8. safe zones, 4k

all `[own]`, based on the common 90% title area.

- text and maths: inside **192 px** left and right, **108 px** top and bottom
- nothing important in the bottom **260 px**. captions and the player bar live there
- hero and contact point stay inside the middle **1216 px** if the shot might become a vertical clip. `[05]` wasn't planned for that and it shows
- smallest text: **72 px**. equations: **96 px** or more. 36 px was unreadable in `[02]`
- maths sits beside or above the action, within reach of the hero, never on top of the contact point `[01]` `[03]`

## reject the shot if

- [ ] the move has no reason
- [ ] the camera overshoots
- [ ] shake starts before contact or on a light hit
- [ ] the hero is under 10% for more than 2s
- [ ] the hero jitters against the frame in a chase
- [ ] needed text is under 72 px
