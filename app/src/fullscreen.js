var HX = globalThis.HX || (globalThis.HX = {});

Object.assign(HX.L.en, { 'fs.on': 'Full screen', 'fs.off': 'Exit full screen' });
Object.assign(HX.L.fr, { 'fs.on': 'Plein écran', 'fs.off': 'Quitter le plein écran' });

(function () {
  const F = {}, d = document;
  F.desk = () => !!(window.hxDesktop && window.hxDesktop.fullscreen);
  F.ok = () => F.desk() || (!!(d.fullscreenEnabled || d.webkitFullscreenEnabled) && !(HX.GetApp && HX.GetApp.inApp()));
  F.on = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  F.toggle = function () {
    HX.Sound.play('ui');
    if (F.desk()) { window.hxDesktop.fullscreen(); return; }
    if (F.on()) { const x = d.exitFullscreen || d.webkitExitFullscreen; if (x) { const p = x.call(d); if (p && p.catch) p.catch(() => { }); } return; }
    const e = d.documentElement, r = e.requestFullscreen || e.webkitRequestFullscreen;
    if (!r) return;
    const p = r.call(e, { navigationUI: 'hide' });
    if (p && p.catch) p.catch(() => { });
  };
  F.sync = function () {
    const ok = F.ok(), on = F.on();
    let pb = d.getElementById('fsBack');
    const want = ok && !on && !F.desk() && HX.GetApp && HX.GetApp.phone();
    if (want && !pb && d.body) { pb = d.createElement('button'); pb.id = 'fsBack'; pb.className = 'fsback'; pb.onclick = () => { HX.Sound.play('ui'); HX.GetApp.full(); }; d.body.appendChild(pb); }
    if (pb) { pb.classList.toggle('hidden', !want); pb.innerHTML = `${HX.I.fit}<span>${HX.t('ga.back')}</span>`; }
    d.querySelectorAll('.fsbtn').forEach(b => { b.classList.toggle('hidden', !ok); b.classList.toggle('on', on); const l = HX.t(on ? 'fs.off' : 'fs.on'); b.title = l; b.setAttribute('aria-label', l); });
  };
  F.bind = function (b) {
    if (!b || b.dataset.fs) return;
    b.dataset.fs = '1';
    b.onclick = F.toggle;
    F.sync();
  };
  d.addEventListener('fullscreenchange', () => F.sync());
  d.addEventListener('webkitfullscreenchange', () => F.sync());
  window.addEventListener('resize', () => F.sync());
  HX.Fs = F;
})();
