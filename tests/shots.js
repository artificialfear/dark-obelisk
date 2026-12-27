// screenshots at phone size:  node tests/shots.js outdir
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = process.argv[2] || '/tmp/shots', only = process.argv[3]; fs.mkdirSync(out, { recursive: true });
const M = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', mp3: 'audio/mpeg', woff2: 'font/woff2', webmanifest: 'application/json', jpg: 'image/jpeg' };
const srv = http.createServer((q, r) => { let f = decodeURIComponent(q.url.split('?')[0]); if (f === '/') f = '/index.html'; fs.readFile(root + f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || 'text/plain' }); r.end(b); }); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/#test`;
  const br = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }); const cx = await br.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }); const p = await cx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.stack)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await p.goto(url); await p.waitForFunction(() => !document.querySelector('#begin').disabled, null, { timeout: 60000 }).catch(e => { console.log(errs); throw e; }); const shot = n => p.screenshot({ path: `${out}/${n}.png` });
  const want = n => !only || only.split(',').includes(n); if (want('title')) await shot('title'); await p.evaluate(() => document.querySelector('#begin').click()); await p.waitForTimeout(1600);
  const set = async (f, a) => { await p.evaluate(f, a); await p.waitForTimeout(1500); };
  const hold = async (n, x, y, ms, f) => { if (!want(n)) return; if (f) await set(f); await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(ms); await shot(n); await p.mouse.up(); };
  if (want('start')) await shot('start'); await hold('dig', 235, 330, 5000);
  await hold('cracked', 160, 360, 900, () => { DO.s.layer = 21; DO.s.hp = Core.hpOf(21) * .16; DO.v.wall = DO.wallOf(21); DO.s.swings = 99; DO.s.lv.edge = 6; });
  await hold('gaoler', 230, 380, 2500, () => { DO.s.layer = 25; DO.s.thralls.digger = 1; DO.s.hp = Core.hpOf(25) * .6; DO.v.wall = DO.wallOf(25); DO.s.lv.edge = 30; DO.on({ t: 'layer', layer: 25, guard: true }); });
  await hold('warden', 170, 400, 2500, () => { DO.s.layer = 50; DO.s.thralls = { digger: 1, knight: 1 }; DO.s.hp = Core.hpOf(50) * .3; DO.v.wall = DO.wallOf(50); DO.s.lv.edge = 60; DO.on({ t: 'layer', layer: 50, guard: true }); });
  if (want('bound')) { await set(() => { DO.s.thralls = {}; DO.s.layer = 11; DO.s.bound = 'digger'; DO.v.wall = DO.wallOf(11); document.querySelector('#boss').hidden = true; DO.bound(); }); await shot('bound'); await p.locator('.pull').hover(); await p.mouse.down(); await p.waitForTimeout(6000); await p.mouse.up(); await shot('freed'); await p.evaluate(() => document.querySelector('#scene .stone').click()); }
  await p.evaluate(() => { document.querySelector('#boss').hidden = true; DO.s.bound = null; DO.s.layer = 33; DO.s.hp = Core.hpOf(33); DO.v.wall = DO.wallOf(33); DO.s.thralls = { digger: 1 }; DO.s.ash = 41000; DO.s.lv = { edge: 34, digger: 21, knight: 0, grip: 3, omen: 2 }; DO.s.seen = { nail: 1, coin: 1, shackle: 1, tooth: 1, idol: 1 }; DO.s.relics = { nail: 14, coin: 6, shackle: 3, tooth: 1, idol: 2 }; });
  for (const [n, k] of [['offer', 'offer'], ['relic', 'relic'], ['thrall', 'thrall'], ['death', 'death']]) if (want(n)) { await set(k => { DO.show(k); if (k === 'relic') document.querySelector('[data-r=nail]').click(); }, k); await shot(n); await p.evaluate(k => DO.show(k), k); }
  if (want('drop')) { await set(() => { DO.C.give(DO.s, 'tooth', []); DO.on({ t: 'relic', id: 'idol', n: 1, first: true }); DO.on({ t: 'relic', id: 'nail', n: 15 }); }); await shot('drop'); }
  if (want('settings')) { await set(() => DO.settings()); await shot('settings'); await p.evaluate(() => document.querySelector('#x').click()); }
  if (want('dead')) { await set(() => DO.die()); await shot('dying'); await p.waitForFunction(() => DO.scene === 'dead', null, { timeout: 60000 }); await p.waitForTimeout(1200); await shot('dead'); await p.evaluate(() => document.querySelector('#scene .stone').click()); await p.waitForTimeout(500); }
  if (want('away')) { await set(() => DO.came({ sec: 28800, layers: 14, ash: 48200, relics: { nail: 2, candle: 1 } })); await shot('away'); }
  console.log(errs.length ? 'ERRORS\n' + [...new Set(errs)].join('\n') : 'no errors'); await br.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
