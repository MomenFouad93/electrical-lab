/* Engineer examples (PLC): load each one, run it with EL.tick and check the numbers promised in its tasks. */
const EL = require('./load');
require('../src/ex_plc.js');
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const LD = EL.ladder;

function common(id) {
  const src = EL.projects.map[id];
  ok(!!src && src.grp === 'ex' && Array.isArray(src.eng) && src.tasks.length >= 4 && src.tasks.length <= 8, id + ': registered as an engineer example with 4-8 tasks');
  const c = EL.projects.load(id), kf = c.parts.find((p) => p.tag === src.plc);
  ok(kf && kf.type === 'S7CPU' && kf.props.mode === 'ladder', id + ': S7CPU in ladder mode');
  const prog = LD.progOf(kf);
  ok(prog.nets.length === src.ladder.nets.length && prog.nets.every((n, i) => n.o.length === src.ladder.nets[i].o.length && n.c === src.ladder.nets[i].c), id + ': nothing cut by sanitize (' + prog.nets.length + ' networks)');
  const iss = LD.check(prog, kf, c);
  ok(!iss.length, id + ': ladder check has no findings ' + iss.map((x) => x.lvl + ':' + x.msg[0]).join(' | '));
  const r = EL.scl.convert(kf, c, { part: kf });
  ok(!r.warnings.filter((w) => w.lvl !== 'info').length && !/TODO/.test(r.scl), id + ': SCL export without TODO / warnings ' + r.warnings.map((w) => w.msg[0]).join(' | '));
  const P = (t) => c.parts.find((p) => p.tag === t), U = (t) => EL.plant.byTag(c.plant, t);
  const run = (s, cb) => { for (let t = 0; t < s; t += 0.05) { EL.tick(c, 0.05, { mains: true }); if (cb) cb(); } };
  const press = (t) => { P(t).state.act = true; run(0.3); P(t).state.act = false; run(0.3); };
  return { c, kf, st: kf.state, P, U, run, press, r };
}

