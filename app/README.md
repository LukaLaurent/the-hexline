# The Hexline

Top-down tower defence in neon on dark. Plain JavaScript, no build step, runs in any browser and will be wrapped as an Android APK with Capacitor.

## Run

Double-click `The Hexline.cmd` in the project folder. It starts a small local server on port 5210 (needs Node.js) and opens the game in the browser. Saves live in the browser (localStorage). Logs go to `logs/`.

Keys on PC: Space pause, F speed, N next wave, 1 2 3 abilities, Esc cancel. Mouse wheel zooms, drag moves, double click fits the map.

## Structure of the game

- A tutorial sector (4 short levels, one per tower, with tips) and 5 sectors of 6 levels on an 11 x 17 grid.
- Each level has 3 objectives, one star each: survive all waves (30, 35 on x-5, 40 on x-6), lose at most 5 lives, destroy every boss (one each 10 waves). Stars are kept per objective across runs. Once a level has 3 stars, it is played in Endless with modifiers and the Threat slider.
- Each new tower of the same type costs more (x1.28 per tower, x1.7 for the Vault). The Vault earns credits every wave. Each level has 5 deposit tiles where only the Miner (sector mineral) or the Extractor (credits) can be built.
- Star tree: a 7 x 7 grid of general bonuses, 120 stars to fill, 90 to earn. A node opens when a neighbour is owned. Refundable.
- Towers gain XP during a run (from damage, slowing, or Vault income) and level up to 5 by default, 15 with research. Each level adds 10% damage, 3% fire rate and 1% range. Lab nodes can start towers at a higher level and share XP with towers nearby.
- Stasis slows 22% to 40% by tier, bosses half as much, and total slow is capped at 60%.
- Tower roles: Pulse is the cheap all-rounder, Burst hits ground groups, Needle hits hard from far, Stasis supports. `tools/towers.js` runs the bot with one or two tower types to check that no single tower wins alone.
- Energized enemies (35% of waves from wave 3) glow gold, have 2.5x health and drop a Silver, Azure or Golden key. Keys open chests in the Chests tab: materials, credits, relics, and x2 credit or loot gems used on the results screen.
- Inventory: tap a material to craft it into the next tier with credits, or sell it. Any mineral can be turned into any other mineral (5 for 1 plus credits).
- Music is generated live with Web Audio (calm in menus, with drums in a run, heavier during boss waves). Settings has separate Music and Sound effects switches.
- Endless pays a milestone every 10 waves (sector mineral, a key, bonus credits, a tower core every 50). Reaching wave 20 in Endless at Threat 10, 25, 50, 100, 200, 350 and 500 earns a Threat badge and Void shards.
- Daily contracts (Chests tab): three tasks a day from a pool (tower kills, waves, wins, energized enemies, bosses, mining, Endless). Each gives a key and credits.
- Tower cores: rare drops (bosses 4%, Azure chests 8%, Golden chests 35%, Endless every 50 waves). Each upgrades a 5-level perk for one tower type: Pulse bounces, Burst bomblets, Stasis damage taken, Needle crit and damage. Upgrades cost cores and credits.
- Credits are the main Lab currency: each extra level costs x1.7 credits (x1.45 on infinite nodes) while materials grow slowly. Every infinite node has an Ascended node behind it that opens at level 50 (or at the node's cap), paid mostly in credits.
- First visit to Research, Chests and Inventory shows a short explanation, and after the first tutorial level a card points to the Guide.
- Online and server-checked (since 0.9.0): Google sign-in is required (sign-in screen after loading, then a player name). Progress lives in Supabase (`saves` table). Every run asks the server for a seed (`start`), the game records player actions and sends them every 1200 steps (`step`); the server replays each piece from a saved snapshot (`E.snapshot`/`E.restore`) and grants the rewards. Research, crafting, selling, chests, contracts, cores, gems and titles are server actions. Shared logic: `src/server.js` (also runs locally with `?mock` on localhost for testing). Supabase function `game` loads the game files from the live site, so updates need no redeploy.
- Leaderboards: every daily event, weekly event and level (shown in the level sheet) has two boards, Hellmode (no research or cores, 1 life, 650 coins, 40 waves) and Full power (your research and cores, faster Threat, 100 waves).
- Tiles (experimental): 7 types (damage, range, fire rate, crit, gold, mining, XP) in 4 rarities. They drop from enemies (rare), bosses (5%), chests and are placed in a run from the tiles button (3 per run, recorded as an action so the server checks it). A tile lasts 1 to 10 runs. Enchanting (credits and Void shards) fixes it for good on a cell of a level, 3 per level. Hellmode allows no tiles.
- Global ranking: sum of best waves on all level boards (board `g:all`, updated by the server after each level board run).
- Replay pieces adapt to the load on the map (3600, 1800 or 900 steps) to keep each request well under the 2 s CPU limit and limit the number of requests.
- Player tab: profile, titles and frames from achievements (`src/player.js`), Settings and Guide.
- Research has two jump buttons to zoom straight onto the Star tree or the Lab.
- Difficulty never jumps more than x1.35 from one level to the next. Sector credit rewards: x1, x1.5, x2.1, x2.8, x3.6.
- Lives show next to the core. The bell in the header lists reminders (keys, gems, boosts, research you can buy) and what is new.
- Settings has a Guide tab with towers, matchups, tiles, enemies, loot, modifiers and progression.
- Enemies drop credits on every kill, added to the end of run reward.
- Threat (unlocked with 3 stars) goes from 0 to 50, up to 500 with Lab research: health x(1 + 0.06 t^1.1), credits x(1 + 0.1 t^0.9), drops x(1 + 0.05 t^0.8).
- Modifiers (each adds credits and loot): Overdrive, Glass core, Silence, Inflation (towers cost 50% more), Tight grid (8 towers max), Low tech (tier 2 max). The level sheet shows both the credit and the loot multiplier.
- Sector boost: once every level of a sector has 3 stars, one of its levels gets x1.5 credits and x1.5 loot for 4 hours, then it moves to another level. Lab research raises it up to x3 credits and x2 loot.
- Loot and kill credits grow by 1% per wave reached.
- First launch: loading screen, then a guided tutorial on T-1 that dims the screen and asks for each tap, from building to casting an ability. The game keeps running when the window is in the background (setting).
- Lab: about 280 nodes in 6 branches that split twice, each ending in infinite nodes (tower power, boss damage, threat cap, modifier rewards, loot chance, sector boost, extra game speeds). Other nodes cover starting level, XP sharing, upgrade cost, sell refund and mining speed. Most nodes have 3 to 5 levels (each extra level adds 40% of the base value). Deeper nodes of a tower branch need kills with that tower (slowed enemies for Stasis). Infinite nodes past level 10 also need Void shards.

## Drops

- Dust of the enemy's colour in three rarities (35%, 2%, 0.04% per kill).
- Ingots from every enemy: Iron 4%, Cobalt 0.5%, Hexium 0.04%.
- One mineral per sector: Quartz, Ruby, Sapphire, Emerald, Diamond (1.5%).
- Minerals from the Miner on deposit tiles.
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
| `tools/towers.js` | Tower balance check: `node app/tools/towers.js seeds=2 mix=pulse,burst,all` |
| `tools/progress.js` | Career sim: plays the campaign like a player (retries, chests, crafting, buys research) and logs hours per milestone and what blocks the Lab: `node app/tools/progress.js hours=200` |
| `tools/servertest.js` | Plays runs through the server logic and checks rewards, refusals and leaderboards |
| `tools/chunktest.js` | Checks that replaying a run in pieces with snapshots gives exactly the same result |
| `tools/replaytest.js` | Checks that recorded runs replay to the same score as the server would compute |
| `server/` | Supabase schema, `submit-run` function, setup guide |
| `tools/calibrate.js` | Finds the difficulty of each level from sector 2 on so the bot just clears it at a target upgrade stage |
