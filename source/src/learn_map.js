/* Learning maps: grid of equipment cards + automatic orthogonal pipe routing (no DOM, Node-testable).
   A topic gives each node a cell: g:[col,row] on wide screens, p:[col,row] on phones (2 columns). Pipes only say from / to / medium. */
(function (g) {
  const EL = (g.EL = g.EL || {}), LN = (EL.learn = EL.learn || {});
  const S = 15; // routing step
  const DIM = { wide: { pw: 240, ph: 240, cw: 165, ch: 180, mx: 45, my: 45 }, phone: { pw: 225, ph: 240, cw: 165, ch: 180, mx: 45, my: 45 } };
  LN.layout = function (topic, opts, phone) {
    const D = phone ? DIM.phone : DIM.wide, nodes = topic.nodes.filter((n) => LN.vis(n, opts));
    const pos = {}; let auto = 0, cols = 1, rows = 1;
    const cells = nodes.map((n, i) => { let c = LN.val(phone ? n.p : n.g, opts); if (!c) { const r = Math.floor(auto / 2), k = auto % 2; c = [r % 2 ? 1 - k : k, r]; auto++; } return c; });
    /* rows (and columns) left empty by the chosen options are closed up */
    const pack = (k) => { const u = [...new Set(cells.map((c) => c[k]))].sort((a, b) => a - b); return new Map(u.map((v, i) => [v, i])); };
    const px = phone ? { get: (v) => v } : pack(0), py = pack(1);
    nodes.forEach((n, i) => { const c = [px.get(cells[i][0]), py.get(cells[i][1])]; cols = Math.max(cols, c[0] + 1); rows = Math.max(rows, c[1] + 1); pos[n.id] = { x: D.mx + c[0] * D.pw, y: D.my + c[1] * D.ph, w: D.cw, h: D.ch, c }; });
    const W = D.mx * 2 + (cols - 1) * D.pw + D.cw, H = D.my * 2 + (rows - 1) * D.ph + D.ch;
    const R = router(W, H, pos), pipes = [], bad = [];
    const list = LN.val(topic.pipes, opts).filter((p) => LN.vis(p, opts) && pos[p.a] && pos[p.b]).map((p) => ({ p, d: Math.abs(pos[p.a].c[0] - pos[p.b].c[0]) + Math.abs(pos[p.a].c[1] - pos[p.b].c[1]) })).sort((x, y) => x.d - y.d);
    for (const { p } of list) { const pts = R.route(p); if (!pts) { bad.push(p.id || p.a + '>' + p.b); continue; } pipes.push({ id: p.id || p.a + '>' + p.b, a: p.a, b: p.b, m: p.m, big: p.big, pts, d: round(pts, 14) }); }
    return { W, H, pos, nodes, pipes, bad };
  };
  function round(p, r) {
    let d = 'M' + p[0][0] + ' ' + p[0][1];
    for (let i = 1; i < p.length - 1; i++) { const a = p[i - 1], b = p[i], c = p[i + 1], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, l1 / 2, l2 / 2);
      d += `L${b[0] - (b[0] - a[0]) / l1 * k} ${b[1] - (b[1] - a[1]) / l1 * k}Q${b[0]} ${b[1]} ${b[0] + (c[0] - b[0]) / l2 * k} ${b[1] + (c[1] - b[1]) / l2 * k}`; }
    const e = p[p.length - 1]; return d + 'L' + e[0] + ' ' + e[1];
  }
  function router(W, H, pos) {
    const nx = Math.floor(W / S) + 1, ny = Math.floor(H / S) + 1, N = nx * ny, block = new Uint8Array(N), hz = new Uint8Array(N), vt = new Uint8Array(N), near = new Uint8Array(N), port = {};
    const at = (x, y) => y * nx + x;
    for (const id in pos) { const b = pos[id], x0 = Math.round(b.x / S), x1 = Math.round((b.x + b.w) / S), y0 = Math.round(b.y / S), y1 = Math.round((b.y + b.h) / S);
      b.g = [x0, y0, x1, y1];
      for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) { if (x < 0 || y < 0 || x >= nx || y >= ny) continue; if (x >= x0 && x <= x1 && y >= y0 && y <= y1) block[at(x, y)] = 1; else near[at(x, y)] = 1; } }
    const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
    /* sides: r b l t = directions 0 1 2 3; a port is a point on the card edge */
    function ports(id, side) { const [x0, y0, x1, y1] = pos[id].g, out = [], mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - 1.5;
      const want = side ? ['rblt'.indexOf(side)] : [0, 1, 2, 3];
      for (const d of want) if (d === 0 || d === 2) for (let y = y0 + 2; y <= y1 - 4; y++) out.push([d === 0 ? x1 : x0, y, d, Math.abs(y - my) * 1.2]); else for (let x = x0 + 2; x <= x1 - 2; x++) out.push([x, d === 1 ? y1 : y0, d, Math.abs(x - mx) * 1.2 + 1]);
      return out.filter((q) => !port[id + ':' + q[0] + ',' + q[1]]); }
    function route(p) {
      const src = ports(p.a, p.as), dst = ports(p.b, p.bs), goal = new Map();
      for (const [x, y, d, c] of dst) goal.set(at(x, y) * 4 + ((d + 2) % 4), c + 1);
      const M = N * 4, dist = new Float32Array(M).fill(1e9), prev = new Int32Array(M).fill(-1), heap = [];
      const push = (k, c) => { let i = heap.length; heap.push([c, k]); while (i) { const q = (i - 1) >> 1; if (heap[q][0] <= heap[i][0]) break; [heap[q], heap[i]] = [heap[i], heap[q]]; i = q; } };
      const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let a = 2 * i + 1; if (a >= heap.length) break; if (a + 1 < heap.length && heap[a + 1][0] < heap[a][0]) a++; if (heap[i][0] <= heap[a][0]) break; [heap[a], heap[i]] = [heap[i], heap[a]]; i = a; } } return t; };
      for (const [x, y, d, c] of src) { const k = at(x, y) * 4 + d; if (c < dist[k]) { dist[k] = c; push(k, c); } }
      let end = -1, best = 1e9;
      while (heap.length) { const [c, k] = pop(); if (c > dist[k] + 1e-4) continue; if (c >= best) break;
        const d = k & 3, n = k >> 2, x = n % nx, y = (n - x) / nx;
        if (goal.has(k) && c + goal.get(k) < best && prev[k] >= 0) { best = c + goal.get(k); end = k; continue; }
        const atSrc = prev[k] < 0;
        for (let q = 0; q < 4; q++) { if (q === (d + 2) % 4 || (atSrc && q !== d)) continue;
          if (q !== d && !atSrc) { /* turn in place */ }
          const X = x + DX[q], Y = y + DY[q]; if (X < 0 || Y < 0 || X >= nx || Y >= ny) continue; const m = at(X, Y), kk = m * 4 + q;
          if (block[m] && !goal.has(kk)) continue;
          const same = q % 2 ? vt : hz, cross = q % 2 ? hz : vt;
          let w = 1 + (q !== d ? 7 : 0) + (near[m] ? 0.6 : 0) + (same[m] ? 90 : 0) + (cross[m] ? 9 : 0) + (q !== d && (hz[n] || vt[n]) ? 60 : 0);
          const s1 = q % 2 ? at(Math.max(0, X - 1), Y) : at(X, Math.max(0, Y - 1)), s2 = q % 2 ? at(Math.min(nx - 1, X + 1), Y) : at(X, Math.min(ny - 1, Y + 1)); if (same[s1] || same[s2]) w += 1.2;
          const v = c + w; if (v < dist[kk]) { dist[kk] = v; prev[kk] = k; push(kk, v); } } }
      if (end < 0) return null;
      const path = []; for (let k = end; k >= 0; k = prev[k]) path.unshift(k);
      const xy = path.map((k) => { const n = k >> 2; return [n % nx, Math.floor(n / nx)]; });
      port[p.a + ':' + xy[0].join()] = 1; port[p.b + ':' + xy[xy.length - 1].join()] = 1;
      for (let i = 0; i < xy.length; i++) { const a = xy[Math.max(0, i - 1)], b = xy[Math.min(xy.length - 1, i + 1)], m = at(xy[i][0], xy[i][1]); if (a[1] === xy[i][1] && a[0] !== xy[i][0] || b[1] === xy[i][1] && b[0] !== xy[i][0]) hz[m] = 1; if (a[0] === xy[i][0] && a[1] !== xy[i][1] || b[0] === xy[i][0] && b[1] !== xy[i][1]) vt[m] = 1; }
      const pts = [xy[0]]; for (let i = 1; i < xy.length - 1; i++) { const a = xy[i - 1], b = xy[i], c = xy[i + 1]; if ((a[0] === b[0]) !== (b[0] === c[0])) pts.push(b); } pts.push(xy[xy.length - 1]);
      return pts.map(([x, y]) => [x * S, y * S]);
    }
    return { route };
  }
})(typeof window !== 'undefined' ? window : globalThis);
