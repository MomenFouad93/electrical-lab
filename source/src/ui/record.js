/* My record: name, levels passed per topic, LOTO exams, certificate to print, Excel, and the supervisor's skill matrix from several trainees' files.
   Everything stays on the device; files move only when the person saves and sends them. */
(function (g) {
  const EL = g.EL, LN = EL.learn, ui = EL.ui, h = EL.h, $ = ui.$, T = ui.T;
  const RC = (EL.record = {}); let team = [];
  const lvName = (n) => (n ? T(LN.levels[n - 1].t) : '-');
  const today = () => new Date().toISOString().slice(0, 10);
  const safe = (s) => String(s || 'trainee').replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_|_$/g, '').slice(0, 40) || 'trainee';
  const mmss = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

  RC.open = function (tab) {
    const box = h('div', { class: 'rc' }), m = ui.modal([box]); m.classList.add('rc-m'); $('.box', m).classList.add('rc-box');
    const draw = (t) => { box.innerHTML = ''; box.append(h('div', { class: 'seg rc-tabs' }, [['me', ['My record', 'سجلي']], ['team', ['Team (supervisor)', 'الفريق (للمشرف)']]].map(([k, n]) => h('button', { class: 'btn' + (k === t ? ' on' : ''), 'data-k': k, onclick: () => draw(k), text: T(n) })))); (t === 'team' ? teamTab : meTab)(box, draw); };
    draw(tab || 'me'); return m;
  };
  function field(k, t, ph) { const p = LN.load(); return h('label', { class: 'rc-f' }, h('span', { text: T(t) }), h('input', { type: 'text', maxlength: 60, value: p[k] || '', placeholder: T(ph), 'data-k': k, oninput: (e) => { p[k] = e.target.value.slice(0, 60); LN.save(); } })); }
  function meTab(box) {
    const p = LN.load();
    box.append(h('div', { class: 'rc-who' }, field('who', ['Name', 'الاسم'], ['Your name', 'اسمك']), field('job', ['Job or team', 'الوظيفة أو الفريق'], ['For example: maintenance technician', 'مثلاً: فني صيانة'])));
    const tb = h('tbody', {}); let any = 0;
    for (const b of LN.branches) for (const t of LN.ofBranch(b.id)) { const x = p.topics[t.id], n = LN.levelOf(t.id); if (n) any++; tb.append(h('tr', {}, h('th', {}, h('button', { class: 'rc-l', onclick: (e) => { e.target.closest('.modal').remove(); EL.learnUI.open(t.id, 'test'); }, text: T(t.t) })), h('td', { text: LN.pct(t) + '%' }), ...[1, 2, 3].map((l) => { const q = x && x.q && x.q[l]; return h('td', { class: q ? (q.s >= LN.PASS ? 'ok' : 'warn') : '', text: q ? q.s + '%' : '-' }); }))); }
    box.append(h('div', { class: 'ln-tw' }, h('table', { class: 'ln-tb full rc-t' }, h('thead', {}, h('tr', {}, [['Topic', 'الموضوع'], ['Progress', 'التقدم'], ...LN.levels.map((l) => l.t)].map((c) => h('th', { text: T(c) })))), tb)));
    if (p.loto.length) box.append(h('h4', { text: T(['LOTO exams', 'امتحانات اللوتو']) }), h('ul', { class: 'rc-ul' }, p.loto.slice(0, 6).map((x) => h('li', {}, x.m + ': ', h('b', { class: 'ltr', text: x.s + '/100' }), ' ', h('span', { class: 'mute ltr', text: mmss(x.sec) + ', ' + x.at })))));
    box.append(h('div', { class: 'row wrap rc-act' },
      h('button', { class: 'btn pri', id: 'rcCert', disabled: any ? null : true, onclick: cert, text: T(['Certificate', 'الشهادة']) }),
      h('button', { class: 'btn', id: 'rcXl', onclick: myExcel, text: 'Excel' }),
      h('button', { class: 'btn', id: 'rcFile', onclick: () => { if (!p.who.trim()) { ui.toast(['Write your name first.', 'اكتب اسمك الأول.'], 'warn'); $('.rc-f input').focus(); return; } ui.download('lab_record_' + safe(p.who) + '.json', JSON.stringify(LN.recordOf(), null, 1)); }, text: T(['File for my supervisor', 'ملف للمشرف']) })));
    if (!any) box.append(h('p', { class: 'mute', text: T(['The certificate opens after you pass the first level of any topic (80 %).', 'الشهادة بتفتح لما تنجح في أول مستوى في أي موضوع (80 %).']) }));
  }

  /* ---------- print: a sheet over the app, no pop-up window (works in the installed app too) ---------- */
  RC.sheet = function (cls, ...kids) {
    const s = h('div', { class: 'prt ' + (cls || '') }, h('div', { class: 'prt-bar' }, h('button', { class: 'btn pri', onclick: () => g.print(), text: T(['Print or save as PDF', 'اطبع أو احفظ PDF']) }), h('button', { class: 'btn', 'data-close': 1, onclick: () => { s.remove(); if (!document.querySelector('.prt')) document.body.classList.remove('prting'); }, text: T(['Close', 'اقفل']) })), h('div', { class: 'prt-page' }, ...kids)); document.body.classList.add('prting'); document.body.append(s); return s;
  };
  function cert() {
    const p = LN.load(); if (!p.who.trim()) { ui.toast(['Write your name first.', 'اكتب اسمك الأول.'], 'warn'); $('.rc-f input').focus(); return; }
    const R = LN.topics.map((t) => [t, LN.levelOf(t.id)]).filter((x) => x[1]), d = (t, n) => (p.topics[t.id].q[n] || {});
    RC.sheet('cert', h('div', { class: 'ct' }, h('p', { class: 'ct-a', text: T(['Training certificate', 'شهادة تدريب']) }), h('h1', { text: p.who }), p.job ? h('p', { class: 'ct-j', text: p.job }) : null, h('p', { text: T(['passed these levels in Lab Hub, Electrical and Mechanical Lab', 'نجح في المستويات دي في لاب هاب، معمل الكهرباء والميكانيكا']) }),
      h('table', {}, h('tbody', {}, R.map(([t, n]) => h('tr', {}, h('th', { text: T(t.t) }), h('td', { text: lvName(n) }), h('td', { class: 'ltr', text: d(t, n).s + '%' }), h('td', { class: 'ltr', text: d(t, n).at }))))),
      h('div', { class: 'ct-s' }, h('div', {}, h('i', {}), h('span', { text: T(['Trainee', 'المتدرب']) })), h('div', {}, h('i', {}), h('span', { text: T(['Supervisor', 'المشرف']) })), h('div', {}, h('b', { class: 'ltr', text: today() }), h('span', { text: T(['Date', 'التاريخ']) }))),
      h('small', { text: T(['Self-study practice record from the app. It does not replace the company training and qualification procedure.', 'سجل تدريب ذاتي من التطبيق. مش بديل عن إجراء التدريب والتأهيل في الشركة.']) })));
  }

  /* ---------- Excel ---------- */
  const mark = (s) => (s == null ? '' : { v: s, s: s >= LN.PASS ? 'ok' : s >= 50 ? 'warn' : 'bad' });
  const head = (a) => a.map((x) => ({ v: Array.isArray(x) ? T(x) : x, s: 'h' }));
  const xl = (name, sheets) => ui.download(name, LN.xlsx(sheets), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  function myExcel() {
    const r = LN.recordOf(), rows = [[{ v: (r.who || '-') + (r.job ? ', ' + r.job : ''), s: 't' }], [], head([['Branch', 'الفرع'], ['Topic', 'الموضوع'], ['Level reached', 'المستوى'], ...LN.levels.map((l) => T(l.t) + ' %'), ['Date', 'التاريخ']])];
    for (const b of LN.branches) for (const t of LN.ofBranch(b.id)) { const x = r.topics[t.id] || { q: {} }, n = LN.levelOf(t.id); rows.push([T(b.t), T(t.t), lvName(n), ...[1, 2, 3].map((l) => mark(x.q[l] && x.q[l].s)), (n && x.q[n].at) || '']); }
    xl('lab_record_' + safe(r.who) + '.xlsx', [{ name: T(['Record', 'السجل']), rtl: EL.isRtl(), cols: [24, 44, 16, 12, 12, 12, 14], rows }, lotoSheet([r])]);
  }
  const lotoSheet = (L) => ({ name: 'LOTO', rtl: EL.isRtl(), cols: [26, 34, 12, 14, 14], freeze: 1, rows: [head([['Name', 'الاسم'], ['Machine', 'الماكينة'], ['Score /100', 'النتيجة /100'], ['Time (min)', 'الزمن (دقيقة)'], ['Date', 'التاريخ']]), ...L.flatMap((r) => r.loto.map((x) => [r.who, x.m, { v: x.s, s: x.s >= 90 ? 'ok' : x.s >= 70 ? 'warn' : 'bad' }, Math.round(x.sec / 6) / 10, x.at]))] });

  /* ---------- supervisor: skill matrix ---------- */
  function teamTab(box, draw) {
    const inp = h('input', { type: 'file', accept: '.json,application/json', multiple: true, id: 'rcOpen', class: 'rc-hid', onchange: async (e) => {
      let ok = 0, bad = 0, same = 0; for (const f of [...e.target.files].slice(0, 200)) { try { if (f.size > 400000) throw 0; const r = LN.cleanRecord(JSON.parse(await f.text())); if (!r) throw 0; if (r.who === '?') r.who = f.name.replace(/\.json$/i, '').replace(/[<>]/g, ' ').slice(0, 60); const i = team.findIndex((x) => (r.rid && x.rid ? x.rid === r.rid : x.who === r.who && x.job === r.job && !r.rid && !x.rid)); if (i >= 0) { r.who = team[i].who; team[i] = r; same++; } else { const base = r.who; for (let k = 2; team.some((x) => x.who === r.who); k++) r.who = base + ' (' + k + ')'; team.push(r); } ok++; } catch (x) { bad++; } }
      ui.toast(T(['Files opened: ', 'ملفات اتفتحت: ']) + ok + (same ? T([', updated: ', '، منهم تحديث: ']) + same : '') + (bad ? T([', not readable: ', '، ملفات مش مقروءة: ']) + bad : ''), bad ? 'warn' : 'ok'); draw('team'); } });
    box.append(h('p', { class: 'mute', text: T(['Each trainee sends you the file from "My record". Open them together to see who is ready for what. The files stay on this device.', 'كل متدرب يبعتلك الملف من "سجلي". افتحهم مع بعض تشوف مين جاهز لإيه. الملفات بتفضل على الجهاز ده.']) }),
      h('div', { class: 'row wrap rc-act' }, h('label', { class: 'btn pri', for: 'rcOpen', text: T(['Open trainees\' files', 'افتح ملفات المتدربين']) }), inp, !team.length ? h('button', { class: 'btn', id: 'rcDemo', onclick: () => { team = demoTeam(); draw('team'); }, text: T(['Show an example', 'وريني مثال']) }) : null, team.length ? h('button', { class: 'btn', id: 'rcTeamXl', onclick: teamExcel, text: T(['Skill matrix to Excel', 'سكيل ماتريكس إكسل']) }) : null, team.length ? h('button', { class: 'btn', onclick: () => { team = []; draw('team'); }, text: T(['Clear list', 'فضّي القايمة']) }) : null));
    if (!team.length) return;
    const Tp = LN.branches.flatMap((b) => LN.ofBranch(b.id));
    box.append(h('div', { class: 'ln-tw' }, h('table', { class: 'ln-tb full rc-mx' }, h('thead', {}, h('tr', {}, h('th', { text: T(['Name', 'الاسم']) }), Tp.map((t) => h('th', { text: T(t.t) })))), h('tbody', {}, team.map((r) => h('tr', {}, h('th', {}, r.who, r.job ? h('small', { class: 'mute', text: ' ' + r.job }) : null), Tp.map((t) => { const n = LN.levelOf(t.id, r); return h('td', { class: 'lv' + n, title: lvName(n), text: n || '' }); })))))),
      h('p', { class: 'mute', text: LN.levels.map((l) => l.n + ' = ' + T(l.t)).join(EL.isRtl() ? '، ' : ', ') }));
  }
  /* worked example: invented people, only to show what the matrix looks like */
  function demoTeam() { const L = [[3, 2, 0, 1, 2], [1, 1, 3, 2, 0], [2, 3, 1, 0, 1], [0, 1, 2, 3, 3]], day = today(); return [['Trainee A (example)', 'متدرب أ (مثال)'], ['Trainee B (example)', 'متدرب ب (مثال)'], ['Trainee C (example)', 'متدرب ج (مثال)'], ['Trainee D (example)', 'متدرب د (مثال)']].map((n, i) => { const topics = {}; LN.topics.forEach((t, k) => { const m = L[i][(k * 3 + i) % 5], q = {}; for (let l = 1; l <= m; l++) q[l] = { s: 80 + ((k * 7 + l * 5 + i * 3) % 4) * 5, at: day }; topics[t.id] = { seen: {}, modes: {}, q }; }); return { who: T(n), job: T([['Mechanical', 'ميكانيكا'], ['Electrical', 'كهرباء'], ['Utilities', 'يوتيليتيز'], ['Automation', 'أوتوميشن']][i]), at: day, rid: 'demo' + i, topics, loto: [{ m: T(['Example machine', 'ماكينة مثال']), s: 70 + i * 9, sec: 420 - i * 45, at: day }] }; }); }
  function teamExcel() {
    const Tp = LN.branches.flatMap((b) => LN.ofBranch(b.id)), need = (n) => (n ? { v: n, s: n === 3 ? 'ok' : n === 2 ? 'ok' : 'warn' } : { v: 0, s: 'bad' });
    const rows = [head([['Name', 'الاسم'], ['Job or team', 'الوظيفة أو الفريق'], ...Tp.map((t) => t.t), ['Average', 'المتوسط']]), ...team.map((r) => { const L = Tp.map((t) => LN.levelOf(t.id, r)); return [r.who, r.job, ...L.map(need), Math.round(L.reduce((a, b) => a + b, 0) / (L.length || 1) * 100) / 100]; }), [], [LN.levels.map((l) => l.n + ' = ' + T(l.t)).join(', ') + ', 0 = -']];
    const det = [head([['Name', 'الاسم'], ['Topic', 'الموضوع'], ...LN.levels.map((l) => T(l.t) + ' %'), ['Date', 'التاريخ']]), ...team.flatMap((r) => Tp.filter((t) => r.topics[t.id] && Object.keys(r.topics[t.id].q).length).map((t) => { const q = r.topics[t.id].q; return [r.who, T(t.t), ...[1, 2, 3].map((l) => mark(q[l] && q[l].s)), Object.values(q).map((x) => x.at).sort().pop() || '']; }))];
    xl('skill_matrix_' + today() + '.xlsx', [{ name: T(['Skill matrix', 'سكيل ماتريكس']), rtl: EL.isRtl(), cols: [26, 24, ...Tp.map(() => 15), 11], freeze: 1, rows }, { name: T(['Scores', 'النتايج']), rtl: EL.isRtl(), cols: [26, 44, 12, 12, 12, 14], freeze: 1, rows: det }, lotoSheet(team)]);
  }

  /* ---------- LOTO exam ---------- */
  RC.lotoDone = function (name, total, sec) { const p = LN.load(); p.loto.unshift({ m: name, s: total, sec, at: today() }); p.loto.length = Math.min(p.loto.length, 50); LN.save(); };
  RC.lotoReport = function (R, s, sec) {
    const p = LN.load(); RC.sheet('rep', h('h1', { text: T(['LOTO exam report', 'تقرير امتحان اللوتو']) }), h('table', { class: 'rp-h' }, h('tbody', {}, [[['Name', 'الاسم'], p.who || '................................'], [['Machine', 'الماكينة'], T(R.sc.name)], [['Date', 'التاريخ'], today()], [['Time taken', 'الزمن'], mmss(sec)], [['Score', 'النتيجة'], s.total + ' / 100']].map(([a, b]) => h('tr', {}, h('th', { text: T(a) }), h('td', { text: b }))))),
      h('table', {}, h('thead', {}, h('tr', {}, h('th', { text: T(['Step', 'الخطوة']) }), h('th', { text: T(['Points', 'النقط']) }))), h('tbody', {}, s.rows.map((r) => h('tr', {}, h('td', {}, h('b', { text: T(r.k) }), h('div', { text: T(r.note) })), h('td', { class: 'ltr', text: r.got + ' / ' + r.max }))), s.pen ? h('tr', {}, h('td', { text: T(['Penalties for mistakes', 'خصم الأخطاء']) }), h('td', { class: 'ltr', text: '-' + s.pen })) : null)),
      h('h2', { text: T(['Mistakes', 'الأخطاء']) }), R.mistakes.length ? h('ul', {}, R.mistakes.map((x) => h('li', { text: T(x.text) }))) : h('p', { text: T(['None', 'مفيش']) }),
      h('div', { class: 'ct-s' }, h('div', {}, h('i', {}), h('span', { text: T(['Trainee', 'المتدرب']) })), h('div', {}, h('i', {}), h('span', { text: T(['Supervisor', 'المشرف']) }))), h('small', { text: T(['Practice exam on a simulated machine. It does not authorise anyone to lock out real equipment.', 'امتحان تدريبي على ماكينة محاكاة. مش تصريح لحد يعزل معدة حقيقية.']) }));
  };
  RC.mmss = mmss;
})(typeof window !== 'undefined' ? window : globalThis);
