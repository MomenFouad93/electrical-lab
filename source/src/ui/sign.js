/* The maker's mark: a small handwritten M.F at the end of the top bar on every screen (style_sign.css keeps that place free),
   and the settings dialog (language, look, start screen, version), the only place with the copyright line. The line is English in every language. */
(function (g) {
  const EL = g.EL, ui = EL.ui, h = EL.h, T = ui.T, SG = (EL.sign = {});
  SG.svg = () => '<svg viewBox="0 0 118 42" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><path pathLength="100" d="M4 33C9 22 15 11 21 5C20 14 19 22 20 29C26 19 33 10 40 4C37 14 35 24 37 31C38 34 42 32 45 28"/><path pathLength="100" d="M84 7C79 15 75 24 70 33C67 39 60 41 56 37"/><path pathLength="100" d="M66 12C70 6 90 7 116 3"/><path pathLength="100" d="M69 22C78 19 88 20 98 17"/></g><circle cx="53" cy="31" r="2.6" fill="#F55B41"/></svg>';
  g.addEventListener('DOMContentLoaded', () => document.body.append(h('div', { class: 'sg-mark', role: 'img', 'aria-label': 'M.F, Momen Fouad', html: SG.svg() })));
  let box = null;
  ui.settings = function () {
    if (box) box.remove();
    const row = (t, el) => h('label', { class: 'st-row' }, h('span', { text: T(t) }), el), sel = (id, v, list, fn) => h('select', { id, onchange: (e) => fn(e.target.value) }, list.map(([k, n]) => h('option', { value: k, selected: k === v ? true : null, text: n })));
    const msg = h('p', { class: 'st-msg', role: 'status' });
    box = ui.modal([h('h3', { text: T(['Settings', 'الإعدادات']) }),
      row(['Language', 'اللغة'], sel('stLang', EL.lang, EL.langs.map((l) => [l.c, l.n]), (v) => { ui.setLang(v); ui.settings(); })),
      row(['Look', 'المظهر'], sel('stTheme', EL.theme.get(), [['light', T(['Light', 'فاتح'])], ['dark', T(['Dark', 'داكن'])]], (v) => EL.theme.set(v))),
      row(['Open the app on', 'افتح التطبيق على'], sel('stStart', EL.hub.startOn(), [['hub', T(['Home', 'الرئيسية'])], ['bench', T(['My bench', 'المعمل بتاعي'])]], (v) => { try { localStorage.setItem('ellab.start', v); } catch (e) {} })),
      h('div', { class: 'st-row' }, h('span', { text: T(['Version', 'النسخة']) }), h('b', { class: 'ltr', id: 'stVer', text: EL.BUILD || 'dev' })),
      h('button', { class: 'btn', type: 'button', id: 'stCheck', onclick: () => { msg.textContent = '...'; Promise.resolve(EL.checkUpdate(true)).then((r) => { msg.textContent = r === 'same' ? T(['You have the latest version.', 'عندك آخر نسخة.']) : r === 'new' ? T(['A new version is ready', 'فيه نسخة جديدة جاهزة']) : T(['Could not check. Connect to the internet and try again.', 'ماقدرتش أشوف. اتصل بالنت وجرّب تاني.']); }); }, text: T(['Check for updates', 'شوف لو فيه تحديث']) }), msg,
      h('div', { class: 'sg-line', dir: 'ltr', lang: 'en' }, h('span', { class: 'sg-mini', html: SG.svg() }), h('p', {}, h('span', { text: 'Designed and developed by Momen Fouad' }), h('span', { text: '© 2026 Momen Fouad. All rights reserved.' })))]);
    box.classList.add('st-modal');
  };
})(typeof window !== 'undefined' ? window : globalThis);
