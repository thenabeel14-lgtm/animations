# 07 character cast bible

**locked. approved by the user on 2026-12-30.** every video uses only these 6 characters. nobody changes a colour, outfit, proportion or line weight without the user's yes.

the look is the code in `renderer/src/engine/cast/`. this file explains it. `renderer/tests/cast.test.tsx` fails if a drawing drifts by one number.

tags: `[user]` the user's words, `[own]` our choice, no proof yet.

## 1. who they are

| | full name | job in the physics | personality `[user]` |
|---|---|---|---|
| max | Max | the test body for every experiment | overconfident, funny everyman. tests it and suffers through it |
| gizmo | Professor Gizmo | builds the machine, reveals the equation | eccentric genius. often launches max into danger by accident |
| maya | Maya | reads the live numbers, spots the flaw | smart, resourceful. sees the mistake before it hurts |
| tank | Tank | mass **200 kg**: momentum, inertia, gravity, counterweight | calm and deadpan, even in chaos. max's best friend |
| zippy | Zippy | speed: kinetic energy, slips | hyperactive kid. presses the 100x button too early |
| bolt | Officer Bolt | the "law of physics" enforcer | strict, grumpy. writes max tickets, always gets caught in the splash |

### personality rules `[own]`

- **max** never learns from a warning, only from the crash. main character of every episode
- **gizmo** explains after the thing happened, never before (01: picture first, maths second)
- **maya** is right, but nobody listens in time. she warns once, short. no lectures
- **tank** barely reacts. his biggest face is `brace`. the joke is how little he moves
- **zippy** starts things. never cruel, just too fast
- **bolt** loses in the end, but nobody is mean to him
- nobody acts against this to make a plot work

## 2. colours, exact

outline and limbs are always `#1A1D24`. head and hands are always `#FFFFFF`.

| who | colours |
|---|---|
| max | `#E63946` cap, brim, shoe trim, `#1A1D24` line, `#3B4252` t-shirt, `#FFFFFF` head, shoes, `#3E2723` hair, brows, `#1E242B` shorts |
| gizmo | `#F8F9FA` lab coat, `#22D3EE` glowing pen and antenna, `#2E8B57` tie, `#2B2F3A` trousers, `#F1F3F6` hair, moustache |
| maya | `#0096C7` cropped jacket, `#FFB703` hairband, `#FFFFFF` top, shoes, `#2A2F3A` joggers, `#241B2F` hair |
| tank | `#F77F00` beanie, wristbands, `#4A6FA5` stripes, `#F3EFE6` muscle tee, `#3D3A36` trousers, `#6B4A32` boots |
| zippy | `#80ED99` backward cap, shoe soles, `#7209B7` hoodie, `#FF9F1C` headphones, `#39414F` trousers, `#FFC300` shoe bolts, button box |
| bolt | `#1D3557` uniform, cap, `#FFD166` badge, trim, buttons, `#3B2A20` moustache, `#0F1115` belt, shoes, `#FFFFFF` head |

small trim shades live in the rig files and are locked too. no new outfits, no seasonal versions, unless the user approves one.

## 3. sizes

height is floor to the top of the skull, no hat, no hair. pixels are at zoom 1 with `CAST_SCALE`, where 681 px = 1 m.

| who | height | height px | head width px | limb px | shoulders px | real size |
|---|---|---|---|---|---|---|
| max | 1.00x | 1158 | 413 | 55 | 235 | 1.70 m |
| gizmo | 0.91x | 1054 | 376 | 50 | 260 | 1.55 m |
| maya | 0.97x | 1122 | 381 | 48 | 210 | 1.65 m |
| tank | 1.17x | 1352 | 346 | 75 | 671 | 1.99 m |
| zippy | 0.71x | 821 | 356 | 43 | 195 | 1.21 m |
| bolt | 1.24x | 1435 | 320 | 53 | 280 | 2.11 m |

- line-up order by height is always bolt, tank, max, maya, gizmo, zippy
- **mass:** tank 200 kg `[user]`, max 70 kg (what the engine demo uses). **the other four are not set. ask the user before putting their mass on screen**

### line weights, in rig units (times 1.25 on screen)

