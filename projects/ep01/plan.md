# ep01 production beat sheet

**why getting rich feels impossible until your first $100,000**

- **runtime:** 9:52 planned, 99 beats, average 6.0s
- **source:** `script.md` in this folder. all 206 original lines are here, word for word and in order. 20 short lines are new
- **timing:** this file replaces the timecodes in `script.md`. it's built from line length at 190 words a minute plus every pause below, so it's a plan until real voices are recorded
- **rows with no words** are the big hits. keep them silent

## what changed

| fix | where | what |
|---|---|---|
| penny-pinching | 0:51 | numbered toilet paper, then max bills zippy for breathing |
| 100x wipeout | 3:09 | zippy tries 1,000x, then max launches his last dollar. tank sneezes |
| laser vault | 8:08 | tank lowers max on a rope, and the sneeze comes back |
| year 1 math | 4:03 | gizmo's hud shows `$500/MO ($6,000/YR)` next to `+$190` |
| the grape | 3:37 | named on screen as an S&P 500 index fund, plus one new gizmo line |
| tipping point | 6:56 | `$6,000 ÷ 7% = $85,714` builds on screen |

## tags

**camera, share of the frame max fills (rule 02):** `EWS` under 10%, 2s at most. `WS` 10 to 35%. `MS` 35 to 110%. `CU` 110 to 250%. `ECU` over 250%. frame is 3840x2160 at 60 fps. `→` is a cut or move inside the beat. eye level unless a row says low, high or dutch.

**pacing**

| tag | gap | frames | use |
|---|---|---|---|
| `[PAUSE: 0.8s]` | 0.8s | 48 | before a deadpan punchline |
| `[TIGHT CUT: 0.05s]` | 0.05s | 3 | an interruption |
| no tag | 0.15s | 9 | normal reply |

**these two tags are edit instructions, not elevenlabs commands.** `scripts/build_timeline.py` turns them into silence and never sends them to the voice. if you paste lines into elevenlabs by hand, take the tags out.

## loop map

| loop | question | opened | closed |
|---|---|---|---|
| macro | what does the tiny line say? | 0:08 | 9:42 |
| 1 | can max just save cash? | 0:26 | 2:23 |
| 2 | can he skip the slow part? | 2:17 | 4:47 |
| 3 | what flips in year ten? | 4:30 | 6:56 |
| 4 | can he ever beat the clock? | 5:13 | 9:34 |

## the two math beats, shot by shot

**year 1 gain, starts 4:03**
1. the row before it puts `$500/MO ($6,000/YR)` on gizmo's hud
2. max's coin stack grows taller than him on "six thousand"
3. the growth stack lands at his ankle on "one hundred ninety", with `YEAR 1 GAIN: +$190`
4. small line under it: `MOST DEPOSITS WEREN'T IN ALL YEAR`. without this people will do 7% of $6,000, get $420 and call it wrong

**tipping point, starts 6:56**
1. `$6,000` lands: what max adds in a year
2. `÷ 7%` lands: the yearly growth
3. `= $85,714` lands as the two arrows reach the same length. hold it for 3s, nothing else moves

## beat sheet

### Mini-Story 1: The Sandwich Millionaire (0:00–2:30)

