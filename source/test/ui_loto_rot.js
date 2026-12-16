/* LOTO practice board: layout option Auto / Wide / Tall (button + floating button), persisted, no page overflow, no errors. */
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const http = require('http'), fs = require('fs'), path = require('path');
/* served over http: localStorage on file:// is not reliable across reloads in headless Chromium */
const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(fs.readFileSync(path.join(__dirname, '../dist/electrical-lab.html'))); });
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
(async () => {
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const URL = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch();
  for (const [name, vp, mob, autoCompact] of [['laptop', { width: 1366, height: 768 }, false, false], ['phone', { width: 390, height: 800 }, true, true]]) {
    for (const lang of ['en', 'ar']) {
      const ctx = await b.newContext({ viewport: vp, isMobile: mob, hasTouch: mob });
      const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
      await p.addInitScript((l) => { try { if (!localStorage.getItem('ellab.lang')) localStorage.setItem('ellab.lang', l); } catch (e) {} }, lang);
      await p.goto(URL); await p.waitForTimeout(400);
      await p.click('#tabs .tab[data-v=loto]'); await p.waitForTimeout(400);
      const st = () => p.evaluate(() => ({ o: EL.lotoPractice.orient, compact: !!document.querySelector('.pr-wrap.compact'), btn: document.querySelector('#prRot').textContent, over: document.documentElement.scrollWidth > innerWidth + 1, bw: document.querySelector('.pr-board').getBoundingClientRect().width }));
      let s = await st(); const tag = name + '/' + lang;
      ok(s.o === 'auto' && s.compact === autoCompact && !s.over, tag + ' auto default ' + JSON.stringify(s));
      await p.click('.pr-rotfab'); await p.waitForTimeout(250); s = await st();
      ok(s.o === 'wide' && !s.compact && !s.over, tag + ' wide ' + JSON.stringify(s));
      await p.evaluate(() => document.querySelector('#prRot').click()); await p.waitForTimeout(250); s = await st();
      ok(s.o === 'tall' && s.compact && !s.over && s.bw <= (name === 'laptop' ? 560 : 400), tag + ' tall ' + JSON.stringify(s));
      /* tall: on a phone the board sits above the task panel; on a laptop/tablet the tall board fits the height with the panel beside it */
      { const y = await p.evaluate(() => { const b = document.querySelector('.pr-board').getBoundingClientRect(), t = document.querySelector('.pr-task').getBoundingClientRect(); return [b.top, t.top, b.right, b.left, t.left, t.right]; });
        ok(name === 'phone' ? y[0] < y[1] : (y[2] <= y[4] + 1 || y[5] <= y[3] + 1), tag + ' tall: board placed ' + y); }
      await p.reload(); await p.waitForTimeout(400); await p.click('#tabs .tab[data-v=loto]'); await p.waitForTimeout(300);
      s = await st(); ok(s.o === 'tall', tag + ' persists after reload ' + JSON.stringify(s));
      await p.click('.pr-rotfab'); await p.waitForTimeout(250); s = await st(); ok(s.o === 'auto', tag + ' back to auto ' + JSON.stringify(s));
      ok(errs.length === 0, tag + ' page errors ' + errs.join('|'));
      await ctx.close();
    }
  }
  await b.close(); srv.close(); console.log(bad ? bad + ' FAIL' : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
