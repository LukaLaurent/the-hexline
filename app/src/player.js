var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const M = () => HX.Meta;
  const secDone = n => s => HX.LEVELS.filter(L => L.sector === n).every(L => (s.levels[L.id] || {}).stars === 3);
  const labOwned = s => HX.LAB_TREE.filter(n => !n.root && (s.lab[n.id] || 0) > 0).length;
  HX.ACH = [
    { id: 'first', title: 'defender', test: s => (s.stats.wins || 0) >= 1, prog: s => [Math.min(1, s.stats.wins || 0), 1] },
    { id: 'tut', frame: 'cyan', test: s => !!(s.levels['T-4'] || {}).done },
    { id: 's1', title: 'warden1', test: secDone(1) },
    { id: 's2', title: 'warden2', frame: 'steel', test: secDone(2) },
    { id: 's3', title: 'warden3', test: secDone(3) },
    { id: 's4', title: 'warden4', frame: 'gold', test: secDone(4) },
    { id: 's5', title: 'warden5', frame: 'prism', test: secDone(5) },
    { id: 'stars90', title: 'starlord', frame: 'star', test: s => M().totalStars(s) >= 90, prog: s => [M().totalStars(s), 90] },
    { id: 'lab50', title: 'researcher', test: s => labOwned(s) >= 50, prog: s => [labOwned(s), 50] },
    { id: 'lab200', title: 'architect', frame: 'lab', test: s => labOwned(s) >= 200, prog: s => [labOwned(s), 200] },
    { id: 'asc', title: 'ascended', frame: 'asc', test: s => HX.LAB_TREE.some(n => n.special === 'asc' && (s.lab[n.id] || 0) > 0) },
    { id: 'th100', title: 'daredevil', test: s => !!s.badges[100] },
    { id: 'th500', title: 'unbreakable', frame: 'void', test: s => !!s.badges[500] },
    { id: 'kills', title: 'exterminator', test: s => (s.stats.kills || 0) >= 100000, prog: s => [s.stats.kills || 0, 100000] },
    { id: 'chests', title: 'hunter', test: s => (s.stats.chests || 0) >= 100, prog: s => [s.stats.chests || 0, 100] },
    { id: 'core', title: 'coremaster', frame: 'core', test: s => Object.values(s.coreLvl || {}).some(v => v >= HX.CORES.max) },
    { id: 'hell20', title: 'hellwalker', frame: 'hell', test: s => (s.stats.hell || 0) >= 20, prog: s => [s.stats.hell || 0, 20] },
    { id: 'hell40', title: 'hellborn', frame: 'inferno', test: s => (s.stats.hell || 0) >= 40, prog: s => [s.stats.hell || 0, 40] },
    { id: 'days7', title: 'regular', test: s => Object.keys(s.stats.events || {}).length >= 7, prog: s => [Object.keys(s.stats.events || {}).length, 7] },
    { id: 'top10', title: 'contender', frame: 'silver', event: true },
    { id: 'top3w', title: 'champion', frame: 'crown', event: true }
  ];
  HX.TITLES = ['rookie', ...HX.GRANT_TITLES, ...HX.ACH.filter(a => a.title).map(a => a.title)];
  HX.TITLE_RAR = { rookie: 0, defender: 0, warden1: 0, warden2: 0, researcher: 0, hunter: 0, regular: 0, warden3: 1, warden4: 1, architect: 1, daredevil: 1, exterminator: 1, coremaster: 1, hellwalker: 1, warden5: 2, starlord: 2, ascended: 2, hellborn: 2, contender: 2, unbreakable: 3, champion: 3, beta: 3, dev: 4 };
  HX.TITLE_COL = ['#3dff9a', '#4da3ff', '#b46bff', '#ffd23f', '#ff3b5c'];
  HX.FRAMES = ['basic', ...HX.ACH.filter(a => a.frame).map(a => a.frame)];
  HX.Player = {
    check(s) {
      s.ach = s.ach || {};
      const got = [];
      for (const a of HX.ACH) if (!a.event && !s.ach[a.id] && a.test(s)) { s.ach[a.id] = true; got.push(a.id); }
      return got;
    },
    titleOk: (s, t) => t === 'rookie' || (s.grants || []).includes(t) || HX.ACH.some(a => a.title === t && s.ach[a.id]),
    frameOk: (s, f) => f === 'basic' || HX.ACH.some(a => a.frame === f && s.ach[a.id])
  };
})();
