/* LOTO practice board: no label is covered or crossed by another graphic (wide and tall layouts, power off and on). 2026-12-16 */
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const srv = http.createServer((q, r) => { if (q.url.split('?')[0] !== '/') { r.statusCode = 404; return r.end(); } r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(fs.readFileSync(path.join(__dirname, '../dist/electrical-lab.html'))); });
(async () => {
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const URL = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch();
  let total = 0;
  for (const orient of ['wide', 'tall']) {
    const ctx = await b.newContext({ viewport: { width: 1600, height: 2400 } }); const p = await ctx.newPage();
    await p.addInitScript((o) => localStorage.setItem('ellab.loto.orient', o), orient);
    await p.goto(URL); await p.waitForTimeout(800); await p.click('#tabs .tab[data-v=loto]'); await p.waitForTimeout(600);
    for (const state of ['off', 'on']) {
      if (state === 'on') { await p.evaluate(() => { [...document.querySelectorAll('.pr-task button')].find((x) => /Power up/.test(x.textContent)).click(); }); await p.waitForTimeout(3000); }
      const res = await p.evaluate(() => {
        const svg = document.querySelector('.prsvg'); const st = document.createElement('style'); st.textContent = '.prsvg *{pointer-events:visiblePainted !important}'; document.head.appendChild(st);
        const out = [];
        const shape = (e) => e instanceof SVGGeometryElement && !(e instanceof SVGTextElement);
        const effOp = (e) => { let o = 1; for (let x = e; x && x !== svg; x = x.parentElement) { const s = getComputedStyle(x); o *= +s.opacity; if (s.display === 'none' || s.visibility === 'hidden') return 0; } return o; };
        for (const t of svg.querySelectorAll('text')) {
          if (!t.textContent.trim() || effOp(t) === 0) continue;
          const r = t.getBoundingClientRect(); if (r.width < 2) continue;
          const hits = new Map(); let n = 0;
          for (let i = 1; i < 8; i++) for (let j = 1; j < 4; j++) {
            const x = r.left + r.width * i / 8, y = r.top + r.height * (0.2 + 0.6 * j / 4); n++;
            const els = document.elementsFromPoint(x, y); const ti = els.indexOf(t);
            els.forEach((e, k) => {
              if (e === t || !svg.contains(e) || !shape(e) || effOp(e) < 0.3) return;
              { const c = getComputedStyle(e); const tr = (v) => !v || v === 'none' || v === 'transparent' || /rgba\(.*, 0\)$/.test(v); const fillVis = !tr(c.fill) && +c.fillOpacity > 0.05, strokeVis = !tr(c.stroke) && +c.strokeOpacity > 0.05 && parseFloat(c.strokeWidth) > 0; if (!fillVis && !strokeVis) return; }
              const above = ti < 0 || k < ti; // painted on top of the label
              const cs = getComputedStyle(e), thin = cs.fill === 'none';
              const kind = above ? 'COVERS ' : thin ? 'CROSSES ' : 'UNDER '; { const key = kind + e.tagName + (e.id ? '#' + e.id : '') + (e.parentElement.id ? ' in #' + e.parentElement.id : ''); hits.set(key, (hits.get(key) || 0) + 1); }
            });
          }
          for (const [k, c] of hits) if (!(k.startsWith('UNDER') && c >= n)) out.push(`"${t.textContent.trim()}" ${k} (${c}/${n} points)`);
        }
        return out;
      });
      res.forEach((x) => console.log(`FAIL ${orient}/${state} ` + x)); total += res.length;
    }
    await ctx.close();
  }
  await b.close(); srv.close(); console.log(total ? total + ' FAIL (labels overlapped)' : 'ALL OK'); process.exit(total ? 1 : 0);
})();
