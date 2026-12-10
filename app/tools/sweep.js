window.hxSweep = async function (opt) {
  opt = opt || {};
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const out = [], errs = [];
  const oe = window.onerror;
  window.onerror = (m, s, l) => { errs.push(m + ' @' + (s || '').split('/').pop() + ':' + l); };
  const vw = innerWidth, vh = innerHeight;
  const label = el => { const t = (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50); return (el.id ? '#' + el.id : '') + '.' + String(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className).split(' ').slice(0, 2).join('.') + ' "' + t + '"'; };
  const scrollParent = el => { for (let p = el.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowX + s.overflowY)) return p; } return null; };
  function check(where) {
    const roots = [document.getElementById('screen'), document.getElementById('sheetWrap'), document.getElementById('nodeCard'), document.getElementById('ov'), document.getElementById('gdSheet'), document.querySelector('header.top'), document.getElementById('nav')].filter(x => x && x.offsetParent !== null);
    const seen = new Set();
    for (const root of roots) for (const el of root.querySelectorAll('*')) {
      if (el.offsetParent === null || el.closest('svg')) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const s = getComputedStyle(el);
      const hasText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      if (hasText && (s.overflow === 'hidden' || s.overflowX === 'hidden' || s.textOverflow === 'ellipsis') && el.scrollWidth > el.clientWidth + 1) seen.add('CLIP-X ' + label(el));
      if (hasText && s.overflowX === 'visible' && s.whiteSpace !== 'nowrap' && el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0 && s.display !== 'inline') seen.add('SPILL ' + label(el) + ' ' + el.scrollWidth + '>' + el.clientWidth);
      if (hasText && (s.overflow === 'hidden' || s.overflowY === 'hidden') && el.scrollHeight > el.clientHeight + 2 && s.webkitLineClamp === 'none') seen.add('CLIP-Y ' + label(el));
      if (!scrollParent(el) && !el.closest('.xplane, .tree, .rtree, [class*=plane]') && (r.right > vw + 1 || r.left < -1) && s.position !== 'fixed') seen.add('OFFSCREEN ' + label(el) + ' ' + Math.round(r.left) + '..' + Math.round(r.right));
      if (hasText && r.width < 40 && el.innerText && el.innerText.trim().length > 12 && s.whiteSpace !== 'nowrap') seen.add('NARROW ' + label(el) + ' w' + Math.round(r.width));
    }
    for (const x of seen) out.push(where + ' | ' + x);
  }
  const U = HX.UI;
  const tabs = ['sectors', 'research', 'chests', 'events', 'mats', 'community', 'player'];
  for (const tab of tabs) {
    U.show(tab); await wait(350);
    document.querySelectorAll('.intro .btn, #intro .btn').forEach(b => b.click());
    check(tab);
    const segs = [...document.querySelectorAll('#screen .seg button, #screen [data-sub], #screen [data-cs], #screen .subtabs button')].map(b => b.dataset.sub || b.dataset.cs || b.textContent.trim());
    for (const sname of [...new Set(segs)]) {
      const b = [...document.querySelectorAll('#screen .seg button, #screen [data-sub], #screen [data-cs], #screen .subtabs button')].find(x => (x.dataset.sub || x.dataset.cs || x.textContent.trim()) === sname);
      if (!b) continue;
      b.click(); await wait(350);
      document.querySelectorAll('.intro .btn, #intro .btn').forEach(x => x.click());
      check(tab + '/' + sname);
    }
  }
  window.onerror = oe;
  return { issues: out, errs };
};
