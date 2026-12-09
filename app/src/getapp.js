var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const G = {};
  const t = (k, v) => HX.t(k, v);
  G.APK = 'https://github.com/LukaLaurent/the-hexline/releases/latest/download/the-hexline.apk';
  G.PKG = 'com.novafox.hexline';
  const ss = {
    get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { } }
  };
  G.inApp = function () {
    if (/[?&]app=1\b/.test(location.search) || /^android-app:\/\/com\.novafox\.hexline/.test(document.referrer || '')) ss.set('hexline.app', '1');
    if (ss.get('hexline.app') === '1') return true;
    if (navigator.standalone) return true;
    return ['standalone', 'fullscreen', 'minimal-ui'].some(m => window.matchMedia && window.matchMedia('(display-mode: ' + m + ')').matches);
  };
  G.android = () => /Android/i.test(navigator.userAgent || '');
  G.ios = () => /iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (/Macintosh/.test(navigator.userAgent || '') && navigator.maxTouchPoints > 1);
  G.phone = function () {
    if (window.hxDesktop || G.inApp()) return false;
    if (HX.Online && HX.Online.mock && !/[?&]getapp/.test(location.search)) return false;
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    return !!coarse && Math.min(screen.width, screen.height) < 600;
  };
  G.should = () => G.phone() && !(HX.Fs && HX.Fs.on());
  G.full = function () {
    const e = document.documentElement, r = e.requestFullscreen || e.webkitRequestFullscreen;
    if (!r) return Promise.resolve(false);
    let p;
    try { p = r.call(e, { navigationUI: 'hide' }); } catch (x) { return Promise.resolve(false); }
    return Promise.resolve(p).then(() => { try { const o = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (o && o.catch) o.catch(() => { }); } catch (x) { } return true; }).catch(() => false);
  };
  G.show = function (done) {
    const open = 'intent://hexline.novafox.fr/?app=1#Intent;scheme=https;package=' + G.PKG + ';S.browser_fallback_url=' + encodeURIComponent(G.APK) + ';end';
    const can = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled), droid = G.android();
    const d = document.createElement('div');
    d.id = 'getapp';
    d.innerHTML = `<div class="ga-c"><img class="ga-logo" src="assets/icon.svg" alt=""><h1>THE HEXLINE</h1>
      <p class="ga-d"></p>
      ${can ? '<button class="btn primary big ga-dl" id="gaFs"></button>' : '<ol class="ga-steps ga-ios"><li></li><li></li><li></li></ol>'}
      ${droid ? '<button class="btn ghost ga-open" id="gaApp"></button><div class="ga-more hidden" id="gaMore"><a class="btn ghost ga-open" id="gaDl" rel="noopener"></a><ol class="ga-steps ga-and"><li></li><li></li><li></li></ol><a class="ga-web" id="gaOpen"></a></div>' : ''}
      <button class="ga-web" id="gaWeb"></button></div>`;
    const q = x => d.querySelector(x), txt = (x, k) => { const e = q(x); if (e) e.textContent = t(k); };
    txt('.ga-d', can ? 'ga.dfs' : 'ga.dios');
    txt('#gaFs', 'ga.fs'); txt('#gaApp', 'ga.app'); txt('#gaDl', 'ga.dl'); txt('#gaOpen', 'ga.open'); txt('#gaWeb', 'ga.web');
    d.querySelectorAll('.ga-ios li').forEach((li, i) => { li.textContent = t('ga.i' + (i + 1)); });
    d.querySelectorAll('.ga-and li').forEach((li, i) => { li.textContent = t('ga.s' + (i + 1)); });
    if (q('#gaDl')) q('#gaDl').href = G.APK;
    if (q('#gaOpen')) q('#gaOpen').href = open;
    document.body.appendChild(d);
    const go = () => { d.remove(); done(); };
    if (q('#gaFs')) q('#gaFs').onclick = () => { G.full().then(go); };
    if (q('#gaApp')) q('#gaApp').onclick = () => { q('#gaApp').classList.add('hidden'); q('#gaMore').classList.remove('hidden'); };
    q('#gaWeb').onclick = go;
  };
  HX.GetApp = G;
})();
