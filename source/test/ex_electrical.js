/* Electrical engineer example: 11 kW star-delta pump sized from the nameplate. Checks every number promised in the tasks. */
const EL = require('./load');
require('../src/ex_electrical.js');
let fail = 0;
const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const wireOf = (c, a, b) => { const A = EL.refOf(c, a), B = EL.refOf(c, b); return c.wires.find((w) => (w.a === A && w.b === B) || (w.a === B && w.b === A)); };
function load(mod) {
  const c = EL.projects.load('ex_el_stardelta'); const P = (t) => c.parts.find((p) => p.tag === t);
  if (mod) mod(c, P);
  const ev = []; let sim;
  const run = (s, f) => { for (let t = 0; t < s; t += 0.05) { EL.events.length = 0; sim = EL.tick(c, 0.05, { mains: true }); ev.push(...EL.events); if (f) f(); } };
  const start = () => { run(0.5); P('SB2').state.act = true; run(0.2); P('SB2').state.act = false; };
  return { c, P, run, start, ev, I: (a, b) => sim.wireI.get(wireOf(c, a, b).id), sim: () => sim };
}
const bad = (r) => r.findings.filter((f) => /warn|error/.test(f.sev || f.lvl || f.level || '') || /in_gt_iz|motor_cable|ol_low|ol_high|wire_over|wire_burnt/.test(f.code));

