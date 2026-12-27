(() => {
  // 1,774 answers, 490 of them wrong
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const N = 1774, K = 490, COL = 74, cw = 19.2, order = [...Array(N).keys()]; for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const wrong = new Array(N).fill(-1); order.slice(0, K).forEach((q, i) => { wrong[q] = i; });
  const collect = t => {
    const show = PL(t, .6, 1.6) * N, tint = P(t, 3, .5), away = P(t, 4, 1); let gray = '', hot = '';
    for (let i = 0; i < N && i <= show; i++) {
      const x = 90 + (i % COL) * cw, y = 250 + Math.floor(i / COL) * cw, w = wrong[i];
      if (w < 0) gray += `<rect x="${f(x)}" y="${f(y)}" width="14" height="14" rx="3" fill="#cfd9e1"/>`;
      else { const p = P(t, 4 + (w / K) * .5, 1), X = 90 + (w % 28) * 25, Y = 250 + Math.floor(w / 28) * 25, z = f(lerp(14, 19, p)); hot += `<rect x="${f(lerp(x, X, p))}" y="${f(lerp(y, Y, p))}" width="${z}" height="${z}" rx="3" fill="${tint > .5 ? C.orange : '#cfd9e1'}"/>`; }
    }
    const q = P(t, 5.2);
    return title(t, 'Why do people misread charts?') + up(text(90, 212, '120 people, 14 charts, 1,774 answers', { size: 33, fill: C.muted }), P(t, .5)) + g(gray, { op: 1 - away }) + hot +
      up(text(870, 432, '490 wrong', { size: 76, font: 'serif', weight: 500 }), q) + up(text(870, 520, 'Each one comes with a sketch', { size: 38, weight: 500 }) + text(870, 572, 'and a written explanation.', { size: 38, weight: 500 }), P(t, 6));
  };

  const H = [70, 176, 215, 247, 179, 103, 118, 79, 57, 50, 78];
  const histo = (x, y, w, h, o) => { const bw = w / H.length, mx = 260; let s = ''; [0, 100, 200].forEach(v => { s += line(x, y + h - v / mx * h, x + w, y + h - v / mx * h, { stroke: v ? C.grid : C.line, op: o.ax }) + text(x - 14, y + h - v / mx * h + 9, v, { size: 26, fill: C.muted, anchor: 'end', op: o.ax }); });
    H.forEach((v, i) => { const p = o.grow(i); s += bar(x + i * bw + 2, y + h - v / mx * h * p, bw - 4, v / mx * h * p, 'up', o.fill(i), 1, 4); }); return s; };
  const panel = (t, at, o) => up(text(o.x, 330, o.q[0], { size: 34, weight: 600 }) + (o.q[1] ? text(o.x, 374, o.q[1], { size: 34, weight: 600 }) : ''), P(t, at)) +
    up(text(o.x, 470, 'Correct', { size: 30, fill: C.muted }) + text(o.x, 528, o.ok, { size: 58, font: 'serif', weight: 500 }), P(t, o.a1)) + up(text(o.x + 250, 470, 'Answered', { size: 30, fill: C.muted }) + text(o.x + 250, 528, o.no, { size: 58, font: 'serif', weight: 500, fill: C.orange }), P(t, o.a2)) +
    up(lines(o.x, 630, o.why, { size: 34, lh: 48 }), P(t, o.a3));
  const example1 = t => {
    const x = 160, y = 230, w = 740, h = 470, bw = w / 11, hot = P(t, 3), two = P(t, 4.6);
    let s = histo(x, y, w, h, { ax: P(t, .4), grow: i => P(t, .6 + i * .05, .6), fill: i => (i === 3 && hot > .5) || (i === 2 && hot > .5) ? C.blue : '#b9c9d6' });
    H.forEach((_, i) => { if (i % 2 === 0) s += text(x + (i + .5) * bw, y + h + 36, `${i * 10}–${i * 10 + 10}`, { size: 24, fill: C.muted, anchor: 'middle', op: P(t, .5) }); });
    s += text(x + w / 2, y + h + 80, 'Trip distance (km)', { size: 28, fill: C.muted, anchor: 'middle', op: P(t, .5) });
    const bx = x + 2 * bw, by = y + h - 250 / 260 * h - 22; s += path(`M${bx + 2} ${by + 16}V${by}H${bx + 2 * bw - 2}V${by + 16}`, { stroke: C.ink, sw: 5, p: P(t, 3.1, .7) });
    const ay = y + h - 230 / 260 * h, cp = P(t, 5.2, .7); s += path(`M${x + 2 * bw - 12} ${ay + 5}C${x + 3 * bw} ${ay - 9} ${x + 3.4 * bw} ${ay + 10} ${x + 4 * bw + 12} ${ay - 3}`, { stroke: C.orange, sw: 7, p: cp });
    return title(t, 'One reader took the bars as cumulative') + s + panel(t, 1.2, { x: 985, q: ['How many people traveled', '20 to 40 km?'], ok: '462', no: '230', a1: 3.4, a2: 5, a3: 5.8, why: ['They did not add the two bars:', 'they thought 30–40 km already', 'included 20–30 km.'] });
  };

  const ST = [['Helsinki', 38, 44.5, 56.5, 63, 68.5], ['Oslo', 29.5, 37, 52.5, 59.5, 64.5], ['Seoul', 27, 35, 41, 49, 58.5], ['Zurich', 31, 37, 48, 53.5, 58], ['Stockholm', 28, 32.5, 43.5, 53, 58], ['Paris', 23.5, 30, 43, 50, 56.5], ['N.Y.C.', 24, 28, 45, 49, 56], ['Singapore', 19.5, 24.5, 39.5, 46, 52], ['Toronto', 20.5, 26, 44.5, 47.5, 55.5], ['Copenhagen', 24, 27, 38, 43, 46.5]];
  const pal = ['#a9cbe6', '#e3c380', '#8f83bd', '#8fc3aa', '#dc9d78'], names = ['Sandwich', 'Water', 'Peanuts', 'Soda', 'Vodka'];
  const example2 = t => {
    const x = 160, y = 230, w = 740, h = 470, bw = w / 10, mx = 70, Y = v => y + h - v / mx * h, dim = P(t, 3); let s = '';
    [0, 20, 40, 60].forEach(v => { s += line(x, Y(v), x + w, Y(v), { stroke: v ? C.grid : C.line, op: P(t, .4) }) + text(x - 14, Y(v) + 9, '$' + v, { size: 26, fill: C.muted, anchor: 'end', op: P(t, .4) }); });
    ST.forEach((c, i) => { const p = P(t, .6 + i * .05, .6); for (let k = 1; k <= 5; k++) { const lo = (k > 1 ? c[k - 1] : 0) * p, hi = c[k] * p, hot = i === 2 && k === 3; s += rect(x + i * bw + 5, Y(hi) + 1.5, bw - 10, Y(lo) - Y(hi) - 2, { fill: hot && dim > .5 ? C.purple : pal[k - 1], op: hot ? 1 : 1 - .6 * dim }); } });
    s += text(x + 2.5 * bw, y + h + 38, 'Seoul', { size: 29, weight: 600, anchor: 'middle', op: P(t, .6) });
    const q = P(t, 4.8, .7); s += path(`M${x - 4} ${Y(41)}H${x + 3 * bw + 6}`, { stroke: C.orange, sw: 6, p: q }) + path(`M${x - 4} ${Y(35)}H${x + 3 * bw + 6}`, { stroke: C.orange, sw: 6, p: P(t, 5, .7) });
    const br = P(t, 3.2, .5), xx = x + 3 * bw + 6; s += path(`M${xx} ${Y(41)}H${xx + 14}V${Y(35)}H${xx}`, { stroke: C.ink, sw: 5, p: br }) + text(xx + 26, Y(38) + 11, 'peanuts', { size: 30, weight: 600, op: br, halo: 8 });
    return title(t, 'Another read a segment as a price range') + s + panel(t, 1.2, { x: 985, q: ['What do peanuts cost', 'in Seoul?'], ok: '$6', no: '$40', a1: 3.4, a2: 5.2, a3: 6, why: ['The segment runs from 35 to 41.', 'Its height is the price; they read', 'its position on the axis.'] });
  };

  const B = [['Translate', 'the question', C.orange, ['Misunderstands the task', 'Misreads the target']], ['Understand', 'the encoding', C.purple, ['Misunderstands the marks', 'Misreads axis or colormap', 'Takes chart parts for data', 'Cannot estimate by eye']], ['Decode', 'the value', C.green, ['Reads the wrong element', 'Reads the wrong channel', 'Reads the wrong value']]];
  const barriers = t => title(t, 'Nine barriers at three stages of reading') + B.map(([a, b, c, L], i) => {
    const x = 90 + i * 485, at = .5 + i * 1.9, q = P(t, at);
    return up(`<path d="M${x} 214H${x + 420}L${x + 452} 270L${x + 420} 326H${x}${i ? `L${x + 32} 270` : ''}Z" fill="${c}"/>` + text(x + (i ? 56 : 30), 262, a, { size: 40, weight: 600, fill: '#fff' }) + text(x + (i ? 56 : 30), 304, b, { size: 31, fill: '#fff' }), q, 18) +
      L.map((l, k) => up(rect(x, 356 + k * 98, 450, 80, { fill: C.white, stroke: C.line, r: 12, sw: 2.5 }) + rect(x, 356 + k * 98, 10, 80, { fill: c, r: 4 }) + text(x + 32, 407 + k * 98, l, { size: 31, weight: 500 }), P(t, at + .5 + k * .25), 12)).join('');
  }).join('');

  const A = [['Choropleth map', .94], ['Line chart', .92], ['Pie chart', .90], ['Treemap', .89], ['Bar chart', .86], ['Histogram, labels under bars', .86], ['Scatter plot', .79], ['Area chart, second dataset', .77], ['Histogram, labels at edges', .75], ['100% stacked bar', .70], ['Bubble chart', .65], ['Stacked bar', .51], ['Area chart', .51], ['Stacked area', .47]];
  const hardest = t => {
    const X0 = 540, u = 8.8; let s = text(X0, 196, 'Share of questions answered correctly', { size: 29, fill: C.muted, op: P(t, .4) });
    A.forEach(([n, v], i) => { const y = 212 + i * 43.5, a = .7 + i * .11, p = P(t, a, .8), hot = i > 10; s += text(X0 - 22, y + 27, n, { size: 28, weight: hot ? 700 : 500, anchor: 'end', op: P(t, a - .2) }) + bar(X0, y, v * 100 * u * p, 34, 'right', hot ? C.orange : '#b9c9d6', 1, 5) + text(X0 + v * 100 * u * p + 14, y + 28, Math.round(v * 100) + '%', { size: 29, weight: hot ? 700 : 500, op: P(t, a + .3), tab: true }); });
    return title(t, 'Stacked areas were the hardest chart to read') + s;
  };

  const labels = t => {
    const mini = (x, at, mode, pct, head, col) => {
      const w = 600, h = 280, y = 270, bw = w / 6, vals = [70, 176, 215, 247, 179, 103]; let s = up(text(x, 224, head, { size: 35, weight: 600 }), P(t, at));
      vals.forEach((v, i) => { const p = P(t, at + .2 + i * .05, .6), bh = v / 260 * h * p; s += bar(x + i * bw + 2, y + h - bh, bw - 4, bh, 'up', '#b9c9d6', 1, 4); });
      s += line(x, y + h, x + w, y + h, { stroke: C.faint, sw: 3, op: P(t, at) });
      if (mode === 'edge') for (let i = 0; i <= 6; i++) s += line(x + i * bw, y + h, x + i * bw, y + h + 13, { stroke: C.faint, sw: 3, op: P(t, at + .5) }) + text(x + i * bw, y + h + 48, i * 10, { size: 29, weight: 600, anchor: 'middle', op: P(t, at + .7) });
      else for (let i = 0; i < 6; i++) s += text(x + (i + .5) * bw, y + h + 48, `${i * 10}–${i * 10 + 10}`, { size: 29, weight: 600, anchor: 'middle', op: P(t, at + .7) });
      return s + up(text(x, 745, pct, { size: 104, font: 'serif', weight: 500, fill: col }) + text(x + 252, 742, 'answered correctly', { size: 33, fill: C.muted }), P(t, at + 1.6));
    };
    return title(t, 'Readers did better with labels under the bars') + mini(110, .5, 'edge', '75%', 'Labels at the bar edges', C.ink) + mini(880, 2.6, 'under', '86%', 'Labels under the bars', C.ink);
  };

  define('reading-between-the-pixels', {
    credit: 'Reading Between the Pixels  ·  Nobre, Zhu, Mörth, Pfister, and Beyer',
    chapters: [{ tab: 'Collect', scenes: [{ dur: 9, draw: collect }] }, { tab: 'Diagnose', scenes: [{ dur: 9.5, draw: example1 }, { dur: 9.5, draw: example2 }] }, { tab: 'Classify', scenes: [{ dur: 8.5, draw: barriers }] }, { tab: 'Measure', scenes: [{ dur: 6, draw: hardest }, { dur: 7.5, draw: labels }] }]
  });
})();
