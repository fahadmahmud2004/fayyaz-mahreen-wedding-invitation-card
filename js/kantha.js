// Kantha engine: woven cotton, running stitches, satin-stitch lettering & motifs, a needle with a living thread.

export const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
export function shade(h, k) { // k>0 lighten, k<0 darken
  const [r, g, b] = hexRgb(h);
  const f = c => Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

/* ---------------- fabric ---------------- */
// A neutral, light woven-cotton tile with kantha quilting ripples. Used with 'multiply' over any colour.
export function makeWeaveTile(units = 240, ppu = 3) {
  const S = units * ppu, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d');
  x.fillStyle = '#fbf8f1'; x.fillRect(0, 0, S, S);
  const step = 1.25 * ppu;
  for (let y = 0; y < S; y += step) { // weft
    const v = 236 + Math.random() * 14;
    x.fillStyle = `rgba(${v - 18},${v - 24},${v - 36},.55)`; x.fillRect(0, y, S, step * .48);
    if (Math.random() < .06) { x.fillStyle = 'rgba(150,130,100,.10)'; x.fillRect(rnd(0, S), y, rnd(20, 120), step * .5); } // slubs
  }
  for (let xx = 0; xx < S; xx += step) { // warp
    x.fillStyle = `rgba(120,100,70,${.05 + Math.random() * .06})`; x.fillRect(xx, 0, step * .42, S);
  }
  // kantha quilting: rows of tiny running stitches that ripple
  const rows = 17, gap = S / rows;
  x.lineCap = 'round';
  for (let r = 0; r < rows; r++) {
    const y0 = r * gap + gap / 2, ph = r % 2 ? Math.PI : 0;
    for (let s = 0; s < S; s += 4.6 * ppu) {
      const y1 = y0 + Math.sin(s / S * Math.PI * 4 + ph) * 3 * ppu, y2 = y0 + Math.sin((s + 2.8 * ppu) / S * Math.PI * 4 + ph) * 3 * ppu;
      x.strokeStyle = 'rgba(90,70,45,.16)'; x.lineWidth = ppu * 1.1;
      x.beginPath(); x.moveTo(s + ppu * .5, y1 + ppu * .7); x.lineTo(s + 2.8 * ppu + ppu * .5, y2 + ppu * .7); x.stroke();
      x.strokeStyle = 'rgba(255,253,246,.9)'; x.lineWidth = ppu * .95;
      x.beginPath(); x.moveTo(s, y1); x.lineTo(s + 2.8 * ppu, y2); x.stroke();
    }
  }
  return { canvas: c, ppu };
}
export function makeMottle(size = 512) { // low-frequency staining / age
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, size, size);
  for (let i = 0; i < 70; i++) {
    const r = rnd(30, 160), px = rnd(0, size), py = rnd(0, size), g = x.createRadialGradient(px, py, 0, px, py, r);
    const a = rnd(.03, .09); g.addColorStop(0, `rgba(160,120,70,${a})`); g.addColorStop(1, 'rgba(160,120,70,0)');
    x.fillStyle = g;
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) { x.save(); x.translate(ox, oy); x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); x.restore(); }
  }
  return c;
}

