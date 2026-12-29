/* Cairo Digital Plant suite bar (src/vendor/suite-bar.js, same file in every site app): the one place for language and version.
   Wired to the lab's own language system (EL.lang / ui.setLang, key ellab.lang) and build stamp (EL.BUILD = version.json "build"). */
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
    /* the offline single file (company laptop) opens the live portal */
    home: g.location && g.location.protocol === 'file:' ? 'https://momenfouad93.github.io/Work-Log2/plant/' : '/Work-Log2/plant/',
  };
  /* is the bar's language menu open? (the update check waits while it is) */
  ui.suiteMenuOpen = () => { try { const s = g.SuiteBar && g.SuiteBar.el; return !!(s && s.shadowRoot && s.shadowRoot.querySelector('.menu.on')); } catch (e) { return false; } };
})(typeof window !== 'undefined' ? window : globalThis);
