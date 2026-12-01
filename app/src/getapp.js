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
    return ['standalone', 'fullscreen', 'minimal-ui'].some(m => window.matchMedia && window.matchMedia('(display-mode: ' + m + ')').matches);
  };
  G.should = function () {
    if (HX.Online && HX.Online.mock && !/[?&]getapp\b/.test(location.search)) return false;
    const android = /Android/i.test(navigator.userAgent || '');
    const phone = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    return android && phone && !G.inApp() && ss.get('hexline.web') !== '1';
  };
  G.show = function (done) {
    const open = 'intent://hexline.novafox.fr/?app=1#Intent;scheme=https;package=' + G.PKG + ';S.browser_fallback_url=' + encodeURIComponent(G.APK) + ';end';
    const d = document.createElement('div');
    d.id = 'getapp';
    d.innerHTML = `<div class="ga-c"><img class="ga-logo" src="assets/icon.svg" alt=""><h1>THE HEXLINE</h1>
      <p class="ga-d"></p>
      <a class="btn primary big ga-dl" id="gaDl" href="${G.APK}" rel="noopener"></a>
      <ol class="ga-steps"><li></li><li></li><li></li></ol>
      <a class="btn ghost ga-open" id="gaOpen" href="${open}"></a>
      <button class="ga-web" id="gaWeb"></button></div>`;
    d.querySelector('.ga-d').textContent = t('ga.d');
    d.querySelector('#gaDl').textContent = t('ga.dl');
    d.querySelectorAll('.ga-steps li').forEach((li, i) => { li.textContent = t('ga.s' + (i + 1)); });
    d.querySelector('#gaOpen').textContent = t('ga.open');
    d.querySelector('#gaWeb').textContent = t('ga.web');
    document.body.appendChild(d);
    d.querySelector('#gaWeb').onclick = () => { ss.set('hexline.web', '1'); d.remove(); done(); };
  };
  HX.GetApp = G;
})();
