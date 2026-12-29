/* Lab Hub: first screen. Pick a branch (room of the plant) and a way of working (learn / practise / test).
   EL.go('kind:arg:arg') opens any place in the app; EL.canGo says if the target exists, so a dead button is never drawn. */
(function (g) {
  const EL = g.EL, LN = EL.learn, ui = EL.ui, h = EL.h, $ = ui.$, T = ui.T;
  const HB = (EL.hub = {}), KEY = 'ellab.hub';
  let root, st = { mode: 'learn', branch: null };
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
    auto: [L('prog', 'plc', ['Write a ladder program', 'اكتب برنامج لادر'], ['PLC editor with live simulation', 'محرر PLC بمحاكاة حية']), L('proj:tank', 'rawtank', ['Tank level with a PLC', 'مستوى تانك بـPLC'], ['Star-delta pump, level switches, faults', 'طلمبة ستار دلتا وحساسات مستوى وأعطال']), L('proj:filling', 'fill', ['Filling line with S7-1200', 'خط تعبئة بـS7-1200'], ['Panel, plant and program together', 'لوحة وعملية وبرنامج مع بعض'])],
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

  HB.init = function () { root = $('#hubRoot'); ui.onRefresh(() => { if (ui.view() === 'hub') HB.render(); }); };
  HB.onShow = () => HB.render();
  HB.open = function (b, mode) { st.branch = b || null; st.case = null; if (mode) st.mode = mode; save(); if (ui.view() !== 'hub') ui.show('hub'); else HB.render(); };
  HB.home = () => HB.open(null);
  HB.state = () => st;
  function modeSeg(b) { return h('div', { class: 'hb-modes', role: 'tablist' }, MODES.filter(([k]) => !b || HB.list(b, k).length).map(([k, n, d]) => h('button', { class: st.mode === k ? 'on' : '', role: 'tab', 'aria-selected': String(st.mode === k), 'data-mode': k, onclick: () => { st.mode = k; save(); HB.render(); } }, h('b', { text: T(n) }), h('small', { text: T(d) })))); }
  HB.render = function () { draw(); if (EL.nav) EL.nav.sync(); };
  function draw() {
    if (!root) return; root.innerHTML = ''; const top = root.parentElement;
    if (st.case) { EL.cases.render(root, st.case); top.scrollTop = 0; return; }
    if (st.branch) { branch(st.branch); top.scrollTop = 0; return; }
    const p = LN.load(), last = p.last && LN.map[p.last.id];
    root.append(h('div', { class: 'hb-head' }, h('h1', { text: T(['Electrical & Mechanical Hub', 'هاب الكهرباء والميكانيكا']) }), h('p', { text: T(['Choose how you want to work, then the room.', 'اختار عايز تشتغل إزاي، وبعدين اختار الأوضة.']) }),
      h('div', { class: 'hb-me' }, last ? h('button', { class: 'btn pri', id: 'hbLast', onclick: () => EL.learnUI.open(last.id, p.last.tab), text: T(['Continue: ', 'كمّل: ']) + T(last.t) }) : null, h('button', { class: 'btn', id: 'hbRec', onclick: () => EL.record.open(), text: T(['My record', 'سجلي']) }))), modeSeg());
    const plant = h('div', { class: 'hb-plant' });
    for (const [id, arts] of ROOMS) { const b = LN.branches.find((x) => x.id === id), n = HB.list(id, st.mode).length; if (!n) continue;
      const pic = arts.filter((a) => LN.art[a]); plant.append(h('button', { class: 'hb-room r-' + id, 'data-b': id, onclick: () => HB.open(id) }, h('span', { class: 'hb-scene', html: pic.map((a) => LN.artSvg(a, { on: false })).join('') }), h('span', { class: 'hb-name' }, h('b', { text: T(b.t) }), h('small', { text: T(b.d) })), h('em', { text: String(n) }))); }
    root.append(h('div', { class: 'hb-bld' }, h('div', { class: 'hb-roof', 'aria-hidden': 'true' }), plant, h('div', { class: 'hb-ground', 'aria-hidden': 'true' })));
    const foot = h('div', { class: 'hb-foot' });
    foot.append(h('button', { class: 'btn', onclick: () => EL.go('bench'), text: T(['My bench', 'المعمل بتاعي']) }), h('button', { class: 'btn', onclick: () => EL.go('projects'), text: T(['My projects', 'مشاريعي']) }));
    const th = h('button', { class: 'btn', id: 'hbTheme' }), lab = () => { th.textContent = EL.theme.get() === 'dark' ? '☀ ' + T(['Light', 'فاتح']) : '☾ ' + T(['Dark', 'داكن']); }; th.addEventListener('click', () => { EL.theme.set(EL.theme.get() === 'dark' ? 'light' : 'dark'); lab(); }); lab(); foot.append(th);
    const start = HB.startOn(); foot.append(h('label', { class: 'hb-start' }, h('span', { text: T(['Open the app on', 'افتح التطبيق على']) }), h('select', { id: 'hbStart', onchange: (e) => { try { localStorage.setItem('ellab.start', e.target.value); } catch (x) {} } }, [['hub', ['Home', 'الرئيسية']], ['bench', ['My bench', 'المعمل بتاعي']]].map(([v, n]) => h('option', { value: v, selected: start === v ? true : null, text: T(n) })))));
    root.append(foot);
  }
  HB.startOn = () => { try { return localStorage.getItem('ellab.start') === 'bench' ? 'bench' : 'hub'; } catch (e) { return 'hub'; } };
  function branch(id) {
    const b = LN.branches.find((x) => x.id === id); if (!b) { st.branch = null; HB.render(); return; }
    const av = MODES.map((m) => m[0]).filter((k) => HB.list(id, k).length); if (!av.includes(st.mode)) st.mode = av[0];
    root.append(h('div', { class: 'ln-head' }, h('button', { class: 'btn', id: 'hbBack', onclick: () => HB.open(null), text: (EL.isRtl() ? '→ ' : '← ') + T(['Home', 'الرئيسية']) }), h('div', { class: 'grow' }, h('h2', { text: T(b.t) }), h('p', { class: 'mute', text: T(b.d) }))), modeSeg(id));
    const box = h('div', { class: 'ln-cards' }); root.append(box);
    for (const x of HB.list(id, st.mode)) {
      if (x.topic && !x.test) { const c = EL.learnUI.topicCard(x.topic); c.dataset.go = x.go; box.append(c); continue; }
      const t = x.topic; box.append(h('button', { class: 'ln-card', 'data-go': x.go, onclick: () => EL.go(x.go) }, h('span', { class: 'ln-pic', html: LN.artSvg(LN.art[x.art || (t && t.art)] ? x.art || t.art : b.art, { on: false }) }), h('span', { class: 'grow' }, h('b', { text: T(t ? t.t : x.t) }), h('small', { text: T(t ? ['3 levels, pass mark 80 %', '3 مستويات، النجاح من 80 %'] : x.d) })), t ? EL.learnUI.dots(t.id) : x.score ? h('span', { class: 'pill' + (x.score.s >= 80 ? ' ok' : ' warn'), text: String(x.score.s) }) : null));
    }
  }

  /* ---------- all sections menu (phones: the tab row is longer than the screen) ---------- */
  ui.sections = function () {
    const m = ui.modal([h('h3', { text: T(['All sections', 'كل الأقسام']) }), h('div', { class: 'hb-menu' }, ui.$$('#tabs .tab').map((t) => h('button', { class: 'btn' + (t.classList.contains('on') ? ' on' : ''), 'data-v': t.dataset.v, onclick: () => { m.remove(); if (t.dataset.v === 'hub') { st.branch = null; st.case = null; } ui.show(t.dataset.v); }, text: t.textContent })))]);
  };
})(typeof window !== 'undefined' ? window : globalThis);
