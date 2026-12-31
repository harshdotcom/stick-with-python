// Draws what the tracer saw: name tags on the left, objects on the right, a string from each name to its object.
import { stage, textWidth } from './stage.mjs';
const TW = 13;
const vis = o => o.k === 'atom' ? { w: Math.max(38, textWidth(o.v, TW, true) + 18), h: 28 } : o.k === 'seq'
  ? { cw: Math.max(30, ...o.items.map(i => i.r ? 30 : textWidth(i.v, TW, true) + 14)), h: 30, get w() { return Math.max(38, this.cw * o.items.length); } }
  : { kw: Math.max(30, ...o.items.map(i => textWidth(i[0], TW - .5, true) + 14)), vw: Math.max(34, ...o.items.map(i => i[1].r ? 34 : textWidth(i[1].v, TW, true) + 14)), h: Math.max(26, 25 * o.items.length), get w() { return this.kw + this.vw; } };

export function layout(s, { hide = [], only } = {}) {
  const names = [], place = {}, cols = [];
  let y = 22; const frames = [];
  for (const f of s.frames) {
    const vars = f.vars.filter(([n]) => !hide.includes(n) && (!only || only.includes(n) || f.name));
    if (!vars.length && !f.name) continue;
    const y0 = y; y += f.name ? 24 : 4;
    for (const [n, r] of vars) { names.push({ n, r, y: y + 14 }); y += 38; }
    if (!vars.length) y += 8;
    frames.push({ name: f.name, y0, y1: y }); y += 12;
  }
  const nameW = Math.max(40, ...names.map(v => textWidth(v.n, 13.5, true) + 24)), X0 = 16 + nameW + 58;
  const bottoms = [16, 16, 16, 16], order = [];
  const put = (r, want, col) => {
    const o = s.objs[r]; if (place[r]) { if (place[r].col < col && o.k !== 'atom') place[r].col = Math.max(place[r].col, col); return; }
    const v = vis(o), top = Math.max(want - v.h / 2, bottoms[col] ?? 16);
    place[r] = { ...v, w: v.w, h: v.h, cw: v.cw, kw: v.kw, vw: v.vw, y: top, col, o }; bottoms[col] = top + v.h + 24; order.push(r);
    const kids = o.k === 'seq' ? o.items : o.k === 'map' ? o.items.map(i => i[1]) : [];
    kids.forEach((it, i) => { if (it.r) put(it.r, top + (o.k === 'map' ? i * 25 + 12 : v.h / 2) + (o.k === 'seq' ? i * 8 : 0), col + 1); });
  };
  for (const v of names) put(v.r, v.y, 0);
  const wCol = [0, 1, 2, 3].map(c => Math.max(0, ...order.filter(r => place[r].col === c).map(r => place[r].w)));
  const xs = [X0]; for (let c = 1; c < 4; c++) xs[c] = xs[c - 1] + wCol[c - 1] + 46;
  const last = wCol.findLastIndex(x => x > 0);
  return { names, place, order, frames, nameW, xs, w: last < 0 ? X0 : xs[last] + wCol[last] + 14, h: Math.max(y, ...order.map(r => place[r].y + place[r].h + 20)) + 2 };
}
export function memory(s, L, { w, h, name, alt, printed }, warn) {
  return stage(A => {
    for (const f of L.frames) if (f.name) { A.path(`M8 ${f.y0}H${24 + L.nameW}V${f.y1}H8Z`, { fill: 's', c: 'dim', sw: 1.4 }); A.text(16, f.y0 + 16, `inside ${f.name}()`, { size: Math.min(12.5, 12.5 * (L.nameW + 6) / textWidth(`inside ${f.name}()`, 12.5)), anchor: 'start', c: 'soft', free: true }); }
    const pos = r => { const p = L.place[r]; return [L.xs[p.col], p.y]; };
    const drawn = [];
    for (const r of L.order) {
      const p = L.place[r], [x, y] = pos(r), o = p.o;
      if (o.k === 'atom') A.box(x, y, p.w, p.h, o.v, { mono: true, size: TW, fill: o.t === 'function' || o.t === 'class' ? 'b' : 'w' });
      else if (o.k === 'seq') { if (o.items.length) A.cells(x, y, o.items.map(i => i.r ? '' : i.v), { cw: p.cw, h: p.h, size: TW }); else A.box(x, y, p.w, p.h, '', { r: 0 }); o.items.forEach((it, i) => { if (it.r) drawn.push([[x + i * p.cw + p.cw / 2, y + p.h / 2], it.r]); }); }
      else { if (!o.items.length) A.box(x, y, p.w, p.h, '', { r: 0 }); o.items.forEach(([k, it], i) => { A.box(x, y + i * 25, p.kw, 25, k, { mono: true, size: TW - .5, fill: 's', r: 0 }); A.box(x + p.kw, y + i * 25, p.vw, 25, it.r ? '' : it.v, { mono: true, size: TW, r: 0 }); if (it.r) drawn.push([[x + p.kw + p.vw / 2, y + i * 25 + 12.5], it.r]); }); }
      A.text(x + 1, y + p.h + 13, o.t + (o.more ? `, ${o.more} more` : ''), { size: 11.5, anchor: 'start', c: 'soft', free: true });
    }
    for (const [a, r] of drawn) { const [x, y] = pos(r); A.dot(...a, 3); const p = L.place[r], b = x > a[0] ? [x - 3, y + Math.min(p.h / 2, 14)] : [x + p.w / 2, y + p.h + 2]; A.arrow(a, b, { c: 'b', head: 7, bend: x > a[0] ? 0 : .25, sw: 1.8 }); }
    for (const v of L.names) { const t = A.tag(16 + L.nameW - (textWidth(v.n, 13.5, true) + 16) / 2, v.y, v.n), [x, y] = pos(v.r), p = L.place[v.r], b = [x - 2, y + Math.min(p.h / 2, 15)]; A.path(`M${t.r[0]} ${v.y}C${t.r[0] + 26} ${v.y + 4} ${b[0] - 26} ${b[1] + 4} ${b[0]} ${b[1]}`, { c: 'b', sw: 1.9 }); A.dot(b[0], b[1], 2.6, 'b'); }
    if (printed !== undefined) { const base = h - 6; A.ground(base, 8, w - 8); A.person(34, base - 1, { who: 'py', k: .62, look: 'r', mood: printed ? 'happy' : 'calm', pose: printed ? 'point' : 'stand' }); if (printed) A.bubble(0, base - 62 - 0, printed, null, { size: 13, mono: true, at: 1 }); }
  }, { w, h, name, alt }, warn);
}
