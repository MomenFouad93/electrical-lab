/* The maker's mark: a small handwritten M.F in the free part of the top bar (every screen) and the copyright line
   (home screen under the settings, menu of all sections, guide). The bar itself is the shared suite-bar.js, so the mark is laid over its gap. */
(function (g) {
  const EL = g.EL, ui = EL.ui, h = EL.h, SG = (EL.sign = {});
  SG.svg = () => '<svg viewBox="0 0 118 42" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><path pathLength="100" d="M4 33C9 22 15 11 21 5C20 14 19 22 20 29C26 19 33 10 40 4C37 14 35 24 37 31C38 34 42 32 45 28"/><path pathLength="100" d="M84 7C79 15 75 24 70 33C67 39 60 41 56 37"/><path pathLength="100" d="M66 12C70 6 90 7 116 3"/><path pathLength="100" d="M69 22C78 19 88 20 98 17"/></g><circle cx="53" cy="31" r="2.6" fill="#F55B41"/></svg>';
  SG.line = () => h('p', { class: 'sg-line' }, h('span', { class: 'sg-mini', html: SG.svg() }), h('span', { text: ui.T(['Designed and developed by Momen Fouad', 'تصميم وتطوير مؤمن فؤاد']) }), h('span', { text: ui.T(['© 2026 Momen Fouad. All rights reserved.', '© 2026 مؤمن فؤاد. كل الحقوق محفوظة.']) }));
  let el = null;
  SG.place = function () {
    const bar = document.getElementById('suite-bar'), r = bar && (bar.shadowRoot || bar), a = r && r.querySelector('.app'), b = r && r.querySelector('.lang'); if (!a || !b || !el) return;
    const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(), rtl = p.left > q.left, lo = rtl ? q.right : p.right, hi = rtl ? p.left : q.left, gap = hi - lo, w = Math.min(58, Math.max(40, Math.floor(gap - 10))); // the bar's own gap, both directions
    el.hidden = gap < w + 6; if (el.hidden) return; el.style.width = w + 'px'; el.style.height = Math.round(w * .36) + 'px';
    const x = gap < 220 ? lo + (gap - w) / 2 : rtl ? lo + 16 : hi - w - 16; el.style.left = Math.round(x) + 'px'; el.style.top = Math.round(q.top + q.height / 2 - w * .18) + 'px';
  };
  g.addEventListener('DOMContentLoaded', () => {
    el = h('div', { class: 'sg-mark', role: 'img', 'aria-label': 'M.F, Momen Fouad', html: SG.svg() }); document.body.append(el);
    const go = () => requestAnimationFrame(SG.place); go(); setTimeout(go, 400); g.addEventListener('resize', go); g.addEventListener('load', go); ui.onRefresh(() => { go(); setTimeout(go, 120); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
  });
})(typeof window !== 'undefined' ? window : globalThis);
