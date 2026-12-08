/* Assistant mic: keeps listening through pauses, shows words, runs after a quiet gap or second tap, hold to talk, friendly errors. Fake SpeechRecognition. */
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(fs.readFileSync(path.join(__dirname, '../dist/electrical-lab.html'))); });
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
(async () => {
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const URL = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch();
  for (const [name, vp, mob] of [['laptop', { width: 1366, height: 768 }, false], ['phone', { width: 390, height: 800 }, true]]) {
    const ctx = await b.newContext({ viewport: vp, isMobile: mob, hasTouch: mob });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => {
      class F { constructor() { this.res = []; } start() { if (F.a) throw new Error('busy'); F.a = this; this.ended = false; setTimeout(() => this.onstart && this.onstart(), 5); }
        stop() { this._e(40); } abort() { this._e(0); } _e(d) { if (this.ended) return; this.ended = true; setTimeout(() => { if (F.a === this) F.a = null; this.onend && this.onend(); }, d); }
        say(w) { this.res.push(w); this.onresult({ results: this.res.map((x) => [{ transcript: x }]) }); } }
      window.SpeechRecognition = window.webkitSpeechRecognition = F; window.F = F; localStorage.setItem('ellab.lang', 'en');
      window.__ran = []; });
    await p.goto(URL); await p.waitForTimeout(500);
    await p.evaluate(() => { EL.bench.openPane('assist'); const A = EL.ui.assist; const run = A && A.run; if (A && run) A.run = (t) => { window.__ran.push(t); }; });
    await p.waitForTimeout(300);
    const hooked = await p.evaluate(() => !!EL.ui.assist);
    const mic = p.locator('#pane-assist .micbtn'); ok(await mic.count() === 1, name + ' mic present');
    await mic.scrollIntoViewIfNeeded();
    const press = async (ms) => { const bb = await mic.boundingBox(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); };
    const on = () => p.evaluate(() => !!F.a); const val = () => p.inputValue('#pane-assist input[type=text]');
    await press(60); await p.waitForTimeout(100); ok(await on(), name + ' tap starts');
    await p.evaluate(() => F.a.say('build')); await p.waitForTimeout(50); ok((await val()) === 'build', name + ' words shown live');
    await p.evaluate(() => F.a._e(0)); await p.waitForTimeout(200); ok(await on(), name + ' keeps listening after a pause');
    await p.evaluate(() => F.a.say('dol starter')); await p.waitForTimeout(50); ok((await val()) === 'build dol starter', name + ' words kept across pause: ' + await val());
    await p.waitForTimeout(2900); ok(!(await on()), name + ' runs after 2.5 s quiet');
    const ran = await p.evaluate(() => window.__ran.slice()); ok(hooked, name + ' hook'); if (hooked) ok(ran[ran.length - 1] === 'build dol starter', name + ' command run: ' + JSON.stringify(ran));
    // tap again sends at once
    await press(60); await p.waitForTimeout(100); await p.evaluate(() => F.a.say('check my circuit')); await press(60); await p.waitForTimeout(300);
    ok(!(await on()), name + ' second tap stops'); ok((await p.evaluate(() => window.__ran.slice(-1)[0])) === 'check my circuit', name + ' second tap runs the command');
    // hold
    const bb = await mic.boundingBox(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.waitForTimeout(100);
    ok(await on(), name + ' hold starts on press'); await p.waitForTimeout(600); await p.evaluate(() => F.a.say('star delta')); await p.waitForTimeout(3000);
    ok(await on(), name + ' hold: no auto-run while held'); await p.mouse.up(); await p.waitForTimeout(900); ok(!(await on()), name + ' hold: stops after release');
    // permission error: friendly toast, no raw code
    await press(60); await p.waitForTimeout(100); await p.evaluate(() => { const a = F.a; a.onerror({ error: 'not-allowed' }); }); await p.waitForTimeout(200);
    const tt = await p.evaluate(() => document.body.innerText); ok(!/Voice error/.test(tt) && /Allow the microphone/.test(tt), name + ' friendly permission message');
    ok(!(await on()), name + ' stopped after permission error');
    ok(errs.length === 0, name + ' page errors ' + errs.join('|'));
    await ctx.close();
  }
  await b.close(); srv.close();
  console.log(bad ? 'ui_voice: ' + bad + ' FAILED' : 'ui_voice: ALL PASSED'); process.exit(bad ? 1 : 0);
})();
