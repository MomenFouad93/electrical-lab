/* Learning tab: topic page = equipment map (tap to learn), walk with the medium step by step, operate modes, reference tables, tests.
   Data: EL.learn topics (tools/LEARN_FORMAT.md). Entry: EL.learnUI.open(topicId, tab, sub). */
(function (g) {
  const EL = g.EL, LN = EL.learn, ui = EL.ui, h = EL.h, $ = ui.$, T = ui.T;
  const LU = (EL.learnUI = {});
  let root, st = { id: null, tab: 'map', item: null, step: 0, mode: null, ms: 0, opts: {} }, tm = null, lay = null, quiz = null;
  const topic = () => LN.map[st.id];
  const optsOf = (t) => { const o = (st.opts[t.id] = st.opts[t.id] || {}), d = LN.defaults(t); for (const k in d) if (!(k in o)) o[k] = d[k]; return o; }; // always the same object
  const val = (v) => LN.val(v, optsOf(topic()));
  const TV = (v) => { const x = val(v); return x == null ? '' : Array.isArray(x) ? T(x) : String(x); };
  const phone = () => g.innerWidth <= 900;
  const back = () => (EL.isRtl() ? '→' : '←'), fwd = () => (EL.isRtl() ? '←' : '→');
  const put = (el, ...a) => { for (const x of a.flat()) if (x != null && x !== false) el.append(x); return el; };
  const stop = () => { if (tm) { clearInterval(tm); tm = null; } };
  function remember() { const p = LN.load(); p.last = { id: st.id, tab: st.tab }; p.opts = st.opts; LN.save(); }

  LU.init = function () {
    root = $('#learnRoot'); if (!document.getElementById('laDefs')) document.body.insertAdjacentHTML('afterbegin', '<svg id="laDefs" width="0" height="0" style="position:absolute" aria-hidden="true">' + LN.kit.defs() + '</svg>');
    const p = LN.load(); if (p.opts && typeof p.opts === 'object') for (const k in p.opts) { const t = LN.map[k]; if (!t || !p.opts[k]) continue; const o = {}; for (const x of t.opts) if (x.v ? x.v.some((v) => v[0] === p.opts[k][x.id]) : typeof p.opts[k][x.id] === 'boolean') o[x.id] = p.opts[k][x.id]; st.opts[k] = o; }
    ui.onRefresh(() => { if (ui.view() === 'learn') LU.render(); });
    let w = phone(); g.addEventListener('resize', () => { if (phone() !== w) { w = phone(); if (ui.view() === 'learn' && st.id && !quiz) LU.render(); } });
  };
  LU.onShow = () => LU.render();
  LU.onHide = stop;
  LU.state = () => st;
  LU.open = function (id, tab, sub) {
    stop(); quiz = null; if (id !== st.id) { st.item = null; st.step = 0; st.mode = null; st.ms = 0; }
    st.id = LN.map[id] ? id : null; st.tab = tab || 'map';
    if (st.id) { if (st.tab === 'map') st.item = sub && topic().items[sub] ? sub : null; if (st.tab === 'run') { st.mode = sub || null; st.ms = 0; } }
    if (ui.view() !== 'learn') ui.show('learn'); else LU.render();
    if (st.id && st.tab === 'test' && sub) startQuiz(+sub);
  };

  LU.render = function () {
    if (!root) return; stop(); root.innerHTML = ''; root.className = 'ln';
    if (!st.id) { renderList(); return; }
    const t = topic(), o = optsOf(t); remember();
    const tabs = [['map', ['Map', 'الخريطة']], ['walk', t.walkName || ['Step by step', 'خطوة بخطوة']], ['run', ['Operate', 'شغّلها']], ['ref', ['Compare and limits', 'المقارنة والحدود']], ['test', ['Test', 'اختبار']]]
      .filter(([k]) => (k === 'walk' ? t.journey.length : k === 'run' ? t.modes.length || t.sims && t.sims.length : k === 'ref' ? (t.tables || []).length : k === 'test' ? t.quiz.length : t.nodes.length));
    if (!tabs.some((x) => x[0] === st.tab)) st.tab = tabs[0][0];
    put(root, h('div', { class: 'ln-head' },
      h('button', { class: 'btn', id: 'lnBack', onclick: () => EL.hub.open(t.branch), text: back() + ' ' + T(LN.branches.find((b) => b.id === t.branch).t) }),
      h('div', { class: 'grow' }, h('h2', { text: T(t.t) }), h('p', { class: 'mute', text: T(t.d) })), dots(t.id)));
    put(root, h('div', { class: 'seg ln-tabs', role: 'tablist' }, tabs.map(([k, n]) => h('button', { class: 'btn' + (st.tab === k ? ' on' : ''), 'data-k': k, role: 'tab', 'aria-selected': String(st.tab === k), onclick: () => { st.tab = k; quiz = null; if (k === 'map') st.item = null; if (k === 'run') st.mode = null; LU.render(); }, text: T(n) }))));
    if (st.tab === 'ref') { renderRef(t); return; }
    if (st.tab === 'test') { renderTest(t); return; }
    if (t.opts.length) put(root, optBar(t, o));
    const map = h('div', { class: 'ln-map', id: 'lnMap' }), side = h('aside', { class: 'ln-side', id: 'lnSide' });
    put(root, h('div', { class: 'ln-body ' + st.tab }, map, side));
    drawMap(map, t, o);
    if (st.tab === 'map') { legend(map, t); if (st.item) openItem(st.item); else idle(); }
    else if (st.tab === 'walk') walk(st.step); else run();
  };
  LU.dots = dots;
  function dots(id) { const n = LN.levelOf(id); return h('span', { class: 'ln-dots', title: T(['Levels passed', 'المستويات اللي نجحت فيها']) + ': ' + n + '/3' }, [1, 2, 3].map((i) => h('i', { class: i <= n ? 'on' : '' }))); }
  function bar(t) { const p = LN.pct(t); return h('div', { class: 'ln-pct', title: p + '%' }, h('i', { style: { width: p + '%' } })); }
  LU.topicCard = function (t) {
    return h('button', { class: 'ln-card', 'data-topic': t.id, onclick: () => LU.open(t.id) }, h('span', { class: 'ln-pic', html: LN.artSvg(t.art, { on: false }) }), h('span', { class: 'grow' }, h('b', { text: T(t.t) }), h('small', { text: T(t.d) }), bar(t)), dots(t.id));
  };
  function renderList() {
    put(root, h('div', { class: 'ln-head' }, h('button', { class: 'btn', onclick: () => ui.show('hub'), text: back() + ' ' + T(['Lab Hub', 'لاب هاب']) }), h('div', { class: 'grow' }, h('h2', { text: T(['Learning mode', 'وضع التعلّم']) }), h('p', { class: 'mute', text: T(['Pick a system: see it, walk through it, run it, then test yourself.', 'اختار نظام: شوفه، امشي جواه، شغّله، وبعدين اختبر نفسك.']) }))));
    for (const b of LN.branches) { const L = LN.ofBranch(b.id); if (L.length) put(root, h('h3', { class: 'ln-sec', text: T(b.t) }), h('div', { class: 'ln-cards' }, L.map(LU.topicCard))); }
  }

  /* ---------- options ---------- */
  function optBar(t, o) {
    const body = h('div', { class: 'ln-optrow' });
    for (const x of t.opts) {
      const list = x.v || [[true, ['With', 'فيها']], [false, ['Without', 'من غير']]];
      body.append(h('div', { class: 'ln-opt', 'data-o': x.id }, h('span', { text: T(x.t) }), h('div', { class: 'seg' }, list.map(([v, n]) => h('button', { class: 'btn sm' + (o[x.id] === v ? ' on' : ''), onclick: () => { o[x.id] = v; if (t.fixOpts) t.fixOpts(o, x.id); st.step = 0; st.ms = 0; if (st.item && !t.nodes.some((n) => n.item === st.item && LN.vis(n, o))) st.item = null; const y = root.parentElement.scrollTop; LU.render(); root.parentElement.scrollTop = y; const nt = LN.val(x.note, o); if (nt) ui.toast(nt, 'ok', 6000); }, text: T(n) }))), x.h ? h('small', { class: 'mute', text: T(x.h) }) : null));
    }
    const d = h('details', { class: 'ln-opts', open: !phone() || LU._optOpen ? true : null }, h('summary', {}, h('b', { text: T(t.optName || ['Choose the configuration', 'اختار التكوين']) }), h('span', { class: 'mute', text: t.opts.map((x) => { const v = o[x.id]; if (!x.v) return v ? T(x.t) : null; const q = x.v.find((q) => q[0] === v); return q ? T(q[1]) : null; }).filter(Boolean).join(EL.isRtl() ? '، ' : ', ') })), body);
    d.addEventListener('toggle', () => { LU._optOpen = d.open; }); return d;
  }

  /* ---------- map ---------- */
  function wrap(s, k) { const w = s.split(' '), L = ['']; for (const x of w) { if ((L[L.length - 1] + ' ' + x).trim().length > k && L[L.length - 1]) L.push(x); else L[L.length - 1] = (L[L.length - 1] + ' ' + x).trim(); } if (L.length > 3) { L.length = 3; L[2] = L[2].replace(/.{1}$/, '…'); } return L; }
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function drawMap(host, t, o) {
    lay = LN.layout(t, o, phone());
    const X = LN.prog(t.id), num = {}; let k = 0; for (const s of t.journey) if (LN.vis(s, o) && lay.pos[s.n] && !(s.n in num)) num[s.n] = ++k;
    let s = `<svg class="ln-svg" viewBox="0 0 ${lay.W} ${lay.H}" style="max-width:${lay.W}px" direction="ltr">`;
    for (const p of lay.pipes) { const c = (LN.media[p.m] || ['#888'])[0], e = p.pts[p.pts.length - 1], q = p.pts[p.pts.length - 2], a = Math.atan2(e[1] - q[1], e[0] - q[0]) * 180 / Math.PI;
      s += `<g class="ln-pipe" data-p="${p.id}"><path d="${p.d}" class="pc"/><path d="${p.d}" class="pm" stroke="${c}"/><path d="${p.d}" class="pf"/><path d="M-13 -8L1 0L-13 8Z" transform="translate(${e[0]} ${e[1]}) rotate(${a})" style="fill:${c}" class="pa"/></g>`; }
    for (const n of lay.nodes) { const b = lay.pos[n.id], it = t.items[n.item], art = n.art || (it && it.art), nm = T(n.t || it.t), L = wrap(nm, 18), N3 = L.length === 3;
      s += `<g class="ln-node" data-n="${n.id}" tabindex="0" role="button" aria-label="${esc(nm)}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="12"/>` +
        LN.artSvg(art, { on: false, lvl: 0.65 }).replace('<svg ', `<svg x="${b.x + 9}" y="${b.y + 9}" width="${b.w - 18}" height="${b.h - (N3 ? 66 : 57)}" `) +
        L.map((l, i) => `<text${EL.isRtl() ? ' direction="rtl"' : ''} x="${b.x + b.w / 2}" y="${b.y + b.h - (N3 ? 37 : L.length === 2 ? 26 : 18) + i * (N3 ? 14.5 : 17)}"${N3 ? ' style="font-size:13.5px"' : ''}>${esc(l)}</text>`).join('') +
        (num[n.id] ? `<g class="nb"><circle cx="${b.x + 15}" cy="${b.y + 15}" r="11"/><text x="${b.x + 15}" y="${b.y + 19.5}">${num[n.id]}</text></g>` : '') +
        `<path class="nk${X.seen[n.item] ? ' on' : ''}" d="M${b.x + b.w - 24} ${b.y + 14}l5 6 9 -10"/></g>`; }
    host.innerHTML = s + '</svg>';
    const tap = (e) => { const q = e.target.closest('.ln-node'); if (!q) return; const n = t.nodes.find((x) => x.id === q.dataset.n); if (st.tab === 'walk') { const i = steps(t).findIndex((x) => x.n === n.id); if (i >= 0) { stop(); walk(i); return; } } if (st.tab === 'map') openItem(n.item, n.id); else peek(n.item); };
    host.addEventListener('click', tap); host.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(e); } });
  }
  function legend(host, t) { const m = [...new Set(lay.pipes.map((p) => p.m))]; host.append(h('div', { class: 'ln-leg' }, m.map((x) => h('span', {}, h('i', { style: { background: (LN.media[x] || ['#888'])[0] } }), T((LN.media[x] || [0, x, x]).slice(1)))))); }
  /* on: Set of node ids or null = all; pipes: Set or null */
  function light(on, pipes, cur) {
    const m = $('#lnMap'); if (!m) return;
    for (const q of ui.$$('.ln-node', m)) { const a = !on || on.has(q.dataset.n); q.classList.toggle('off', !a); q.classList.toggle('cur', cur === q.dataset.n); const v = $('.la', q); if (v) v.classList.toggle('run', !!on && a || cur === q.dataset.n); }
    for (const q of ui.$$('.ln-pipe', m)) q.classList.toggle('off', !!pipes && !pipes.has(q.dataset.p));
  }
  function focusNode(id) { const q = id && $(`#lnMap .ln-node[data-n="${id}"]`); if (!q) return; const r = q.getBoundingClientRect(), sc = root.parentElement, b = sc.getBoundingClientRect(), side = $('#lnSide'), cover = phone() && side ? Math.min(side.getBoundingClientRect().height, b.height * 0.72) : 0, mid = b.top + (b.height - cover) / 2; const calm = g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches; if (r.top < b.top + 8 || r.bottom > b.bottom - cover - 8) sc.scrollBy({ top: r.top + r.height / 2 - mid, behavior: calm ? 'auto' : 'smooth' }); }
  function side(...a) { const s = $('#lnSide'); s.innerHTML = ''; s.append(...a.flat().filter(Boolean)); s.scrollTop = 0; return s; }

  function idle() {
    const t = topic(), n = Object.keys(t.items).filter((k) => t.nodes.some((x) => x.item === k && LN.vis(x, optsOf(t)))), X = LN.prog(t.id), sn = n.filter((k) => X.seen[k]).length;
    light(null, null, null); root.classList.remove('open');
    side(h('div', { class: 'ln-idle' }, h('p', { text: T(t.intro || t.d) }), h('p', { class: 'mute', text: T(['Tap any equipment on the map.', 'دوس على أي معدة في الخريطة.']) + ' ' + sn + ' / ' + n.length + ' ' + T(['seen', 'اتشافت']) }),
      h('div', { class: 'row wrap' }, t.journey.length ? h('button', { class: 'btn pri', onclick: () => { st.tab = 'walk'; st.step = 0; LU.render(); }, text: T(t.walkGo || ['Start the walk', 'ابدأ الجولة']) }) : null, t.modes.length ? h('button', { class: 'btn', onclick: () => { st.tab = 'run'; st.mode = null; LU.render(); }, text: T(['Operate it', 'شغّلها']) }) : null), linksOf(t.links)));
  }

  /* ---------- one piece of equipment ---------- */
  function linksOf(L) { L = (L || []).filter((x) => LN.vis(x, optsOf(topic())) && EL.canGo(x.go)); return L.length ? h('div', { class: 'ln-links' }, L.map((x) => h('button', { class: 'btn', 'data-go': x.go, onclick: () => EL.go(x.go), text: T(x.t) }))) : null; }
  function picture(art, big) {
    const A = LN.art[art]; if (!A) return null; let on = true; const w = A.w || 200, hh = A.h || 170;
    const box = h('div', { class: 'ln-art' + (big ? ' big' : '') }), list = h('ol', { class: 'ln-pts' });
    const draw = () => { box.innerHTML = LN.artSvg(art, { on, big: true }).replace('</svg>', (A.pts || []).map((q, i) => `<g class="pt" data-i="${i}"><circle class="hit" cx="${q[0]}" cy="${q[1]}" r="12"/><circle cx="${q[0]}" cy="${q[1]}" r="6.4"/><text x="${q[0]}" y="${q[1] + 3}">${i + 1}</text></g>`).join('') + '</svg>'); };
    draw();
    const pick = (i) => { for (const q of ui.$$('.pt', box)) q.classList.toggle('on', +q.dataset.i === i); [...list.children].forEach((q, j) => q.classList.toggle('on', j === i)); };
    box.addEventListener('click', (e) => { const q = e.target.closest('.pt'); if (q) { pick(+q.dataset.i); const li = list.children[+q.dataset.i]; if (li) li.scrollIntoView({ block: 'nearest' }); } });
    (A.pts || []).forEach((q, i) => list.append(h('li', { onclick: () => pick(i) }, h('b', { text: T(q[2]) }), ' ', h('span', { text: T(q[3]) }))));
    const btn = h('button', { class: 'btn sm ln-run', onclick: () => { on = !on; draw(); lab(); } }); const lab = () => { btn.textContent = on ? '⏸ ' + T(['Stop', 'وقّف']) : '▶ ' + T(['Run', 'شغّل']); }; lab();
    return { box: h('div', { class: 'ln-artwrap' }, box, btn), list: (A.pts || []).length ? list : null, w, hh };
  }
  const sec = (t, ...a) => h('section', { class: 'ln-s' }, h('h4', { text: T(t) }), ...a);
  const ul = (L) => h('ul', {}, val(L).map((x) => h('li', { text: T(x) })));
  const td = (i, x) => (Array.isArray(x) && /[\u0600-\u06FF]/.test(T(x)) === EL.isRtl() ? h(i ? 'td' : 'th', { text: T(x) }) : h(i ? 'td' : 'th', {}, h('bdi', { dir: 'ltr', text: Array.isArray(x) ? T(x) : String(x) })));
  const grid = (R, c) => h('table', { class: 'ln-tb' + (c ? ' ' + c : '') }, h('tbody', {}, val(R).map((r) => h('tr', {}, r.map((x, i) => td(i, x))))));
  function itemBody(id, short) {
    const t = topic(), it = t.items[id], out = [], P = it.art && picture(it.art);
    if (P) out.push(P.box);
    if (it.what) out.push(h('p', { class: 'ln-what', text: TV(it.what) }));
    if (P && P.list) out.push(sec(['Inside it (tap a number)', 'جواها إيه (دوس على رقم)'], P.list));
    if (it.how) out.push(sec(['How it works', 'بتشتغل إزاي'], h('p', { text: TV(it.how) })));
    if (it.sim) out.push(sec(['Try it: change a value', 'جرّب: غيّر قيمة'], simBox(it.sim)));
    if (short) return out;
    if (it.specs) out.push(sec(['Typical specification', 'مواصفات نموذجية'], grid(it.specs)));
    if (it.mat) out.push(sec(['Materials', 'المواد'], ul(it.mat)));
    if (it.run) out.push(sec(['Running it', 'التشغيل'], ul(it.run)));
    if (it.clean) out.push(sec(['Cleaning and sanitising', 'التنضيف والتعقيم'], ul(it.clean)));
    if (it.faults) out.push(sec(['Faults you will meet', 'أعطال هتقابلها'], h('div', { class: 'ln-faults' }, val(it.faults).map((f) => h('details', {}, h('summary', { text: T(f[0]) }), h('p', {}, h('b', { text: T(['Cause: ', 'السبب: ']) }), T(f[1])), h('p', {}, h('b', { text: T(['Do: ', 'اعمل: ']) }), T(f[2])))))));
    if (it.eu || it.eg) out.push(sec(['Common practice', 'المعمول به'], it.eu ? h('p', {}, h('b', { text: T(['Europe: ', 'أوروبا: ']) }), T(it.eu)) : null, it.eg ? h('p', {}, h('b', { text: T(['Egypt: ', 'مصر: ']) }), T(it.eg)) : null));
    out.push(photos(it)); const l = linksOf(it.links); if (l) out.push(sec(['Try it in the lab', 'جرّبها في المعمل'], l));
    return out;
  }
  function openItem(id, nid) {
    const t = topic(), it = t.items[id]; if (!it) return; st.item = id; st.nid = nid || (t.nodes.find((n) => n.item === id && LN.vis(n, optsOf(t))) || {}).id;
    LN.markSeen(t.id, id); const tick = st.nid && $(`#lnMap .ln-node[data-n="${st.nid}"] .nk`); if (tick) tick.classList.add('on');
    light(null, null, st.nid); root.classList.add('open');
    const L = lay.nodes.map((n) => n), i = L.findIndex((n) => n.id === st.nid), go = (d) => { const n = L[(i + d + L.length) % L.length]; openItem(n.item, n.id); };
    side(h('div', { class: 'ln-ih' }, h('button', { class: 'btn sm', 'aria-label': T(['Previous', 'السابق']), onclick: () => go(-1), text: back() }), h('h3', { text: T((t.nodes.find((n) => n.id === st.nid) || {}).t || it.t) }), h('button', { class: 'btn sm', 'aria-label': T(['Next', 'التالي']), onclick: () => go(1), text: fwd() }), h('button', { class: 'btn sm ln-x', 'aria-label': T(['Close', 'اقفل']), onclick: () => { st.item = null; idle(); }, text: '✕' })), itemBody(id));
    focusNode(st.nid);
  }
  function peek(id) { const it = topic().items[id]; if (!it) return; LN.markSeen(st.id, id); ui.modal([h('h3', { text: T(it.t) }), h('div', { class: 'ln ln-peek' }, itemBody(id))]); }

  /* ---------- small formula simulators ---------- */
  function simBox(s) {
    const v = {}, out = h('div', { class: 'ln-out' }), box = h('div', { class: 'ln-sim' });
    for (const x of s.in) v[x.id] = x.v;
    const calc = () => { out.innerHTML = ''; for (const r of s.out(v)) out.append(h('div', { class: 'ln-res ' + (r.s || '') }, h('span', { text: T(r.t) }), h('b', { class: 'ltr', text: (typeof r.v === 'number' ? fmt(r.v) : Array.isArray(r.v) ? T(r.v) : r.v) + (r.u ? ' ' + r.u : '') }), r.n ? h('small', { text: T(r.n) }) : null)); };
    for (const x of s.in) {
      if (x.o) { put(box, h('label', { class: 'ln-in' }, h('span', { text: T(x.t) }), h('select', { onchange: (e) => { v[x.id] = x.o[+e.target.value][0]; calc(); } }, x.o.map((q, i) => h('option', { value: String(i), selected: q[0] === x.v ? true : null, text: Array.isArray(q[1]) ? T(q[1]) : q[1] }))))); continue; }
      const b = h('b', { class: 'ltr', text: fmt(x.v) + ' ' + (x.u || '') });
      put(box, h('label', { class: 'ln-in' }, h('span', {}, T(x.t) + ' ', b), h('input', { type: 'range', min: x.min, max: x.max, step: x.step || 1, value: x.v, oninput: (e) => { v[x.id] = +e.target.value; b.textContent = fmt(v[x.id]) + ' ' + (x.u || ''); calc(); } })));
    }
    calc(); put(box, out); if (s.note) put(box, h('small', { class: 'mute', text: T(s.note) })); return box;
  }
  function fmt(x) { if (!isFinite(x)) return '-'; const a = Math.abs(x); return a >= 10000 ? Math.round(x).toLocaleString('en-US') : a >= 100 ? String(Math.round(x)) : a >= 10 ? String(+x.toFixed(1)) : a >= 1 ? String(+x.toFixed(2)) : String(+x.toFixed(3)); }

  /* ---------- real photos: read live from Wikimedia Commons ---------- */
  const meta = {};
  function photos(it) {
    const L = (it.photo ? [].concat(it.photo) : []).flatMap((k) => (EL.learnPhotos && EL.learnPhotos[k]) || []), box = h('div', { class: 'ln-photos' }), msg = h('p', { class: 'mute' });
    const more = it.ps ? h('a', { class: 'ln-more', href: LN.photoSearch(it.ps), target: '_blank', rel: 'noopener noreferrer', text: T(['More real photos on Wikimedia Commons', 'صور حقيقية أكتر على ويكيميديا كومنز']) + ' ↗' }) : null;
    if (!L.length) return more ? sec(['Real photos', 'صور حقيقية'], more) : null;
    const s = sec(['Real photos', 'صور حقيقية'], box, msg, more); msg.textContent = T(['Loading photos...', 'بيحمّل الصور...']);
    const show = () => { box.innerHTML = ''; let k = 0; for (const p of L) { const m = meta[p.f]; if (!m || !LN.openLicence(m.l)) continue; k++;
      const im = h('img', { src: m.u, alt: T(p.d), loading: 'lazy', referrerpolicy: 'no-referrer' }), f = h('figure', {}, im, h('figcaption', {}, h('b', { text: T(p.d) }), m.ds ? h('span', { dir: 'auto', text: m.ds }) : null, h('a', { href: LN.photoPage(p.f), target: '_blank', rel: 'noopener noreferrer', text: m.a + ', ' + m.l + ', Wikimedia Commons' })));
      im.addEventListener('error', () => { f.remove(); if (!box.children.length) msg.textContent = T(['The photo could not be opened.', 'الصورة ما اتفتحتش.']); }); put(box, f); }
      msg.textContent = k ? '' : T(['No photo to show here now. My drawing above shows the inside.', 'مفيش صورة تتعرض دلوقتي. الرسمة اللي فوق بتوريك من جوه.']); };
    const need = L.filter((p) => !(p.f in meta)).map((p) => p.f);
    if (!need.length) { show(); return s; }
    if (g.navigator && g.navigator.onLine === false) { msg.textContent = T(['Real photos need the internet. The drawing above works offline.', 'الصور الحقيقية محتاجة إنترنت. الرسمة اللي فوق شغالة أوفلاين.']); return s; }
    const ab = g.AbortController ? new AbortController() : null, to = setTimeout(() => ab && ab.abort(), 12000);
    fetch(LN.photoApi(need), { signal: ab && ab.signal, credentials: 'omit' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((j) => { const m = LN.photoMeta(j); for (const f of need) meta[f] = m[f] || null; show(); })
      .catch(() => { msg.textContent = T(['Real photos need the internet, and Wikimedia did not answer. The drawing above works offline.', 'الصور الحقيقية محتاجة إنترنت، وويكيميديا مردّتش. الرسمة اللي فوق شغالة أوفلاين.']); }).finally(() => clearTimeout(to));
    return s;
  }
  LU._meta = meta;

  /* ---------- walk ---------- */
  const steps = (t) => t.journey.filter((s) => LN.vis(s, optsOf(t)) && lay.pos[s.n]);
  function gauges(t, cur, prev) {
    const box = h('div', { class: 'ln-gs' });
    for (const q of t.gauges || []) { const a = cur[q.id], b = prev ? prev[q.id] : null; if (a == null) continue; const L = (x) => (q.log ? Math.log10(Math.max(x, q.min) / q.min) / Math.log10(q.max / q.min) : (x - q.min) / (q.max - q.min)), w = Math.max(0.015, Math.min(1, L(a)));
      const ch = b != null && Math.abs(a - b) > 1e-9 ? (a < b ? '▼' : '▲') : ''; put(box, h('div', { class: 'ln-g' + (ch ? ' ch' : ''), title: T(q.d || q.t) }, h('span', { text: T(q.t) }), h('i', {}, h('u', { style: { width: w * 100 + '%', background: q.c } })), h('b', { class: 'ltr', text: (q.fmt ? T(q.fmt(a)) : (a <= q.min && q.log && q.lt ? '< ' + fmt(q.min) : fmt(a)) + ' ' + (q.u || '')) }), h('em', { text: ch }))); }
    return box;
  }
  /* values carry over from step to step, only changes are written in the data */
  function valsAt(S, i) { const v = {}; for (let k = 0; k <= i; k++) Object.assign(v, val(S[k].v) || {}); return v; }
  function walk(i) {
    const t = topic(), S = steps(t); if (!S.length) return; i = Math.max(0, Math.min(S.length - 1, i)); st.step = i; const s = S[i], it = t.items[t.nodes.find((n) => n.id === s.n).item];
    const done = new Set(S.slice(0, i + 1).map((x) => x.n)), P = new Set(lay.pipes.filter((p) => done.has(p.a) && done.has(p.b)).map((p) => p.id));
    light(done, P, s.n); root.classList.add('open'); LN.markSeen(t.id, t.nodes.find((n) => n.id === s.n).item);
    const play = h('button', { class: 'btn pri', id: 'lnPlay', onclick: () => { if (tm) { stop(); walk(st.step); } else { tm = setInterval(() => { if (st.step >= steps(topic()).length - 1) { stop(); walk(st.step); } else walk(st.step + 1); }, 7000); walk(st.step >= S.length - 1 ? 0 : st.step); } }, text: tm ? '⏸ ' + T(['Pause', 'وقّف']) : '▶ ' + T(['Play', 'شغّل']) });
    side(h('div', { class: 'ln-ih' }, h('span', { class: 'pill', text: i + 1 + ' / ' + S.length }), h('h3', { text: TV(s.t || it.t) })),
      h('div', { class: 'ln-ctl' }, h('button', { class: 'btn', id: 'lnPrev', disabled: i ? null : true, onclick: () => { stop(); walk(i - 1); }, text: back() }), play, h('button', { class: 'btn', id: 'lnNext', disabled: i < S.length - 1 ? null : true, onclick: () => { stop(); walk(i + 1); }, text: fwd() }), h('button', { class: 'btn', onclick: () => { stop(); peek(t.nodes.find((n) => n.id === s.n).item); }, text: T(['Full details', 'كل التفاصيل']) })),
      h('div', { class: 'ln-wk' }, h('div', { class: 'ln-art sm', html: LN.artSvg(it.art, { on: true }) }), h('div', {}, h('p', { text: TV(s.d) }), s.why ? h('p', { class: 'mute', text: TV(s.why) }) : null)),
      gauges(t, valsAt(S, i), i ? valsAt(S, i - 1) : null), t.gaugeNote ? h('small', { class: 'mute', text: T(t.gaugeNote) }) : null,
      i === S.length - 1 ? h('div', { class: 'row wrap' }, t.modes.length ? h('button', { class: 'btn', onclick: () => { st.tab = 'run'; st.mode = null; LU.render(); }, text: T(['Now operate it', 'دلوقتي شغّلها']) }) : null, h('button', { class: 'btn', onclick: () => { st.tab = 'test'; LU.render(); }, text: T(['Test yourself', 'اختبر نفسك']) })) : null);
    focusNode(s.n);
  }

  /* ---------- operate ---------- */
  function run() {
    const t = topic(), M = t.modes.filter((m) => LN.vis(m, optsOf(t))), m = M.find((x) => x.id === st.mode);
    if (m) { runStep(m, st.ms); return; }
    light(null, null, null); root.classList.remove('open');
    const S = (t.sims || []).filter((s) => LN.vis(s, optsOf(t)));
    side(h('h3', { text: T(['Choose what to run', 'اختار هتشغّل إيه']) }), h('div', { class: 'ln-modes' }, M.map((x) => h('button', { class: 'ln-mode', 'data-m': x.id, onclick: () => { st.mode = x.id; st.ms = 0; run(); } }, h('b', { text: (LN.prog(t.id).modes[x.id] ? '✔ ' : '') + T(x.t) }), h('small', { text: T(x.d) })))),
      S.map((s) => sec(s.t, simBox(s))), linksOf(t.runLinks) ? sec(['Real-time simulator', 'محاكي حقيقي بالثانية'], h('p', { class: 'mute', text: T(['Same station, but every valve, pump and sensor is live.', 'نفس المحطة، بس كل محبس وطلمبة وحساس شغال فعلاً.']) }), linksOf(t.runLinks)) : null);
  }
  function runStep(m, i) {
    const t = topic(), S = m.steps.filter((s) => LN.vis(s, optsOf(t))); i = Math.max(0, Math.min(S.length - 1, i)); st.ms = i; const s = S[i];
    const on = new Set(val(s.on) || []), P = new Set(lay.pipes.filter((p) => on.has(p.a) && on.has(p.b) && !(s.no || []).includes(p.id)).map((p) => p.id)); const at = val(s.at) && lay.pos[val(s.at)] ? val(s.at) : [...on].find((x) => lay.pos[x]) || null; light(on, P, at); root.classList.add('open');
    if (i === S.length - 1) LN.markMode(t.id, m.id);
    const tot = S.reduce((a, x) => a + (val(x.min) || 0), 0), el = S.slice(0, i).reduce((a, x) => a + (val(x.min) || 0), 0), tx = (x) => (x >= 60 ? fmt(x / 60) + ' ' + T(['h', 'س']) : fmt(x) + ' ' + T(['min', 'د']));
    const play = h('button', { class: 'btn pri', id: 'lnPlay', onclick: () => { if (tm) { stop(); runStep(m, st.ms); } else { tm = setInterval(() => { if (st.ms >= S.length - 1) { stop(); runStep(m, st.ms); } else runStep(m, st.ms + 1); }, 6000); runStep(m, st.ms >= S.length - 1 ? 0 : st.ms); } }, text: tm ? '⏸ ' + T(['Pause', 'وقّف']) : '▶ ' + T(['Run', 'شغّل']) });
    side(h('div', { class: 'ln-ih' }, h('button', { class: 'btn sm', id: 'lnModes', onclick: () => { stop(); st.mode = null; run(); }, text: back() + ' ' + T(['Modes', 'الأوضاع']) }), h('h3', { text: T(m.t) })),
      h('div', { class: 'ln-ctl' }, h('button', { class: 'btn', id: 'lnPrev', disabled: i ? null : true, onclick: () => { stop(); runStep(m, i - 1); }, text: back() }), play, h('button', { class: 'btn', id: 'lnNext', disabled: i < S.length - 1 ? null : true, onclick: () => { stop(); runStep(m, i + 1); }, text: fwd() }), tot ? h('span', { class: 'pill', text: tx(el) + ' / ' + tx(tot) }) : null),
      h('div', { class: 'ln-now' }, h('b', { text: i + 1 + '. ' + TV(s.t) }), h('p', { text: TV(s.d) }), s.v ? grid(s.v, 'kv2') : null, s.warn ? h('p', { class: 'ln-warn', text: TV(s.warn) }) : null),
      m.use ? sec(['Used in this mode', 'بيستخدم في الوضع ده'], ul(m.use)) : null,
      h('ol', { class: 'ln-line' }, S.map((x, k) => h('li', { class: k === i ? 'on' : k < i ? 'ok' : '', onclick: () => { stop(); runStep(m, k); } }, h('span', { text: TV(x.t) }), val(x.min) ? h('small', { text: tx(val(x.min)) }) : null))));
    focusNode(at);
  }

  /* ---------- reference tables ---------- */
  function renderRef(t) {
    for (const b of t.tables.filter((x) => LN.vis(x, optsOf(t)))) put(root, h('section', { class: 'ln-ref' }, h('h3', { text: T(b.t) }), b.d ? h('p', { class: 'mute', text: T(b.d) }) : null, h('div', { class: 'ln-tw' }, h('table', { class: 'ln-tb full' }, h('thead', {}, h('tr', {}, b.cols.map((c) => td(0, c)))), h('tbody', {}, val(b.rows).map((r) => h('tr', {}, r.map((x, i) => td(i, x))))))), b.note ? h('p', { class: 'mute', text: T(b.note) }) : null));
    if (t.refs) put(root, h('section', { class: 'ln-ref' }, h('h3', { text: T(['Sources', 'المصادر']) }), h('ul', { class: 'ln-srcs' }, t.refs.map((r) => h('li', {}, r[1] ? h('a', { href: r[1], target: '_blank', rel: 'noopener noreferrer', text: r[0] }) : r[0]))), h('p', { class: 'mute', text: T(['Values in this topic are typical teaching values. On site follow your approved procedure and the current pharmacopoeia.', 'الأرقام هنا قيم تعليمية نموذجية. في الموقع امشي على الإجراء المعتمد والفارماكوبيا الحالية.']) })));
  }

  /* ---------- tests ---------- */
  function renderTest(t) {
    if (quiz) { ask(); return; }
    const X = LN.prog(t.id);
    put(root, h('p', { class: 'mute', text: T(['Pass mark 80 %. The levels count in order.', 'النجاح من 80 %. المستويات بتتحسب بالترتيب.']) }), h('div', { class: 'ln-lv' }, LN.levels.filter((l) => t.quiz.some((q) => (q.lv || 1) === l.n)).map((l) => { const q = X.q[l.n], ok = q && q.s >= LN.PASS; return h('button', { class: 'ln-lvc' + (ok ? ' ok' : ''), 'data-lv': l.n, onclick: () => startQuiz(l.n) }, h('b', { text: l.n + '. ' + T(l.t) }), h('small', { text: T(l.d) }), h('span', { text: q ? T(['Best: ', 'أحسن نتيجة: ']) + q.s + '%' : T(['Not tried yet', 'لسه']) })); })));
  }
  function startQuiz(lv) { const t = topic(); quiz = { lv, i: 0, ok: 0, L: LN.shuffle(LN.buildQuiz(t, lv, optsOf(t)), Math.random).slice(0, 10), miss: [] }; LU.render(); }
  function ask() {
    const t = topic(), Q = quiz, q = Q.L[Q.i], box = h('div', { class: 'ln-quiz', id: 'lnQuiz' }); put(root, box);
    if (!q) { const s = Math.min(100, Math.round(Q.ok / Q.L.length * 100)), ok = s >= LN.PASS; if (!Q.saved) { LN.setScore(t.id, Q.lv, s); Q.saved = 1; }
      put(box, h('div', { class: 'ln-score ' + (ok ? 'ok' : 'bad') }, h('b', { text: s + '%' }), h('span', { text: ok ? T(['Passed: ', 'نجحت: ']) + T(LN.levels[Q.lv - 1].t) : T(['Not yet. Look at these again, then retry.', 'لسه. راجع دول وجرّب تاني.']) })));
      for (const m of Q.miss) put(box, h('div', { class: 'ln-miss' }, h('b', { text: T(m.q) }), h('p', { text: '✔ ' + T(m.a.find((x) => x.ok).t) }), m.why ? h('p', { class: 'mute', text: T(m.why) }) : null));
      const nx = ok && t.quiz.some((x) => (x.lv || 1) === Q.lv + 1); put(box, h('div', { class: 'row wrap' }, nx ? h('button', { class: 'btn pri', onclick: () => startQuiz(Q.lv + 1), text: T(['Next level', 'المستوى اللي بعده']) }) : null, h('button', { class: 'btn', onclick: () => startQuiz(Q.lv), text: T(['Try again', 'جرّب تاني']) }), h('button', { class: 'btn', onclick: () => { quiz = null; LU.render(); }, text: T(['Levels', 'المستويات']) }))); return; }
    const fb = h('div', { class: 'ln-fb' }), as = h('div', { class: 'ln-as' });
    put(box, h('div', { class: 'ln-ih' }, h('span', { class: 'pill', text: Q.i + 1 + ' / ' + Q.L.length }), h('span', { class: 'mute', text: T(LN.levels[Q.lv - 1].t) })), h('h3', { text: T(q.q) }), q.art ? h('div', { class: 'ln-art', html: LN.artSvg(q.art, { on: true }) }) : null, as, fb);
    /* the answer lives in the quiz, not on the screen: a language switch or a rotation redraws it locked */
    const show = (k) => { as.dataset.done = 1; const a = q.a[k]; [...as.children].forEach((b, j) => { b.classList.toggle('ok', q.a[j].ok); b.classList.toggle('bad', j === k && !a.ok); if (q.a[j].ok || j === k) b.prepend(h('i', { class: 'mk', text: q.a[j].ok ? '✔ ' : '✖ ' })); });
      put(fb, h('p', {}, h('b', { text: a.ok ? T(['Correct. ', 'صح. ']) : T(['Wrong. ', 'غلط. ']) }), q.why ? T(q.why) : ''), h('button', { class: 'btn pri', id: 'lnQn', onclick: () => { Q.i++; Q.ans = null; LU.render(); }, text: Q.i < Q.L.length - 1 ? T(['Next', 'التالي']) : T(['Result', 'النتيجة']) })); fb.scrollIntoView({ block: 'nearest' }); };
    q.a.forEach((a, k) => as.append(h('button', { class: 'ln-a', 'data-ok': a.ok ? 1 : 0, onclick: () => { if (Q.ans != null) return; Q.ans = k; if (a.ok) Q.ok++; else Q.miss.push(q); show(k); }, text: T(a.t) })));
    if (Q.ans != null) show(Q.ans);
  }
})(typeof window !== 'undefined' ? window : globalThis);
