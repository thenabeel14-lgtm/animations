# 04 studio polish and visuals

tags: `[01]` to `[05]` measured, `[own]` our choice, `[ext]` outside source. 60 fps, 4k pixels.

**honest note:** the references are mostly flat. no rim light in any of them, no soft contact shadows, almost no blur. most of this file is `[own]`. it's here so we don't look like a copy or like clip art. **the idea still comes first.** `[04]` has the roughest art and the best hook.

## 1. no flat drawings

every normal shot (WS and closer) has all four:

1. a tapered line, not a plain `<line>`
2. a contact shadow
3. a light direction, the same for everything in the scene
4. a background with some depth: gradient, texture or a far layer

EWS can drop the taper and rim. nobody can see them.

## 2. lines

- limb width **56 px** at zoom 1 (`LIMB_WIDTH`), scales with the camera
- taper: 100% at shoulder and hip, **70%** at hand and foot, round ends, smooth joins
- never thinner than **8 px** on screen
- build limbs as one filled path per limb, so joints don't show dots or gaps
- hand drawn wobble: off by default. if used, 2 px, new shape every 4 frames, seeded

## 3. light

| thing | value |
|---|---|
| light direction | one per scene, written in the scene file |
| rim light | 6 to 10 px along the lit side, 35 to 60% strength, only that side |
| contact shadow | flat oval, 1.1x the foot width, blur 24 px, 35% dark. gone when the foot is 200 px up |
| fall shadow | shrinks and darkens as the body gets closer to the floor |
| light spill | explosions and beams tint the hero for the same frames as the flash `[01]` `[02]` `[03]` |

## 4. blur, bloom, grain

- **motion blur:** 180° shutter, only on things over **40 px per frame**. planted feet, faces and text stay sharp
  - use `MotionBlur` in `StudioPostProcessing.tsx`. it averages 10 moments along the real path. speed counts on screen, so a tracked body stays sharp
  - remotion's own `CameraMotionBlur` is no longer recommended and shifts colours `[ext]`
- **bloom:** only on light sources, impacts, force and speed arrows and the one key equation. never on the hero or on normal text. save the strongest for the climax `[01]` `[03]`
- **depth of field:** CU and ECU only. background blur 16 to 32 px, bokeh from small light dots. never blur the contact point or a number
- **grain:** 2 to 3% strength, new seed every 2 frames. drop it if the export shows blocky mush, since grain eats bitrate
- check `@remotion/effects` before writing a new effect. blur, glow, drop shadow, vignette and noise are already in there

## 5. flashes

**safety first, this is a hard limit.** wcag says no more than 3 flashes in any one second `[ext]`. ours is stricter: **max one full screen flash per second**, never a strobe, no fast full screen red.

| flash | up | hold | down | tag |
|---|---|---|---|---|
| tease | 5 | 0 | 5 | `[02]` |
| bomb | 5 | 0 | 8 | `[01]` |
| reward | 7 | 45 to 60 | 10 | `[02]` |
| climax | 15 to 20 | 10 to 25 | 60+ | `[01]` `[02]` `[03]` |

- length says how much it matters
- **brightness is the power level.** one full white frame moment per episode, saved for the climax `[03]`. our paper is already bright, so a flash also needs ink going dark just before it, or it won't read `[own]`

## 6. colour

- **2 accents for effects, arrows and maths. that's it.** the world around them is ink, paper and greys. the cast brings its own locked colours, see 07
- accent A = the force or idea of the episode. accent B = danger
- each of the 6 characters owns one look and nothing else shares it `[01]` `[02]` `[03]`, 07 has the exact colours
- no third colour for "variety". different values of the same thing use light and dark of one accent
- starting values, change them once and only in one file:

| role | hex |
|---|---|
| paper | `#f7f5ef` (already in the renderer) |
| ink | `#17171a` (already in the renderer) |
| accent A | `#0b7a75` |
| accent B | `#d7263d` |

- **banned look:** orange or yellow ring-head figure on a black void. that's Becker's
- check colour blind safety: A and B also differ by shape or dash, never colour alone

## 7. equations

use `katex` (installed). one font for all maths, one clean sans for labels.

entry order, after the effect already happened (see 01):

1. the thing on screen turns into its symbol **at the contact point**, 15 to 20 frames
2. it slides to its slot in the equation, settle 0.93
3. operators land last, 6 frames apart, with a small tick sound
4. full equation holds **still**: 60 frames plus 20 per symbol
5. the active symbol gets the accent, the rest go to 40%
6. value changes tick live **with** the motion, never after
7. exit: it gets used, broken or thrown `[03]`. not just faded out

- wrap symbols so they can move: `\htmlClass{sym-m}{m}` with `trust: true, strict: false`. only for our own strings
- max **7 symbols** on screen `[own]`. code walls are the worst part of `[01]`
- no overshoot, no bounce, no shake on text
- units always: `N`, `m/s²`, `kg`
- minus is `−`, letters for quantities are italic, units are upright

## reject the frame if

- [ ] it has a plain uniform `<line>` limb in WS or closer
- [ ] shadows or rims point in different directions
- [ ] there's a third accent (cast colours from 07 don't count)
- [ ] text or the contact point is blurred
- [ ] more than one full screen flash in any second
- [ ] glow is on something that isn't light, impact, an arrow or the key equation