| Timecode | Dialogue + pacing | Mechanic | Camera (4K) | Rigs + faces | Action + physical metaphor | HUD | SFX |
|---|---|---|---|---|---|---|---|
| 0:00–0:03 | **Max:** I brought a sandwich. I'm basically rich now. | [C] Absurd flex | MS low, push to CU in 30f | **Max** `Smug Genius` | Knee-slides across the kitchen, sandwich raised like a trophy. | `LUNCH SAVED: $5.00` | [SFX: sneaker squeal, tiny choir] |
| 0:03–0:08 | **Maya:** You saved five dollars.<br>`[TIGHT CUT: 0.05s]` **Bolt:** One million in thirty-five years, or you're my speed bump. | [T] Escalating bet | MS eye level, whip pan, CU on Bolt | **Maya** `Told you so`, **Bolt** `Suspicious`, **Zippy** `Do it do it` | **Contract** slams onto the table, plates jump. | `GOAL $1,000,000` `CLOCK 35 YRS` | [SFX: whistle, paper slam] |
| 0:08–0:12 | **Narrator:** Max signed. He missed the tiny line at the bottom. | [N] **MACRO LOOP OPENS** | ECU top-down dive, 48f | **Max** (hand only) | Pen scribbles. Camera dives into the **tiny line**, too small to read. | tiny line icon locks to the corner for the whole episode | [SFX: pen scratch, low boom] |
| 0:12–0:20 | **Max:** What tiny line?<br>**Maya:** The one that explains everything.<br>`[PAUSE: 0.8s]` **Max:** So, boring stuff.<br>**Maya:** Correct. Ignore it. See what happens. | [C] Roast loop | CU on Max → MS two-shot | **Max** `Calculating`, **Maya** `Told you so` | Max squints, rolls the contract up, swats a fly with it. | none | [SFX: paper thwap] |
| 0:20–0:26 | **Gizmo:** Into the life simulator! Five hundred dollars a month. Go!<br>`[TIGHT CUT: 0.05s]` **Max:** Wait, is this safe?<br>`[TIGHT CUT: 0.05s]` **Gizmo:** No! | [S] New world, the rules | EWS reveal 2s → WS high | **Gizmo** `Eureka`, **Max** `Pure Panic` | Sheet comes off the **life simulator**. A trapdoor opens under Max. | `$500 / MONTH` `YEAR 0` | [SFX: sheet whoosh, trapdoor, fading yell] |
| 0:26–0:33 | **Max:** Easy. I'll just never spend money again.<br>`[PAUSE: 0.8s]` **Tank:** You bought a hat for your lunch. | [N] **LOOP 1 OPENS:** can Max just save cash? Ladder step 1, relatable | MS eye level → CU on sandwich | **Max** `Smug Genius`, **Tank** `Deadpan` | **Mattress** gets its first bills. The sandwich sits beside it in a tiny hat. | `CASH: $500` | [SFX: spring boing] |
| 0:33–0:40 | **Zippy:** Bro, what about lights?<br>`[TIGHT CUT: 0.05s]` **Max:** Lights are for the weak.<br>`[PAUSE: 0.8s]` **Maya:** You're talking to a coat. | [C] Ladder step 2, absurd | MS, lights out → CU on eyes | **Zippy** `Whoops`, **Max** `Smug Genius`, **Maya** `Told you so` | Pitch black, only eyes. Zippy's button box glows: Max is chatting to a coat rack. | `LIGHTS: $0` | [SFX: light switch clunk] |
| 0:40–0:46 | **Maya:** Is that the same tea bag?<br>`[PAUSE: 0.8s]` **Max:** It's vintage.<br>**Maya:** It's from spring. | [C] Ladder step 2, more absurd | CU on mug → MS two-shot | **Maya** `Spots the flaw`, **Max** `Determined` | Max wrings one grey **tea bag**. One drop falls. | `TEA BAG USES: 61` | [SFX: single plip, dead air] |
| 0:46–0:51 | `[PAUSE: 0.8s]` **Tank:** I drank it. It was warm air.<br>`[TIGHT CUT: 0.05s]` **Max:** That's the premium blend. | [T] Tank one-liner | MS eye level, locked | **Tank** `Deadpan`, **Max** `Smug Genius` | Tank holds a thimble-size mug between two fingers. | none | [SFX: cricket chirp] |
| 0:51–0:58 | **Maya:** Why is the toilet paper numbered?<br>`[PAUSE: 0.8s]` **Max:** Rationing.<br>`[PAUSE: 0.8s]` **Tank:** I'm on square four. | [C] **ADDED 1A.** Ladder step 2, pushed further | MS → ECU on the number 4 | **Maya** `Spots the flaw`, **Max** `Calculating`, **Tank** `Deadpan` | One toilet roll in a **glass safe**, every square stamped with a number. | `SQUARES LEFT: 11` | [SFX: safe dial clicks] |
| 0:58–1:04 | **Zippy:** He billed me for breathing!<br>`[TIGHT CUT: 0.05s]` **Max:** It's a subscription.<br>`[PAUSE: 0.8s]` **Tank:** I cancelled mine. | [T] **ADDED 1B.** Ladder step 2, peak absurd | WS → slow push to CU on Tank | **Zippy** `Nyah`, **Max** `Smug Genius`, **Tank** `Deadpan` | Zippy waves a long **invoice**. Tank stands perfectly still, holding his breath. | `AIR: $0.02 / BREATH` | [SFX: receipt printer, then no room tone at all] |
| 1:04–1:10 | **Narrator:** But the pile grew. Every single night, Max slept higher.<br>`[TIGHT CUT: 0.05s]` **Max:** I can smell the ceiling! | [S] False win begins | WS vertical track up | **Max** `Happy` | **Mattress** rises like bread on cash until Max's nose meets the ceiling. | `CASH` counter spins up | [SFX: cash flutter, nose squeak] |
| 1:10–1:14 | **Narrator:** Then, one night, something moved. | [T] **Tone whip-lash:** comedy to horror | WS, lights to blue, dutch 6° in 30f | shadow only (Gizmo's outline) | A long shadow crosses the wall. | HUD goes dark | [SFX: floorboard creak] |
| 1:14–1:21 | **Max:** Tank? Is that you?<br>`[PAUSE: 0.8s]` **Tank:** I'm in bed too.<br>**Max:** Then who's in the kitchen? | [C] Horror snap to joke | CU → MS pull back | **Max** `Pure Panic`, **Tank** `Mild concern` | Blanket up to Max's eyes. Pull back: Tank is tucked in beside him. | HUD stays dark | [SFX: heartbeat, hard stop] |
| 1:21–1:26 | **Narrator:** It didn't touch his money. It touched everything else.<br>`[TIGHT CUT: 0.05s]` **Max:** Not the fridge. Take Zippy! | [T] Pain first: no numbers yet | MS slow push | **Max** `Pure Panic` | Cyan glow sweeps the fridge. **Fridge shrinks** to a lunchbox. | HUD stays dark | [SFX: soft zwip] |
| 1:26–1:31 | **Max:** My sandwich! It's a crouton!<br>**Max:** I raised that sandwich! | [C] Pain first: physical loss | ECU on the hand → CU face | **Max** `Pure Panic` | The **sandwich** pops down to one crouton in his palm. | none, pain first | [SFX: shrink pop] |
| 1:31–1:37 | **Max:** Show yourself, coward!<br>`[PAUSE: 0.8s]` **Gizmo:** Oh! Sorry. That's my inflation ray.<br>`[TIGHT CUT: 0.05s]` **Max:** In my HOUSE? | [T] Villain reveal, horror ends | MS, lights snap on → CU | **Max** `Determined`, **Gizmo** `Oops` | Gizmo stands in plain sight holding the **inflation ray**. | none, pain first | [SFX: record scratch] |
| 1:37–1:45 | **Bolt:** How long has that been on?<br>`[PAUSE: 0.8s]` **Gizmo:** Since forever, mostly.<br>**Bolt:** That's not even illegal. I hate that. | [C] Roast loop | MS two-shot → ECU on switch | **Bolt** `Suspicious`, **Gizmo** `Oops` | Gizmo tries to turn it off. The switch comes off in his fingers. | `INFLATION RAY: ON` | [SFX: tiny metal tink] |
| 1:45–1:50 | **Narrator:** American prices have climbed about three percent a year since 1928.<br>`[TIGHT CUT: 0.05s]` **Zippy:** That's it? Three? | [N] Math lands after the pain | CU on the dial | **Gizmo** (hand only), **Zippy** `Nyah` | The ray's needle sits barely above zero. | `US PRICES: ~3% / YEAR, 1928–2026` | [SFX: needle tick] |
| 1:50–1:55 | **Max:** Three? That's adorable.<br>`[PAUSE: 0.8s]` **Maya:** Do seventeen years of adorable. | [T] Ladder step 3, reality check | MS → WS time-lapse | **Max** `Smug Genius`, **Maya** `Told you so` | Calendar pages storm past. Cash climbs to a painted line. | `YEAR 0 → 16.7` `$0 → $100,000` | [SFX: page flutter, speeding up] |
| 1:55–1:59 | **Max:** A hundred grand! Bow to me! | [C] **False resolution** | MS low, hero angle | **Max** `Smug Genius` | Max on the summit of his cash, arms wide. | `$100,000`, held | [SFX: party horn] |
| 1:59–2:03 | *(no words)* | [S] Big hit 1, no words | WS high, locked | **Max** `Pure Panic`, **Gizmo** `Oops` | The **inflation ray** fires. The pile drops to dollhouse size. | `$100,000` cracks | [SFX: 0.4s silence, then a huge crunch] |
| 2:03–2:09 | **Narrator:** Same bills. They now shop like sixty-one thousand.<br>**Max:** It's a wallet for ants! | [N] Backfire explained | ECU on the stack → MS | **Max** `Dizzy` | Max pinches the tiny pile between two fingers. | `$100,000 BUYS ~$61,000 OF TODAY'S STUFF` | [SFX: ant-size squeak] |
| 2:09–2:17 | **Maya:** Keep some cash for emergencies. Not your whole life.<br>`[PAUSE: 0.8s]` **Bolt:** Speed bump practice starts Monday.<br>**Max:** Why do you know my width? | [N] Lesson in one line + stakes | MS → CU on tape | **Maya** `Nailed it`, **Bolt** `Suspicious`, **Max** `Pure Panic` | Maya hands over one **emergency jar**. Bolt measures Max with a tape. | `KEEP: EMERGENCY CASH` | [SFX: tape measure snap] |
| 2:17–2:23 | **Zippy:** Saving's for grandpas. I got a button.<br>**Max:** What does it do?<br>`[PAUSE: 0.8s]` **Zippy:** More. | [T] **LOOP 2 OPENS** before Loop 1 closes | WS skid-in → ECU on button | **Zippy** `Do it do it`, **Max** `Calculating` | Zippy slides in on sparks holding the **100x button**. | `100x` pulses | [SFX: tire screech, electric hum] |
| 2:23–2:30 | **Narrator:** Mattress? Dead. And that was the smart plan.<br>**Narrator:** Wait until you see the fast one. | [C] **LOOP 1 CLOSES.** Pivot: you think that was bad? | WS → MS on Bolt | **Bolt** `Losing it`, **Max** `Happy` | **Mattress** sails out of the window and lands on Bolt. | `RUN 1: FAILED` | [SFX: whistle squashed mid-blow] |

### Mini-Story 2: The Button and the Grape (2:30–4:59)

| Timecode | Dialogue + pacing | Mechanic | Camera (4K) | Rigs + faces | Action + physical metaphor | HUD | SFX |
|---|---|---|---|---|---|---|---|
| 2:30–2:34 | **Maya:** Max, no.<br>`[TIGHT CUT: 0.05s]` **Max:** Max, yes.<br>`[PAUSE: 0.8s]` **Tank:** Goodbye, Max. | [C] Roast loop | CU Maya → CU Max → MS Tank | **Maya** `Max, no!`, **Max** `Smug Genius`, **Tank** `Gentle smile` | Max's finger hovers over the **100x button**. Tank waves goodbye. | `RUN 2` | [SFX: rising whine] |
| 2:34–2:40 | **Zippy:** Ten grand! Times a hundred! Smash it!<br>**Max:** What's the worst that could happen? | [N] Ladder step 1: everyone wants a shortcut | ECU on the slam → WS low | **Zippy** `Do it do it`, **Max** `Determined` | SLAM. The floor becomes the **100x rocket**. | `$10,000 × 100 = $1,000,000 BET` | [SFX: button slam, ignition] |
| 2:40–2:45 | **Max:** I'm rich! I'm buying the moon! I'm renaming it!<br>`[TIGHT CUT: 0.05s]` **Zippy:** Name it Zippy! | [S] Ladder step 2, absurd | EWS 2s → MS | **Max** `Mind Blown`, **Zippy** `Do it do it` | **Rocket** punches through the clouds. Max plants a `MAX` flag in the air. | `ALTITUDE: RICH` | [SFX: triumphant brass] |
| 2:45–2:49 | `[PAUSE: 0.8s]` **Tank:** There's a pebble.<br>`[TIGHT CUT: 0.05s]` **Max:** A what? | [T] Tank one-liner, dread | MS on Tank → ECU on pebble | **Tank** `Deadpan`, **Max** `Mind Blown` | Tank with binoculars. One **pebble** floats in the rocket's path. | none | [SFX: music cuts dead] |
| 2:49–2:53 | *(no words)* | [T] Big hit 2, no words | ECU slow-mo → EWS | **Max** `Pure Panic` | Rocket nose taps the **pebble**. The rocket folds like paper. | all counters blank | [SFX: silence, tiny tink, then a huge boom] |
| 2:53–2:58 | **Max:** It was a pebble! A baby pebble!<br>`[TIGHT CUT: 0.05s]` **Zippy:** Hold on tighter!<br>`[TIGHT CUT: 0.05s]` **Max:** TO WHAT? | [S] Pain before math | WS follow, falling | **Max** `Pure Panic`, pose `Zero-g float` | Max tumbles past his own cash. Zippy falls beside him, enjoying it. | none, pain first | [SFX: slide whistle down] |
| 2:58–3:04 | **Maya:** At a hundred times, one percent down is everything.<br>`[TIGHT CUT: 0.05s]` **Max:** One? One is nothing! | [N] Ladder step 3, reality check | WS high → CU on tablet | **Maya** `Told you so`, **Max** `Dizzy` | Max-shaped crater. Maya's **tablet** lowers in on a string. | `-1% × 100 = -100%` `$10,000 → $0` | [SFX: counter spins down, clunk] |
| 3:04–3:09 | **Max:** Everything everything?<br>`[PAUSE: 0.8s]` **Maya:** Your shoes are his now.<br>**Zippy:** They smell like regret. | [C] Deadpan roast | MS low from the crater | **Max** `Pure Panic`, **Maya** `Told you so`, **Zippy** `Sneaky` | Zippy skates past with Max's spare shoes under his arm. | `BALANCE: $0` | [SFX: wheels rolling by] |
| 3:09–3:18 | **Zippy:** Do a thousand times!<br>`[TIGHT CUT: 0.05s]` **Max:** Would that fix it?<br>**Gizmo:** At a thousand, a tenth of a percent kills you.<br>`[PAUSE: 0.8s]` **Tank:** So, a sneeze. | [T] **ADDED 2A.** Wipeout escalates | CU on Zippy → MS group | **Zippy** `Do it do it`, **Max** `Calculating`, **Gizmo** `Lecturing`, **Tank** `Deadpan` | Zippy inks an extra zero onto the **button box**. It starts smoking. | `1,000x: -0.1% = $0` | [SFX: marker squeak, fuse fizz] |
| 3:18–3:25 | **Max:** I still have one dollar!<br>`[TIGHT CUT: 0.05s]` **Maya:** Max, don't.<br>`[PAUSE: 0.8s]` **Zippy:** Bless you. | [S] **ADDED 2B.** Second wipeout, plants the sneeze | WS → ECU on the dollar → WS | **Max** `Determined`, **Maya** `Max, no!`, **Tank** `Mild concern`, **Zippy** `Whoops` | Max straps one dollar to a **bottle rocket**. Tank sneezes. It folds in midair. | `$1 → $0` | [SFX: tiny ignition, giant sneeze, sad pop] |
| 3:25–3:31 | **Narrator:** Researchers followed Brazilian day traders who lasted over three hundred days.<br>`[TIGHT CUT: 0.05s]` **Max:** My people! They got rich, right? | [N] Quiz loop opens | WS wide row | **Max** `Happy` | 100 **paper planes** line up on a runway. | `100 TRADERS` `HOW MANY MADE MONEY?` | [SFX: clock tick] |
| 3:31–3:37 | **Narrator:** Ninety-seven percent lost money.<br>`[TIGHT CUT: 0.05s]` **Zippy:** So there's a chance!<br>`[PAUSE: 0.8s]` **Tank:** For three of them. | [T] Quiz closes, joke resets | WS → MS | **Zippy** `Do it do it`, **Tank** `Deadpan` | 97 planes nosedive together. 3 wobble on. | `97 OF 100 LOST` `CHAGUE, DE-LOSSO, GIOVANNETTI` | [SFX: mass paper thud] |
| 3:37–3:45 | **Maya:** Try this. It owns bits of hundreds of big companies.<br>**Gizmo:** Five hundred companies, one grape!<br>`[TIGHT CUT: 0.05s]` **Max:** Finally. Show me the beast. | [N] New tool **ADDED LINE:** names the grape | MS → CU on the grape | **Maya** `Nailed it`, **Max** `Smug Genius`, **Gizmo** `Eureka` | Maya rolls out the **grape snowball**. Tiny shopfronts glow inside the ice. The heavenly light fails. | `S&P 500 INDEX FUND` `~500 COMPANIES` | [SFX: small roll, light bulb pop] |
| 3:45–3:52 | `[PAUSE: 0.8s]` **Max:** It's a grape.<br>**Tank:** I've lost bigger in my beanie.<br>`[TIGHT CUT: 0.05s]` **Zippy:** I've eaten bigger off the floor. | [C] Roast loop | ECU on palm → EWS hill 2s → MS | **Max** `Pure Panic`, **Tank** `Deadpan`, **Zippy** `Nyah` | The **grape snowball** on Max's palm, then a hill that never ends. | `GRAPE = 500-COMPANY INDEX FUND` | [SFX: cricket chirp] |
| 3:52–3:57 | **Narrator:** He pushed. Tank walked past with the groceries. Twice.<br>`[PAUSE: 0.8s]` **Tank:** Nice marble. | [C] Pain first: effort, no reward | WS side track | **Max** `Determined`, **Tank** `Gentle smile` | Max strains at the **grape**. Tank strolls past with groceries, then again. | `$500 / MONTH` ticks in, coin by coin | [SFX: grunts, casual humming] |
| 3:57–4:03 | **Max:** One whole year! Pay me, grape!<br>`[PAUSE: 0.8s]` **Maya:** It's not a vending machine, Max. | [S] Ladder step 1: checking too early | CU → MS | **Max** `Determined`, **Maya** `Told you so` | Max shakes the **grape**. A few coins drop out. | Gizmo's HUD: `$500/MO ($6,000/YR)` | [SFX: sad clink] |
| 4:03–4:11 | **Narrator:** He put in six thousand. It earned one hundred ninety. | [N] Shock number | WS, two coin stacks | **Max** `Pure Panic`, **Gizmo** `Lecturing` | Deposit stack taller than Max. Growth stack at his ankle. | Gizmo's HUD: `$500/MO ($6,000/YR)` `YEAR 1 GAIN: +$190` `MOST DEPOSITS WEREN'T IN ALL YEAR` | [SFX: tall stack thunk, tiny tick] |
| 4:11–4:18 | **Max:** That's a haircut!<br>`[PAUSE: 0.8s]` **Maya:** Not for you. You need the deluxe.<br>`[TIGHT CUT: 0.05s]` **Tank:** And a deposit. | [C] Roast loop | CU on cap → MS | **Max** `Smug Genius`, **Maya** `Told you so`, **Tank** `Deadpan` | Max tips his cap an inch. Hair springs out and knocks it straight. | `+$190` shrinks into the corner | [SFX: hair spring boing] |
| 4:18–4:25 | **Gizmo:** I'm using seven percent a year, after inflation. History's rough average.<br>**Max:** So it's guaranteed?<br>`[TIGHT CUT: 0.05s]` **Gizmo:** Absolutely not! | [N] Trust beat, short | WS follow → MS | **Gizmo** `Mad inventor` → `Oops`, **Max** `Calculating` | Gizmo rides a **chart** like a skateboard and falls off. | `7% = ASSUMPTION, NOT A PROMISE` `BEFORE FEES + TAXES` | [SFX: skate roll, crash] |
| 4:25–4:30 | **Max:** Year five. I've named it. We don't talk.<br>`[TIGHT CUT: 0.05s]` **Zippy:** Who gets the kids? | [C] Ladder step 2, absurd | MS locked, symmetrical | **Max** `Determined`, **Zippy** `Sneaky` | Max and the **snowball** at opposite ends of a couch. | `YEAR 5: ~$35,600` | [SFX: awkward violin] |
| 4:30–4:37 | **Maya:** Don't quit. Something flips around year ten.<br>`[TIGHT CUT: 0.05s]` **Max:** Flips what? Flips me?<br>`[PAUSE: 0.8s]` **Maya:** Just push. | [T] **LOOP 3 OPENS** before Loop 2 closes | MS → WS into fog | **Maya** `Spots the flaw`, **Max** `Calculating` | A sign flickers uphill in the fog. | `YEAR 10: ???` | [SFX: distant rumble] |
| 4:37–4:42 | **Narrator:** Year eleven. A hundred thousand dollars.<br>**Max:** I'm going to throw up. Happily. | [S] Milestone | WS low | **Max** `Mind Blown` | **Snowball** is Max's height now. The hill tips downward. | `11 YRS 3 MOS` `$100,000` | [SFX: ice crack] |
| 4:42–4:47 | **Max:** Why am I not pushing? WHY AM I NOT PUSHING?<br>`[TIGHT CUT: 0.05s]` **Gizmo:** It's working! Probably! | [C] Ladder step 3, physical chaos | WS chase track | **Max** `Full-speed sprint`, `Pure Panic`, **Gizmo** `Eureka` | **Snowball** drags Max by one shoelace. | counter climbs without him | [SFX: freight train rumble] |
| 4:47–4:53 | **Narrator:** First hundred grand, eleven years. The tenth takes seventeen months.<br>**Max:** Same me! Same money! | [S] **LOOP 2 CLOSES:** nobody skips the slow part | EWS 2s → WS low | **Max** `Dizzy` | **Snowball** is a skyscraper. The city shakes. | `1st $100K: 135 MONTHS` `10th $100K: 17 MONTHS` | [SFX: deep roll, car alarms] |
| 4:53–4:59 | `[PAUSE: 0.8s]` **Tank:** It's heading for me. I'll allow it.<br>**Narrator:** Think that hurt? The sky hadn't fallen yet. | [C] Pivot into Mini-Story 3 | MS locked, shadow falls | **Tank** `Brace` | Tank stands still while the shadow covers him. | none | [SFX: enormous soft fwump] |

### Mini-Story 3: The Morning the Birds Stopped (4:59–7:12)

| Timecode | Dialogue + pacing | Mechanic | Camera (4K) | Rigs + faces | Action + physical metaphor | HUD | SFX |
|---|---|---|---|---|---|---|---|
| 4:59–5:07 | **Max:** I did it! A million! Eat that, Bolt!<br>`[TIGHT CUT: 0.05s]` **Bolt:** Check the clock, son.<br>`[PAUSE: 0.8s]` **Max:** Clocks are an opinion. | [T] Win snatched | WS low → MS | **Max** `Happy`, **Bolt** `Suspicious` | Max on the summit. Bolt taps a **giant clock**. | `$1,000,000` | [SFX: whistle] |
| 5:07–5:13 | **Narrator:** He took thirty-seven years. He had thirty-five.<br>`[PAUSE: 0.8s]` **Bolt:** Lie down. Face the traffic. | [N] Stakes bite | CU on the clock → MS | **Bolt** `You're nicked`, **Max** `Pure Panic` | The hand sits past the red line. Bolt rolls out a road mat. | `37 YRS 2 MOS` vs `35 YRS` | [SFX: buzzer] |
| 5:13–5:19 | **Maya:** And that was with perfect weather.<br>`[PAUSE: 0.8s]` **Max:** There's weather?<br>`[TIGHT CUT: 0.05s]` **Gizmo:** There is now! | [T] **LOOP 4 OPENS** before Loop 3 closes: can he ever beat the clock? | MS group → CU on lever | **Maya** `Spots the flaw`, **Max** `Calculating`, **Gizmo** `Mad inventor` | Everyone turns. Gizmo's hand is already on the **weather lever**. | `WEATHER: OFF → ON` | [SFX: lever clunk] |
| 5:19–5:24 | **Narrator:** Back to year eleven. One quiet, sunny morning.<br>**Max:** Nothing can go wrong. I checked. | [S] Rewind, false calm | WS, bright and still | **Max** `Happy` | Rewind. Max sunbathes on his **snowball**. | `REWIND: YEAR 11` | [SFX: tape squeal, birdsong] |
| 5:24–5:28 | `[PAUSE: 0.8s]` **Narrator:** Then the birds stopped. | [T] **Tone whip-lash:** comedy to horror | EWS 2s, sky goes dark | **Max** (tiny in frame) | Ink darkness spreads from the left. | HUD fades out | [SFX: birdsong cut, 1.2s silence] |
| 5:28–5:34 | **Max:** It's melting. Guys? Why is it melting?<br>`[PAUSE: 0.8s]` **Tank:** That's not sweat. | [S] Pain first: no numbers | CU handheld → MS | **Max** `Pure Panic`, **Tank** `Mild concern` | **Snowball** melts through Max's fingers. He pushes it back in. | none, pain first | [SFX: rushing water] |
| 5:34–5:40 | `[TIGHT CUT: 0.05s]` **Zippy:** I'll save it!<br>`[PAUSE: 0.8s]` **Maya:** Zippy, that's a hair dryer.<br>`[TIGHT CUT: 0.05s]` **Zippy:** It's helping it dry! | [C] Comedy valve | WS → MS | **Zippy** `Do it do it` → `Whoops`, **Maya** `Max, no!` | Zippy arrives with a **hair dryer** on full. Maya yanks the plug. Max's cap spins backwards. | none, pain first | [SFX: hair dryer roar, plug pop] |
| 5:40–5:44 | **Narrator:** You check your balance once. Everybody does.<br>**Max:** Just a peek. | [N] Ladder step 1, relatable | CU, phone light | **Max** `Calculating` | Max in bed, face lit by his phone. | none, pain first | [SFX: one soft ping] |
| 5:44–5:50 | **Narrator:** Max checked it four hundred times. Before breakfast.<br>**Max:** What if it's better now? No. Now? | [C] Ladder step 2, absurd | CU jump cuts ×3 | **Max** `Dizzy` | Phone in the shower, in the fridge, inside a sandwich. | `CHECKS TODAY: 400` | [SFX: ping ping ping] |
| 5:50–5:56 | **Narrator:** This storm was real. From 2007, stocks fell fifty-seven percent.<br>**Max:** Real people lived through this? | [N] Real history after the pain | WS low, storm sky | **Max** `Pure Panic` | Lightning draws the **crash line** across the sky. | `S&P 500: -56.8%` `OCT 2007 → MAR 2009` | [SFX: thunder crack] |
| 5:56–6:02 | **Narrator:** His hundred thousand sank to about fifty-six.<br>**Max:** Eleven years. I missed birthdays for this. | [S] How low? | WS → CU | **Max** `Dizzy` | **Snowball** drops to knee height. Max hugs it. | `$100,000 → ~$56,000` `BACKTEST, STILL ADDING $500/MO` | [SFX: slow drip] |
| 6:02–6:06 | **Max:** Make it stop. Please make it stop. | [T] Sincere low point, no joke | CU slow push, 90f | **Max** `Pure Panic`, cap low | No gag. Just Max in the rain. | none | [SFX: rain only] |
| 6:06–6:12 | **Narrator:** And on the wall, a friendly red lever.<br>`[PAUSE: 0.8s]` **Zippy:** Ooh. Shiny. | [N] Temptation | WS → CU on lever | **Zippy** `Sneaky` | A friendly **red lever** glows on the wall. | `CASH OUT` | [SFX: angelic choir] |
| 6:12–6:19 | **Maya:** Don't touch it.<br>`[PAUSE: 0.8s]` **Max:** I'm looking at it. With my hand.<br>`[TIGHT CUT: 0.05s]` **Maya:** That's touching, Max. | [C] Roast loop, tension | ECU on fingers → CU on Maya | **Maya** `Max, no!`, **Max** `Smug Genius` | Max's fingers creep toward the **lever**. | none | [SFX: heartbeat] |
| 6:19–6:26 | `[TIGHT CUT: 0.05s]` **Bolt:** FREEZE! Hands off the retirement account!<br>**Max:** How long were you out there?<br>`[PAUSE: 0.8s]` **Bolt:** Since Thursday. | [T] Bolt's penalty entrance | WS smash-in → MS | **Bolt** `You're nicked`, **Max** `Pure Panic` | Door explodes. Bolt slides through the puddle and falls, still blowing. | `10% PENALTY ZONE` | [SFX: door smash, whistle, splash] |
| 6:26–6:31 | **Bolt:** Pull early and I take ten percent. Then income tax eats. | [N] Fee penalty | MS low → CU on stamp | **Bolt** `Suspicious` | Bolt **stamps** a chunk off the snowball. A stamp twice the size drops behind it. | `BEFORE 59½: 10% + INCOME TAX` `TRADITIONAL 401(K), EXCEPTIONS EXIST` | [SFX: stamp thud, bigger stamp thud] |
| 6:31–6:36 | **Max:** So I'd sell at the bottom, then tip you?<br>`[PAUSE: 0.8s]` **Bolt:** I accept cards. | [C] Ladder step 3 as a roast | MS two-shot | **Max** `Calculating`, **Bolt** `Suspicious` | Bolt holds out a dripping **card reader**. | `SELL LOW + PAY EXTRA` | [SFX: card reader beep] |
| 6:36–6:43 | **Maya:** Do the hardest thing in finance. Nothing.<br>`[PAUSE: 0.8s]` **Max:** I trained for this.<br>`[TIGHT CUT: 0.05s]` **Tank:** I'll hold the lever. | [T] Counterintuitive answer | WS → MS on Tank | **Maya** `Nailed it`, **Max** `Determined`, **Tank** `Deadpan` | Max lies flat. Tank sits on the **lever**, eating chips. | `DEPOSITS: STILL ON` | [SFX: chip crunch] |
| 6:43–6:49 | **Narrator:** He kept adding. By November 2010, he was back.<br>**Max:** I did nothing! I'm a genius! | [N] Relief + proof | WS, clouds split | **Max** `Smug Genius` | **Snowball** refills past Max's shoulder. | `BACK ABOVE $100,000: NOV 2010` `DIVIDENDS REINVESTED, AFTER INFLATION` | [SFX: warm swell, birds return] |
| 6:49–6:56 | **Maya:** Let go for a second.<br>`[PAUSE: 0.8s]` **Max:** I haven't pushed since Tuesday.<br>`[TIGHT CUT: 0.05s]` **Zippy:** Haunted! It's haunted! | [T] The flip, felt first | MS → WS | **Maya** `Nailed it`, **Max** `Mind Blown`, **Zippy** `Whoops` | Max lifts both hands. The **snowball** keeps rolling uphill alone. | two arrows fade in on the ball | [SFX: low hum] |
| 6:56–7:04 | **Maya:** Near eighty-six thousand, it earns what you put in.<br>`[PAUSE: 0.8s]` **Max:** My snowball has a job? | [N] **LOOP 3 CLOSES:** what flipped | CU on the ball → MS | **Maya** `Nailed it`, **Max** `Mind Blown` | Max's push arrow and the ball's own arrow become the **same length**. | `$6,000 ÷ 7% = $85,714`, built one piece at a time, held 3s | [SFX: three soft clicks, one per piece] |
| 7:04–7:12 | **Max:** So a hundred grand is the magic number!<br>`[TIGHT CUT: 0.05s]` **Maya:** Nope. Read your contract.<br>`[PAUSE: 0.8s]` **Max:** It has words in it. | [T] Macro loop reopened, bigger | CU → ECU on the tiny line | **Max** `Smug Genius`, **Maya** `Told you so` | **Contract** unrolls. The **tiny line** glows, still unreadable. | `$100,000` gets crossed out | [SFX: low boom] |

### Mini-Story 4: The Heist (7:12–9:42)

| Timecode | Dialogue + pacing | Mechanic | Camera (4K) | Rigs + faces | Action + physical metaphor | HUD | SFX |
|---|---|---|---|---|---|---|---|
| 7:12–7:17 | **Max:** Later! I've got two years to steal back.<br>`[TIGHT CUT: 0.05s]` **Maya:** Quiet. This is a heist. | [S] Pivot into Mini-Story 4 | WS night rooftop | **Max** `Determined`, **Maya** `Max, no!` | Smash cut to night. A rope between them. | `RUN 4` `CLOCK: 35 YRS` | [SFX: heist bass line] |
| 7:17–7:24 | **Zippy:** Can I be the getaway driver?<br>`[PAUSE: 0.8s]` **Tank:** You're three apples tall.<br>`[TIGHT CUT: 0.05s]` **Zippy:** Four, with the hat. | [C] **Tone whip-lash:** heist, undercut at once | MS → CU on cap | **Zippy** `Do it do it`, **Tank** `Deadpan` | Zippy in a **shopping cart**. Tank lifts him out with one hand. | none | [SFX: mouth-made engine noises] |
| 7:24–7:30 | **Max:** Go! Go! Why am I not going?<br>**Maya:** Max. What's on your leg? | [T] New threat | WS snap back → CU on ankle | **Max** `Pure Panic`, **Maya** `Spots the flaw` | Max leaps and snaps back in midair. A **chain** on his ankle. | none, pain first | [SFX: chain clang] |
| 7:30–7:36 | **Max:** It's fine. I pay the minimum. Like everyone.<br>`[PAUSE: 0.8s]` **Tank:** It's growling. | [N] Ladder step 1, relatable | WS low → MS | **Max** `Smug Genius`, **Tank** `Mild concern` | The **iron ball** rolls out of the dark. Max pats it like a dog. | none, pain first | [SFX: metal growl] |
| 7:36–7:43 | **Maya:** Pay it with what?<br>`[PAUSE: 0.8s]` **Max:** The other card.<br>**Tank:** How many cards?<br>`[PAUSE: 0.8s]` **Max:** Yes. | [C] Ladder step 2, absurd | CU on wallet → EWS 2s | **Maya** `Told you so`, **Max** `Smug Genius`, **Tank** `Deadpan` | Wallet unfolds card by card, down to the street below. | `CARDS: 14... 15... 16...` | [SFX: accordion wheeze] |
| 7:43–7:47 | *(no words)* | [S] Ladder step 3, physical chaos, no words | WS high → EWS vertical drop | **Max** `Pure Panic`, **Maya** `Max, no!`, **Tank** `Brace` | **Iron ball** swells. All three drop through four floors. | none, pain first | [SFX: crash ×4, one plate spinning] |
| 7:47–7:55 | **Narrator:** Card debt now averages over twenty-two percent. Stocks averaged about ten.<br>`[TIGHT CUT: 0.05s]` **Max:** So the ball's faster?<br>`[PAUSE: 0.8s]` **Maya:** Way faster. | [N] Math after the pain | WS dust clearing → CU on ball | **Max** `Dizzy`, **Maya** `Told you so` | A number burns into the **iron ball**. | `CARD: 22.36% APR` (Fed, Aug 2026) `STOCKS: ~10%` (1928–2025, before inflation) | [SFX: branding-iron sizzle] |
| 7:55–8:02 | **Maya:** Almost nothing beats killing that. Except one thing.<br>`[PAUSE: 0.8s]` **Max:** Violence?<br>**Maya:** Later. Look over there. | [T] Micro-loop: what beats 22%? | MS → WS on vault | **Maya** `Nailed it`, **Max** `Determined` | Maya hands over a **bolt cutter**, then points across the hall. | `WHAT BEATS 22%?` | [SFX: metal snip] |
| 8:02–8:08 | **Narrator:** The vault. Lasers. Guards. Forty years of secrets.<br>**Max:** I was born for this. | [S] Heist tension up | EWS 2s → MS | **Max** `Determined` | The **vault**. Red beams everywhere. The guards are two coat racks with torches. | `LASERS: 40` | [SFX: laser hum, choir stab] |
| 8:08–8:14 | **Max:** Lower me, Tank. Gently.<br>`[TIGHT CUT: 0.05s]` **Zippy:** Can I hold the rope?<br>`[PAUSE: 0.8s]` **Tank:** No. | [N] **ADDED 3A.** Heist escalates | WS top-down → MS on Tank | **Max** `Determined`, **Zippy** `Do it do it`, **Tank** `Deadpan` | Max hangs flat over the **lasers**. Tank holds the rope with one finger. | `TANK 200 KG` `MAX 70 KG` | [SFX: rope creak] |
| 8:14–8:22 | `[PAUSE: 0.8s]` **Tank:** I have to sneeze.<br>`[TIGHT CUT: 0.05s]` **Max:** Don't you dare.<br>`[PAUSE: 0.8s]` **Maya:** Bless you. | [C] **ADDED 3B.** Sneeze callback from Mini-Story 2 | CU Tank → CU Max → WS | **Tank** `Mild concern`, **Max** `Pure Panic`, **Maya** `Told you so` | Tank sneezes. Max yo-yos through every **laser** and stops one inch off the floor. | `LASERS HIT: 40 / 40` | [SFX: giant sneeze, rope zing, 40 fast blips, silence] |
| 8:22–8:28 | `[PAUSE: 0.8s]` **Tank:** It says your name.<br>`[TIGHT CUT: 0.05s]` **Max:** Why's my name on the vault?<br>**Maya:** Open it. | [T] Heist punchline sets up | WS → MS | **Tank** `Deadpan`, **Max** `Mind Blown`, **Maya** `Nailed it` | Tank just walks through the beams. They're **party lights**. | `LASERS` flips to `DISCO` | [SFX: disco sting] |
| 8:28–8:35 | **Maya:** It's your employer match. You never signed the form.<br>`[PAUSE: 0.8s]` **Max:** I thought that was spam! | [N] The hidden money | WS vault swings → MS | **Maya** `Told you so`, **Max** `Mind Blown` | A mountain of cash and one dusty **form**. | `EMPLOYER MATCH: UNCLAIMED` | [SFX: vault creak, one cough of dust] |
| 8:35–8:42 | **Narrator:** A common one adds fifty cents per dollar, up to six percent.<br>**Max:** That's a free sandwich every day! | [N] The rule | MS → CU on form | **Max** `Happy` | Coins drop into the **snowball** in pairs: two from Max, one from the boss. | `$60,000 SALARY → +$150 / MONTH` `MOST COMMON FORMULA IN VANGUARD PLANS, 2025` | [SFX: coin, coin, brighter coin] |
| 8:42–8:49 | **Max:** I broke into my own paycheck?<br>`[PAUSE: 0.8s]` **Bolt:** That's still a ticket.<br>**Max:** You're upside down. | [C] Roast loop + penalty | WS rope drop → CU upside down | **Max** `Calculating`, **Bolt** `Caught in it` | Bolt drops in on a rope and tangles. He writes the **ticket** anyway. | `FINE: YES` | [SFX: whistle, muffled] |
| 8:49–8:54 | **Max:** Match first. Then the chain. Now RUN IT!<br>`[TIGHT CUT: 0.05s]` **Gizmo:** Final run! No refunds! | [S] Final run starts | ECU on the snip → WS | **Max** `Determined`, **Gizmo** `Eureka` | **Bolt cutter** snaps the chain. The **iron ball** flattens the ticket pad. | `$500 + $150 = $650 / MONTH` `STARTS DEBT-FREE` | [SFX: chain snap, ball roll, crunch] |
| 8:54–9:00 | **Zippy:** Or just get double the returns!<br>`[PAUSE: 0.8s]` **Maya:** Race you, then.<br>`[TIGHT CUT: 0.05s]` **Zippy:** Easy. Mine's shinier. | [T] Belief challenged | MS start line | **Zippy** `Nyah`, **Maya** `Nailed it` | Two **snowballs** on a start line. Zippy polishes. Maya adds snow. | `DOUBLE RETURNS` vs `DOUBLE SAVINGS` | [SFX: starting beeps, squeaky polish] |
| 9:00–9:08 | **Narrator:** Double returns, nine years. Double savings, under seven. Early on, shoving wins.<br>`[PAUSE: 0.8s]` **Zippy:** But mine was shinier! | [N] Surprise result | WS side track → MS | **Maya** `Nailed it`, **Zippy** `Whoops` | Maya's **snowball** breaks the tape. Zippy is still polishing. | `$500 @ 14%: 8.9 YRS` `$1,000 @ 7%: 6.7 YRS` | [SFX: tape snap, crowd pop] |
| 9:08–9:15 | **Gizmo:** And real history? I ran 756 starting months.<br>**Maya:** When did you sleep?<br>`[PAUSE: 0.8s]` **Gizmo:** What's sleep? | [S] Proof beat | EWS 2s → MS | **Gizmo** `Mad inventor`, **Maya** `Spots the flaw` | 756 **snowballs** cover a hillside and roll together. | `756 STARTS, 1928–1990` | [SFX: thousand-marble rumble] |
| 9:15–9:21 | **Narrator:** The second hundred came faster ninety-one percent of the time.<br>**Max:** So it's not just me! | [N] Original proof lands | WS high | **Max** `Happy` | Nine in ten **snowballs** turn cyan. | `2nd $100K FASTER: 91%` `MEDIAN 10.3 YRS, THEN 4.7` | [SFX: rising chime wave] |
| 9:21–9:29 | **Narrator:** The unluckiest one took almost eighteen years.<br>`[PAUSE: 0.8s]` **Tank:** Respect.<br>**Maya:** Luck gets a vote. It isn't the boss. | [T] Honest risk beat | CU low on the last ball → MS | **Tank** `Gentle smile`, **Maya** `Nailed it` | One small **snowball** crawls in last. Tank gives it a nod. | `UNLUCKIEST: 17.9 YRS, FROM SEPT 1961` | [SFX: tiny squeaky roll] |
| 9:29–9:34 | **Bolt:** Clock's nearly out, son. Lie down.<br>`[TIGHT CUT: 0.05s]` **Max:** Not today, moustache!<br>`[PAUSE: 0.8s]` **Tank:** Run, Max. | [S] Climax: chase | WS chase, low | **Bolt** `You're nicked`, **Max** `Determined`, **Tank** `Gentle smile` | **Snowball** thunders at the **giant clock**. The hand creeps to red. | `YEAR 33` `$940,000...` | [SFX: riser, 90 frames] |
| 9:34–9:38 | *(no words)* | [S] Big hit 3, no words. **LOOP 4 CLOSES** | ECU on contact → EWS | **Max** `Mind Blown` | Everything stops for 1s. Ball meets **clock**. One white flash. | `$1,000,000` `33 YRS 7 MOS` | [SFX: silence, then the loudest hit of the episode] |
| 9:38–9:42 | `[TIGHT CUT: 0.05s]` **Zippy:** Speed bump! | [C] Bet pays off | WS side track | **Bolt** `Losing it`, **Zippy** `Do it do it` | Bolt lies across the road, arms folded. Zippy skates over him. | `BET: WON` | [SFX: ba-dump] |

### Final 10 Seconds (9:42–9:52)

| Timecode | Dialogue + pacing | Mechanic | Camera (4K) | Rigs + faces | Action + physical metaphor | HUD | SFX |
|---|---|---|---|---|---|---|---|
| 9:42–9:47 | **Maya:** "Years one to ten, you work. After that, the money works harder." | [N] **MACRO LOOP CLOSES** | ECU, sharp and still | **Maya** (hand only) | The **tiny line** is finally readable. | `ANY MONTHLY AMOUNT @ 7%: ~10 YEARS` | [SFX: one clean bell] |
| 9:47–9:52 | **Max:** Lunch is on me!<br>`[TIGHT CUT: 0.05s]` **Zippy:** Sandwiches are thirteen fifty now.<br>`[PAUSE: 0.8s]` **Max:** ...I brought one. | [C] **Act 1 callback, cut on the punchline** | MS → CU, **CUT TO BLACK** | **Max** `Happy` → `Pure Panic`, **Zippy** `Nyah` | **Inflation ray** hums behind the counter. Max pulls out the **crouton**. | `$5 → $13.50 @ 3%` | [SFX: one tiny crunch] |

## asset list

**physical metaphors:** contract with the tiny line, life simulator, mattress, inflation ray, crouton, 100x button, 100x rocket, pebble, bottle rocket, paper planes, grape snowball, giant clock, weather lever, red cash-out lever, tax stamps, 22% apr iron ball and chain, bolt cutter, laser vault, match form.

**hud counters that run live:** year, balance, `$500/MO ($6,000/YR)`, clock vs 35 years, lasers hit, cards.

**running jokes to keep consistent:** sandwich to crouton (first beat to last beat), tank's sneeze (mini-story 2 to 4), speed bump (hook to climax), zippy's shinier snowball.

## music map

music plays until the next row. `SILENCE` cuts it and the row after brings it back. it also cuts out 0.3s before every `[PAUSE: 0.8s]` line, that part is automatic. each mood must fit its theme, the list is in rule 06.

| from | mood | music | stinger |
|---|---|---|---|
| 0:00 | smug | max_capers | |
| 0:20 | curious | gizmo_lab | |
| 0:26 | playful | max_capers | |
| 0:33 | sad | bgm:poverty_violin | |
| 1:04 | playful | max_capers | |
| 1:10 | scary | dark_horror | |
| 1:31 | curious | gizmo_lab | record_scratch |
| 1:55 | triumphant | epic_payoff | |
| 1:59 | | SILENCE | |
| 2:03 | playful | max_capers | |
| 2:30 | countdown | bgm:rocket_countdown | |
| 2:45 | | SILENCE | |
| 2:53 | panic | danger_panic | |
| 2:58 | playful | max_capers | |
| 3:25 | curious | gizmo_lab | |
| 3:45 | playful | max_capers | |
| 4:37 | triumphant | epic_payoff | victory_fanfare at end |
| 4:53 | playful | max_capers | |
| 5:07 | playful | max_capers | sad_trombone at end |
| 5:24 | | SILENCE | |
| 5:28 | doom | dark_horror | |
| 6:02 | | SILENCE | |
| 6:06 | tempting | heist_sneak | |
| 6:19 | panic | danger_panic | |
| 6:31 | playful | max_capers | |
| 6:43 | triumphant | epic_payoff | |
| 6:56 | curious | gizmo_lab | |
| 7:12 | sneaky | heist_sneak | |
| 7:43 | | SILENCE | |
| 7:47 | curious | gizmo_lab | |
| 8:02 | sneaky | heist_sneak | |
| 8:28 | playful | max_capers | |
| 8:49 | chase | danger_panic | |
| 9:00 | curious | gizmo_lab | |
| 9:15 | triumphant | epic_payoff | |
| 9:29 | chase | danger_panic | |
| 9:34 | | SILENCE | |
| 9:38 | playful | max_capers | |
| 9:42 | | SILENCE | |
| 9:47 | playful | max_capers | |

| custom music | prompt |
|---|---|
| bgm:poverty_violin | Overly dramatic sad solo violin over sparse, slow piano, instrumental. Mock tragic poverty montage, 70 BPM, melodramatic and slightly out of tune for comedy, dry and close. Steady level, no big build. |
| bgm:rocket_countdown | Tense rocket launch countdown instrumental with ticking percussion, pulsing low synth and a snare roll that keeps climbing. 140 BPM, rising the whole way, then a bright brass blast in the last three seconds. |

## audio

- `python3 scripts/plan_to_cues.py projects/ep01/plan.md` turns this sheet into `cues.json`. run it again after changing lines or music here
- `python3 scripts/build_timeline.py projects/ep01 --todo` lists the next clips to make with the elevenlabs mcp: voices, then custom music, then new sounds. without `--todo` it builds `timeline.json`
- voices are set in `assets/audio_cast_config.json`. they're a first pick from descriptions, nobody has listened to them in these roles yet
- effects come from the shared library in `assets/sfx/`. for now they start at the top of their beat, half a second apart. move each to its contact frame when the shot exists

## rule check

**passed, checked by script:** every original line present and in order, camera size and sfx on every beat, only approved face names, new sentences 12 words or less, every loop opens before the last one closes, no reset kind three times in a row.

**broken on purpose:**
- voice fills about 64% of the runtime, rule 06 says 60% at most. that's the cost of adding banter and keeping every line
- average beat is 6.0s, rule 01 wants 5s
- 0.8s pauses are longer than rule 06's 21 to 27 frames for a joke. you asked for 0.8s

**not checked:** real voice timing, how it looks in the engine. max's run and slam poses still aren't connected to his locked rig. facts and sources are in `script.md`.
