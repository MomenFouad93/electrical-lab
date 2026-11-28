/* Engineer examples: packaging lines. Checks every number promised in the tasks of src/ex_line.js. */
const EL = require('./load');
require('../src/ex_line.js');
const LN = EL.line, PL = EL.plant;
let fail = 0;
const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
const near = (v, x, tol) => Math.abs(v - x) <= tol;
const el = (c, type, n) => c.line.els.filter((e) => e.type === type)[n || 0];

/* ---------- ex_line_cp ---------- */
{
  const load = () => EL.projects.load('ex_line_cp');
  let c = load();
  ok(c && c.line && c.line.els.length === 12 && !LN.route(c.line).broken, 'ex_line_cp loads, route complete');
  const iss = LN.checks(c.line);
  ok(!iss.some((x) => x.lvl === 'bad'), 'no red in the line check: ' + iss.map((x) => x.lvl + ' ' + x.tag + ' ' + x.msg[0]).join(' | '));
  // task 1: pitch and pan time
  EL.runSeconds(c, 30, {});
  const r = LN.route(c.line), sg = r.segs.find((s) => s.e.type === 'CW');
  const ks = c.line.cartons.filter((k) => k.s >= sg.s0 && k.s < sg.s0 + sg.G.len + 1000).map((k) => k.s);
  const pit = ks.slice(1).map((s, i) => ks[i] - s);
  ok(pit.length >= 3 && pit.every((p) => near(p, 320, 3)), 'pitch at CW1 = 320 mm: ' + pit.map((p) => p.toFixed(0)).join(','));
  const cw = el(c, 'CW'), dwell = (cw.props.pan - 75) / (cw.props.speed * 1000 / 60);
  ok(near(dwell, 0.28, 0.005), 'time fully on the pan 0.28 s: ' + dwell.toFixed(3));
  // task 2: 4 minutes from cold: about 550 good, 9 cases; Output swing 142-156; transit 17-19 s
  c = load(); EL.runSeconds(c, 5, {}); LN.reset(c.line); let mn = 1e9, mx = 0; // "Empty the line"
  for (let t = 0; t < 240; t++) { EL.runSeconds(c, 1, {}); if (t >= 90) { const rt = LN.rate(c.line); mn = Math.min(mn, rt); mx = Math.max(mx, rt); } }
  ok(near(c.line.stats.good, 550, 10) && c.line.stats.cases === 9, '4 min from cold: ' + c.line.stats.good + ' good, ' + c.line.stats.cases + ' cases');
  ok(mn >= 138 && mx <= 160 && mx - mn >= 6, 'Output (last 60 s) swings ' + mn + '-' + mx);
  const g0 = c.line.stats.good; EL.runSeconds(c, 240, {});
  ok(near(c.line.stats.good - g0, 600, 8), 'then 4 more minutes: ' + (c.line.stats.good - g0) + ' good (150/min)');
  ok(LN.transit(c.line) >= 17 && LN.transit(c.line) <= 19.5, 'transit 17-19 s: ' + LN.transit(c.line).toFixed(2));
  ok(!c.line.jam && !Object.keys(c.line.stats.rej).some((k) => k !== 'weight'), 'no jam, no false rejects: ' + JSON.stringify(c.line.stats.rej));
  // pure travel time with no case change = 17.3 s
  c = load(); el(c, 'CP').props.change = 0; EL.runSeconds(c, 90, {});
  ok(near(LN.transit(c.line), 17.3, 0.3), 'pure travel 17.3 s: ' + LN.transit(c.line).toFixed(2));
  // task 3: CW1 at 44 m/min
  c = load(); el(c, 'CW').props.speed = 44;
  ok(LN.checks(c.line).some((x) => x.lvl === 'bad' && x.tag === 'CW1' && /Pitch 293 mm/.test(x.msg[0])), 'CW1 44 m/min: check red, pitch 293 mm');
  EL.runSeconds(c, 30, {});
  ok((c.line.stats.rej.pan || 0) >= 5 && c.line.jam && /rejects in a row/.test(c.line.jam.msg[0]), 'two on the pan: rejects, stop after 5 in a row: ' + JSON.stringify(c.line.stats.rej));
  // task 4: CP stopped -> cartoner held after about 18 s
  c = load(); EL.runSeconds(c, 60, {});
  const sb = LN.route(c.line).segs.find((x) => x.e.type === 'BUF'), cnt = () => [c.line.cartons.filter((k) => k.s >= sb.s0 && k.s < sb.s0 + sb.G.len).length, c.line.cartons.filter((k) => k.s >= sb.s0 + sb.G.len).length];
  const n0 = cnt(); el(c, 'CP').st.stop = true;
  let t = 0; while (!c.line.held && t < 60) { EL.tick(c, 0.05, {}); t += 0.05; }
  const n1 = cnt();
  ok(c.line.held && near(t, 18.4, 1), 'cartoner held ' + t.toFixed(1) + ' s after the case packer stops (hand 18.4)');
  ok(near(n0[0], 12, 1) && near(n0[1], 10, 1), 'at the stop: ' + n0[0] + ' in the buffer, ' + n0[1] + ' after it (12 + 10)');
  ok(near(n1[0], 43, 1) && near(n1[1], 25, 2), 'at the hold: ' + n1[0] + ' in the buffer (hand 43), ' + n1[1] + ' after it (about 25)');
  ok(near((n1[0] + n1[1] - n0[0] - n0[1]) / 2.5, 18.4, 0.8), '(68 - 22) / 2.5 = 18.4 s');
  // task 5: case change 3 s / 6 s
  for (const [ch, want, tol] of [[3, 150, 3], [6, 138.5, 4]]) {
    c = load(); el(c, 'CP').props.change = ch; EL.runSeconds(c, 120, {}); const g1 = c.line.stats.good, s1 = c.line.stats.stops; EL.runSeconds(c, 240, {});
    const rate = (c.line.stats.good - g1) / 4;
    ok(near(rate, want, tol) && !c.line.jam, 'case change ' + ch + ' s: output ' + rate.toFixed(1) + '/min (hand ' + want + ')' + (ch === 6 ? ', cartoner stops ' + (c.line.stats.stops - s1) : ''));
    if (ch === 3) ok(c.line.stats.stops === 0, 'with 3 s case change the cartoner is never held');
    if (ch === 6) ok(c.line.stats.stops >= 1, 'with 6 s case change the buffer fills and holds the cartoner: stops ' + c.line.stats.stops);
  }
  // task 6: cartoner 180/min
  c = load(); c.line.els[0].props.rate = 180; const i6 = LN.checks(c.line);
  ok(i6.some((x) => x.lvl === 'bad' && x.tag === 'CW1' && /Pitch 267 mm/.test(x.msg[0])), '180/min: CW1 pitch 267 mm red');
  ok(['TU1', 'CP1'].every((tg) => i6.some((x) => x.tag === tg && /handles 180/.test(x.msg[0]))), '180/min: TU1 and CP1 at 100 % flagged');
  el(c, 'CW').props.speed = 54;
  ok(!LN.checks(c.line).some((x) => x.lvl === 'bad' && x.tag === 'CW1' && /Pitch/.test(x.msg[0])), 'CW1 at 54 m/min: pitch 300 mm, pan rule met');
  // task 7: heavy carton, reject air off
  c = load(); c.line.carton.g = 58; el(c, 'REJ').props.air = false; EL.runSeconds(c, 30, {});
  ok(c.line.jam && /not confirmed/.test(c.line.jam.msg[0]) && !c.line.stats.escaped, 'air off: reject not confirmed, line stops, nothing escapes');
  // count balance and 300x speed
  c = load(); let tt = 0; while (tt < 300) { EL.tick(c, 1, {}); tt += 1; }
  const S = c.line.stats, rj = Object.values(S.rej).reduce((a, b) => a + b, 0);
  ok(!c.line.jam && near(LN.rate(c.line), 150, 10) && S.made === S.good + rj + c.line.cartons.length, '1 s ticks (300x): no jam, rate ' + LN.rate(c.line).toFixed(0) + ', made = good + rejects + on line');
}