/* ---------------- geometry helpers ---------------- */
export function catmull(pts, seg = 14) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    for (let j = 0; j < seg; j++) {
      const t = j / seg, t2 = t * t, t3 = t2 * t;
      out.push([
        .5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        .5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
    }
  }
  out.push(pts[pts.length - 1]); return out;
}
export function archPts(L, R, T, B, startBottomLeft = true) {
  const r = (R - L) / 2, cx = (L + R) / 2, cy = T + r, pts = [[L, B], [L, cy]];
  for (let i = 0; i <= 40; i++) { const a = Math.PI + Math.PI * i / 40; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  pts.push([R, cy], [R, B], [L, B]);
  return startBottomLeft ? pts : pts.reverse();
}
export function roundRectPts(cx, cy, w, h, r) {
  const pts = [], L = cx - w / 2, T = cy - h / 2;
  const corner = (x, y, a0) => { for (let i = 0; i <= 8; i++) { const a = a0 + Math.PI / 2 * i / 8; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } };
  pts.push([cx, T]);
  corner(L + w - r, T + r, -Math.PI / 2); corner(L + w - r, T + h - r, 0); corner(L + r, T + h - r, Math.PI / 2); corner(L + r, T + r, Math.PI);
  pts.push([cx, T]); return pts;
}
export function wavePts(x0, x1, y, amp, len, ph = 0) {
  const pts = []; for (let x = x0; x <= x1; x += 6) pts.push([x, y + Math.sin((x / len) * Math.PI * 2 + ph) * amp]); return pts;
}

/* ---------------- running stitch path ---------------- */
export class StitchPath {
  constructor(pts, o = {}) {
    this.color = o.color || '#a3242c'; this.w = o.width || 3.2; this.len = o.len || 10; this.gap = o.gap || 6;
    this.range = o.range || [0, 1]; this.needle = !!o.needle; this.alpha = o.alpha ?? 1; this.f = 0; this.name = o.name; this.follow = o.follow || 0;
    this.hi = shade(this.color, .55); this.dk = shade(this.color, -.35);
    // walk the polyline
    const seg = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
    this.pts = pts; this.seg = seg; this.total = tot;
    const at = s => { let i = 0; while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
      const k = seg[i] ? clamp(s / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
    this.at = at;
    const st = [];
    for (let s = 0; s < tot; s += this.len + this.gap) {
      const e = Math.min(tot, s + this.len * rnd(.88, 1.1)); const a = at(s), b = at(e);
      st.push([a[0] + rnd(-.4, .4), a[1] + rnd(-.4, .4), b[0] + rnd(-.4, .4), b[1] + rnd(-.4, .4), s, e]);
    }
    this.st = st;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    pts.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
    this.box = [x0 - 10, y0 - 10, x1 + 10, y1 + 10];
  }
  setProgress(t) { const [a, b] = this.range; this.f = clamp((t - a) / (b - a)); return this.f; }
  head() { // where the needle is: position + direction + phase inside the current stitch
    const s = this.f * this.total, p = this.at(s), q = this.at(Math.min(this.total, s + 4)), p0 = this.at(Math.max(0, s - 4));
    const cyc = (s % (this.len + this.gap)) / (this.len + this.gap);
    return { x: p[0], y: p[1], a: Math.atan2(q[1] - p0[1], q[0] - p0[0]), phase: cyc, under: cyc > this.len / (this.len + this.gap) };
  }
  tail() { // end point of the last laid stitch
    const s = this.f * this.total; let last = null;
    for (const t of this.st) { if (t[4] > s) break; last = t; }
    if (!last) return this.at(0);
    return s >= last[5] ? [last[2], last[3]] : this.at(s);
  }
  draw(ctx, view, zoom) {
    if (this.f <= 0) return;
    const [x0, y0, x1, y1] = this.box;
    if (x1 < view[0] || x0 > view[2] || y1 < view[1] || y0 > view[3]) return;
    const s = this.f * this.total, w = this.w, sw = w * zoom, lod = sw > 1.6;
    const vis = [];
    for (const t of this.st) {
      if (t[4] >= s) break;
      if (t[5] <= s) vis.push(t);
      else { const k = (s - t[4]) / (t[5] - t[4]); vis.push([t[0], t[1], t[0] + (t[2] - t[0]) * k, t[1] + (t[3] - t[1]) * k]); }
    }
    if (!vis.length) return;
    ctx.save(); ctx.globalAlpha = this.alpha; ctx.lineCap = 'round';
    const batch = (style, width, dx, dy, shrink = 0, perp = 0) => {
      ctx.strokeStyle = style; ctx.lineWidth = width; ctx.beginPath();
      for (const t of vis) {
        let ax = t[0], ay = t[1], bx = t[2], by = t[3];
        const L = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / L, uy = (by - ay) / L;
        if (shrink) { ax += ux * L * shrink; ay += uy * L * shrink; bx -= ux * L * shrink; by -= uy * L * shrink; }
        const px = -uy * perp, py = ux * perp;
        ctx.moveTo(ax + dx + px, ay + dy + py); ctx.lineTo(bx + dx + px, by + dy + py);
      }
      ctx.stroke();
    };
    if (lod) { // needle holes
      ctx.fillStyle = 'rgba(70,45,20,.28)'; ctx.beginPath();
      for (const t of vis) { ctx.moveTo(t[0] + w * .5, t[1]); ctx.arc(t[0], t[1], w * .5, 0, 7); ctx.moveTo(t[2] + w * .5, t[3]); ctx.arc(t[2], t[3], w * .5, 0, 7); }
      ctx.fill();
    }
    batch('rgba(60,35,12,.30)', w * 1.15, w * .35, w * .55);
    batch(this.color, w, 0, 0);
    if (lod) {
      batch(this.dk, w * .45, 0, 0, .12, w * .26);
      batch(this.hi, w * .32, 0, 0, .2, -w * .2);
    }
    ctx.restore();
  }
}

/* ---------------- satin stitch (lettering & filled motifs) ---------------- */
function satinFill(w, h, color, angle, sp) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = color; x.fillRect(0, 0, w, h);
  x.save(); x.translate(w / 2, h / 2); x.rotate(angle);
  const D = Math.hypot(w, h);
  for (let i = -D; i < D; i += sp) {
    const k = rnd(-.14, .14);
    x.strokeStyle = shade(color, k); x.lineWidth = sp * .9;
    x.beginPath(); x.moveTo(i, -D); x.lineTo(i, D); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.13)'; x.lineWidth = sp * .22;
    x.beginPath(); x.moveTo(i - sp * .2, -D); x.lineTo(i - sp * .2, D); x.stroke();
    x.strokeStyle = 'rgba(0,0,0,.14)'; x.lineWidth = sp * .14;
    x.beginPath(); x.moveTo(i + sp * .42, -D); x.lineTo(i + sp * .42, D); x.stroke();
  }
  x.restore();
  const g = x.createLinearGradient(0, 0, 0, h); // silk sheen
  g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.22)');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  return c;
}
function finishSatin(mask, color, angle, RS) {
  const w = mask.width, h = mask.height;
  const fill = satinFill(w, h, color, angle, 1.15 * RS);
  const fx = fill.getContext('2d'); fx.globalCompositeOperation = 'destination-in'; fx.drawImage(mask, 0, 0);
  const out = document.createElement('canvas'); out.width = w; out.height = h; const o = out.getContext('2d');
  o.shadowColor = 'rgba(55,30,10,.5)'; o.shadowBlur = 2.6 * RS; o.shadowOffsetX = .9 * RS; o.shadowOffsetY = 1.5 * RS;
  o.drawImage(fill, 0, 0);
  o.shadowColor = 'transparent';
  // raised edge: darken where the thread turns under (mask shifted down-right shows through)
  const edge = document.createElement('canvas'); edge.width = w; edge.height = h; const e = edge.getContext('2d');
  e.drawImage(mask, 0, 0); e.globalCompositeOperation = 'destination-out'; e.drawImage(mask, -.7 * RS, -.9 * RS);
  o.globalCompositeOperation = 'source-atop'; o.globalAlpha = .45; o.filter = 'brightness(0)'; o.drawImage(edge, 0, 0); o.filter = 'none';
  o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
  return out;
}
export class SatinText {
  // wrap: long text breaks onto new lines at word boundaries instead of shrinking or being cut
  constructor(text, { font = 'Pinyon Script', size = 90, color = '#7a1a26', x = 0, y = 0, range = [0, 1], rtl = false, maxW = 1e9, angle = -0.95, weight = '', wrap = false }) {
    const RS = 3; let px = size * RS;
    const m = document.createElement('canvas').getContext('2d');
    const f = s => `${weight} ${s}px "${font}"`;
    const widthAt = (t, p) => { m.font = f(p); return m.measureText(t).width; };
    let lines = [text];
    if (widthAt(text, px) / RS > maxW) {
      const words = text.split(/\s+/);
      if (wrap && words.length > 1) {
        px *= .88; // a wrapped name sits a touch smaller
        lines = []; let cur = '';
        for (const w of words) { const t = cur ? cur + ' ' + w : w; if (cur && widthAt(t, px) / RS > maxW) { lines.push(cur); cur = w; } else cur = t; }
        if (cur) lines.push(cur);
      }
      const widest = Math.max(...lines.map(l => widthAt(l, px)));
      if (widest / RS > maxW) px *= maxW * RS / widest;
    }
    m.font = f(px);
    const tw = Math.max(...lines.map(l => m.measureText(l).width));
    const n = lines.length, lh = px * 1.08;
    const pad = px * .35, W = Math.ceil(tw + pad * 2), H = Math.ceil(px * 1.7 + lh * (n - 1));
    const mask = document.createElement('canvas'); mask.width = W; mask.height = H;
    const mx = mask.getContext('2d'); mx.font = f(px); mx.textBaseline = 'middle'; mx.fillStyle = '#fff';
    mx.direction = rtl ? 'rtl' : 'ltr'; mx.textAlign = 'center';
    const data0 = [];
    this.lines = lines.map((ln, i) => { const yc = H / 2 + (i - (n - 1) / 2) * lh; mx.fillText(ln, W / 2, yc); return { yc }; });
    // each line's band and inked extent, so the reveal front tracks real letters line by line
    const data = mx.getImageData(0, 0, W, H).data;
    this.lines.forEach((L, i) => {
      L.y0 = i === 0 ? 0 : Math.round((this.lines[i - 1].yc + L.yc) / 2);
      L.y1 = i === n - 1 ? H : Math.round((L.yc + lh / 2));
      let l = W, r = 0;
      for (let xx = 0; xx < W; xx += 2) for (let yy = Math.max(0, Math.round(L.yc - px * .8)); yy < Math.min(H, L.yc + px * .8); yy += 3) if (data[(yy * W + xx) * 4 + 3] > 40) { l = Math.min(l, xx); r = Math.max(r, xx); break; }
      L.l = l / W; L.r = r / W;
    });
    for (let i = 0; i < n - 1; i++) this.lines[i].y1 = this.lines[i + 1].y0;
    this.ink = [Math.min(...this.lines.map(L => L.l)), Math.max(...this.lines.map(L => L.r))];
    this.img = finishSatin(mask, color, angle, RS);
    this.RS = RS; this.H = H; this.W = W;
    this.w = W / RS; this.h = H / RS; this.x = x; this.y = y; this.range = range; this.rtl = rtl; this.f = 0; this.color = color; this.size = px / RS;
  }
  setProgress(t) { const [a, b] = this.range; this.f = clamp((t - a) / (b - a)); return this.f; }
  _line() { const n = this.lines.length, i = Math.min(n - 1, Math.floor(this.f * n)); return [i, clamp(this.f * n - i)]; }
  front(time) { // needle point at the reveal edge, darting up and down like a satin stitch
    const [i, lf] = this._line(), L = this.lines[i];
    const k = L.l + (L.r - L.l) * lf, fx = this.rtl ? 1 - k : k;
    return { x: this.x - this.w / 2 + fx * this.w, y: this.y + (L.yc - this.H / 2) / this.RS + Math.sin(time * 26) * this.size * .22, a: this.rtl ? Math.PI * 1.1 : -.3, phase: (time * 4) % 1, under: Math.sin(time * 26) < 0 };
  }
  endPoint() { const L = this.lines[this.lines.length - 1]; return [this.x - this.w / 2 + L.r * this.w, this.y + (L.yc - this.H / 2) / this.RS + this.size * .1]; }
  draw(ctx, view) {
    if (this.f <= 0) return;
    const Lx = this.x - this.w / 2, T = this.y - this.h / 2;
    if (Lx > view[2] || Lx + this.w < view[0] || T > view[3] || T + this.h < view[1]) return;
    const iw = this.img.width, n = this.lines.length, RS = this.RS;
    this.lines.forEach((L, i) => {
      const lf = this.f >= 1 ? 1 : clamp(this.f * n - i); if (lf <= 0) return;
      const k = lf >= 1 ? 1 : L.l + (L.r - L.l) * lf, bh = L.y1 - L.y0;
      if (!this.rtl) ctx.drawImage(this.img, 0, L.y0, iw * k, bh, Lx, T + L.y0 / RS, this.w * k, bh / RS);
      else ctx.drawImage(this.img, iw * (1 - k), L.y0, iw * k, bh, Lx + this.w * (1 - k), T + L.y0 / RS, this.w * k, bh / RS);
    });
  }
}
// Filled motif drawn from a path function in local units, blooming in from its centre.
export class SatinShape {
  constructor(drawFn, { w, h, color, x, y, range = [0, 1], angle = -0.9, rot = 0, outline }) {
    const RS = 3, W = Math.ceil(w * RS), H = Math.ceil(h * RS);
    const mask = document.createElement('canvas'); mask.width = W; mask.height = H;
    const mx = mask.getContext('2d'); mx.scale(RS, RS); mx.fillStyle = '#fff'; drawFn(mx, w, h);
    this.img = finishSatin(mask, color, angle, RS);
    if (outline) { const o = this.img.getContext('2d'); o.save(); o.scale(RS, RS); o.strokeStyle = outline; o.lineWidth = 1.1; o.setLineDash([3.2, 2.2]); o.globalAlpha = .9; drawFn(o, w, h, true); o.restore(); }
    Object.assign(this, { w, h, x, y, range, rot, f: 0 });
  }
  setProgress(t) { const [a, b] = this.range; this.f = clamp((t - a) / (b - a)); return this.f; }
  draw(ctx, view) {
    if (this.f <= 0) return;
    if (this.x + this.w < view[0] || this.x - this.w > view[2] || this.y + this.h < view[1] || this.y - this.h > view[3]) return;
    const e = 1 - Math.pow(1 - this.f, 3), s = .35 + .65 * e;
    ctx.save(); ctx.globalAlpha = clamp(this.f * 2.2); ctx.translate(this.x, this.y); ctx.rotate(this.rot + (1 - e) * -.5); ctx.scale(s, s);
    ctx.drawImage(this.img, -this.w / 2, -this.h / 2, this.w, this.h); ctx.restore();
  }
}

