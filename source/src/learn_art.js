/* Drawing kit for the learning equipment pictures (cutaways). Every picture is a function that returns SVG text inside a 200 x 170 box.
   o = { on: running, lvl: tank level 0..1, big: large view (true) or map card (false), id: unique prefix for clip paths }
   Animated classes (only move under .run): a-spin (turns, needs --o origin), a-flow (dashes along a path), a-bub (rises), a-drop (falls), a-pulse (blinks). */
(function (g) {
  const EL = (g.EL = g.EL || {}), LN = (EL.learn = EL.learn || {});
  const n = (v) => Math.round(v * 10) / 10;
  const K = (LN.kit = {});
  /* gradients shared by all pictures; put once in the page */
  const lin = (id, st, h) => `<linearGradient id="${id}" ${h ? 'x1="0" y1="0" x2="0" y2="1"' : 'x1="0" y1="0" x2="1" y2="0"'}>${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
  const met = (id, a, b, c, d) => lin(id, [[0, a], [0.18, b], [0.42, c], [0.75, d], [1, a]]) + lin(id + 'h', [[0, a], [0.18, b], [0.42, c], [0.75, d], [1, a]], 1);
  K.defs = () => '<defs>' + met('laSS', '#7f8a99', '#e9eef4', '#cfd6df', '#9aa5b4') + met('laWH', '#a9b3c0', '#ffffff', '#eef2f7', '#c3ccd8') + met('laBL', '#1f4f8a', '#6fa8e6', '#3f7fc8', '#2a62a4') + met('laGR', '#1f6b52', '#6fc7a4', '#3b9a78', '#287a5e') +
    met('laRD', '#8f2b20', '#f0897a', '#d4513f', '#a83a2b') + met('laOR', '#a85a14', '#ffc27a', '#f0933a', '#c4711f') + met('laYL', '#a87f08', '#ffe58a', '#f2c230', '#c99a14') + met('laCU', '#8a4a22', '#f0b48a', '#cf7f4c', '#a86237') + met('laDK', '#1d2530', '#5b6878', '#3a4554', '#2a3340') + met('laGY', '#56616f', '#b4bdc9', '#8c97a5', '#6b7684') + met('laBR', '#8a6a1c', '#f6e0a0', '#d9b85a', '#b08f35') +
    lin('laW', [[0, '#8fd0f4', 0.9], [1, '#2f86c9', 0.95]], 1) + lin('laWh', [[0, '#ffc2a8', 0.95], [1, '#e2583c', 0.95]], 1) + lin('laWr', [[0, '#a9c3cc', 0.9], [1, '#5f8796', 0.95]], 1) + lin('laST', [[0, '#ffffff', 0.85], [1, '#d5e3ee', 0.55]], 1) + lin('laGL', [[0, '#dff1fb', 0.55], [0.5, '#ffffff', 0.18], [1, '#b7d8ea', 0.5]]) +
    lin('laFL', [[0, '#ffe27a'], [0.5, '#ff9a2e'], [1, '#e8402a']], 1) + '</defs>';
  /* basic shapes */
  K.r = (x, y, w, h, f, r, s) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r || 0}" fill="${f}"${s ? ` stroke="${s}" stroke-width="1"` : ''}/>`;
  K.c = (x, y, r, f, s, sw) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${sw || 1}"` : ''}/>`;
  K.e = (x, y, a, b, f, s) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}"${s ? ` stroke="${s}" stroke-width="1"` : ''}/>`;
  K.p = (d, f, s, sw, x) => `<path d="${d}" fill="${f || 'none'}"${s ? ` stroke="${s}" stroke-width="${sw || 1}"` : ''} ${x || ''}/>`;
  K.t = (x, y, s, z, f, a) => `<text x="${n(x)}" y="${n(y)}" font-size="${z || 9}" fill="${f || '#1c2733'}" text-anchor="${a || 'middle'}" font-weight="700" style="direction:ltr">${s}</text>`;
  /* metal pipe between two points (straight), g = gradient name without h */
  K.pipe = (x1, y1, x2, y2, w, gr) => { w = w || 9; gr = gr || 'laSS'; return Math.abs(y1 - y2) < 0.5 ? K.r(Math.min(x1, x2), y1 - w / 2, Math.abs(x2 - x1), w, `url(#${gr}h)`) : K.r(x1 - w / 2, Math.min(y1, y2), w, Math.abs(y2 - y1), `url(#${gr})`); };
  K.elbow = (x, y, q, w, gr) => K.c(x, y, (w || 9) / 2 + 0.5, `url(#${gr || 'laSS'})`);
  K.flange = (x, y, v, w) => (v ? K.r(x - (w || 16) / 2, y - 2, w || 16, 4, 'url(#laSS)', 1, '#6f7a89') : K.r(x - 2, y - (w || 16) / 2, 4, w || 16, 'url(#laSSh)', 1, '#6f7a89'));
  /* vertical vessel with dished ends; level drawn inside when cut */
  K.vessel = (x, y, w, h, gr, dome) => { const d = dome == null ? w * 0.22 : dome; return K.p(`M${n(x)} ${n(y + d)}C${n(x)} ${n(y - d * 0.35)} ${n(x + w)} ${n(y - d * 0.35)} ${n(x + w)} ${n(y + d)}V${n(y + h - d)}C${n(x + w)} ${n(y + h + d * 0.35)} ${n(x)} ${n(y + h + d * 0.35)} ${n(x)} ${n(y + h - d)}Z`, `url(#${gr || 'laSS'})`, '#5e6978', 1.1) + K.p(`M${n(x)} ${n(y + d)}H${n(x + w)}M${n(x)} ${n(y + h - d)}H${n(x + w)}`, '', '#5e6978', 0.6, 'opacity=".55"'); };
  K.vesselPath = (x, y, w, h, dome) => { const d = dome == null ? w * 0.22 : dome; return `M${n(x)} ${n(y + d)}C${n(x)} ${n(y - d * 0.35)} ${n(x + w)} ${n(y - d * 0.35)} ${n(x + w)} ${n(y + d)}V${n(y + h - d)}C${n(x + w)} ${n(y + h + d * 0.35)} ${n(x)} ${n(y + h + d * 0.35)} ${n(x)} ${n(y + h - d)}Z`; };
  /* inside of a vessel seen through a cut: dark cavity + liquid to a level (0..1) */
  K.cavity = (o, x, y, w, h, dome, lvl, liq) => { const id = o.id + 'cv' + n(x) + '_' + n(y), Y = y + h * (1 - Math.max(0, Math.min(1, lvl == null ? 0.6 : lvl))); const P = K.vesselPath(x, y, w, h, dome); return `<clipPath id="${id}"><path d="${P}"/></clipPath><path d="${P}" fill="#22303f"/><g clip-path="url(#${id})"><g class="a-lvl"><rect x="${n(x - 4)}" y="${n(Y)}" width="${n(w + 8)}" height="${n(h + 20)}" fill="url(#${liq || 'laW'})"/>${K.p(`M${n(x - 4)} ${n(Y)}q${n(w / 8)} -3 ${n(w / 4)} 0t${n(w / 4)} 0t${n(w / 4)} 0t${n(w / 4)} 0t${n(w / 4)} 0`, '', '#e6f6ff', 1.3, 'opacity=".9"')}</g></g><path d="${P}" fill="none" stroke="#56616f" stroke-width="1.6"/>`; };
  /* horizontal vessel */
  K.hvessel = (x, y, w, h, gr) => { const d = h * 0.24; return K.p(`M${n(x + d)} ${n(y)}H${n(x + w - d)}C${n(x + w + d * 0.35)} ${n(y)} ${n(x + w + d * 0.35)} ${n(y + h)} ${n(x + w - d)} ${n(y + h)}H${n(x + d)}C${n(x - d * 0.35)} ${n(y + h)} ${n(x - d * 0.35)} ${n(y)} ${n(x + d)} ${n(y)}Z`, `url(#${gr || 'laSS'}h)`, '#5e6978', 1.1); };
  K.legs = (x, y, w, h) => K.r(x, y, 5, h, 'url(#laGY)', 0, '#46505c') + K.r(x + w - 5, y, 5, h, 'url(#laGY)', 0, '#46505c') + K.r(x - 3, y + h - 3, 11, 3, '#46505c') + K.r(x + w - 8, y + h - 3, 11, 3, '#46505c');
  K.skid = (x, y, w) => K.r(x, y, w, 7, 'url(#laGYh)', 1, '#46505c') + K.r(x + 8, y + 7, 10, 4, '#46505c') + K.r(x + w - 18, y + 7, 10, 4, '#46505c');
  /* electric motor, shaft to the left (dir -1) or right (1) */
  K.motor = (x, y, w, h, gr) => { let s = K.r(x, y, w, h, `url(#${gr || 'laBL'}h)`, 3, '#1d3a5c'); for (let i = 1; i < 6; i++) s += K.r(x + 3, y + h * i / 6, w * 0.72, 1.2, '#0d2036', 0).replace('/>', ' opacity=".45"/>'); return s + K.r(x + w * 0.8, y - 2, w * 0.2 + 2, h + 4, `url(#${gr || 'laBL'}h)`, 4, '#1d3a5c') + K.r(x + w * 0.28, y - h * 0.26, w * 0.32, h * 0.28, `url(#${gr || 'laBL'}h)`, 1.5, '#1d3a5c'); };
  K.gauge = (x, y, r, a) => K.r(x - 1.5, y + r - 1, 3, 6, '#8a94a2') + K.c(x, y, r, '#fdfefe', '#4b5664', 1.6) + K.p(`M${n(x)} ${n(y)}L${n(x + r * 0.7 * Math.cos((a == null ? -60 : a) * Math.PI / 180))} ${n(y + r * 0.7 * Math.sin((a == null ? -60 : a) * Math.PI / 180))}`, '', '#d03a2b', 1.4) + K.c(x, y, 1.2, '#333');
  K.panel = (x, y, w, h, on) => K.r(x, y, w, h, '#e9edf2', 2, '#6f7a89') + K.r(x + w * 0.12, y + h * 0.1, w * 0.76, h * 0.34, '#10202f', 1.5) + K.p(`M${n(x + w * 0.18)} ${n(y + h * 0.32)}l${n(w * 0.14)} ${n(-h * 0.08)} ${n(w * 0.14)} ${n(h * 0.05)} ${n(w * 0.14)} ${n(-h * 0.1)} ${n(w * 0.14)} ${n(h * 0.06)}`, '', '#5fe0a0', 1.1) + K.c(x + w * 0.26, y + h * 0.66, w * 0.07, '#5fc34a') + K.c(x + w * 0.5, y + h * 0.66, w * 0.07, '#e0b020') + K.c(x + w * 0.74, y + h * 0.66, w * 0.07, '#d8412f');
  /* moving dashes along a path; m = medium id */
  K.flow = (d, m, w, x) => `<path class="a-flow" d="${d}" fill="none" stroke="${(LN.media[m] || [m])[0]}" stroke-width="${w || 3}" stroke-linecap="round" stroke-dasharray="1 9" ${x || ''}/>`;
  K.arrow = (x, y, a, c, z) => `<path d="M-6 -4L5 0L-6 4Z" transform="translate(${n(x)} ${n(y)}) rotate(${a || 0}) scale(${z || 1})" fill="${c || '#1c2733'}"/>`;
  K.bub = (x, y, k, r, c) => { let s = ''; for (let i = 0; i < k; i++) s += `<circle class="a-bub" style="animation-delay:${n(-i * 0.7)}s" cx="${n(x + ((i * 37) % 17) - 8)}" cy="${n(y)}" r="${n((r || 2) * (0.7 + ((i * 13) % 5) / 8))}" fill="${c || '#fff'}" opacity=".8"/>`; return s; };
  K.drops = (x, y, k, dx, c) => { let s = ''; for (let i = 0; i < k; i++) s += `<path class="a-drop" style="animation-delay:${n(-i * 0.37)}s" d="M${n(x + i * (dx || 6))} ${n(y)}q-2 3.4 0 4.6q2 -1.2 0 -4.6" fill="${c || '#4aa3e0'}"/>`; return s; };
  K.spin = (x, y, s, slow) => `<g class="a-spin${slow ? ' slow' : ''}" style="transform-origin:${n(x)}px ${n(y)}px">${s}</g>`;
  K.beads = (x, y, w, h, r, c1, c2) => { let s = '', i = 0; for (let Y = y + r; Y < y + h; Y += r * 1.75) { const off = (Math.round((Y - y) / (r * 1.75)) % 2) * r; for (let X = x + r + off; X < x + w; X += r * 2.05) s += `<circle cx="${n(X)}" cy="${n(Y)}" r="${n(r * 0.95)}" fill="${i++ % 3 ? c1 : c2}"/>`; } return s; };
  /* small sanitary clamp valve with actuator */
  K.valve = (x, y, c, a) => K.p(`M${n(x - 9)} ${n(y - 6)}L${n(x + 9)} ${n(y + 6)}V${n(y - 6)}L${n(x - 9)} ${n(y + 6)}Z`, 'url(#laSSh)', '#46505c', 1) + K.r(x - 1.5, y - 13, 3, 11, '#6f7a89') + (a === 0 ? K.r(x - 8, y - 16, 16, 3.4, c || '#d8412f', 1.5) : K.r(x - 6, y - 25, 12, 13, c || 'url(#laBL)', 2, '#1d3a5c'));

  LN.artSvg = function (id, o) {
    const a = LN.art[id]; if (!a) return ''; o = Object.assign({ on: true, lvl: 0.65, id: 'a' + (LN._u = (LN._u || 0) + 1) }, o || {});
    const w = a.w || 200, h = a.h || 170;
    return `<svg viewBox="0 0 ${w} ${h}" class="la${o.on ? ' run' : ''}" role="img" aria-hidden="true">${a.draw(o)}</svg>`;
  };
})(typeof window !== 'undefined' ? window : globalThis);
