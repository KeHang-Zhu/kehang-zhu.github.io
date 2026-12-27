(() => {
  const envelope = (x, y, s, c) => g(`<rect x="-60" y="-40" width="120" height="80" rx="9" fill="${C.white}" stroke="${c}" stroke-width="5"/><path d="M-56 -34L0 10L56 -34" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`, { x, y, s });
  const interfaces = t => {
    const V = 32, card = (x, c, n, q) => up(rect(x, 268, 690, 436, { fill: C.white, stroke: C.line, r: 20, sw: 2.5 }) + `<path d="M${x} 288Q${x} 268 ${x + 20} 268H${x + 670}Q${x + 690} 268 ${x + 690} 288V346H${x}Z" fill="${c}"/>` + text(x + 34, 321, n, { size: 40, weight: 600, fill: '#fff' }), q, 24);
    let s = up(runs(90, 220, [['An item is worth ', {}], ['$32', { weight: 700 }], [' to you. The highest bidder wins and pays the second-highest bid.', {}]], { size: 34 }), P(t, .5));
    s += card(90, C.orange, 'Sealed bid', P(t, 1.8)) + card(820, C.blue, 'Ascending clock', P(t, 5));
    // sealed bid: type a number, seal it
    const ty = P(t, 2.5), k = t > 3.4 ? 'Bid $32'.length : Math.floor(PL(t, 2.7, .7) * 7);
    s += up(rect(150, 408, 330, 92, { fill: C.soft, stroke: C.line, r: 12 }) + text(180, 469, 'Bid $32'.slice(0, k), { size: 44, weight: 600, tab: true }), ty) + g(envelope(640, 454, 1.25, C.orange), { op: P(t, 3.5) });
    s += up(text(124, 594, 'Best strategy', { size: 29, fill: C.muted }) + text(124, 642, 'Bid what it is worth to you', { size: 37, weight: 600 }), P(t, 4));
    // clock: price rises one dollar at a time, the bidder leaves at 32
    const price = Math.min(V, 20 + Math.floor(PL(t, 5.7, 2.8) * 12.001)), gone = price >= V, cq = P(t, 5.4);
    s += up(text(1010, 484, '$' + price, { size: 104, font: 'serif', weight: 500, anchor: 'middle', tab: true }) + rect(1150, 398, 148, 104, { fill: gone ? C.white : C.blue, stroke: gone ? C.line : C.blue, r: 12 }) + text(1224, 463, 'Stay', { size: 36, weight: 600, fill: gone ? C.faint : '#fff', anchor: 'middle' }) +
      rect(1320, 398, 148, 104, { fill: gone ? C.ink : C.white, stroke: gone ? C.ink : C.line, r: 12 }) + text(1394, 463, 'Exit', { size: 36, weight: 600, fill: gone ? '#fff' : C.faint, anchor: 'middle' }), cq);
    s += up(text(854, 594, 'Best strategy', { size: 29, fill: C.muted }) + text(854, 642, 'Stay until the price reaches it', { size: 37, weight: 600 }), P(t, 8.8));
    return title(t, 'One auction, two interfaces, the same best outcome') + s;
  };

  const rows = [['Claude 3.5 Haiku', -.49, -.05, '−0.5', '−0.1'], ['Gemini 2.0 Flash', -1.63, -1.24, '−1.6', '−1.2'], ['GPT-4o', -3.28, -.45, '−3.3', '−0.4'], ['Gemma 3 27B', -5.27, -.33, '−5.3', '−0.3']];
  const clock = t => {
    const L = 470, R = 1440, sx = v => lerp(L, R, (v + 6) / 6), ax = P(t, .4); let s = '';
    [-6, -4, -2, 0].forEach(v => { s += line(sx(v), 290, sx(v), 726, { stroke: v ? C.grid : C.ink, sw: v ? 2 : 3, op: ax }) + text(sx(v), 768, (v ? '−$' + -v : '$0'), { size: 29, fill: C.muted, anchor: 'middle', op: ax }); });
    s += text(sx(0), 268, 'bid = value', { size: 30, weight: 500, anchor: 'middle', op: ax }) + text((L + R) / 2, 814, 'Average bid minus value', { size: 30, fill: C.muted, anchor: 'middle', op: ax });
    s += g(circle(L + 10, 222, 13, { fill: C.orange }) + text(L + 36, 233, 'Sealed bid', { size: 32, weight: 500 }), { op: P(t, .9) }) + g(circle(L + 260, 222, 13, { fill: C.blue }) + text(L + 286, 233, 'Ascending clock', { size: 32, weight: 500 }), { op: P(t, 4) });
    rows.forEach(([n, a, b, la, lb], i) => {
      const y = 346 + i * 108, q = P(t, 1 + i * .5, .5), m = P(t, 4.2 + i * .45, 1), xa = sx(a), xb = sx(b), x = lerp(xa, xb, m);
      s += text(L - 40, y + 12, n, { size: 35, weight: 500, anchor: 'end', op: P(t, .7 + i * .5) }) + line(xa, y, x, y, { stroke: '#b9c6d0', sw: 7, op: m > 0 ? 1 : 0 }) + circle(xa, y, 17 * pop(q), { fill: C.orange, stroke: '#fff', sw: 4, op: q }) + (m > 0 ? circle(x, y, 17, { fill: C.blue, stroke: '#fff', sw: 4 }) : '');
      if (i > 1) s += text(xa, y - 32, la, { size: 32, weight: 600, anchor: 'middle', op: q, tab: true });
      s += i < 2 ? text(xa - 30, y + 12, la, { size: 32, weight: 600, anchor: 'end', op: q, tab: true }) : '';
      s += text(sx(0) + 28, y + 12, lb, { size: 32, weight: 700, op: P(t, 5 + i * .45), tab: true });
    });
    return title(t, 'On the clock, all four models bid closer to value') + s;
  };

  const words = t => {
    const R = [['Rules only', 4.2, '#8794a0'], ['+ payoffs laid out', 1.7, C.blue], ['+ safety statement', .2, C.blue], ['+ guess what others do', 5.1, C.orange], ['+ guess what others expect', 9.1, C.orange]], X0 = 560, u = 92; let s = '';
    s += text(X0, 236, 'School choice: average error in the submitted ranking', { size: 30, fill: C.muted, op: P(t, .5) });
    R.forEach(([n, v, c], i) => { const y = 268 + i * 94, a = [1, 2, 3.4, 6, 6.8][i], p = P(t, a, .8); s += text(X0 - 26, y + 43, n, { size: 34, weight: i === 2 ? 700 : 500, anchor: 'end', op: P(t, a - .3) }) + bar(X0, y, v * u * p, 62, 'right', c) + text(X0 + v * u * p + 20, y + 44, v.toFixed(1) + '%', { size: 37, weight: 700, op: P(t, a + .1), tab: true }); });
    s += up(text(X0 + 190, 268 + 2 * 94 + 44, '“Rejections only redirect, never eliminate.”', { size: 39, font: 'serif', italic: true }), P(t, 4.1));
    return title(t, 'A safety statement cuts ranking errors to 0.2%') + s;
  };

  const saydo = t => {
    const R = [['Safety statement', 3.20, 1.95, 0, 0], ['Payoffs laid out', 3.20, 1.29, 33.0, 32.7], ['Worst-case prompt', 3.24, 3.07, 2, 43]], A = 440, B = 1000, ua = 128, ub = 9.6; let s = '';
    s += text(A, 236, 'Average bid error', { size: 32, weight: 600, op: P(t, .5) }) + text(B, 236, 'Plans stating the targeted idea', { size: 32, weight: 600, op: P(t, 4.2) });
    R.forEach(([n, a0, a1, b0, b1], i) => {
      const y = 282 + i * 172, t1 = .9 + i * .9, t2 = 4.6 + i * .9, p0 = P(t, t1, .6), p1 = P(t, t1 + .5, .7), q0 = P(t, t2, .6), q1 = P(t, t2 + .5, .7), good = i < 2;
      s += text(A - 34, y + 60, n, { size: 34, weight: 500, anchor: 'end', op: p0 });
      s += bar(A, y, a0 * ua * p0, 42, 'right', '#b4c0ca') + text(A + a0 * ua * p0 + 14, y + 32, '$' + a0.toFixed(2), { size: 30, fill: C.muted, op: p0, tab: true }) + bar(A, y + 50, a1 * ua * p1, 42, 'right', good ? C.blue : C.orange) + text(A + a1 * ua * p1 + 14, y + 83, '$' + a1.toFixed(2), { size: 32, weight: 700, op: p1, tab: true });
      s += line(B, y, B, y + 92, { stroke: C.line, sw: 3, op: q0 }) + bar(B, y, b0 * ub * q0, 42, 'right', '#b4c0ca') + text(B + b0 * ub * q0 + 14, y + 32, Math.round(b0) + '%', { size: 30, fill: C.muted, op: q0, tab: true }) + bar(B, y + 50, b1 * ub * q1, 42, 'right', good ? C.blue : C.orange) + text(B + b1 * ub * q1 + 14, y + 83, Math.round(b1) + '%', { size: 32, weight: 700, op: q1, tab: true });
    });
    s += g(rect(440, 792, 30, 22, { fill: '#b4c0ca', r: 4 }) + text(482, 812, 'rules only', { size: 28, fill: C.muted }) + rect(646, 792, 30, 22, { fill: C.blue, r: 4 }) + rect(682, 792, 30, 22, { fill: C.orange, r: 4 }) + text(724, 812, 'with the prompt', { size: 28, fill: C.muted }), { op: P(t, 1.4) });
    return title(t, 'Better bids came without better explanations') + s;
  };

  define('engineering-simplicity', {
    credit: 'Engineering Simplicity  ·  Zhu, Shah, and Parkes',
    chapters: [{ tab: 'Interfaces', scenes: [{ dur: 11.5, draw: interfaces }] }, { tab: 'Clock', scenes: [{ dur: 9, draw: clock }] }, { tab: 'Words', scenes: [{ dur: 10, draw: words }] }, { tab: 'Explanations', scenes: [{ dur: 11, draw: saydo }] }]
  });
})();
