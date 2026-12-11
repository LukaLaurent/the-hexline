var HX = globalThis.HX || (globalThis.HX = {});

HX.VERSION = '1.261211c';
HX.EV_FIRST = 3;
HX.REVIEW = { hours: 1, runs: 20, credits: 1500, key: 2, gem: 'credits' };
HX.ADMIN = '33589ae0-ccb5-4bfc-a46f-e1043b7b8dc8';
HX.BETA = true;
HX.GRANT_TITLES = ['beta', 'dev'];
HX.COLS = 11;
HX.ROWS = 17;
HX.WAVES = 30;
HX.WAVE_GAP = 24;
HX.START_COINS = 260;
HX.LIVES = 20;
HX.COST_GROWTH = 1.28;
HX.COST_STEEP = { from: 3, f: 1.12 };

HX.TOWERS = {
  pulse: {
    cost: 80, color: '#35e0ff', air: true, up: [70, 120],
    tiers: [{ dmg: 12, rate: 2.4, range: 2.3 }, { dmg: 20, rate: 2.6, range: 2.5 }, { dmg: 34, rate: 2.8, range: 2.7 }],
    br: { strobe: { cost: 230, dmg: 44, rate: 5.6, range: 2.8 }, prism: { cost: 230, dmg: 56, rate: 2.9, range: 3, chain: 2 } }
  },
  burst: {
    cost: 105, color: '#ff9a3c', air: false, up: [95, 170],
    tiers: [{ dmg: 30, rate: .75, range: 2.3, splash: 1 }, { dmg: 52, rate: .78, range: 2.4, splash: 1.1 }, { dmg: 88, rate: .8, range: 2.6, splash: 1.2 }],
    br: { cluster: { cost: 360, dmg: 115, rate: .78, range: 2.6, splash: 1.15, bomblets: 4 }, nova: { cost: 360, dmg: 150, rate: .85, range: 1.9, nova: true } }
  },
  stasis: {
    cost: 100, color: '#a78bff', air: true, up: [80, 140],
    tiers: [{ dmg: 5, rate: 1, range: 1.7, slow: .22 }, { dmg: 8, rate: 1, range: 1.9, slow: .29 }, { dmg: 12, rate: 1, range: 2.1, slow: .35 }],
    br: { well: { cost: 300, dmg: 15, rate: 1, range: 2.3, slow: .4, stun: 1.2 }, shatter: { cost: 300, dmg: 15, rate: 1, range: 2.3, slow: .4, vuln: .4 } }
  },
  needle: {
    cost: 130, color: '#ff4fa3', air: true, up: [120, 200],
    tiers: [{ dmg: 80, rate: .55, range: 4.6, crit: .1 }, { dmg: 136, rate: .6, range: 5, crit: .12 }, { dmg: 228, rate: .65, range: 5.4, crit: .15 }],
    br: { spike: { cost: 430, dmg: 310, rate: .62, range: 5.8, crit: .15, pierce: true }, hunter: { cost: 430, dmg: 360, rate: .6, range: 6.2, crit: .35, mark: .25 } }
  },
  vault: {
    cost: 450, color: '#ffd23f', air: false, up: [500, 900], growth: 1.9, eco: true,
    tiers: [{ dmg: 0, rate: 0, range: 0, yield: 20 }, { dmg: 0, rate: 0, range: 0, yield: 40 }, { dmg: 0, rate: 0, range: 0, yield: 75 }],
    br: {}
  },
  miner: {
    cost: 200, color: '#e9e4ff', air: false, up: [220, 380], growth: 1.65, eco: true, miner: true,
    tiers: [{ dmg: 0, rate: 0, range: 0, mine: 1 / 80 }, { dmg: 0, rate: 0, range: 0, mine: 1 / 58 }, { dmg: 0, rate: 0, range: 0, mine: 1 / 40 }],
    br: {}
  },
  extractor: {
    cost: 160, color: '#5ef0c8', air: false, up: [140, 240], growth: 1.65, eco: true, miner: true,
    tiers: [{ dmg: 0, rate: 0, range: 0, cps: .6 }, { dmg: 0, rate: 0, range: 0, cps: 1.1 }, { dmg: 0, rate: 0, range: 0, cps: 1.8 }],
    br: {}
  },
  clamp: {
    cost: 150, color: '#c8f751', air: true, exp: true, up: [130, 220],
    tiers: [{ dmg: 200, rate: .25, range: 1.8, hold: 1.5 }, { dmg: 380, rate: .278, range: 1.9, hold: 1.5 }, { dmg: 680, rate: .3125, range: 2, hold: 1.5 }],
    br: { hydra: { cost: 420, dmg: 480, rate: .3125, range: 2.2, hold: 1.5, arms: 4 }, press: { cost: 420, dmg: 2850, rate: .22, range: 2.2, hold: 3, crush: [.21, .316, .474], boss: true } }
  }
};
HX.TOWER_KINDS = ['pulse', 'burst', 'stasis', 'needle', 'vault', 'miner', 'extractor', 'clamp'];
HX.CLAMP = { level: '5-3', again: 4, crush: [1 / 3, 1 / 3, 1 / 3], max: .6 };
HX.ELITE = { from: 10, chance: .06, hp: 2, shield: .6, rage: 1, drop: .03, kinds: ['ward', 'free', 'rage'], color: { ward: '#9fb2ff', free: '#ffffff', rage: '#ff5a5a' } };
HX.EXTRACT = [1, 1.25, 1.3, 1.5, 1.75, 2, 2.3];
HX.MINE_SECTOR = [1, 1, 1.15, 1.3, 1.45, 1.6, 1.75];
HX.MINE_RADIANT = { tier: 3, chance: .0015 };
HX.TIER_MAX = 10;
HX.TIER_END = { at: 8, s6Waves: 80 };
HX.TIER_GAIN = 1.3;
HX.TIER_GAIN_ECO = 1.15;
HX.TIER_STEPS = { atk: [2, 4, 8, 13.2, 22.2, 48.6, 94.4], eco: [1.7, 2.89, 4.91, 8.35, 14.2, 22, 38] };
HX.TIER_DISC = .6;
HX.ATTACK_KINDS = ['pulse', 'burst', 'stasis', 'needle'];

HX.ENEMIES = {
  drone: { hp: 40, spd: 1, coin: 4, color: '#ff4d6d' },
  dart: { hp: 22, spd: 1.8, coin: 4, color: '#ffc93c', gap: .45 },
  bulwark: { hp: 75, spd: .8, coin: 7, armor: 5, color: '#8f9bb8' },
  splitter: { hp: 52, spd: 1, coin: 5, split: true, color: '#33e0a0' },
  glider: { hp: 36, spd: 1.25, coin: 5, fly: true, color: '#e8ecff' },
  mender: { hp: 46, spd: .9, coin: 6, heal: .05, color: '#b8ff3c' },
  brute: { hp: 240, spd: .55, coin: 15, dmg: 3, color: '#ff6b3d', gap: 1.4 }
};
HX.ENEMY_KINDS = Object.keys(HX.ENEMIES);

