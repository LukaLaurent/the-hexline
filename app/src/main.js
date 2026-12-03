var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  HX.log = function (level, msg) {
    if (!local) return;
    try { fetch('/api/log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ level, msg: String(msg).slice(0, 2000), t: new Date().toISOString() }) }); } catch (e) { }
  };
  window.addEventListener('error', e => { HX.log('error', `${e.message} @ ${e.filename}:${e.lineno}`); const own = e.filename && e.filename.startsWith(location.origin + '/src/') && e.error && !/ResizeObserver|Script error/i.test(e.message || ''); if (own && HX.UI && (HX.UI.errN = (HX.UI.errN || 0) + 1) <= 1) HX.UI.flash(HX.t('error')); });
  window.addEventListener('unhandledrejection', e => HX.log('error', 'promise: ' + (e.reason && e.reason.stack || e.reason)));

  function boot() {
    HX.save = HX.Meta.merge(HX.Server.fresh());
    HX.lang = HX.save.lang || ((navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en');
    HX.Sound.on = false;
    HX.Sound.musicOn = false;
    HX.fxOff = !HX.save.opt.glow;
    HX.UI.mount();
    HX.Play.mount();
    const start = fn => { if (HX.GetApp.should()) HX.GetApp.show(fn); else fn(); };
    start(() => HX.Splash.run(() => {
      HX.Online.watch();
      HX.Online.gate(() => {
        HX.Online.uiSync();
        HX.lang = HX.save.lang || HX.lang;
        HX.fxOff = !HX.save.opt.glow;
        HX.Sound.on = HX.save.sound !== false;
        HX.ready = true;
        HX.Sound.music(HX.save.music !== false);
        HX.UI.show('sectors');
        HX.Online.checkReports();
        if (HX.Online.inbox.some(m => !m.read)) HX.UI.flash(HX.t('msg.new'));
        HX.Online.live();
        if (!HX.save.seen.onboard && !HX.Meta.rec(HX.save, 'T-1').done) HX.Play.start(0, { onboard: true });
      });
    }));
    const unlock = () => { if (!HX.ready) return; document.removeEventListener('pointerdown', unlock); HX.Sound.unlock(); HX.Sound.music(HX.save.music !== false); };
    document.addEventListener('pointerdown', unlock);
    document.addEventListener('visibilitychange', () => { if (document.hidden && HX.save.opt.bg === false && HX.Play.G && !HX.Play.G.over && !HX.Play.paused) HX.Play.pause(); if (!document.hidden) HX.Play.last = performance.now(); HX.Sound.hide(document.hidden); });
    HX.log('info', `boot ${HX.VERSION} ${navigator.userAgent}`);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
