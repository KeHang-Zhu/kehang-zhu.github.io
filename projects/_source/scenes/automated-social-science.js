(() => {
  const causes = ['Buyer’s budget', 'Seller’s minimum price', 'Seller’s attachment to the mug'];
  const CX = 370, CW = 560, CY = [462, 602, 742], OX = 1325, OY = 602, OW = 370;
  // causal graph: three causes on the left, the outcome on the right
  const graph = (pc, pa, po, mid, colors) => {
    let s = '';
    causes.forEach((c, i) => {
      const a = [CX + CW / 2 + 14, CY[i]], b = [OX - OW / 2 - 14, OY + (i - 1) * 34];
      s += arrow(a[0], a[1], b[0], b[1], { p: pa[i], stroke: colors ? colors[i] : C.faint, sw: 5, head: 18 });
      s += pill(CX, CY[i], CW, 92, c, { size: 35, s: .92 + .08 * pc[i], op: pc[i], fill: C.white });
      s += mid(i, lerp(a[0], b[0], .42), lerp(a[1], b[1], .42));
    });
    return s + pill(OX, OY, OW, 128, 'Deal or no deal', { size: 39, weight: 600, fill: C.blueSoft, stroke: C.blue, s: .92 + .08 * po, op: po });
  };

  const hypothesize = t => {
    const msg = 'two people bargaining over a mug', k = Math.floor(PL(t, 1.1, 1.7) * msg.length), on = t < 3 || (t * 1.6) % 1 < .5;
    const bx = up(text(90, 222, 'Situation', { size: 28, fill: C.muted }) + rect(90, 240, 800, 92, { fill: C.soft, stroke: C.line, r: 14 }) +
      text(122, 298, msg.slice(0, k), { size: 40, font: 'serif' }) + (t < 3.4 && on ? rect(126 + measure(msg.slice(0, k), 40, 400, 'serif'), 264, 3, 44, { fill: C.ink }) : ''), P(t, .55));
    const ll = arrow(912, 286, 1006, 286, { p: P(t, 2.9, .5), stroke: C.faint, sw: 5, head: 16 }) + up(bot(1072, 290, 1.05, C.blue) + lines(1124, 278, ['Language model', 'as scientist'], { size: 32, weight: 500, lh: 38 }), P(t, 3.1));
    const pc = causes.map((_, i) => P(t, 5 + i * .75)), pa = causes.map((_, i) => P(t, 5.45 + i * .75, .6)), po = P(t, 4);
    return title(t, 'A language model proposes what to test') + bx + ll +
      text(OX, 512, 'Outcome', { size: 28, fill: C.muted, anchor: 'middle', op: po }) +
      text(CX - CW / 2, 396, 'Possible causes', { size: 28, fill: C.muted, op: pc[0] }) +
      graph(pc, pa, po, (i, x, y) => { const q = P(t, 7.6 + i * .15, .4); return g(circle(0, 0, 25, { fill: C.white, stroke: C.faint, sw: 3 }) + text(0, 12, '?', { size: 34, weight: 600, anchor: 'middle', fill: C.muted }), { x, y, op: q, s: .6 + .4 * pop(q) }); });
  };

  const mug = (x, y, s, op) => g(`<path d="M-44 -46H44V34Q44 52 26 52H-26Q-44 52 -44 34Z" fill="${C.amber}"/><path d="M44 -26H58Q76 -26 76 -6V2Q76 22 58 22H44" fill="none" stroke="${C.amber}" stroke-width="13"/>`, { x, y, s, op });
  const budgets = [3, 6, 7, 8, 10, 13, 18, 20, 25], mins = [3, 5, 7, 8, 10, 13, 18, 20, 25], love = ['none', 'slight', 'moderate', 'high', 'extreme'];
  const cell = 27, gap = 44, gx = 90, gy = 272, order = [];
  for (let b = 0; b < 5; b++) for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) order.push([b, r, c]);
  const simulate = t => {
    const z = P(t, 6.3, .9), k = Math.floor(clamp((t - 3.4) / .32, 0, 8)), k2 = Math.floor(clamp((t - 3.5) / .32, 0, 8)), k3 = Math.floor(clamp((t - 3.6) / .6, 0, 4));
    const attr = (x, y, a, v, op) => text(x, y, a, { size: 30, fill: C.muted, op }) + text(x + 400, y, v, { size: 32, weight: 600, anchor: 'end', op, tab: true });
    const cast = P(t, .5), at = P(t, 1.1);
    let s = '';
    if (z < 1) {
      const A = up(bot(330, 500, 2, C.blue) + text(330, 610, 'Buyer', { size: 36, weight: 600, anchor: 'middle' }), cast) + up(bot(1270, 500, 2, C.green) + text(1270, 610, 'Seller', { size: 36, weight: 600, anchor: 'middle' }), cast) + mug(800, 520, 1.5, cast) +
        attr(130, 672, 'Budget', '$' + budgets[(k + 4) % 9], at) + attr(1070, 672, 'Minimum price', '$' + mins[(k2 + 2) % 9], at) + attr(1070, 722, 'Attachment', love[(k3 + 2) % 5], at) +
        bubble(250, 232, 560, 104, ['“Nice mug, Sam! How much…”'], { op: P(t, 1.7, .4), s: .9 + .1 * P(t, 1.7, .4), size: 33 }) +
        bubble(850, 288, 500, 104, ['“Hey Sarah, I’d sell it for…”'], { side: 'right', fill: C.greenSoft, op: P(t, 2.7, .4), s: .9 + .1 * P(t, 2.7, .4), size: 33 });
      const sc = lerp(1, cell / 1400, z);
      s += g(A, { op: 1 - PL(t, 6.8, .4), x: lerp(0, gx + 13 - 800 * sc, z), y: lerp(0, gy + 13 - 500 * sc, z), s: sc });
    }
    if (t > 6.5) {
      const n = Math.floor(405 * PL(t, 7, 2.9)), hdr = P(t, 6.9);
      s += text(90, 222, 'Every buyer’s budget × every minimum price, at each level of attachment', { size: 31, fill: C.muted, op: hdr });
      let cells = '';
      order.forEach(([b, r, c], i) => { const x = gx + b * (9 * cell + gap) + c * cell, y = gy + r * cell, lit = i < n; cells += `<rect x="${x}" y="${y}" width="${cell - 3}" height="${cell - 3}" rx="4" fill="${lit ? C.blue : '#e3e9ee'}"/>`; });
      s += g(cells, { op: P(t, 6.6, .5) });
      love.forEach((l, b) => { s += text(gx + b * (9 * cell + gap) + 4.5 * cell - 1, gy + 9 * cell + 40, l, { size: 29, fill: C.muted, anchor: 'middle', op: hdr }); });
      s += up(text(90, 706, String(n), { size: 104, font: 'serif', weight: 500, tab: true }) + text(96, 760, 'simulated conversations', { size: 32, fill: C.muted }), hdr);
      const q = P(t, 10.3), w = 760 * P(t, 10.9, .8);
      s += up(text(650, 664, 'Then a survey: did they agree on a price?', { size: 32, weight: 500 }), q) + g(rect(650, 692, 860, 62, { fill: '#e3e9ee', r: 8 }) + bar(650, 692, 430 * P(t, 10.9, .8), 62, 'right', C.blue, 1, 2) +
        text(676, 733, 'Yes, in half of the runs', { size: 30, weight: 600, fill: '#fff', op: P(t, 11.4) }) + text(1484, 733, 'No', { size: 30, weight: 600, fill: C.muted, anchor: 'end', op: P(t, 11.4) }), { op: q });
    }
    return title(t, 'Agents act out the scene 405 times') + s;
  };

  const eff = [['+3.7 points', 'per $1', C.blue], ['−3.5 points', 'per $1', C.orange], ['−2.5 points', 'per level', C.orange]];
  const estimate = t => title(t, ['Each extra dollar of budget makes a deal', '3.7 percentage points more likely']) +
    text(CX - CW / 2, 372, 'Effect on the chance of a deal', { size: 30, fill: C.muted, op: P(t, .7) }) +
    graph([1, 1, 1].map(() => P(t, .3)), [1, 1, 1].map(() => P(t, .4)), P(t, .3), (i, x, y) => {
      const q = P(t, 1.2 + i * .9, .5), w = 226; return g(rect(-w / 2, -43, w, 86, { fill: C.white, stroke: eff[i][2], sw: 3, r: 14 }) + text(0, -5, eff[i][0], { size: 33, weight: 700, anchor: 'middle' }) + text(0, 30, eff[i][1], { size: 26, fill: C.muted, anchor: 'middle' }), { x, y, op: q, s: .8 + .2 * pop(q) });
    }, [0, 1, 2].map(i => t > 1.2 + i * .9 ? eff[i][2] : C.faint));

  const icons = [
    `<path d="M0 -40V34M-26 36H26M-44 -26H44M-44 -26L-60 8H-28ZM44 -26L28 8H60Z" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`,
    `<rect x="-46" y="-18" width="92" height="56" rx="9" fill="none" stroke="${C.ink}" stroke-width="5"/><path d="M-17 -18V-31Q-17 -37 -11 -37H11Q17 -37 17 -31V-18M-46 8H46" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`,
    `<rect x="-42" y="-38" width="84" height="74" rx="5" fill="none" stroke="${C.ink}" stroke-width="5"/><path d="M-30 24L-8 -6L8 13L17 3L30 24Z" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><circle cx="17" cy="-17" r="6.5" fill="${C.ink}"/>`];
  const cards = [['Bail hearing', '+$522', ['bail per prior', 'conviction']], ['Lawyer’s job interview', '+75 points', ['chance of being hired after', 'passing the bar exam']], ['Art auction', '+$0.29–0.35', ['final price per extra $1', 'of a bidder’s budget']]];
  const scenarios = t => title(t, 'The same system ran three more scenarios') + cards.map((c, i) => {
    const q = P(t, .6 + i * .8, .6), x = 90 + i * 485; return up(rect(x, 230, 450, 500, { fill: C.white, stroke: C.line, r: 18, sw: 2.5 }) + g(icons[i], { x: x + 225, y: 330, s: 1.1 }) + text(x + 225, 450, c[0], { size: 36, weight: 600, anchor: 'middle' }) +
      g(text(x + 225, 562, c[1], { size: 66, font: 'serif', weight: 500, anchor: 'middle' }), { op: P(t, 1 + i * .8) }) + lines(x + 225, 628, c[2], { size: 31, fill: C.muted, anchor: 'middle', lh: 42, op: P(t, 1.1 + i * .8) }), q, 26);
  }).join('');

  // Figure 6 of the paper, panel with the other two budgets at $100 and $250
  const X = [50, 100, 150, 200, 250, 300, 350], obs = [100, 100, 160, 210, 240, 220, 240], raw = [250, 101, 250, 250, 250, 300, 350], fit = [119.5, 187.5, 179.5, 172.5, 221.5, 235.5, 235.5];
  const compare = t => {
    const L = 200, R = 880, T0 = 290, B = 700, sx = v => lerp(L + 20, R - 20, (v - 50) / 300), sy = v => lerp(B, T0, (v - 50) / 310);
    const ax = P(t, .6); let s = '';
    [100, 200, 300].forEach(v => { s += line(L, sy(v), R, sy(v), { stroke: C.grid, sw: 2, op: ax }) + text(L - 18, sy(v) + 10, '$' + v, { size: 28, fill: C.muted, anchor: 'end', op: ax }); });
    [50, 150, 250, 350].forEach(v => { s += text(sx(v), B + 44, '$' + v, { size: 28, fill: C.muted, anchor: 'middle', op: ax }); });
    s += line(L, B, R, B, { stroke: C.line, op: ax }) + text((L + R) / 2 - 40, B + 88, 'One bidder’s budget, when the others have $100 and $250', { size: 28, fill: C.muted, anchor: 'middle', op: ax }) + text(L - 98, T0 - 48, 'Final price', { size: 29, fill: C.muted, op: ax });
    const series = (Y, col, a) => { const q = polyTo(X.map((x, i) => [sx(x), sy(Y[i])]), PL(t, a, 1.5)); return path(q.d, { stroke: col, sw: 5, op: t > a ? 1 : 0 }); };
    s += series(raw, C.orange, 3) + series(fit, C.blue, 6.4);
    X.forEach((x, i) => { const q = P(t, 1.1 + i * .16, .35); s += circle(sx(x), sy(obs[i]), 11 * pop(q), { fill: C.ink, stroke: '#fff', sw: 3, op: q }); });
    const lx = 990, k1 = P(t, 1.2), k2 = P(t, 3.2), k3 = P(t, 6.6), full = 520, b1 = P(t, 4.2, .9), b2 = P(t, 7.6, .9);
    s += up(circle(L + 330, T0 - 58, 11, { fill: C.ink }) + text(L + 352, T0 - 48, 'Simulated auctions', { size: 30, weight: 500 }), k1);
    s += up(bot(lx + 34, 268, 1, C.muted) + text(lx + 88, 282, '“What will the final price be?”', { size: 35, font: 'serif', italic: true }), P(t, 2.4));
    s += up(line(lx, 408, lx + 26, 408, { stroke: C.orange, sw: 6 }) + text(lx + 40, 419, 'LLM asked directly', { size: 34, weight: 500 }), k2) + bar(lx, 440, full * b1, 40, 'right', C.orange) + text(lx, 520, 'Mean squared error', { size: 28, fill: C.muted, op: b1 }) + text(lx + full, 520, Math.round(8628 * b1).toLocaleString('en-US'), { size: 34, weight: 700, anchor: 'end', op: b1, tab: true });
    s += up(line(lx, 612, lx + 26, 612, { stroke: C.blue, sw: 6 }) + text(lx + 40, 623, 'LLM given the fitted model', { size: 34, weight: 500 }), k3) + bar(lx, 644, full * 1505 / 8628 * b2, 40, 'right', C.blue) + text(lx, 724, 'Mean squared error', { size: 28, fill: C.muted, op: b2 }) + text(lx + full, 724, Math.round(1505 * b2).toLocaleString('en-US'), { size: 34, weight: 700, anchor: 'end', op: b2, tab: true });
    return title(t, 'The fitted model cuts the LLM’s error by 83%') + s;
  };

  define('automated-social-science', {
    credit: 'Automated Social Science  ·  Manning, Zhu, and Horton',
    chapters: [
      { tab: 'Hypothesize', scenes: [{ dur: 10.5, draw: hypothesize }] },
      { tab: 'Simulate', scenes: [{ dur: 14, draw: simulate }] },
      { tab: 'Estimate', scenes: [{ dur: 7.5, draw: estimate }, { dur: 7, draw: scenarios }] },
      { tab: 'Compare', scenes: [{ dur: 12.5, draw: compare }] }
    ]
  });
})();