HX.BOSSES = {
  monolith: { hp: 1700, spd: .45, coin: 120, color: '#ff2e88', spawn: ['drone', 2, 4] },
  swarmcore: { hp: 1500, spd: .5, coin: 120, color: '#ffc93c', spawn: ['dart', 3, 5] },
  aegis: { hp: 1500, spd: .45, coin: 120, color: '#9fb2ff', shield: .35 },
  phaser: { hp: 1250, spd: .55, coin: 120, color: '#e8ecff', phase: true },
  fission: { hp: 1800, spd: .45, coin: 120, color: '#33e0a0', fission: true },
  colossus: { hp: 2600, spd: .36, coin: 150, color: '#ff6b3d', armor: 18 }
};
HX.BOSS_KINDS = Object.keys(HX.BOSSES);

HX.RARITY = [
  { key: 'c', color: '#b9c3dc', chance: .35 },
  { key: 'r', color: '#4da3ff', chance: .02 },
  { key: 'v', color: '#ffd23f', chance: .0004 }
];
HX.INGOTS = [
  { key: 'iron', color: '#aab4c8', chance: .04 },
  { key: 'cobalt', color: '#4d8bff', chance: .005 },
  { key: 'hexium', color: '#ffd23f', chance: .0004 }
];
HX.INGOT_KEYS = HX.INGOTS.map(i => i.key);
HX.MINERALS = [
  { key: 'quartz', color: '#e9e4ff', chance: .012 },
  { key: 'ruby', color: '#ff3b5c', chance: .012 },
  { key: 'sapphire', color: '#3b7bff', chance: .012 },
  { key: 'emerald', color: '#2fe37a', chance: .012 },
  { key: 'diamond', color: '#b8f6ff', chance: .012 }
];
HX.MINERAL_KEYS = HX.MINERALS.map(m => m.key);
HX.MIN_COST = { base: 2, pow: 1.5, prev: .5, asc: [['emerald', 80], ['diamond', 80]] };
HX.labMineral = d => d <= 6 ? 0 : d <= 9 ? 1 : d <= 12 ? 2 : d <= 14 ? 3 : 4;
HX.LAB_STARS = [[7, 12], [10, 24], [13, 36], [15, 48], [17, 60], [21, 72]];
HX.labStars = dp => HX.LAB_STARS.reduce((m, [d, n]) => dp >= d ? n : m, 0);
HX.VOID = { color: '#c44dff', chance: .004 };

HX.CALIBRATED = {"2-1": 5.07, "2-2": 7.01, "2-3": 8.49, "2-4": 12.59, "2-5": 14.44, "2-6": 12.25, "3-1": 14.55, "3-2": 16.75, "3-3": 25.96, "3-4": 28.74, "3-5": 21.43, "3-6": 24.96, "4-1": 21.18, "4-2": 50.06, "4-3": 47.77, "4-4": 87.9, "4-5": 94.68, "4-6": 70.34, "5-1": 240.07, "5-2": 219.42, "5-3": 199.77, "5-4": 144.98, "5-5": 300, "5-6": 221.15};

HX.SECTORS = [
  { id: 'T', tutorial: true, mul: .6, reward: .5 },
  { id: 'S1', mul: 1, reward: 1 },
  { id: 'S2', mul: 1, reward: 1.5 },
  { id: 'S3', mul: 1, reward: 2.1 },
  { id: 'S4', mul: 1, reward: 2.8 },
  { id: 'S5', mul: 1, reward: 3.6 },
  { id: 'S6', mul: 1, reward: 4.4, exp: true }
];