/* ---------- guards for the line.js fixes ---------- */
{
  const mk = (spec) => { const c = EL.newCircuit(); c.line = LN.build(spec); return c; };
  const car = { L: 120, W: 60, H: 25, g: 40 };
  // serialization gap check agrees with the sim
  let c = mk({ carton: car, els: [['SRC', { rate: 150, speed: 12 }], ['CONV', { len: 2, speed: 12 }], ['SER', { speed: 12 }], ['REJ', { speed: 12 }], ['EXIT', {}]] });
  ok(LN.checks(c.line).some((x) => x.lvl === 'bad' && x.tag === 'SN1' && /Gap between cartons 20 mm < 40 mm/.test(x.msg[0])), 'SER gap 20 mm < 40 flagged');
  EL.runSeconds(c, 30, {}); ok((c.line.stats.rej.print || 0) >= 5, 'and the sim rejects them: ' + JSON.stringify(c.line.stats.rej));
  // maxcpm: 150 in, case packer 120 max -> 120 out
  c = mk({ carton: car, els: [['SRC', { rate: 150, speed: 40 }], ['CONV', { len: 2, speed: 40 }], ['BUF', { len: 6, speed: 40 }], ['CONV', { len: 2, speed: 50 }], ['CP', { per: 50, maxcpm: 120, need: 'fa', change: 0 }]] });
  EL.runSeconds(c, 120, {}); ok(near(LN.rate(c.line), 120, 2) && c.line.stats.stops >= 1, 'case packer max 120/min limits the output: ' + LN.rate(c.line) + ', cartoner held ' + c.line.stats.stops + 'x');
  // tipping: check and sim use the same ratio
  const twist = (gd) => mk({ carton: car, els: [['SRC', { rate: 40, speed: 20 }], ['CONV', { len: 2, speed: 20, guide: 124 }], ['TWIST', { speed: 20, guide: 124 }], ['CONV', { len: 2, speed: 20, guide: gd }], ['CONV', { len: 1, speed: 20, guide: gd }], ['TWIST', { speed: 20, guide: 124 }], ['EXIT', {}]] });
  c = twist(28); // fa -> end: h 120 on 60 along, 25 across, held by 28 mm guides
  ok(!LN.checks(c.line).some((x) => x.tag === 'C2' && /tips over/.test(x.msg[0])), 'standing on its end in tight guides: no tip in the check (h/al = 2)');
  EL.runSeconds(c, 40, {}); ok(!c.line.jam && c.line.stats.good > 5, 'and none in the sim, laid down again before the exit: good ' + c.line.stats.good + ' ' + (c.line.jam ? c.line.jam.msg[0] : 'no jam'));
  c = twist(60); // loose guides: falls sideways (h/ac = 4.8)
  ok(LN.checks(c.line).some((x) => x.lvl === 'bad' && x.tag === 'C2' && /tips over/.test(x.msg[0])), 'loose guides: check says it tips');
  EL.runSeconds(c, 20, {}); ok(c.line.jam && /tipped/.test(c.line.jam.msg[0]), 'and the sim tips it: ' + (c.line.jam && c.line.jam.msg[0]));
  // clear jam counts the jammed cartons, balance holds
  c = mk({ carton: car, els: [['SRC', { rate: 120, speed: 30 }], ['CONV', { len: 3, speed: 30, guide: 121 }], ['EXIT', {}]] });
  EL.runSeconds(c, 10, {}); ok(!!c.line.jam, 'narrow guide jams');
  LN.clearJam(c.line); c.line.els[1].props.guide = 124; EL.runSeconds(c, 20, {});
  const S = c.line.stats, rj = Object.values(S.rej).reduce((a2, b2) => a2 + b2, 0);
  ok(S.rej.hand === 1 && S.made === S.good + rj + c.line.cartons.length, 'clear jam counts 1 removed by hand, made = good + rejects + on line (' + S.made + ')');
}

