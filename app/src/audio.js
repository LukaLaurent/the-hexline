var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const S = { on: true };
  let ac = null, master = null;
  const last = {};
  function ctx() {
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); master = ac.createGain(); master.gain.value = .35; master.connect(ac.destination); }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(f1, f2, dur, type = 'sine', vol = .3, delay = 0) {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
  }
  function noise(dur, vol = .3, f = 800) {
    const a = ctx(); if (!a) return;
    const n = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
    src.buffer = n; fl.type = 'lowpass'; fl.frequency.value = f; g.gain.value = vol;
    src.connect(fl); fl.connect(g); g.connect(master); src.start();
  }
  const SFX = {
    ui: () => tone(660, 880, .06, 'triangle', .12),
    build: () => { tone(320, 640, .12, 'triangle', .2); tone(640, 960, .1, 'sine', .12, .06); },
    upgrade: () => { tone(440, 880, .14, 'triangle', .2); tone(660, 1320, .16, 'sine', .14, .08); },
    sell: () => tone(700, 300, .15, 'triangle', .16),
    boom: () => noise(.25, .25, 500),
    needle: () => tone(1800, 600, .08, 'sawtooth', .05),
    drop0: () => tone(1200, 1500, .07, 'sine', .07),
    drop1: () => { tone(900, 1800, .18, 'sine', .16); tone(1350, 2400, .2, 'sine', .1, .08); },
    drop2: () => { for (let i = 0; i < 4; i++) tone(800 + i * 300, 1600 + i * 400, .25, 'sine', .14, i * .07); },
    relic: () => { for (let i = 0; i < 3; i++) tone(500 + i * 200, 900 + i * 300, .3, 'triangle', .16, i * .1); },
    leak: () => tone(220, 90, .3, 'square', .14),
    boss: () => { tone(110, 80, .8, 'sawtooth', .18); tone(165, 120, .8, 'sawtooth', .1, .1); },
    wave: () => tone(330, 495, .15, 'triangle', .14),
    cast: () => { tone(300, 1200, .3, 'sine', .18); noise(.2, .1, 2000); },
    win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .25, 'triangle', .2, i * .12)),
    lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, f * .9, .3, 'triangle', .2, i * .15))
  };
  S.play = function (k, gap = .05) {
    if (!S.on || !SFX[k] || document.hidden) return;
    const now = performance.now() / 1000;
    if (last[k] && now - last[k] < gap) return;
    last[k] = now;
    try { SFX[k](); } catch (e) { }
  };
  S.unlock = () => { if (S.on) ctx(); };
  HX.Sound = S;
})();
