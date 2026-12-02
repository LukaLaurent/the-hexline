const PAGE = `
(function () {
  if (window.__cap) return;
  const E = HX.Engine, P = HX.Play;
  function strong(stars, depth, inf) {
    const s = HX.Meta.fresh();
    let left = stars;
    const order = HX.STAR_TREE.filter(n => !n.root).sort((a, b) => a.cost - b.cost || a.id.localeCompare(b.id));
    for (let pass = 0; pass < 9; pass++) for (const n of order) if (!s.star[n.id] && n.cost <= left && HX.Meta.nodeState(s, 'star', n) === 'open') { s.star[n.id] = true; left -= n.cost; }
    const cap = 260 * Math.pow(1.56, depth - 1) + 1;
    if (depth > 0) for (const n of HX.LAB_TREE) if (!n.root && !n.inf) { let l = 0; for (;;) { s.lab[n.id] = l; if (l >= (n.max || 1) || HX.Meta.nodeCost(s, n).credits > cap) break; l++; } if (!l) delete s.lab[n.id]; }
    if (inf) for (const n of HX.LAB_TREE) if (n.inf && n.special !== 'speedMax') s.lab[n.id] = inf;
    return HX.Meta.buffs(s);
  }
  const C = window.__cap = {};
  C.stage = function (idx, o = {}) {
    const B = strong(o.stars == null ? 60 : o.stars, o.lab == null ? 6 : o.lab, o.inf || 0);
    P.G = E.create(idx, { buffs: B, seed: o.seed || 7, endless: !!o.endless, mods: {}, autoCall: true }, { tileInv: [], fixed: [], tileCap: 0 });
    Object.assign(P.G, { log: [], run: null, sent: 0, li: 0, q: [] });
    P.opt = { idx, mods: {}, endless: !!o.endless, ranked: null, duel: null, vs: null };
    P.paused = false; P.acc = 0; P.tipOpen = false; P.speed = 1; P.tips = [];
    HX.View.reset();
    document.getElementById('game').classList.remove('hidden');
    document.body.classList.add('ingame');
    HX.View.resize(true);
    P.closeAll();
    document.getElementById('ov').classList.add('hidden');
    document.getElementById('tip').classList.add('hidden');
    P.objSig = '';
    P.refresh(true);
    P.last = performance.now();
    if (!P.raf) P.raf = requestAnimationFrame(P.frame);
    return true;
  };
  C.ff = function (o = {}) {
    const G = P.G, mix = o.mix;
    let n = 0;
    while (!G.over && n < (o.maxSteps || 400000)) {
      if (o.wave != null && G.w >= o.wave && (!o.enemies || G.enemies.length >= o.enemies) && (!o.spread || C.spread() >= o.spread) && (!o.boss || G.enemies.some(e => e.boss))) break;
      if (o.lives && G.lives < o.lives) G.lives = o.lives;
      E.update(G, 1 / 60); n++;
      if (n % 30 === 0) { if (o.rich) G.coins += o.rich; HX.Bot.step(G, { vault: o.vault !== false, mix, abilities: o.abilities !== false }); }
      G.ev.length = 0;
    }
    P.acc = 0; P.last = performance.now();
    P.refresh(true);
    return { w: G.w, en: G.enemies.length, towers: Object.keys(G.towers).length, over: G.over, lives: G.lives, coins: Math.round(G.coins) };
  };
  C.bot = function (on, o = {}) {
    clearInterval(C.bt);
    if (on) C.bt = setInterval(() => { if (P.G && !P.G.over) HX.Bot.step(P.G, { vault: true, mix: o.mix, abilities: o.abilities !== false }); }, 500);
  };
  C.spread = () => { const G = P.G; if (!G.enemies.length) return 0; let a = Infinity, b = -Infinity; for (const e of G.enemies) { a = Math.min(a, e.d); b = Math.max(b, e.d); } return (b - a) / G.L.len; };
  C.info = () => ({ w: P.G.w, en: P.G.enemies.length, towers: Object.values(P.G.towers).map(t => t.kind + t.tier + (t.br || '')).join(' '), over: P.G.over, lives: P.G.lives });
})();
`;