/* ---------------- the needle & its free thread ---------------- */
export class Needle {
  constructor(color = '#a3242c') {
    this.color = color; this.x = 0; this.y = 0; this.a = -.4; this.vis = 0; this.init = false;
    this.rope = Array.from({ length: 16 }, () => ({ x: 0, y: 0, px: 0, py: 0 }));
  }
  update(tx, ty, ta, anchor, phase, under, show, dt) {
    if (!show) { this.vis += (0 - this.vis) * (1 - Math.pow(1 - .15, dt)); return; }
    if (!this.init || this.vis < .04) { // (re)appear exactly where the work is
      this.x = tx; this.y = ty; this.a = ta; this.init = true;
      this.rope.forEach((p, i) => { const k = i / (this.rope.length - 1); p.x = p.px = tx + (anchor[0] - tx) * k; p.y = p.py = ty + (anchor[1] - ty) * k; });
    }
    const k = 1 - Math.pow(1 - .28, dt);
    this.x += (tx - this.x) * k; this.y += (ty - this.y) * k;
    let da = ta - this.a; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2; this.a += da * k * .7;
    this.vis += ((show ? 1 : 0) - this.vis) * (1 - Math.pow(1 - .12, dt));
    this.lift = under ? .25 : .6 + .4 * Math.sin(phase * Math.PI);
    this.anchor = anchor;
    // verlet rope from the needle's eye to where the thread enters the cloth
    const L = 74, eye = this.eye(L), r = this.rope, n = r.length;
    const dist = Math.hypot(anchor[0] - eye[0], anchor[1] - eye[1]);
    const segLen = Math.min(9, Math.max(2, (dist * 1.05 + 22) / (n - 1)));
    for (let i = 1; i < n - 1; i++) { const p = r[i], vx = (p.x - p.px) * .96, vy = (p.y - p.py) * .96; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + .55 * dt; }
    for (let it = 0; it < 14; it++) {
      r[0].x = eye[0]; r[0].y = eye[1]; r[n - 1].x = anchor[0]; r[n - 1].y = anchor[1];
      for (let i = 0; i < n - 1; i++) {
        const a = r[i], b = r[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .001, diff = (d - segLen) / d * .5;
        if (i > 0) { a.x += dx * diff; a.y += dy * diff; }
        if (i + 1 < n - 1) { b.x -= dx * diff; b.y -= dy * diff; }
      }
    }
  }
  eye(L = 74) { const s = .82 + .18 * (this.lift ?? 1); return [this.x - Math.cos(this.a) * L * s, this.y - Math.sin(this.a) * L * s]; }
  draw(ctx) { // screen space
    if (this.vis < .02) return;
    const r = this.rope;
    ctx.save(); ctx.globalAlpha = this.vis; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const path = (dx, dy) => { ctx.beginPath(); ctx.moveTo(r[0].x + dx, r[0].y + dy);
      for (let i = 1; i < r.length - 1; i++) { const mx = (r[i].x + r[i + 1].x) / 2, my = (r[i].y + r[i + 1].y) / 2; ctx.quadraticCurveTo(r[i].x + dx, r[i].y + dy, mx + dx, my + dy); }
      ctx.lineTo(r[r.length - 1].x + dx, r[r.length - 1].y + dy); };
    ctx.strokeStyle = 'rgba(40,20,5,.22)'; ctx.lineWidth = 3; path(3, 6); ctx.stroke();
    ctx.strokeStyle = this.color; ctx.lineWidth = 2.4; path(0, 0); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = .8; path(-.5, -.6); ctx.stroke();
    // needle
    const L = 74, s = .82 + .18 * this.lift, lift = this.lift;
    ctx.translate(this.x, this.y); ctx.rotate(this.a);
    ctx.save(); ctx.translate(-L * s * .5 + 4 + lift * 7, 6 + lift * 9); ctx.scale(s, 1); // shadow on the cloth
    ctx.fillStyle = `rgba(40,22,5,${.18 + .1 * (1 - lift)})`; ctx.filter = 'blur(2px)';
    ctx.beginPath(); ctx.ellipse(0, 0, L * .5, 2.4, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.scale(s, 1);
    const g = ctx.createLinearGradient(0, -2.6, 0, 2.6);
    g.addColorStop(0, '#6d7077'); g.addColorStop(.35, '#ffffff'); g.addColorStop(.6, '#b9bcc4'); g.addColorStop(1, '#4a4d55');
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(-10, -1.6, -18, -1.9); ctx.lineTo(-L + 4, -2.3); ctx.quadraticCurveTo(-L - 1, 0, -L + 4, 2.3);
    ctx.lineTo(-18, 1.9); ctx.quadraticCurveTo(-10, 1.6, 0, 0); ctx.fill();
    ctx.fillStyle = 'rgba(30,25,20,.85)'; ctx.beginPath(); ctx.ellipse(-L + 8, 0, 4, .9, 0, 0, 7); ctx.fill(); // eye
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(-L + 14, -1.2); ctx.lineTo(-12, -.9); ctx.stroke();
    ctx.restore();
  }
}
