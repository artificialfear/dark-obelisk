// The rules of the game. No screen, no sound: this file runs the same in a test as on a phone.
(function (root) {
  const T = typeof TUNE !== 'undefined' ? TUNE : require('./tune.js');
  const R = T.relic.all, RID = Object.keys(R), OID = Object.keys(T.offer), KID = Object.keys(T.thrall);
  const VER = 1, L = T.layer;

  const isGuard = n => n % L.guardEvery === 0;
  const guardian = n => { const i = n / L.guardEvery - 1; return (n > 50 ? 'Shade of ' + T.guardians[i % 2].replace(/^The/, 'the') : T.guardians[i % 2]); };
  const hpOf = n => L.hp * Math.pow(L.hpGrow, n - 1) * (isGuard(n) ? L.guardHp : 1);
  const region = n => T.regions.find(r => n <= r.to).name;

  function fresh() {
    return { v: VER, layer: 1, hp: hpOf(1), ash: 0, lv: { edge: 0, digger: 0, knight: 0, grip: 0, omen: 0 }, echoes: 0, relics: {}, seen: {}, thralls: {},
      life: 1, deaths: 0, best: 0, broken: 0, swings: 0, firstGuard: false, dry: 0, t: 0, born: 0, digTime: 0, bound: null, gap: 0, cd: 0, tcd: { digger: 0, knight: 0 } };
  }

  // ---- what you are worth right now
  const count = (s, id) => s.relics[id] || 0;
  const awake = (s, id) => !!R[id].wake && count(s, id) >= T.relic.wake;
  const bonus = (s, id) => { const n = count(s, id); return n * R[id].each * (n >= T.relic.glow ? T.relic.glowX : 1); };
  const allX = s => (1 + s.echoes * T.death.each) * (1 + bonus(s, 'idol'));
  const dbl = l => (1 + l) * Math.pow(2, Math.floor(l / 25));
  const pickHit = s => dbl(s.lv.edge) * allX(s) * (1 + bonus(s, 'nail'));
  const swingRate = s => T.swing.perSec * (1 + 0.06 * s.lv.grip);
  const critChance = s => T.swing.crit + 0.02 * s.lv.omen;
  const guardX = s => 1 + bonus(s, 'tooth');
  const thrallHit = (s, k) => s.thralls[k] ? T.thrall[k].hit * dbl(s.lv[k]) * allX(s) * (1 + bonus(s, 'shackle')) : 0;
  const pickDps = s => pickHit(s) * swingRate(s) * (1 + critChance(s) * (T.swing.critX - 1)) * (awake(s, 'nail') ? 1.1 : 1);
  const thrallDps = (s, g) => KID.reduce((a, k) => a + thrallHit(s, k) / T.thrall[k].every * (g ? T.thrall[k].guard : 1), 0) * (g ? guardX(s) : 1);
  const ashOf = (s, n) => L.ash * Math.pow(L.ashGrow, n - 1) * (isGuard(n) ? L.guardAsh * (awake(s, 'coin') ? 2 : 1) : 1) * (1 + bonus(s, 'coin'));
  const cost = (s, o) => Math.ceil(T.offer[o].base * Math.pow(T.offer[o].grow, s.lv[o]));
  const shown = (s, o) => !T.offer[o].thrall || !!s.thralls[T.offer[o].thrall];
  const depth = s => s.layer - 1;
  const echoesNow = s => Math.floor(Math.pow(depth(s) / L.guardEvery, T.death.pow));
  const canDie = s => depth(s) >= T.death.from;

  function buy(s, o, many) {
    let n = 0; const O = T.offer[o]; if (!shown(s, o)) return 0;
    while (n < (many || 1) && s.lv[o] < O.max) { const c = cost(s, o); if (s.ash < c) break; s.ash -= c; s.lv[o]++; n++; }
    return n;
  }

  // ---- relics
  function roll(s, n, rnd) {
    const pool = RID.filter(id => R[id].from <= n), w = pool.map(id => T.relic.share[R[id].rarity] / RID.filter(q => R[q].rarity === R[id].rarity && R[q].from <= n).length);
    let x = rnd() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < pool.length; i++) { x -= w[i]; if (x <= 0) return pool[i]; } return pool[pool.length - 1];
  }
  function give(s, id, out) {
    const first = !s.seen[id]; s.seen[id] = 1; const n = s.relics[id] = count(s, id) + 1; s.dry = 0;
    out.push({ t: 'relic', id, n, first, glow: n === T.relic.glow, wake: !!R[id].wake && n === T.relic.wake });
  }

  function enter(s, n) {
    s.layer = n; s.hp = hpOf(n);
    if (isGuard(n) && !s.firstGuard) { if (awake(s, 'tooth')) s.hp /= 2; }
  }
  function broke(s, out, rnd) {
    const n = s.layer, g = isGuard(n), ash = ashOf(s, n); s.ash += ash; s.broken++; s.best = Math.max(s.best, n); if (g) s.firstGuard = true;
    out.push({ t: 'break', layer: n, ash, guard: g });
    s.dry++;
    if (g) give(s, roll(s, n, rnd), out);
    else if (n === 4 && !s.seen.nail && s.life === 1) give(s, 'nail', out);
    else if (rnd() < T.relic.chance || s.dry >= 30) give(s, roll(s, n, rnd), out);
    const k = KID.find(k => T.thrall[k].at === n && !s.thralls[k]);
    if (k) { s.bound = k; out.push({ t: 'bound', k }); }
    enter(s, n + 1); s.gap = L.gap;
  }
  function free(s) { const k = s.bound; if (!k) return null; s.thralls[k] = 1; s.bound = null; if (awake(s, 'shackle')) s.lv[k] = Math.max(s.lv[k], 10); s.gap = L.gap; return k; }

  // ---- one slice of time. Returns what happened, for the screen and the speakers.
  function step(s, dt, holding, rnd) {
    const out = []; rnd = rnd || Math.random; s.digTime += dt;
    if (s.bound) return out;
    if (s.gap > 0) { s.gap -= dt; if (s.gap > 0) return out; out.push({ t: 'layer', layer: s.layer, guard: isGuard(s.layer) }); }
    const g = isGuard(s.layer), gx = g ? guardX(s) : 1;
    s.cd = Math.max(s.cd - dt, holding ? -0.1 : 0);
    while (holding && s.cd <= 0 && s.hp > 0) {
      s.cd += 1 / swingRate(s); s.swings++;
      const crit = rnd() < critChance(s), twice = awake(s, 'nail') && s.swings % 10 === 0, d = pickHit(s) * gx * (crit ? T.swing.critX : 1) * (twice ? 2 : 1);
      s.hp -= d; out.push({ t: 'hit', d, crit, twice });
    }
    for (const k of KID) if (s.thralls[k] && s.hp > 0) {
      const K = T.thrall[k]; s.tcd[k] += dt;
      while (s.tcd[k] >= K.every && s.hp > 0) { s.tcd[k] -= K.every; const d = thrallHit(s, k) * (g ? K.guard : 1) * gx; s.hp -= d; out.push({ t: 'thrall', k, d }); }
    }
    if (s.hp <= 0) broke(s, out, rnd);
    return out;
  }

  // ---- while the phone was in your pocket
  const awayHours = s => T.away.hours + (awake(s, 'candle') ? 4 : 0);
  function away(s, sec, rnd) {
    rnd = rnd || Math.random; const got = { sec, layers: 0, ash: 0, relics: {}, from: s.layer, capped: sec > awayHours(s) * 3600 };
    if (sec < T.away.min || !Object.keys(s.thralls).length || s.bound) return got;
    let left = Math.min(sec, awayHours(s) * 3600); const rate = T.away.rate * (1 + bonus(s, 'candle')); s.gap = 0;
    while (left > 0 && !s.bound) {
      const dps = thrallDps(s, isGuard(s.layer)) * rate, need = Math.max(s.hp / dps, 1);
      if (need > left) { s.hp = Math.max(s.hp - dps * left, 1e-9); break; }
      left -= need; const o = [], a0 = s.ash; broke(s, o, rnd); const extra = (s.ash - a0) * bonus(s, 'candle'); s.ash += extra; got.ash += s.ash - a0; got.layers++;
      for (const e of o) if (e.t === 'relic') got.relics[e.id] = (got.relics[e.id] || 0) + 1;
    }
    s.gap = 0; return got;
  }

  // ---- death
  function die(s) {
    if (!canDie(s)) return null;
    const gain = echoesNow(s), burned = {}; for (const id of RID) if (R[id].rarity === 'cursed' && count(s, id)) { const b = Math.ceil(count(s, id) / 2); s.relics[id] -= b; burned[id] = b; if (!s.relics[id]) delete s.relics[id]; }
    const r = { gain, burned, depth: depth(s), life: s.life }; s.echoes += gain; s.deaths++; s.life++; s.ash = 0; s.firstGuard = false; s.gap = 0; s.cd = 0; s.bound = null; s.tcd = { digger: 0, knight: 0 };
    for (const o of OID) s.lv[o] = 0; if (awake(s, 'shackle')) for (const k of KID) if (s.thralls[k]) s.lv[k] = 10;
    enter(s, 1); return r;
  }

  // ---- saves: anything read from outside is checked field by field
  const num = (x, d, lo, hi) => typeof x === 'number' && isFinite(x) ? Math.min(Math.max(x, lo), hi) : d;
  function load(o) {
    const s = fresh(); if (!o || typeof o !== 'object' || !(o.v >= 1)) return null; if (o.v > VER) return null;
    for (const k of ['ash', 'echoes', 'deaths', 'best', 'broken', 'swings', 'dry', 't', 'born', 'digTime']) s[k] = num(o[k], s[k], 0, 1e300);
    s.layer = Math.floor(num(o.layer, 1, 1, 3000)); s.life = Math.floor(num(o.life, 1, 1, 1e9)); s.hp = num(o.hp, hpOf(s.layer), 1e-9, hpOf(s.layer)); s.firstGuard = !!o.firstGuard;
    for (const k of OID) s.lv[k] = Math.floor(num(o.lv && o.lv[k], 0, 0, T.offer[k].max));
    for (const id of RID) { const n = Math.floor(num(o.relics && o.relics[id], 0, 0, 1e9)); if (n) s.relics[id] = n; if (n || (o.seen && o.seen[id])) s.seen[id] = 1; }
    for (const k of KID) if (o.thralls && o.thralls[k]) s.thralls[k] = 1;
    if (KID.includes(o.bound) && !s.thralls[o.bound]) s.bound = o.bound;
    return s;
  }
  const pack = s => { const j = JSON.stringify(s); let h = 7; for (let i = 0; i < j.length; i++) h = (h * 31 + j.charCodeAt(i)) >>> 0; return 'DO1.' + btoa(j).replace(/=+$/, '') + '.' + h.toString(36); };
  function unpack(c) {
    try { const m = String(c).replace(/\s+/g, '').match(/^DO1\.([A-Za-z0-9+/]+)\.([a-z0-9]+)$/); if (!m) return null; const j = atob(m[1]); let h = 7; for (let i = 0; i < j.length; i++) h = (h * 31 + j.charCodeAt(i)) >>> 0; if (h.toString(36) !== m[2]) return null; return load(JSON.parse(j)); } catch (e) { return null; }
  }

  const U = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
  function fmt(x) {
    if (x < 1000) return x < 10 && x % 1 > 0.05 ? x.toFixed(1) : String(Math.floor(x)); let e = Math.floor(Math.log10(x) / 3 + 1e-9); let m = x / Math.pow(10, e * 3); if (m >= 999.5) { m /= 1000; e++; }
    return e < U.length ? (m < 10 ? m.toFixed(2) : m < 100 ? m.toFixed(1) : m.toFixed(0)) + U[e] : x.toExponential(2).replace('e+', 'e');
  }

  root.Core = { T, R, RID, OID, KID, fresh, step, buy, cost, shown, die, canDie, echoesNow, depth, free, away, awayHours, load, pack, unpack, fmt, hpOf, isGuard, guardian, region, count, awake, bonus, allX, pickHit, pickDps, swingRate, critChance, thrallHit, thrallDps, ashOf, give, dbl };
  if (typeof module !== 'undefined') module.exports = root.Core;
})(typeof window !== 'undefined' ? window : globalThis);
