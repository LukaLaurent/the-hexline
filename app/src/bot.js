var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const E = () => HX.Engine;
  const Bot = {};
  const BASE = ['pulse', 'burst', 'pulse', 'needle', 'stasis', 'burst', 'pulse', 'needle', 'burst', 'stasis', 'needle', 'pulse'];

  function coverage(G, c, r, range) {
    let n = 0;
    for (const p of G.L.samples) if ((p[0] - c - .5) ** 2 + (p[1] - r - .5) ** 2 <= range * range) n++;
    return n;
  }
  function bestTile(G, kind, worst) {
    const range = HX.TOWERS[kind].tiers[0].range * G.B.range[kind];
    let best = null, bv = worst ? -Infinity : 0;
    for (let r = 0; r < E().rows(G.def); r++) for (let c = 0; c < E().cols(G.def); c++) {
      if (!E().canPlace(G, kind, c, r)) continue;
      let v = coverage(G, c, r, range);
      if (worst) v = -v;
      if (kind === 'stasis' || kind === 'burst') v += (G.L.len - nearestD(G, c, r)) * .05;
      if (v > bv || (worst && best === null)) { bv = v; best = [c, r]; }
    }
    return best;
  }
  function nearestD(G, c, r) {
    let bd = 1e9, bi = 0;
    G.L.samples.forEach((p, i) => { const d = (p[0] - c - .5) ** 2 + (p[1] - r - .5) ** 2; if (d < bd) { bd = d; bi = i; } });
    return bi * .25;
  }

  Bot.step = function (G, opt = {}) {
    const st = G.bot || (G.bot = { n: 0, brPick: 0 }), MIX = opt.mix || BASE;
    if (!G.running) { E().callNext(G); return; }
    const towers = Object.values(G.towers).filter(t => (t.kind === 'clamp' || HX.ATTACK_KINDS.includes(t.kind)) && E().mine(G, t));
    if (opt.vault && G.w >= 3 && E().count(G, 'vault') < 2 && G.coins > E().towerCost(G, 'vault') * 1.6) { const tile = bestTile(G, 'pulse', true); if (tile) E().build(G, 'vault', tile[0], tile[1]); }
    const want = towers.length < 3 + Math.floor(G.w / 2.5);
    if (want) {
      let kind = MIX[st.n % MIX.length];
      if (!E().allowed(G, kind)) kind = G.def.towers[st.n % G.def.towers.length];
      if (G.coins >= E().towerCost(G, kind)) {
        const tile = bestTile(G, kind);
        if (tile && E().build(G, kind, tile[0], tile[1])) st.n++;
      }
    } else {
      let cheap = null, cc = Infinity;
      for (const t of towers) {
        if (t.br) continue;
        const brs = Object.keys(HX.TOWERS[t.kind].br);
        const br = t.tier >= 3 ? (opt.br && brs.includes(opt.br) ? opt.br : brs[(st.brPick + t.c) % 2]) : null;
        const cost = E().upgradeCost(G, t, br);
        if (cost < cc) { cc = cost; cheap = [t, br]; }
      }
      if (cheap && G.coins >= cc) E().upgrade(G, cheap[0], cheap[1]);
      else if (!cheap && G.coins >= E().towerCost(G, 'pulse') * 3) { const k = MIX[st.n % MIX.length]; const tile = bestTile(G, k); if (tile && E().build(G, k, tile[0], tile[1])) st.n++; }
    }
    if (opt.abilities !== false && G.enemies.length > 6) {
      let front = null;
      for (const e of G.enemies) if (!front || e.d > front.d) front = e;
      if (front) {
        if (E().abilityReady(G, 'barrage')) E().cast(G, 'barrage', front.x, front.y);
        else if (E().abilityReady(G, 'halt') && front.d > G.L.len * .6) E().cast(G, 'halt', front.x, front.y);
      }
    }
    if (opt.abilities !== false && E().abilityReady(G, 'harvest') && G.enemies.length > 10) E().cast(G, 'harvest', 0, 0);
    if (opt.call && !G.queue.length && G.enemies.length === 0 && G.w < G.maxW && G.timer < HX.WAVE_GAP - 2) E().callNext(G);
  };

  HX.Bot = Bot;
})();