| line | width |
|---|---|
| head outline | 10 |
| clothes, hair, hats | 9 |
| sleeves, trouser legs, shoes | 8 |
| small trim and details | 4 to 7 |
| limb taper | 100% at shoulder and hip, 70% at hand and foot |

light always comes from the upper left: rim on that side, soft shade on the lower right, contact shadow under the feet. **never flip a rig with a negative scale, the light flips too.** turn it with `facing`.

## 4. signature things

| who | always has | prop |
|---|---|---|
| max | cap tilted 9°, spiky hair out from under it | the cap is the prop. it reacts to everything |
| gizmo | hair cloud, moustache, round glasses, coat, pen in the pocket | antenna gadget |
| maya | ponytail, yellow band, cropped jacket | tablet with a live graph |
| tank | tiny beanie, striped tee, wristbands | 50 kg kettlebell |
| zippy | backward cap, headphones round the neck, bolt shoes | 100x button |
| bolt | peaked cap, handlebar moustache, badge, whistle | ticket pad |

- the prop sits in one hand, on our right. facing left, the arm covers it. if the prop matters, face them right
- a hat may fly off or tilt. it's back on by the next scene
- the tablet graph and the props' text are part of the drawing. a real number in a scene comes from `VectorAndFormulaHUD`

## 5. faces and poses

only these names. a new face or pose needs the user's yes, except `Pose` joints you animate for a scene.

- **max:** `Smug Genius`, `Pure Panic`, `Mind Blown`, `Calculating`, `Determined`, `Dizzy`, `Happy`
- **gizmo:** `Eureka`, `Lecturing`, `Oops`, `Mad inventor`
- **maya:** `Told you so`, `Spots the flaw`, `Max, no!`, `Nailed it`
- **tank:** `Deadpan`, `Mild concern`, `Gentle smile`, `Brace`
- **zippy:** `Do it do it`, `Sneaky`, `Whoops`, `Nyah`
- **bolt:** `Suspicious`, `You're nicked`, `Losing it`, `Caught in it`

max's poses: `Anticipation crouch`, `Full-speed sprint`, `Zero-g float`, `Heavy impact squash`. the other five only have their standing pose for now.

## 6. how to use them

```tsx
import { CAST_SCALE, CastDefs, MaxRig } from "../engine/cast";
import { useCastFont } from "../engine/cast/useCastFont"; // once per video

<svg>
  <CastDefs /> {/* once per svg */}
  <g transform={`translate(${x} ${floorY}) scale(${CAST_SCALE})`}>
    <MaxRig expression="Pure Panic" pose="Zero-g float" hatOffset={{ y: -0.3 }} squash={0.9} facing={34} />
  </g>
</svg>
```

all 6 rigs take the same props: `expression`, `pose`, `squash`, `hatOffset`, `facing`, plus `prop` and `shadow`. `pose` also takes your own joints, so a scene can animate them every frame. every prop must come from the frame (03).

### what's not there yet

- the run, brake, slam and sit moves in `rigPose.ts` belong to the old plain hero in `StudioCharacterRig.tsx`. **they don't drive the cast yet.** connect them before the first episode, don't fall back to the old hero
- faces switch, they don't blend. hide the switch in a blink or on an impact
- the camera is framed for max's height. check shots with bolt, tank or zippy by eye

## 7. colour in a scene

- characters bring their own colours. **effects, arrows and maths still use only the 2 accents** from 04
- max's cap is close to the danger red. a danger arrow or flash next to his head needs a gap or a different side, so it doesn't read as part of him `[own]`

## changing the cast

1. the user asks, or you ask and get a clear yes
2. change the rig, run `npm run cast:board`, show the board
3. after the yes: update this file, then `UPDATE_CAST_LOCK=1 npm test`, then `npm run cast:page`

never update the lock file just to make a test pass.

## reject the frame if

- [ ] there's a character on screen who isn't one of these 6
- [ ] a colour, outfit or size is off, or someone drew a "simpler version"
- [ ] a rig is mirrored with a negative scale
- [ ] two characters stand together at the wrong height ratio
- [ ] a side character's mass is shown and the user never set it
