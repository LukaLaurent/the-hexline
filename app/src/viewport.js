(function () {
  var m = document.querySelector('meta[name="viewport"]');
  if (!m) return;
  var touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  var w = Math.min(screen.width || 9999, screen.height || 9999);
  var s = !touch ? 1 : w < 500 ? 0.82 : w < 900 ? 0.9 : 1;
  document.documentElement.style.setProperty('--ui', s);
  if (s < 1) m.setAttribute('content', 'width=device-width, initial-scale=' + s + ', minimum-scale=' + s + ', maximum-scale=' + s + ', user-scalable=no, viewport-fit=cover');
})();
