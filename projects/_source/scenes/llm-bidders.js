(() => {
  const check = (x, y, ok, p) => g(circle(0, 0, 23, { fill: ok ? C.green : '#8794a0' }) + (ok ? `<path d="M-10 1L-3 9L11 -8" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M-8 -8L8 8M8 -8L-8 8" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>`), { x, y, op: p, s: .5 + .5 * pop(p) });
  const question = t => {
    let s = up(person(150, 330, 1.25, C.orange) + text(222, 322, 'People', { size: 40, weight: 600 }) + text(222, 364, 'published lab experiments', { size: 31, fill: C.muted }), P(t, .5)) + up(bot(150, 520, 1.2, C.blue) + text(222, 508, 'LLM bidders', { size: 40, weight: 600 }) + text(222, 550, 'five models, out of the box', { size: 31, fill: C.muted }), P(t, 1.2));
    s += path('M640 336C730 336 720 430 800 430', { stroke: C.faint, sw: 4, p: P(t, 2, .6) }) + path('M640 524C730 524 720 430 800 430', { stroke: C.faint, sw: 4, p: P(t, 2, .6) });
    s += up(rect(812, 250, 698, 366, { fill: C.soft, stroke: C.line, r: 20, sw: 2.5 }) + text(852, 312, 'Deviations from auction theory', { size: 34, weight: 600 }), P(t, 2.3));
    [['Same size?', 3.2], ['Same direction?', 4], ['Same ordering of formats?', 4.8]].forEach(([w, a], i) => { s += up(circle(874, 380 + i * 76, 23, { fill: C.white, stroke: C.faint, sw: 3 }) + text(920, 394 + i * 76, w, { size: 38, weight: 500 }), P(t, a)); });
    s += up(text(90, 720, 'Seven auction formats, more than 1,000 simulated auctions', { size: 34, fill: C.muted }), P(t, 5.6));
    return title(t, 'Do LLM bidders deviate from theory as people do?') + s;
  };
  const board = (t, marks) => marks.map(([w, ok, a], i) => g(text(0, 11, w, { size: 30, weight: 500, fill: C.muted }) + check(-34, 0, ok, P(t, a, .4)) + (t < a ? circle(-34, 0, 21, { fill: C.white, stroke: C.faint, sw: 3 }) : ''), { x: [968, 1140, 1366][i], y: 806, op: P(t, .3) })).join('');

  const F = [['First-price, common value', 47.6, 60.0], ['First-price', 24.8, 27.6], ['Second-price, common value', 18.2, 40.6], ['Second-price, affiliated values', 9.3, 10.7], ['Closed clock', 5.8, .5], ['Second-price', 5.6, 8.7], ['Open clock', 3.5, .8]];
  const size = t => {
    const L = 600, R = 1450, sx = v => lerp(L, R, v / 65), ax = P(t, .4); let s = '';
    [0, 20, 40, 60].forEach(v => { s += line(sx(v), 232, sx(v), 704, { stroke: v ? C.grid : C.line, sw: v ? 2 : 3, op: ax }) + text(sx(v), 744, v + '%', { size: 28, fill: C.muted, anchor: 'middle', op: ax }); });
    s += text(L, 198, 'Average deviation from theory', { size: 30, fill: C.muted, op: ax }) + g(circle(1130, 188, 13, { fill: C.orange }) + text(1154, 198, 'People', { size: 32, weight: 500 }) + circle(1302, 188, 13, { fill: C.blue }) + text(1326, 198, 'GPT-4o', { size: 32, weight: 500 }), { op: P(t, .8) });
    F.forEach(([n, h, l], i) => { const y = 266 + i * 67, a = 1 + i * .3, p = P(t, a, .6), q = P(t, 3.2 + i * .3, .7); s += text(L - 34, y + 11, n, { size: 32, weight: 500, anchor: 'end', op: P(t, a - .2) }) + line(sx(h), y, lerp(sx(h), sx(l), q), y, { stroke: '#b9c6d0', sw: 6, op: q > 0 ? 1 : 0 }) + circle(sx(h), y, 15 * pop(p), { fill: C.orange, stroke: '#fff', sw: 4, op: p }) + (q > 0 ? circle(lerp(sx(h), sx(l), q), y, 15, { fill: C.blue, stroke: '#fff', sw: 4 }) : ''); });
    return title(t, 'The size of the deviation differs') + s + board(t, [['Size', false, 6.4], ['Direction', true, 99], ['Ordering', true, 99]]);
  };

  const direction = t => {
    const mid = 860, u = 6.1, rows = [['People', 92, 8, C.orange], ['GPT-4o', 18.7, 81.3, C.blue]]; let s = text(90, 214, 'Second-price auction, among bids that differ from value', { size: 32, fill: C.muted, op: P(t, .5) });
    s += text(mid - 24, 306, 'below value', { size: 33, weight: 500, anchor: 'end', op: P(t, .8) }) + text(mid + 24, 306, 'above value', { size: 33, weight: 500, op: P(t, .8) });
    rows.forEach(([n, a, b, c], i) => { const y = 346 + i * 176, at = 1.3 + i * 1.7, p = P(t, at, 1), q = P(t, at + .7); s += text(90, y + 73, n, { size: 40, weight: 600, op: P(t, at - .3) }) + bar(mid - b * u * p, y, b * u * p, 116, 'left', c, b > a ? 1 : .32) + bar(mid, y, a * u * p, 116, 'right', c, a > b ? 1 : .32) +
      (a > b ? text(mid + 30, y + 74, Math.round(a) + '%', { size: 48, weight: 700, fill: '#fff', op: q }) + text(mid - b * u - 18, y + 74, Math.round(b) + '%', { size: 38, weight: 600, anchor: 'end', op: q }) : text(mid - 30, y + 74, Math.round(b) + '%', { size: 48, weight: 700, fill: '#fff', anchor: 'end', op: q }) + text(mid + a * u + 18, y + 74, Math.round(a) + '%', { size: 38, weight: 600, op: q })); });
    s += line(mid, 326, mid, 660, { stroke: C.ink, sw: 4, op: P(t, .8) });
    return title(t, 'People bid too high, GPT-4o too low') + s + board(t, [['Size', false, -1], ['Direction', false, 4.9], ['Ordering', true, 99]]);
  };

  // five private-value formats, ranked by deviation from theory
  const O = [['First-price', 0, 0, '24.8%', '27.6%'], ['Second-price, affiliated values', 1, 1, '9.3%', '10.7%'], ['Closed clock', 2, 4, '5.8%', '0.5%'], ['Second-price', 3, 2, '5.6%', '8.7%'], ['Open clock', 4, 3, '3.5%', '0.8%']];
  const ordering = t => {
    const xa = 630, xb = 1140, Y = i => 306 + i * 92; let s = text(xa, 238, 'People', { size: 36, weight: 600, anchor: 'middle', op: P(t, .5) }) + text(xb, 238, 'GPT-4o', { size: 36, weight: 600, anchor: 'middle', op: P(t, 2.6) });
    s += g(arrow(0, 0, 0, 360, { stroke: C.faint, sw: 4, head: 14 }) + text(26, 12, 'harder', { size: 28, fill: C.muted }) + text(26, 366, 'easier', { size: 28, fill: C.muted }), { x: 1400, y: 306, op: P(t, .9) });
    O.forEach(([n, a, b, va, vb], i) => {
      const p = P(t, .8 + i * .28, .5), m = P(t, 2.8 + i * .28, .9), off = n === 'Closed clock', c = off ? '#a9b5bf' : C.ink;
      s += path(`M${xa + 22} ${Y(a)}C${xa + 200} ${Y(a)} ${xb - 200} ${Y(b)} ${xb - 22} ${Y(b)}`, { stroke: c, sw: off ? 5 : 7, p: m }) + circle(xa, Y(a), 20 * pop(p), { fill: C.orange, op: p }) + circle(xb, Y(b), 20 * pop(P(t, 3.4 + i * .28, .4)), { fill: C.blue, op: P(t, 3.4 + i * .28, .4) }) +
        text(xa - 44, Y(a) + 1, n, { size: 33, weight: 500, anchor: 'end', op: p }) + text(xa - 44, Y(a) + 33, va, { size: 26, fill: C.muted, anchor: 'end', op: p }) + text(xb + 40, Y(b) + 11, vb, { size: 30, fill: C.muted, op: P(t, 3.6 + i * .28, .4) });
    });
    return title(t, 'Formats hard for people are mostly hard for GPT-4o') + s + board(t, [['Size', false, -1], ['Direction', false, -1], ['Ordering', true, 5.6]]);
  };

  const closing = t => {
    const lanes = [['Fixed end', 63, 'as on eBay', C.orange], ['Late bids extend it', 7, 'as on early Amazon', C.blue]]; let s = '';
    lanes.forEach(([n, v, sub, c], i) => {
      const x = 90 + i * 735, a = .6 + i * 2.2, q = P(t, a), p = P(t, a + .8, 1), n10 = 10, w = 56;
      s += up(text(x, 248, n, { size: 42, weight: 600 }) + text(x, 292, sub, { size: 31, fill: C.muted }), q);
      for (let k = 0; k < n10; k++) { const r = P(t, a + .2 + k * .05, .4); s += rect(x + k * (w + 6), 336, w, 44, { fill: k === 9 ? c : '#dfe6eb', r: 7, op: r }); }
      s += text(x, 424, 'first period', { size: 27, fill: C.muted, op: q }) + text(x + 10 * (w + 6) - 6, 424, 'last period', { size: 27, fill: C.muted, anchor: 'end', op: q });
      s += text(x, 610, Math.round(v * p) + '%', { size: 150, font: 'serif', weight: 500, op: P(t, a + .7, .4), tab: true }) + lines(x + (i ? 246 : 330), 560, ['of auctions decided', 'in the last period'], { size: 33, fill: C.muted, op: P(t, a + 1.2) });
    });
    s += up(text(90, 742, 'GPT-4o bidders, 30 auctions per rule. Field data from eBay and Amazon show the same ordering.', { size: 31, fill: C.muted }), P(t, 5.4));
    return title(t, 'A different closing rule cuts last-minute bidding') + s;
  };

  define('llm-bidders', {
    credit: 'LLM Bidders  ·  Shah, Zhu, Dayi, Jiang, Horton, Wang, and Parkes',
    chapters: [{ tab: 'Question', scenes: [{ dur: 8.5, draw: question }] }, { tab: 'Size and direction', scenes: [{ dur: 8.5, draw: size }, { dur: 7, draw: direction }] }, { tab: 'Ordering', scenes: [{ dur: 8.5, draw: ordering }] }, { tab: 'Application', scenes: [{ dur: 9.5, draw: closing }] }]
  });
})();