/* ---------- ex_line_fill: driven like a trainee: 0.8 s late on every action, and long thinking pauses ---------- */
{
  const c = EL.projects.load('ex_line_fill');
  const P = (t) => c.parts.find((p) => p.tag === t), cv = PL.byTag(c.plant, 'CV1'), st = cv.state, G = PL.bottleGeo;
  const run = (s, stop) => { for (let t = 0; t < s; t += 0.05) { EL.tick(c, 0.05, { mains: true }); if (stop && stop()) return t + 0.05; } return s; };
  const LATE = 0.8, sel = (t, v, think) => { run(think || LATE); P(t).state.act = v; };
  const H1 = () => P('H1').state.b > 0.5, H2 = () => P('H2').state.b > 0.5;
  const at = (x0) => st.b.find((x) => Math.abs(x.x - x0) < G.fTol);
  ok(c && st && P('KM1') && P('KT1').props.time === 3 && cv.props.screw === true, 'ex_line_fill loads, KT1 at 3 s, infeed screw');
  ok(!PL.problems(c).some((x) => x[0] === 'warn' || x[0] === 'bad'), 'no process warnings: ' + PL.problems(c).filter((x) => x[0] !== 'info').map((x) => x[1] + ':' + x[2][0]).join(' | '));
  run(90); // the trainee reads the description
  ok(st.b.length === 1, 'reading for 90 s: still one bottle at the infeed (' + st.b.length + ')');
  P('QM1').state.on = true; P('QF2').state.on = true; run(5);
  // task 1
  P('S1').state.act = true; let tv = null; const t1 = run(25, () => { if (tv == null && st.v > 0.05) tv = 0; else if (tv != null) tv += 0.05; return H1(); });
  ok(near(tv, 9.3, 0.3) && t1 - tv >= 0.5 && t1 - tv <= 1.6, 'H1 after ' + t1.toFixed(2) + ' s: belt travel ' + tv.toFixed(2) + ' s (hand 9.3) + run-up ' + (t1 - tv).toFixed(2) + ' s');
  run(150); // reads tasks 2-3, calculates
  const b1 = at(G.xf);
  ok(!!b1 && st.v === 0 && P('S1').state.act && st.b.length === 1, 'after 150 s parked: bottle 1 under the nozzle, belt stopped by KA1, no bottle queued behind it (' + st.b.length + ' on the belt)');
  // task 2
  sel('S2', true, 30); run(1); const q = PL.byTag(c.plant, 'FI1').state.q * 60;
  ok(near(q, 5.5, 0.15), 'FI1 reads ' + q.toFixed(2) + ' L/min');
  run(4); sel('S2', false, 30);
  ok(near(b1.f, 0.28, 0.015), 'KT1 3 s: ' + b1.f.toFixed(3) + ' L (hand 0.28)');
  // task 3
  ok(near(0.5 / (q / 60), 5.4, 0.1) && near(0.475 / (q / 60), 5.14, 0.1) && near(q / 60 * 5, 0.46, 0.01), 'dose 5.4 s, 95 % at 5.14 s, 5.0 s gives ' + (q / 60 * 5).toFixed(3) + ' L');
  run(40); P('KT1').props.time = 5.5;
  // task 4: advance; both stations line up
  const advance = (think) => { sel('S4', true, think); run(5, () => !H1() && !H2()); sel('S4', false); let tt = 0; const t2 = run(25, () => { tt += 0.05; return H1() || H2(); }); run(0.5); return t2; };
  const tA = advance(30);
  const b2 = at(G.xf);
  ok(at(G.xc) === b1 && !!b2 && b2 !== b1 && H1() && H2(), 'after Advance: bottle 1 under the capper and bottle 2 under the filler, both lamps on');
  ok(near(tA + 0.8 + 0.7, 9.8 + 1, 1.2), 'Advance to the next stop ' + (tA + 1.5).toFixed(1) + ' s (0.82 m = 9.8 s + run-up)');
  let capT = null, spills = [], jamSeen = 0;
  for (let n = 0; n < 8 && st.ok < 3; n++) {
    const f = at(G.xf), k = at(G.xc);
    if (f && f.f === 0) { const sp0 = st.spill; sel('S2', true, 35); run(6.5); sel('S2', false); spills.push([f.f, st.spill - sp0]); }
    if (k && !k.cap) { sel('S3', true, 35); const tc = run(2, () => st.ext >= 1); if (capT == null) capT = tc; run(0.3); sel('S3', false); run(1); }
    advance(35); jamSeen += st.jam;
  }
  ok(spills.length >= 3 && spills.every(([f, sp]) => f >= 0.5 - 1e-9 && sp < 0.015), 'KT1 5.5 s: every bottle full, spill per bottle ' + spills.map((x) => (x[1] * 1000).toFixed(0)).join('/') + ' mL (hand 8)');
  ok(capT != null && near(capT, 0.6, 0.1), 'cylinder down in ' + (capT && capT.toFixed(2)) + ' s');
  ok(jamSeen === 0, 'no jam when S3 is off before Advance');
  // task 5
  ok(st.ok >= 3 && st.bad === 1, 'outfeed: OK ' + st.ok + ', BAD ' + st.bad + ' (the 3 s bottle)');
  ok(st.b.length >= 1, 'bottles fed = OK + BAD + on the belt: ' + st.ok + ' + ' + st.bad + ' + ' + st.b.length);
  // task 7: jam with the cylinder down
  run(20, () => H2()); sel('S3', true, 5); run(1); sel('S4', true); run(12, () => st.jam);
  ok(st.jam === 1 && PL.problems(c).some((x) => x[1] === 'CV1' && /jammed/.test(x[2][0])), 'Advance with the cylinder down: jam');
  sel('S4', false); sel('S3', false); run(1); PL.bottleReset(cv);
  ok(st.jam === 0 && st.ext === 0, 'cylinder up, Reset jam clears it');
  // task 6: rate 7 -> pitch 0.71 m, the first bottle stops about 11 cm before the capper
  PL.bottleReset(cv, true); cv.props.rate = 7; run(1); P('S1').state.act = true;
  run(25, () => H1()); run(1); const f1 = at(G.xf);
  sel('S4', true); run(5, () => !H1()); sel('S4', false); run(25, () => H1() || H2()); run(0.5);
  const short = G.xc - f1.x;
  ok(H1() && !H2() && near(short, 0.11, 0.02), 'rate 7: the next bottle stops the belt with the first ' + (short * 100).toFixed(1) + ' cm before the capper (hand 11)');
}

console.log(fail ? fail + ' FAILED' : 'ALL OK');
process.exit(fail ? 1 : 0);
