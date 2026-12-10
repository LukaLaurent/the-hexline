var HX = globalThis.HX || (globalThis.HX = {});

Object.assign(HX.L.en, {
  'stk.btn': 'Stuck on this level?', 'stk.sub': '{n} ways to get stronger', 'stk.title': 'Ways to get stronger', 'stk.back': 'Back to results',
  'stk.res': 'You can buy {n} upgrades in Research', 'stk.stars': 'Get all 3 stars on {l}. Each star buys upgrades in Research.',
  'stk.endless': 'Endless and modifiers are open on {l}. Farm credits and drops there, then come back stronger.', 'stk.endless0': 'Get all 3 stars on a level to open Endless and modifiers, the best way to farm credits and drops.',
  'stk.tiles': 'You have tiles and {n} free tile slots here. Place them from the tile button during the run.', 'stk.coop': 'Play this level with a friend: two players, one map.',
  'stk.guide': 'Check which tower beats which enemy in the Guide.'
});
Object.assign(HX.L.fr, {
  'stk.btn': 'Bloqué sur ce niveau ?', 'stk.sub': '{n} façons de devenir plus fort', 'stk.title': 'Pour devenir plus fort', 'stk.back': 'Retour aux résultats',
  'stk.res': 'Vous pouvez acheter {n} améliorations dans Recherche', 'stk.stars': 'Obtenez les 3 étoiles sur {l}. Chaque étoile achète des améliorations dans Recherche.',
  'stk.endless': 'Sans fin et les modificateurs sont ouverts sur {l}. Récoltez-y crédits et butin, puis revenez plus fort.', 'stk.endless0': 'Obtenez les 3 étoiles sur un niveau pour ouvrir Sans fin et les modificateurs, le meilleur moyen de récolter crédits et butin.',
  'stk.tiles': 'Vous avez des tuiles et {n} emplacements libres ici. Posez-les avec le bouton des tuiles pendant la partie.', 'stk.coop': 'Jouez ce niveau avec un ami : deux joueurs, une carte.',
  'stk.guide': 'Voyez quelle tour bat quel ennemi dans le Guide.'
});

(function () {
  const S = {}, KEY = 'hexline.fails', $ = id => document.getElementById(id), t = (k, v) => HX.t(k, v), I = () => HX.I, M = () => HX.Meta;
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const write = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { } };
  S.counts = G => !!G && !G.def.tutorial && !G.endless && !G.ranked && !G.coop && !G.isDuel && !G.sb;
  S.note = function (G, win) {
    if (!S.counts(G) || G.quit) return 0;
    const o = read(), id = G.def.id;
    if (win) delete o[id]; else o[id] = (o[id] || 0) + 1;
    write(o);
    return o[id] || 0;
  };
  S.streak = G => G ? read()[G.def.id] || 0 : 0;
  S.tips = function (G) {
    const s = HX.save, out = [], idx = G.idx, lv = (L, j) => !L.tutorial && !L.exp && M().unlocked(s, j);
    const n = HX.UI.notes().research;
    if (n > 0) out.push({ ic: 'lab', txt: t('stk.res', { n }), go: () => HX.UI.show('research') });
    const j = HX.LEVELS.findIndex((L, k) => k !== idx && lv(L, k) && M().rec(s, L.id).stars < 3);
    if (j >= 0) out.push({ ic: 'star', txt: t('stk.stars', { l: HX.LEVELS[j].id + '  ' + t('lv.' + HX.LEVELS[j].id) }), go: () => { HX.UI.show('sectors'); HX.UI.levelSheet(j); } });
    let e = -1;
    HX.LEVELS.forEach((L, k) => { if (lv(L, k) && M().modsOpen(s, L.id)) e = k; });
    if (e >= 0) out.push({ ic: 'inf', txt: t('stk.endless', { l: HX.LEVELS[e].id + '  ' + t('lv.' + HX.LEVELS[e].id) }), go: () => { HX.UI.show('sectors'); HX.UI.levelSheet(e); } });
    else out.push({ ic: 'inf', txt: t('stk.endless0'), go: null });
    const free = M().tileCap(s, G.def.id) - M().placed(s, G.def.id).length;
    if ((s.tiles || []).length && free > 0) out.push({ ic: 'tiles', txt: t('stk.tiles', { n: free }), go: null });
    if (HX.Coop && HX.Online.signedIn()) out.push({ ic: 'people', txt: t('stk.coop'), go: () => { HX.UI.show('sectors'); HX.Coop.sheet(idx, {}); } });
    return out.slice(0, 4);
  };
  S.btn = function (G) {
    const n = S.tips(G).length + 1;
    return `<button class="rguide" id="rStuckBtn"><i>${I().help}</i><span><b>${t('stk.btn')}</b><small>${t('stk.sub', { n })}</small></span><i class="go">${I().back}</i></button>`;
  };
  S.open = function (G) {
    if ($('rGuide')) return;
    HX.Sound.play('open');
    const tips = S.tips(G).concat([{ ic: 'help', txt: t('stk.guide'), guide: true }]);
    const d = document.createElement('div');
    d.id = 'rGuide';
    d.innerHTML = `<div class="rg-h"><button class="btn ghost" id="rgBack">${I().back} ${t('stk.back')}</button><h2>${t('stk.title')}</h2></div><div class="rg-b stk" tabindex="0">${tips.map((x, i) => `<button class="stip ${x.go || x.guide ? '' : 'plain'}" data-i="${i}"><i>${I()[x.ic]}</i><span>${x.txt}</span>${x.go || x.guide ? `<i class="go">${I().back}</i>` : ''}</button>`).join('')}</div>`;
    document.body.appendChild(d);
    const close = () => { d.remove(); HX.Sound.play('close'); if ($('rStuckBtn')) $('rStuckBtn').focus(); };
    $('rgBack').onclick = close;
    d.querySelectorAll('.stip').forEach(b => b.onclick = () => {
      const x = tips[+b.dataset.i];
      if (x.guide) { d.remove(); HX.Play.guideOpen(); return; }
      if (!x.go) return;
      d.remove(); HX.Sound.play('ui'); HX.Play.exit(); x.go();
    });
    d.querySelector('.rg-b').focus();
  };
  HX.Stuck = S;
})();
