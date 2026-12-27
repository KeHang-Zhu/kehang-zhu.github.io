// Deterministic SVG scenes. Every frame is a pure function of time, so a scene
// can be scrubbed in the browser and rendered frame by frame to video.
const W = 1600, H = 900;
const C = {
  ink: '#182630', muted: '#53616d', faint: '#8a97a2', line: '#d5dde3', grid: '#e8edf1',
  soft: '#f5f7f9', white: '#ffffff',
  blue: '#2f7fb8', orange: '#c8641f', green: '#2c8a68', purple: '#7a5ea8',
  blueSoft: '#e6f0f7', orangeSoft: '#faece2', greenSoft: '#e4f2ec', purpleSoft: '#efebf6',
  red: '#c0392b', amber: '#d9a441'
};
const SANS = 'Inter, "Helvetica Neue", Arial, sans-serif';
const SERIF = 'Newsreader, Georgia, serif';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, p) => a + (b - a) * p;
const ease = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const pop = x => { x = clamp(x); const c = 1.35; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
// progress from a over d seconds
const P = (t, a, d = .6) => ease((t - a) / d);
const PO = (t, a, d = .6) => easeOut((t - a) / d);
const PL = (t, a, d = .6) => clamp((t - a) / d);
const n1 = v => Math.round(v * 10) / 10;
const f = v => (Math.round(v * 100) / 100).toString();
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const _cv = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
function measure(s, size = 32, weight = 400, font = 'sans', italic = false, ls = 0) {
  _cv.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${font === 'serif' ? SERIF : SANS}`;
  return _cv.measureText(s).width + ls * s.length;
}

function text(x, y, s, o = {}) {
  const { size = 32, fill = C.ink, weight = 400, anchor = 'start', font = 'sans', op = 1, italic = false, ls = 0, tab = false, halo = 0 } = o;
  if (op <= 0.001) return '';
  return `<text x="${f(x)}" y="${f(y)}" font-family='${font === 'serif' ? SERIF : SANS}' font-size="${f(size)}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"` +
    `${italic ? ' font-style="italic"' : ''}${ls ? ` letter-spacing="${ls}"` : ''}${tab ? ' style="font-variant-numeric:tabular-nums"' : ''}` +
    `${halo ? ` stroke="#fff" stroke-width="${halo}" stroke-linejoin="round" paint-order="stroke"` : ''} opacity="${f(op)}">${esc(s)}</text>`;
}
function lines(x, y, arr, o = {}) {
  const lh = o.lh || (o.size || 32) * 1.32;
  return arr.map((s, i) => text(x, y + i * lh, s, o)).join('');
}
// mixed weight or colour runs on one line: [['text',{opts}],...]
function runs(x, y, parts, o = {}) {
  const base = { size: 32, weight: 400, font: 'sans', ...o };
  const w = parts.map(([s, q]) => { const k = { ...base, ...(q || {}) }; return measure(s, k.size, k.weight, k.font, k.italic); });
  const total = w.reduce((a, b) => a + b, 0);
  let cx = o.anchor === 'middle' ? x - total / 2 : o.anchor === 'end' ? x - total : x, out = '';
  parts.forEach(([s, q], i) => { out += text(cx, y, s, { ...base, ...(q || {}), anchor: 'start' }); cx += w[i]; });
  return out.replace(/<text /g, '<text xml:space="preserve" ');
}
function rect(x, y, w, h, o = {}) {
  const { fill = 'none', stroke = 'none', sw = 2, r = 0, op = 1, dash = '' } = o;
  if (op <= 0.001 || w <= 0 || h <= 0) return '';
  return `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''} opacity="${f(op)}"/>`;
}
// bar with only the data end rounded: dir 'up' | 'right' | 'down' | 'left'
function bar(x, y, w, h, dir, fill, op = 1, r = 6) {
  if (w <= 0.2 || h <= 0.2 || op <= 0.001) return '';
  r = Math.min(r, dir === 'up' || dir === 'down' ? h : w, (dir === 'up' || dir === 'down' ? w : h) / 2);
  const a = x, b = y, c = x + w, d = y + h;
  const p = {
    up: `M${f(a)} ${f(d)}V${f(b + r)}Q${f(a)} ${f(b)} ${f(a + r)} ${f(b)}H${f(c - r)}Q${f(c)} ${f(b)} ${f(c)} ${f(b + r)}V${f(d)}Z`,
    down: `M${f(a)} ${f(b)}V${f(d - r)}Q${f(a)} ${f(d)} ${f(a + r)} ${f(d)}H${f(c - r)}Q${f(c)} ${f(d)} ${f(c)} ${f(d - r)}V${f(b)}Z`,
    right: `M${f(a)} ${f(b)}H${f(c - r)}Q${f(c)} ${f(b)} ${f(c)} ${f(b + r)}V${f(d - r)}Q${f(c)} ${f(d)} ${f(c - r)} ${f(d)}H${f(a)}Z`,
    left: `M${f(c)} ${f(b)}H${f(a + r)}Q${f(a)} ${f(b)} ${f(a)} ${f(b + r)}V${f(d - r)}Q${f(a)} ${f(d)} ${f(a + r)} ${f(d)}H${f(c)}Z`
  }[dir];
  return `<path d="${p}" fill="${fill}" opacity="${f(op)}"/>`;
}
function circle(x, y, r, o = {}) {
  const { fill = C.ink, stroke = 'none', sw = 2, op = 1 } = o;
  if (op <= 0.001 || r <= 0.05) return '';
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" opacity="${f(op)}"/>`;
}
function line(x1, y1, x2, y2, o = {}) {
  const { stroke = C.line, sw = 2, op = 1, dash = '', cap = 'round', p = 1 } = o;
  if (op <= 0.001 || p <= 0.001) return '';
  return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(lerp(x1, x2, p))}" y2="${f(lerp(y1, y2, p))}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="${cap}"${dash ? ` stroke-dasharray="${dash}"` : ''} opacity="${f(op)}"/>`;
}
function path(d, o = {}) {
  const { stroke = C.ink, sw = 3, fill = 'none', op = 1, p = 1, dash = '', cap = 'round' } = o;
  if (op <= 0.001 || p <= 0.0005) return '';
  const draw = p < 0.9995 ? ` pathLength="1" stroke-dasharray="${p.toFixed(4)} 2"` : dash ? ` stroke-dasharray="${dash}"` : '';
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="${cap}" stroke-linejoin="round"${draw} opacity="${f(op)}"/>`;
}
const poly = pts => pts.map((q, i) => (i ? 'L' : 'M') + f(q[0]) + ' ' + f(q[1])).join('');
// partial polyline up to share p of its length, plus the pen position
function polyTo(pts, p) {
  const seg = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let rem = L * clamp(p); const out = [pts[0]];
  for (let i = 0; i < seg.length; i++) {
    if (rem >= seg[i]) { out.push(pts[i + 1]); rem -= seg[i]; }
    else { const q = seg[i] ? rem / seg[i] : 0; out.push([lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)]); break; }
  }
  return { d: poly(out), end: out[out.length - 1] };
}
function arrow(x1, y1, x2, y2, o = {}) {
  const { stroke = C.ink, sw = 4, op = 1, p = 1, head = 14 } = o;
  if (p <= 0.001 || op <= 0.001) return '';
  const ex = lerp(x1, x2, p), ey = lerp(y1, y2, p), a = Math.atan2(y2 - y1, x2 - x1);
  const bx = ex - Math.cos(a) * head * .9, by = ey - Math.sin(a) * head * .9;
  const h = `M${f(ex)} ${f(ey)}L${f(ex - head * 1.25 * Math.cos(a - .48))} ${f(ey - head * 1.25 * Math.sin(a - .48))}L${f(ex - head * 1.25 * Math.cos(a + .48))} ${f(ey - head * 1.25 * Math.sin(a + .48))}Z`;
  return `<g opacity="${f(op)}"><line x1="${f(x1)}" y1="${f(y1)}" x2="${f(bx)}" y2="${f(by)}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/><path d="${h}" fill="${stroke}"/></g>`;
}
function g(content, o = {}) {
  const { x = 0, y = 0, s = 1, op = 1, cx = 0, cy = 0 } = o;
  if (op <= 0.001 || !content) return '';
  return `<g opacity="${f(op)}" transform="translate(${f(x + cx * (1 - s))} ${f(y + cy * (1 - s))}) scale(${s.toFixed(4)})">${content}</g>`;
}
// fade and rise
const up = (content, p, dy = 16) => g(content, { op: p, y: (1 - p) * dy });

