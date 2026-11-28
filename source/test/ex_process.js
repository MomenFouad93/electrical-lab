// Process engineer examples: the numbers promised in the tasks, checked against the simulator.
const EL = require('./load'); require('../src/ex_process.js');
const PL = EL.plant, W = EL.water;
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
const near = (a, b, tol) => Math.abs(a - b) <= tol * Math.abs(b);
const by = (c, t) => PL.byTag(c.plant, t);
const pipeTo = (c, a, b) => c.plant.pipes.find((p) => PL.refLabel(c.plant, p.a) === a && PL.refLabel(c.plant, p.b) === b);

/* ---------- ex_pumpsel ---------- */
{
  const load = () => { const c = EL.projects.load('ex_pumpsel'); return c; };
  let c = load(); EL.runSeconds(c, 60, {}, 0.5);
  const p = by(c, 'P1').state, Q = p.q * 3.6, H = p.dp / 0.0981;
  ok(near(Q, 2.24, 0.04), 'duty flow ' + Q.toFixed(3) + ' m3/h (hand 2.24)');
  ok(near(p.dp, 1.38, 0.04), 'pressure rise ' + p.dp.toFixed(3) + ' bar = ' + H.toFixed(2) + ' m (hand 1.38 bar, 14.0 m)');
  const lp = pipeTo(c, 'FI1:b', 'T2:inA'), pi = W.pipeInfo(lp, c.plant._Q[lp.id], 20);
  ok(near(pi.v, 1.98, 0.04) && near(pi.Re, 39600, 0.05) && near(pi.dp, 0.84, 0.06), 'long pipe v ' + pi.v.toFixed(2) + ' m/s, Re ' + Math.round(pi.Re) + ', dp ' + pi.dp.toFixed(3) + ' bar (hand 1.98, 39600, 0.84)');
  ok(near(p.kw, 0.16, 0.08), 'shaft power ' + p.kw.toFixed(3) + ' kW (hand 0.16)');
  ok(!PL.problems(c).some((x) => x[0] !== 'info'), 'no warnings at the duty point');
  // bigger pipe
  c = load(); pipeTo(c, 'FI1:b', 'T2:inA').dn = 25; EL.runSeconds(c, 60, {}, 0.5);
  ok(near(by(c, 'P1').state.q * 3.6, 3.04, 0.05) && near(by(c, 'P1').state.dp / 0.0981, 10.1, 0.06), 'DN25: ' + (by(c, 'P1').state.q * 3.6).toFixed(2) + ' m3/h at ' + (by(c, 'P1').state.dp / 0.0981).toFixed(1) + ' m (hand 3.0 at 10.1)');
  // VFD speed
  for (const [s, q] of [[80, 1.6], [60, 0.8]]) {
    c = load(); by(c, 'P1').props.spd = s; EL.runSeconds(c, 60, {}, 0.5);
    ok(near(by(c, 'P1').state.q * 3.6, q, 0.06), s + ' % speed: ' + (by(c, 'P1').state.q * 3.6).toFixed(2) + ' m3/h (hand ' + q + ', affinity alone ' + (2.24 * s / 100).toFixed(2) + ')');
  }
  // dead head
  c = load(); EL.runSeconds(c, 20, {}, 0.5); by(c, 'V1').props.open = false; EL.runSeconds(c, 20, {}, 0.5);
  ok(Math.abs(by(c, 'P1').state.q) < 0.005 && near(by(c, 'P1').state.dp, 1.84, 0.04), 'closed V1: no flow, shut-off ' + by(c, 'P1').state.dp.toFixed(3) + ' bar (hand 1.84)');
  ok(PL.problems(c).some((x) => x[1] === 'P1' && /dead head/.test(x[2][0])), 'dead-head warning shown');
}

