# motion rules

based on `reference-analysis/hooks.md`. times are in seconds so they hold at any fps. these are starting points, break one when a shot needs it.

- **settles:** use exponential decay. per 60 fps frame keep 0.93 of the distance left (range 0.92 to 0.94). `value = end + (start - end) * 0.93 ** frame`
- **hits:** wind up slowly for 0.4s or more, then go to the impact pose in 1 to 3 frames at 60 fps. put flash and sparks on the impact frame. hold the pose about 0.3s while only the effects move
- **big releases:** hold visible strain for about 1s first
- **getting up:** fold 0.2 to 0.4s, rise 0.25 to 0.3s, then a small settle. head leads, feet stay planted
- **holds:** leave real stillness between beats, 0.3 to 0.6s for acting and about 1s after a big impact
- **pose and camera share one clock:** never step the character on twos while the camera moves every frame. if poses are stepped, hold the camera still or step it too
- **camera:** pull back to make room for something new. hard cut in to show a reaction
- **physics:** ragdoll only for being thrown or falling. acting poses are keyed, not simulated. physics must be a pure function of the frame number (see `renderer/src/simulate.ts`)
- **originality:** use the timing and techniques. never copy the reference characters, colours plus topic combo, scenes, or audio
