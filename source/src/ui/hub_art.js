/* Moving drawings of the home screen (EL.hubArt): one small plant for the welcome panel and one scene per box.
   Motion is CSS only (style_hub.css): it runs under .hx-run, pauses without it and is still when the system asks for less motion. */
(function (g) {
  const EL = g.EL, A = (EL.hubArt = {}), N = '#242269', W = '#fff', B = '#5b86d6', G = '#91C361', Y = '#FDC300', R = '#F55B41', C = '#47BFD9', S = '#cfd9ea', D = '#8fa0c2';
  const f = (x) => +x.toFixed(2);
  const r = (x, y, w, h, c, q, e) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${q || 0}" fill="${c}"${e ? ' ' + e : ''}/>`;
  const c = (x, y, q, k, e) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(q)}" fill="${k}"${e ? ' ' + e : ''}/>`;
  const l = (d, k, w, e) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${e ? ' ' + e : ''}/>`;
  const at = (x, y, cls, s, more) => `<g class="${cls}" style="transform-origin:${f(x)}px ${f(y)}px${more ? ';' + more : ''}">${s}</g>`;
  const svg = (w, h, s, cls) => `<svg viewBox="0 0 ${w} ${h}" class="${cls || ''}" aria-hidden="true" focusable="false">${s}</svg>`;

  /* gear with n teeth on pitch radius p; a = angle of the middle of the first tooth (degrees) */
  function gear(x, y, n, p, a, col, hole) {
    const o = p * 1 + 4.2, i = p - 4.6, k = 2 * Math.PI / n, t = [], P = (q, w) => f(x + q * Math.cos(w)) + ' ' + f(y + q * Math.sin(w));
    for (let j = 0; j < n; j++) { const m = a * Math.PI / 180 + j * k; t.push(P(i, m - k * .30), P(o, m - k * .15), P(o, m + k * .15), P(i, m + k * .30)); }
    let s = `<path d="M${t.join('L')}Z" fill="${col}" stroke="${N}" stroke-width="2.4" stroke-linejoin="round"/>`;
    if (p > 26) for (let j = 0; j < 5; j++) { const m = j * 2 * Math.PI / 5 + .3; s += c(x + p * .55 * Math.cos(m), y + p * .55 * Math.sin(m), p * .17, N, 'opacity=".88"'); }
    return s + c(x, y, hole || p * .24, N) + c(x, y, (hole || p * .24) * .45, W) + r(x - 1.3, y - (hole || p * .24) - 2.4, 2.6, 4, W);
  }

  /* ---- welcome panel: isolator -> motor -> pump -> tank -> filling. Tap it to stop and start. ---- */
  A.plant = function () {
    let s = l('M8 170H712', '#4a4fa8', 3);
    /* panel with a rotary isolator */
    s += r(16, 50, 74, 118, S, 6) + r(22, 56, 62, 106, '#eef2fa', 4) + r(35, 68, 36, 36, Y, 4) + c(53, 86, 13, '#3a3f5e') + at(53, 86, 'hx-lever', r(49, 70, 8, 32, R, 3)) + c(40, 124, 6.5, '#6b3f45') + c(40, 124, 6.5, R, 'class="hx-off"') + c(66, 124, 6.5, '#3f5a3a') + c(66, 124, 6.5, '#a8e66f', 'class="hx-lit"') + r(34, 142, 38, 4, D, 2) + r(34, 150, 38, 4, D, 2);
    /* cable */
    const wire = 'M90 134H112Q124 134 124 122V88Q124 76 136 76H190Q202 76 202 88V100'; s += l(wire, '#12113f', 7) + l(wire, '#6a5a2a', 3) + l(wire, Y, 3.4, 'class="hx-pulse"');
    /* motor */
    s += r(146, 112, 14, 40, '#3f63ad', 5) + r(158, 108, 88, 48, B, 7) + [0, 1, 2, 3, 4].map((i) => r(166, 116 + i * 8, 70, 2.6, '#3f63ad', 1)).join('') + r(188, 97, 28, 13, '#3f63ad', 3) + r(168, 156, 18, 14, '#3f63ad', 2) + r(218, 156, 18, 14, '#3f63ad', 2);
    s += at(153, 132, 'hx-spin', l('M153 118V146M141 125L165 139M165 125L141 139', '#9dbbf0', 2.4)) + r(246, 128, 26, 8, S, 2) + `<g clip-path="url(#hxCp)">${r(252, 122, 13, 20, R, 2)}${[0, 1, 2, 3].map((i) => r(250, 116 + i * 9, 17, 3.4, '#ffb3a4', 0, 'class="hx-shaft"')).join('')}</g>`;
    /* pump */
    s += r(286, 160, 40, 10, '#6f86b5', 2) + r(322, 60, 18, 66, S, 2) + c(306, 132, 34, S) + c(306, 132, 25, '#17164a') + at(306, 132, 'hx-spin fast', [0, 60, 120, 180, 240, 300].map((a) => `<path d="M306 126Q318 122 324 116" transform="rotate(${a} 306 132)" fill="none" stroke="${C}" stroke-width="4.6" stroke-linecap="round"/>`).join('') + c(306, 132, 6, W));
    /* pipe to the tank */
    const pipe = 'M331 72V34Q331 22 343 22H446Q458 22 458 34V44'; s += l(pipe, S, 15) + l(pipe, '#17164a', 8.5) + l(pipe, C, 5, 'class="hx-flow"') + c(394, 22, 11, W) + c(394, 22, 8, N) + at(394, 22, 'hx-needle', l('M394 22L388 17', R, 2.2));
    /* tank */
    s += l('M424 110V168M492 110V168', '#6f86b5', 6) + `<path d="M414 56Q414 42 458 42Q502 42 502 56V108Q502 122 458 122Q414 122 414 108Z" fill="#17164a" stroke="${S}" stroke-width="4"/><g clip-path="url(#hxCt)"><g class="hx-level"><path class="hx-wave" d="M366 62${'q11.5 -6 23 0t23 0'.repeat(4)}V170H366Z" fill="${C}"/><path class="hx-wave back" d="M366 65${'q11.5 6 23 0t23 0'.repeat(4)}V170H366Z" fill="#7fd6e8" opacity=".5"/></g></g>` + l('M424 62V102', W, 3, 'opacity=".45"');
    /* filling station */
    const out = 'M458 122V126Q458 134 466 134H506Q514 134 514 126V108Q514 100 522 100H566Q574 100 574 108V114'; s += l(out, S, 9) + l(out, '#17164a', 4.4) + l(out, C, 3, 'class="hx-flow slow"') + r(567, 112, 14, 9, R, 2);
    s += r(572.6, 121, 2.8, 24, C, 1, 'class="hx-stream"');
    const cap = r(-5, 121.5, 10, 5.6, R, 1.6), bottle = (x, full, k) => `<g transform="translate(${x} 0)"><path d="M-9 156V139Q-9 134 -4 132V126H4V132Q9 134 9 139V156Z" fill="#dff3f8" fill-opacity=".28" stroke="${W}" stroke-width="1.8" stroke-linejoin="round"/>${full ? r(-7.6, 140, 15.2, 15, C, 1) + (k ? `<g class="hx-cap">${cap}</g>` : cap) : ''}</g>`;
    s += `<g clip-path="url(#hxCb)"><g class="hx-belt">${[-1, 0, 1].map((i) => bottle(526 + i * 48, false)).join('')}<g class="hx-fill" style="transform-origin:526px 155px">${r(518.4, 140, 15.2, 15, C, 1)}</g>${[1, 2, 3, 4].map((i) => bottle(526 + i * 48, true, i === 1)).join('')}</g></g>` + r(644, 92, 7, 66, '#6f86b5', 1) + r(614, 90, 37, 8, S, 2) + `<g class="hx-capper">${r(619.4, 97, 5.2, 14, W)}${r(615, 108, 14, 8, Y, 2)}</g>`;
    s += r(506, 157, 206, 7, '#6f86b5', 3.5) + [518, 552, 586, 620, 654, 688, 702].map((x) => at(x, 160.5, 'hx-ra', c(x, 160.5, 2.6, N) + r(x - .6, 158.2, 1.2, 4.6, W))).join('') + r(530, 164, 6, 6, '#6f86b5') + r(676, 164, 6, 6, '#6f86b5');
    return svg(720, 176, `<defs><clipPath id="hxCp"><rect x="252" y="122" width="13" height="20" rx="2"/></clipPath><clipPath id="hxCt"><path d="M417 57Q417 45 458 45Q499 45 499 57V107Q499 119 458 119Q417 119 417 107Z"/></clipPath><clipPath id="hxCb"><rect x="508" y="112" width="204" height="46"/></clipPath></defs>` + s, 'hx-plant');
  };

  /* ---- boxes ---- */
  A.bench = function () {
    let s = r(96, 40, 104, 7, W, 2, `stroke="${N}" stroke-width="2"`);
    s += r(102, 20, 26, 48, W, 3, `stroke="${N}" stroke-width="2.4"`) + r(109, 30, 12, 24, N, 2) + at(115, 42, 'hx-tog', r(111, 32, 8, 10, R, 2));
    s += r(134, 20, 32, 48, '#3a3f8f', 3, `stroke="${N}" stroke-width="2.4"`) + r(141, 34, 18, 14, W, 2) + r(144, 36, 12, 10, Y, 1, 'class="hx-coil"') + [139, 147, 155].map((x) => c(x + 3, 26, 2.2, W) + c(x + 3, 61, 2.2, W)).join('');
    s += r(172, 20, 22, 48, W, 3, `stroke="${N}" stroke-width="2.4"`) + c(183, 32, 5, G, `stroke="${N}" stroke-width="1.6"`) + r(177, 44, 12, 3, N, 1) + r(177, 51, 12, 3, N, 1);
    const w1 = 'M150 68V80Q150 85 155 85H160Q165 85 165 90V94'; s += l('M115 20V13H150V20', N, 3.4) + l(w1, N, 5) + `<g class="hx-coil">${l(w1, W, 2.2, 'class="hx-pulse"')}</g>`;
    s += r(127, 103, 11, 22, N, 3) + at(132.5, 114, 'hx-mot', l('M132.5 105V123M126.5 108L138.5 120M138.5 108L126.5 120', W, 1.8)) + r(137, 100, 48, 28, '#3a3f8f', 5, `stroke="${N}" stroke-width="2.4"`) + [0, 1, 2].map((i) => r(143, 106 + i * 6.4, 36, 2.4, '#7f86cf', 1)).join('') + r(156, 93, 18, 8, N, 2) + r(185, 111, 12, 6, W, 1, `stroke="${N}" stroke-width="1.8"`) + r(143, 127, 9, 5, N, 1) + r(170, 127, 9, 5, N, 1);
    /* multimeter and its leads */
    s += l('M38 112Q40 126 66 122T104 98Q112 88 115 72', N, 3.2) + l('M54 112Q58 122 78 116T126 84Q134 76 140 71', R, 3.2);
    s += r(14, 18, 62, 96, N, 9) + r(20, 25, 50, 36, W, 4) + l('M27 50A21 21 0 0 1 63 50', D, 2.4) + l('M56 40A21 21 0 0 1 63 50', R, 2.8) + at(45, 57, 'hx-swing', l('M45 57V35', N, 2.4)) + c(45, 57, 3, N) + c(45, 82, 12, '#4b50a8') + at(45, 82, 'hx-dial', r(43, 71, 4, 13, Y, 2)) + c(34, 104, 3.6, W) + c(56, 104, 3.6, R);
    return svg(210, 130, s);
  };
  A.projects = function () {
    const box = (x, m, cls) => `<g transform="translate(${x} 0)">${r(-14, 74, 28, 24, '#e2b271', 2, `stroke="${N}" stroke-width="2.2"`)}${r(-3, 74, 6, 24, '#f4d6a4')}${m ? `<g${cls ? ` class="${cls}"` : ''}>${c(0, 87, 6.6, G, `stroke="${N}" stroke-width="1.6"`)}${l('M-3 87L-.8 89.4L3.2 84.6', N, 1.8)}</g>` : ''}</g>`;
    let s = r(64, 14, 8, 88, N) + r(138, 14, 8, 88, N);
    s += `<g clip-path="url(#hxCx)"><g class="hx-line">${box(-15, 0)}${box(45, 1, 'hx-mark')}${box(105, 1)}${box(165, 1)}</g></g>`;
    s += `<g class="hx-ram">${r(100, 6, 10, 42, W, 1, `stroke="${N}" stroke-width="2"`)}${r(90, 46, 30, 12, R, 3, `stroke="${N}" stroke-width="2.2"`)}</g>` + r(58, 4, 94, 21, N, 4);
    s += r(2, 99, 206, 14, W, 7, `stroke="${N}" stroke-width="2.6"`) + [16, 45, 75, 105, 135, 165, 194].map((x) => at(x, 106, 'hx-rb', c(x, 106, 4.4, N) + r(x - .8, 102, 1.6, 8, W))).join('') + r(26, 113, 9, 15, N) + r(175, 113, 9, 15, N);
    return svg(210, 130, `<defs><clipPath id="hxCx"><rect x="7" y="60" width="196" height="40"/></clipPath></defs>` + s);
  };
  A.learn = function () {
    /* a drawing sheet: the pencil draws a pump, then the tick */
    const d = 'M90 92L82 108H130L122 92A24 24 0 0 0 106 50A24 24 0 1 0 122 92A24 24 0 0 0 106 50H146V30', still = g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches, T = '6s';
    let s = `<g transform="rotate(-3 105 66)">${r(40, 10, 134, 112, N, 5, 'opacity=".22" transform="translate(5 5)"')}${r(40, 10, 134, 112, W, 5, `stroke="${N}" stroke-width="2.6"`)}${[0, 1, 2, 3, 4, 5].map((i) => l(`M${58 + i * 19} 12V120`, '#dbe5f5', 1)).join('')}${[0, 1, 2, 3, 4].map((i) => l(`M42 ${28 + i * 19}H172`, '#dbe5f5', 1)).join('')}${r(134, 104, 34, 12, '#eef2fa', 1, `stroke="${N}" stroke-width="1.4"`)}`;
    s += `<path d="${d}" fill="none" stroke="${N}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" pathLength="100"${still ? '' : ' stroke-dasharray="100 100"'}>${still ? '' : `<animate attributeName="stroke-dashoffset" dur="${T}" repeatCount="indefinite" keyTimes="0;.62;1" values="100;0;0"/>`}</path>`;
    s += `<g${still ? '' : ' opacity="0"'}>${still ? '' : `<animate attributeName="opacity" dur="${T}" repeatCount="indefinite" keyTimes="0;.66;.7;.96;1" values="0;0;1;1;0"/>`}${c(60, 98, 13, G, `stroke="${N}" stroke-width="2.4"`)}${l('M54 98L58.6 103L66.6 93', N, 3.4)}</g>`;
    const pen = `<g transform="rotate(38)"><path d="M0 0L-6 -14H6Z" fill="#f4d6a4" stroke="${N}" stroke-width="2" stroke-linejoin="round"/><path d="M0 0L-2 -5H2Z" fill="${N}"/>${r(-6, -52, 12, 38, Y, 0, `stroke="${N}" stroke-width="2"`)}${r(-6, -60, 12, 9, R, 2, `stroke="${N}" stroke-width="2"`)}</g>`;
    s += still ? `<g transform="translate(120 94)">${pen}</g>` : `<g>${pen}<animateMotion dur="${T}" repeatCount="indefinite" keyTimes="0;.62;1" keyPoints="0;1;1" calcMode="linear" path="${d}"/></g>`;
    return svg(210, 130, s + '</g>');
  };
  /* wide picture: switch off, lock, tag, the motor stops, the tester shows zero. One cycle = 7 s */
  A.safe = function () {
    let s = r(8, 8, 74, 82, W, 6, `stroke="${N}" stroke-width="2.6"`) + r(20, 18, 50, 50, Y, 5, `stroke="${N}" stroke-width="2"`) + c(45, 43, 18, N) + at(45, 43, 'hx-iso', r(39.5, 22, 11, 42, R, 4, `stroke="${W}" stroke-width="1.6"`)) + r(24, 76, 42, 5, S, 2);
    /* padlock through the handle, tag on a string */
    s += `<g class="hx-lockin">${l('M62 44V36A8 8 0 0 1 78 36V44', N, 4.4)}${r(56, 43, 28, 24, R, 4, `stroke="${N}" stroke-width="2.4"`)}${c(70, 53, 3, N)}${r(68.8, 54, 2.4, 6, N)}</g>`;
    s += at(70, 66, 'hx-tag', l('M70 66V72', N, 1.8) + `<path d="M58 78L64 72H76L82 78V104H58Z" fill="${W}" stroke="${N}" stroke-width="2.2" stroke-linejoin="round"/>` + r(58, 84, 24, 7, R) + r(62, 95, 16, 2.4, D, 1));
    /* cable and motor */
    const w = 'M82 24H112Q120 24 120 32V44Q120 52 128 52H146'; s += l(w, N, 5) + `<g class="hx-live">${l(w, Y, 2.4, 'class="hx-pulse"')}</g>`;
    s += r(144, 34, 13, 36, '#3f63ad', 4, `stroke="${N}" stroke-width="2"`) + r(156, 28, 74, 48, B, 7, `stroke="${N}" stroke-width="2.6"`) + [0, 1, 2, 3].map((i) => r(164, 36 + i * 10, 58, 3, '#3f63ad', 1)).join('') + r(168, 76, 14, 9, N) + r(206, 76, 14, 9, N) + r(230, 47, 14, 10, W, 1, `stroke="${N}" stroke-width="2"`) + at(256, 52, 'hx-coast', c(256, 52, 15, W, `stroke="${N}" stroke-width="2.6"`) + [0, 72, 144, 216, 288].map((a) => `<circle cx="256" cy="43.5" r="2.8" fill="${N}" transform="rotate(${a} 256 52)"/>`).join('') + r(254.6, 36, 2.8, 6, R));
    /* two-pole tester */
    s += r(296, 12, 50, 78, N, 9) + r(303, 20, 36, 24, '#dff3e0', 3) + `<g class="hx-live"><text x="321" y="37.5" font-size="15" font-weight="700" fill="#b3301a" text-anchor="middle" font-family="ui-monospace,Menlo,Consolas,monospace">400</text></g><g class="hx-dead"><text x="321" y="37.5" font-size="15" font-weight="700" fill="#2f6b10" text-anchor="middle" font-family="ui-monospace,Menlo,Consolas,monospace">0 V</text></g>` + c(321, 62, 8, '#3a3f8f') + c(321, 62, 8, R, 'class="hx-live"') + c(321, 62, 8, G, 'class="hx-dead"') + r(309, 78, 24, 4, '#4b50a8', 2);
    return svg(356, 108, s, 'hx-wide');
  };
  A.mech = function () {
    /* teeth 20 / 12 / 15, module 4.2: centre distance = sum of pitch radii, speeds as 1/teeth (12 s, 7.2 s, 9 s) */
    const m = 4.2 / 2, p1 = 20 * m, p2 = 12 * m, p3 = 15 * m, x1 = 58, y1 = 72, a12 = -28, x2 = x1 + (p1 + p2) * Math.cos(a12 * Math.PI / 180), y2 = y1 + (p1 + p2) * Math.sin(a12 * Math.PI / 180), a23 = 42, x3 = x2 + (p2 + p3) * Math.cos(a23 * Math.PI / 180), y3 = y2 + (p2 + p3) * Math.sin(a23 * Math.PI / 180);
    /* wheel 1 has a tooth on the line to wheel 2, wheel 2 a gap there; wheel 2 a tooth towards wheel 3 follows from its own phase */
    const f2 = a12 + 180 + 180 / 12, st = 30, off = ((a23 - f2) % st + st) % st, f3 = a23 + 180 + 180 / 15 - off * 12 / 15 * -1;
    let s = at(x1, y1, 'hx-g1', gear(x1, y1, 20, p1, a12, W)) + at(x2, y2, 'hx-g2', gear(x2, y2, 12, p2, f2, Y)) + at(x3, y3, 'hx-g3', gear(x3, y3, 15, p3, f3, '#8fb2ee'));
    return svg(210, 130, s);
  };
})(typeof window !== 'undefined' ? window : globalThis);
