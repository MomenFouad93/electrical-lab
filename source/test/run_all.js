/* One command regression: node test/run_all.js [--slow] [--only=a,b]
   Runs every fast test (t_*, ex_*, QA suites) and prints one PASS/FAIL table.
   KNOWN = old failures that are not regressions (see qa/LEDGER.md). Needs a fresh build (node build.js && node tools/pwa.js). */
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
const dir = __dirname, slow = process.argv.includes('--slow');
const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const SLOW = ['t_stilmas.js', 't_cycles.js'];
const KNOWN = { 't_core.js': 'stale test (EL.pinsOf / EL.models)', 't_inst.js': '1 megger line' };
const list = fs.readdirSync(dir).filter((f) => /^(t_|ex_).*\.js$/.test(f) && (slow || !SLOW.includes(f))).sort()
  .map((f) => [f]).concat([['qa_projects.js'], ['qa_mobile.js'], ['qa_lang.js'], ['ui_home.js', 'd'], ['ui_ai_import.js', 'd'], ['e2e_pwa_security.js']])
  .filter(([f]) => !only.length || only.some((o) => f.includes(o)));
const rows = []; let bad = 0;
for (const [f, ...args] of list) {
  const t0 = Date.now(), r = spawnSync('node', [path.join(dir, f), ...args], { encoding: 'utf8', timeout: 600000, maxBuffer: 64 << 20 });
  const out = (r.stdout || '') + (r.stderr || ''), last = out.trim().split('\n').pop() || '';
  const fail = r.status !== 0 || /(^|\n)\s*(FAIL|not ok)\b|✗|FAILED/.test(out);
  const st = !fail ? 'PASS' : KNOWN[f] ? 'KNOWN' : 'FAIL';
  if (st === 'FAIL') bad++;
  rows.push([st, f + (args.length ? ' ' + args.join(' ') : ''), ((Date.now() - t0) / 1000).toFixed(0) + 's', st === 'KNOWN' ? KNOWN[f] : last.slice(0, 90)]);
  console.log(rows[rows.length - 1].join('  |  '));
}
console.log('\n' + rows.filter((r) => r[0] === 'PASS').length + ' pass, ' + rows.filter((r) => r[0] === 'KNOWN').length + ' known, ' + bad + ' FAIL');
process.exit(bad ? 1 : 0);
