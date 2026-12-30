# ep01 demo, first 30 seconds

**premise:** max thinks a sandwich makes him rich, so the law makes him prove it.
**the one lesson:** a full year of saving $500 a month barely moves the bar to a million.
**hook template:** A, thrown in. max skids in on his knees on frame 0
**main gap:** what does the tiny line say? it stays covered here, ep01 answers it at 9:42
**win condition:** none yet. this clip ends on the problem

1,800 frames, 60 fps, 4k. three scenes, one file each in `renderer/src/scenes/ep01_demo30s/`.

## shots

times are from the draft timeline. four of max's lines aren't voiced yet, so they'll move a little. every beat in the code reads its frame from `timeline.json`.

| time | shot | why the camera does it | what happens |
|---|---|---|---|
| 0:00.0 | WS 0.64 | show the room, the skid needs distance | max skids 2.8 m past maya, sandwich up |
| 0:01.4 | whip to MS 1.32 | "rich now" is about his face | sandwich glows, he poses |
| 0:02.8 | cut CU 2.0, soft background | her verdict | silence, "you saved five dollars", card counts to $5.00 |
| 0:04.4 | cut WS 0.7 | something big is about to land | bolt drops from 3.4 m riding a giant contract. slam at 0:04.6 |
| 0:05.2 | push to MS 1.06 | the deal | "one million in thirty-five years" |
| 0:06.8 | push to CU 2.05 | the threat | "or you're my speed bump" |
| 0:08.2 | MS 1.12, dutch 7° | he has no idea what he's doing | max signs with a giant pen |
| 0:09.2 | dive to ECU 9.4 | the tiny line is the point | "very important. please read this:", then mustard lands on it |
| 0:10.6 | cut CU 2.05, level again | reaction | "what tiny line?" |
| 0:11.5 | cut CU 2.15 | reaction | silence, "the one that explains everything" |
| 0:13.9 | cut MS 1.2 | he doesn't care, show the shrug | "so, boring stuff" |
| 0:15.0 | cut CU 2.1 | the door closes | "no refunds" |
| 0:16.1 | MS 1.02 | new room, new threat | gizmo yanks the lever, clunk at 0:16.3 |
| 0:16.8 | pull out to EWS 0.15, under 2 s | scale: he's a dot in a machine | towers of cash, twelve pipes |
| 0:19.2 | cut MS 1.28 | back to the madman | "a month. go!" |
| 0:20.2 | cut MS 1.24 | the victim | "wait, is this safe?" |
| 0:21.7 | cut CU 2.15 | the answer | "no!" |
| 0:22.2 | cut WS 0.62 | needs room to fly | spring fires at 0:22.4 |
| 0:22.4 | left behind, then follow | sells the speed | 11.4 m/s, hits the tower at 0:23, lands at 0:23.7 |
| 0:24.1 | WS 0.62, pinned | chase | runs at 4 m/s, a bundle lands behind him every 15 frames |
| 0:27.1 | WS 0.8 | he thinks he made it | arms up |
| 0:28.0 | push to MS 1.15 | the last beat gets smaller | month 12 hits his head and stays there. $6,190, $993,810 to go |

## first 3 seconds, 0.1s cells

| cells | kind | what |
|---|---|---|
| 1 to 7 | move | knee skid, dust behind him, maya leans away |
| 8 | event | stops, pops up |
| 9 to 10 | move | stands, chest out |
| 11 | event | sandwich starts to glow |
| 12 to 14 | move | rays turn, nods while talking |
| 15 | event | whip zoom |
| 16 to 18 | move | whip lands |
| 19 to 23 | planned hold | proud pose, breathing, rays turn |
| 24 to 27 | move | nods on "rich now" |
| 28 | event | hard cut to maya, music gone |
| 29 to 30 | planned hold | silence |

## resets

| time | kind | what's new |
|---|---|---|
| 0:00 | S | body flying through a kitchen |
| 0:02.8 | C | five dollars |
| 0:04.6 | T | a cop and a contract fall from above |
| 0:09.2 | S | fine print, from 9x closer |
| 0:10.1 | C | mustard |
| 0:13.9 | C | "boring stuff" |
| 0:16.3 | N | the life simulator |
| 0:17.1 | S | it's gigantic |
| 0:22.4 | T | launched |
| 0:25 | N | every bundle is a month, the number climbs |
| 0:28.0 | T | one year, $6,190 |

longest gap 4.1 s. average 2.8 s.

## set-ups and payoffs

| set-up | payoff |
|---|---|
| "i'm basically rich now" | $993,810 to go |
| the sandwich | its mustard hides the only line that matters |
| the tiny line | open on purpose, 9:42 in ep01 |
| numbered pipes in the wide shot | month 12 finds his head |

## the maths

$500 at the end of every month, 7% a year, so (1.07)^(1/12) - 1 a month. month 1 is $500, month 12 is $6,190. 7% is an assumption and the card says so. checked in `renderer/tests/ep01-demo30s.test.ts`.

## sound

music: max capers for hook and trap, gizmo lab from 6 frames before the simulator. the lever clunk comes 20 frames after that, so it needs its wind up. music and room tone go to zero before both of maya's lines, 3 frame drop.

all cues with frames are in `cues.json`. hits sit on the contact frame the physics gives, the test fails if one drifts.

## broken on purpose

- **voice covers more than 60%** of the first 20 seconds: the lines were given
- **an extreme close-up early:** asked for. rule 02 saves it for later
- **extra colours in the food:** bread and mustard are tan and yellow. only on the sandwich
- **one added line:** bolt's "no refunds", so he's in the second banter too
- **timing isn't 0:04 / 0:14:** the opening lines are 22 words, 4 seconds would need about 330 words a minute, and voices always play at 1.00x