(function () {
  const S1 = [
    [[1, 0], [1, 3], [7, 3], [7, 6], [2, 6], [2, 10], [6, 10], [6, 13], [4, 13], [4, 14]],
    [[7, 0], [7, 2], [1, 2], [1, 5], [7, 5], [7, 8], [1, 8], [1, 11], [7, 11], [7, 14]],
    [[4, 0], [4, 4], [1, 4], [1, 9], [4, 9], [4, 6], [7, 6], [7, 12], [4, 12], [4, 14]],
    [[2, 0], [2, 2], [6, 2], [6, 4], [3, 4], [3, 7], [6, 7], [6, 9], [2, 9], [2, 12], [6, 12], [6, 14]],
    [[6, 0], [6, 3], [2, 3], [2, 7], [6, 7], [6, 11], [2, 11], [2, 14]],
    [[1, 0], [1, 6], [4, 6], [4, 2], [7, 2], [7, 10], [3, 10], [3, 13], [5, 13], [5, 14]]
  ].map(p => { const q = p.map(([c, r]) => [c + 1, r + 1]); return [[q[0][0], 0], ...q, [q[q.length - 1][0], HX.ROWS - 1]]; });

  function rng(seed) { seed = (seed * 7919 + 104729) % 2147483647; const f = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; for (let i = 0; i < 8; i++) f(); return f; }
  function serp(seed, C = HX.COLS, L = HX.ROWS) {
    const R = rng(seed);
    let c = 1 + Math.floor(R() * (C - 2)), r;
    const p = [[c, 0]];
    r = 2 + Math.floor(R() * 2);
    p.push([c, r]);
    while (r < L - 5) {
      let nc;
      do { nc = 1 + Math.floor(R() * (C - 2)); } while (Math.abs(nc - c) < 4);
      c = nc; p.push([c, r]);
      r = Math.min(L - 3, r + 3 + Math.floor(R() * 2)); p.push([c, r]);
    }
    let nc;
    do { nc = 1 + Math.floor(R() * (C - 2)); } while (Math.abs(nc - c) < 3);
    p.push([nc, r]); p.push([nc, L - 1]);
    return p;
  }
  function comb(seed) {
    const R = rng(seed), C = HX.COLS, L = HX.ROWS;
    let cols;
    do {
      cols = [1 + Math.floor(R() * 2)];
      while (cols[cols.length - 1] + 3 <= C - 2) cols.push(cols[cols.length - 1] + 3 + (R() < .35 && cols[cols.length - 1] + 4 <= C - 2 ? 1 : 0));
      if (cols.length % 2 === 0) cols.pop();
    } while (cols.length < 3);
    if (R() < .5) cols = cols.map(c => C - 1 - c);
    const top = 1 + Math.floor(R() * 2), bot = L - 3 - Math.floor(R() * 2);
    const p = [[cols[0], 0]];
    cols.forEach((c, i) => {
      if (i === 0) { p.push([c, bot]); return; }
      p.push([c, p[p.length - 1][1]]);
      p.push([c, i % 2 ? top : bot]);
    });
    const last = p[p.length - 1];
    p.push([last[0], L - 1]);
    return p;
  }
  function multi(seed, n, C, L) {
    const R = rng(seed), cc = Math.floor(C / 2), out = [];
    for (let i = 0; i < n; i++) {
      const lo = Math.floor(i * C / n) + 1, hi = Math.floor((i + 1) * C / n) - 2;
      let c = R() < .5 ? lo : hi, r = 1 + Math.floor(R() * 3);
      const p = [[c, 0], [c, r]];
      while (r < L - 8) { c = c === lo ? hi : lo; p.push([c, r]); r += 3 + Math.floor(R() * 2); p.push([c, r]); }
      p.push([c, L - 4]); if (c !== cc) p.push([cc, L - 4]); p.push([cc, L - 1]);
      out.push(p.filter((q, k) => !k || q[0] !== p[k - 1][0] || q[1] !== p[k - 1][1]));
    }
    return out;
  }
  function place(L, R, nd) {
    const road = new Set(), C = L.cols || HX.COLS, RW = L.rows || HX.ROWS;
    for (const P of L.paths || [L.path]) for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], m = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); for (let k = 0; k <= m; k++) road.add(`${a[0] + Math.sign(b[0] - a[0]) * k},${a[1] + Math.sign(b[1] - a[1]) * k}`); }
    const dist = (c, r) => { let d = 99; road.forEach(k => { const [x, y] = k.split(',').map(Number); d = Math.min(d, Math.abs(x - c) + Math.abs(y - r)); }); return d; };
    const dep = [];
    for (let tries = 0; dep.length < nd && tries < 900; tries++) {
      const c = Math.floor(R() * C), r = 2 + Math.floor(R() * (RW - 4)), d = dist(c, r);
      if (d >= 1 && d <= 3 && !dep.some(([x, y]) => Math.abs(x - c) + Math.abs(y - r) < 3)) dep.push([c, r]);
    }
    L.deposits = dep;
    if (L.minerals) L.depMin = dep.map((_, i) => L.minerals[i % L.minerals.length]);
  }
  const mains = ['drone', 'dart', 'bulwark', 'glider', 'splitter', 'brute'];
  const bossOf = { drone: 'monolith', dart: 'swarmcore', bulwark: 'aegis', glider: 'phaser', splitter: 'fission', brute: 'colossus' };
  const mixS1 = [[], ['drone'], ['drone', 'dart'], ['drone', 'bulwark'], ['dart', 'mender'], ['bulwark', 'mender', 'glider', 'splitter']];
  const diffs = [1.35, 1.8, 2.2, 2.15, 3, 4.2];
  const levels = [
    { id: 'T-1', sector: 0, tutorial: true, main: 'drone', mix: [], boss: null, waves: 8, towers: ['pulse'], diff: 1, path: S1[0], tips: [[0, 'tip.build'], [2, 'tip.upgrade'], [5, 'tip.speed']] },
    { id: 'T-2', sector: 0, tutorial: true, main: 'bulwark', mix: ['drone'], boss: null, waves: 10, towers: ['pulse', 'burst'], diff: 1, path: S1[4], tips: [[0, 'tip.burst'], [3, 'tip.target'], [6, 'tip.next']] },
    { id: 'T-3', sector: 0, tutorial: true, main: 'dart', mix: ['glider'], boss: null, waves: 10, towers: ['pulse', 'burst', 'stasis'], diff: 1.2, path: S1[1], tips: [[0, 'tip.stasis'], [2, 'tip.abil'], [5, 'tip.fly']] },
    { id: 'T-4', sector: 0, tutorial: true, main: 'brute', mix: ['drone', 'mender'], boss: 'monolith', waves: 10, towers: ['pulse', 'burst', 'stasis', 'needle'], diff: 1.2, path: S1[3], tips: [[0, 'tip.needle'], [4, 'tip.branch'], [9, 'tip.boss']] }
  ];
  ['1-1', '1-2', '1-3', '1-4', '1-5', '1-6'].forEach((id, i) => levels.push({ id, sector: 1, main: mains[i], mix: mixS1[i], boss: bossOf[mains[i]], diff: diffs[i], path: S1[i] }));
  const pools = { 2: ['drone', 'dart', 'bulwark', 'splitter'], 3: ['dart', 'bulwark', 'glider', 'mender', 'splitter'], 4: ['bulwark', 'glider', 'mender', 'splitter', 'brute'], 5: HX.ENEMY_KINDS };
  for (let s = 2; s <= 5; s++) {
    const order = mains.slice(s - 1).concat(mains.slice(0, s - 1));
    order.forEach((m, i) => {
      const mix = pools[s].filter(k => k !== m).slice(0, 2 + Math.min(3, s - 1));
      levels.push({ id: `${s}-${i + 1}`, sector: s, main: m, mix, boss: bossOf[m], diff: diffs[i], path: (s + i) % 2 ? serp(s * 101 + i * 37) : comb(s * 53 + i * 19) });
    });
  }
  const S6 = [
    [2, ['drone', 'dart', 'bulwark'], [0, 1, 2], 300],
    [2, ['glider', 'splitter', 'brute'], [2, 3, 4], 330],
    [3, ['drone', 'dart', 'bulwark', 'glider', 'splitter', 'brute'], [0, 1, 2, 3, 4], 340]
  ];
  S6.forEach(([n, ms, minerals, diff], i) => {
    const cols = 17, rows = 27, paths = multi(613 + i * 47, n, cols, rows);
    levels.push({ id: `6-${i + 1}`, sector: 6, exp: true, cols, rows, paths, path: paths[0], mains: ms, main: ms[0], bosses: ms.map(m => bossOf[m]), boss: bossOf[ms[0]], mix: HX.ENEMY_KINDS.slice(), minerals, diff });
  });
  for (const L of levels) if (HX.CALIBRATED && HX.CALIBRATED[L.id]) L.diff = HX.CALIBRATED[L.id];
  { let prev = 0; for (const L of levels) { if (L.tutorial || L.exp) continue; if (prev) L.diff = Math.min(L.diff, prev * 1.35); prev = L.diff; } }
  for (const L of levels) {
    if (L.tutorial) continue;
    const n = +L.id.split('-')[1];
    L.waves = L.sector === 6 ? [50, 60, 70][n - 1] : L.sector === 5 ? [45, 50, 55, 60, 65, 70][n - 1] : L.sector === 4 && n >= 4 ? [35, 40, 45][n - 4] : n === 5 ? 35 : n === 6 ? 40 : 30;
    place(L, rng(L.id.charCodeAt(0) * 131 + L.id.charCodeAt(2) * 17), L.exp ? 11 : 5);
  }
  HX.LEVELS = levels;
  HX.sandboxDef = function (cfg, seed) {
    const R = rng(seed), [cols, rows] = HX.SANDBOX.sizes[cfg.size] || HX.SANDBOX.sizes[1], n = Math.max(1, Math.min(3, cfg.n | 0));
    const paths = n === 1 ? [serp(seed, cols, rows)] : multi(seed, n, cols, rows);
    const pool = mains.slice(), ms = [];
    while (ms.length < 3) ms.push(pool.splice(Math.floor(R() * pool.length), 1)[0]);
    const minerals = Array.from({ length: HX.sandboxTier(cfg) + 1 }, (_, i) => i);
    const L = { id: 'X-1', sector: Math.max(1, Math.min(5, cfg.sector | 0)), exp: true, sandbox: true, cols, rows, paths, path: paths[0], mains: ms, main: ms[0], bosses: ms.map(m => bossOf[m]), boss: bossOf[ms[0]], mix: HX.ENEMY_KINDS.slice(), minerals, diff: Math.max(1, +cfg.base || 1) * HX.sandboxHp(cfg), waves: 30 };
    place(L, R, Math.round(cols * rows / 40));
    return L;
  };
})();
HX.DUEL_MAP = { id: 'D-1', sector: 2, duel: true, main: 'drone', mix: ['dart', 'bulwark', 'glider', 'splitter', 'mender', 'brute'], boss: 'colossus', diff: 2, waves: 30, path: [[1, 0], [1, 15], [9, 15], [9, 2], [3, 2], [3, 13], [7, 13], [7, 4], [5, 4], [5, 10]], deposits: [[2, 8], [8, 9], [0, 12], [10, 5], [4, 11]] };
HX.levelDef = i => i === -1 ? HX.DUEL_MAP : HX.LEVELS[i];

