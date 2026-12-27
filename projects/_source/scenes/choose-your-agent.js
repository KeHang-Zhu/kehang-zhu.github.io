(() => {
  const M = { Advisor: C.blue, Coach: C.orange, Delegate: C.green, 'No AI': '#8794a0' };
  const cols = [
    ['Advisor', [['ai', 'AI suggests an offer'], ['you', 'You accept or edit it'], ['out', 'Offer goes out']]],
    ['Coach', [['you', 'You draft an offer'], ['ai', 'AI gives feedback'], ['you', 'You revise or keep it'], ['out', 'Offer goes out']]],
    ['Delegate', [['you', 'You delegate the turn'], ['ai', 'AI decides'], ['out', 'Offer goes out']]]];
  const out = (x, y, s, c) => g(`<rect x="-34" y="-24" width="68" height="48" rx="9" fill="none" stroke="${c}" stroke-width="5"/><path d="M-20 -7H20M-20 8H6" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`, { x, y, s });
  const modes = t => {
    let s = '';
    cols.forEach(([n, st], k) => {
      const x = 90 + k * 485, a = .5 + k * 2.6, c = M[n], q = P(t, a), step = 420 / st.length;
      s += up(rect(x, 214, 450, 516, { fill: C.white, stroke: C.line, r: 18, sw: 2.5 }) + `<path d="M${x} 232Q${x} 214 ${x + 18} 214H${x + 432}Q${x + 450} 214 ${x + 450} 232V292H${x}Z" fill="${c}"/>` + text(x + 32, 267, n, { size: 40, weight: 600, fill: '#fff' }), q, 24);
      st.forEach(([w, l], i) => {
        const y = 300 + step * (i + .5), b = a + .4 + i * .5, r = P(t, b, .45), ic = w === 'ai' ? bot(x + 66, y + 2, .82, c) : w === 'you' ? person(x + 66, y - 2, .82, C.muted) : out(x + 66, y, .82, C.muted);
        if (i) s += arrow(x + 66, y - step + 40, x + 66, y - 44, { p: P(t, b - .25, .35), stroke: C.faint, sw: 4, head: 13 });
        s += up(ic + text(x + 116, y + 11, l, { size: 30, weight: w === 'ai' ? 600 : 400 }), r, 10);
      });
    });
    return title(t, 'One AI, three ways to use it') + s + up(text(90, 796, '243 people bargained in groups of three, with one mode available in each game.', { size: 32, fill: C.muted }), P(t, 8.6));
  };

  const prefer = t => {
    const rows = [['Advisor', 44.0], ['No AI', 21.4], ['Delegate', 19.3], ['Coach', 15.2]], X0 = 330, u = 24; let s = text(X0, 246, 'Preferred mode for another game', { size: 31, fill: C.muted, op: P(t, .5) });
    rows.forEach(([n, v], i) => { const y = 286 + i * 118, a = 1 + i * .55, p = P(t, a, .9); s += text(X0 - 26, y + 48, n, { size: 37, weight: 500, anchor: 'end', op: P(t, a - .3) }) + bar(X0, y, v * u * p, 72, 'right', M[n]) + text(X0 + v * u * p + 22, y + 50, Math.round(v * p) + '%', { size: 42, weight: 700, op: P(t, a), tab: true }); });
    return title(t, 'People preferred the Advisor') + s;
  };

  const surplus = t => {
    const rows = [['Advisor', .6], ['Coach', 2.6], ['Delegate', 8.4]], L = 380, R = 1440, sx = v => lerp(L, R, (v + 10) / 30), ax = P(t, .4), h = 7.84; let s = '';
    [-10, 0, 10, 20].forEach(v => { s += line(sx(v), 300, sx(v), 706, { stroke: v ? C.grid : C.ink, sw: v ? 2 : 3, op: ax }) + text(sx(v), 750, (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), { size: 30, fill: C.muted, anchor: 'middle', op: ax }); });
    s += text(sx(0), 280, 'groups without AI', { size: 30, weight: 500, anchor: 'middle', op: ax }) + text((L + R) / 2, 800, 'Change in group surplus, in points of the best possible total', { size: 30, fill: C.muted, anchor: 'middle', op: ax });
    rows.forEach(([n, v], i) => { const y = 372 + i * 130, a = 1.1 + i * 1.1, q = P(t, a, .5), w = P(t, a + .3, .7); s += text(L - 40, y + 13, n, { size: 38, weight: 500, anchor: 'end', op: q }) + line(sx(v - h * w), y, sx(v + h * w), y, { stroke: M[n], sw: 7, op: q }) + circle(sx(v), y, 17 * pop(q), { fill: M[n], stroke: '#fff', sw: 4, op: q }) + text(sx(v + h) + 24, y + 13, '+' + v.toFixed(1), { size: 40, weight: 700, op: P(t, a + .7) }); });
    s += text(sx(20), 280, 'bars: 95% intervals', { size: 27, fill: C.muted, anchor: 'end', op: P(t, 1.8) });
    return title(t, 'The Delegate raised group surplus the most') + s;
  };

  const filter = t => {
    const rows = [['Advisor', 70.6, 'sent as suggested', 'edited first'], ['Coach', 30.5, 'revised after feedback', 'kept their own offer'], ['Delegate', 100, 'sent as the AI wrote it', '']], X0 = 330, U = 11.6; let s = '';
    rows.forEach(([n, v, a1, a2], i) => {
      const y = 262 + i * 184, a = .7 + i * 1.9, p = P(t, a, 1), q = P(t, a + .7);
      s += text(X0 - 26, y + 55, n, { size: 38, weight: 600, anchor: 'end', op: P(t, a - .3) }) + rect(X0, y, 100 * U * p, 88, { fill: '#e3e9ee', r: 4 }) + bar(X0, y, v * U * p, 88, 'right', M[n], 1, v === 100 ? 6 : 1) +
        text(X0 + 22, y + 57, v === 100 ? '100%' : v.toFixed(1) + '%', { size: 38, weight: 700, fill: '#fff', op: q, tab: true }) + text(X0, y + 128, a1, { size: 30, fill: C.muted, op: q }) +
        (a2 ? text(X0 + 100 * U - 22, y + 57, (100 - v).toFixed(1) + '%', { size: 38, weight: 700, anchor: 'end', op: q, tab: true }) + text(X0 + 100 * U, y + 128, a2, { size: 30, fill: C.muted, anchor: 'end', op: q }) : '');
    });
    return title(t, 'People edited or set aside much of the AI’s advice') + s;
  };

  define('choose-your-agent', {
    credit: 'Choose Your Agent  ·  Zhu, Thain, Tsai, Wexler, and Qian',
    chapters: [{ tab: 'Modes', scenes: [{ dur: 12, draw: modes }] }, { tab: 'Preference', scenes: [{ dur: 6.5, draw: prefer }] }, { tab: 'Surplus', scenes: [{ dur: 8.5, draw: surplus }] }, { tab: 'Filter', scenes: [{ dur: 11, draw: filter }] }]
  });
})();
