/* Updates: the installed app checks version.json when it opens and when it comes back to the screen.
   A newer build shows a bar with "Update now". The service worker loads the page network-first,
   so a reload always brings the newest version while there is internet. */
(function (g) {
  const EL = g.EL, h = EL.h, ui = EL.ui, T = ui.T;
  EL.BUILD = EL.BUILD || 'dev';
  const web = () => /^https?:$/.test(location.protocol);
  let shown = false, lastCheck = 0, reg = null, lastInput = Date.now();
  /* idle = no tap or key for 90 s, no field being typed in, no dialog open: then a new version may reload the page by itself */
  const idle = () => {
    const a = document.activeElement;
    if (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) return false;
    if (document.querySelector('.modal, .lmenu') || (ui.suiteMenuOpen && ui.suiteMenuOpen())) return false;
    return Date.now() - lastInput > 90000;
  };
  const GUARD = 'ellab.updTry'; // sessionStorage: one automatic reload per new build, so a stale server never loops
  function reloadFor(build) {
    try { if (sessionStorage.getItem(GUARD) === build) return false; sessionStorage.setItem(GUARD, build); } catch (e) { return false; }
    try { EL.bench && EL.bench.save && EL.bench.save(); } catch (e) {}
    location.reload(); return true;
  }
  function newer(v) {
    if (reg) { try { reg.update(); } catch (e) {} }
    if (idle() && reloadFor(v.build)) return;
    bar(v); // stays until the user taps it, or until the app is opened again while idle
  }
  function check(force) {
    if (!web()) return Promise.resolve('off');
    const now = Date.now();
    if (!force && now - lastCheck < 60000) return Promise.resolve('same');
    lastCheck = now;
    return fetch('version.json?t=' + now, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((v) => { if (v && typeof v.build === 'string' && v.build !== EL.BUILD && v.build > EL.BUILD) { newer(v); return 'new'; } return v && v.build ? 'same' : 'off'; })
      .catch(() => 'off');
  }
  function bar(v) {
    if (shown && document.querySelector('.upd-bar')) return;
    shown = true;
    const note = typeof v.note === 'string' ? v.note.replace(/[<>]/g, '').slice(0, 160) : '';
    const b = h('div', { class: 'upd-bar', role: 'status' },
      h('div', null, h('b', { text: T(['A new version is ready', 'فيه نسخة جديدة جاهزة']) }), note ? h('div', { class: 'mute sm', text: note }) : null),
      h('div', { class: 'row' },
        h('button', { class: 'btn', onclick: () => { b.remove(); }, text: T(['Later', 'بعدين']) }),
        h('button', { class: 'btn pri', onclick: () => { try { sessionStorage.setItem(GUARD, v.build); } catch (e) {} try { EL.bench && EL.bench.save && EL.bench.save(); } catch (e) {} location.reload(); }, text: T(['Update now', 'حدّث دلوقتي']) })));
    document.body.appendChild(b);
  }
  EL.checkUpdate = check;
  g.addEventListener('DOMContentLoaded', () => {
    const brand = document.querySelector('.brand');
    if (brand) brand.title = 'Version ' + EL.BUILD;
    if (!web()) return;
    for (const ev of ['pointerdown', 'keydown', 'wheel']) g.addEventListener(ev, () => { lastInput = Date.now(); }, { capture: true, passive: true });
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => { reg = r; try { r.update(); } catch (e) {} setInterval(() => { try { r.update(); } catch (e) {} }, 20 * 60 * 1000); }).catch(() => {});
      /* a new service worker took over: ask version.json whether the page itself is old (the first install also fires this, so never reload blindly) */
      navigator.serviceWorker.addEventListener('controllerchange', () => check(true));
    }
    setTimeout(() => check(true), 3000);
    setInterval(() => check(true), 20 * 60 * 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
    g.addEventListener('focus', () => check());
    g.addEventListener('online', () => check(true));
  });
})(typeof window !== 'undefined' ? window : globalThis);
