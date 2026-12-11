var HX = globalThis.HX || (globalThis.HX = {});

(function () {
  const s = (inner, vb = '-14 -14 28 28') => `<svg class="si" viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  const hex = r => { const p = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; p.push((Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1)); } return 'M' + p.join(' L') + 'Z'; };
  HX.I = {
    core: s(`<path d="${hex(11)}"/><path d="${hex(5)}" fill="currentColor" stroke="none"/>`),
    coin: s(`<circle r="10"/><path d="M0 -5 L5 0 L0 5 L-5 0Z" fill="currentColor" stroke="none"/>`),
    credit: s(`<path d="${hex(11)}"/><path d="M3 -4 A5 5 0 1 0 3 4"/>`),
    star: s(`<path d="M0 -11 L3.2 -3.5 L11 -3.4 L5 1.8 L7 10 L0 5.4 L-7 10 L-5 1.8 L-11 -3.4 L-3.2 -3.5Z" fill="currentColor" stroke="none"/>`),
    starO: s(`<path d="M0 -11 L3.2 -3.5 L11 -3.4 L5 1.8 L7 10 L0 5.4 L-7 10 L-5 1.8 L-11 -3.4 L-3.2 -3.5Z" stroke-width="1.8"/>`),
    wave: s(`<path d="M-11 4 L-5 -4 L0 2 L5 -6 L11 0"/>`),
    pause: s(`<path d="M-5 -8 V8 M5 -8 V8" stroke-width="3.4"/>`),
    play: s(`<path d="M-5 -9 L9 0 L-5 9Z" fill="currentColor"/>`),
    barrage: s(`<circle r="11"/><path d="M0 -15 V-6 M0 6 V15 M-15 0 H-6 M6 0 H15"/><circle r="3" fill="currentColor" stroke="none"/>`),
    halt: s(`<g><path d="M0 -13 V13 M-4 -9 L0 -5 L4 -9 M-4 9 L0 5 L4 9"/></g><g transform="rotate(60)"><path d="M0 -13 V13 M-4 -9 L0 -5 L4 -9 M-4 9 L0 5 L4 9"/></g><g transform="rotate(120)"><path d="M0 -13 V13 M-4 -9 L0 -5 L4 -9 M-4 9 L0 5 L4 9"/></g>`),
    harvest: s(`<circle cx="-4" cy="3" r="8"/><circle cx="5" cy="-4" r="8" fill="#0b1226"/><path d="M5 -8 V0 M1 -4 H9"/>`),
    map: s(`<path d="M-12 -8 L-4 -11 L4 -8 L12 -11 V9 L4 12 L-4 9 L-12 12Z M-4 -11 V9 M4 -8 V12"/>`),
    lab: s(`<circle cx="0" cy="-8" r="4"/><circle cx="-9" cy="7" r="4"/><circle cx="9" cy="7" r="4"/><path d="M-2 -4 L-7 4 M2 -4 L7 4 M-5 7 H5"/>`),
    mats: s(`<path d="M-11 -5 L-6 -9 L-1 -5 L-6 -1Z"/><path d="M2 -9 H11 V0 H2Z"/><circle cx="0" cy="7" r="5"/>`),
    gear: s(`<circle r="4.5"/><path d="M0 -12 V-8 M0 8 V12 M-12 0 H-8 M8 0 H12 M-8.5 -8.5 L-5.7 -5.7 M5.7 5.7 L8.5 8.5 M-8.5 8.5 L-5.7 5.7 M5.7 -5.7 L8.5 -8.5"/><circle r="8.5"/>`),
    lock: s(`<path d="M-5 -2 V-6 A5 5 0 0 1 5 -6 V-2"/><rect x="-8" y="-3" width="16" height="12" rx="2.5" fill="currentColor" stroke="none"/>`),
    check: s(`<path d="M-7 0 L-2 5 L8 -6" stroke-width="3"/>`),
    power: s(`<path d="M0 -11 V-2"/><path d="M-6.5 -7.5 A9.5 9.5 0 1 0 6.5 -7.5"/>`),
    gift: s(`<rect x="-10" y="-3" width="20" height="13" rx="2"/><rect x="-11.5" y="-7" width="23" height="5" rx="1.5"/><path d="M0 -7 V10"/><path d="M0 -7 C-3 -12 -9 -11 -7 -7.5 M0 -7 C3 -12 9 -11 7 -7.5"/>`),
    close: s(`<path d="M-7 -7 L7 7 M7 -7 L-7 7" stroke-width="2.8"/>`),
    fit: s(`<path d="M-10 -4 V-10 H-4 M4 -10 H10 V-4 M10 4 V10 H4 M-4 10 H-10 V4"/>`),
    plus: s(`<path d="M-8 0 H8 M0 -8 V8" stroke-width="2.8"/>`),
    minus: s(`<path d="M-8 0 H8" stroke-width="2.8"/>`),
    inf: s(`<path d="M0 0 C-4 -7 -13 -7 -13 0 C-13 7 -4 7 0 0 C4 -7 13 -7 13 0 C13 7 4 7 0 0Z"/>`),
    bag: s(`<path d="M-11 -4 L-8 11 H8 L11 -4Z M-6 -4 V-7 A6 6 0 0 1 6 -7 V-4"/>`),
    speed: s(`<path d="M-11 -7 L-2 0 L-11 7Z M0 -7 L9 0 L0 7Z" fill="currentColor"/>`),
    back: s(`<path d="M5 -9 L-4 0 L5 9" stroke-width="2.8"/>`),
    help: s(`<circle r="11"/><path d="M-3.5 -3.5 A3.6 3.6 0 1 1 1 0 Q0 1 0 3.5"/><circle cx="0" cy="7.5" r="1.2" fill="currentColor"/>`),
    sound: s(`<path d="M-11 -4 H-6 L1 -10 V10 L-6 4 H-11Z"/><path d="M5 -5 A7 7 0 0 1 5 5 M8 -9 A12 12 0 0 1 8 9"/>`),
    duel: s(`<path d="M-10 -10 L5 5 M-10 -10 L-10 -6 M-10 -10 L-6 -10 M10 -10 L-5 5 M10 -10 L10 -6 M10 -10 L6 -10 M2 8 L8 2 M-2 8 L-8 2 M6 6 L10 10 M-6 6 L-10 10"/>`),
    phone: s(`<rect x="-7" y="-12" width="14" height="24" rx="3"/><path d="M-2 8.5 H2"/>`),
    landscape: s(`<rect x="-11" y="-7" width="22" height="14" rx="2.5"/><path d="M-7 -2.5 V2.5 M7 -2.5 V2.5"/>`),
    sync: s(`<path d="M-8 4 A8 8 0 0 1 8 -4"/><path d="M8 -9 L8 -4 L3 -4"/><path d="M8 -4 A8 8 0 0 1 -8 4"/><path d="M-8 9 L-8 4 L-3 4"/>`),
    download: s(`<path d="M0 -9 V5"/><path d="M-5 0 L0 5 L5 0"/><path d="M-8 10 H8"/>`),
    people: s(`<circle cx="-4" cy="-4" r="4.5"/><path d="M-12 10 C-12 3 -8 1 -4 1 C0 1 4 3 4 10"/><circle cx="7" cy="-5" r="3.5"/><path d="M6.5 1 C10 1 12 3 12 8"/>`),
    user: s(`<circle cy="-4" r="5"/><path d="M-10 11 C-10 4 -5 1 0 1 C5 1 10 4 10 11"/>`),
    fxlight: s(`<path d="M0 -12 C3 -6 9 -3 9 4 C9 9 5 12 0 12 C-5 12 -9 9 -9 4 C-9 -1 -5 -3 -4 -7 C-2 -4 -1 -2 0 -1 C1 -4 1 -8 0 -12Z"/>`),
    fxmin: s(`<path d="M0 -12 C3 -6 9 -3 9 4 C9 9 5 12 0 12 C-5 12 -9 9 -9 4 C-9 -1 -5 -3 -4 -7 C-2 -4 -1 -2 0 -1 C1 -4 1 -8 0 -12Z" opacity=".45"/><path d="M-11 11 L11 -11"/>`),
    flame: s(`<path d="M0 -12 C3 -6 9 -3 9 4 C9 9 5 12 0 12 C-5 12 -9 9 -9 4 C-9 -1 -5 -3 -4 -7 C-2 -4 -1 -2 0 -1 C1 -4 1 -8 0 -12Z" fill="currentColor" stroke="none"/>`),
    tiles: s(`<rect x="-11" y="-11" width="9" height="9" rx="2"/><rect x="2" y="-11" width="9" height="9" rx="2" fill="currentColor"/><rect x="-11" y="2" width="9" height="9" rx="2" fill="currentColor"/><rect x="2" y="2" width="9" height="9" rx="2"/>`),
    flask: s(`<path d="M-4 -11 H4 M-3 -11 V-3 L-10 9 Q-11 11 -8 11 H8 Q11 11 10 9 L3 -3 V-11"/><path d="M-6.5 3 H6.5"/>`),
    chat: s(`<path d="M-10 -9 H10 Q12 -9 12 -7 V5 Q12 7 10 7 H-2 L-8 12 V7 H-10 Q-12 7 -12 5 V-7 Q-12 -9 -10 -9 Z"/><path d="M-6 -3 H6 M-6 2 H2"/>`),
    bell: s(`<path d="M-8 5 V-2 A8 8 0 0 1 8 -2 V5 L10 8 H-10Z"/><path d="M-3 11 A3 3 0 0 0 3 11"/>`),
    chest: s(`<path d="M-11 -1 H11 V10 H-11Z"/><path d="M-11 -1 V-5 Q0 -12 11 -5 V-1"/><path d="M-2 -1 H2 V4 H-2Z" fill="currentColor"/>`),
    key: s(`<circle cx="-5" cy="-5" r="5"/><path d="M-1.5 -1.5 L9 9 M5 5 L8 2 M7.5 7.5 L10 5"/>`),
    trophy: s(`<path d="M-8 -10 H8 V-2 A8 8 0 0 1 -8 -2Z M-8 -7 H-12 V-3 A4 4 0 0 0 -8 0 M8 -7 H12 V-3 A4 4 0 0 1 8 0 M0 6 V10 M-5 11 H5"/>`)
  };
  const I = HX.I;
  HX.EFFI = {
    dmg: s(`<path d="M0 -11 L3 -3 L11 0 L3 3 L0 11 L-3 3 L-11 0 L-3 -3Z" fill="currentColor" stroke="none"/>`),
    rate: s(`<path d="M-9 -7 L-2 0 L-9 7 M1 -7 L8 0 L1 7" stroke-width="3"/>`),
    range: s(`<circle r="10"/><circle r="5"/><circle r="1.6" fill="currentColor"/>`),
    cost: s(`<circle r="10"/><path d="M-5 0 H5" stroke-width="3"/>`),
    splash: s(`<circle r="4" fill="currentColor"/><path d="M0 -11 V-7 M0 7 V11 M-11 0 H-7 M7 0 H11 M-8 -8 L-5 -5 M5 5 L8 8 M-8 8 L-5 5 M5 -5 L8 -8"/>`),
    slow: I.halt, slowDur: s(`<path d="M-7 -10 H7 L0 0 L7 10 H-7 L0 0Z"/>`),
    crit: s(`<circle r="7"/><path d="M-11 0 H-4 M4 0 H11 M0 -11 V-4 M0 4 V11"/>`),
    critDmg: s(`<circle r="7"/><circle r="2.5" fill="currentColor"/><path d="M-11 0 H-8 M8 0 H11 M0 -11 V-8 M0 8 V11"/>`),
    startCoins: I.coin, enCredits: I.credit, killCoins: s(`<circle r="9"/><path d="M0 -4 V4 M-4 0 H4" stroke-width="2.6"/>`), callBonus: I.wave,
    credits: I.credit, vault: I.coin, vaultMax: I.coin, drop: I.bag, lives: I.core, radiant: s(`<circle r="4"/><path d="M0 -11 V-7.5 M0 7.5 V11 M-11 0 H-7.5 M7.5 0 H11 M-7.8 -7.8 L-5.3 -5.3 M5.3 5.3 L7.8 7.8 M-7.8 7.8 L-5.3 5.3 M5.3 -5.3 L7.8 -7.8"/>`),
    barrageDmg: I.barrage, haltDur: I.halt, harvestDur: I.harvest,
    abilCd: s(`<circle r="10"/><path d="M0 -6 V0 L4 3"/>`),
    xp: s(`<path d="M-8 2 L0 -6 L8 2 M-8 10 L0 2 L8 10" stroke-width="2.8"/>`),
    lvlMax: s(`<path d="M0 -11 L3.2 -3.5 L11 -3.4 L5 1.8 L7 10 L0 5.4 L-7 10 L-5 1.8 L-11 -3.4 L-3.2 -3.5Z"/><path d="M0 -3 V4 M-3 0 L0 -3 L3 0" stroke-width="2"/>`),
    threatCap: s(`<path d="M0 -11 L11 9 H-11Z"/><path d="M0 -3 V3 M0 6 V6.4" stroke-width="2.6"/>`),
    modMult: s(`<path d="M-8 8 L8 -8"/><circle cx="-6" cy="-6" r="3"/><circle cx="6" cy="6" r="3"/>`),
    speedMax: I.speed
  };
  Object.assign(HX.EFFI, { startLvl: HX.EFFI.xp, bossDmg: HX.EFFI.crit, upgCost: HX.EFFI.cost, sellBack: I.coin, mine: s(`<path d="M-10 -3 L-5 -9 L5 -9 L10 -3 L0 10Z"/><path d="M-10 -3 H10"/>`), xpShare: I.lab, boostCredits: I.credit, boostLoot: I.bag });
  HX.tileIcon = (k, r, size = 40) => `<span class="tile-ic tr${r}" style="--c:${HX.TILES[k].color};--s:${size}px">${({ dmg: HX.EFFI.dmg, range: HX.EFFI.range, rate: HX.EFFI.rate, crit: HX.EFFI.crit, gold: HX.I.coin, xp: HX.EFFI.xp })[k] || HX.EFFI.mine}</span>`;
  HX.appIcon = `<svg viewBox="0 0 64 64"><defs><linearGradient id="aiG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#35e0ff"/><stop offset="1" stop-color="#a78bff"/></linearGradient></defs><path d="M32 5 L55.4 18.5 L55.4 45.5 L32 59 L8.6 45.5 L8.6 18.5Z" fill="#0b1226" stroke="url(#aiG)" stroke-width="4" stroke-linejoin="round"/><path d="M32 20 L42.4 26 L42.4 38 L32 44 L21.6 38 L21.6 26Z" fill="none" stroke="#35e0ff" stroke-width="3" stroke-linejoin="round" opacity=".55"/><path d="M4 32 H60" stroke="#ff4fa3" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="32" r="5" fill="#fff"/></svg>`;
})();
