/* Learning mode: registry, branches, progress store, photo links, Excel writer. No DOM here (Node-testable).
   Topics are data files src/learn_<name>.js (EL.learn.add), drawings are src/learn_art*.js (EL.learn.addArt).
   Format: tools/LEARN_FORMAT.md. Check: node test/t_learn.js */
(function (g) {
  const EL = (g.EL = g.EL || {});
  const LN = (EL.learn = { topics: [], map: {}, art: {}, sims: {} });

  /* ---------- branches of the Lab Hub ---------- */
  LN.branches = [
    { id: 'water', t: ['Water and process', 'المية والبروسيس'], d: ['Purified water, WFI, loops, sanitisation, CIP / SIP', 'المية النقية وWFI واللوب والتعقيم وCIP / SIP'], art: 'ro' },
    { id: 'util', t: ['Utilities', 'اليوتيليتيز'], d: ['Boilers and steam, chillers, compressed air, waste water', 'الغلايات والبخار والتشيلرات والهوا المضغوط والصرف'], art: 'firetube' },
    { id: 'hvac', t: ['HVAC and cleanrooms', 'التكييف والغرف النضيفة'], d: ['AHU, filters, pressures, temperature and humidity', 'وحدات المناولة والفلاتر والضغوط والحرارة والرطوبة'], art: 'ahu' },
    { id: 'elec', t: ['Electrical', 'الكهرباء'], d: ['Transformers, generators, panels, motors, fault finding', 'المحولات والمولدات واللوحات والمواتير وتتبع الأعطال'], art: 'oiltx' },
    { id: 'mech', t: ['Mechanical', 'الميكانيكا'], d: ['Pumps, valves, heat exchangers, bearings, seals', 'الطلمبات والمحابس والمبادلات والبلي والسيلات'], art: 'cpump' },
    { id: 'auto', t: ['Automation and PLC', 'الأوتوميشن والـPLC'], d: ['Ladder, S7-1200, sensors, control loops', 'اللادر وS7-1200 والحساسات ولوبات التحكم'], art: 'plc' },
    { id: 'prod', t: ['Pharma production', 'الإنتاج الدوائي'], d: ['Solid dosage, sterile filling, packaging', 'الأقراص والتعبئة المعقمة والتغليف'], art: 'press' },
    { id: 'safe', t: ['Safety and LOTO', 'السلامة واللوتو'], d: ['Isolation, stored energy, electrical safety', 'العزل والطاقة المخزونة وسلامة الكهرباء'], art: 'padlock' },
  ];
  LN.levels = [
    { n: 1, t: ['Beginner', 'مبتدئ'], d: ['What it is and why it is there', 'هو إيه وموجود ليه'] },
    { n: 2, t: ['Operator', 'مشغّل'], d: ['How to run it, clean it and read it', 'إزاي تشغله وتنضفه وتقرا أرقامه'] },
    { n: 3, t: ['Engineer', 'مهندس'], d: ['Sizing, limits, faults, qualification', 'الاختيار والحدود والأعطال والتأهيل'] },
  ];
  LN.PASS = 80;

  /* media colours: [stroke, English, Arabic] */
  LN.media = {
    raw: ['#4f8fb8', 'City / raw water', 'مية المدينة / خام'], soft: ['#3fb0c9', 'Treated water', 'مية معالجة'], ro: ['#2f9fe0', 'RO permeate', 'مية بعد الـRO'],
    pw: ['#2a6fe0', 'Purified water', 'مية نقية PW'], wfi: ['#6a4fd0', 'WFI', 'مية الحقن WFI'], hot: ['#e5533d', 'Hot water', 'مية سخنة'],
    steam: ['#e08a2e', 'Steam', 'بخار'], cond: ['#b98b5a', 'Condensate', 'كوندنسيت'], drain: ['#8a93a3', 'Drain / reject', 'صرف / ريجيكت'], chem: ['#b04fc0', 'Chemical', 'كيماوي'],
    chw: ['#2f7fe6', 'Chilled water supply', 'مية متلجة رايحة'], chwr: ['#7fb4f0', 'Chilled water return', 'مية متلجة راجعة'], cw: ['#3a9a78', 'Condenser water supply', 'مية كوندنسر رايحة'], cwr: ['#d08a4a', 'Condenser water return', 'مية كوندنسر راجعة'],
    refl: ['#3f9a52', 'Refrigerant liquid', 'فريون سايل'], refg: ['#9ccf6a', 'Refrigerant gas', 'فريون غاز'], air: ['#5aa9c4', 'Compressed air', 'هوا مضغوط'], supply: ['#3f8fe0', 'Supply air', 'هوا سبلاي'], ret: ['#d9a13a', 'Return air', 'هوا راجع'],
    fresh: ['#5fb56a', 'Fresh air', 'هوا فريش'], exh: ['#9a8f86', 'Exhaust', 'عادم'], gas: ['#e0b020', 'Fuel gas', 'غاز وقود'], fuel: ['#8a6a2a', 'Diesel', 'سولار'], oil: ['#b8922a', 'Oil', 'زيت'],
    mv: ['#d0342c', 'Medium voltage', 'جهد متوسط'], lv: ['#f08a24', 'Low voltage', 'جهد منخفض'], dc: ['#7a5fd0', 'DC', 'تيار مستمر'], prod: ['#c9a27a', 'Product', 'المنتج'], sterile: ['#1fa08a', 'Sterile product', 'منتج معقم'], n2: ['#6b7fd6', 'Nitrogen', 'نيتروجين'], sludge: ['#7a5a3a', 'Sludge', 'حمأة'], waste: ['#8f7a4a', 'Waste water', 'مية صرف'],
  };

  LN.addArt = function (id, a) { if (typeof a === 'function') a = { w: 200, h: 200, draw: a }; LN.art[id] = a; return a; };
  LN.add = function (t) {
    t.items = t.items || {}; t.opts = t.opts || []; t.nodes = t.nodes || []; t.pipes = t.pipes || []; t.modes = t.modes || []; t.quiz = t.quiz || []; t.journey = t.journey || [];
    LN.topics.push(t); LN.map[t.id] = t; return t;
  };
  LN.ofBranch = (b) => LN.topics.filter((t) => t.branch === b).sort((x, y) => (x.order || 50) - (y.order || 50));
  LN.defaults = (t) => { const o = {}; for (const x of t.opts) o[x.id] = x.d; return o; };
  /* value or function of the chosen options */
  LN.val = (v, o) => (typeof v === 'function' ? v(o) : v);
  LN.vis = (x, o) => (x.when ? !!x.when(o) : true);

  /* ---------- quiz building ---------- */
  function shuffle(a, rnd) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  LN.shuffle = shuffle;
  /* questions of one level: the written ones, then (level 1) "what is this?" pictures and (level 2) "what comes next?" from the journey */
  LN.buildQuiz = function (t, lv, o, rnd) {
    rnd = rnd || Math.random; o = o || LN.defaults(t);
    const out = t.quiz.filter((q) => (q.lv || 1) === lv).map((q) => ({ q: q.q, why: q.why, a: shuffle(q.a.map((x, i) => ({ t: x, ok: i === (q.ok || 0) })), rnd) }));
    const ids = Object.keys(t.items).filter((k) => t.items[k].art && LN.art[t.items[k].art] && !t.items[k].noquiz);
    if (lv === 1 && ids.length >= 4) for (const k of shuffle(ids, rnd).slice(0, 3)) {
      const nm = new Set([t.items[k].t[0]]), w = [];
      for (const x of shuffle(ids, rnd)) { const n = t.items[x].t; if (!nm.has(n[0]) && t.items[x].art !== t.items[k].art) { nm.add(n[0]); w.push(n); } if (w.length === 3) break; }
      if (w.length === 3) out.push({ q: ['What is this?', 'ده إيه؟'], art: t.items[k].art, why: LN.val(t.items[k].what, o), a: shuffle([{ t: t.items[k].t, ok: true }].concat(w.map((n) => ({ t: n, ok: false }))), rnd) });
    }
    const on = {}; for (const n of t.nodes) if (LN.vis(n, o)) on[n.id] = t.items[n.item];
    /* only cards that are on the map with these options, by the name shown on the card */
    const J = t.journey.filter((s) => LN.vis(s, o) && on[s.n]).map((s) => ({ t: t.nodes.find((n) => n.id === s.n).t || on[s.n].t }));
    if (lv === 2 && J.length >= 6 && !t.noNext) for (const i of shuffle(J.slice(0, -1).map((_, i) => i), rnd).slice(0, 2)) {
      const cur = J[i], nx = J[i + 1]; if (cur.t[0] === nx.t[0]) continue;
      const w = shuffle(J.filter((_, j) => Math.abs(j - i) > 1).map((s) => s.t).filter((n, j, A) => n[0] !== nx.t[0] && n[0] !== cur.t[0] && A.findIndex((m) => m[0] === n[0]) === j), rnd).slice(0, 3);
      if (w.length === 3) out.push({ q: ['What comes right after this stage: ' + cur.t[0] + '?', 'إيه اللي بييجي على طول بعد: ' + cur.t[1] + '؟'], a: shuffle([{ t: nx.t, ok: true }].concat(w.map((n) => ({ t: n, ok: false }))), rnd) });
    }
    return out;
  };

  /* ---------- progress: localStorage "ellab.learn" ---------- */
  const KEY = 'ellab.learn';
  const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const blank = () => ({ v: 1, rid: rid(), who: '', job: '', topics: {}, loto: [], last: null });
  LN.load = function () { if (LN._p) return LN._p; let p = null; try { p = JSON.parse(g.localStorage.getItem(KEY) || 'null'); } catch (e) {} if (!p || typeof p !== 'object' || !p.topics) p = blank(); if (!Array.isArray(p.loto)) p.loto = []; if (!p.rid) p.rid = rid(); return (LN._p = p); };
  LN.save = function () { try { g.localStorage.setItem(KEY, JSON.stringify(LN._p)); } catch (e) {} };
  LN.prog = function (id) { const p = LN.load(); return (p.topics[id] = p.topics[id] || { seen: {}, modes: {}, q: {} }); };
  LN.markSeen = function (id, k) { const x = LN.prog(id); if (!x.seen[k]) { x.seen[k] = 1; LN.save(); } };
  LN.markMode = function (id, k) { const x = LN.prog(id); if (!x.modes[k]) { x.modes[k] = 1; LN.save(); } };
  LN.setScore = function (id, lv, s) { const x = LN.prog(id), old = x.q[lv]; x.q[lv] = { s: Math.max(s, old ? old.s : 0), last: s, n: (old ? old.n : 0) + 1, at: !old || s >= old.s ? new Date().toISOString().slice(0, 10) : old.at }; LN.save(); };
  /* highest level passed, counted from 1 up (level 3 alone does not count without 1 and 2) */
  LN.levelOf = function (id, p) { const x = (p || LN.load()).topics[id]; let n = 0; if (x && x.q) for (const l of [1, 2, 3]) { if (x.q[l] && x.q[l].s >= LN.PASS) n = l; else break; } return n; };
  LN.pct = function (t) { const x = LN.load().topics[t.id]; if (!x) return 0; const it = Object.keys(t.items).length || 1, md = t.modes.length;
    const a = Math.min(1, Object.keys(x.seen || {}).filter((k) => t.items[k]).length / it), b = md ? Math.min(1, Object.keys(x.modes || {}).length / md) : a, c = LN.levelOf(t.id) / 3; return Math.round((a * 0.3 + b * 0.2 + c * 0.5) * 100); };
  /* the file a trainee gives to the supervisor; cleaned on the way in */
  LN.recordOf = function () { const p = LN.load(); return { app: 'emlab-record', v: 1, rid: p.rid, who: p.who, job: p.job, at: new Date().toISOString().slice(0, 10), topics: p.topics, loto: p.loto }; };
  LN.cleanRecord = function (r) {
    if (!r || r.app !== 'emlab-record' || typeof r.topics !== 'object') return null;
    const s = (v, n) => String(v == null ? '' : v).replace(/[<>\u0000-\u001f]/g, ' ').trim().slice(0, n), num = (v) => Math.max(0, Math.min(100, Math.round(+v || 0)));
    const o = { app: 'emlab-record', v: 1, rid: s(r.rid, 24), who: s(r.who, 60) || '?', job: s(r.job, 60), at: s(r.at, 10), topics: {}, loto: [] };
    for (const t of LN.topics) { const x = r.topics[t.id]; if (!x) continue; const q = {}; for (const l of [1, 2, 3]) if (x.q && x.q[l]) q[l] = { s: num(x.q[l].s), at: s(x.q[l].at, 10) }; o.topics[t.id] = { seen: {}, modes: {}, q, nseen: Math.min(500, Object.keys(x.seen || {}).length) }; }
    if (Array.isArray(r.loto)) o.loto = r.loto.slice(0, 50).map((x) => ({ m: s(x && x.m, 80), s: num(x && x.s), sec: Math.max(0, Math.round(+(x && x.sec) || 0)), at: s(x && x.at, 10) }));
    return o;
  };

  /* ---------- photos (Wikimedia Commons, open licences only) ----------
     learn_photos.js holds only the exact file names. The author, licence and thumbnail address are read live from the Commons API,
     and a photo is shown only when its licence is an open one (LN.openLicence). */
  LN.photoPage = (f) => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f.replace(/ /g, '_'));
  LN.photoSearch = (q) => 'https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image&search=' + encodeURIComponent(q);
  LN.photoApi = (files, w) => 'https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&prop=imageinfo&iiprop=url%7Csize%7Cextmetadata&iiurlwidth=' + (w || 960) + '&iiextmetadatafilter=Artist%7CLicenseShortName%7CLicenseUrl%7CImageDescription&titles=' + files.map((f) => encodeURIComponent('File:' + f)).join('%7C');
  LN.openLicence = (l) => /^(cc0|cc[ -]by([ -]sa)?[ -]\d|cc-by|public domain|pd\b|pdm|no restrictions|attribution\b)/i.test(String(l || '').trim()) && !/\b(nc|nd)\b/i.test(l);
  LN.photoMeta = function (json) { const out = {}; const q = json && json.query; if (!q) return out; const back = {}; for (const n of q.normalized || []) back[n.to] = n.from;
    const txt = (h, n) => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&[a-z]+;|&#\d+;/gi, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 80);
    for (const p of q.pages || []) { const i = p.imageinfo && p.imageinfo[0]; if (!i) continue; const m = i.extmetadata || {}, v = (k) => (m[k] ? m[k].value : ''), u = i.thumburl || i.url; if (!/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(u || '')) continue;
      out[(back[p.title] || p.title).replace(/^File:/, '')] = { u, a: txt(v('Artist')) || '?', l: txt(v('LicenseShortName')), ds: txt(v('ImageDescription'), 220), lu: /^https?:\/\//.test(v('LicenseUrl')) ? v('LicenseUrl') : '' }; }
    return out; };

  /* ---------- small .xlsx writer (stored zip). sheets: [{name, cols:[w], rows:[[cell]]}], cell = value or {v, s:'h'|'ok'|'warn'|'bad'|'t'} ---------- */
  LN.xlsx = function (sheets) {
    const X = (s) => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const col = (n) => { let s = ''; n++; while (n) { s = String.fromCharCode(65 + ((n - 1) % 26)) + s; n = Math.floor((n - 1) / 26); } return s; };
    const ST = { '': 0, h: 1, ok: 2, warn: 3, bad: 4, t: 5 }, HD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', NS = 'http://schemas.openxmlformats.org/', files = [];
    const add = (name, s) => files.push([name, new TextEncoder().encode(s)]);
    add('[Content_Types].xml', HD + `<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`);
    add('_rels/.rels', HD + `<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
    add('xl/workbook.xml', HD + `<workbook xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${NS}officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${X(s.name).replace(/[\\/?*[\]:]/g, ' ').slice(0, 31)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`);
    add('xl/_rels/workbook.xml.rels', HD + `<Relationships xmlns="${NS}package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${NS}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${NS}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
    const fill = (c) => `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/></patternFill></fill>`, fnt = (c, b, z) => `<font>${b ? '<b/>' : ''}<sz val="${z || 11}"/><color rgb="FF${c}"/><name val="Century Gothic"/></font>`;
    add('xl/styles.xml', HD + `<styleSheet xmlns="${NS}spreadsheetml/2006/main"><fonts count="3">${fnt('242269')}${fnt('FFFFFF', 1)}${fnt('242269', 1, 14)}</fonts><fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fill('242269')}${fill('E3F1D3')}${fill('FFF3C4')}${fill('FCDCD6')}</fills><borders count="2"><border/><border><left style="thin"><color rgb="FFD3DEF2"/></left><right style="thin"><color rgb="FFD3DEF2"/></right><top style="thin"><color rgb="FFD3DEF2"/></top><bottom style="thin"><color rgb="FFD3DEF2"/></bottom></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="6">${[[0, 0, 1], [1, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1], [2, 0, 0]].map(([f, l, b]) => `<xf fontId="${f}" fillId="${l}" borderId="${b}" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>`).join('')}</cellXfs></styleSheet>`);
    sheets.forEach((s, i) => add(`xl/worksheets/sheet${i + 1}.xml`, HD + `<worksheet xmlns="${NS}spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"${s.rtl ? ' rightToLeft="1"' : ''}${s.freeze ? `><pane ySplit="${s.freeze}" topLeftCell="A${s.freeze + 1}" activePane="bottomLeft" state="frozen"/></sheetView>` : '/>'}</sheetViews><cols>${(s.cols || [20]).map((w, c) => `<col min="${c + 1}" max="${c + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${s.rows.map((r, y) => `<row r="${y + 1}">${r.map((c, x) => { const o = c && typeof c === 'object' ? c : { v: c }, ref = col(x) + (y + 1), st = ST[o.s || ''] || 0; return o.v == null || o.v === '' ? `<c r="${ref}" s="${st}"/>` : typeof o.v === 'number' ? `<c r="${ref}" s="${st}"><v>${o.v}</v></c>` : `<c r="${ref}" s="${st}" t="inlineStr"><is><t xml:space="preserve">${X(o.v)}</t></is></c>`; }).join('')}</row>`).join('')}</sheetData></worksheet>`));
    /* zip, method 0 */
    const T = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; }
    const crc = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
    const parts = [], cen = []; let off = 0;
    const le = (...a) => { const o = []; for (const [v, n] of a) for (let i = 0; i < n; i++) o.push((v >>> (8 * i)) & 255); return new Uint8Array(o); };
    for (const [name, data] of files) { const nm = new TextEncoder().encode(name), c = crc(data), hd = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x21, 2], [c, 4], [data.length, 4], [data.length, 4], [nm.length, 2], [0, 2]];
      const loc = le([0x04034b50, 4], ...hd); parts.push(loc, nm, data); cen.push([le([0x02014b50, 4], [20, 2], ...hd, [0, 2], [0, 2], [0, 2], [0, 4], [off, 4]), nm]); off += loc.length + nm.length + data.length; }
    let cl = 0; const st = off; for (const [a, b] of cen) { parts.push(a, b); cl += a.length + b.length; }
    parts.push(le([0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [cl, 4], [st, 4], [0, 2]));
    const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let p = 0; for (const x of parts) { out.set(x, p); p += x.length; } return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
