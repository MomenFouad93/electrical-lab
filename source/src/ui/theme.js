/* Light / dark choice: localStorage ellab.theme. Runs before the first drawing. */
(function (g) {
  const EL = g.EL, d = document.documentElement; let t = 'light'; try { if (localStorage.getItem('ellab.theme') === 'dark') t = 'dark'; } catch (e) {}
  EL.theme = { get: () => t, set(v) { t = v === 'dark' ? 'dark' : 'light'; d.dataset.theme = t; try { localStorage.setItem('ellab.theme', t); } catch (e) {} } };
  d.dataset.theme = t;
})(window);