/* 1. nameplate and settings */
{
  const x = load(), np = EL.motorPlate(x.P('M1'));
  const hand = 11000 / (Math.sqrt(3) * 400 * 0.85 * 0.914);
  ok(np.cos === 0.85 && np.eta === 91.4 && near(np.inom, hand, 0.05) && near(np.inom, 20.4, 0.1), 'nameplate In ' + np.inom + ' A = hand ' + hand.toFixed(2) + ' A');
  const set = +x.P('FR1').props.set, ph = np.inom / Math.sqrt(3);
  ok(near(ph, 11.8, 0.05) && set >= 0.9 * ph && set <= 1.15 * ph, 'FR1 ' + set + ' A = In/√3 ' + ph.toFixed(2) + ' A');
  const r = EL.diag.analyze(x.c);
  ok(r.verdict === 'ok' && !bad(r).length, 'Diagnosis clean: ' + r.verdict + ' ' + r.findings.map((f) => f.code).join(','));
}
/* 2. feeder 1.5 mm² -> In > Iz warning */
{
  const x = load((c) => { wireOf(c, 'QM1.2', 'KM1.1').mm2 = 1.5; });
  const r = EL.diag.analyze(x.c); ok(r.findings.some((f) => f.code === 'in_gt_iz'), 'feeder 1.5 mm² below Ir 22 A: in_gt_iz');
}
/* 3-4. normal start: star current, star end, delta line and winding currents, transformer */
{
  const x = load(); x.start(); let pk = 0, pkT = 0;
  x.run(1, () => { pk = Math.max(pk, x.I('FR1.2', 'M1.U1')); });
  ok(x.P('KM1').state.closed && x.P('KM2').state.closed && !x.P('KM3').state.closed, 'star: KM1 + KM2 closed');
  ok(near(pk, 40, 4) && near(pk / (5.8 * 20.44), 1 / 3, 0.04), 'star inrush in U1 ' + pk.toFixed(1) + ' A ≈ 1/3 of 5.8 x In (' + (pk / (5.8 * 20.44)).toFixed(3) + ')');
  x.run(9.5); const iS = x.I('FR1.2', 'M1.U1');
  ok(near(iS, 5.2, 0.5) && x.P('M1').state.w > 0.9, 'end of star: ' + iS.toFixed(2) + ' A, speed ' + x.P('M1').state.w.toFixed(2));
  x.run(3, () => { pkT = Math.max(pkT, x.I('QM1.2', 'KM1.1')); });
  ok(near(pkT, 19, 1.5), 'change to delta after 12 s: peak ' + pkT.toFixed(1) + ' A (about 19 A)');
  x.run(5);
  const iL = x.I('QM1.2', 'KM1.1'), iU = x.I('FR1.2', 'M1.U1');
  ok(x.P('KM3').state.closed && !x.P('KM2').state.closed && x.P('HL2').state.b > 0.5, 'delta: KM3 closed, KM2 open, HL2 on');
  // hand: torque = 0.6 (0.1 + 0.9 · 0.988²) = 0.587; active 0.82 · 0.587 = 0.481, magnetising 0.42 + 0.152 · 0.587² = 0.472 -> 0.674 In
  const hL = 20.44 * Math.hypot(0.82 * 0.587, 0.42 + 0.152 * 0.587 * 0.587);
  ok(near(iL, hL, 0.3), 'delta line current ' + iL.toFixed(2) + ' A = hand ' + hL.toFixed(2) + ' A (0.67 In, pump at 60 % load)');
  ok(near(iU, hL / Math.sqrt(3), 0.3) && near(iL / iU, Math.sqrt(3), 0.05), 'winding current U1 ' + iU.toFixed(2) + ' A = line / √3');
  ok(!x.ev.some((e) => /alarm|burn|trip|blow/.test(e.type)), 'normal start: no wire alarm, trip or burn (' + x.ev.filter((e) => /alarm|burn|trip|blow/.test(e.type)).map((e) => e.type + ' ' + e.tag).join(',') + ')');
  const pr = EL.eRead(x.sim(), x.P('TC1').id, 'pri').iac, se = EL.eRead(x.sim(), x.P('TC1').id, 'sz').iac;
  ok(near(se, 0.7, 0.1) && near(pr, (8 + se * 24 / 0.9) / 400, 0.008) && near(pr, 0.065, 0.01), 'TC1: secondary ' + se.toFixed(3) + ' A, primary ' + pr.toFixed(3) + ' A');
  ok(x.P('QM1').state.heat < 0.2 && x.P('FR1').state.heat < 0.2, 'protections stay cool on a normal start');
}
/* 5. FR1 at the line current */
{
  const x = load((c, P) => { P('FR1').props.set = 20.4; });
  ok(EL.diag.analyze(x.c).findings.some((f) => f.code === 'ol_high'), 'FR1 set to 20.4 A: ol_high warning');
}
/* 6. star time 2 s */
{
  const x = load((c, P) => { P('KT1').props.time = 2; }); x.start(); x.run(1.7);
  const w = x.P('M1').state.w; let pk = 0; x.run(2, () => { pk = Math.max(pk, x.I('QM1.2', 'KM1.1')); });
  ok(near(w, 0.3, 0.1), 'KT1 2 s: speed at the change ' + w.toFixed(2));
  ok(near(pk, 90, 12) && !x.P('QM1').state.tripped, 'KT1 2 s: transition peak ' + pk.toFixed(1) + ' A (about 4.4 x In), QM1 holds');
}
/* 7. seized rotor */
{
  const x = load((c, P) => { P('M1').fault = 'seized'; }); x.start();
  let t = 0, pS = 0, pD = 0;
  while (t < 40 && !x.P('FR1').state.tripped && !x.P('QM1').state.tripped) { x.run(0.05, () => { const i = x.I('FR1.2', 'M1.U1'); if (x.P('KM2').state.closed) pS = Math.max(pS, i); if (x.P('KM3').state.closed) pD = Math.max(pD, i); }); t += 0.05; }
  ok(near(pS, 40, 4) && near(pD, 68, 5), 'seized: winding current star ' + pS.toFixed(1) + ' A, delta ' + pD.toFixed(1) + ' A');
  ok(x.P('FR1').state.tripped && !x.P('QM1').state.tripped && t > 20 && t < 26, 'seized: FR1 trips after ' + t.toFixed(1) + ' s (about 23 s), QM1 stays on');
  x.run(1);
  ok(!x.P('KM1').state.closed && !(x.P('HL2').state.b > 0.5), 'seized: KM1 drops out, HL2 off');
  ok(!x.c.wires.some((w) => w.burnt), 'seized: no wire burnt');
}
console.log(fail ? fail + ' FAILED' : 'ALL OK'); process.exit(fail ? 1 : 0);