HX.MODS = {
  overdrive: { credits: .4, loot: .15 },
  glass: { credits: .75, loot: .3 },
  silence: { credits: .35, loot: .15 },
  inflation: { credits: .9, loot: .3 },
  limit: { credits: 1.2, loot: .45 },
  lowtier: { credits: 1.5, loot: .6 },
  elite: { credits: .35, loot: .15, exp: true }
};
HX.modKeys = xp => Object.keys(HX.MODS).filter(k => xp || !HX.MODS[k].exp);
HX.LIMIT_TOWERS = 8;
HX.TILES = {
  dmg: { color: '#ff4fa3', val: [.5, 1, 1.8, 3] },
  range: { color: '#35e0ff', val: [.2, .35, .5, .75] },
  rate: { color: '#ffd23f', val: [.35, .7, 1.2, 2] },
  crit: { color: '#ff9a3c', val: [.1, .2, .35, .5] },
  gold: { color: '#f5c542', val: [.5, 1, 1.8, 3] },
  xp: { color: '#3dff9a', val: [.5, 1, 1.8, 3] }
};
HX.MINERALS.forEach((m, i) => { HX.TILES['m' + i] = { color: m.color, val: [.25, .5, 1, 2], mi: i }; });
HX.TILE_KINDS = Object.keys(HX.TILES);
HX.TILE_BASE = ['dmg', 'range', 'rate', 'crit', 'gold', 'xp', 'dep'];
HX.tilePick = (rnd, sec) => { const k = HX.TILE_BASE[Math.floor(rnd() * HX.TILE_BASE.length)]; if (k !== 'dep') return k; const home = Math.max(0, Math.min(4, sec - 1)), r = rnd(); return 'm' + (r < .7 ? home : Math.floor((r - .7) / .3 * 5)); };
HX.TILE_RAR = [{ key: 'c', color: '#b9c3dc', runs: 1, w: .8, sell: 300 }, { key: 'r', color: '#4da3ff', runs: 3, w: .17, sell: 2000 }, { key: 'e', color: '#b46bff', runs: 10, w: .028, sell: 12000 }, { key: 'l', color: '#ffd23f', runs: 25, w: .002, sell: 80000 }];
HX.TILE_MERGE = 5;
HX.TILE_FIXED_MAX = 3;
HX.TILE_SLOT = k => ({ cr: Math.round(2e6 * Math.pow(1.3, k) / 1e4) * 1e4, v: 10 + 4 * k });
HX.TILE_DROP = .0006;
HX.TILE_ENCHANT = [{ cr: 50000, v: 5 }, { cr: 250000, v: 15 }, { cr: 1500000, v: 40 }, { cr: 8000000, v: 100 }];
HX.CORES = { max: 5, chance: .04, cost: L => ({ cores: L + 1, credits: Math.round(4000 * Math.pow(2.6, L) / 100) * 100 }) };
HX.PRIME = { dmg: .03, cost: L => ({ cores: 2 + L, credits: Math.round(250000 * Math.pow(1.35, L) / 1000) * 1000 }) };
HX.SANDBOX = { sizes: [[11, 17], [13, 21], [15, 23], [17, 27]], size: [1.1, 1, .95, .9], entr: [1, 1.2, 1.4], min: [0, .15, .2, .25, .3], base: 1.4 };
HX.sandboxTier = cfg => Math.max(0, Math.min(4, cfg.tier | 0));
HX.sandboxHp = cfg => 1 + HX.SANDBOX.min.slice(1, HX.sandboxTier(cfg) + 1).reduce((a, b) => a + b, 0);
HX.sandboxRw = cfg => HX.SANDBOX.entr[Math.max(0, Math.min(2, (cfg.n | 0) - 1))] * (HX.SANDBOX.size[cfg.size | 0] || 1) * HX.sandboxHp(cfg);
HX.KEYBIND = { barrage: ['1', 'a'], halt: ['2', 'z'] };
HX.keyName = k => k === ' ' ? 'Space' : k.length === 1 ? k.toUpperCase() : k;
HX.keyOf = e => { const m = /^Digit(\d)$/.exec(e.code || '') || /^Numpad(\d)$/.exec(e.code || ''); return m ? m[1] : String(e.key || '').toLowerCase(); };
HX.role = (s, r) => !!s && Array.isArray(s.grants) && s.grants.includes(r);
HX.primeOpen = s => HX.ATTACK_KINDS.every(k => ((s.coreLvl || {})[k] || 0) >= HX.CORES.max);
HX.THREAT_BADGES = [[10, 2], [25, 4], [50, 8], [100, 15], [200, 30], [350, 50], [500, 80]];
HX.DAILY = ['kill', 'waves', 'dust', 'energized', 'boss', 'mine', 'endless'];
HX.DAILY_BONUS = 2;
HX.STUN_CD = 8;
HX.DAILY_N = 5;
HX.DAILY_KEYS = [-1, 0, -1, 0, 1];
HX.QUICK = { every: 15 * 60 * 1000, n: 3, duel: .25, types: ['kills', 'waves', 'energized', 'boss', 'mine'] };
HX.CALL_GAP = 4;
HX.LVL_STEP = .4;
HX.ENERGY = { chance: .35, credits: [25, 150], key: .05, from: 3, hp: 2.5, rare: .08, epic: .01 };
HX.KEYS = [{ key: 'c', color: '#b9c3dc' }, { key: 'r', color: '#4da3ff' }, { key: 'v', color: '#ffd23f' }, { key: 'p', color: '#ff4fd8' }];
HX.OPEN_ALL = 100;
HX.CHEST_LOOT = [
  [{ t: 'dust', tier: 0, q: c => [15 * (1 + .3 * c.sec), 35 * (1 + .3 * c.sec)] }, { t: 'ingot', tier: 0, q: c => [2 + c.sec, 6 + c.sec] }, { t: 'credits', q: c => [250 * c.rw, 450 * c.rw] }, { t: 'tile', p: .1, rar: [[0, 1]] }, { t: 'gem', p: .06 }],
  [{ t: 'dust', tier: 1, q: () => [2, 5] }, { t: 'ingot', tier: 1, q: () => [1, 3] }, { t: 'mineral', q: () => [2, 5] }, { t: 'credits', q: c => [1000 * c.rw, 1800 * c.rw] }, { t: 'tile', p: .3, rar: [[0, .6], [1, .4]] }, { t: 'gem', p: .25 }, { t: 'relic', p: .15 }, { t: 'core', p: .08 }],
  [{ t: 'dust', tier: 2 }, { t: 'ingot', tier: 2 }, { t: 'mineral', q: () => [6, 11] }, { t: 'credits', q: c => [3500 * c.rw, 6500 * c.rw] }, { t: 'relic', q: () => [1, 2] }, { t: 'gem' }, { t: 'tile', p: .7, rar: [[1, .6], [2, .33], [3, .07]] }, { t: 'core', p: .35 }, { t: 'void', q: () => [1, 2], need: 'void' }],
  [{ t: 'core', n: 2 }, { t: 'tile', n: 2, rar: [[2, .65], [3, .35]] }, { t: 'void', q: () => [15, 30] }, { t: 'dust', tier: 2, n: 2, q: () => [2, 4] }, { t: 'ingot', tier: 2, q: () => [3, 6] }, { t: 'relic', q: () => [3, 4] }, { t: 'mineral', q: () => [20, 35] }, { t: 'credits', q: c => [18000 * c.rw, 32000 * c.rw] }, { t: 'gem', key: 'credits' }, { t: 'gem', key: 'loot' }]
];
HX.VAULT_MAX = 3;
HX.DAILY_GIFT = { tickets: 1, keys: [[0, 5], [1, 1]] };
HX.WHEEL = [
  { k: 'credits', q: 10000, w: 18 }, { k: 'key', r: 0, q: 10, w: 14 }, { k: 'dust', w: 14 }, { k: 'key', r: 1, q: 5, w: 10 },
  { k: 'credits', q: 40000, w: 8 }, { k: 'gem', g: 'credits', q: 3, w: 7 }, { k: 'mineral', w: 9 }, { k: 'gem', g: 'loot', q: 3, w: 7 },
  { k: 'tile', w: 5 }, { k: 'cx2', w: 5 }, { k: 'key', r: 2, q: 2, w: 2.5 }, { k: 'key', r: 3, q: 1, w: .5, jackpot: true }
];
HX.CX2_MIN = 60;
HX.POISON = { dur: 4, max: .3, boss: .2 };
HX.STASIS_TIER = { range: .04, slow: .02, stun: .1, vuln: .03, poison: .03 };
HX.KEY_PRICE = { 2: 100000, 3: 1000000 };
HX.SURGE = { hours: 4, mults: [1.5, 2, 2.5, 3] };
HX.surgeAt = t => {
  const ms = HX.SURGE.hours * 3600000, slot = Math.floor(t / ms), kinds = [...new Set(HX.LEVELS.filter(L => !L.tutorial).map(L => L.main))], M = HX.SURGE.mults;
  const hs = (x, k) => { let h = (Math.imul(x + 1, 2654435761) ^ Math.imul(k + 7, 40503)) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const perm = (b, n, k) => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(hs(b * 31 + i, k) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (n, k) => { const b = Math.floor(slot / n), a = perm(b, n, k), i = slot % n; if (a[0] === perm(b - 1, n, k)[n - 1]) [a[0], a[1]] = [a[1], a[0]]; return a[i]; };
  return { slot, dust: kinds[pick(kinds.length, 1)], dm: M[Math.floor(hs(slot, 3) * M.length)], min: pick(5, 2), mm: M[Math.floor(hs(slot, 4) * M.length)], until: (slot + 1) * ms };
};
HX.EV_REST = { daily: [[0, 1]], weekly: [[1, 1]] };
HX.EV_PRIZE = {
  daily: [[[2, 2]], [[2, 1], [1, 1]], [[2, 1]], [[1, 2]], [[1, 1]]],
  weekly: [[[3, 1], [2, 2]], [[2, 3]], [[2, 2]], [[2, 1], [1, 1]], [[2, 1]]],
  global: [[[3, 2], [2, 3]], [[3, 1], [2, 2]], [[3, 1], [2, 1]], [[2, 2]], [[2, 1]]]
};
HX.CRAFT = { dust: [[20, 40], [60, 1500]], ingot: [[10, 60], [15, 800]], mineral: 5, mineralCr: 120 };
HX.SELL = { dust: [2, 40, 1500], ingot: [5, 50, 1200], mineral: [30, 60, 100, 160, 250], relic: 200, void: 500 };
HX.NEWS = [
  { v: '1.261211c', items: ['news.261211e'] },
  { v: '1.261211', items: ['news.261211a', 'news.261211b', 'news.261211c', 'news.261211d'] },
  { v: '1.26129l', items: ['news.126129w'] },
  { v: '1.26129k', items: ['news.126129v'] },
  { v: '1.26129j', items: ['news.126129s', 'news.126129t', 'news.126129u'] },
  { v: '1.26129i', items: ['news.126129p', 'news.126129q', 'news.126129r'] },
  { v: '1.26129h', items: ['news.126129o'] },
  { v: '1.26129g', items: ['news.126129n'] },
  { v: '1.26129f', items: ['news.126129l', 'news.126129m'] },
  { v: '1.26129e', items: ['news.126129j', 'news.126129k'] },
  { v: '1.26129d', items: ['news.126129g', 'news.126129h', 'news.126129i'] },
  { v: '1.26129c', items: ['news.126129e', 'news.126129f'] },
  { v: '1.26129b', items: ['news.126129c', 'news.126129d'] },
  { v: '1.26129a', items: ['news.126129b'] },
  { v: '1.26129', items: ['news.126129a'] },
  { v: '1.26128', items: ['news.126128a'] },
  { v: '1.26123m', items: ['news.126123ma', 'news.126123mb'] },
  { v: '1.26123l', items: ['news.126123la'] },
  { v: '1.26123k', items: ['news.126123v', 'news.126123w', 'news.126123x', 'news.126123y', 'news.126123z'] },
  { v: '1.26123j', items: ['news.126123t', 'news.126123u'] },
  { v: '1.26123i', items: ['news.126123r', 'news.126123s'] },
  { v: '1.26123h', items: ['news.126123p', 'news.126123q'] },
  { v: '1.26123g', items: ['news.126123m', 'news.126123n', 'news.126123o'] },
  { v: '1.26123f', items: ['news.126123k', 'news.126123l'] },
  { v: '1.26123e', items: ['news.126123i', 'news.126123j'] },
  { v: '1.26123d', items: ['news.126123g', 'news.126123h'] },
  { v: '1.26123c', items: ['news.126123e', 'news.126123f'] },
  { v: '1.26123b', items: ['news.126123a', 'news.126123b', 'news.126123c', 'news.126123d'] },
  { v: '1.26122o', items: ['news.126122zz'] },
  { v: '1.26122n', items: ['news.126122zy'] },
  { v: '1.26122m', items: ['news.126122zr', 'news.126122zs', 'news.126122zt', 'news.126122zu', 'news.126122zv', 'news.126122zw', 'news.126122zx'] },
  { v: '1.26122l', items: ['news.126122zq'] },
  { v: '1.26122k', items: ['news.126122zm', 'news.126122zn', 'news.126122zo', 'news.126122zp'] },
  { v: '1.26122j', items: ['news.126122zi', 'news.126122zj', 'news.126122zk', 'news.126122zl'] },
  { v: '1.26122i', items: ['news.126122ze', 'news.126122zf', 'news.126122zg', 'news.126122zh'] },
  { v: '1.26122h', items: ['news.126122zc', 'news.126122zd'] },
  { v: '1.26122g', items: ['news.126122zb'] },
  { v: '1.26122f', items: ['news.126122y', 'news.126122z', 'news.126122za'] },
  { v: '1.26122e', items: ['news.126122u', 'news.126122v', 'news.126122w', 'news.126122x'] },
  { v: '1.26122d', items: ['news.126122q', 'news.126122r', 'news.126122s', 'news.126122t'] },
  { v: '1.26122c', items: ['news.126122l', 'news.126122m', 'news.126122n', 'news.126122o', 'news.126122p'] },
  { v: '1.26122b', items: ['news.126122f', 'news.126122g', 'news.126122h', 'news.126122i', 'news.126122j', 'news.126122k'] },
  { v: '1.26122a', items: ['news.126122a', 'news.126122b', 'news.126122c', 'news.126122d', 'news.126122e'] },
  { v: '1.26122', items: ['news.126121bv', 'news.126121bw', 'news.126121bx', 'news.126121by'] },
  { v: '1.26121z', items: ['news.126121bs', 'news.126121bt', 'news.126121bu'] },
  { v: '1.26121y', items: ['news.126121bp', 'news.126121bq', 'news.126121br'] },
  { v: '1.26121x', items: ['news.126121bo'] },
  { v: '1.26121w', items: ['news.126121bm', 'news.126121bn'] },
  { v: '1.26121v', items: ['news.126121bk', 'news.126121bl'] },
  { v: '1.26121u', items: ['news.126121bh', 'news.126121bi', 'news.126121bj'] },
  { v: '1.26121t', items: ['news.126121bf', 'news.126121bg'] },
  { v: '1.26121s', items: ['news.126121bd', 'news.126121be'] },
  { v: '1.26121r', items: ['news.126121ba', 'news.126121bb', 'news.126121bc'] },
  { v: '1.26121q', items: ['news.126121ay', 'news.126121az'] },
  { v: '1.26121p', items: ['news.126121ax'] },
  { v: '1.26121o', items: ['news.126121aw'] },
  { v: '1.26121n', items: ['news.126121as', 'news.126121at', 'news.126121au', 'news.126121av'] },
  { v: '1.26121m', items: ['news.126121ao', 'news.126121ap', 'news.126121aq', 'news.126121ar'] },
  { v: '1.26121l', items: ['news.126121an'] },
  { v: '1.26121k', items: ['news.126121ak', 'news.126121al', 'news.126121am'] },
  { v: '1.26121j', items: ['news.126121aj'] },
  { v: '1.26121i', items: ['news.126121ai'] },
  { v: '1.26121h', items: ['news.126121ae', 'news.126121af', 'news.126121ag', 'news.126121ah'] },
  { v: '1.26121g', items: ['news.126121ad'] },
  { v: '1.26121f', items: ['news.126121aa', 'news.126121ab', 'news.126121ac'] },
  { v: '1.26121e', items: ['news.126121x', 'news.126121y', 'news.126121z'] },
  { v: '1.26121d', items: ['news.126121t', 'news.126121u', 'news.126121v', 'news.126121w'] },
  { v: '1.26121c', items: ['news.126121o', 'news.126121p', 'news.126121q', 'news.126121r', 'news.126121s'] },
  { v: '1.26121b', items: ['news.126121j', 'news.126121k', 'news.126121l', 'news.126121m', 'news.126121n'] },
  { v: '1.26121a', items: ['news.126121e', 'news.126121f', 'news.126121g', 'news.126121h', 'news.126121i'] },
  { v: '1.26121', items: ['news.126121a', 'news.126121b', 'news.126121c', 'news.126121d'] },
  { v: '0.10.0', items: ['news.1000a', 'news.1000b', 'news.1000c', 'news.1000d'] },
  { v: '0.9.0', items: ['news.900a', 'news.900b', 'news.900c', 'news.900d'] },
  { v: '0.8.0', items: ['news.800a', 'news.800b', 'news.800c'] },
  { v: '0.7.0', items: ['news.700a', 'news.700b', 'news.700c', 'news.700d', 'news.700e'] },
  { v: '0.6.1', items: ['news.610a', 'news.610b', 'news.610c', 'news.610d'] },
  { v: '0.6.0', items: ['news.600a', 'news.600b', 'news.600c', 'news.600d', 'news.600e'] }
];
HX.THREAT = { max: 50, cap: 500 };
HX.COOP = { hp: 1.15, coin: .6, share: .8, min: .1, add: 3, p0: .6, p1: .8 };
HX.DUEL = { min: 25, max: 100, hours: 48, chatCd: 3, chatLen: 200, online: 10, maxOpen: 5, tiles: 3 };
HX.threatHp = t => 1 + .06 * Math.pow(t, 1.1);
HX.threatCredits = t => 1 + .1 * Math.pow(t, .9);
HX.threatDrop = t => 1 + .05 * Math.pow(t, .8);
HX.XP = { passive: .0025, w0: 40, wp: .6, base: 30, growth: 1.6, dmg: .1, rate: .03, range: .01, yield: .08, mine: .06, start: 5, cap: 25 };
HX.BOOST = { credits: 1.5, loot: 1.5, maxCredits: 3, maxLoot: 2, hours: 4, dust: 2, mineral: 2, maxDrop: 3, kinds: ['credits', 'dust', 'mineral'] };
HX.LOOT = { relic: .15, bossRolls: 4, killCredits: .1 };

HX.ABILITIES = {
  barrage: { cd: 55, radius: 1.1, dmg: 30, start: 25 },
  halt: { cd: 50, radius: 1.3, dur: 1.8, start: 25 },
  harvest: { cd: 60, dur: 5, minCd: 45, maxDur: 15, passive: true }
};

HX.BRANCH_ANGLE = { pulse: -90, burst: -30, stasis: 30, needle: 90, eco: 150, ability: -150 };
HX.BRANCH_COLOR = { pulse: '#35e0ff', burst: '#ff9a3c', stasis: '#a78bff', needle: '#ff4fa3', eco: '#5ef0c8', ability: '#ffd23f', combat: '#35e0ff', prog: '#c48bff' };
HX.BRANCHES = Object.keys(HX.BRANCH_ANGLE);

(function () {
  const STAR_X = -13, LAB_X = 15;
  const cat = t => ['dmg', 'rate', 'range', 'cost', 'splash', 'slow', 'crit', 'critDmg'].includes(t) ? 'combat' : ['startCoins', 'killCoins', 'credits', 'drop', 'vault', 'callBonus'].includes(t) ? 'eco' : ['xp', 'lvlMax', 'threatCap'].includes(t) ? 'prog' : 'ability';
  const allK = ['dmg', 'rate', 'range', 'cost', 'lvlMax'];
  const R1 = [['dmg', .03], ['startCoins', 25], ['rate', .02], ['lives', 1], ['range', .02], ['killCoins', .03], ['xp', .1], ['credits', .03]];
  const R2 = [['dmg', .04], ['drop', .04], ['splash', .05], ['abilCd', -.03], ['crit', .02], ['startCoins', 25], ['slow', .02], ['harvestDur', 2], ['critDmg', .1], ['vault', .1], ['cost', -.03], ['haltDur', .3], ['rate', .03], ['startCoins', 40], ['barrageDmg', .1], ['lives', 2]];
  const R3 = [['dmg', .05], ['xp', .15], ['rate', .04], ['drop', .05], ['range', .03], ['credits', .05], ['dmg', .05], ['killCoins', .05], ['cost', -.04], ['startCoins', 60], ['dmg', .05], ['xp', .15], ['rate', .04], ['lives', 3], ['critDmg', .15], ['drop', .05], ['abilCd', -.04], ['range', .03], ['dmg', .05], ['credits', .05]];
  const CORNER = [['lvlMax', 1], ['xp', .3], ['lvlMax', 1], ['credits', .1]];
  const SP = 1.45, nodes = [{ id: 's-root', b: null, x: STAR_X, y: 0, gx: 0, gy: 0, parent: null, cost: 0, eff: [], root: true }];
  const rings = [[], [], [], []];
  for (let gy = -3; gy <= 3; gy++) for (let gx = -3; gx <= 3; gx++) { const r = Math.max(Math.abs(gx), Math.abs(gy)); if (r) rings[r].push([gx, gy]); }
  const ang = ([x, y]) => (Math.atan2(y, x) + Math.PI / 2 + Math.PI * 4) % (Math.PI * 2);
  [1, 2, 3].forEach(r => {
    let k = 0, c = 0;
    rings[r].sort((a, b) => ang(a) - ang(b)).forEach(([gx, gy]) => {
      const corner = r === 3 && Math.abs(gx) === 3 && Math.abs(gy) === 3;
      const [t, v] = corner ? CORNER[c++] : (r === 1 ? R1 : r === 2 ? R2 : R3)[k++];
      nodes.push({ id: `s-${gx}_${gy}`, b: cat(t), x: STAR_X + gx * SP, y: gy * SP, gx, gy, cost: corner ? 5 : r, eff: [[t, allK.includes(t) ? 'all' : null, v]], grid: true });
    });
  });
  HX.STAR_TREE = nodes;

  const lib = {
    pulse: ['dmg', 'rate', 'xp', 'dmg', 'cost', 'range', 'dmg', 'xp', 'startLvl', 'rate', 'dmg', 'bossDmg', 'dmg'],
    burst: ['dmg', 'splash', 'xp', 'dmg', 'cost', 'rate', 'dmg', 'xp', 'startLvl', 'splash', 'dmg', 'bossDmg', 'dmg'],
    stasis: ['slow', 'range', 'xp', 'dmg', 'cost', 'slowDur', 'slow', 'xp', 'startLvl', 'range', 'slow', 'dmg', 'slowDur'],
    needle: ['dmg', 'crit', 'xp', 'dmg', 'cost', 'critDmg', 'range', 'xp', 'startLvl', 'crit', 'bossDmg', 'critDmg', 'dmg'],
    eco: ['startCoins', 'enCredits', 'credits', 'vault', 'drop', 'mine', 'upgCost', 'credits', 'sellBack', 'mine', 'killCoins', 'credits', 'drop'],
    ability: ['abilCd', 'barrageDmg', 'haltDur', 'harvestDur', 'lives', 'abilCd', 'xpShare', 'barrageDmg', 'lives', 'upgCost', 'haltDur', 'abilCd', 'xpShare']
  };
  const val = { startLvl: 1, bossDmg: .08, upgCost: -.04, sellBack: .04, mine: .12, xpShare: .06, xp: .08, dmg: .05, rate: .04, range: .04, cost: -.04, splash: .05, slow: .025, slowDur: .12, crit: .025, critDmg: .2, startCoins: 30, killCoins: .04, enCredits: .25, credits: .06, vault: .15, drop: .06, abilCd: -.05, barrageDmg: .3, haltDur: .5, harvestDur: 2, lives: 2 };
  const dustOf = { pulse: 'drone', burst: 'bulwark', stasis: 'dart', needle: 'brute', eco: 'splitter', ability: 'glider' };
  const extraOf = { pulse: 'dart', burst: 'glider', stasis: 'brute', needle: 'drone', eco: 'bulwark', ability: 'splitter' };
  const relicOf = { pulse: 'monolith', burst: 'aegis', stasis: 'swarmcore', needle: 'colossus', eco: 'fission', ability: 'phaser' };
  const special = {
    pulse: [['lvlMax', 'pulse'], ['infRate', 'pulse'], ['infDmg', 'pulse'], ['infBoss', null]],
    burst: [['lvlMax', 'burst'], ['infSplash', 'burst'], ['infDmg', 'burst'], ['infBoss', null]],
    stasis: [['lvlMax', 'stasis'], ['infRange', 'stasis'], ['infSlow', 'stasis'], ['infBoss', null]],
    needle: [['lvlMax', 'needle'], ['infCrit', 'needle'], ['infDmg', 'needle'], ['infBoss', null]],
    eco: [['infCredits', null], ['threatCap', null], ['modMult', null], ['boostCredits', null]],
    ability: [['speedMax', null], ['infDrop', null], ['infAbil', null], ['boostLoot', null]]
  };
  const infVal = { infBoss: ['bossDmg', .03], boostCredits: ['boostCredits', .15], boostLoot: ['boostLoot', .05], lvlMax: ['lvlMax', 1], infDmg: ['dmg', .02], infRate: ['rate', .015], infRange: ['range', .01], infSplash: ['splash', .015], infSlow: ['slow', .004], infCrit: ['crit', .004], infCredits: ['credits', .03], threatCap: ['threatCap', 5], modMult: ['modMult', .03], infDrop: ['drop', .02], infAbil: ['barrageDmg', .08], speedMax: ['speedMax', 1] };
  function cost(b, d, extra) {
    const credits = Math.round(260 * Math.pow(1.56, d - 1) / 10) * 10;
    const dust = [[dustOf[b], 'c', Math.round(10 * d * (1 + d * .25))]];
    if (d >= 3) dust.push([dustOf[b], 'r', Math.max(1, Math.round((d - 2) * 1.2))]);
    if (d >= 9) dust.push([dustOf[b], 'v', d - 8]);
    if (extra) dust.push([extraOf[b], 'c', 12 * d]);
    const ingot = [];
    if (d >= 2) ingot.push(['iron', 2 * d]);
    if (d >= 5) ingot.push(['cobalt', d - 4]);
    if (d >= 10) ingot.push(['hexium', d - 9]);
    const mineral = [];
    if (d >= 3) { const mi = HX.labMineral(d), q = Math.max(2, Math.round(HX.MIN_COST.base * Math.pow(d - 2, HX.MIN_COST.pow))); mineral.push([HX.MINERAL_KEYS[mi], q]); if (mi > 0 && d >= 8) mineral.push([HX.MINERAL_KEYS[mi - 1], Math.round(q * HX.MIN_COST.prev)]); }
    return { credits, dust, ingot, mineral, relic: [] };
  }
  const lnodes = [{ id: 'l-root', b: null, x: LAB_X, y: 0, parent: null, cost: { credits: 0, dust: [], ingot: [], mineral: [], relic: [] }, eff: [], root: true }];
  for (const b of HX.BRANCHES) {
    const a = HX.BRANCH_ANGLE[b] * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux;
    const at = (d, off) => [LAB_X + ux * d + px * off, uy * d + py * off];
    let prev = 'l-root', ti = 0;
    const eff = () => { const t = lib[b][ti++ % lib[b].length]; return [[t, b, val[t]]]; };
    for (let i = 1; i <= 13; i++) {
      const d = 1.7 + (i - 1) * 1.15, id = `l-${b}-${i}`, [x, y] = at(d, 0);
      const c = cost(b, i);
      if (i === 4 || i === 8 || i === 11) c.relic.push([relicOf[b], i === 4 ? 1 : i === 8 ? 3 : 6]);
      lnodes.push({ id, b, x, y, parent: prev, cost: c, eff: eff(), dp: i, tier: i === 13 ? 3 : (i === 4 || i === 8 || i === 11) ? 2 : i >= 5 ? 1 : 0 });
      prev = id;
      if (i % 3 === 0) {
        const side = i % 6 === 0 ? -1 : 1, sIdx = i / 3 - 1;
        let sp = id;
        for (let k = 1; k <= 4; k++) {
          const sid = `l-${b}-${i}s${k}`, [sx, sy] = at(d + .35 + k * .95, side * 1.35);
          lnodes.push({ id: sid, b, x: sx, y: sy, parent: sp, cost: cost(b, i + k, true), eff: eff(), dp: i + k, tier: k === 4 ? 1 : 0 });
          if (k === 2) {
            let ssp = sid;
            for (let j = 1; j <= 3; j++) {
              const ssid = `l-${b}-${i}s2t${j}`, [tx, ty] = at(d + .35 + 2 * .95 + j * .9, side * (1.35 + j * .95));
              lnodes.push({ id: ssid, b, x: tx, y: ty, parent: ssp, cost: cost(b, i + 2 + j, true), eff: eff(), dp: i + 2 + j, tier: j === 3 ? 1 : 0 });
              ssp = ssid;
            }
          }
          sp = sid;
        }
        const [t, k] = special[b][sIdx];
        const [ex, ey] = at(d + .35 + 5 * .95, side * 1.35);
        lnodes.push({ id: `l-${b}-${i}inf`, b, x: ex, y: ey, parent: sp, dp: i + 5, cost: cost(b, i + 5, true), eff: [[infVal[t][0], k || b, infVal[t][1]]], inf: t === 'speedMax' ? 2 : t === 'lvlMax' ? 18 : t === 'boostCredits' || t === 'boostLoot' ? 10 : t === 'threatCap' ? 90 : true, tier: 3, special: t });
      }
    }
    const [ix, iy] = at(1.7 + 13 * 1.15 + .2, 0);
    lnodes.push({ id: `l-${b}-inf`, b, x: ix, y: iy, parent: prev, dp: 15, cost: cost(b, 15), eff: [[b === 'eco' ? 'credits' : b === 'ability' ? 'lives' : 'dmg', b, b === 'ability' ? 1 : .025]], inf: true, tier: 3, special: 'core' });
  }
  const beyond = { lvlMax: ['dmg', null, .05], speedMax: ['drop', null, .05], threatCap: ['threatCap', null, 10], boostCredits: ['credits', null, .05], boostLoot: ['drop', null, .04] };
  for (const p of lnodes.filter(n => n.inf)) {
    const pp = lnodes.find(o => o.id === p.parent), dx = p.x - pp.x, dy = p.y - pp.y, d = Math.hypot(dx, dy) || 1;
    const [t, k, v] = p.eff[0], e = beyond[p.special] ? [beyond[p.special][0], beyond[p.special][1] === null ? (HX.TOWERS[k] ? k : null) : beyond[p.special][1], beyond[p.special][2]] : [t, k, v * 3];
    const cap = typeof p.inf === 'number' ? p.inf : 50;
    lnodes.push({ id: p.id + '-asc', b: p.b, x: p.x + dx / d * 1.25, y: p.y + dy / d * 1.25, parent: p.id, dp: p.dp + 6, cost: { credits: Math.round(260 * Math.pow(1.56, p.dp + 5) / 100) * 100, dust: [], ingot: [], mineral: HX.MIN_COST.asc.map(([k, q]) => [k, q]), relic: [] }, eff: [e], inf: true, tier: 3, special: 'asc', needLvl: Math.min(50, cap) });
  }
  const TIER1 = { pulse: [15.95, -11.4], burst: [25.34, -4.87], stasis: [24.39, 6.52], needle: [14.05, 11.4], eco: [4.66, 4.87] };
  for (const b of ['pulse', 'burst', 'stasis', 'needle', 'eco']) {
    const a = HX.BRANCH_ANGLE[b] * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux, d = 1.7 + 12 * 1.15;
    const eff = b === 'eco' ? [['tiers', 'vault', 1], ['tiers', 'miner', 1], ['tiers', 'extractor', 1]] : [['tiers', b, 1]];
    lnodes.push({ id: `l-${b}-tier`, b, x: LAB_X + ux * (d + 1.1) + px * 2.3, y: uy * (d + 1.1) + py * 2.3, parent: `l-${b}-13`, dp: 14, cost: cost(b, 14), eff, max: 3, lin: true, tier: 3, special: 'tiers' });
    const [t1x, t1y] = TIER1[b];
    lnodes.push({ id: `l-${b}-tier1`, b, x: t1x, y: t1y, parent: `l-${b}-8`, dp: 8, cost: cost(b, 8), eff, max: 2, lin: true, tier: 2, special: 'tiers' });
    const [ea, eo] = b === 'eco' ? [3, 2] : [2.5, 3];
    lnodes.push({ id: `l-${b}-tier2`, b, x: LAB_X + ux * (d + ea) + px * eo, y: uy * (d + ea) + py * eo, parent: `l-${b}-tier`, dp: 17, cost: cost(b, 17), eff, max: 2, lin: true, tier: 3, special: 'tiers', end: true });
  }
  lnodes.push({ id: 'l-eco-vm4', b: 'eco', x: 4.18, y: 3.86, parent: 'l-eco-10', dp: 11, cost: cost('eco', 11), eff: [['vaultMax', 'eco', 1]], max: 1, lin: true, tier: 2, special: 'vmax' });
  lnodes.push({ id: 'l-eco-vm5', b: 'eco', x: 3.32, y: 9.24, parent: 'l-eco-12', dp: 14, cost: cost('eco', 14), eff: [['vaultMax', 'eco', 1]], max: 1, lin: true, tier: 2, special: 'vmax' });
  lnodes.push({ id: 'l-eco-vm8', b: 'eco', x: -2.26, y: 5.84, parent: 'l-eco-tier', dp: 16, cost: cost('eco', 16), eff: [['vaultMax', 'eco', 1]], max: 3, lin: true, tier: 3, special: 'vmax' });
  [[6, 10.3, 4.55, 'l-eco-5', .06], [10, 9.8, 5.9, 'l-eco-rad1', .07], [14, 9.3, 7.25, 'l-eco-rad2', .08]].forEach(([dp, x, y, parent, v], i) => {
    const c = cost('eco', dp);
    c.dust = c.dust.filter(q => q[1] !== 'v');
    lnodes.push({ id: `l-eco-rad${i + 1}`, b: 'eco', x, y, parent, dp, cost: c, eff: [['radiant', null, v]], max: 3, lin: true, tier: i ? 2 : 1, special: 'radiant' });
  });
  HX.labCost = cost;
  for (const n of lnodes) {
    if (n.root) continue;
    if (!n.inf && n.special !== 'tiers' && n.special !== 'vmax' && n.special !== 'radiant') n.max = n.tier === 0 ? 5 : n.tier === 1 ? 4 : 3;
    if (HX.ATTACK_KINDS.includes(n.b) && n.dp >= 3) n.req = [n.b, Math.round(40 * Math.pow(1.55, n.dp - 3) * { pulse: 1, burst: .6, stasis: 2.5, needle: .25 }[n.b] / 10) * 10];
  }
  for (const n of lnodes) if (!n.root && n.eff[0] && n.eff[0][0] === 'drop' && !n.inf) n.eff.push(['relicDrop', null, .15]);
  HX.LAB_TREE = lnodes;
  HX.LAB_CAP = 10;
})();
