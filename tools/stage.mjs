// The stage: a small cast of stick figures that act out the ideas. Everything is drawn here as plain SVG.
// A scene is a few lines of drawing code inside a ```scene block in a lesson.
import { readFileSync } from 'node:fs';
const W8 = JSON.parse(readFileSync(new URL('./font-widths.json', import.meta.url)));
export const textWidth = (s, size, mono) => { const w = mono ? W8.mono : W8.hand; let t = 0; for (const ch of String(s)) t += w[ch] ?? .62; return t * size; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const n1 = n => Math.round(n * 10) / 10;
const P = (...a) => a.map(v => typeof v === 'number' ? n1(v) : v).join(' ');

// name: hair, garment and its colour, size. The colours are classes: y yellow, b blue, r red, g green, w white, k black
export const cast = {
  py: { cap: 'y', what: 'the interpreter' }, asha: { hair: 'bun', dress: 'b' }, ravi: { hair: 'spikes' }, meera: { hair: 'long', dress: 'y' },
  kabir: { hair: 'curls', glasses: true }, zoya: { hair: 'pony', scarf: 'r' }, om: { hair: 'tuft', k: .78 }, dev: { hair: 'side', tie: 'b' }, tara: { hair: 'bob', dress: 'r' },
};

export function stage(code, { w = 320, h = 230, name = 'scene', alt = '' } = {}, warn = console.warn) {
  const out = [], texts = [], heads = [], boxes = [], bubbles = [];
  const put = s => out.push(s);
  const line = (x1, y1, x2, y2, o = {}) => put(`<path class="l${o.c ? ' l-' + o.c : ''}" d="M${P(x1, y1)}L${P(x2, y2)}"${o.sw ? ` stroke-width="${o.sw}"` : ''}${o.dash ? ' stroke-dasharray="5 5"' : ''}/>`);
  const path = (d, o = {}) => put(`<path class="${o.fill ? 'f-' + o.fill + ' ' : ''}l${o.c ? ' l-' + o.c : ''}" d="${d}"${o.sw ? ` stroke-width="${o.sw}"` : ''}${o.dash ? ' stroke-dasharray="5 5"' : ''}/>`);
  const dot = (x, y, r = 3, c = 'k') => put(`<circle class="d-${c}" cx="${n1(x)}" cy="${n1(y)}" r="${r}"/>`);
  const ring = (x, y, rx, ry = rx, o = {}) => put(`<ellipse class="f-${o.fill ?? 'p'} l${o.c ? ' l-' + o.c : ''}" cx="${n1(x)}" cy="${n1(y)}" rx="${rx}" ry="${ry}"${o.sw ? ` stroke-width="${o.sw}"` : ''}/>`);

  const text = (x, y, str, o = {}) => {
    const size = o.size ?? 15, mono = !!o.mono, anchor = o.anchor ?? 'middle', lines = String(str).split('\n');
    lines.forEach((ln, i) => {
      const tw = textWidth(ln, size, mono), yy = y + i * size * 1.24, x0 = anchor === 'middle' ? x - tw / 2 : anchor === 'end' ? x - tw : x;
      if (x0 < 1 || x0 + tw > w - 1 || yy > h - 2 || yy - size * .72 < 0) warn(`${name}: "${ln}" leaves the picture (x ${Math.round(x0)}..${Math.round(x0 + tw)} of ${w}, y ${Math.round(yy)} of ${h})`);
      const bb = [x0, yy - size * .7, x0 + tw, yy + size * .18];
      for (const [t, b] of texts) if (ln.trim() && bb[0] < b[2] - 1 && bb[2] > b[0] + 1 && bb[1] < b[3] - 1 && bb[3] > b[1] + 1) warn(`${name}: "${ln}" overlaps "${t}"`);
      for (const [hx, hy, r] of heads) if (ln.trim() && hx + r > bb[0] + 1 && hx - r < bb[2] - 1 && hy + r > bb[1] + 1 && hy - r < bb[3] - 1) warn(`${name}: "${ln}" covers a head at ${Math.round(hx)},${Math.round(hy)}`);
      if (!o.free) for (const [bx, by, bw, bh, t] of boxes) if (bb[0] < bx + bw - 1 && bb[2] > bx + 1 && bb[1] < by + bh - 1 && bb[3] > by + 1 && (bb[0] < bx || bb[2] > bx + bw || bb[1] < by - 1 || bb[3] > by + bh + 1)) warn(`${name}: "${ln}" crosses the edge of a box${t ? ` "${t}"` : ''} at ${Math.round(bx)},${Math.round(by)}`);
      if (ln.trim()) texts.push([ln, bb]);
      put(`<text class="${mono ? 'm' : 'h'}${o.c ? ' t-' + o.c : ''}" x="${n1(x)}" y="${n1(yy)}"${size !== 15 ? ` font-size="${size}"` : ''}${anchor === 'start' ? '' : ` text-anchor="${anchor}"`}${o.strike ? ' text-decoration="line-through"' : ''}>${esc(ln).replace(/ (?= )|^ | $/g, '\u00a0').replace(/\u00a0 /g, '\u00a0\u00a0')}</text>`);
    });
  };
  const centre = (x, y, bw, bh, label, o) => { const size = o.size ?? 15, n = String(label).split('\n').length; text(x + bw / 2, y + bh / 2 + size * .33 - (n - 1) * size * .62, label, { ...o, c: o.tc, size, free: true });
    const tw = Math.max(...String(label).split('\n').map(l => textWidth(l, size, o.mono))); if (tw > bw - 4) warn(`${name}: "${label}" is ${Math.round(tw)} wide, its box ${Math.round(bw)}`); };
  const box = (x, y, bw, bh, label, o = {}) => {
    put(`<rect class="f-${o.fill ?? 'p'} l${o.c ? ' l-' + o.c : ''}" x="${n1(x)}" y="${n1(y)}" width="${n1(bw)}" height="${n1(bh)}" rx="${o.r ?? 5}"${o.dash ? ' stroke-dasharray="5 5"' : ''}/>`);
    if (label !== undefined && label !== '') centre(x, y, bw, bh, label, o);
    if (x < 0 || y < 0 || x + bw > w || y + bh > h) warn(`${name}: a box leaves the picture (${Math.round(x)},${Math.round(y)} ${Math.round(bw)}x${Math.round(bh)})`);
    boxes.push([x, y, bw, bh, label]);
    return { x, y, w: bw, h: bh, l: [x, y + bh / 2], r: [x + bw, y + bh / 2], t: [x + bw / 2, y], b: [x + bw / 2, y + bh] };
  };
  const arrow = (a, b, o = {}) => {
    const k = o.bend ?? 0, mx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * k, my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * k, g = Math.atan2(b[1] - my, b[0] - mx), s = o.head ?? 9;
    path(`M${P(...a)}Q${P(mx, my, b[0], b[1])}`, { c: o.c, dash: o.dash, sw: o.sw });
    path(`M${P(b[0] + Math.cos(g + 2.6) * s, b[1] + Math.sin(g + 2.6) * s)}L${P(...b)}L${P(b[0] + Math.cos(g - 2.6) * s, b[1] + Math.sin(g - 2.6) * s)}`, { c: o.c, sw: o.sw });
    if (o.label) text((a[0] + b[0]) / 2 - (b[1] - a[1]) * k / 2 + (o.lx ?? 0), (a[1] + b[1]) / 2 + (b[0] - a[0]) * k / 2 - 7 + (o.ly ?? 0), o.label, { c: o.c, size: o.size, mono: o.mono });
  };
  // a string that hangs a little between a hand and the thing it holds
  const string = (a, b, o = {}) => path(`M${P(...a)}Q${P((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + (o.sag ?? 12), b[0], b[1])}`, { c: o.c ?? 'b', sw: o.sw ?? 1.8, dash: o.dash });
  const ground = (y, a = 10, b = w - 10) => line(a, y, b, y, { c: 'dim', sw: 1.4 });

  // a speech bubble; at: [x, y] of the mouth, box placed around (cx, top)
  const bubble = (cx, y, str, to, o = {}) => {
    const size = o.size ?? 14.5, L = String(str).split('\n'), bw = Math.max(...L.map(l => textWidth(l, size, o.mono))) + 18, bh = L.length * size * 1.24 + 11;
    let x = o.at ? 70 : Math.min(Math.max(cx - bw / 2, 3), w - bw - 3); if (bw > w - 6) warn(`${name}: the bubble "${str}" is wider than the picture`);
    if (y < 2) warn(`${name}: the bubble "${str}" leaves the top (y ${Math.round(y)})`);
    for (const [bx, by, bbw, bbh, t] of [...bubbles]) if (x < bx + bbw && x + bw > bx && y < by + bbh && y + bh > by) warn(`${name}: the bubble "${str}" overlaps "${t}"`);
    for (const [hx, hy, r] of heads) if (hx + r > x + 1 && hx - r < x + bw - 1 && hy + r > y + 1 && hy - r < y + bh - 1) warn(`${name}: the bubble "${str}" covers a head at ${Math.round(hx)},${Math.round(hy)}`);
    bubbles.push([x, y, bw, bh, str]);
    put(`<rect class="f-${o.fill ?? 'w'} l" x="${n1(x)}" y="${n1(y)}" width="${n1(bw)}" height="${n1(bh)}" rx="9"/>`);
    if (to) { const tx = Math.min(Math.max(to[0], x + 14), x + bw - 14), by = to[1] > y ? y + bh : y; put(`<path class="f-${o.fill ?? 'w'} l" d="M${P(tx - 5, by - .6)}L${P(to[0], to[1])}L${P(tx + 5, by - .6)}"/><path class="cut-${o.fill ?? 'w'}" d="M${P(tx - 3.8, by)}L${P(tx + 3.8, by)}"/>`); }
    text(x + bw / 2, y + 5.5 + size * .92, str, { size, mono: o.mono, c: o.tc, free: true });
    return { x, y, w: bw, h: bh };
  };

  // ---- the figures ----
  const arm = (sx, sy, hx, hy, bend, k) => { // two straight bones with a bent elbow
    const L = 23 * k, dx = hx - sx, dy = hy - sy, d = Math.min(Math.hypot(dx, dy), 2 * L - .5) || 1, g = Math.atan2(dy, dx), hh = Math.sqrt(Math.max(0, L * L - d * d / 4));
    const ex = sx + Math.cos(g) * d / 2 - Math.sin(g) * hh * bend, ey = sy + Math.sin(g) * d / 2 + Math.cos(g) * hh * bend, X = sx + Math.cos(g) * d, Y = sy + Math.sin(g) * d;
    path(`M${P(sx, sy)}L${P(ex, ey)}L${P(X, Y)}`); return [X, Y];
  };
  // hand targets for facing right, from the shoulder: [far x, y, bend], [near x, y, bend]
  const poses = {
    stand: [[-11, 38, 1], [11, 38, -1]], point: [[-11, 38, 1], [40, -6, -1]], up: [[-11, 38, 1], [30, -33, -1]], hold: [[26, 15, -1], [30, 10, -1]], give: [[-12, 37, 1], [38, 8, -1]],
    think: [[-11, 38, 1], [20, -7, -1]], shrug: [[-31, 2, 1], [31, 2, -1]], cheer: [[-31, -31, -1], [31, -31, 1]], stop: [[-11, 38, 1], [33, -16, -1]], hips: [[-6, 27, 1], [6, 27, -1]],
    carry: [[-27, -38, -1], [27, -38, 1]], read: [[17, 13, -1], [24, 11, -1]], wave: [[-11, 38, 1], [33, -28, 1]], pull: [[30, 12, -1], [35, 8, -1]], back: [[-11, 38, 1], [-36, 8, 1]], both: [[-36, 8, 1], [36, 8, -1]], cross: [[13, 14, -1], [-13, 14, 1]],
  };
  const person = (x, y, o = {}) => {
    const c = cast[o.who ?? 'ravi']; if (!c) throw new Error('nobody in the cast is called ' + o.who);
    if (o.pose && !poses[o.pose]) throw new Error('unknown pose ' + o.pose);
    const k = (o.k ?? 1) * (c.k ?? 1), f = o.look === 'l' ? -1 : 1, front = !o.look || o.look === 'f', lift = o.up ?? 0;
    const hipY = y - 40 * k - lift, neckY = y - 80 * k - lift, shY = neckY + 6 * k, R = 20 * k, hx = x + (front ? 0 : 1.5 * f * k), hy = neckY - R + 1;
    const pose = poses[o.pose ?? 'stand'];
    // legs
    const walk = o.walk ? 13 : o.run ? 19 : 7, ly = y - 3 * k - lift, foot = (fx, fy) => put(`<ellipse class="d-k" cx="${n1(fx + (front ? (fx < x ? -2.5 : 2.5) : 3 * f) * k)}" cy="${n1(fy + 1)}" rx="${n1(6 * k)}" ry="${n1(3.2 * k)}"/>`);
    const legs = () => { if (o.run) { path(`M${P(x, hipY)}L${P(x + f * 11 * k, y - 22 * k - lift)}L${P(x + f * 17 * k, ly)}`); foot(x + f * 17 * k, ly); path(`M${P(x, hipY)}L${P(x - f * 9 * k, y - 20 * k - lift)}L${P(x - f * 21 * k, y - 15 * k - lift)}`); foot(x - f * 21 * k, y - 15 * k - lift); }
      else for (const s of [-1, 1]) { line(x, hipY, x + s * walk * k, ly); foot(x + s * walk * k, ly); } };
    if (o.sit) { path(`M${P(x, hipY)}L${P(x + f * 22 * k, hipY)}L${P(x + f * 22 * k, ly)}`); foot(x + f * 22 * k, ly); } else legs();
    if (c.dress && !o.sit) path(`M${P(x - 2.5 * k, neckY + 3 * k)}L${P(x - 17 * k, hipY + 13 * k)}L${P(x + 17 * k, hipY + 13 * k)}L${P(x + 2.5 * k, neckY + 3 * k)}Z`, { fill: o.wear ?? c.dress }); else line(x, neckY, x, hipY);
    line(x, neckY - 2, x, neckY + 6 * k);
    if (c.tie) path(`M${P(x, neckY + 4 * k)}L${P(x - 4 * k, neckY + 24 * k)}L${P(x, neckY + 29 * k)}L${P(x + 4 * k, neckY + 24 * k)}Z`, { fill: c.tie, sw: 1.6 });
    const hand = ([a, b, bend]) => arm(x, shY, x + (front && a < 0 ? a : a * f) * k, shY + b * k, bend * (front ? 1 : f), k);
    const h1 = o.hl ? arm(x, shY, o.hl[0], o.hl[1], o.hl[2] ?? 1, k) : hand(pose[0]), h2 = o.hr ? arm(x, shY, o.hr[0], o.hr[1], o.hr[2] ?? -1, k) : hand(pose[1]);
    for (const p of [h1, h2]) ring(p[0], p[1], n1(3.6 * k), n1(3.6 * k), { sw: 1.8 });
    if (c.scarf) path(`M${P(x - 7 * k, neckY + 1)}Q${P(x, neckY + 8 * k, x + 7 * k, neckY + 1)}L${P(x + 6 * k, neckY + 6 * k)}Q${P(x, neckY + 12 * k, x - 6 * k, neckY + 6 * k)}Z M${P(x - 4 * k, neckY + 8 * k)}L${P(x - 8 * k, neckY + 22 * k)}L${P(x - 2 * k, neckY + 22 * k)}L${P(x, neckY + 9 * k)}`, { fill: c.scarf, sw: 1.6 });
    // head: hair behind, face, hair in front
    const hp = (a, b) => P(hx + a * k * f, hy + b * k);
    if (c.hair === 'long') path(`M${hp(8, -20)}C${hp(-22, -30)} ${hp(-30, 0)} ${hp(-23, 34)}L${hp(-13, 30)}C${hp(-10, 24)} ${hp(-12, 12)} ${hp(-14, 6)}`, { fill: 'k' });
    if (c.hair === 'pony') path(`M${hp(-15, -12)}C${hp(-34, -14)} ${hp(-36, 8)} ${hp(-29, 20)}C${hp(-25, 10)} ${hp(-24, 0)} ${hp(-16, -4)}Z`, { fill: 'k' });
    if (c.hair === 'bun') ring(hx - 10 * k * f, hy - 22 * k, n1(8 * k), n1(8 * k), { fill: 'k' });
    if (c.hair === 'bob') path(`M${hp(16, -14)}C${hp(6, -30)} ${hp(-26, -28)} ${hp(-25, 10)}L${hp(-14, 13)}Z`, { fill: 'k' });
    ring(hx, hy, n1(R), n1(R), { fill: o.head ?? 'p' });
    heads.push([hx, hy, R]);
    if (c.hair === 'spikes') for (const [a, b, d, e] of [[-13, -15, -17, -24], [-7, -18.5, -9, -29], [0, -20, 1, -31], [7, -18.5, 11, -28]]) path(`M${hp(a, b)}L${hp(d, e)}`);
    if (c.hair === 'tuft') path(`M${hp(-2, -20)}C${hp(-6, -30)} ${hp(6, -34)} ${hp(6, -26)}`);
    if (c.hair === 'curls') path(`M${hp(-19, -5)}C${hp(-27, -12)} ${hp(-22, -22)} ${hp(-14, -19)}C${hp(-14, -29)} ${hp(-2, -30)} ${hp(1, -23)}C${hp(7, -30)} ${hp(18, -24)} ${hp(14, -15)}C${hp(6, -11)} ${hp(-10, -14)} ${hp(-19, -5)}Z`, { fill: 'k' });
    if (c.hair === 'side') path(`M${hp(-19, -6)}C${hp(-20, -24)} ${hp(10, -29)} ${hp(18, -8)}C${hp(8, -12)} ${hp(-4, -17)} ${hp(-7, -17)}C${hp(-9, -12)} ${hp(-14, -8)} ${hp(-19, -6)}Z`, { fill: 'k' });
    if (['long', 'bun', 'bob', 'pony'].includes(c.hair)) path(`M${hp(-19, -4)}C${hp(-20, -25)} ${hp(14, -28)} ${hp(19, -7)}C${hp(9, -9)} ${hp(1, -13)} ${hp(-2, -17)}C${hp(-6, -10)} ${hp(-12, -6)} ${hp(-19, -4)}Z`, { fill: 'k' });
    if (c.cap) { path(`M${hp(-19, -7)}C${hp(-19, -27)} ${hp(17, -29)} ${hp(18, -8)}Z`, { fill: c.cap }); path(`M${hp(14, -8)}C${hp(20, -12)} ${hp(30, -10)} ${hp(32, -5)}C${hp(26, -7)} ${hp(20, -7)} ${hp(12, -7)}Z`, { fill: c.cap }); }
    // face
    const e1 = front ? -7 : 2, e2 = front ? 7 : 12, ey = -1, mood = o.mood ?? 'calm', mx = front ? 0 : 8, my = 9;
    const eye = a => mood === 'asleep' ? path(`M${hp(a - 3, ey)}Q${hp(a, ey + 3.4)} ${hp(a + 3, ey)}`, { sw: 1.8 }) : mood === 'dizzy' ? path(`M${hp(a - 2.6, ey - 2.6)}L${hp(a + 2.6, ey + 2.6)}M${hp(a + 2.6, ey - 2.6)}L${hp(a - 2.6, ey + 2.6)}`, { sw: 1.7 }) : put(`<ellipse class="d-k" cx="${n1(hx + a * k * f)}" cy="${n1(hy + ey * k)}" rx="${n1(2 * k)}" ry="${n1((mood === 'oh' ? 3.6 : 2.9) * k)}"/>`);
    eye(e1); eye(e2);
    if (c.glasses) { for (const a of [e1, e2]) put(`<circle class="l" fill="none" cx="${n1(hx + a * k * f)}" cy="${n1(hy + ey * k)}" r="${n1(5 * k)}" stroke-width="1.5"/>`); path(`M${hp(e1 + 5, ey)}L${hp(e2 - 5, ey)}`, { sw: 1.5 }); }
    if (mood === 'angry') path(`M${hp(e1 - 4, -8)}L${hp(e1 + 3, -5)}M${hp(e2 + 4, -8)}L${hp(e2 - 3, -5)}`, { sw: 1.9 });
    if (mood === 'sad' || mood === 'worried') path(`M${hp(e1 - 3, -6)}L${hp(e1 + 3, -8.5)}M${hp(e2 + 3, -6)}L${hp(e2 - 3, -8.5)}`, { sw: 1.7 });
    if (mood === 'think') path(`M${hp(e2 - 3, -8)}L${hp(e2 + 3, -9)}`, { sw: 1.8 });
    const m = { calm: `M${hp(mx - 4, my)}L${hp(mx + 4, my)}`, happy: `M${hp(mx - 6, my - 2)}Q${hp(mx, my + 6)} ${hp(mx + 6, my - 2)}`, sad: `M${hp(mx - 5, my + 3)}Q${hp(mx, my - 3)} ${hp(mx + 5, my + 3)}`, worried: `M${hp(mx - 5, my + 1)}Q${hp(mx - 2, my - 2)} ${hp(mx, my + 1)}Q${hp(mx + 2, my + 4)} ${hp(mx + 5, my + 1)}`, angry: `M${hp(mx - 5, my + 2)}L${hp(mx + 5, my + 2)}`, think: `M${hp(mx - 3, my + 1)}L${hp(mx + 4, my - 1)}`, asleep: `M${hp(mx - 3, my)}L${hp(mx + 3, my)}`, dizzy: `M${hp(mx - 5, my + 2)}Q${hp(mx - 2, my - 2)} ${hp(mx, my + 2)}Q${hp(mx + 2, my + 5)} ${hp(mx + 5, my + 1)}` }[mood];
    if (mood === 'oh') put(`<ellipse class="d-k" cx="${n1(hx + mx * k * f)}" cy="${n1(hy + (my + 1) * k)}" rx="${n1(2.8 * k)}" ry="${n1(3.6 * k)}"/>`); else if (m) path(m, { sw: 1.9 }); else throw new Error('unknown mood ' + mood);
    if (mood === 'asleep') text(hx + 24 * k + 12, hy - 21 * k, 'z z', { size: 13 });
    if (o.tag) tag(x, y + 12, o.tag, { ...(o.tagc ? { fill: o.tagc } : {}) });
    if (o.label) text(x, y + 18, o.label, { size: o.size ?? 14 });
    if (hx - R < 0 || hx + R > w || hy - R - 2 < 0) warn(`${name}: ${o.who} stands partly outside`);
    const top = hy - R - (c.hair || c.cap ? 11 * k : 0);
    if (o.say) { const n = String(o.say).split('\n').length, sz = o.ssize ?? 14.5, bh = n * sz * 1.24 + 11; bubble(o.sx ?? hx, o.sy ?? top - bh - 8, o.say, [hx + (front ? 0 : 4 * f), top - (c.hair === 'spikes' ? 1 : 0)], { size: sz, mono: o.smono, fill: o.sfill }); }
    return { hl: h1, hr: h2, head: [hx, hy], top: [hx, top], neck: [x, shY], x, y };
  };

  // ---- props ----
  // something small in a hand; pass the figure (its near hand is used) or a point
  const held = (p, str, o = {}) => { const [hx, hy] = Array.isArray(p) ? p : o.hand === 'l' ? p.hl : p.hr, size = o.size ?? 14, L = String(str).split('\n'), mono = o.mono ?? true, bw = o.w ?? Math.max(24, Math.max(...L.map(l => textWidth(l, size, mono))) + 13), bh = o.h ?? L.length * size * 1.2 + 9; return box(hx - bw / 2 + (o.dx ?? 0), hy - bh / 2 + (o.dy ?? 0), bw, bh, str, { fill: 'y', ...o, size, mono }); };
  // a name tag in code letters: the names of Python
  const tag = (x, y, str, o = {}) => { const size = o.size ?? 13.5, tw = textWidth(str, size, true) + 16, bh = size + 9; put(`<path class="f-${o.fill ?? 'y'} l" stroke-width="1.8" d="M${P(x - tw / 2 - 5, y)}L${P(x - tw / 2 + 2, y - bh / 2)}H${n1(x + tw / 2)}V${n1(y + bh / 2)}H${n1(x - tw / 2 + 2)}Z"/>`); dot(x - tw / 2 + 2.5, y, 1.6); text(x + 1.5, y + size * .34, str, { size, mono: true, free: true }); return { l: [x - tw / 2 - 5, y], r: [x + tw / 2, y], t: [x, y - bh / 2], b: [x, y + bh / 2], w: tw + 5 }; };
  const sign = (x, y, str, o = {}) => { const size = o.size ?? 14, L = String(str).split('\n'), bw = o.w ?? Math.max(...L.map(l => textWidth(l, size, o.mono))) + 16, bh = L.length * size * 1.24 + 9, H = o.h ?? 62; line(x, y, x, y - H + 2); return box(x - bw / 2, y - H - bh + 4, bw, bh, str, { fill: 'w', ...o, size }); };
  const paper = (x, y, bw, bh, lines = 4, o = {}) => { path(`M${P(x, y)}H${n1(x + bw - 9)}L${P(x + bw, y + 9)}V${n1(y + bh)}H${n1(x)}Z`, { fill: o.fill ?? 'w' }); path(`M${P(x + bw - 9, y)}V${n1(y + 9)}H${n1(x + bw)}`, { sw: 1.6 });
    if (typeof lines === 'number') for (let i = 0; i < lines; i++) line(x + 7, y + 16 + i * (bh - 22) / Math.max(1, lines - .4), x + bw - (i % 2 ? 16 : 9), y + 16 + i * (bh - 22) / Math.max(1, lines - .4), { c: 'dim', sw: 1.6 });
    else { const size = o.size ?? 12.5; String(lines).split('\n').forEach((l, i) => { if (o.hl === i + 1) put(`<rect class="f-y" x="${n1(x + 2)}" y="${n1(y + 10 + i * size * 1.5)}" width="${n1(bw - 4)}" height="${n1(size * 1.45)}"/>`); if (textWidth(l, size, true) > bw - 12) warn(`${name}: "${l}" is too wide for its sheet of paper (${bw})`); text(x + 8, y + 10 + size + i * size * 1.5, l, { size, mono: true, anchor: 'start', free: true }); }); }
    return { x, y, w: bw, h: bh, l: [x, y + bh / 2], r: [x + bw, y + bh / 2], t: [x + bw / 2, y], b: [x + bw / 2, y + bh] }; };
  const table = (x, y, tw, o = {}) => { const th = o.h ?? 34; put(`<rect class="f-${o.fill ?? 'w'} l" x="${n1(x)}" y="${n1(y - th)}" width="${tw}" height="6" rx="2"/>`); line(x + 9, y - th + 6, x + 9, y); line(x + tw - 9, y - th + 6, x + tw - 9, y); return y - th; };
  const cells = (x, y, items, o = {}) => { const cw = o.cw ?? 34, ch = o.h ?? 30; items.forEach((it, i) => { const [v, fl] = Array.isArray(it) ? it : [it]; put(`<rect class="f-${v === null ? 'n' : fl ?? o.fill ?? 'w'} l" x="${n1(x + i * cw)}" y="${n1(y)}" width="${cw}" height="${ch}"${v === null ? ' stroke-dasharray="4 4"' : ''}/>`); if (v !== null) centre(x + i * cw, y, cw, ch, v, { mono: o.mono ?? true, size: o.size ?? 14 }); if (o.idx) text(x + i * cw + cw / 2, y + ch + 14, String(o.idx === 'neg' ? i - items.length : i), { size: 12, mono: true, c: 'soft', free: true }); });
    if (x < 0 || x + cw * items.length > w) warn(`${name}: the row of cells leaves the picture`);
    boxes.push([x, y, cw * items.length, ch]); return { x, y, w: cw * items.length, h: ch, at: i => [x + i * cw + cw / 2, y], below: i => [x + i * cw + cw / 2, y + ch], l: [x, y + ch / 2], r: [x + cw * items.length, y + ch / 2] }; };
  const cross = (x, y, s = 9) => path(`M${P(x - s, y - s)}L${P(x + s, y + s)}M${P(x + s, y - s)}L${P(x - s, y + s)}`, { c: 'r', sw: 3.4 });
  const tick = (x, y, s = 9) => path(`M${P(x - s, y)}L${P(x - s * .2, y + s * .75)}L${P(x + s, y - s * .8)}`, { c: 'g', sw: 3.4 });
  const crate = (x, y, bw, bh, label, o = {}) => { path(`M${P(x, y)}L${P(x - 9, y - 9)}M${P(x + bw, y)}L${P(x + bw + 9, y - 9)}`); return box(x, y, bw, bh, label, { r: 2, ...o }); }; // an open box
  const door = (x, y, o = {}) => { const dw = o.w ?? 44, dh = o.h ?? 92; put(`<rect class="f-${o.fill ?? 'w'} l" x="${n1(x - dw / 2)}" y="${n1(y - dh)}" width="${dw}" height="${dh}"/>`); if (o.open) path(`M${P(x - dw / 2, y - dh)}L${P(x - dw / 2 - 17, y - dh + 11)}V${n1(y + 7)}L${P(x - dw / 2, y)}Z`, { fill: 'p' }); else dot(x + dw / 2 - 8, y - dh / 2, 2.6); if (o.label) text(x, y - dh - 7, o.label, { size: o.size ?? 14, mono: o.mono }); };
  const clock = (x, y, r = 16, a = -60, b = 30) => { ring(x, y, r, r, { fill: 'w' }); for (const [g, l] of [[a, .72], [b, .5]]) line(x, y, x + Math.cos(g * Math.PI / 180) * r * l, y + Math.sin(g * Math.PI / 180) * r * l); };
  const lock = (x, y, k = 1, o = {}) => { path(`M${P(x - 7 * k, y - 8 * k)}V${n1(y - 14 * k)}A${P(7 * k, 7 * k)} 0 0 1 ${P(x + 7 * k, y - (o.open ? 18 : 14) * k)}${o.open ? '' : `V${n1(y - 8 * k)}`}`); put(`<rect class="f-${o.fill ?? 'y'} l" x="${n1(x - 11 * k)}" y="${n1(y - 8 * k)}" width="${n1(22 * k)}" height="${n1(17 * k)}" rx="2.5"/>`); dot(x, y, 2 * k); };
  const key = (x, y, k = 1, o = {}) => { ring(x, y, 6 * k, 6 * k, { fill: o.fill ?? 'y' }); path(`M${P(x + 6 * k, y)}H${n1(x + 24 * k)}M${P(x + 18 * k, y)}V${n1(y + 6 * k)}M${P(x + 23 * k, y)}V${n1(y + 6 * k)}`); };
  const laptop = (x, y, str, o = {}) => { const bw = o.w ?? 66, bh = o.h ?? 42; const b = box(x - bw / 2, y - bh - 5, bw, bh, str, { fill: o.fill ?? 'w', mono: true, size: 12, ...o }); path(`M${P(x - bw / 2 - 8, y)}H${n1(x + bw / 2 + 8)}L${P(x + bw / 2, y - 5)}H${n1(x - bw / 2)}Z`, { fill: 'k' }); return b; };
  // a machine with a way in on the left and a way out on the right
  const machine = (x, y, bw, bh, str, o = {}) => { path(`M${P(x, y + bh * .3)}L${P(x - 13, y + bh * .18)}V${n1(y + bh * .82)}L${P(x, y + bh * .7)}M${P(x + bw, y + bh * .3)}L${P(x + bw + 13, y + bh * .18)}V${n1(y + bh * .82)}L${P(x + bw, y + bh * .7)}`); return { ...box(x, y, bw, bh, str, { fill: 'b', mono: true, ...o }), in: [x - 16, y + bh / 2], out: [x + bw + 16, y + bh / 2] }; };
  const cloud = (x, y, bw, bh, str, o = {}) => { path(`M${P(x + bw * .2, y + bh)}C${P(x - bw * .06, y + bh)} ${P(x - bw * .04, y + bh * .45)} ${P(x + bw * .17, y + bh * .45)}C${P(x + bw * .14, y - bh * .05)} ${P(x + bw * .52, y - bh * .12)} ${P(x + bw * .58, y + bh * .22)}C${P(x + bw * .8, y + bh * .04)} ${P(x + bw * 1.02, y + bh * .3)} ${P(x + bw * .87, y + bh * .52)}C${P(x + bw * 1.05, y + bh * .62)} ${P(x + bw * .98, y + bh)} ${P(x + bw * .8, y + bh)}Z`, { fill: o.fill ?? 'w' }); if (str) text(x + bw * .5, y + bh * .72, str, { size: 14, ...o, free: true }); };
  const thought = (x, y, bw, bh, str, from, o = {}) => { cloud(x, y, bw, bh, str, o); if (from) for (const [t, r] of [[.3, 3.4], [.62, 2.4], [.9, 1.6]]) ring(x + bw / 2 + (from[0] - x - bw / 2) * t, y + bh + 2 + (from[1] - y - bh) * t, r, r, { fill: 'w', sw: 1.6 }); };
  const bin = (x, y, o = {}) => { path(`M${P(x - 15, y - 34)}L${P(x - 11, y)}H${n1(x + 11)}L${P(x + 15, y - 34)}Z`, { fill: 'w' }); line(x - 19, y - 34, x + 19, y - 34); line(x - 4, y - 27, x - 3, y - 7, { sw: 1.5 }); line(x + 5, y - 27, x + 4, y - 7, { sw: 1.5 }); if (o.label) text(x, y + 16, o.label, { size: 13 }); };
  const steps = (x, y, n, sw, sh, o = {}) => { let d = `M${P(x, y)}`; for (let i = 0; i < n; i++) d += `V${n1(y - (i + 1) * sh)}H${n1(x + (i + 1) * sw)}`; path(d + `V${n1(y)}Z`, { fill: o.fill ?? 'w' }); return i => [x + (i + .5) * sw, y - (i + 1) * sh]; };
  const belt = (x, y, bw) => { put(`<rect class="f-w l" x="${n1(x)}" y="${n1(y)}" width="${bw}" height="13" rx="6.5"/>`); for (let i = x + 10; i < x + bw - 6; i += 20) dot(i, y + 6.5, 2); };
  const cabinet = (x, y, rows, o = {}) => { const bw = o.w ?? 84, rh = o.rh ?? 25; rows.forEach((r, i) => { const [t, fl] = Array.isArray(r) ? r : [r]; put(`<rect class="f-${fl ?? 'w'} l" x="${n1(x)}" y="${n1(y + i * rh)}" width="${bw}" height="${rh}"/>`); text(x + 8, y + i * rh + rh / 2 + 4.5, t, { size: o.size ?? 12.5, mono: o.mono ?? true, anchor: 'start', free: true }); if (textWidth(t, o.size ?? 12.5, o.mono ?? true) > bw - 12) warn(`${name}: "${t}" is too wide for its drawer (${bw})`); }); boxes.push([x, y, bw, rh * rows.length]); if (y + rh * rows.length > h) warn(`${name}: the cabinet leaves the picture`); return { at: i => [x + bw, y + i * rh + rh / 2], l: i => [x, y + i * rh + rh / 2], w: bw, h: rh * rows.length }; };
  const spark = (x, y, r = 11, c = 'r') => { for (let i = 0; i < 8; i++) { const g = i * Math.PI / 4; line(x + Math.cos(g) * r * .5, y + Math.sin(g) * r * .5, x + Math.cos(g) * r, y + Math.sin(g) * r, { c, sw: 2.4 }); } };

  const gear = (x, y, r = 24, o = {}) => { const n = 8; let d = ''; for (let i = 0; i < n * 4; i++) { const g = (i - .5) * Math.PI / (n * 2), q = i % 4 < 2 ? r : r * .78; d += (i ? 'L' : 'M') + P(x + Math.cos(g) * q, y + Math.sin(g) * q); } path(d + 'Z', { fill: o.fill ?? 's' }); ring(x, y, n1(r * .3), n1(r * .3), { fill: 'p' }); };
  const glass = (x, y, r = 14) => { put(`<circle class="l" fill="#ffffff" fill-opacity=".55" cx="${n1(x)}" cy="${n1(y)}" r="${r}"/>`); line(x + r * .7, y + r * .7, x + r * 1.75, y + r * 1.75, { sw: 4 }); };
  const api = { gear, glass, person, held, box, text, arrow, string, line, path, dot, ring, bubble, ground, tag, sign, paper, table, cells, cross, tick, crate, door, clock, lock, key, laptop, machine, cloud, thought, bin, steps, belt, cabinet, spark, w, h };
  try { if (typeof code === 'function') code(api); else new Function(...Object.keys(api), code)(...Object.values(api)); } catch (e) { warn(`${name}: ${e.message}`); }
  return `<svg class="scene" viewBox="0 0 ${w} ${h}" style="--w:${w}" role="img" aria-label="${esc(alt)}" xmlns="http://www.w3.org/2000/svg">${out.join('')}</svg>`;
}