function person(x, y, s = 1, color = C.orange, op = 1) {
  return g(`<circle cx="0" cy="-26" r="17" fill="${color}"/><path d="M-31 34C-31 6 -17 -3 0 -3S31 6 31 34Z" fill="${color}"/>`, { x, y, s, op });
}
function bot(x, y, s = 1, color = C.blue, op = 1) {
  return g(`<line x1="0" y1="-41" x2="0" y2="-28" stroke="${color}" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="-44" r="6" fill="${color}"/><rect x="-32" y="-30" width="64" height="50" rx="14" fill="${color}"/><circle cx="-12" cy="-6" r="6" fill="#fff"/><circle cx="12" cy="-6" r="6" fill="#fff"/><path d="M-20 34C-20 27 -12 26 0 26S20 27 20 34Z" fill="${color}"/>`, { x, y, s, op });
}
function pill(cx, cy, w, h, label, o = {}) {
  const { fill = C.soft, stroke = C.line, size = 32, color = C.ink, weight = 500, r = 16, op = 1, s = 1, sub = '', font = 'sans' } = o;
  const body = rect(-w / 2, -h / 2, w, h, { fill, stroke, sw: 2.5, r }) +
    text(0, sub ? -4 : size * .35, label, { size, fill: color, weight, anchor: 'middle', font }) +
    (sub ? text(0, size * .95, sub, { size: size * .74, fill: C.muted, anchor: 'middle' }) : '');
  return g(body, { x: cx, y: cy, s, op });
}
function bubble(x, y, w, h, arr, o = {}) {
  const { side = 'left', fill = C.blueSoft, size = 32, color = C.ink, s = 1, op = 1, weight = 400 } = o;
  const tx = side === 'left' ? 44 : w - 44, dir = side === 'left' ? -1 : 1;
  const b = `<path d="M${tx - 16} ${h - 2}L${tx + dir * 26} ${h + 30}L${tx + 20} ${h - 2}Z" fill="${fill}"/>` + rect(0, 0, w, h, { fill, r: 22 }) +
    lines(w / 2, h / 2 + size * .35 - (arr.length - 1) * size * .64, arr, { size, fill: color, anchor: 'middle', lh: size * 1.28, weight });
  return g(b, { x, y, s, op, cx: tx, cy: h });
}

// Title block shared by all videos
function title(t, s, o = {}) {
  const { size = 58, at = 0, y = 122 } = o;
  const arr = Array.isArray(s) ? s : [s];
  return arr.map((q, i) => up(text(90, y + i * size * 1.16, q, { size, font: 'serif', weight: 500, ls: -.8 }), P(t, at + i * .12, .55), 14)).join('');
}

const VIDEOS = {};
function define(id, v) {
  let at = 0;
  v.chapters.forEach(c => { c.start = at; c.scenes.forEach(s => { s.start = at; at += s.dur; }); c.end = at; });
  v.duration = at; v.scenes = v.chapters.flatMap(c => c.scenes); VIDEOS[id] = v;
}
function frame(v, T) {
  T = clamp(T, 0, v.duration - 1e-6);
  const i = v.scenes.findIndex(s => T < s.start + s.dur), s = v.scenes[i], t = T - s.start, last = i === v.scenes.length - 1;
  const out = last ? 1 : 1 - PL(t, s.dur - .35, .35);
  const foot = text(90, 862, v.credit, { size: 23, fill: C.faint });
  return rect(0, 0, W, H, { fill: '#fff' }) + g(s.draw(t, s.dur), { op: out }) + foot;
}
