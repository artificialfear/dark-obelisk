// How long everything takes, for a player who holds the pick `hold` of the time, buys whatever pays, and dies when a layer would take `wall` seconds.
const C = require('../core.js');
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function play(hours, hold, wall, seed) {
  const s = C.fresh(), r = rng(seed); let t = 0, n = 0; const at = {}, log = [];
  while (t < hours * 3600) {
    const g = C.isGuard(s.layer), dps = (C.pickDps(s) * (g ? 1 + C.bonus(s, 'tooth') : 1)) * hold + C.thrallDps(s, g), need = Math.max(C.hpOf(s.layer) / dps, .5) + .55;
    if (need > wall && C.canDie(s)) { log.push([s.life, C.depth(s), (t / 60).toFixed(0), C.echoesNow(s)]); C.die(s); continue; }
    t += need; s.hp = 1e-12; s.gap = 0; const th = s.thralls; s.thralls = {}; s.cd = 0; C.step(s, 1e-9, true, r); s.thralls = th; if (s.bound) { C.free(s); t += 5; } s.gap = 0;
    if (!at[C.depth(s)]) at[C.depth(s)] = (t / 60).toFixed(1);
    for (;;) { let b = null, v = 0; for (const o of C.OID) if (C.shown(s, o) && s.lv[o] < C.T.offer[o].max) { const c = C.cost(s, o), d0 = C.pickDps(s) * hold + C.thrallDps(s); s.lv[o]++; const d1 = C.pickDps(s) * hold + C.thrallDps(s); s.lv[o]--; const q = (d1 / d0 - 1 + (s.lv[o] % 25 > 18 ? .02 : 0)) / c; if (q > v) { v = q; b = o; } } if (!b || !C.buy(s, b)) break; }
  }
  return { s, at, log };
}
module.exports = { play, rng };
if (require.main === module) for (const [hold, wall] of [[1, 300], [.5, 300], [.5, 600]]) {
  const { s, at, log } = play(40, hold, wall, 4);
  console.log(`hold ${hold} wall ${wall}s: minutes to layer`, [1, 4, 5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 100].map(k => k + ':' + (at[k] || '-')).join(' '));
  console.log('  lives', log.slice(0, 7).map(x => `#${x[0]} d${x[1]} @${x[2]}m +${x[3]}`).join('  '), '... total', log.length, 'best', s.best, 'relics', JSON.stringify(s.relics));
}
