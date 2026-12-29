/* The phone's Back button goes up one level inside the app instead of leaving it:
   open dialog or sheet -> equipment panel -> topic -> branch -> learning box -> home (or the bench when the app starts there). One spare history entry is enough. */
(function (g) {
  const EL = g.EL, ui = EL.ui, $ = ui.$, NV = (EL.nav = {}); let armed = false, skip = false, ready = false;
  const top = () => (EL.hub.startOn() === 'bench' ? 'bench' : 'hub');
  function atRoot() { if ($('.prt') || $('.modal')) return false; const v = ui.view(); if (v !== top()) return false; if (v === 'hub') { const s = EL.hub.state(); return !s.box && !s.branch && !s.case && !s.tool; } return true; }
  function up() {
    const p = $('.prt'); if (p) { $('[data-close]', p).click(); return; }
    const m = [...document.querySelectorAll('.modal')].pop(); if (m) { m.remove(); return; }
    const v = ui.view(), S = EL.learnUI.state();
    if (v === 'learn' && S.id) { if (S.tab === 'map' && S.item && g.innerWidth <= 900) { $('.ln-x').click(); return; } EL.hub.open(EL.learn.map[S.id].branch); return; }
    if (v === 'hub') { EL.hub.up(); return; }
    if (v !== top()) { if (top() === 'hub') ui.show('hub'); else ui.show('bench'); } // the hub still remembers the box the place was opened from
  }
  NV.sync = function () {
    if (!ready || skip) return; const root = atRoot();
    try { if (!root && !armed) { history.pushState({ lab: 1 }, ''); armed = true; } else if (root && armed) { armed = false; skip = true; history.back(); setTimeout(() => { if (skip) { skip = false; NV.sync(); } }, 400); } } catch (e) {}
  };
  NV.init = function () {
    ready = true;
    g.addEventListener('popstate', () => { if (skip) { skip = false; NV.sync(); return; } if (!armed) return; armed = false; up(); NV.sync(); });
    new MutationObserver(() => NV.sync()).observe(document.body, { childList: true }); // dialogs and printed sheets are children of the body
    NV.sync();
  };
})(typeof window !== 'undefined' ? window : globalThis);
