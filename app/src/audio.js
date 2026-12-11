var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const S = { on: true };
  let ac = null, master = null, sfx = null, verb = null;
  const last = {};
  function ctx() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      ac = new C();
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = .003; comp.release.value = .2;
      master = ac.createGain(); master.gain.value = .55; master.connect(comp); comp.connect(ac.destination);
      sfx = ac.createGain(); sfx.gain.value = 1; sfx.connect(master);
      const len = Math.floor(ac.sampleRate * 1.6), ir = ac.createBuffer(2, len, ac.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
      const cv = ac.createConvolver(); cv.buffer = ir;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;
      verb = ac.createGain(); verb.gain.value = 1; verb.connect(cv); cv.connect(lp); lp.connect(master);
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  const jit = (v = .05) => 1 + (Math.random() - .5) * 2 * v;
  function out(a, node, o) {
    let n = node;
    if (o.pan) { const p = a.createStereoPanner(); p.pan.value = o.pan; n.connect(p); n = p; }
    n.connect(sfx);
    if (o.send) { const g = a.createGain(); g.gain.value = o.send; n.connect(g); g.connect(verb); }
  }
  function env(g, t, vol, att, dur, curve) {
    g.gain.setValueAtTime(0.0001, t);
    if (att > 0) g.gain.exponentialRampToValueAtTime(vol, t + att); else g.gain.setValueAtTime(vol, t);
    if (curve === 'lin') g.gain.linearRampToValueAtTime(0.0001, t + att + dur); else g.gain.exponentialRampToValueAtTime(0.0001, t + att + dur);
  }
  function osc(o) {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + (o.at || 0), dur = o.dur || .1, att = o.att === undefined ? .004 : o.att;
    const v = a.createOscillator(), g = a.createGain();
    v.type = o.type || 'sine';
    v.frequency.setValueAtTime(o.f, t);
    if (o.f2) v.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + att + (o.glide || dur));
    if (o.det) v.detune.value = o.det;
    if (o.vib) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg); lg.connect(v.frequency); l.start(t); l.stop(t + att + dur + .05); }
    let n = v;
    if (o.lp || o.hp || o.bp) {
      const fl = a.createBiquadFilter(); fl.type = o.lp ? 'lowpass' : o.hp ? 'highpass' : 'bandpass';
      const fv = o.lp || o.hp || o.bp; fl.frequency.setValueAtTime(fv, t); if (o.f3) fl.frequency.exponentialRampToValueAtTime(o.f3, t + att + dur); fl.Q.value = o.q || .8;
      v.connect(fl); n = fl;
    }
    n.connect(g); env(g, t, o.vol || .1, att, dur, o.curve);
    out(a, g, o); v.start(t); v.stop(t + att + dur + .05);
  }
  const nbuf = {};
  function noiseBuf(a, k) {
    if (!nbuf[k]) { const len = Math.floor(a.sampleRate * 2), b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0); let br = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; if (k === 'brown') { br = (br + .02 * w) / 1.02; d[i] = br * 3.5; } else d[i] = w; } nbuf[k] = b; }
    return nbuf[k];
  }
  function nz(o) {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + (o.at || 0), dur = o.dur || .1, att = o.att === undefined ? .002 : o.att;
    const src = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
    src.buffer = noiseBuf(a, o.brown ? 'brown' : 'white');
    fl.type = o.type || 'lowpass'; fl.frequency.setValueAtTime(o.f || 1000, t); if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2, t + att + dur); fl.Q.value = o.q || .7;
    src.connect(fl); fl.connect(g); env(g, t, o.vol || .1, att, dur, o.curve);
    out(a, g, o); src.start(t, Math.random() * 1.5); src.stop(t + att + dur + .05);
  }
  function bell(f, at = 0, vol = .08, dur = .5, send = .3, pan = 0) {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + at, c = a.createOscillator(), m = a.createOscillator(), mg = a.createGain(), g = a.createGain();
    c.frequency.value = f; m.frequency.value = f * 3.5; mg.gain.setValueAtTime(f * 1.6, t); mg.gain.exponentialRampToValueAtTime(f * .05, t + dur);
    m.connect(mg); mg.connect(c.frequency); c.connect(g); env(g, t, vol, .003, dur);
    out(a, g, { send, pan }); c.start(t); m.start(t); c.stop(t + dur + .05); m.stop(t + dur + .05);
  }
  const N = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, A6: 1760, C7: 2093, E7: 2637 };
  const SFX = {
    ui: () => { osc({ f: 1900, f2: 1300, dur: .025, vol: .05, type: 'sine' }); osc({ f: 950, dur: .03, vol: .035, type: 'triangle' }); },
    tab: () => { osc({ f: 620, dur: .045, vol: .06, type: 'triangle', send: .08 }); osc({ f: 930, dur: .06, vol: .05, type: 'triangle', at: .035, send: .1 }); },
    open: () => { nz({ type: 'bandpass', f: 500, f2: 2600, dur: .16, vol: .05, q: 1.4, att: .04, curve: 'lin' }); osc({ f: 330, f2: 660, dur: .12, vol: .035, type: 'sine', att: .02 }); },
    close: () => { nz({ type: 'bandpass', f: 2200, f2: 500, dur: .12, vol: .04, q: 1.4, att: .01 }); osc({ f: 620, f2: 360, dur: .09, vol: .03, type: 'sine' }); },
    notify: () => { bell(N.E6, 0, .05, .3, .3); bell(N.A6, .09, .045, .45, .35); },
    deny: () => { osc({ f: 233, dur: .07, vol: .07, type: 'square', lp: 900 }); osc({ f: 175, dur: .11, vol: .07, type: 'square', lp: 800, at: .085 }); },
    reward: () => { [N.C6, N.E6, N.G6, N.C7].forEach((f, i) => bell(f, i * .065, .07, .55, .35, (i - 1.5) * .2)); nz({ type: 'highpass', f: 6000, dur: .35, vol: .025, at: .1, att: .05 }); },
    buy: () => { osc({ f: 170, f2: 85, dur: .1, vol: .14 }); bell(N.E6, .02, .07, .25, .2); bell(N.A6 * 1.122, .08, .07, .4, .3); nz({ type: 'highpass', f: 7000, dur: .12, vol: .03, at: .06 }); },
    coin: () => { const f = jit(.03); bell(N.E6 * f, 0, .035, .18, .15); bell(N.A6 * f, .05, .03, .25, .2); },
    chest: () => { [0, .16, .3].forEach((d, i) => { osc({ f: 140 - i * 10, f2: 60, dur: .1, vol: .2, at: d }); nz({ f: 900, f2: 200, dur: .09, vol: .08, at: d, brown: true }); }); nz({ type: 'bandpass', f: 300, f2: 1400, dur: .5, vol: .04, att: .3, at: .1, q: 2 }); },
    reveal: () => { nz({ type: 'bandpass', f: 300, f2: 5000, dur: .4, vol: .07, att: .12, q: 1.2 }); [N.C5, N.E5, N.G5, N.C6].forEach(f => osc({ f, dur: .9, vol: .03, type: 'triangle', att: .06, at: .15, send: .5 })); [N.C7, N.E7].forEach((f, i) => bell(f, .2 + i * .08, .05, .8, .5)); },
    win: () => { [N.C5, N.E5, N.G5].forEach((f, i) => { osc({ f, dur: .16, vol: .07, type: 'square', lp: 2200, at: i * .13 }); bell(f * 2, i * .13, .05, .3, .3); }); [N.C5, N.E5, N.G5, N.C6].forEach(f => { osc({ f, dur: 1.1, vol: .035, type: 'sawtooth', lp: 2400, att: .03, at: .42, send: .4 }); }); bell(N.C7, .42, .07, 1.2, .5); bell(N.G6, .5, .05, 1, .5); },
    lose: () => { [392, 349.2, 311.1, 233.1].forEach((f, i) => osc({ f, f2: f * .97, dur: i === 3 ? .9 : .26, vol: .06, type: 'sawtooth', lp: 1300, at: i * .2, send: .25 })); osc({ f: 58, dur: 1.2, vol: .14, att: .1, at: .6 }); },
    build: () => { osc({ f: 190, f2: 60, dur: .12, vol: .22 }); nz({ type: 'highpass', f: 3200, dur: .03, vol: .07 }); osc({ f: 440 * jit(.02), f2: 880, dur: .09, vol: .06, type: 'triangle', at: .05, send: .15 }); bell(N.A6, .11, .03, .2, .2); },
    tile: () => { osc({ f: 230, f2: 110, dur: .1, vol: .18 }); nz({ f: 1500, f2: 300, dur: .08, vol: .06, brown: true }); bell(N.D6, .06, .05, .4, .35); },
    upgrade: () => { osc({ f: 220, f2: 880, dur: .2, glide: .18, vol: .05, type: 'sawtooth', lp: 1400, f3: 4200 }); bell(N.E6, .16, .06, .35, .3); },
    tierup: () => { osc({ f: 196, f2: 1046, dur: .26, glide: .22, vol: .055, type: 'sawtooth', lp: 1200, f3: 5000, send: .2 }); bell(N.E6, .2, .06, .4, .35); bell(N.A6, .27, .06, .5, .4); nz({ type: 'highpass', f: 5000, dur: .3, vol: .03, at: .18, att: .04 }); },
    branch: () => { [392, 494, 587].forEach((f, i) => osc({ f, dur: .5, vol: .04, type: 'triangle', at: i * .05, att: .02, send: .4 })); osc({ f: 110, f2: 220, dur: .3, vol: .1 }); [N.G6, N.C7].forEach((f, i) => bell(f, .16 + i * .09, .06, .6, .45)); },
    tiertop: () => { osc({ f: 70, f2: 35, dur: .6, vol: .26 }); nz({ f: 1800, f2: 120, dur: .5, vol: .1, brown: true }); osc({ f: 130, f2: 1046, dur: .45, glide: .4, vol: .05, type: 'sawtooth', lp: 900, f3: 6000, send: .35 }); [N.C6, N.E6, N.G6, N.C7, N.E7].forEach((f, i) => bell(f, .3 + i * .07, .055, .9, .55, (i - 2) * .25)); },
    sell: () => { [N.G6, N.D6, N.A5].forEach((f, i) => bell(f, i * .06, .055, .22, .2)); nz({ type: 'highpass', f: 6000, dur: .1, vol: .03 }); osc({ f: 300, f2: 120, dur: .12, vol: .07, at: .05 }); },
    lvl: () => { bell(N.C7 * jit(.02), 0, .04, .25, .3); bell(N.E7 * jit(.02), .06, .035, .3, .35); },
    shot_pulse: () => { const f = jit(.08); osc({ f: 1500 * f, f2: 480 * f, dur: .055, vol: .03, type: 'square', lp: 3800, pan: (Math.random() - .5) * .5 }); },
    shot_burst: () => { const f = jit(.06); osc({ f: 165 * f, f2: 62, dur: .13, vol: .13 }); nz({ f: 1100, f2: 300, dur: .08, vol: .05, brown: true }); },
    shot_needle: () => { nz({ type: 'highpass', f: 2400, dur: .045, vol: .08 }); osc({ f: 2600 * jit(.05), f2: 320, dur: .08, vol: .025, type: 'sawtooth', lp: 5000 }); osc({ f: 95, f2: 45, dur: .16, vol: .1, send: .15 }); },
    shot_clamp: () => { osc({ f: 520 * jit(.05), f2: 190, dur: .07, vol: .05, type: 'square', lp: 1800 }); nz({ type: 'highpass', f: 3000, dur: .03, vol: .04 }); },
    crush: () => { osc({ f: 120 * jit(.08), f2: 48, dur: .11, vol: .12 }); nz({ f: 900, f2: 220, dur: .07, vol: .05, brown: true }); },
    crit: () => { bell(N.E7 * jit(.02), .02, .045, .3, .3); },
    shot_stasis: () => { osc({ f: 880 * jit(.04), f2: 640, dur: .3, vol: .022, type: 'triangle', att: .04, vib: [9, 14], send: .3 }); nz({ type: 'bandpass', f: 3400, dur: .2, vol: .012, q: 3, att: .05 }); },
    boom: () => { const f = jit(.08); nz({ f: 1300 * f, f2: 160, dur: .32, vol: .13, brown: true }); osc({ f: 110 * f, f2: 40, dur: .22, vol: .16 }); },
    nova: () => { osc({ f: 240, f2: 50, dur: .38, vol: .17 }); nz({ type: 'bandpass', f: 900, f2: 140, dur: .4, vol: .1, q: 1, send: .25 }); },
    kill: () => { const f = jit(.12); osc({ f: 880 * f, f2: 260 * f, dur: .05, vol: .035, type: 'triangle' }); nz({ type: 'highpass', f: 2500, dur: .025, vol: .025 }); },
    bosskill: () => { osc({ f: 90, f2: 28, dur: .9, vol: .3 }); nz({ f: 2400, f2: 90, dur: 1, vol: .14, brown: true, send: .3 }); [N.C6, N.G6, N.C7].forEach((f, i) => bell(f, .3 + i * .09, .06, 1, .55)); },
    drop0: () => bell(2349 * jit(.03), 0, .022, .12, .15),
    drop1: () => { bell(N.G6, 0, .05, .35, .35, -.2); bell(N.C7, .07, .045, .45, .4, .2); },
    drop2: () => { [N.C6, N.E6, N.G6, N.C7, N.E7].forEach((f, i) => bell(f, i * .055, .05, .6, .45, (i - 2) * .2)); nz({ type: 'highpass', f: 6500, dur: .4, vol: .025, att: .1, at: .1 }); },
    relic: () => { [440, 554.4, 659.3].forEach(f => osc({ f, dur: .9, vol: .03, type: 'triangle', att: .08, send: .55 })); bell(N.A6, .12, .06, 1, .6); bell(2217, .26, .04, .9, .6); },
    core: () => { osc({ f: 55, dur: .8, vol: .12, att: .05, vib: [6, 2] }); [N.D6, N.G6, N.A6 * 1.122, N.D6 * 2].forEach((f, i) => bell(f, .05 + i * .07, .055, .8, .55)); },
    energy: () => { osc({ f: 300, f2: 1200, dur: .14, vol: .04, type: 'sawtooth', bp: 1400, q: 3 }); osc({ f: 320, f2: 1300, dur: .14, vol: .035, type: 'sawtooth', bp: 1600, q: 3, at: .12 }); },
    leak: () => { osc({ f: 466, dur: .09, vol: .07, type: 'square', lp: 1600 }); osc({ f: 349, dur: .14, vol: .07, type: 'square', lp: 1400, at: .1 }); osc({ f: 80, f2: 45, dur: .2, vol: .16 }); },
    boss: () => { [55, 82.4].forEach(f => osc({ f, dur: 1.3, vol: .1, type: 'sawtooth', att: .25, lp: 280, f3: 900, send: .35 })); nz({ f: 400, dur: 1.3, vol: .1, att: .3, brown: true }); bell(220, .25, .06, 1.4, .5); },
    wave: () => { osc({ f: 330, f2: 660, dur: .16, vol: .06, type: 'triangle', att: .01 }); bell(990, .12, .045, .4, .35); },
    milestone: () => { [N.E5, N.G5, N.C6].forEach((f, i) => { osc({ f, dur: .14, vol: .05, type: 'square', lp: 2000, at: i * .1 }); bell(f * 2, i * .1, .04, .3, .3); }); [N.C5, N.G5, N.E6].forEach(f => osc({ f, dur: .8, vol: .028, type: 'triangle', att: .03, at: .3, send: .45 })); },
    cast_barrage: () => { [0, .18, .36].forEach(d => osc({ f: 2200, f2: 500, dur: .4, vol: .03, type: 'sine', at: d, glide: .4, send: .2 })); osc({ f: 120, f2: 70, dur: .12, vol: .14 }); },
    cast_halt: () => { osc({ f: 2637, f2: 1568, dur: .6, vol: .035, type: 'triangle', vib: [12, 30], send: .5 }); nz({ type: 'highpass', f: 5000, dur: .5, vol: .04, att: .05 }); osc({ f: 196, dur: .5, vol: .06, type: 'sine', vib: [8, 6] }); },
    cast_harvest: () => { [N.C6, N.D6, N.E6, N.G6, N.A6, N.C7, N.D6 * 2, N.E7].forEach((f, i) => bell(f, i * .06, .04, .35, .35, (Math.random() - .5) * .8)); }
  };
  S.play = function (k, gap = .05) {
    if (!S.on || !SFX[k] || document.hidden) return;
    const now = performance.now() / 1000;
    if (last[k] && now - last[k] < gap) return;
    last[k] = now;
    try { SFX[k](); } catch (e) { }
  };
  S.keys = () => Object.keys(SFX);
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
