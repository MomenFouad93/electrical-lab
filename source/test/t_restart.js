/* PLC warm restart (LD.restart): only a real power-up or STOP -> RUN clears the latches, also across a save + load.
   circuit.time is not saved, so a loaded file starts at 0: the part's st.ldOff mark tells a power-up after a reload. */
const EL = require('./load.js');
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
const mk = (c) => { const P = (t) => c.parts.find((p) => p.tag === t); return { c, P, K: () => P('KF1').state, run: (s, dt) => { dt = dt || 0.05; for (let t = 0; t < s - 1e-9; t += dt) EL.tick(c, dt, { mains: true }); } }; };
const reload = (x) => mk(EL.deserialize(EL.serialize(x.c)));
const press = (x, t) => { x.P(t).state.act = true; x.run(0.5); x.P(t).state.act = false; x.run(0.5); };
const start = {
  tank: (x) => { x.P('QM1').state.on = true; x.P('F1').state.on = true; x.run(2); press(x, 'S1'); x.run(3); },
  filling: (x) => { for (const t of ['QS1', 'Q1', 'Q2', 'F1']) x.P(t).state.on = true; x.P('S0').state.act = true; x.run(1); press(x, 'S3'); press(x, 'S1'); x.run(3); },
};
for (const id of ['tank', 'filling']) {
  let x = mk(EL.projects.load(id));
  start[id](x);
  ok(x.K().run && x.K().mb[0] === 1 && !(x.K().boots || 0), id + ': line running (M0.0 latched), no restart at the first power-up');
  // the bench steps EL.TICK at every speed; a slow frame only means fewer ticks, never a gap in circuit.time
  x.run(2, EL.TICK || 0.05); x.run(5);
  ok(!(x.K().boots || 0) && x.K().mb[0] === 1, id + ': running on: no restart, M0.0 held');
  // save while running + load: latches held, no restart
  x = reload(x); x.run(0.05); x.run(3);
  ok(x.c.time < 4 && !(x.K().boots || 0) && x.K().mb[0] === 1 && x.K().run, id + ': saved while running, loaded: no restart, M0.0 held');
  x = reload(reload(x)); x.run(2);
  ok(!(x.K().boots || 0) && x.K().mb[0] === 1, id + ': two more round trips: still no restart');
  // real power cut in the same session: one restart, latch cleared
  x.P('F1').state.on = false; x.run(2); x.P('F1').state.on = true; x.run(2);
  ok(x.K().boots === 1 && x.K().mb[0] === 0, id + ': supply off/on: one warm restart, M0.0 cleared (boots ' + x.K().boots + ')');
  // STOP -> RUN: one restart
  start[id] === start.tank ? press(x, 'S1') : (press(x, 'S3'), press(x, 'S1')); x.run(2);
  ok(x.K().mb[0] === 1, id + ': started again');
  x.K().run = false; x.run(1); x.K().run = true; x.run(1);
  ok(x.K().boots === 2 && x.K().mb[0] === 0, id + ': STOP -> RUN: one warm restart, M0.0 cleared (boots ' + x.K().boots + ')');
  // saved while the supply is off (latch set before the cut), loaded, then switched on at a sim time below the old ldT
  start[id] === start.tank ? press(x, 'S1') : (press(x, 'S3'), press(x, 'S1')); x.run(30);
  ok(x.K().mb[0] === 1 && x.c.time > 20, id + ': running again at t = ' + x.c.time.toFixed(0) + ' s');
  const b0 = x.K().boots;
  x.P('F1').state.on = false; x.run(2);
  ok(x.K().mb[0] === 1 && x.K().boots === b0, id + ': while off the memory is untouched (restart happens at power-up)');
  x = reload(x); x.run(1);
  ok(x.c.time < x.K().ldT, id + ': loaded file restarts at t = 0, below the saved scan time');
  x.P('F1').state.on = true; x.run(2);
  ok(x.K().boots === b0 + 1 && x.K().mb[0] === 0 && !x.K().q[0], id + ': saved while off, loaded, power-on: one warm restart, nothing starts by itself (boots ' + x.K().boots + ')');
  // saved in STOP, loaded, RUN: one restart
  start[id] === start.tank ? press(x, 'S1') : (press(x, 'S3'), press(x, 'S1')); x.run(2);
  const b1 = x.K().boots; x.K().run = false; x.run(1);
  x = reload(x); x.run(1); x.K().run = true; x.run(1);
  ok(x.K().boots === b1 + 1 && x.K().mb[0] === 0, id + ': saved in STOP, loaded, RUN: one warm restart');
}
// a fresh project file (no scan yet) still starts with boots 0
const f = reload(mk(EL.projects.load('tank'))); start.tank(f);
ok(!(f.K().boots || 0) && f.K().mb[0] === 1, 'fresh project after a round trip: first power-up is not counted as a restart');
console.log(fail ? fail + ' FAILED' : 'ALL OK'); process.exit(fail ? 1 : 0);