module.exports = {
  async login(a, name = 'Nova') {
    await a.goto('http://localhost:5210/?mock');
    await a.until("!!document.getElementById('gName') || HX.ready === true", 30000);
    if (!(await a.eval('HX.ready === true'))) {
      await a.eval(`(()=>{const i=document.getElementById('gName');i.value=${JSON.stringify(name)};i.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('gOk').click();})()`);
      await a.until('HX.ready === true', 30000);
    }
    await a.eval(`(()=>{document.querySelectorAll('.intro,.modal,.sheet').forEach(e=>{});HX.save.seen=HX.save.seen||{};})()`);
    await a.eval(PAGE);
  },
  async progress(a, o = {}) {
    await a.eval(`(()=>{
      const db = JSON.parse(localStorage.getItem('hexline.mockdb'));
      const s = db.saves.mock.data;
      const full = ${JSON.stringify(o.full || [1, 2])}, part = ${JSON.stringify(o.part || 3)};
      HX.LEVELS.forEach((L, i) => {
        if (L.tutorial) { s.levels[L.id] = { obj: [true, true, true], stars: 0, best: 30, endless: 0, done: true }; return; }
        if (full.includes(L.sector)) s.levels[L.id] = { obj: [true, true, true], stars: 3, best: L.waves || 30, endless: 30 + (i * 7) % 40 };
        else if (L.sector === part && L.id.endsWith('-1')) s.levels[L.id] = { obj: [true, true, false], stars: 2, best: 30, endless: 0 };
        else if (L.sector === part && L.id.endsWith('-2')) s.levels[L.id] = { obj: [true, false, false], stars: 1, best: 30, endless: 0 };
      });
      const order = HX.STAR_TREE.filter(n => !n.root).sort((a, b) => a.cost - b.cost || a.id.localeCompare(b.id));
      let left = HX.Meta.totalStars(s) - 4;
      for (let pass = 0; pass < 9; pass++) for (const n of order) if (!s.star[n.id] && n.cost <= left && HX.Meta.nodeState(s, 'star', n) === 'open') { s.star[n.id] = true; left -= n.cost; }
      const cap = 260 * Math.pow(1.56, ${o.lab || 7} - 1) + 1;
      for (const n of HX.LAB_TREE) if (!n.root && !n.inf) { let l = 0; for (;;) { s.lab[n.id] = l; if (l >= (n.max || 1) || HX.Meta.nodeCost(s, n).credits > cap) break; l++; } if (!l) delete s.lab[n.id]; }
      s.credits = 184250; s.void = 3; s.keys = [6, 3, 1, 0];
      s.dust = {}; for (const k of HX.ENEMY_KINDS) s.dust[k] = [420 + k.length * 37, 18 + k.length, k.length > 5 ? 1 : 0];
      s.ingot = [212, 31, 2]; s.mineral = [140, 86, 41, 9, 0];
      s.stats.runs = 212; s.stats.wins = 74; s.stats.kills = 186400;
      s.seen = Object.assign(s.seen || {}, { onboard: true });
      localStorage.setItem('hexline.mockdb', JSON.stringify(db));
    })()`);
    await a.goto('http://localhost:5210/?mock');
    await a.until('HX.ready === true', 30000);
    await a.eval(PAGE);
    await module.exports.quiet(a);
  },
  async quiet(a) {
    await a.eval(`(()=>{Object.assign(HX.save.seen,{in_research:true,in_chests:true,in_mats:true,in_guide:true,upd_d:true,apromo:true,onboard:true,mine:true,ment:1e15,rp:1e15});HX.Meta.save(HX.save);document.querySelectorAll('.confirm').forEach(e=>e.remove());})()`);
  },
  PAGE
};
