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
  const MU = { mood: 'menu', next: 0, step: 0, timer: null, bus: null, dl: null };
  const BPM = 92, STEP = 60 / BPM / 4;
  const PROG = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]];
  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  function bus() {
    const a = ctx(); if (!a) return null;
    if (!MU.bus) {
      MU.bus = a.createGain(); MU.bus.gain.value = 0; MU.bus.connect(a.destination);
      MU.dl = a.createDelay(1); MU.dl.delayTime.value = STEP * 3; const fb = a.createGain(); fb.gain.value = .32; const dlf = a.createBiquadFilter(); dlf.type = 'lowpass'; dlf.frequency.value = 2200;
      MU.dl.connect(dlf); dlf.connect(fb); fb.connect(MU.dl); dlf.connect(MU.bus);
    }
    return a;
  }
  function voice(a, m, t, dur, type, vol, att, cut, echo) {
    const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
    o.type = type; o.frequency.value = mf(m);
    f.type = 'lowpass'; f.frequency.value = cut;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.setValueAtTime(vol, t + Math.max(att, dur - att)); g.gain.linearRampToValueAtTime(0, t + dur + att);
    o.connect(f); f.connect(g); g.connect(MU.bus); if (echo) g.connect(MU.dl);
    o.start(t); o.stop(t + dur + att + .05);
  }
  function kick(a, t, vol) {
    const o = a.createOscillator(), g = a.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + .18);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .28);
    o.connect(g); g.connect(MU.bus); o.start(t); o.stop(t + .3);
  }
  let hatBuf = null;
  function hat(a, t, vol) {
    if (!hatBuf) { hatBuf = a.createBuffer(1, Math.floor(a.sampleRate * .05), a.sampleRate); const d = hatBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); }
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = hatBuf; f.type = 'highpass'; f.frequency.value = 7000; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(MU.bus); s.start(t);
  }
  function stepAt(a, i, t) {
    const s = i % 16, ch = PROG[Math.floor(i / 32) % PROG.length], game = MU.mood !== 'menu', boss = MU.mood === 'boss';
    if (i % 32 === 0) for (const m of ch) { voice(a, m, t, STEP * 31, 'sawtooth', .022, .9, boss ? 1400 : 900, false); voice(a, m + 12.07, t, STEP * 31, 'triangle', .018, .9, 1800, false); }
    if (game ? true : s % 2 === 0) {
      const pat = game ? [0, 1, 2, 1, 2, 0, 1, 2] : [0, 2, 1, 2];
      const k = Math.floor(game ? i : i / 2) % pat.length, up = Math.floor(i / 64) % 2 ? 24 : 12;
      if (!(game && s % 4 === 3)) voice(a, ch[pat[k]] + up, t, STEP * .9, 'triangle', game ? .035 : .03, .005, 2600, true);
    }
    if (game) {
      if ([0, 3, 6, 8, 11, 14].includes(s) || (boss && s % 2 === 0)) voice(a, ch[0] - 24, t, STEP * 1.6, 'triangle', .11, .01, 600, false);
      if (s === 0 || s === 8 || (boss && (s === 4 || s === 12))) kick(a, t, boss ? .5 : .38);
      if (s % 4 === 2) hat(a, t, boss ? .09 : .06);
    }
  }
  function tick() {
    const a = ac; if (!a || !MU.bus) return;
    if (MU.next < a.currentTime) MU.next = a.currentTime + .05;
    while (MU.next < a.currentTime + .3) { stepAt(a, MU.step, MU.next); MU.next += STEP; MU.step++; }
  }
  S.musicOn = true;
  S.vol = .5;
  S.music = function (on) {
    S.musicOn = on;
    const a = bus(); if (!a) return;
    MU.bus.gain.cancelScheduledValues(a.currentTime);
    MU.bus.gain.linearRampToValueAtTime(on && !document.hidden ? S.vol : 0, a.currentTime + .8);
    if (on && !MU.timer) { MU.next = a.currentTime + .1; MU.timer = setInterval(tick, 90); }
    if (!on && MU.timer) setTimeout(() => { if (!S.musicOn) { clearInterval(MU.timer); MU.timer = null; } }, 900);
  };
  S.mood = function (m) { MU.mood = m; };
  S.hide = function (h) { if (MU.bus && ac) { MU.bus.gain.cancelScheduledValues(ac.currentTime); MU.bus.gain.linearRampToValueAtTime(!h && S.musicOn ? S.vol : 0, ac.currentTime + .4); } };
  HX.Sound = S;
})();
