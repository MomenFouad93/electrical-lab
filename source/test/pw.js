/* Playwright for every UI test. The app opens on the Lab Hub; the older suites were written for a start on the bench,
   so the wrapper stores the user's own setting ellab.start = bench. A test of the hub calls require('./pw').hub() first. */
const pw = require('/opt/npm-tools/node_modules/playwright'); let start = 'bench';
const INIT = (v) => { try { if (!localStorage.getItem('ellab.start')) localStorage.setItem('ellab.start', v); } catch (e) {} };
function wrapCtx(c) { if (start === 'bench') c.addInitScript(INIT, 'bench'); return c; }
function wrapBrowser(b) { const nc = b.newContext.bind(b), np = b.newPage.bind(b); b.newContext = async (o) => { const c = await nc(o); await wrapCtx(c); return c; }; b.newPage = async (o) => { const p = await np(o); if (start === 'bench') await p.addInitScript(INIT, 'bench'); return p; }; return b; }
const wrapType = (t) => new Proxy(t, { get(o, k) { if (k === 'launch') return async (a) => wrapBrowser(await o.launch(a)); if (k === 'launchPersistentContext') return async (d, a) => wrapCtx(await o.launchPersistentContext(d, a)); const v = o[k]; return typeof v === 'function' ? v.bind(o) : v; } });
module.exports = { chromium: wrapType(pw.chromium), webkit: wrapType(pw.webkit), firefox: wrapType(pw.firefox), devices: pw.devices, hub() { start = 'hub'; return module.exports; } };
