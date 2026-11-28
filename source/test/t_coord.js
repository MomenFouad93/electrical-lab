/* Coordination: an MCB / fuse with In <= Iz, and a class 10 overload / MPCB set to Ir <= 0.9 Iz, clear an overload before the wire burns
   (IEC 60364-4-43 §433.1), and the trip times stay inside the IEC bands. Known gap: a class 10 relay at exactly Ir = Iz lets the wire burn from 6 x. */
const EL = require('./load.js');
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
const M = { mains: true };
function rig(dev, props, mm2, I) {
  const one = dev === 'MCB1' || dev === 'FUSE';
  const c = EL.build({ parts: [['G1', 'SRC1', 0, 0], ['Q', dev, 0, 120, props], ['E1', 'HTR', 0, 260, { w: 230 * I }]],
    wires: one ? [['G1.L', 'Q.1'], ['Q.2', 'E1.A'], ['E1.B', 'G1.N']] : [['G1.L', 'Q.1'], ['Q.2', 'Q.3'], ['Q.4', 'Q.5'], ['Q.6', 'E1.A'], ['E1.B', 'G1.N']] });
  const q = c.parts.find((p) => p.tag === 'Q'); if (dev !== 'OL' && dev !== 'FUSE') q.state.on = true;
  c.wires.forEach((w) => (w.mm2 = mm2));
  let t = 0;
  while (t < 1500) { EL.tick(c, 0.05, M); t += 0.05; if (q.state.tripped || q.state.blown) return { t, burnt: false }; if (c.wires.some((w) => w.burnt)) return { t, burnt: true }; }
  return { t: Infinity, burnt: false };
}
for (const [mm2, mcb] of [[1.5, 16], [2.5, 20]]) {
  const iz = EL.WIRE.iz[mm2];
  for (const [dev, props, In] of [['MCB1', { rating: mcb, curve: 'C' }, mcb], ['MCB1', { rating: mcb, curve: 'D' }, mcb], ['FUSE', { rating: 16 }, 16], ['MPCB', { set: 0.9 * iz }, 0.9 * iz], ['OL', { set: 0.9 * iz, cls: 10 }, 0.9 * iz]])
    for (const x of [2.5, 4, 7.2]) { const r = rig(dev, props, mm2, In * x); ok(!r.burnt && r.t < Infinity, mm2 + ' mm² ' + dev + ' ' + JSON.stringify(props) + ' at ' + x + ' x: trips after ' + r.t.toFixed(1) + ' s, wire intact'); }
}
const tt = (dev, props, I) => rig(dev, props, 16, I).t;
const c1 = tt('MCB1', { rating: 10, curve: 'C' }, 11.3), c2 = tt('MCB1', { rating: 10, curve: 'C' }, 14.5), c3 = tt('MCB1', { rating: 10, curve: 'C' }, 25.5);
ok(c1 === Infinity && c2 < 3600 && c3 > 1 && c3 < 60, 'MCB IEC 60898: 1.13 x no trip, 1.45 x ' + c2.toFixed(0) + ' s (< 1 h), 2.55 x ' + c3.toFixed(1) + ' s (1-60 s)');
const o10 = tt('OL', { set: 10, cls: 10 }, 72), o20 = tt('OL', { set: 10, cls: 20 }, 72), o30 = tt('OL', { set: 10, cls: 30 }, 72);
// K = 508 puts the relay at the slow edge of each band (the rig draws about 7.1 x because of the supply impedance)
ok(o10 > 4 && o10 <= 10.5 && o20 > 6 && o20 <= 21 && o30 > 9 && o30 <= 31.5, 'OL IEC 60947-4-1 at 7.2 x (slow edge): class 10 ' + o10.toFixed(1) + ' s, 20 ' + o20.toFixed(1) + ' s, 30 ' + o30.toFixed(1) + ' s');
console.log(fail ? fail + ' FAILED' : 'ALL OK'); process.exit(fail ? 1 : 0);
