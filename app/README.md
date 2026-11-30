# The Hexline

Top-down tower defence in neon on dark. Plain JavaScript, no build step, runs in any browser and will be wrapped as an Android APK with Capacitor.

## Run

Double-click `The Hexline.cmd` in the project folder. It starts a small local server on port 5210 (needs Node.js) and opens the game in the browser. Saves live in the browser (localStorage). Logs go to `logs/`.

Keys on PC: Space pause, F speed, N next wave, 1 2 3 abilities, Esc cancel. Mouse wheel zooms, drag moves, double click fits the map.

## Structure of the game

- A tutorial sector (4 short levels, one per tower, with tips) and 5 sectors of 6 levels on an 11 x 17 grid.
- Each level has 3 objectives, one star each: survive 30 waves, lose at most 5 lives, destroy the 3 bosses. Stars are kept per objective across runs. Once a level has 3 stars, it is played in Endless with modifiers and the Threat slider.
- Each new tower of the same type costs more (x1.28 per tower, x1.7 for the Vault). The Vault earns credits every wave.
- Star tree: a 7 x 7 grid of general bonuses, 120 stars to fill, 90 to earn. A node opens when a neighbour is owned. Refundable.
- Towers gain XP during a run (from damage, slowing, or Vault income) and level up to 5 by default, 15 with research. Each level adds damage and fire rate.
- Enemies drop credits on every kill, added to the end of run reward.
- Threat (unlocked with 3 stars) goes from 0 to 50, up to 500 with Lab research: health x(1 + 0.06 t^1.1), credits x(1 + 0.1 t^0.9), drops x(1 + 0.05 t^0.8).
- First launch: loading screen, then a guided tutorial on T-1 that dims the screen and asks for each tap. The game keeps running when the window is in the background (setting).
- Lab: about 210 nodes in 6 branches that split twice, each ending in infinite nodes (tower power, threat cap, modifier rewards, loot chance, extra game speeds). Infinite nodes past level 10 also need Void shards.

## Drops

- Dust of the enemy's colour in three rarities (35%, 2%, 0.04% per kill).
- Ingots from every enemy: Iron 4%, Cobalt 0.5%, Hexium 0.04%.
- One mineral per sector: Quartz, Ruby, Sapphire, Emerald, Diamond (1.5%).
- A relic from each boss, 30% of the time.
- Void shards: only in Endless, once every level of the 5 sectors has 3 stars.
Bosses roll ingots, minerals and Void shards four times. Everything is kept even on defeat.

## Files

| File | Role |
|---|---|
| `src/data.js` | All numbers: towers, enemies, bosses, levels and paths, drops, star tree and lab tree |
| `src/engine.js` | The simulation, no DOM, also used by the balance tools |
| `src/meta.js` | Save and migration, buffs from the trees, objectives and rewards |
| `src/bot.js` | Simple auto player used by the tools |
| `src/view.js` | Canvas drawing, camera, zoom and pan, landscape rotation |
| `src/play.js` | In-level HUD, objectives, build menu, tower panel, tips, pause and results |
| `src/ui.js` | Menus: sectors map, level sheet, research map, inventory, settings |
| `src/art.js`, `src/icons.js` | Drawings for towers, enemies, drops and UI icons |
| `src/i18n.js`, `src/i18n2.js` | English and French texts |
| `tools/sim.js` | Balance sim: `node app/tools/sim.js seeds=2 stars=18 lab=5 level=1-1,1-6` (lab=depth or depth+infiniteLevel) |
| `tools/calibrate.js` | Finds the difficulty of each level from sector 2 on so the bot just clears it at a target upgrade stage |