/* ---------- ex_plc_level ---------- */
{
  const { c, st, P, U, run, press, r } = common('ex_plc_level');
  ok(/SCALE_X\(MIN := -25\.0/.test(r.scl) && /R_TRIG/.test(r.scl) && r.tags.some((t) => t.addr === '%MW10' && t.type === 'Int'), 'level: SCL has SCALE_X MIN -25.0, R_TRIG, tag MW10 Int');
  P('Q1').state.on = true; P('F1').state.on = true;
  U('T1').state.v = 0.5 * U('T1').props.vol; run(0.1);
  // hand calc at 50 %: 12 mA, 12 mA * 497.5 ohm = 5.97 V, 16506 counts, 49.6 -> 50 %
  const B1 = P('B1');
  ok(near(B1.state.mA, 12, 0.05), 'level: B1 at 50 % = 12 mA (' + B1.state.mA.toFixed(2) + ')');
  ok(near(st.ai[0], 5.97, 0.02), 'level: AI0 = 5.97 V (' + st.ai[0].toFixed(3) + ')');
  ok(near(Math.round(st.ai[0] / 10 * 27648), 16506, 30), 'level: IW64 about 16506 (' + Math.round(st.ai[0] / 10 * 27648) + ')');
  ok(st.mw[10] === 50, 'level: MW10 = 50 % (' + st.mw[10] + ')');
  U('T1').state.v = U('T1').props.vol; run(0.1);
  ok(near(B1.state.mA, 20, 0.05) && near(st.ai[0], 9.95, 0.02) && st.mw[10] === 99, 'level: 20 mA = ' + st.ai[0].toFixed(3) + ' V reads 99 % (shunt loaded by the 100 kOhm input): ' + st.mw[10]);
  U('T1').state.v = 0.4 * U('T1').props.vol; run(0.5);
  ok(st.mb[1] === 1, 'level: the full tank opened LSHH1 (95 %): fault latched'); press('S1');
  ok(!st.mb[1] && !st.mb[0], 'level: first Start press only resets the fault');
  // let the plant drive B1 from now on; start
  press('S1');
  let ev = [], last = 0;
  run(600, () => { if (st.q[0] !== last) { ev.push({ on: st.q[0], mw: st.mw[10], lvl: U('T1').state.lvl }); last = st.q[0]; } });
  const starts = ev.filter((e) => e.on), stops = ev.filter((e) => !e.on);
  ok(starts.length >= 2 && stops.length >= 1, 'level: pump cycles (' + starts.length + ' starts, ' + stops.length + ' stops)');
  ok(starts.every((e) => e.mw <= 30 && e.mw >= 29), 'level: starts at MW10 30 % (' + starts.map((e) => e.mw + '/' + e.lvl.toFixed(1)).join(', ') + ')');
  ok(stops.every((e) => e.mw >= 80 && e.mw <= 81), 'level: stops at MW10 80 % (' + stops.map((e) => e.mw + '/' + e.lvl.toFixed(1)).join(', ') + ')');
  ok(starts.every((e) => near(e.lvl, 30.8, 0.5)), 'level: the tank really is at about 30.8 % at the start (shunt 0.5 % low + rounding)');
  ok(stops.every((e) => near(e.lvl, 80.1, 0.5)), 'level: the tank is at about 80.1 % at the stop');
  // get the pump running for the next tests
  let k = 0; while (!st.q[0] && k++ < 8000) run(0.05); run(1);
  ok(st.q[0] === 1 && P('KM1').state.closed && P('H1').state.b > 0.5, 'level: pump running, H1 on');
  // power cut: F1 off 2 s, on again: warm restart, no restart of the pump
  const b0 = st.boots || 0;
  P('F1').state.on = false; run(2); P('F1').state.on = true; run(2);
  ok((st.boots || 0) === b0 + 1, 'level: one warm restart after the power cut');
  ok(!st.q[0] && !P('KM1').state.closed && !(P('H1').state.b > 0.5), 'level: after the power cut the pump stays off until Start');
  press('S1'); run(1);
  const lvlNow = st.mw[10];
  ok(st.mb[0] === 1, 'level: Start again = automatic again (MW10 ' + lvlNow + ')');
  // broken loop: B1 dead -> -25 %, fault after 1 s, pump off, H2
  B1.fault = 'dead'; run(0.5);
  ok(st.mw[10] === -25, 'level: B1 dead reads -25 % (' + st.mw[10] + ')');
  ok(!st.mb[1], 'level: no fault yet after 0.5 s');
  run(1);
  ok(st.mb[1] === 1 && !st.q[0] && P('H2').state.b > 0.5, 'level: loop break latched after 1 s, pump off, H2 on');
  // 3.8 mA: -1 %, no fault
  B1.fault = 'low'; run(0.5);
  ok(st.mw[10] === -1, 'level: stuck at 3.8 mA reads -1 % (' + st.mw[10] + ')');
  press('S1'); run(1.5);
  ok(!st.mb[1], 'level: 3.8 mA is not a failure, Start resets the fault');
  B1.fault = 'none'; run(0.5);
  ok(!st.mb[0], 'level: first press only reset, automatic is off');
  press('S1'); run(0.5);
  ok(st.mb[0] === 1, 'level: second press starts automatic');
  // LSHH1 wire cut -> fault at once
  const wi = c.wires.findIndex((w) => (w.a === P('LSHH1').id + '.12' && w.b === P('KF1').id + '.I3') || (w.b === P('LSHH1').id + '.12' && w.a === P('KF1').id + '.I3'));
  ok(wi >= 0, 'level: wire LSHH1:12 - KF1:I3 found');
  c.wires.splice(wi, 1); run(0.5);
  ok(st.mb[1] === 1 && !st.q[0], 'level: broken LSHH1 wire latches the fault (fail-safe NC)');
}

/* ---------- ex_plc_duty ---------- */
{
  const { c, st, P, run, press, r, kf } = common('ex_plc_duty');
  const c2 = EL.deserialize(EL.serialize(c)); ok(LD.progOf(c2.parts.find((p) => p.tag === 'KF1')).ret === 4 && LD.progOf(kf).ret === 4, 'duty: ret = 4 kept by load and by save / open');
  ok(r.warnings.some((w) => w.lvl === 'info' && /memory bytes starting at MB0" = 4/.test(w.msg[0])) && /Retain > memory bytes from MB0 = 4/.test(r.scl), 'duty: SCL export notes Retain MB0-MB3');
  for (const t of ['Q1', 'Q2', 'F1']) P(t).state.on = true; run(1);
  const demand = (v) => { P('S3').state.act = v; run(0.1); };
  press('S1'); demand(true); run(0.4);
  ok(st.q[0] === 1 && !st.q[1] && P('KM1').state.closed && P('H1').state.b > 0.5, 'duty: equal run time (0 = 0): P1 starts');
  const m0 = st.mw[0] || 0; run(60);
  ok(near((st.mw[0] || 0) - m0, 57, 1), 'duty: 60 s of running counts 57 s (1.05 s per count): ' + ((st.mw[0] || 0) - m0));
  demand(false); run(0.5); const a0 = st.mw[0], b0 = st.mw[2] || 0; demand(true); run(0.4);
  ok(st.q[1] === 1 && !st.q[0] && P('KM2').state.closed, 'duty: MW0 ' + a0 + ' > MW2 ' + b0 + ': P2 leads on the new demand');
  run(59.5); demand(false); run(0.5);
  ok(near(st.mw[2], 57, 1), 'duty: P2 ran 60 s, MW2 = ' + st.mw[2]);
  const lead1 = st.mw[0] <= st.mw[2];
  demand(true); run(0.4);
  ok(lead1 ? st.q[0] === 1 && !st.q[1] : st.q[1] === 1 && !st.q[0], 'duty: next demand goes to the pump with less run time (MW0 ' + st.mw[0] + ', MW2 ' + st.mw[2] + ')');
  // make sure P1 is the one running for the overload test
  if (!st.q[0]) { demand(false); st.mw[2] = st.mw[0] + 10; demand(true); run(0.4); }
  ok(st.q[0] === 1 && P('KM1').state.closed, 'duty: P1 running before the overload test');
  P('M1').fault = 'seized';
  const t0 = c.time; let mx = 0, both = false;
  while (!P('F2').state.tripped && c.time - t0 < 40) { run(0.05); mx = Math.max(mx, P('M1').state.amps || 0); }
  const tt = c.time - t0;
  ok(P('F2').state.tripped && tt > 5 && tt < 15, 'duty: locked rotor ' + mx.toFixed(1) + ' A trips F2 in ' + tt.toFixed(1) + ' s (about 10 s)');
  ok(near(mx, 19, 2.5), 'duty: locked rotor current about 19 A (' + mx.toFixed(1) + ')');
  ok(!P('Q1').state.tripped, 'duty: the 10 A MCB Q1 does not trip first');
  for (let i = 0; i < 4; i++) { run(0.05); if (st.q[0] && st.q[1]) both = true; }
  ok(!st.q[0] && st.q[1] === 1 && st.mb[88] === 1 && P('H3').state.b > 0.5, 'duty: changeover: KM1 off, KM2 on, fault P1 (M11.0), H3 on');
  run(1); ok(P('KM2').state.closed && !both, 'duty: KM2 pulled in, never both outputs on together');
  // repair, reset F2, Start clears the fault
  P('M1').fault = 'none'; P('F2').state.tripped = false; P('F2').state.heat = 0; run(0.3); press('S1'); run(0.3);
  ok(!st.mb[88] && !(P('H3').state.b > 0.5), 'duty: overload reset + Start clears the P1 fault');
  // dead contactor: KM1 coil open, P1 lead -> after 1 s P2 takes over
  demand(false); run(0.5); st.mw[0] = 0; st.mw[2] = 100; P('KM1').fault = 'open_coil';
  demand(true); const t1 = c.time; let tOn = null;
  while (c.time - t1 < 3) { run(0.05); if (tOn == null && st.q[1]) tOn = c.time - t1; }
  ok(st.mb[88] === 1 && st.q[1] === 1 && tOn != null && near(tOn, 1.05, 0.2), 'duty: KM1 does not confirm: P2 starts ' + (tOn == null ? '-' : tOn.toFixed(2)) + ' s after the demand (about 1 s)');
  P('KM1').fault = 'none'; press('S1'); run(0.5);
  // power cut: run times stay, automatic does not
  const w0 = st.mw[0], w2 = st.mw[2], b = st.boots || 0;
  P('F1').state.on = false; run(2); P('F1').state.on = true; run(2);
  ok((st.boots || 0) === b + 1 && st.mw[0] === w0 && st.mw[2] === w2, 'duty: after the power cut MW0 ' + st.mw[0] + ' / MW2 ' + st.mw[2] + ' are kept (retentive)');
  ok(!st.mb[80] && !st.q[0] && !st.q[1], 'duty: Automatic M10.0 cleared, no pump runs until Start');
  press('S1'); run(0.5);
  ok(st.mb[80] === 1 && (st.q[0] || st.q[1]), 'duty: Start: a pump runs again');
}

console.log(fail ? fail + ' FAILED' : 'ALL OK'); process.exit(fail ? 1 : 0);
