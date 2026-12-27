(() => {
  const chip = { green: '#3c9a68', red: '#cc4b3f', blue: '#3a7fc0' }, order = ['green', 'red', 'blue'];
  const cards = [{ x: 90, n: 'Player 1', v: [.5, .7, .5] }, { x: 585, n: 'Player 2', v: [.5, .6, .3] }, { x: 1080, n: 'Player 3', v: [.5, .1, .3] }];
  const CW = 430, top = 262, rowY = [430, 520, 610], money = v => '$' + v.toFixed(2);
  // Figure 4 of the paper: Player 1 gives 9 blue for 9 red, Player 3 accepts, each gains $1.80
  const game = t => {
    const t0 = 5.2, m = i => P(t, t0 + i * .09, 1), settled = P(t, t0 + 1.2, .7);
    const spot = (c, r, i, n) => [cards[c].x + 48 + i * Math.min(21.5, 218 / n), rowY[r]];
    let s = '', fly = '';
    cards.forEach((c, k) => {
      const q = P(t, .4 + k * .2);
      s += up(rect(c.x, top, CW, 424, { fill: C.white, stroke: C.line, r: 18, sw: 2.5 }) + person(c.x + 52, top + 58, .72, C.muted) + text(c.x + 94, top + 70, c.n, { size: 36, weight: 600 }) +
        order.map((o, r) => text(c.x + CW - 28, rowY[r] + 12, money(c.v[r]), { size: 34, weight: 600, anchor: 'end', tab: true, op: P(t, 1.5 + k * .25) })).join('') +
        text(c.x + CW - 28, rowY[2] + 58, 'worth to them, per chip', { size: 26, fill: C.muted, anchor: 'end', op: P(t, 1.5 + k * .25) }), q);
      order.forEach((o, r) => {
        const from = (k === 0 && o === 'blue') || (k === 2 && o === 'red'), to = (k === 0 && o === 'red') || (k === 2 && o === 'blue');
        const nEnd = from ? 1 : to ? 19 : 10;
        for (let i = 0; i < 10; i++) {
          if (from && i > 0) continue;
          const a = spot(k, r, i, 10), b = spot(k, r, i, nEnd);
          s += circle(lerp(a[0], b[0], settled), a[1], 17, { fill: chip[o], stroke: '#fff', sw: 3, op: q });
        }
      });
    });
    const flight = (src, dst, r) => { for (let i = 0; i < 9; i++) { const p = m(i), a = spot(src, r, i + 1, 10), b = spot(dst, r, 10 + i, 19), y = (1 - p) * (1 - p) * a[1] + 2 * p * (1 - p) * -90 + p * p * b[1]; fly += circle(lerp(a[0], b[0], p), y, 17, { fill: chip[order[r]], stroke: '#fff', sw: 3, op: P(t, .4 + src * .2) }); } };
    flight(0, 2, 2); flight(2, 0, 1); s += fly;
    [0, 2].forEach(k => { const q = P(t, 7.3, .5); s += g(text(0, 0, '+$1.80', { size: 46, weight: 700, fill: C.green, anchor: 'end' }), { x: cards[k].x + CW - 26, y: top + 74, op: q, s: .7 + .3 * pop(q), }); });
    const say = [[3, 'Player 1 offers 9 blue chips for 9 red.'], [4.3, 'Player 3 accepts.'], [7.3, 'Both gain $1.80.']];
    let x = 90; say.forEach(([a, w]) => { s += up(text(x, 772, w, { size: 38, weight: 500 }), P(t, a)); x += measure(w + ' ', 38, 500) + 12; });
    return title(t, 'Players trade chips they value differently') + s;
  };

  const triads = (x, y, n, cols, col, p) => { let s = ''; for (let i = 0; i < n; i++) { const q = clamp(p * (n + 12) / 12 - i / 12), X = x + (i % cols) * 26, Y = y + Math.floor(i / cols) * 29; if (q > 0) s += `<g fill="${col}" opacity="${f(q)}"><circle cx="${X}" cy="${Y - 5}" r="4.6"/><circle cx="${X - 5.8}" cy="${Y + 5}" r="4.6"/><circle cx="${X + 5.8}" cy="${Y + 5}" r="4.6"/></g>`; } return s; };
  const same = t => {
    const lanes = [[C.orange, '216 people', 'in 72 groups of three'], [C.blue, 'Two LLMs', 'GPT-4o and Gemini 1.5 Pro'], [C.green, 'Bayesian agent', 'programmed to optimize']];
    let s = up(rect(90, 268, 330, 452, { fill: C.soft, stroke: C.line, r: 18, sw: 2.5 }) + text(255, 330, 'The same games', { size: 34, weight: 600, anchor: 'middle' }) +
      [0, 1, 2].map(k => person(145 + k * 110, 415, .8, C.muted) + order.map((o, r) => [0, 1, 2, 3].map(i => circle(125 + k * 110 + i * 13, 490 + r * 44, 10, { fill: chip[o], stroke: '#fff', sw: 2 })).join('')).join('')).join('') +
      lines(255, 648, ['same chips,', 'same private values'], { size: 29, fill: C.muted, anchor: 'middle' }), P(t, .4));
    lanes.forEach(([c, a, b], i) => {
      const y = 316 + i * 172, at = 1.5 + i * 1.6, icon = i === 0 ? person(560, y, 1.05, c) : bot(560, y + 4, 1.05, c);
      s += path(`M432 494C475 494 468 ${y} 512 ${y}`, { stroke: C.faint, sw: 4, p: P(t, at - .4, .6) }) + up(icon + text(622, y - 8, a, { size: 37, weight: 600 }) + text(622, y + 33, b, { size: 29, fill: C.muted }), P(t, at)) + triads(1050, y - 42, 72, 18, c, PL(t, at + .3, 1.2));
    });
    return title(t, 'People, LLMs, and a Bayesian agent play the same games') + s;
  };

  // Figure 2, three-chip games: average share of the best possible group surplus after each turn
  const S = {
    bayes: [0, .343, .48, .553, .611, .678, .701, .74, .784, .796], gpt: [0, .189, .325, .425, .498, .521, .539, .562, .594, .619],
    people: [0, .114, .222, .314, .386, .449, .485, .533, .561, .59], gemini: [0, .078, .137, .219, .265, .298, .357, .379, .392, .418]
  };
  const outcome = t => {
    const L = 190, R = 1040, T0 = 246, B = 712, sx = i => lerp(L, R, i / 9), sy = v => lerp(B, T0, v), ax = P(t, .4); let s = '';
    [0, .25, .5, .75, 1].forEach(v => { s += line(L, sy(v), R, sy(v), { stroke: v === 1 ? C.faint : C.grid, sw: 2, op: ax, dash: v === 1 ? '3 9' : '' }) + text(L - 18, sy(v) + 10, Math.round(v * 100) + '%', { size: 28, fill: C.muted, anchor: 'end', op: ax }); });
    [1, 3, 5, 7, 9].forEach(i => { s += text(sx(i), B + 42, i, { size: 28, fill: C.muted, anchor: 'middle', op: ax }); });
    s += text(90, 188, 'Share of the best possible group surplus, games with three chip colors', { size: 30, fill: C.muted, op: ax });
    s += text((L + R) / 2, B + 82, 'Turn', { size: 29, fill: C.muted, anchor: 'middle', op: ax });
    const draw = PL(t, 1.2, 4.5);
    [['gemini', C.blue, 'Gemini 1.5 Pro', '42%', '10 9', 0], ['bayes', C.green, 'Bayesian agent', '80%', '', 0], ['gpt', C.blue, 'GPT-4o', '62%', '', -14], ['people', C.orange, 'People', '59%', '', 16]].forEach(([k, c, n, v, dash, dy]) => {
      const m = draw * 9, i = Math.floor(m), pts = S[k].slice(0, i + 1).map((y, j) => [sx(j), sy(y)]); if (i < 9) pts.push([sx(m), sy(lerp(S[k][i], S[k][i + 1], m - i))]);
      const e = pts[pts.length - 1], q = P(t, 5.7);
      s += path(poly(pts), { stroke: c, sw: 6, dash, op: t > 1.2 ? 1 : 0 }) + circle(e[0], e[1], 10, { fill: c, stroke: '#fff', sw: 3, op: t > 1.2 ? 1 : 0 }) +
        text(R + 34, e[1] + 12 + dy, v, { size: 38, weight: 700, op: q, tab: true }) + text(R + 128, e[1] + 11 + dy, n, { size: 33, weight: 500, op: q });
    });
    return title(t, 'People and GPT-4o reach similar group surplus') + s;
  };

  const process = t => {
    const rows = [['Bayesian agent', .944, '$3.17', C.green], ['People', 1.039, '$1.21', C.orange], ['Gemini 1.5 Pro', 1.394, '$0.33', C.blue], ['GPT-4o', 1.766, '$0.44', C.blue]], X0 = 380, u = 330;
    const q = P(t, .6); let s = line(X0 + u, 274, X0 + u, 762, { stroke: C.faint, sw: 3, op: q, dash: '2 10' }) + text(X0 + u, 802, 'one for one', { size: 30, weight: 500, anchor: 'middle', op: q }) + text(X0, 246, 'Chips offered per chip requested, accepted trades', { size: 30, fill: C.muted, op: P(t, .5) }) + lines(1510, 222, ['Proposer’s gain', 'per accepted trade'], { size: 30, fill: C.muted, anchor: 'end', op: P(t, 5.4), lh: 38 });
    rows.forEach(([n, v, d, c], i) => {
      const y = 296 + i * 122, a = 1 + i * .85, p = P(t, a, .9);
      s += text(X0 - 26, y + 46, n, { size: 34, weight: 500, anchor: 'end', op: P(t, a - .3) }) + bar(X0, y, v * u * p, 70, 'right', c) + text(X0 + v * u * p + 20, y + 48, v.toFixed(2), { size: 38, weight: 700, op: P(t, a + .3), tab: true, halo: 12 }) + text(1510, y + 50, d, { size: 44, font: 'serif', weight: 500, anchor: 'end', op: P(t, 5.6 + i * .25) });
    });
    return title(t, 'People trade one for one. LLMs give more.') + s;
  };

  define('strategic-tradeoffs', {
    credit: 'Strategic Tradeoffs Between Humans and AI  ·  Qian, Zhu, Horton, Manning, Tsai, Wexler, and Thain',
    chapters: [{ tab: 'Trade', scenes: [{ dur: 10.5, draw: game }] }, { tab: 'Compare', scenes: [{ dur: 9, draw: same }] }, { tab: 'Outcome', scenes: [{ dur: 9.5, draw: outcome }] }, { tab: 'Process', scenes: [{ dur: 10.5, draw: process }] }]
  });
})();
