(function () {
  const m = location.search.match(/[?&]desk=(\d{2,5})\.([a-f0-9]{24})(?:&|$)/);
  if (!m) return;
  const h = location.hash.slice(1);
  if (!/(?:^|&)(?:access_token|error)=/.test(h)) return;
  history.replaceState(null, '', location.pathname);
  location.replace('http://127.0.0.1:' + m[1] + '/cb?state=' + m[2] + '&' + h);
})();
