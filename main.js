(() => {
  'use strict';
  const C = Core, T = C.T, R = C.R, $ = q => document.querySelector(q), stage = $('#stage'), V = (document.currentScript.src.match(/v=(\w+)/) || [])[1] || 'dev';
  const KEY = 'darkobelisk.save', UKEY = 'darkobelisk.ui', still = matchMedia('(prefers-reduced-motion:reduce)').matches, TEST = location.hash.includes('test');
  const COL = { common: '#c9c2b4', blessed: '#86abe0', cursed: '#e2452f' }, RGB = { common: [1.1, 1.0, .8], blessed: [.35, .65, 1.6], cursed: [1.9, .16, .06] };
  const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a), hash = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
  const esc = x => String(x).replace(/[<&"]/g, m => ({ '<': '&lt;', '&': '&amp;', '"': '&quot;' }[m]));

  // ---------- saves
  let s, ui = { vol: .8, told: {} }, saveBad = false, lost = false;
  const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, write = (k, v) => { try { localStorage.setItem(k, v); saveBad = false; } catch (e) { saveBad = true; } };
  try { ui = Object.assign(ui, JSON.parse(read(UKEY)) || {}); if (!ui.told) ui.told = {}; } catch (e) { }
  const saveUi = () => write(UKEY, JSON.stringify(ui));
  { let o = null; const raw = read(KEY); try { o = JSON.parse(raw); } catch (e) { } s = C.load(o); if (!s) { if (raw) write(KEY + '.unreadable', raw); s = C.fresh(); s.born = Date.now(); } }
  const save = () => { if (lost) return; s.t = Date.now(); write(KEY, JSON.stringify(s)); };
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => { }); } catch (e) { }

  // ---------- what the screen remembers
  const now0 = performance.now(); let W = 1, HH = 1, asp = 2, running = false, scene = null, open = null, many = 1, sel = null, hold = false, holdKey = false, px = [0, 0];
  const v = { t: 0, S: [0, 0], L: [-.3, .5, .5], cam: [0, 0], camy: 0, base: 0, rest: 1, gone: 0, prev: null, prevDmg: 0, wall: null, hits: new Float32Array(40), hi: 0, prevHits: null, glow: [0, 0, 0], ga: 0, flash: 0, shake: 0, gf: 0, corpse: null, wake: 0, dim: 1, since: { digger: 9, knight: 9 }, boss: 0, fresh: 0, chain: 0 };
  const wallOf = n => { const g = C.isGuard(n), d = Math.min(1, (n - 1) / 49), b = n > 50; return { n, v: g ? 0 : Math.floor(hash(n) * 2.999), flip: hash(n + .5) > .5 ? 1 : -1, rot: hash(n + .3) * 6.28, tint: b ? [.60, .70, .92] : [mix(1.12, .92, d), mix(1.04, .74, d), mix(.96, .66, d)], bleed: b ? .25 : ss(34, 50, n) * .9 }; };

  // ---------- size
  const gl = $('#gl'), fx = $('#fx'), c2 = fx.getContext('2d'); let dpr = 1;
  function size() { const r = stage.getBoundingClientRect(); W = Math.max(1, r.width); HH = Math.max(1, r.height); asp = HH / W; dpr = Math.min(window.devicePixelRatio || 1, 2); fx.width = W * dpr; fx.height = HH * dpr; Scene.size(W, HH, window.devicePixelRatio || 1); }
  addEventListener('resize', size); size();
  const U = p => p * 2 / W, toP = (x, y) => [x / W * 2 - 1, asp - y / W * 2], toPx = (x, y) => [(x + 1) * W / 2, (asp - y) * W / 2];
  const zoom = () => Math.max(1, asp / 2.12);

  // ---------- chips, sparks, dust, numbers
  let parts = [], nums = []; const soft = document.createElement('canvas'); soft.width = soft.height = 64; { const g = soft.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(.5, 'rgba(255,255,255,.16)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#8d7a66'; g.fillRect(0, 0, 64, 64); }
  const add = p => { if (parts.length < (still ? 60 : 190)) parts.push(p); };
  function chips(x, y, n, f, big) { for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0) + rnd(-.3, .3), q = rnd(.4, 1) * f, z = rnd(1.6, 5) * (big || 1), k = 3 + (Math.random() * 3 | 0), poly = Array.from({ length: k }, (_, j) => [Math.cos(j / k * 6.28 + rnd(-.3, .3)) * z * rnd(.6, 1.2), Math.sin(j / k * 6.28) * z * rnd(.5, 1)]); add({ k: 0, x: x + rnd(-6, 6), y: y + rnd(-6, 6), vx: Math.cos(a) * q, vy: Math.sin(a) * q, r: rnd(0, 6), vr: rnd(-12, 12), poly, l: rnd(.5, 1.1), t: 0, sh: rnd(.5, 1) }); } }
  function sparks(x, y, n, f) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), q = rnd(.3, 1) * f; add({ k: 1, x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 60, l: rnd(.12, .38), t: 0 }); } }
  function dust(x, y, n, z, f) { for (let i = 0; i < n; i++)add({ k: 2, x: x + rnd(-z, z) * .4, y: y + rnd(-z, z) * .3, vx: rnd(-1, 1) * (f || 26), vy: rnd(-.7, .5) * (f || 26), z: rnd(.5, 1) * z, l: rnd(.7, 1.6), t: 0, a: rnd(.25, .6) }); }
  const motes = Array.from({ length: still ? 0 : 16 }, () => ({ x: Math.random(), y: Math.random(), z: rnd(.6, 1.9), p: rnd(0, 6) }));
  function number(x, y, txt, crit) { if (nums.length > 14) nums.shift(); nums.push({ x: x + rnd(-22, 22), y: y - 18, txt, crit, t: 0, vx: rnd(-22, 22) }); }
  function drawFx(dt) {
    c2.setTransform(dpr, 0, 0, dpr, 0, 0); c2.clearRect(0, 0, W, HH); const [lx, ly] = toPx(v.L[0], v.L[1]), lit = (x, y) => Math.min(1, 1.25 / (1 + Math.pow(Math.hypot(x - lx, y - ly) / (W * .42), 2)));
    for (const m of motes) { m.y += dt * .012 * m.z; m.x += Math.sin(v.t * .4 + m.p) * dt * .012; if (m.y > 1) { m.y = 0; m.x = Math.random(); } const x = m.x * W, y = m.y * HH; c2.globalAlpha = .55 * lit(x, y) * v.dim; c2.fillStyle = '#d8b48a'; c2.fillRect(x, y, m.z, m.z); }
    parts = parts.filter(p => (p.t += dt) < p.l);
    for (const p of parts) if (p.k === 2) { const k = p.t / p.l; p.x += p.vx * dt; p.y += p.vy * dt; const z = p.z * (.6 + k * 1.3); c2.globalAlpha = p.a * (1 - k) * Math.min(1, k * 8) * lit(p.x, p.y) * v.dim; c2.drawImage(soft, p.x - z, p.y - z, z * 2, z * 2); }
    for (const p of parts) if (p.k === 0) { p.vy += 1150 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; const b = lit(p.x, p.y) * p.sh; c2.globalAlpha = Math.min(1, (p.l - p.t) * 5) * v.dim; c2.save(); c2.translate(p.x, p.y); c2.rotate(p.r); c2.fillStyle = `rgb(${190 * b | 0},${155 * b | 0},${118 * b | 0})`; c2.beginPath(); p.poly.forEach((q, i) => i ? c2.lineTo(q[0], q[1]) : c2.moveTo(q[0], q[1])); c2.fill(); c2.restore(); }
    c2.globalCompositeOperation = 'lighter'; c2.lineWidth = 1.6; for (const p of parts) if (p.k === 1) { p.vy += 700 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = 1 - p.t / p.l; c2.globalAlpha = k * v.dim; c2.strokeStyle = k > .5 ? '#ffdf9a' : '#ff8a35'; c2.beginPath(); c2.moveTo(p.x, p.y); c2.lineTo(p.x - p.vx * .022, p.y - p.vy * .022); c2.stroke(); } c2.globalCompositeOperation = 'source-over';
    nums = nums.filter(n => (n.t += dt) < .85); c2.textAlign = 'center'; c2.lineJoin = 'round';
    for (const n of nums) { const k = n.t / .85, y = n.y - 64 * (1 - Math.pow(1 - k, 2)), z = n.crit ? 32 * (1 + .5 * ss(.16, 0, k)) : 20; c2.globalAlpha = (1 - ss(.6, 1, k)) * v.dim; c2.font = `700 ${z}px Aleg,serif`; c2.lineWidth = 4; c2.strokeStyle = '#0a0504'; c2.strokeText(n.txt, n.x + n.vx * k, y); c2.fillStyle = n.crit ? '#ffb347' : '#e8dcc6'; c2.fillText(n.txt, n.x + n.vx * k, y); } c2.globalAlpha = 1;
  }

  // ---------- the frame
  const PW = .70, PH = PW * 1200 / 720, TIP = [-.81 / .92 * PW, .85 / .92 * PW];
  function frame(dt) {
    v.t += dt; const mv = still ? 0 : 1, E = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k));
    const tabs = $('#tabs').offsetHeight, botPx = open ? tabs + $('#panel').offsetHeight : tabs, topPx = 86; v.base = E(v.base || U(botPx), U(botPx), 9); v.camy = E(v.camy, (v.base - U(topPx)) / 2, 9); v.shake *= Math.exp(-dt * 9); v.cam = [Math.sin(v.t * 71) * v.shake * mv, v.camy + Math.cos(v.t * 83) * v.shake * mv];
    const digging = (hold || holdKey) && !scene && !s.bound; const tgt = digging ? toP(px[0], px[1]) : v.S; v.S = [E(v.S[0], tgt[0], 22), E(v.S[1], tgt[1], 22)];
    v.rest = E(v.rest, digging ? 0 : 1, digging ? 16 : 5);
    const fl = 1 + mv * (.07 * Math.sin(v.t * 9.1) + .05 * Math.sin(v.t * 23.7) + .04 * Math.sin(v.t * 3.3)), lx = mix(v.S[0] * .75 - .30, -.22 + .10 * Math.sin(v.t * .5) * mv, v.rest), ly = mix(v.S[1] + .34, v.camy + .30 + .05 * Math.sin(v.t * .7) * mv, v.rest); v.L = [E(v.L[0], lx, 5), E(v.L[1], ly, 5), .50];
    v.flash *= Math.exp(-dt * 16); v.gf *= Math.exp(-dt * 11); v.ga *= Math.exp(-dt * .95); v.fresh = Math.min(1, v.fresh + dt * 2.4);
    if (v.prev) { v.gone += dt / T.layer.gap; if (v.gone >= 1) v.prev = null; } if (v.corpse && (v.corpse.t += dt) > 1.5) v.corpse = null;
    const guard = C.isGuard(v.wall.n) && !s.bound, max = C.hpOf(s.layer), dmg = Math.min(1, Math.max(0, 1 - s.hp / max)), sp = [];
    const li = (1.15 + v.flash * 1.3) * fl * (1 - v.wake * .72), f = { t: v.t, L: v.L, Lc: [1.95 * li, 1.22 * li, .64 * li], G: [0, v.camy, .16], Gc: v.glow.map(x => x * v.ga * .55), amb: [.030, .034, .048], exp: 1, cam: v.cam, wake: v.wake, foot: -asp + v.base, sprites: sp };
    const vis = 2 * asp - v.base - U(topPx), gh = Math.min(.92, vis * .515), gw = gh * 880 / 1200, boss = (n, o) => { const i = (n / 25 - 1) % 2, br = Math.sin(v.t * (i ? 1.1 : 1.7)) * .008 * mv; sp.push(Object.assign({ a: i ? 'warden' : 'gaoler', x: v.cam[0] + Math.sin(v.t * 47) * v.gf * .018 * mv, y: v.cam[1] - .02 - br * gh, w: gw * (1 - br * .4), h: gh * (1 + br), r: Math.sin(v.t * .6) * .012 * mv, z: .10, flash: v.gf * .55, em: 1 + dmg * 1.2 + v.gf, tint: n > 50 ? [.62, .75, 1] : [1, 1, 1] }, o)); };
    let sh = null;
    if (v.corpse) { boss(v.corpse.n, { gone: Math.max(.001, v.corpse.t / 1.45), y: v.cam[1] - .02 - v.corpse.t * .05 }); if (v.prev) sh = null; }
    if (guard) { const k = ss(0, 1, v.boss = Math.min(1, v.boss + dt * .9)); boss(v.wall.n, { alpha: k, dim: k }); sh = [0, -.04, gw * .98, k]; } else v.boss = 0;
    if (s.bound) { v.chain = Math.min(1, v.chain + dt * .8); const h = Math.min(.95, vis * .5), k = s.bound === 'digger' ? 'boundd' : 'boundk'; sp.push({ a: k, x: v.cam[0] + Math.sin(v.t * 60) * v.gf * .02 * mv, y: v.camy + .12, w: h * 640 / 880, h, z: .08, em: 1.1, flash: v.gf * .4, alpha: v.chain, dim: v.chain, r: Math.sin(v.t * .8) * .012 * mv }); sh = [0, v.camy, h * .7, v.chain]; }
    // thralls stand at the foot of the wall
    const th = Math.min(.36, vis * .2); C.KID.forEach((k, i) => { if (!s.thralls[k]) return; v.since[k] += dt; const ev = T.thrall[k].every, a = v.since[k], to = ev - s.tcd[k]; let p = a < .38 ? .62 + a : to < .62 && !s.gap && !scene ? .62 - to : 0; const fr = Math.min(7, Math.floor(p * 8)); sp.push({ a: 'thralls', x: (i ? .64 : -.64), y: -asp + v.base + th * .93, w: th, h: th, flip: i ? -1 : 1, uv: [fr / 8, i * .5, 1 / 8, .5], z: .22, dim: 1.5, rim: 1.6 }); });
    // the pick
    if (!scene && !s.bound) { const P = 1 / C.swingRate(s), u = Math.min(1, Math.max(0, s.cd / P)), lift = s.gap > 0 ? .8 : u > .45 ? ss(1, .45, u) : 1 - Math.pow(1 - u / .45, 2.2), a = mix(mix(.16, -.62, lift), -.50, v.rest), co = Math.cos(a), si = Math.sin(a), tx = co * TIP[0] - si * TIP[1], ty = si * TIP[0] + co * TIP[1], X = mix(v.S[0] + .07 * lift, .42, v.rest), Y = mix(v.S[1] + .05 * lift, -asp + v.base + .72 + .012 * Math.sin(v.t * 1.4) * mv, v.rest); sp.push({ a: 'pick', x: X - tx, y: Y - ty, w: PW, h: PH, r: a, flip: -1, z: .30, em: .35 + s.lv.edge % 25 / 25 * .9 + v.flash, dim: .95, rim: .8 }); }
    if (v.prev) { f.wall = v.prev; f.wallO = { dmg: 1, gone: v.gone, dim: v.dim, zoom: 1 + .10 * v.gone * mv, hits: v.prevHits, sh: null }; f.next = v.wall; f.nextO = { dmg: 0, gone: 0, dim: v.dim * mix(.10, 1, ss(.1, 1, v.gone)), zoom: 1, hits: v.hits, sh }; } else { f.wall = v.wall; f.wallO = { dmg: s.bound ? 0 : dmg, gone: 0, dim: v.dim, zoom: 1, hits: v.hits, sh }; }
    for (const q of sp) q.dim = (q.dim == null ? 1 : q.dim) * v.dim; Scene.draw(f); drawFx(dt);
  }

  // ---------- things that happen
  const buzz = p => { if (!still && ui.buzz !== false && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { } };
  function bite(x, y, z) { const q = zoom(), i = v.hi = (v.hi + 1) % 10; v.hits.set([(x - v.cam[0]) / q, (y - v.cam[1]) / q, z / q, 1], i * 4); }
  function newWall(n, instant) { v.prevHits = v.hits.slice(); v.prev = instant ? null : v.wall; v.gone = 0; v.wall = wallOf(n); v.hits = new Float32Array(40); v.fresh = 0; }
  function on(e) {
    const pan = v.S[0] * .5, [x, y] = toPx(v.S[0], v.S[1]), g = C.isGuard(s.layer);
    if (e.t === 'hit') { const c = e.crit || e.twice; Sound.play(g ? 'guard' : 'pick', { pan, g: g ? .75 : .8 }); if (c) Sound.play('crit', { pan, g: .85 }); sparks(x, y, c ? 16 : 5, c ? 420 : 240); chips(x, y, g ? 3 : c ? 13 : 5, c ? 430 : 280); dust(x, y, c ? 3 : 1, c ? 60 : 36); if (!g) bite(v.S[0], v.S[1], c ? .15 : .085); number(x, y, C.fmt(e.d), c); v.flash = c ? 1 : .32; v.gf = c ? 1 : .55; v.shake = Math.max(v.shake, c ? .022 : .006); if (c) buzz(18); if (s.swings > 4) tell('dig', ''); }
    else if (e.t === 'thrall') { v.since[e.k] = 0; const kn = e.k === 'knight', tx = kn ? .36 : -.36, ty = -asp + v.base + .24; Sound.play(kn ? 'maul' : 'far', { g: kn ? .7 : .34, pan: kn ? .45 : -.45 }); const [a, b] = toPx(tx, ty); chips(a, b, kn ? 7 : 2, kn ? 300 : 170); dust(a, b, 1, kn ? 60 : 26); if (kn) { bite(tx, ty, .17); v.shake = Math.max(v.shake, .010); if (g) v.gf = Math.max(v.gf, .6); } }
    else if (e.t === 'break') {
      if (e.guard) { v.corpse = { n: e.layer, t: 0 }; Sound.play('fall'); v.shake = .05; buzz([40, 60, 90]); $('#boss').hidden = true; } else buzz(12); Sound.play('break', { g: e.guard ? .9 : .72 }); v.shake = Math.max(v.shake, .024); newWall(s.layer);
      const [a, b] = toPx(0, v.camy); for (let i = 0; i < (e.guard ? 5 : 3); i++) { chips(a + rnd(-.35, .35) * W, b + rnd(-.3, .3) * W, 11, 380, 2.4); dust(a + rnd(-.3, .3) * W, b + rnd(-.25, .25) * W, 2, 120, 60); } pop();
      if (e.layer === 1) tell('spend', 'Ash buys offerings. They make you stronger.', 7); if (e.layer === T.death.from) tell('die', 'You are deep enough to die now. Death pays in echoes.', 8);
    }
    else if (e.t === 'layer') { if (e.guard) { const i = (e.layer / 25 - 1) % 2; Sound.play(i ? 'toll' : 'gaoler', { vary: 0 }); $('#boss').textContent = C.guardian(e.layer); $('#boss').hidden = false; v.shake = .02; v.glow = i ? [.9, .5, .15] : [1.6, .4, .06]; v.ga = 1; } }
    else if (e.t === 'relic') relic(e);
    else if (e.t === 'bound') { v.chain = 0; setTimeout(bound, 900); }
  }
  function relic(e) {
    const r = R[e.id], q = r.rarity; v.glow = RGB[q]; v.ga = 1.5; Sound.play('drop' + { common: 0, blessed: 1, cursed: 2 }[q], { g: .8, vary: .02 }); buzz(q === 'common' ? 20 : [20, 40, 40]);
    const msg = e.wake ? 'It wakes. ' + r.wake : e.glow ? 'Ten now. It glows, and gives half again as much.' : e.first ? `New. Each one gives +${pct(r.each)} ${r.gives}.` : `You carry ${e.n}. +${pct(C.bonus(s, e.id))} ${r.gives}.`;
    const d = document.createElement('div'); d.className = 'drop'; d.style.setProperty('--r', COL[q]); d.innerHTML = `${icon(e.id)}<div><b>${r.name}</b><span>${msg}</span></div>`; $('#drops').prepend(d); while ($('#drops').children.length > 3) $('#drops').lastChild.remove(); setTimeout(() => { d.classList.add('off'); setTimeout(() => d.remove(), 420); }, e.first || e.wake || e.glow ? 5200 : 2600);
  }
  const pct = x => { const p = x * 100; return (p < 10 && p % 1 > .05 ? p.toFixed(1) : C.fmt(Math.round(p))) + '%'; }, icon = id => `<i class="ri" style="background-position:${C.RID.indexOf(id) * 20}% 0"></i>`;
  let hintT = 0; function tell(k, txt, sec) { const h = $('#hint'); if (!txt) { if (h.dataset.k === k) { h.classList.remove('on'); if (!ui.told[k]) { ui.told[k] = 1; saveUi(); } h.dataset.k = ''; } return; } if (ui.told[k]) return; if (sec) { ui.told[k] = 1; saveUi(); } h.dataset.k = k; h.textContent = txt; h.classList.add('on'); clearTimeout(hintT); if (sec) hintT = setTimeout(() => { if (h.dataset.k === k) h.classList.remove('on'); }, sec * 1000); }

  // ---------- numbers on screen
  const txt = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  function pop() { hudT = 0; }
  let hudT = 0; function hud() {
    txt($('#layer'), 'Layer ' + s.layer); txt($('#region'), C.region(s.layer)); txt($('#ash'), C.fmt(s.ash)); const k = s.gap > 0 || s.bound ? 0 : Math.max(0, s.hp / C.hpOf(s.layer)); $('#bar i').style.transform = $('#bar em').style.transform = `scaleX(${k})`;
    if ((hudT -= 1) <= 0) { hudT = 12; const can = o => C.shown(s, o) && s.lv[o] < T.offer[o].max && s.ash >= C.cost(s, o); $('[data-p=offer]').classList.toggle('can', C.OID.some(can)); const g = C.isGuard(s.layer), slow = s.hp / Math.max(1e-9, C.pickDps(s) + C.thrallDps(s, g)) > 240; $('[data-p=death]').classList.toggle('can', C.canDie(s) && slow); if (open) paint(); }
  }

  // ---------- panels
  const panel = $('#panel'), body = $('#panel .scroll'); let key = '';
  function show(p) { open = open === p ? null : p; key = ''; sel = null; panel.hidden = !open; stage.classList.toggle('paneled', !!open); document.querySelectorAll('#tabs button').forEach(b => { b.classList.toggle('on', b.dataset.p === open); b.setAttribute('aria-expanded', b.dataset.p === open); }); body.scrollTop = 0; if (open) paint(); }
  $('#tabs').onclick = e => { const b = e.target.closest('button'); if (!b || scene) return; Sound.play('tap', { g: .5 }); show(b.dataset.p); };
  const plan = o => { let n = 0, c = 0, l = s.lv[o]; const O = T.offer[o]; while (n < (many || 1e4) && l < O.max) { const q = Math.ceil(O.base * Math.pow(O.grow, l)); if (!many && c + q > s.ash) break; c += q; n++; l++; } if (!n && l < O.max) { n = 1; c = C.cost(s, o); } return { n, c }; };
  const effect = o => o === 'edge' ? C.fmt(C.pickHit(s)) + ' a swing' : o === 'grip' ? C.swingRate(s).toFixed(1) + ' swings a second' : o === 'omen' ? pct(C.critChance(s)) + ' chance' : C.fmt(C.thrallHit(s, T.offer[o].thrall)) + ' a blow';
  function paint() {
    if (open === 'offer') {
      const k = 'o' + C.OID.filter(o => C.shown(s, o)) + many; if (k !== key) { key = k; body.innerHTML = `<div class="seg" role="group" aria-label="How many">${[[1, 'One'], [10, 'Ten'], [0, 'Most']].map(([n, t]) => `<button data-n="${n}" class="${many === n ? 'on' : ''}">${t}</button>`).join('')}</div>` + C.OID.filter(o => C.shown(s, o)).map(o => `<button class="of" data-o="${o}"><b>${T.offer[o].name}<small></small></b><span></span><div class="c"></div></button>`).join(''); }
      body.querySelectorAll('.of').forEach(b => { const o = b.dataset.o, O = T.offer[o], full = s.lv[o] >= O.max, { n, c } = plan(o), can = !full && s.ash >= c; b.classList.toggle('can', can); b.setAttribute('aria-disabled', !can); txt(b.querySelector('small'), 'level ' + s.lv[o]); txt(b.querySelector('span'), effect(o) + '. ' + O.text); const h = full ? 'Full' : C.fmt(c) + (n > 1 ? `<small>for ${n}</small>` : '<small>ash</small>'), q = b.querySelector('.c'); if (q._h !== h) q.innerHTML = q._h = h; });
    } else if (open === 'relic') {
      const k = 'r' + sel + JSON.stringify(s.relics); if (k === key) return; key = k; const r = sel && R[sel], n = sel ? C.count(s, sel) : 0; let top = '<p class="lead">Every layer may hold one. Doubles make it stronger: at 10 it glows, at 50 it wakes.</p>';
      if (r) { const nx = !r.wake ? 0 : n < 10 ? 10 : n < 50 ? 50 : 0; top = s.seen[sel] ? `<div class="tell" style="--r:${COL[r.rarity]}"><h3>${r.name}</h3><p>${n ? `${n} carried. +${pct(C.bonus(s, sel))} ${r.gives}.` : 'You carry none now.'}</p>${nx ? `<div class="pips"><i style="width:${n / nx * 100}%"></i></div><p>${nx - n} more until it ${nx === 10 ? 'glows' : 'wakes'}.</p>` : ''}${r.wake ? `<p>${n >= 50 ? 'Awake' : 'When it wakes'}: ${r.wake}</p>` : '<p>Half of these burn each time you die.</p>'}<p class="l">${r.lore}</p></div>` : `<div class="tell"><h3>Not yet found</h3><p>It lies at layer ${r.from} or deeper.</p></div>`; }
      const at = body.scrollTop; body.innerHTML = top + '<div class="grid">' + C.RID.map(id => { const n = C.count(s, id), no = !s.seen[id]; return `<button class="re ${no ? 'no' : ''} ${sel === id ? 'on' : ''} ${n >= 10 ? 'glow' : ''}" data-r="${id}" style="--r:${COL[R[id].rarity]}">${n ? `<span class="n">${C.fmt(n)}</span>` : ''}${icon(id)}<span>${no ? 'Not yet found' : R[id].name}</span></button>`; }).join('') + '</div>'; body.scrollTop = sel ? 0 : at;
    } else if (open === 'thrall') {
      const k = 't' + JSON.stringify(s.thralls); if (k !== key) { key = k; body.innerHTML = '<p class="lead">Chained in the deep. Free them once and they dig for you through every death.</p>' + C.KID.map((k, i) => { const K = T.thrall[k], f = s.thralls[k]; return `<div class="th"><div class="f ${f ? '' : 'no'}" style="background-position:${i * 100}% 56%"></div><div><h3>${f ? K.name : 'Someone in chains'}</h3><p>${f ? K.job : `Held at layer ${K.at}.`}</p>${f ? `<p data-k="${k}"></p>` : ''}</div></div>`; }).join(''); }
      body.querySelectorAll('[data-k]').forEach(p => { const h = `<b>${C.fmt(C.thrallHit(s, p.dataset.k))}</b> a blow, level ${s.lv[p.dataset.k]}`; if (p._h !== h) p.innerHTML = p._h = h; });
    } else if (open === 'death') {
      const can = C.canDie(s), k = 'd' + can + s.deaths; if (k !== key) { key = k; body.innerHTML = `<div class="ech"><div class="big" data-x="g"></div><p data-x="w"></p></div>${can ? '<button class="stone red wide pull" id="die"><i></i><span>Hold to let it take you</span></button>' : ''}<p class="lead">You lose your ash and every offering. You keep echoes, thralls and relics, but half of any cursed relics burn.</p><dl class="dl"><dt>Echoes held</dt><dd data-x="e"></dd><dt>Damage from echoes</dt><dd data-x="m"></dd><dt>Life</dt><dd data-x="l"></dd><dt>Deepest layer broken</dt><dd data-x="b"></dd><dt>Layers broken</dt><dd data-x="n"></dd></dl>`; if (can) pull($('#die'), 1.1, die); }
      const g = C.echoesNow(s), X = { g: '+' + C.fmt(g), w: can ? `${g === 1 ? 'echo' : 'echoes'} if you die now. Each adds 10% to all damage, for good.` : `Break layer ${T.death.from} and death will begin to pay.`, e: C.fmt(s.echoes), m: '+' + pct(s.echoes * T.death.each), l: String(s.life), b: String(s.best), n: C.fmt(s.broken) }; body.querySelectorAll('[data-x]').forEach(q => txt(q, X[q.dataset.x]));
    }
  }
  body.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.n) { many = +b.dataset.n; Sound.play('tap', { g: .5 }); paint(); return; }
    if (b.dataset.o) { const { n } = plan(b.dataset.o); if (C.buy(s, b.dataset.o, n)) { Sound.play('offer', { g: .8 }); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); v.glow = [1.6, .12, .05]; v.ga = Math.max(v.ga, .55); tell('spend', ''); } else Sound.play('tap', { g: .25 }); hudT = 0; paint(); }
    if (b.dataset.r) { sel = sel === b.dataset.r ? null : b.dataset.r; Sound.play('tap', { g: .5 }); paint(); }
  };
  // press and hold, for anything that can't be undone
  function pull(b, sec, done, tick) {
    let on_ = false, p = 0, last = 0, fin = false; const bar = b.querySelector('i'), go = t => { if (fin || !b.isConnected) return; const dt = Math.min(.1, (t - last) / 1000); last = t; p = Math.max(0, Math.min(1, p + (on_ ? dt / sec : -dt * 1.6))); bar.style.transform = `scaleX(${p})`; if (on_ && tick) tick(dt, p); if (p >= 1) { fin = true; done(); return; } if (on_ || p > 0) requestAnimationFrame(go); }, st = () => { if (!on_) { on_ = true; if (p === 0) { last = performance.now(); requestAnimationFrame(go); } } }, en = () => { on_ = false; };
    b.addEventListener('pointerdown', e => { try { b.setPointerCapture(e.pointerId); } catch (_) { } st(); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) b.addEventListener(k, en); b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); st(); } }); b.addEventListener('keyup', en); b.addEventListener('contextmenu', e => e.preventDefault());
  }

  // ---------- scenes
  const box = $('#scene'); function put(h, cls) { scene = cls || 'on'; hold = holdKey = false; box.className = cls || ''; box.innerHTML = h; box.hidden = false; const b = box.querySelector('button'); if (b) b.focus({ preventScroll: true }); } function done() { scene = null; box.hidden = true; box.innerHTML = ''; }
  function bound() {
    if (!s.bound || scene) return; if (open) show(open); const k = s.bound, K = T.thrall[k]; let ch = 0; put(`<h2>Someone is chained here</h2><button class="stone pull"><i></i><span>Hold to break the chains</span></button>`, 'low');
    pull(box.querySelector('.pull'), 2.4, () => { C.free(s); save(); Sound.play('unchain'); v.flash = 1.4; v.shake = .04; buzz([30, 40, 80]); put(`<h2>${K.name}</h2><p class="l">${K.line}</p><p>${K.job}</p><button class="stone">Dig with me</button>`, 'low'); s.bound = null; heldK = k; box.querySelector('button').onclick = () => { Sound.play('tap'); heldK = null; done(); }; }, dt => { if ((ch -= dt) <= 0) { ch = .24; Sound.play('chain', { g: .9 }); v.gf = 1; v.shake = .008; } });
  }
  let heldK = null;
  const relRow = m => { const k = Object.keys(m); return k.length ? `<div class="haul">${k.map(id => `<div style="--r:${COL[R[id].rarity]}">${icon(id)}×${C.fmt(m[id])}</div>`).join('')}</div>` : ''; };
  let dying = null;
  function die() {
    if (!C.canDie(s) || scene) return; if (open) show(open); const first = s.deaths === 0; s.gap = 0; const keep = wallOf(s.layer); $('#boss').hidden = true; const r = C.die(s); save(); scene = 'dying'; hold = holdKey = false; Sound.duck(.15); Sound.play('death', { vary: 0, g: .95 }); buzz([60, 80, 60, 80, 200]); v.wall = keep; v.prev = null; dying = { t: 0, len: first ? 4.6 : 2.8, r };
    if (first) tell('taken', 'The obelisk takes you.', 4);
  }
  function dead() {
    const r = dying.r; dying = null; v.dim = 0; v.wake = 0; newWall(1, true); v.corpse = null; const b = Object.keys(r.burned).length;
    put(`<h2>Life ${r.life} ended at layer ${r.depth}</h2><div class="big">+${C.fmt(r.gain)}</div><p>${r.gain === 1 ? 'echo' : 'echoes'}. You will hit ${pct(s.echoes * T.death.each)} harder, for good.</p>${b ? `<p>Burned with you:</p>${relRow(r.burned)}` : ''}<button class="stone">Rise</button>`, 'dead'); box.querySelector('button').onclick = () => { Sound.play('rise', { vary: 0 }); Sound.duck(1, 2); done(); v.ga = 1.4; v.glow = [1.2, .7, .3]; $('#hint').classList.remove('on'); };
  }
  function came(g) {
    const h = Math.floor(g.sec / 3600), m = Math.floor(g.sec % 3600 / 60), who = C.KID.filter(k => s.thralls[k]).map(k => T.thrall[k].name).join(' and ').replace(/ and The/, ' and the');
    put(`<h2>You were gone ${h ? h + (h === 1 ? ' hour' : ' hours') : m + (m === 1 ? ' minute' : ' minutes')}</h2><p>${who} broke ${C.fmt(g.layers)} ${g.layers === 1 ? 'layer' : 'layers'} without you${g.capped ? `, then stopped after ${C.awayHours(s)} hours` : ''}.</p><p><b>${C.fmt(g.ash)} ash</b></p>${relRow(g.relics)}<button class="stone">Take it</button>`); box.querySelector('button').onclick = () => { Sound.play('offer'); done(); if (s.bound) bound(); };
  }
  function settings() {
    if (scene) return; Sound.play('tap', { g: .5 }); save(); const app = matchMedia('(display-mode:standalone)').matches || navigator.standalone;
    put(`<h2>Settings</h2><div class="set"><label>Sound<input type="range" min="0" max="1" step=".05" value="${ui.vol}" id="vol"></label>${navigator.vibrate ? `<button class="stone" id="bz">Vibration is ${ui.buzz === false ? 'off' : 'on'}</button>` : ''}<label for="code">Save code. Copy it somewhere safe, or paste one here to load it.<textarea id="code" spellcheck="false" autocapitalize="off" autocomplete="off">${C.pack(s)}</textarea></label><div class="two"><button class="stone" id="cp">Copy code</button><button class="stone" id="ld">Load pasted code</button></div><p id="msg" role="status" style="min-height:1.4em">${saveBad ? 'This browser is not letting the game save. Copy your code before you close it.' : app ? '' : 'Your game saves on this phone by itself. Add it to your Home Screen to keep that save safest.'}</p></div><button class="stone" id="x">Back to the wall</button><button class="quiet" id="er">Erase everything and start over</button>`);
    const msg = t => txt($('#msg'), t); $('#vol').oninput = e => { ui.vol = +e.target.value; Sound.set(ui.vol); saveUi(); }; $('#vol').onchange = () => Sound.play('pick'); $('#x').onclick = () => { Sound.play('tap'); done(); }; if ($('#bz')) $('#bz').onclick = e => { ui.buzz = ui.buzz === false; saveUi(); e.target.textContent = 'Vibration is ' + (ui.buzz ? 'on' : 'off'); buzz(30); };
    $('#cp').onclick = async () => { const c = C.pack(s); $('#code').value = c; try { await navigator.clipboard.writeText(c); msg('Copied.'); } catch (e) { $('#code').select(); let k = false; try { k = document.execCommand('copy'); } catch (_) { } msg(k ? 'Copied.' : 'The code is selected. Copy it from the menu.'); } };
    let arm = null; $('#ld').onclick = () => { const n = C.unpack($('#code').value); if (!n) { arm = null; return msg('That code is not complete. Copy all of it, starting at DO1, and try again.'); } if (arm !== $('#code').value) { arm = $('#code').value; return msg(`This holds life ${n.life}, layer ${n.layer}, ${C.fmt(n.echoes)} echoes. It replaces the game on this phone. Tap load again to go ahead.`); } s = n; s.t = Date.now(); save(); location.reload(); };
    let er = 0; $('#er').onclick = e => { if (!er++) { e.target.textContent = 'Tap again to erase every life, relic and thrall'; return; } lost = true; try { localStorage.removeItem(KEY); localStorage.removeItem(UKEY); } catch (_) { } location.reload(); };
  }
  $('#gear').onclick = settings;

  // ---------- hands
  const wall = $('#wall'); wall.addEventListener('pointerdown', e => { if (scene || !running) return; e.preventDefault(); const r = stage.getBoundingClientRect(); px = [e.clientX - r.left, e.clientY - r.top]; if (!hold && v.rest > .6) v.S = toP(px[0], px[1]); hold = true; try { wall.setPointerCapture(e.pointerId); } catch (_) { } Sound.resume(); });
  wall.addEventListener('pointermove', e => { if (!hold) return; const r = stage.getBoundingClientRect(); px = [Math.min(W, Math.max(0, e.clientX - r.left)), Math.min(HH - 70, Math.max(60, e.clientY - r.top))]; }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) wall.addEventListener(k, () => { hold = false; }); wall.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => { if (!running) return; if (e.key === 'Escape') { if (scene === 'on' && $('#x')) done(); else if (open) show(open); } if ((e.key === ' ' || e.key === 'Enter') && !scene && (document.activeElement === document.body || document.activeElement === wall)) { e.preventDefault(); if (!holdKey) { px = [W * .5, HH * .5 - v.camy * W / 2]; holdKey = true; } } }); addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') holdKey = false; }); addEventListener('blur', () => { hold = holdKey = false; });

  // ---------- time
  let last = 0, acc = 0, skip = 0, saveT = 0, slow = 0, cnt = 0, lvl = 0;
  function awayCheck() { if (!s.t) return; const sec = (Date.now() - s.t) / 1000; if (sec < T.away.min || scene) return; const g = C.away(s, sec); save(); if (g.layers) { v.wall = null; newWall(s.layer, true); v.prev = null; came(g); } if (C.isGuard(s.layer)) { $('#boss').textContent = C.guardian(s.layer); $('#boss').hidden = false; } else $('#boss').hidden = true; }
  function loop(t) {
    requestAnimationFrame(loop); if (!running || document.hidden) { last = t; return; } let dt = (t - last) / 1000; last = t; if (dt > T.away.min && !scene) { awayCheck(); dt = 0; } dt = Math.min(dt, .1); acc += dt;
    const busy = hold || holdKey || v.prev || v.corpse || dying || v.ga > .2 || parts.length > 4; if (!busy && (skip ^= 1)) return; const d = Math.min(acc, .12); acc = 0;
    if (!scene && !lost) { let q = d; while (q > 1e-5) { const h = Math.min(q, .025); q -= h; for (const e of C.step(s, h, hold || holdKey)) on(e); if (s.bound) break; } }
    if (dying) { dying.t += d; const k = dying.t / dying.len; v.wake = ss(0, .55, k) * 1.2; v.dim = 1 - ss(.55, .95, k); v.shake = Math.max(v.shake, .012 * ss(0, .5, k)); if (k >= 1) dead(); } else if (scene !== 'dead') v.dim = Math.min(1, v.dim + d * .8);
    if (heldK) { s.bound = heldK; frame(d); s.bound = null; } else frame(d); if (!dying) hud(); Sound.idle(d); if ((saveT += d) > 5) { saveT = 0; save(); }
    if (busy && !TEST) { slow += dt; if (++cnt === 90) { const a = slow / 90; slow = cnt = 0; if (a > .026 && lvl < 3) { lvl++; Scene.quality([1, .8, .62, .5][lvl], [10, 8, 6, 4][lvl]); size(); } } }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { hold = holdKey = false; if (running) save(); Sound.pause(); } else if (running) { Sound.resume(); awayCheck(); last = performance.now(); } }); addEventListener('pagehide', () => { if (running) save(); });
  box.addEventListener('pointerdown', () => { }); stage.addEventListener('pointerdown', () => { if (dying && s.deaths > 1 && dying.t > .5) dying.t = Math.max(dying.t, dying.len * .8); }, true);
  addEventListener('storage', e => { if (e.key !== KEY || !running || lost) return; lost = true; if (open) show(open); put('<h2>The obelisk is open somewhere else</h2><p>Only one window can dig at a time.</p><button class="stone">Dig here</button>'); box.querySelector('button').onclick = () => location.reload(); });

  // ---------- begin
  v.wall = wallOf(s.layer); const b = $('#begin'), begin = () => {
    Sound.set(ui.vol); Sound.start(V); if (running) return; running = true; last = performance.now(); $('#title').classList.add('off'); setTimeout(() => $('#title').remove(), 1200); requestAnimationFrame(loop); awayCheck(); if (!scene && s.bound) setTimeout(bound, 900);
    if (!scene && C.isGuard(s.layer)) on({ t: 'layer', layer: s.layer, guard: true }); if (!s.swings) setTimeout(() => tell('dig', 'Hold the wall to dig.'), 1100); save();
  };
  $('#last').textContent = s.swings ? `Life ${s.life}, layer ${s.layer}` : 'Dig. Die. Dig deeper.';
  Promise.all([Scene.init(gl, V, p => { b.textContent = `Lighting the lantern, ${Math.round(p * 100)}%`; }), document.fonts ? Promise.all(['16px Meta', '16px Aleg', '700 16px Aleg'].map(f => document.fonts.load(f))) : 0]).then(([ok]) => { size(); b.disabled = false; b.textContent = s.swings ? 'Go back down' : 'Descend'; b.onclick = begin; if (!ok) $('#last').textContent = 'This browser cannot draw the lantern light, so the wall will be dark. Try updating it.'; }).catch(() => { b.disabled = false; b.textContent = 'Try again'; b.onclick = () => location.reload(); $('#last').textContent = 'The way down did not load. Check your connection.'; });
  if (TEST) window.DO = { get s() { return s; }, set s(x) { s = x; v.wall = wallOf(s.layer); v.prev = null; }, v, C, on, die, show, bound, Scene, save, wallOf, get scene() { return scene; }, came, settings, frame };
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
