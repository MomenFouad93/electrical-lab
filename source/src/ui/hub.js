/* Home screen: a welcome panel and four boxes (bench, projects, learning, mechanical). A box opens its own list (SECTIONS);
   the learning box holds the rooms of the plant x the way of working (learn / practise / test).
   EL.go('kind:arg:arg') opens any place in the app; EL.canGo says if the target exists, so a dead button is never drawn. */
(function (g) {
  const EL = g.EL, LN = EL.learn, ui = EL.ui, h = EL.h, $ = ui.$, T = ui.T;
  const HB = (EL.hub = {}), KEY = 'ellab.hub';
  let root, seen = false, power = true, keep = {}, st = { box: null, tool: null, mode: 'learn', branch: null };
  try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (['learn', 'practice', 'test'].includes(s.mode)) st.mode = s.mode; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ mode: st.mode })); } catch (e) {} };

  /* ---------- places ---------- */
  const view = (v) => ui.show(v);
  const GO = {
    learn: [(id) => !!LN.map[id], (id, tab, sub) => EL.learnUI.open(id, tab, sub)],
    proj: [(id) => !!(EL.projects && EL.projects.map[id]), (id, v) => EL.projects.open(id, v || EL.projects.map[id].view)],
    projects: [() => true, () => view('projects')],
    bench: [() => true, (pane) => { view('bench'); if (EL.bench.ed.c.proj && EL.projects.map[EL.bench.ed.c.proj.id]) EL.projects.home(true); if (pane) requestAnimationFrame(() => EL.bench.openPane(pane)); }],
    circuits: [() => true, () => { GO.bench[1](); $('#btnTpl').click(); }],
    prog: [() => true, () => view('prog')],
    mech: [(id) => !!EL.mech.byId[id], (id) => EL.mechUI.open(id)],
    build: [(id) => EL.mech.builds.some((b) => b.id === id), (id) => EL.mechUI.openBuild(id)],
    mechtab: [(m) => ['lib', 'work', 'quiz'].includes(m), (m) => { view('mech'); const b = $(`#mModes [data-m="${m}"]`); if (b && !b.classList.contains('on')) b.click(); }],
    mechcat: [(c) => EL.mech.cats.some((x) => x.id === c), (c) => EL.mechUI.openCat(c)],
    resume: [() => { try { return !!localStorage.getItem('ellab.projLast'); } catch (e) { return false; } }, () => { if (EL.bench.ed.c.proj && EL.projects.map[EL.bench.ed.c.proj.id]) view('bench'); else EL.projects.resume(); }],
    ai: [() => !!EL.aiImportUI, (k) => EL.aiImportUI.open(k)],
    diag: [() => !!ui.diag, () => { GO.bench[1](); ui.diag.open('bench'); }],
    tpl: [(id) => !!EL.templates[id], (id) => { GO.bench[1](); const c = EL.bench.ed.c; if (c.parts.length && !g.confirm(T(['This circuit takes the place of the drawing on your bench. Continue?', 'الدايرة دي هتيجي مكان الرسمة اللي على المعمل بتاعك. تكمّل؟']))) return; EL.bench.loadTemplate(id); requestAnimationFrame(() => EL.bench.ed.fit()); }], tool: [(id) => EL.tools.ids.includes(id), (id) => { if (st.box) st.toolFrom = st.box; HB.openBox('mech'); st.tool = id; if (ui.view() !== 'hub') ui.show('hub'); HB.render(); scroller().scrollTop = 0; }],
    box: [(k) => BOXES.some((x) => x[0] === k), (k) => HB.openBox(k)],
    record: [() => !!EL.record, () => EL.record.open()], room: [(b) => LN.branches.some((x) => x.id === b), (b, m) => { const f = st.box; HB.open(b, m); if (f && f !== 'learn') { st.from = f; HB.render(); } }],
    loto: [(t) => ['practice', 'board', 'trainer', 'catalog', 'rules'].includes(t), (t, mode) => { EL.loto.tab = t; if (t === 'trainer') { EL.loto.run = null; EL.loto.mode = mode === 'exam' ? 'exam' : 'learn'; } view('loto'); }],
    case: [(id) => !!(EL.cases && EL.cases.byId(id)), (id) => { EL.cases.reset(); st.case = id; if (ui.view() !== 'hub') ui.show('hub'); else HB.render(); }],
    pcb: [() => !!EL.pcb, () => view('pcb')], inspect: [() => !!EL.inspect, () => view('inspect')], guide: [() => true, () => view('guide')],
  };
  EL.canGo = function (s) { const [k, ...a] = String(s).split(':'); return !!GO[k] && !!GO[k][0](...a); };
  EL.go = function (s) { const [k, ...a] = String(s).split(':'); if (EL.canGo(s)) GO[k][1](...a); };

  /* practical work and tests per branch; learning topics add their own "operate" and "test" entries */
  const L = (go, art, t, d) => ({ go, art, t, d });
  const PRACTICE = {
    water: [L('proj:water', 'pwtank', ['Run a PW and WFI station', 'شغّل محطة PW وWFI'], ['Live plant: pumps, valves, limits, loop', 'مصنع حي: طلمبات ومحابس وحدود ولوب']), L('proj:stilmas', 'ro', ['Two-pass RO station with HMI cycles', 'محطة RO مرحلتين بدورات HMI'], ['Start-up, drain, hot sanitisation, timed', 'بداية تشغيل وتفريغ وتعقيم سخن بالوقت']), L('proj:ro', 'membrane', ['RO unit with heat exchanger', 'وحدة RO بمبادل حراري'], ['Pressure, recovery, temperature', 'ضغط وريكفري وحرارة'])],
    elec: [L('bench', 'panel', ['Your electrical bench', 'معمل الكهرباء بتاعك'], ['Wire, power up, measure, find faults', 'وصّل وشغّل وقيس ودوّر على الأعطال']), L('circuits', 'dol', ['Ready circuits', 'دوائر جاهزة'], ['DOL, star-delta, VFD, 4-20 mA loop', 'DOL وستار دلتا وVFD ولوب 4-20 ملي']), L('pcb', 'pcb', ['Repair a board', 'صلّح كارت'], ['Measure at the test points, change the part', 'قيس على نقط الاختبار وغيّر القطعة']), L('mech:acb', 'acb', ['Take an ACB apart', 'فك قاطع ACB'], ['3D, cut open, operate', 'مجسم 3D مقطوع وبيشتغل']), L('mech:diesel_genset', 'genset', ['Take a diesel genset apart', 'فك مولد ديزل'], ['3D, cut open, operate', 'مجسم 3D مقطوع وبيشتغل'])],
    mech: [L('mechtab:lib', 'cpump', ['3D library', 'مكتبة 3D'], ['Take apart, cut open, operate, assemble', 'فك واقطع وشغّل وجمّع']), L('mechtab:work', 'hxshell', ['Workshop: build a skid', 'الورشة: ابني اسكيد'], ['Choose the right part for each place', 'اختار الجزء الصح لكل مكان']), L('proj:booster', 'cpump', ['Booster pump on a VFD', 'طلمبة بوستر على VFD'], ['Hold the pressure while demand changes', 'ثبّت الضغط والسحب بيتغير'])],
    auto: [L('prog', 'plc', ['Write a ladder program', 'اكتب برنامج لادر'], ['Live simulation. No PLC on the panel yet? Add one from the same screen', 'محاكاة حية. لسه مفيش PLC في اللوحة؟ ضيفه من نفس الشاشة']), L('proj:tank', 'rawtank', ['Tank level with a PLC', 'مستوى تانك بـPLC'], ['Star-delta pump, level switches, faults', 'طلمبة ستار دلتا وحساسات مستوى وأعطال']), L('proj:filling', 'fill', ['Filling line with S7-1200', 'خط تعبئة بـS7-1200'], ['Panel, plant and program together', 'لوحة وعملية وبرنامج مع بعض'])],
    prod: [L('proj:line', 'cartoner', ['Design a packaging line', 'صمم خط تغليف'], ['Conveyors, checkweigher, rejects', 'سيور وميزان وريجيكت']), L('proj:filling', 'fill', ['Run a filling line', 'شغّل خط تعبئة'], ['Fill, cap, count, find the jam', 'عبّي واقفل وعد ودوّر على الزنقة']), L('mech:mixing_tank', 'pwtank', ['Take a mixing tank apart', 'فك تانك خلط'], ['3D, cut open, operate', 'مجسم 3D مقطوع وبيشتغل'])],
    safe: [L('loto:practice', 'padlock', ['LOTO practice board', 'بورد تدريب اللوتو'], ['Isolate, lock, tag, prove dead', 'اعزل واقفل وعلّق واثبت'] ), L('loto:board', 'padlock', ['Master board', 'اللوحة الشاملة'], ['Every energy type in one place', 'كل أنواع الطاقة في مكان واحد']), L('loto:trainer', 'padlock', ['Machine scenarios', 'سيناريوهات ماكينات'], ['Six steps with hints', 'ست خطوات بتلميحات']), L('inspect', 'camera', ['Inspect a photo', 'افحص صورة'], ['Find what is wrong in a panel or pump photo', 'لاقي الغلط في صورة لوحة أو طلمبة'])],
    util: [L('mech:diesel_genset', 'genset', ['Take a diesel genset apart', 'فك مولد ديزل'], ['3D, cut open, operate', 'مجسم 3D مقطوع وبيشتغل'])],
    hvac: [],
  };
  const TEST = {
    elec: [L('bench:assist', 'panel', ['Missions and hidden faults', 'مهمات وأعطال مخفية'], ['The lab hides a fault, you find it with the meters', 'المعمل بيخبّي عطل وانت تلاقيه بالأجهزة'])],
    mech: [L('mechtab:quiz', 'cpump', ['Mechanical quiz', 'اختبار ميكانيكا'], ['Name the part, choose the right one', 'سمّي الجزء واختار الصح'])],
    safe: [L('loto:trainer:exam', 'padlock', ['LOTO exam', 'امتحان اللوتو'], ['No hints, score out of 100', 'من غير تلميحات، النتيجة من 100'])],
  };
  /* everything a branch offers in one mode; only targets that exist */
  HB.list = function (b, mode) {
    const T0 = LN.ofBranch(b), out = [];
    if (mode === 'learn') return T0.map((t) => ({ go: 'learn:' + t.id, topic: t }));
    if (mode === 'practice') { out.push(...(PRACTICE[b] || [])); for (const t of T0) if (t.modes.length || (t.sims || []).length) out.push({ go: 'learn:' + t.id + ':run', art: t.art, t: [t.t[0] + ': operate', t.t[1] + ': شغّلها'], d: t.modes.length ? [t.modes.map((m) => m.t[0]).slice(0, 4).join(', '), t.modes.map((m) => m.t[1]).slice(0, 4).join('، ')] : t.d }); }
    else { out.push(...(TEST[b] || [])); for (const c of EL.cases.of(b)) out.push({ go: 'case:' + c.id, art: c.art, t: [E1[0] + c.t[0], E1[1] + c.t[1]], d: c.s, score: (LN.load().cases || {})[c.id] }); for (const t of T0) if (t.quiz.length) out.push({ go: 'learn:' + t.id + ':test', topic: t, test: true }); }
    return out.filter((x) => EL.canGo(x.go));
  };
  const E1 = ['Fault case: ', 'حالة عطل: '];
  const MODES = [['learn', ['Learn', 'اتعلّم'], ['See it, walk through it, know the numbers', 'شوف وامشي جواها واعرف الأرقام']], ['practice', ['Practise', 'عملي'], ['Wire, operate, build, take apart', 'وصّل وشغّل وابني وفك']], ['test', ['Test yourself', 'اختبر نفسك'], ['Quizzes, hidden faults, LOTO exam', 'أسئلة وأعطال مخفية وامتحان لوتو']]];
  /* rooms of the plant, top floor first; the second picture gives the room its depth */
  const ROOMS = [['hvac', ['ahu', 'cleanroom']], ['util', ['firetube', 'chiller']], ['water', ['ro', 'pwtank']], ['elec', ['oiltx', 'panel']], ['prod', ['press', 'fill']], ['mech', ['cpump', 'hxshell']], ['auto', ['plc', 'qa']], ['safe', ['padlock', 'camera']]];

  HB.init = function () { root = $('#hubRoot'); if (g.ResizeObserver) new ResizeObserver(() => fit()).observe(root.parentElement); else g.addEventListener('resize', fit); ui.onRefresh(() => { if (ui.view() === 'hub') HB.render(); }); };
  /* coming back from a card: the list stands where it was left */
  const scroller = () => root.parentElement, note = (k) => { keep[k] = scroller().scrollTop; };
  HB.onShow = () => { HB.render(); if (st.box && !st.branch && !st.case && !st.tool) scroller().scrollTop = keep[st.box] || 0; };
  /* a branch belongs to the learning box; null = the four boxes */
  HB.open = function (b, mode) { st.branch = b || null; st.box = b ? 'learn' : null; st.from = null; st.tool = null; st.case = null; if (mode) st.mode = mode; save(); if (ui.view() !== 'hub') ui.show('hub'); else HB.render(); };
  HB.openBox = function (k, mode) { st.branch = null; st.case = null; st.tool = null; st.box = BOXES.some((x) => x[0] === k) ? k : null; keep[k] = 0; if (mode) st.mode = mode; save(); if (ui.view() !== 'hub') ui.show('hub'); else HB.render(); };
  HB.home = () => { HB.open(null); scroller().scrollTop = 0; };
  /* one level up inside the hub (screen button and the phone's Back) */
  HB.up = function () { if (st.tool) { const y = keep.mech || 0; HB.openBox('mech'); scroller().scrollTop = keep.mech = y; } else if (st.case) HB.open(EL.cases.byId(st.case).b, 'test'); else if (st.branch) { const k = st.from || 'learn', y = keep[k] || 0; HB.openBox(k); scroller().scrollTop = keep[k] = y; } else HB.home(); };
  HB.state = () => st;
  function modeSeg(b) { return h('div', { class: 'hb-modes', role: 'tablist' }, MODES.filter(([k]) => !b || HB.list(b, k).length).map(([k, n, d]) => h('button', { class: st.mode === k ? 'on' : '', role: 'tab', 'aria-selected': String(st.mode === k), 'data-mode': k, onclick: () => { st.mode = k; save(); HB.render(); } }, h('b', { text: T(n) }), h('small', { text: T(d) })))); }
  HB.render = function () { draw(); if (EL.nav) EL.nav.sync(); };
  function draw() {
    if (!root) return; root.innerHTML = ''; const top = root.parentElement;
    if (st.case) { EL.cases.render(root, st.case); top.scrollTop = 0; return; }
    if (st.branch) { branch(st.branch); top.scrollTop = 0; return; }
    if (st.tool) { const n = EL.tools.title[st.tool], w = h('div', { class: 'hx' }); w.append(band('mech', ['Mechanical', 'الميكانيكا'], n[0], n[1])); root.append(w); EL.tools.render(w, st.tool); return; }
    if (st.box) { section(st.box); top.scrollTop = 0; return; }
    home();
  }
  const L2 = (go, art, t, d) => ({ go, art, t, d });
  const BOXES = [['bench', ['Electrical', 'الكهرباء'], ['Wiring, panels, motors and PLC', 'وايرنج ولوحات ومواتير وPLC']], ['projects', ['Projects', 'المشاريع'], ['Run complete lines and water stations', 'شغّل خطوط ومحطات مية كاملة']], ['learn', ['Learning', 'التعلّم'], ['Lessons, practice and tests', 'شرح وتدريب واختبارات']], ['mech', ['Mechanical', 'الميكانيكا'], ['Take machines apart in 3D', 'فك الماكينات في 3D']], ['safe', ['Safety', 'السيفتي'], ['LOTO, permits, PPE and safety training', 'لوتو وتصاريح ومهمات وقاية وتدريب السيفتي']]];
  const hello = () => { const t = new Date().getHours(), who = (LN.load().who || '').trim().split(/\s+/)[0].slice(0, 20), a = T(t >= 4 && t < 12 ? ['Good morning', 'صباح الخير'] : t < 18 && t >= 12 ? ['Good afternoon', 'مساء الخير'] : ['Good evening', 'مساء الخير']); return a + (who ? (EL.lang === 'ar' ? ' يا ' : ', ') + who : '') + '. ' + T(['What do you want to work on?', 'تحب تشتغل على إيه؟']); };
  function home() {
    const p = LN.load(), last = p.last && LN.map[p.last.id], first = !seen; seen = true;
    const tip = h('span', { class: 'hx-tip' }), sw = h('button', { class: 'hx-sw', id: 'hxPower', type: 'button', html: EL.hubArt.plant() }, tip), top = h('div', { class: 'hx-top' });
    const set = () => { top.classList.toggle('hx-run', power); if (power) top.classList.remove('hx-dry'); sw.setAttribute('aria-pressed', String(power)); tip.textContent = power ? T(['Tap the plant to stop it', 'اضغط هنا يقف']) : T(['Stopped. Tap to start', 'واقف. اضغط عشان يشتغل']); };
    sw.addEventListener('click', () => { power = !power; set(); }); sw.setAttribute('aria-label', T(['Main switch of the small plant', 'المفتاح الرئيسي للمصنع الصغير']));
    top.append(h('div', { class: 'hx-hi' }, h('h1', {}, h('span', { text: T(['Welcome to the', 'أهلًا بيك في']) }), ' ', h('span', { text: T(['Engineering Hub', 'هاب الهندسة']) })), h('p', { text: hello() }), last ? h('button', { class: 'btn', id: 'hbLast', onclick: () => EL.learnUI.open(last.id, p.last.tab), text: T(['Continue', 'كمّل']) + ': ' + T(last.t) }) : null), sw);
    set(); if (first && power) { top.classList.remove('hx-run'); top.classList.add('hx-dry'); setTimeout(() => { if (power) set(); }, 380); }
    const page = h('div', { class: 'hx hx-home' + (first ? ' hx-new' : '') + (last ? ' hx-last' : '') }, top, h('div', { class: 'hx-boxes' }, BOXES.map(([k, t, d]) => h('button', { class: 'hx-box b-' + k, type: 'button', 'data-box': k, onclick: (e) => openFrom(k, e.currentTarget) }, h('span', { class: 'hx-bob' }, h('span', { class: 'hx-in' }, h('span', { class: 'hx-pic', html: EL.hubArt[k]() }), h('span', { class: 'hx-tx' }, h('b', { text: T(t) }), h('small', { text: T(d) }))))))));
    root.append(page);
    const foot = h('div', { class: 'hx-foot' }, h('button', { class: 'btn', id: 'hbRec', onclick: () => EL.record.open(), text: T(['My record', 'سجلي']) }), h('button', { class: 'btn', onclick: () => EL.go('guide'), text: T(['Guide', 'الدليل']) }));
    const th = h('button', { class: 'btn', id: 'hbTheme' }), lab = () => { th.textContent = EL.theme.get() === 'dark' ? '☀ ' + T(['Light', 'فاتح']) : '☾ ' + T(['Dark', 'داكن']); }; th.addEventListener('click', () => { EL.theme.set(EL.theme.get() === 'dark' ? 'light' : 'dark'); lab(); }); lab(); foot.append(th);
    const start = HB.startOn(); foot.append(h('label', { class: 'hb-start' }, h('span', { text: T(['Open the app on', 'افتح التطبيق على']) }), h('select', { id: 'hbStart', onchange: (e) => { try { localStorage.setItem('ellab.start', e.target.value); } catch (x) {} } }, [['hub', ['Home', 'الرئيسية']], ['bench', ['My bench', 'المعمل بتاعي']]].map(([v, n]) => h('option', { value: v, selected: start === v ? true : null, text: T(n) })))));
    foot.append(EL.sign.line()); page.append(foot); fit();
  }
  /* the home screen measures the room it has and shares it out, so that the welcome panel and all five boxes are seen at once:
     4 + 1 on a wide screen, 2 + 2 + 1 on a phone or an upright tablet, 5 in a row on a phone on its side. Very small screens scroll. */
  function fit() {
    const p = root && root.querySelector('.hx-home'); if (!p) return; const sc = scroller(), cs = getComputedStyle(sc), W = sc.clientWidth, H = sc.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom); if (H < 50) return;
    const c = H < 430 && W >= 560 ? 'c5' : W > 1000 ? 'c4' : 'c2', ph = W <= 600, foot = p.querySelector('.hx-foot'), top = p.querySelector('.hx-top');
    for (const k of ['c2', 'c4', 'c5']) p.classList.toggle(k, k === c); p.classList.toggle('ph', ph); p.classList.toggle('short', c === 'c4' && H < 660); p.classList.remove('tight', 'low');
    const gap = ph || c === 'c5' ? 8 : 14, own = c === 'c5' ? 0 : ph ? 78 : 116, rows = c === 'c2' ? 2 : 1, below = ph || c === 'c5', room = () => (H - top.offsetHeight - gap - (own ? own + gap : 0) - (rows - 1) * gap - (below ? 0 : foot.offsetHeight + 16)) / rows;
    if (room() < 138) p.classList.add('tight'); if (room() < 96) p.classList.add('low'); // tight: no small texts in the boxes; low: no greeting line
    const r = Math.max(p.classList.contains('low') ? 78 : p.classList.contains('tight') ? 92 : 120, Math.min(room(), c === 'c4' ? 400 : c === 'c5' ? 220 : ph ? 260 : 330));
    p.style.setProperty('--row', Math.floor(r) + 'px'); p.style.setProperty('--own', own + 'px'); p.style.setProperty('--gap', gap + 'px');
  }
  HB.fit = fit;
  /* the box grows until it covers the screen, the new screen is drawn behind it, then the colour fades */
  let moving = false; const head = () => { const t = root.querySelector('.hx-band h2'); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } };
  function openFrom(k, el) {
    if (moving) return;
    if (!el.animate || (g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches)) { HB.openBox(k); head(); return; }
    const a = el.getBoundingClientRect(), px = (n) => Math.max(0, Math.round(n)) + 'px', c = h('div', { class: 'hx-cover b-' + k, 'aria-hidden': 'true' }); moving = true; c.addEventListener('mousedown', (e) => e.preventDefault()); document.body.append(c); // a second tap lands here and does nothing
    const from = `inset(${px(a.top)} ${px(g.innerWidth - a.right)} ${px(g.innerHeight - a.bottom)} ${px(a.left)} round 18px)`;
    c.animate([{ clipPath: from }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 230, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
    setTimeout(() => {
      if (ui.view() === 'hub' && !st.box && !st.branch && !st.case) { HB.openBox(k); [...root.querySelectorAll('.hx-sec,.ln-card,.hb-modes,.hb-room')].slice(0, 16).forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 40 + i * 28, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })); head(); }
      c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' }); setTimeout(() => { c.remove(); moving = false; }, 220);
    }, 240);
  }
  /* what is behind each box; entries whose target does not exist are left out */
  const PART = { tank: 'rawtank', booster: 'cpump', ro: 'membrane', filling: 'fill', line: 'cartoner', water: 'pwtank', stilmas: 'ro', ex_el_stardelta: 'mt_sd', ex_line_cp: 'osd_case', ex_line_fill: 'ster_fill', ex_plc_level: 'plc', ex_plc_duty: 'ins_vfd', ex_pumpsel: 'rot_multi', ex_hottank: 'wfitank' };
  const CATART = { tools: 'rot_gauge', fasteners: 'rot_jaw', valves: 'rot_bfly', actuators: 'ins_sol', pumps: 'cpump', motors: 'mt_motor', transmission: 'rot_belt', bearings: 'rot_brg', seals: 'rot_seal1', process: 'pwtank', power: 'genset' };
  const proj = (id) => L2('proj:' + id, PART[id] || 'panel', EL.projects.map[id].name, EL.projects.map[id].desc);
  const P1 = (b, go) => PRACTICE[b].find((x) => x.go === go);
  const pic = (x, art) => Object.assign({}, x, { art });
  const topicCard = (id) => (LN.map[id] ? L2('learn:' + id, LN.map[id].art, LN.map[id].t, LN.map[id].d) : null);
  const SECTIONS = {
    bench: () => [
      [['Draw and wire', 'ارسم ووصّل'], [
        L2('bench', 'panel', ['Draw a wiring diagram or a panel', 'ارسم وايرنج أو لوحة'], ['Breakers, contactors, motors, terminals. Power it up and measure', 'قواطع وكونتاكتورات ومواتير وروزتات. شغّلها وقيس عليها']),
        L2('ai:panel', 'camera', ['Photo of a drawing to a live circuit', 'صوّر رسمة تتحول لدايرة شغالة'], ['Photo or PDF. Needs internet and your own AI key', 'صورة أو PDF. محتاج نت ومفتاح الـAI بتاعك']),
        L2('diag', 'mt_mpcb', ['Check my wiring', 'اكشف على الوايرنج'], ['Finds wrong, missing and overloaded connections on your drawing', 'بيطلّع التوصيل الغلط والناقص والسلك المحمّل زيادة في رسمتك']),
        L2('circuits', 'ins_jb', ['All ready circuits', 'كل الدوائر الجاهزة'], ['Starters, VFD, sensor to PLC, 4-20 mA loop', 'بادئات وVFD وحساس على PLC ولوب 4-20 ملي'])]],
      [['Motors', 'المواتير'], [['dol', 'mt_dol', ['Contactor, overload, start and stop', 'كونتاكتور وأوفرلود وستارت وستوب']], ['stardelta', 'mt_sd', ['Three contactors and a timer', 'تلات كونتاكتورات وتايمر']], ['fwdrev', 'mt_cont', ['Two contactors with interlock', 'اتنين كونتاكتور بإنترلوك']], ['vfd', 'mt_vfd', ['Speed from a potentiometer', 'السرعة من بوتنشيوميتر']]].filter((x) => EL.templates[x[0]]).map(([id, art, d]) => L2('tpl:' + id, art, EL.templates[id].name, d))],
      [['Program the PLC', 'برمج الـPLC'], [P1('auto', 'prog'), P1('auto', 'proj:tank'), P1('auto', 'proj:filling')]],
      [['Find the fault and repair', 'لاقي العطل وصلّح'], [TEST.elec[0], L2('room:elec:test', 'mt_ol', ['Fault cases and tests', 'حالات أعطال واختبارات'], ['Read the signs, choose the check, name the cause', 'اقرا العلامات واختار الفحص وحدد السبب']), P1('elec', 'pcb'), P1('safe', 'inspect')]],
      [['Isolate safely (LOTO)', 'اعزل بأمان (LOTO)'], [P1('safe', 'loto:practice'), L2('learn:esafe', 'es_shock', ['Electrical safety', 'سيفتي الكهرباء'], ['Shock, arc flash, proving dead, gloves', 'الصدمة والقوس الكهربي وإثبات إن مفيش جهد والجوانتي']), L2('box:safe', 'padlock', ['All of Safety', 'كل السيفتي'], ['LOTO boards, permits, lessons and the exam', 'بوردات اللوتو والتصاريح والشرح والامتحان'])]],
      [['Lessons', 'شرح'], [L2('room:elec:learn', 'oiltx', ['Power supply and motors', 'التغذية الكهربائية والمواتير'], ['Transformers, generators, panels, starters, VFD', 'محولات ومولدات ولوحات وبادئات وVFD']), L2('room:auto:learn', 'ins_tx', ['Instruments and control', 'أجهزة القياس والتحكم'], ['Sensors, 4-20 mA, PLC inputs and outputs', 'حساسات و4-20 ملي ومداخل ومخارج PLC'])]]],
    projects: () => [
      [['Start or continue', 'ابدأ أو كمّل'], [L2('resume', 'panel', ['Continue the last project', 'كمّل آخر مشروع'], ['It opens where you stopped', 'هيفتح من مكان ما وقفت']), L2('projects', 'pcb', ['Build your own project', 'ابني مشروعك'], ['Empty project, saved projects, files', 'مشروع فاضي ومشاريعك المحفوظة وملفات']), L2('ai:plant', 'camera', ['Photo of a P&ID to a live plant', 'صوّر P&ID يتحول لمصنع شغال'], ['Photo or PDF. Needs internet and your own AI key', 'صورة أو PDF. محتاج نت ومفتاح الـAI بتاعك'])]],
      [['Ready projects', 'مشاريع جاهزة'], EL.projects.list.filter((id) => EL.projects.map[id].grp !== 'ex').map(proj)],
      [['Engineer examples (tested)', 'أمثلة المهندسين (متجربة)'], EL.projects.list.filter((id) => EL.projects.map[id].grp === 'ex').map(proj)]],
    safe: () => [
      [['Lock out and tag out (LOTO)', 'اللوتو (LOTO)'], [topicCard('loto'), pic(P1('safe', 'loto:practice'), 'lo_breaker'), pic(P1('safe', 'loto:board'), 'lo_dbb'), pic(P1('safe', 'loto:trainer'), 'lo_line'), L2('loto:catalog', 'lo_hasp', ['Locks and devices', 'الأقفال والأدوات'], ['Which device fits which valve, breaker or plug', 'أنهي أداة لأنهي محبس أو قاطع أو فيشة']), L2('loto:rules', 'lo_tag', ['LOTO rules in short', 'قواعد اللوتو باختصار'], ['One page to read before a job', 'صفحة واحدة تقراها قبل الشغل'])]],
      [['Safety lessons', 'شرح السيفتي'], LN.ofBranch('safe').filter((t) => t.id !== 'loto').map((t) => topicCard(t.id))],
      [['Training and exam', 'التدريب والامتحان'], [pic(TEST.safe[0], 'lo_test'), L2('room:safe:test', 'lo_try', ['Incident cases and tests', 'حالات حوادث واختبارات'], ['Find what went wrong, then test every lesson', 'لاقي إيه اللي حصل، وبعدين اختبر كل درس']), P1('safe', 'inspect'), L2('record', 'lo_permit', ['My record and certificate', 'سجلي والشهادة'], ['Your scores, a certificate, an Excel file for your supervisor', 'درجاتك وشهادة وملف Excel للمشرف'])]]],
    mech: () => [
      [['Precision maintenance', 'صيانة دقيقة'], [L2('tool:align', 'rot_jaw', EL.tools.title.align[0], EL.tools.title.align[1]), L2('tool:vib', 'rot_sens', EL.tools.title.vib[0], EL.tools.title.vib[1]), topicCard('pneu')]],
      [['Build and test yourself', 'ابني واختبر نفسك'], [P1('mech', 'mechtab:work'), ...EL.mech.builds.map((b) => L2('build:' + b.id, { tank: 'pwtank', pump: 'cpump', ex_fan: 'rot_belt' }[b.id] || 'cpump', b.name || b.t, ['Workshop', 'الورشة'])), TEST.mech[0], P1('mech', 'proj:booster'), L2('ai:mech', 'camera', ['Photo of a mechanical drawing', 'صوّر رسمة ميكانيكا'], ['Explains it and lists its parts. Needs internet and your own AI key', 'بيشرحها ويطلّع قايمة القطع. محتاج نت ومفتاح الـAI بتاعك'])]],
      [['3D library', 'مكتبة 3D'], [P1('mech', 'mechtab:lib'), ...EL.mech.cats.map((c) => { const n = EL.mech.lib.filter((x) => x.cat === c.id); return n.length ? L2('mechcat:' + c.id, CATART[c.id] || 'cpump', c.name, [n.slice(0, 3).map((x) => x.name[0]).join(', '), n.slice(0, 3).map((x) => x.name[1]).join('، '), n]) : null; }).filter(Boolean)]],
      [['Lessons', 'شرح'], [L2('room:mech:learn', 'rot_gear', ['Pumps, seals and bearings', 'الطلمبات والسيلات والبلي'], ['The mechanical room of the learning box', 'أوضة الميكانيكا في التعلّم']), L2('room:mech:test', 'rot_brg', ['Fault cases and tests', 'حالات أعطال واختبارات'], ['Read the signs, choose the check, name the cause', 'اقرا العلامات واختار الفحص وحدد السبب'])]]],
  };
  const cardArt = (a) => LN.artSvg(LN.art[a] ? a : 'cpump', { on: false });
  function band(k, back, t, d) { return h('div', { class: 'hx-band b-' + k }, h('button', { class: 'btn', id: 'hbBack', onclick: () => HB.up(), text: (EL.isRtl() ? '→ ' : '← ') + T(back) }), h('div', { class: 'grow' }, h('h2', { text: T(t) }), h('p', { text: T(d) })), h('span', { class: 'hx-pic', html: EL.hubArt[k]() })); }
  function section(k) {
    const B = BOXES.find((x) => x[0] === k), w = h('div', { class: 'hx' }); root.append(w); w.append(band(k, ['Home', 'الرئيسية'], B[1], B[2]));
    if (k === 'learn') { rooms(w); return; }
    if (k === 'safe') w.append(h('p', { class: 'hx-site', text: T(SITE) }));
    for (const [t, items] of SECTIONS[k]()) { const ok = items.filter((x) => x && EL.canGo(x.go)); if (!ok.length) continue;
      w.append(h('h3', { class: 'hx-sec', text: T(t) }), h('div', { class: 'ln-cards' }, ok.map((x) => h('button', { class: 'ln-card', type: 'button', 'data-go': x.go, onclick: () => { note(k); EL.go(x.go); } }, h('span', { class: 'ln-pic', html: cardArt(x.art) }), h('span', { class: 'grow' }, h('b', { text: T(x.t) }), h('small', { class: 'hx-d', text: x.d[2] ? x.d[2].slice(0, 3).map((q) => T(q.name)).join(EL.lang === 'ar' ? '، ' : ', ') : T(x.d) })))))); }
  }
  const SITE = ['This is training. On site, the site procedure, the work permit and the safety department decide, and your legal limits may differ from the numbers here.', 'ده تدريب. في الموقع، إجراء الموقع وتصريح الشغل وقسم السيفتي هم اللي بيقرروا، والحدود القانونية عندك ممكن تختلف عن الأرقام هنا.'];
  function rooms(w) {
    w.append(modeSeg()); const plant = h('div', { class: 'hb-plant' });
    for (const [id, arts] of ROOMS) { const b = LN.branches.find((x) => x.id === id), n = HB.list(id, st.mode).length; if (!n) continue;
      const pic = arts.filter((a) => LN.art[a]); plant.append(h('button', { class: 'hb-room r-' + id, 'data-b': id, onclick: () => { note('learn'); HB.open(id); } }, h('span', { class: 'hb-scene', html: pic.map((a) => LN.artSvg(a, { on: false })).join('') }), h('span', { class: 'hb-name' }, h('b', { text: T(b.t) }), h('small', { text: T(b.d) })), h('em', { text: String(n) }))); }
    w.append(h('div', { class: 'hb-bld' }, h('div', { class: 'hb-roof', 'aria-hidden': 'true' }), plant, h('div', { class: 'hb-ground', 'aria-hidden': 'true' })), h('div', { class: 'hx-foot' }, h('button', { class: 'btn', onclick: () => EL.record.open(), text: T(['My record', 'سجلي']) })));
  }
  HB.startOn = () => { try { return localStorage.getItem('ellab.start') === 'bench' ? 'bench' : 'hub'; } catch (e) { return 'hub'; } };
  function branch(id) {
    const b = LN.branches.find((x) => x.id === id); if (!b) { st.branch = null; HB.render(); return; }
    const av = MODES.map((m) => m[0]).filter((k) => HB.list(id, k).length); if (!av.includes(st.mode)) st.mode = av[0];
    root.append(band('learn', BOXES.find((x) => x[0] === (st.from || 'learn'))[1], b.t, b.d), modeSeg(id));
    const box = h('div', { class: 'ln-cards' }); root.append(box);
    for (const x of HB.list(id, st.mode)) {
      if (x.topic && !x.test) { const c = EL.learnUI.topicCard(x.topic); c.dataset.go = x.go; box.append(c); continue; }
      const t = x.topic; box.append(h('button', { class: 'ln-card', 'data-go': x.go, onclick: () => EL.go(x.go) }, h('span', { class: 'ln-pic', html: LN.artSvg(LN.art[x.art || (t && t.art)] ? x.art || t.art : b.art, { on: false }) }), h('span', { class: 'grow' }, h('b', { text: T(t ? t.t : x.t) }), h('small', { text: T(t ? ['3 levels, pass mark 80 %', '3 مستويات، النجاح من 80 %'] : x.d) })), t ? EL.learnUI.dots(t.id) : x.score ? h('span', { class: 'pill' + (x.score.s >= 80 ? ' ok' : ' warn'), text: String(x.score.s) }) : null));
    }
  }

  /* ---------- all sections menu (phones: the tab row is longer than the screen) ---------- */
  ui.sections = function () {
    const m = ui.modal([h('h3', { text: T(['All sections', 'كل الأقسام']) }), h('div', { class: 'hb-menu' }, ui.$$('#tabs .tab').map((t) => h('button', { class: 'btn' + (t.classList.contains('on') ? ' on' : ''), 'data-v': t.dataset.v, onclick: () => { m.remove(); if (t.dataset.v === 'hub') { st.box = null; st.tool = null; st.branch = null; st.case = null; } ui.show(t.dataset.v); }, text: t.textContent }))), EL.sign.line()]);
  };
})(typeof window !== 'undefined' ? window : globalThis);
