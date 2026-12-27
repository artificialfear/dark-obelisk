# Dark Obelisk: handoff

Design doc: https://claude.ai/artifact/DBrxdjrcx8d34j5JSvy7EE

## Files
- `tune.js` every balance number and all relic, thrall and offering text. Change numbers here only
- `core.js` the rules. No screen or sound, so it runs in Node
- `gl.js` WebGL2 lantern lighting: wall, guardians, thralls, pick. Each picture has a colour file and an `n` file (surface direction; blue = height for walls, glow for figures)
- `main.js` input, panels, scenes, saves, particles. `sound.js` playback
- `tools/` the art and sound makers (C++ and Python). Bakes land in /tmp/bake, then `python3 tools/pack.py`. Build lines: `g++ -O3 -ffast-math -march=native -pthread tools/figs.cpp -o /tmp/bake/figs`, same for `wall` and `title`; run `figs 1`, `title 864`, `wall 512 0 2`, `wall 512 1 2`, `wall 512 2 2`; `python3 tools/crack.py`; `python3 tools/sound.py`

## Before every push
1. `node tests/rules.js` and `NODE_PATH=$(npm root -g) node tests/play.js`
2. `python3 tools/stamp.py` so no phone keeps an old copy
3. Update CHANGELOG.md

`node tests/pace.js` prints how long each depth takes. `tests/shots.js` takes phone screenshots. Open the page with `#test` for a `DO` handle in the console.

## Decisions Mat made
- You choose when to die. Death burns half of each cursed stack (rounded up); all other relics survive
- Friends only. Stands alone, no link to Monstrum's world. Ambience and sound effects, no music for now
- Relics stack, no inventory. Thralls are found, not bought
- Dark, gritty, Diablo 2 look, with original names and art

## Decisions made while building
- Relic chance is 8% a layer, not the 4% first written: 4% gave about two relics in the first half hour
- A layer with no drop for 30 layers in a row always drops
- Digging goes on past layer 50 so there is a reason to come back
- Saves live in localStorage under `darkobelisk.save`. This address is shared with Mat's other apps, so keep that prefix. Save format has a version; `Core.load` must convert old ones

## Not built yet
Hexes, dark boons, the Codex, cloud saves, fabled relics and sets, everything designed below layer 50