/* ---------- ex_hottank (cycles on the HMI) ---------- */
{
  const c = EL.projects.load('ex_hottank'), b = (t) => by(c, t), u = b('HMI'), st = u.state;
  EL.runSeconds(c, 60, {}, 0.5);
  const lp = c.plant.pipes.find((p) => +p.len === 80), pi = W.pipeInfo(lp, c.plant._Q[lp.id], 20);
  ok(near(b('P1').state.q * 3.6, 6.3, 0.04), 'loop flow ' + (b('P1').state.q * 3.6).toFixed(2) + ' m3/h (hand 6.3)');
  ok(near(pi.v, 2.2, 0.05) && near(pi.Re, 70000, 0.06), 'loop v ' + pi.v.toFixed(2) + ' m/s, Re ' + Math.round(pi.Re) + ' (hand 2.2, 70000)');
  ok(!PL.problems(c).some((x) => x[0] !== 'info'), 'no warnings before the sanitisation');
  const av = W.CYC.filter((k) => W.cycAvail(c, u, k)).map((k) => k.id).join(',');
  ok(av === 'drainpw,sanloop', 'only the tank cycles are offered (no RO, no points of use): ' + av);
  ok(W.cycStart(c, u, 'sanloop'), 'loop sanitisation starts');
  let t = 0, dT = 0; while (st.cyN && t < 10 * 3600) { EL.tick(c, 1, {}); t++; if (st.cyI === 1 && st.cyTs === 600) dT = b('E1').state.Tout - b('E1').state.Tin; }
  ok(!st.cyN && st.cyDone && !st.cyAb, 'loop sanitisation completes in ' + (t / 60).toFixed(0) + ' min');
  ok(near(dT, 8.1, 0.05), 'E1 temperature rise per pass at full duty ' + dT.toFixed(2) + ' K (hand 8.1)');
  ok(near(st.cs1 / 60, 98, 0.04) && st.cs1 / 60 > 96 && near(st.cs1, st.ce1, 0.05), 'heat-up 20 -> 75 °C ' + (st.cs1 / 60).toFixed(1) + ' min, app estimate ' + (st.ce1 / 60).toFixed(1) + ' (hand 96 at full duty)');
  ok(near(st.cs2 / 60, 30, 0.02), 'hold ' + (st.cs2 / 60).toFixed(1) + ' min');
  ok(near(st.cs3 / 60, 126, 0.05) && near(st.cs3, st.ce3, 0.06), 'cool-down to 30 °C ' + (st.cs3 / 60).toFixed(1) + ' min, app estimate ' + (st.ce3 / 60).toFixed(1) + ' (hand 126)');
  ok(st.cyKh > 96 && st.cyKh < 115, 'steam energy ' + st.cyKh.toFixed(1) + ' kWh (hand 96 for the heat-up + the hold)');
  ok(b('T1').state.T < 30.5 && !PL.problems(c).some((x) => x[0] === 'bad'), 'tank back below 30 °C, no problems');
  // gravity drain through the drain cycle
  const drain = (dn) => {
    const d = EL.projects.load('ex_hottank'), du = PL.byTag(d.plant, 'HMI'), ds = du.state;
    for (const p of d.plant.pipes) if (/V2/.test(PL.refLabel(d.plant, p.a) + PL.refLabel(d.plant, p.b))) p.dn = dn;
    EL.runSeconds(d, 10, {}, 0.5); W.cycStart(d, du, 'drainpw'); let s = 0, eta = null, q = 0;
    while (ds.cyN && s < 3 * 3600) { EL.tick(d, 0.5, {}); s += 0.5; if (ds.cyI === 2 && ds.cyTs >= 20 && eta == null) { eta = W.tankETA(PL.byTag(d.plant, 'T1')).s; q = PL.byTag(d.plant, 'V2').state.q; } }
    return { s: ds.cs2, e: ds.ce2, eta, q, done: ds.cyDone && !ds.cyAb, lvl: PL.byTag(d.plant, 'T1').state.lvl, shut: !PL.byTag(d.plant, 'V2').props.open };
  };
  const d40 = drain(40), d25 = drain(25);
  ok(d40.done && d40.lvl < 2 && d40.shut, 'drain cycle completes, tank below 2 %, V2 closed again');
  ok(d40.eta > 270 && d40.eta < 380 && near(d40.q, 3.6, 0.15), 'drain readout "falls to 10 % in" ' + (d40.eta / 60).toFixed(1) + ' min at ' + d40.q.toFixed(2) + ' L/s (hand 5-6 min at 3.6 L/s)');
  ok(near(d40.e / 60, 11.5, 0.03) && d40.s >= d40.e * 0.98 && near(d40.s / 60, 11.5, 0.12), 'DN40 drain to 2 % ' + (d40.s / 60).toFixed(1) + ' min, app estimate ' + (d40.e / 60).toFixed(1) + ' (Torricelli 11.5, real a little longer)');
  ok(near(d25.e / 60, 27.9, 0.03) && near(d25.s / 60, 26, 0.08), 'DN25 drain to 2 % ' + (d25.s / 60).toFixed(1) + ' min, app estimate ' + (d25.e / 60).toFixed(1) + ' (Torricelli 27.9, app about 26)');
}

console.log(fail ? fail + ' FAILED' : 'ALL OK'); process.exit(fail ? 1 : 0);
