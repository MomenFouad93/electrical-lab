/* Regression tests for the engineering fixes of 2026-12-29: each check compares the app with a hand calculation. */
const EL = require('./load.js');
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
const near = (a, b, tol) => Math.abs(a - b) <= tol, M = { mains: true };
const run = (c, s, dt) => EL.runSeconds(c, s, M, dt);

/* ---------- 1. single phasing and load-dependent current ---------- */
function motor(o) {
  const In = EL.motorPlate({ type: 'MOT3', props: { kw: o.kw || 7.5, poles: 4, volt: o.volt } }).i400, ol = o.dev !== 'MPCB';
  const c = EL.build({ parts: [['G1', 'SRC3', 0, 0], ['Q1', 'MCB3', 0, 100, { rating: 63, curve: 'D' }], ['F', o.dev || 'OL', 0, 200, { set: In }], ['M1', 'MOT3', 0, 400, { kw: o.kw || 7.5, conn: o.conn, volt: o.volt, load: o.load }]],
    wires: [['G1.L1', 'Q1.1'], ['G1.L2', 'Q1.3'], ['G1.L3', 'Q1.5'], ['Q1.2', 'F.1'], ['Q1.4', 'F.3'], ['Q1.6', 'F.5'], ['F.2', 'M1.U1'], ['F.4', 'M1.V1'], ['F.6', 'M1.W1'], ['G1.PE', 'M1.PE']] });
  c.wires.forEach((w) => (w.mm2 = 16));
  const P = (t) => c.parts.find((p) => p.tag === t); P('Q1').state.on = true; if (!ol) P('F').state.on = true;
  if (o.lost0) c.wires[8].cut = true;
  const I = () => Math.max(...[0, 1, 2].map((i) => EL.eRead(c.sim, P('F').id, 'k' + i).iac));
  return { c, In, m: P('M1').state, f: P('F').state, I, cut: () => (c.wires[8].cut = true) };
}
for (const [conn, volt] of [['delta', '400D'], ['star', '230D']]) {
  const x = motor({ conn, volt, load: 1 }); run(x.c, 8); const i3 = x.I();
  x.cut(); let t = 0; run(x.c, 2); t = 2; const i2 = x.I(), w = x.m.w; while (!x.f.tripped && t < 600) { EL.tick(x.c, 0.05, M); t += 0.05; }
  const k = i2 / x.In, hand = 508 / 4 / (k * k - 1); // phase-loss relay: a quarter of the class 10 time
  ok(near(i2 / i3, Math.sqrt(3), 0.15) && w > 0.9, conn + ': one line lost at full load ' + i3.toFixed(1) + ' -> ' + i2.toFixed(1) + ' A, ' + (i2 / i3).toFixed(2) + ' x (hand 1.73), keeps turning');
  ok(x.f.tripped && near(t, hand, 0.2 * hand), conn + ': overload set to In trips after ' + t.toFixed(0) + ' s (hand ' + hand.toFixed(0) + ')');
  const y = motor({ conn, volt, load: 0.3, lost0: true }); run(y.c, 2); const full = motor({ conn, volt, load: 0.3 }); run(full.c, 0.1);
  ok(y.m.w === 0 && near(y.I() / full.I(), 0.87, 0.03), conn + ': does not start on two lines, hums at ' + y.I().toFixed(0) + ' A = ' + (y.I() / full.I()).toFixed(2) + ' x the 3-phase starting current (hand 0.87)');
  run(y.c, 20); ok(y.f.tripped, conn + ': the overload clears the stalled motor');
}
{ const x = motor({ conn: 'delta', volt: '400D', load: 1, dev: 'MPCB' }); run(x.c, 8); x.cut(); run(x.c, 90); ok(x.f.tripped, 'MPCB set to In trips on a lost line within 90 s'); }
{ // I / In = hypot(0.82 T, 0.42 + 0.152 T²), T = shaft torque / rated
  for (const load of [0.3, 0.6, 1]) { const x = motor({ conn: 'delta', volt: '400D', load }); run(x.c, 8); const T = load * (0.1 + 0.9 * x.m.w ** 2), h = Math.hypot(0.82 * T, 0.42 + 0.152 * T * T); ok(near(x.m.amps / x.In, h, 0.02), 'load ' + load * 100 + ' %: ' + (x.m.amps / x.In).toFixed(2) + ' In (hand ' + h.toFixed(2) + ')'); }
  const c = EL.loadTemplate('vfd'), v = c.parts.find((p) => p.type === 'VFD'), m = c.parts.find((p) => p.type === 'MOT3');
  for (const p of c.parts) if (/MCB|MPCB|ISOL/.test(p.type)) p.state.on = true;
  Object.assign(v.props, { ctrl: 'key', ref: 'key', fset: 25, kw: 11, ramp: 5 }); m.props.kw = 11; v.state.kRun = true; run(c, 15);
  ok(!v.state.fault && near(m.state.amps / EL.motorPlate(m).i400, 0.47, 0.03), 'VFD at 25 Hz on a pump load: ' + (m.state.amps / EL.motorPlate(m).i400).toFixed(2) + ' In (hand 0.47, mostly magnetising)');
}

