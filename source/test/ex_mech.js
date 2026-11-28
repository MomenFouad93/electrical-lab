// Engineer example (mechanical): validates the workshop build in src/ex_mech.js (data only, no browser)
// and the numbers it promises in its "checks" against a hand calculation.
const fs = require('fs'), path = require('path');
const EL = require('./load');
const SRC = path.join(__dirname, '../src');
require(SRC + '/mech.js');
for (const f of fs.readdirSync(SRC).filter((f) => /^mech_.*\.js$/.test(f)).sort()) require(SRC + '/' + f);
const M = EL.mech, nBefore = M.builds.length;
require(SRC + '/ex_mech.js');
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
const pair = (x) => Array.isArray(x) && x.length === 2 && typeof x[0] === 'string' && typeof x[1] === 'string' && x[0].trim() && x[1].trim();
const near = (a, b, tol) => Math.abs(a - b) <= tol;

ok(!M.errors.length, 'library has no format errors ' + M.errors.join('; '));
const ex = M.builds.slice(nBefore);
ok(ex.length === 1, 'ex_mech adds one build');
const ids = new Set(M.builds.map((b) => b.id)); ok(ids.size === M.builds.length, 'build ids are unique');
for (const b of ex) {
  ok(/^ex_/.test(b.id), b.id + ': id starts with ex_');
  ok(pair(b.name) && pair(b.intro) && pair(b.done), b.id + ': name, intro, done are [en, ar]');
  // base parts must pass the same check as a library component
  const e = M.check({ id: 'base_' + b.id, cat: 'process', name: b.name, info: { what: b.intro, use: b.intro, how: b.intro, fail: b.intro, pm: b.intro }, parts: b.base, anim: b.anim });
  ok(!e.length, b.id + ': base parts valid ' + e.join('; '));
  for (const pid in (b.anim && b.anim.parts) || {}) ok(b.base.some((p) => p.id === pid), b.id + ': anim part ' + pid + ' is in the base');
  const sids = new Set();
  for (const s of b.slots) {
    ok(!sids.has(s.id), b.id + '.' + s.id + ': slot id unique'); sids.add(s.id);
    ok(pair(s.name), s.id + ': name pair');
    ok(Array.isArray(s.p) && s.p.length === 3 && s.p.every(Number.isFinite) && s.size > 0, s.id + ': position and size');
    for (const k of ['hint', 'miss']) if (s[k]) ok(pair(s[k]), s.id + ': ' + k + ' pair');
    const opts = Object.entries(s.opts);
    ok(opts.length >= 1, s.id + ': has options');
    if (s.need) ok(opts.some(([, o]) => o.ok), s.id + ': a needed slot has a right answer');
    for (const [id, o] of opts) {
      ok(!!M.byId[id], s.id + ': option ' + id + ' exists in the library');
      ok(typeof o.ok === 'boolean' && pair(o.why), s.id + '.' + id + ': ok flag and reason');
      if (o.place) ok(Object.values(o.place).every((v) => (Array.isArray(v) ? v.every(Number.isFinite) : Number.isFinite(v))), s.id + '.' + id + ': place override numbers');
    }
  }
  ok(Array.isArray(b.checks) && b.checks.length >= 4 && b.checks.every(pair), b.id + ': 4+ measurement checks, all [en, ar]');
  // every number in the English check is also in the Arabic one
  const nums = (t) => (t.match(/\d+(?:\.\d+)?/g) || []).sort().join(' ');
  for (const c of b.checks || []) ok(nums(c[0]) === nums(c[1]), b.id + ': check numbers EN = AR: ' + nums(c[0]));
}

// hand calculation behind the "checks" of ex_fan (V-belt: d = 100 mm, D = 200 mm, C = 300 mm, motor 1450 rpm)
const fan = M.builds.find((b) => b.id === 'ex_fan'), txt = fan.checks.map((c) => c[0]).join(' ');
const n1 = 1450, d = 100, D = 200, C = 300;
const n2 = n1 * d / D;                                   // 725 rpm
const v = Math.PI * d / 1000 * n1 / 60;                  // 7.59 m/s
const L = 2 * C + Math.PI * (D + d) / 2 + (D - d) ** 2 / (4 * C); // 1079.6 mm
const span = Math.sqrt(C ** 2 - ((D - d) / 2) ** 2);     // 295.8 mm
const defl = 16 * span / 1000;                           // 4.73 mm
const aln = Math.tan(0.5 * Math.PI / 180) * C;           // 2.62 mm
const pw = (112 / 100) ** 3;                             // 1.405
console.log('hand calc: fan', n2, 'rpm; belt', v.toFixed(2), 'm/s; L', L.toFixed(1), 'mm; span', span.toFixed(1), 'mm; deflection', defl.toFixed(2), 'mm; 0.5 deg over C', aln.toFixed(2), 'mm; power x', pw.toFixed(3));
ok(n2 === 725 && /725 rpm/.test(txt), 'fan speed 725 rpm');
ok(near(v, 7.6, 0.05) && /7\.6 m\/s/.test(txt), 'belt speed 7.6 m/s');
ok(near(L, 1080, 1) && /1080 mm/.test(txt), 'belt length about 1080 mm');
ok(near(span, 296, 0.5) && /296 mm/.test(txt), 'span about 296 mm');
ok(near(defl, 4.7, 0.05) && /4\.7 mm/.test(txt), 'deflection 4.7 mm');
ok(near(aln, 2.6, 0.05) && /2\.6 mm/.test(txt), 'alignment 0.5 deg = 2.6 mm over 300 mm');
ok(near(pw, 1.4, 0.01) && /1\.4 times/.test(txt), 'affinity: 12 % faster = 1.4 x power');
// the model matches the text: V-belt item centre distance and the slot heights of the build
const vb = M.byId.v_belt_drive, za = vb.parts.find((p) => p.id === 'pulley_a').o[2], zb = vb.parts.find((p) => p.id === 'pulley_b').o[2];
ok(near(za - zb, C / 10, 0.01), 'V-belt item centre distance = 30 cm');
const drv = fan.slots.find((s) => s.id === 'drive');
// item centre (from the bounding sphere, local) -> pulley b at local (0,0,-15) lands on the fan shaft after rot X +90 (y' = -z)
const c = [-5.05, 0, -2.25], yFan = drv.p[1] + -(zb - c[2]), yMot = drv.p[1] + -(za - c[2]);
const shaft = fan.base.find((p) => p.id === 'shaft');
ok(near(yFan, shaft.o[1], 0.05), 'drive slot puts the fan pulley on the fan shaft (y ' + yFan.toFixed(2) + ')');
ok(near(shaft.o[1] - yMot, 30, 0.05), 'motor pulley 30 cm below the fan shaft');

console.log(fail ? fail + ' FAILED' : 'ALL OK');
process.exit(fail ? 1 : 0);
