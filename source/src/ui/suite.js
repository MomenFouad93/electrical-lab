/* Settings of the top bar (ui/topbar.js): app name, languages (EL.lang / ui.setLang, key ellab.lang) and what a tap on the name does. */
(function (g) {
  const EL = g.EL, ui = EL.ui;
  const app = {};
  for (const l of EL.langs) app[l.c] = l.c === 'ar' ? 'هاب الكهرباء والميكانيكا' : EL.tx('Electrical & Mechanical Hub', l.c);
  if (g.innerWidth <= 480) for (const l of EL.langs) if (l.c !== 'zh') app[l.c] = l.c === 'ar' ? 'هاب الهندسة' : 'E&M Hub'; // the full name is cut on phones
  g.SUITE = {
    app,
    version: () => '', // the number moved to the settings; its place in the bar holds the M.F mark (ui/sign.js)
    langs: EL.langs.map((l) => l.c),
    getLang: () => EL.lang || 'en',
    setLang: (c) => ui.setLang(c),
    home: () => { if (EL.hub) EL.hub.home(); },
  };
  /* is the bar's language menu open? (the update check waits while it is) */
  ui.suiteMenuOpen = () => { try { const s = g.SuiteBar && g.SuiteBar.el; return !!(s && s.shadowRoot && s.shadowRoot.querySelector('.menu.on')); } catch (e) { return false; } };
})(typeof window !== 'undefined' ? window : globalThis);
