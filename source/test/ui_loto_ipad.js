/* LOTO practice board on tablets: 6 rotations (setViewportSize + orientationchange) with touch; after each: tall/wide layout, no overflow, no zoom, board fits, tap a switch, touch-drag a tag from the kit; rotation in the middle of a drag.
   node test/ui_loto_ipad.js ["iPad Pro 11"] [en|ar|...]   (2026-12-16) */
const { chromium, devices } = require('/opt/npm-tools/node_modules/playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const srv = http.createServer((q, r) => { if (q.url.split('?')[0] !== '/') { r.statusCode = 404; return r.end(); } r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(fs.readFileSync(path.join(__dirname, '../dist/electrical-lab.html'))); });
const OUT = '/tmp/claude-0/shots/loto_ipad'; fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
(async () => {
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const URL = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch();
  const devName = process.argv[2] || 'iPad Pro 11', lang = process.argv[3] || 'en';
  const d = devices[devName];
  const ctx = await b.newContext({ ...d });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/accounts.google|ERR_TUNNEL|net::|Failed to load resource|ServiceWorker|sw\.js|version\.json|bad HTTP response/i.test(m.text())) errs.push('console: ' + m.text()); });
  await p.addInitScript((l) => { try { localStorage.setItem('ellab.lang', l); localStorage.removeItem('ellab.loto.orient'); } catch (e) {} }, lang);
  await p.goto(URL); await p.waitForTimeout(800);
  await p.tap('#tabs .tab[data-v=loto]'); await p.waitForTimeout(500);
  const cdp = await ctx.newCDPSession(p);
  const touchDrag = async (x0, y0, x1, y1, steps = 12) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
    for (let i = 1; i <= steps; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * i / steps, y: y0 + (y1 - y0) * i / steps }] }); await p.waitForTimeout(16); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const pt = (id) => p.evaluate((id) => { const svg = document.querySelector('.prsvg'), q = EL.lotoPrArt.PT[id], m = svg.getScreenCTM(); const s = svg.createSVGPoint(); s.x = q.x; s.y = q.y; const r = s.matrixTransform(m); return { x: r.x, y: r.y }; }, id);
  const st = () => p.evaluate(() => {
    const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, w: b.width, h: b.height, b: b.bottom, r: b.right }; };
    const sc = document.querySelector('#v-loto .scroll');
    const vis = (s) => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0; };
    return { vw: innerWidth, vh: innerHeight, docOver: document.documentElement.scrollWidth > innerWidth + 1, scOver: sc.scrollWidth > sc.clientWidth + 1, compact: !!document.querySelector('.pr-wrap.compact'), port: EL.lotoPractice.portrait, board: r('.pr-board'), task: r('.pr-task'), side: r('.pr-side'), dockVis: vis('.pr-dock'), kitVis: vis('.pr-side .pr-kit'), scale: visualViewport.scale, ghosts: document.querySelectorAll('.pr-ghost').length, q1: document.querySelector('#q1k').getAttribute('transform'), lkq1: document.querySelector('#lk_q1').innerHTML.length, lkA: document.querySelector('#lk_mccbA').innerHTML.length, dir: document.documentElement.dir };
  });
  const sizes = [];
  const P = { width: d.viewport.width, height: d.viewport.height }, Lz = { width: d.viewport.height, height: d.viewport.width };
  for (let i = 0; i < 6; i++) sizes.push(i % 2 ? P : Lz);
  let s = await st();
  ok(s.compact && !s.docOver && !s.scOver, 'start portrait ' + JSON.stringify(s));
  await p.screenshot({ path: OUT + `/${lang}_0_portrait.png` });
  let i = 0;
  for (const sz of sizes) {
    i++;
    const portrait = sz.height > sz.width;
    await p.setViewportSize(sz);
    await p.evaluate(() => { window.dispatchEvent(new Event('orientationchange')); });
    await p.evaluate(() => { document.querySelector('#v-loto .scroll').scrollTop = 0; }); await p.waitForTimeout(700);
    s = await st(); const tag = `#${i} ${sz.width}x${sz.height}`;
    ok(s.compact === portrait && s.port === portrait, tag + ' layout ' + s.compact);
    ok(!s.docOver && !s.scOver, tag + ' overflow');
    ok(s.scale === 1, tag + ' zoom ' + s.scale);
    ok((sz.width < 640 && portrait) || (s.board.b <= s.vh + 1 && s.board.t >= 0), tag + ' board fits height ' + JSON.stringify(s.board) + ' vh ' + s.vh);
    ok(s.board.l >= -1 && s.board.r <= s.vw + 1, tag + ' board fits width');
    ok(sz.width < 640 || sz.height < 700 ? (s.kitVis || s.dockVis) : (s.kitVis && !s.dockVis), tag + ' kit beside, no dock');
    ok(s.ghosts === 0, tag + ' ghosts');
    if (lang === 'ar') ok(s.dir === 'rtl', tag + ' rtl');
    // tap Q1 toggles
    const q1a = s.q1; const q = await pt('q1'); await p.touchscreen.tap(q.x, q.y); await p.waitForTimeout(250);
    s = await st(); ok(s.q1 !== q1a, tag + ' tap Q1 toggles ' + q1a + ' -> ' + s.q1);
    // drag the DANGER tag (or the key, if a tag is there) from the side kit onto MCCB A (touch)
    if ((await p.evaluate(() => document.querySelector('#mAs').textContent)) === 'ON') { const m = await pt('mccbA'); await p.touchscreen.tap(m.x, m.y); await p.waitForTimeout(250); }
    s = await st(); const lk0 = s.lkA, k = lk0 ? 'key' : 'tag';
    const kb = await p.evaluate((k) => { const e = document.querySelector('.pr-side .pr-kit .pr-k[data-k="' + k + '"]'); e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, k);
    const tgt = await pt('mccbA');
    if (tgt.y > 0 && tgt.y < sz.height) await touchDrag(kb.x, kb.y, tgt.x, tgt.y);
    else { console.log(tag + ' (short screen: kit and MCCB A not on screen together, tap-to-pick instead)'); await p.touchscreen.tap(kb.x, kb.y); await p.waitForTimeout(150); await p.evaluate(() => document.querySelector('.pr-board').scrollIntoView({ block: 'start' })); const t2 = await pt('mccbA'); await p.touchscreen.tap(t2.x, t2.y); await p.waitForTimeout(150); const kb2 = await p.evaluate((k) => { const e = document.querySelector('.pr-side .pr-kit .pr-k[data-k="' + k + '"]'); return e.classList.contains('on'); }, k); if (kb2) await p.evaluate((k) => document.querySelector('.pr-side .pr-kit .pr-k[data-k="' + k + '"]').click(), k); }
    await p.waitForTimeout(300);
    s = await st(); ok(s.lkA !== lk0, tag + ' touch drag ' + k + ' onto MCCB A (' + lk0 + '->' + s.lkA + ')');
    // tap the kit item then tap the board (tap-to-fit)
    await p.screenshot({ path: OUT + `/${lang}_${i}_${sz.width}x${sz.height}.png` });
  }
  // rotation in the middle of a drag
  const kb = await p.evaluate(() => { const e = document.querySelector('.pr-side .pr-kit .pr-k[data-k]'); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: kb.x, y: kb.y }] });
  for (let k = 1; k < 6; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: kb.x - k * 30, y: kb.y + k * 10 }] });
  await p.setViewportSize(Lz); await p.evaluate(() => window.dispatchEvent(new Event('orientationchange'))); await p.waitForTimeout(700);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }).catch(() => {});
  await p.waitForTimeout(200); s = await st(); ok(s.ghosts === 0, 'mid-drag rotation leaves no ghost');
  ok(errs.length === 0, 'errors: ' + errs.join(' | '));
  await b.close(); srv.close(); console.log(devName, lang, bad ? bad + ' FAIL' : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
