# ep02 demo, first 30 seconds

**premise:** max is ten seconds from a door when zippy switches friction off.
**the one lesson:** stopping needs friction. no grip, no brakes, only a crash.
**hook template:** D, the slider. max runs past a hand that's already on it
**main gap:** what happens to him if he's still moving when friction comes back? the clip leaves it open
**win condition:** none yet. this clip ends on the problem

1,800 frames, 60 fps, 4k. one world and one camera for the whole clip, in `renderer/src/scenes/ep02_demo30s/`. the script is `cues.json`.

## shots

| time | shot | why the camera does it | what happens |
|---|---|---|---|
| 0:00.0 | WS 0.72, pushes to 0.92 | show the run and the door joke | max sprints at 3 m/s with a sandwich, passes zippy's hand on the slider |
| 0:02.3 | cut MS 1.3 | the slider is the story | zippy drags ON to OFF. clunk at 0:03.7, the footsteps die, the knob snaps off |
| 0:04.3 | cut CU 2.1 | gizmo knows what it means | silence, "friction." |
| 0:05.3 | cut MS 0.98, follow | his legs work, his speed doesn't care | "why can't i stop?" |
| 0:06.5 | cut MS 1.08, locked | he slides through her frame | "because stopping needs friction." |
| 0:08.5 | cut MS 0.76, follow | room for the door | heels down, friction 0 N, his hand misses the handle |
| 0:09.9 | cut MS 1.62 | reaction | silence, "with what?" |
| 0:11.1 | cut MS 1.5 | the way back is gone | zippy pokes the knob at the broken stem |
| 0:12.8 | cut WS 0.32 | he's alone in a very long hall | "comes back by itself in ten minutes", clock lands |
| 0:15.0 | cut MS 1.24 | the threat | "don't be moving when it does." |
| 0:17.6 | cut MS 0.86, pushes to 1.3 | his calm is the joke | "why? what happens if i'm moving?" |
| 0:20.3 | cut CU 2.2 | he spots it first | silence, "oh look. tank." |
| 0:21.9 | cut MS 0.8, locked | two bodies and a crash need room | belly bump at 0:22.7. max stops dead, tank leaves |
| 0:25.5 | cut MS 1.35 | max is stuck now | "come back!" |
| 0:26.2 | cut MS 1.25, follow | deadpan in motion | "i can't. that's the whole thing." |
| 0:28.3 | pull back to 0.36 | the last beat gets smaller | max paddles in place, tank drifts off, cricket |

## set-ups and payoffs

- "door in ten seconds" and he misses the door
- "with what?" and the only brake is tank
- max can't stop, then he can't start

## the numbers

all from formulas in `world.ts`, checked in `renderer/tests/ep02-demo30s.test.ts`.

- run 3 m/s, door 27.9 m away, so 9.3 s
- after the click only air slows him: 2.8 m/s at the door, 2.3 m/s at tank
- crash: 70 kg into 200 kg, bounce 0.35. max 0.0 m/s, tank 0.8 m/s. momentum is kept
- **estimates:** air drag area 0.6 m² for max and 0.9 m² for tank, and the bounce. with bounce 0.35 max stops dead by the maths, 70 / 200
- the clock counts real seconds from the click

## broken on purpose

- no equation on screen. 30 seconds is enough to feel it, the symbol comes later in the episode
- a few cuts change the size by less than 1.4x (0:05.3 to 0:06.5, 0:25.5 to 0:26.2). the person in the shot changes too, so it doesn't read as a jump
- the front layer is off in the wide hall and the last shot. it popped out in the zoom
