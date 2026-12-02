const AC = window.AudioContext;
window.__ctxs = [];
window.AudioContext = class extends AC { constructor(o) { super(Object.assign({ sampleRate: 48000 }, o || {})); window.__ctxs.push(this); } };
const conn = AudioNode.prototype.connect;
AudioNode.prototype.connect = function (t, ...r) {
  if (t instanceof AudioDestinationNode) {
    const c = t.context;
    if (!c.__tap) {
      c.__tap = c.createGain();
      c.__rec = { on: false, L: [], R: [] };
      const sp = c.createScriptProcessor(4096, 2, 2);
      sp.onaudioprocess = e => { if (c.__rec.on) { c.__rec.L.push(new Float32Array(e.inputBuffer.getChannelData(0))); c.__rec.R.push(new Float32Array(e.inputBuffer.getChannelData(1))); } };
      conn.call(c.__tap, sp);
      conn.call(sp, t);
    }
    return conn.call(this, c.__tap, ...r);
  }
  return conn.call(this, t, ...r);
};
Object.defineProperty(document, 'hidden', { get: () => false });
Object.defineProperty(document, 'visibilityState', { get: () => 'visible' });
