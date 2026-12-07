(function () {
  const h = location.hash.slice(1), m = (new URLSearchParams(h).get('state') || '').match(/^desk\.(\d{2,5})\.([a-f0-9]{24})$/);
  if (!m || !/(?:^|&)(?:id_token|error)=/.test(h)) return;
  history.replaceState(null, '', location.pathname);
  const q = new URLSearchParams(h);
  q.set('state', m[2]);
  location.replace('http://127.0.0.1:' + m[1] + '/cb?' + q);
})();