/* ---------- 2. integer DIV (the SCL side is in t_scl.js) ---------- */
{
  const c = EL.newCircuit(), p = EL.addPart(c, 'PLC24', 0, 0, null, 'K'), prog = (a, b) => JSON.stringify({ nets: [{ c: '', s: [], o: [{ t: 'DIV', a: String(a), b: String(b), out: 'MW10' }] }] });
  for (const [a, b, r] of [[7, 2, 3], [-7, 2, -3], [7, -2, -3], [8, 2, 4], [1, 3, 0]]) { p.props.lad = prog(a, b); EL.ladder.run(p, p.state, 0.05, c, 6); ok(p.state.mw[10] === r, 'DIV Int ' + a + ' / ' + b + ' = ' + p.state.mw[10]); }
  p.props.lad = prog('MW12', 'T1'); const s = EL.scl.convert(p, c).scl; ok(/DINT_TO_INT\(TRUNC\(/.test(s), 'SCL: a Real quotient is cut with TRUNC, not rounded');
}

/* ---------- 3. tank heat loss ---------- */
for (const [vol, ins, lo, hi] of [[1000, false, 1.8, 2.1], [1000, true, 0.2, 0.5], [300, true, 0.2, 0.6], [5000, false, 0.9, 1.3]]) {
  const c = EL.newCircuit(); c.plant = EL.plant.build({ units: [['T1', 'TANK', 0, 0, { vol, lvl0: 80, t0: 80, ins, sw: [] }]], pipes: [] });
  run(c, 3600, 1); const d = 80 - EL.plant.byTag(c.plant, 'T1').state.T; ok(d >= lo && d <= hi, vol + ' L ' + (ins ? 'insulated' : 'bare') + ' at 80 °C loses ' + d.toFixed(2) + ' °C in 1 h');
}

/* ---------- 4. RO osmotic pressure ---------- */
{
  const c = EL.projects.load('water'); run(c, 200); const pl = c.plant, by = (t) => EL.plant.byTag(pl, t);
  for (const [t, pi, flow, bar] of [['RO1', 0.38, 2.83, 13.3], ['RO2', 0.02, 2.36, 10.3]]) {
    const s = by(t).state, cond = pl._W[by(t).id + '.in'][0], R = s.rec / 100, h = 0.65 * cond * 0.7 / 1000 * Math.log(1 / (1 - R)) / R;
    ok(near(s.osm, h, 0.01) && near(s.osm, pi, 0.02), t + ' osmotic ' + s.osm.toFixed(3) + ' bar (hand ' + h.toFixed(3) + ')');
    ok(near(s.qp * 3.6, flow, 0.06) && near(s.pin, bar, 0.4), t + ' keeps its design point: ' + (s.qp * 3.6).toFixed(2) + ' m³/h at ' + s.pin.toFixed(1) + ' bar');
  }
  const o = JSON.parse(EL.serialize(EL.projects.load('water'))); o.plant.units.find((u) => u.tag === 'RO2').props.area = 5;
  ok(EL.plant.byTag(EL.deserialize(o).plant, 'RO2').props.area === 2, 'a water project saved before the change gets the new pass 2 area');
}

/* ---------- 6. PLC inputs, analog over-range, PNP output, text PLC memory ---------- */
{
  const c = EL.build({ parts: [['G', 'DC24', 0, 0], ['K', 'PLC24', 0, 200, { prog: 'M0 = (I0 or M0)\nQ0 = M0\nQ1 = SR(I0, I1)\nQ2 = TON(I2, 2)' }], ['B', 'PROX', 300, 0], ['KA', 'RLY2', 400, 200, { coil: '24VDC' }], ['H', 'LAMP', 500, 200, { volt: '24VDC' }], ['S', 'PB_NO', 200, 0], ['R', 'RES', 300, 300, { r: 500 }], ['TX', 'TX', 300, 200]],
    wires: [['G.pos', 'K.LP'], ['G.neg', 'K.M'], ['G.pos', 'S.3'], ['S.4', 'K.I0'], ['G.pos', 'K.I2'], ['G.pos', 'B.BN'], ['G.neg', 'B.BU'], ['B.BK', 'KA.A1'], ['KA.A2', 'G.neg'], ['B.BK', 'H.X1'], ['H.X2', 'G.neg'], ['G.pos', 'TX.pos'], ['TX.neg', 'K.AI0'], ['K.AI0', 'R.A'], ['R.B', 'G.neg']] });
  const P = (t) => c.parts.find((p) => p.tag === t), K = P('K').state;
  P('S').state.act = true; P('B').state.target = true; P('TX').fault = 'high'; run(c, 1);
  ok(near(EL.eRead(c.sim, P('K').id, 'i0').idc * 1000, 4, 0.05), 'PLC input draws ' + (EL.eRead(c.sim, P('K').id, 'i0').idc * 1000).toFixed(2) + ' mA at 24 V');
  const vo = c.sim.vdc(EL.P(P('B'), 'BK'), EL.P(P('G'), 'neg')); ok(vo > 22 && P('KA').state.closed && P('H').state.b > 0.9 && P('B').state.active, 'PNP output with relay + lamp: ' + vo.toFixed(1) + ' V, no overload trip');
  const n = EL.ladder.mem(K, 6, 8).word('IW64'), v = 0.0215 * 500 * 100000 / 100500; ok(near(K.ai[0], v, 0.02) && near(n, v / 10 * 27648, 60), '21.5 mA on 500 Ω: ' + K.ai[0].toFixed(2) + ' V = ' + n + ' (hand ' + Math.round(v / 10 * 27648) + '), above 27648');
  const w = (x) => EL.ladder.mem({ ai: [x, 0] }, 6, 8).word('IW64'); ok(w(11.75) === 32486 && w(11.8) === 32767 && w(10) === 27648, 'over-range to 11.76 V, then 32767');
  run(c, 2); P('S').state.act = false; run(c, 0.5); ok(K.q[0] && K.q[1] && K.q[2], 'text PLC: memory bit, latch and timer are on');
  P('G').props.volt = 12; run(c, 0.5); ok(!K.sup, 'supply lost'); P('G').props.volt = 24; run(c, 0.5);
  ok(!K.q[0] && !K.q[1] && !K.q[2], 'after a power cut the memory bit, the latch and the timer start from zero'); run(c, 2); ok(K.q[2], 'the timer runs again from the start');
  P('S').state.act = true; run(c, 0.3); P('S').state.act = false; K.run = false; run(c, 0.3); K.run = true; run(c, 0.3); ok(!K.q[0] && !K.q[1], 'STOP -> RUN clears them too');
}

/* ---------- 7. ACB shutters cover the clusters when racked out ---------- */
{
  globalThis.EL.h = globalThis.EL.h || {}; require('../src/mech.js'); require('../src/mech_power.js');
  const a = EL.mech.byId.acb, part = (id) => a.parts.find((p) => p.id === id), cl = part('chassis').s.filter((s) => s.m === 'copper'), sh = part('shutters').s.filter((s) => s.w > 40), dy = a.anim.parts.shutters.slide[1];
  const covers = (s, k, y) => Math.abs(k.p[1] - (s.p[1] + y)) <= (s.h - k.h) / 2 && Math.abs(k.p[0] - s.p[0]) <= (s.w - k.w) / 2 && s.p[2] - s.d / 2 >= k.p[2] + k.d / 2;
  const clear = (s, k, y) => Math.abs(k.p[1] - (s.p[1] + y)) >= (s.h + 2) / 2; // 2 cm thick stabs pass
  ok(cl.length === 8 && cl.every((k) => sh.some((s) => covers(s, k, dy))), 'racked out: both shutters stand in front of all 8 clusters');
  ok(cl.every((k) => sh.every((s) => clear(s, k, 0))), 'connected: the shutters leave the stabs free');
}

/* ---------- 8. diagnosis: always on ---------- */
{
  const c = EL.loadTemplate('dol'), P = (t) => c.parts.find((p) => p.tag === t); for (const p of c.parts) if (/MCB|MPCB/.test(p.type)) p.state.on = true;
  run(c, 0.5); P('SB2').state.act = true; run(c, 0.5); P('SB2').state.act = false; run(c, 4);
  const codes = () => EL.diag.analyze(c).findings.filter((f) => f.code === 'always_on').flatMap((f) => f.refs);
  ok(P('M1').state.w > 0.9 && !codes().length, 'running sealed-in starter: no "always on"');
  const m2 = EL.addPart(c, 'MOT3', 900, 900, { kw: 0.37 }, 'M9'), g1 = c.parts.find((p) => p.type === 'SRC3'); ['U1', 'V1', 'W1'].forEach((u, i) => EL.addWire(c, g1.id + '.L' + (i + 1), m2.id + '.' + u));
  const r = codes(); ok(r.length === 1 && r[0] === m2.id, 'a motor with no switch is still reported');
}

/* ---------- 9. overload / MPCB at exactly Ir = Iz, cold and warm (cold sweep in t_coord.js) ---------- */
for (const dev of ['MPCB', 'OL']) for (const mm2 of [1.5, 4]) {
  const iz = EL.WIRE.iz[mm2], out = [];
  for (const x of [2.5, 4, 5.8, 7.2, 12]) {
    const c = EL.build({ parts: [['G1', 'SRC1', 0, 0], ['Q', dev, 0, 120, { set: iz }], ['E1', 'HTR', 0, 260, { w: 230 * iz }]], wires: [['G1.L', 'Q.1'], ['Q.2', 'Q.3'], ['Q.4', 'Q.5'], ['Q.6', 'E1.A'], ['E1.B', 'G1.N']] });
    const P = (t) => c.parts.find((p) => p.tag === t); if (dev === 'MPCB') P('Q').state.on = true; c.wires.forEach((w) => (w.mm2 = mm2));
    run(c, 600, 0.5); P('E1').props.w = 230 * iz * x; let t = 0; while (t < 300 && !P('Q').state.tripped && !c.wires.some((w) => w.burnt)) { EL.tick(c, 0.05, M); t += 0.05; }
    if (P('Q').state.tripped && !c.wires.some((w) => w.burnt)) out.push(x + ' x ' + t.toFixed(1) + ' s');
  }
  ok(out.length === 5, dev + ' Ir = Iz = ' + iz + ' A, after 10 min at Iz: ' + out.join(', ') + ', wire intact');
}

/* ---------- 5. Explain mode ends with the tab / project (browser, needs dist) ---------- */
(async () => {
  const file = require('path').join(__dirname, '../dist/electrical-lab.html'), { chromium } = require('./pw');
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 768 } }), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file://' + file); await p.waitForTimeout(800);
  const on = () => p.evaluate(() => EL.ui.explain.on || document.body.classList.contains('xp-mode'));
  const arm = async () => { await p.evaluate(() => { EL.ui.show('bench'); EL.ui.explain.set(true); }); return on(); };
  await arm(); await p.click('#btnExplain'); ok(!(await on()), 'explain: the ? button still turns it off');
  ok(await arm(), 'explain: on'); await p.click('#tabs .tab[data-v="projects"]'); ok(!(await on()), 'explain: off after changing the tab');
  await arm(); await p.evaluate(() => EL.projects.open('tank', 'panel')); ok(!(await on()), 'explain: off after opening a project');
  await arm(); await p.evaluate(() => EL.projects.home(true)); ok(!(await on()), 'explain: off when going back to My bench');
  ok(!errs.length, 'no page errors ' + errs.join(' | ')); await b.close();
  console.log(fail ? fail + ' FAILED' : 'ALL OK'); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log('FAIL browser part: ' + e.message); process.exit(1); });
