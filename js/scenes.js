// Four small scenes that open each celebration, all scrubbed by scroll (k: 0..1, out: 0..1 while the card is laid down).
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = x => x * x * (3 - 2 * x);
const rnd = (a, b) => a + Math.random() * (b - a);
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* ================= MEHNDI: a real hand, with henna piped from a cone ================= */
// Hand: the illustrated hand the couple's family chose (back of the hand, red nails). Landmarks in its pixels (684 x 1108).
// Fingers: point just below the nail, base at the knuckle, width.
const HW = 684, HH = 1108;
const FINGERS = [[139, 332, 150, 585, 70], [219, 172, 224, 548, 80], [294, 132, 300, 528, 78], [368, 162, 380, 530, 78], [571, 500, 505, 655, 66]];
const fingerPt = (f, t, side = 0) => { const dx = f[0] - f[2], dy = f[1] - f[3], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, w = f[4] * (1 - .16 * t);
  return [f[2] + dx * t - uy * side * w, f[3] + dy * t + ux * side * w]; };
let HANDIMG = null, LAYER = null;
export function setHandImage(img) { HANDIMG = img; }

let HENNA = null;
function buildHenna() {
  const st = [], K = 1.55, arc = (cx, cy, r, a0, a1, n = 36) => { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; };
  const circ = (cx, cy, r, n) => arc(cx, cy, r, -Math.PI / 2, Math.PI * 1.5, n);
  const line = (pts, w = 1.9) => st.push({ pts, w: w * K }), dot = (x, y, r = 2.2) => st.push({ dot: [x, y, r * K] }), fill = pts => st.push({ fill: pts });
  // palm mandala
  const cx = 292, cy = 735, r = k => k * K;
  dot(cx, cy, 5); line(circ(cx, cy, r(11), 24), 2.2); line(circ(cx, cy, r(17), 30), 1.5);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, b = a + Math.PI / 12, c = a - Math.PI / 12;
    line([[cx + Math.cos(c) * r(19), cy + Math.sin(c) * r(19)], [cx + Math.cos(a) * r(38), cy + Math.sin(a) * r(38)], [cx + Math.cos(b) * r(19), cy + Math.sin(b) * r(19)]], 1.8);
    line([[cx + Math.cos(a) * r(22), cy + Math.sin(a) * r(22)], [cx + Math.cos(a) * r(33), cy + Math.sin(a) * r(33)]], 1.1); }
  line(circ(cx, cy, r(43), 48), 2);
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; dot(cx + Math.cos(a) * r(49), cy + Math.sin(a) * r(49), 1.8); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, b = a + Math.PI / 16;
    const p0 = [cx + Math.cos(a) * r(55), cy + Math.sin(a) * r(55)], p1 = [cx + Math.cos(a + Math.PI / 32) * r(74), cy + Math.sin(a + Math.PI / 32) * r(74)], p2 = [cx + Math.cos(b) * r(55), cy + Math.sin(b) * r(55)];
    line([p0, [(p0[0] + p1[0]) / 2 - Math.sin(a) * r(6), (p0[1] + p1[1]) / 2 + Math.cos(a) * r(6)], p1, [(p1[0] + p2[0]) / 2 + Math.sin(b) * r(6), (p1[1] + p2[1]) / 2 - Math.cos(b) * r(6)], p2], 1.7); }
  line(circ(cx, cy, r(80), 64), 1.6);
  // net band across the top of the palm
  line([[112, 590], [440, 575]], 2); line([[112, 622], [442, 607]], 2);
  for (let i = 0; i < 12; i++) { const x0 = 118 + i * 27; line([[x0, 590 - i * 1.25], [x0 + 25, 621 - i * 1.25]], 1.1); line([[x0 + 25, 589 - i * 1.25], [x0, 622 - i * 1.25]], 1.1); }
  // fingers: filled tips, double bands, a thin vine of leaves, dots
  FINGERS.forEach(f => {
    // the nails stay red: a fine scalloped cap just below each one instead
    const cap = []; for (let i = 0; i <= 16; i++) cap.push(fingerPt(f, .97 - Math.abs(Math.sin(i / 16 * Math.PI * 3)) * .04, -.46 + i / 16 * .92)); line(cap, 1.5);
    [.84, .88].forEach(t => line([fingerPt(f, t, -.47), fingerPt(f, t + .012, 0), fingerPt(f, t, .47)], 1.6));
    for (let i = 0; i < 5; i++) dot(...fingerPt(f, .925, -.32 + i * .16), 1.4);
    const vine = []; for (let i = 0; i <= 20; i++) vine.push(fingerPt(f, .12 + i / 20 * .54, Math.sin(i / 20 * Math.PI * 3) * .1)); line(vine, 1.4);
    for (let i = 1; i < 6; i++) { const t = .14 + i * .09, s = i % 2 ? .28 : -.28; line([fingerPt(f, t, s * .2), fingerPt(f, t + .025, s), fingerPt(f, t + .055, s * .35)], 1.3); }
    dot(...fingerPt(f, .07, 0), 1.8);
  });
  // wrist band above the bangles
  line([[150, 905], [432, 905]], 2); line([[150, 926], [432, 926]], 1.5);
  const sc = []; for (let i = 0; i <= 282; i += 2) { const xx = 150 + i; sc.push([xx, 926 + Math.abs(Math.sin(i / 282 * Math.PI * 7)) * 16]); } line(sc, 1.4);
  for (let i = 0; i < 8; i++) dot(166 + i * 36, 882, 1.8);
  // measure, including the little lift-and-travel between strokes
  let tot = 0, prev = null;
  st.forEach(s => {
    const a = s.dot ? s.dot : s.fill ? s.fill[0] : s.pts[0], b = s.dot ? s.dot : s.fill ? s.fill[s.fill.length - 1] : s.pts[s.pts.length - 1];
    s.travel = prev ? Math.min(130, Math.hypot(a[0] - prev[0], a[1] - prev[1]) * .35) : 0; tot += s.travel;
    s.len = s.dot ? 14 : s.fill ? 60 : s.pts.reduce((m, p, i) => i ? m + Math.hypot(p[0] - s.pts[i - 1][0], p[1] - s.pts[i - 1][1]) : 0, 0);
    s.at = tot; tot += s.len; s.from = prev; s.start = a; prev = b;
  });
  HENNA = { st, tot };
}

function drawCone(ctx, x, y, a, alpha, squeeze, sc) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(sc, sc); ctx.globalAlpha = alpha;
  ctx.shadowColor = 'rgba(40,20,5,.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetX = 6; ctx.shadowOffsetY = 12;
  const sq = 1 - squeeze * .06;
  const g = ctx.createLinearGradient(0, -22, 0, 22); g.addColorStop(0, '#5a2410'); g.addColorStop(.45, '#80391a'); g.addColorStop(1, '#3d1608');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-124, -22 * sq); ctx.quadraticCurveTo(-136, 0, -124, 22 * sq); ctx.closePath(); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = 'rgba(255,255,255,.32)'; ctx.beginPath(); ctx.moveTo(-8, -1); ctx.lineTo(-118, -18 * sq); ctx.lineTo(-118, -11 * sq); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = .8; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-20 * i, -3.6 * i * sq); ctx.lineTo(-20 * i - 8, 3.6 * i * sq); ctx.stroke(); }
  ctx.fillStyle = '#d8b25a'; ctx.fillRect(-100, -19 * sq, 7, 38 * sq);
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-128, -14); ctx.lineTo(-148, -26); ctx.moveTo(-128, 14); ctx.lineTo(-148, 26); ctx.stroke();
  ctx.restore();
}
function drawBangles(ctx) {
  const bangle = (y, col, w, gold) => {
    const bg = ctx.createLinearGradient(122, 0, 458, 0);
    if (gold) { bg.addColorStop(0, '#7a5214'); bg.addColorStop(.3, '#f6dc8a'); bg.addColorStop(.55, '#c8952f'); bg.addColorStop(.8, '#fff0b8'); bg.addColorStop(1, '#7a5214'); }
    else { bg.addColorStop(0, '#5a0610'); bg.addColorStop(.35, col); bg.addColorStop(.6, '#ff6f7e'); bg.addColorStop(1, '#4a040c'); }
    ctx.save(); ctx.shadowColor = 'rgba(60,20,5,.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 7;
    ctx.strokeStyle = bg; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(290, y, 168, 28, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(290, y - w * .25, 165, 25, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    if (gold) { ctx.fillStyle = 'rgba(120,70,10,.6)'; for (let i = 0; i < 40; i++) { const a = Math.PI * .05 + i / 40 * Math.PI * .9; ctx.beginPath(); ctx.arc(290 + Math.cos(a) * 168, y + Math.sin(a) * 28, 1.8, 0, 7); ctx.fill(); } }
  };
  [[972, '#b3192a', 17, false], [997, null, 15, true], [1020, '#b3192a', 17, false], [1043, '#b3192a', 17, false], [1068, null, 18, true], [1093, '#8f0f22', 17, false]].forEach(b => bangle(...b));
}

export function drawMehndi(ctx, k, out, cx, cy, time) {
  if (k <= 0 || out >= 1 || !HANDIMG || !HANDIMG.complete) return null;
  if (!HENNA) buildHenna();
  if (!LAYER) { LAYER = document.createElement('canvas'); LAYER.width = HW * .8; LAYER.height = HH * .8; }
  const s = .66, appear = ease(clamp(k / .14)), a = appear * (1 - out);
  ctx.save();
  ctx.translate(cx, cy + 40 + (1 - appear) * 120 - out * 30);
  ctx.rotate((1 - appear) * -.1 + Math.sin(time * .6) * .01);
  const sc = s * (.94 + .06 * appear); ctx.scale(sc, sc); ctx.translate(-HW / 2, -HH / 2 - 40); ctx.globalAlpha = a;
  ctx.save(); ctx.shadowColor = 'rgba(60,30,10,.35)'; ctx.shadowBlur = 50; ctx.shadowOffsetX = 14; ctx.shadowOffsetY = 30;
  ctx.drawImage(HANDIMG, 0, 0, HW, HH); ctx.restore();
  // henna on its own layer, masked by the hand so nothing spills off the skin
  const draw = clamp((k - .16) / .72) * HENNA.tot, dry = clamp((k - .9) / .1);
  const L = LAYER.getContext('2d'); L.setTransform(1, 0, 0, 1, 0, 0); L.clearRect(0, 0, LAYER.width, LAYER.height); L.globalCompositeOperation = 'source-over';
  L.setTransform(.8, 0, 0, .8, 0, 0); L.lineCap = 'round'; L.lineJoin = 'round';
  const core = `rgb(${Math.round(40 + 40 * dry)},${Math.round(14 + 12 * dry)},${Math.round(6 + 4 * dry)})`;
  let head = null, lifting = 0;
  const passes = [['rgba(60,25,5,.3)', 1.45, 2, 2], [core, 1, 0, 0], [`rgba(255,226,190,${.4 * (1 - dry)})`, .32, -1, -1.2]];
  for (const [col, wm, dx, dy] of passes) {
    L.strokeStyle = col; L.fillStyle = col;
    for (const st of HENNA.st) {
      if (st.at - st.travel > draw) break;
      if (draw < st.at) { if (col === core) { const f = (draw - (st.at - st.travel)) / (st.travel || 1); head = [st.from[0] + (st.start[0] - st.from[0]) * f, st.from[1] + (st.start[1] - st.from[1]) * f]; lifting = Math.sin(f * Math.PI); } break; }
      const part = clamp((draw - st.at) / (st.len || 1));
      if (st.dot) { if (wm < 1) continue; const [x, y, r] = st.dot; L.beginPath(); L.arc(x + dx, y + dy, r * part * (wm > 1 ? 1.15 : 1), 0, 7); L.fill(); if (col === core) head = [x, y]; continue; }
      if (st.fill) { if (wm < 1) continue; L.save(); L.globalAlpha = part; L.beginPath(); st.fill.forEach((p, i) => i ? L.lineTo(p[0] + dx, p[1] + dy) : L.moveTo(p[0] + dx, p[1] + dy)); L.closePath(); L.fill(); L.restore(); if (col === core) head = st.fill[Math.floor(part * (st.fill.length - 1))]; continue; }
      L.lineWidth = st.w * wm; L.beginPath(); L.moveTo(st.pts[0][0] + dx, st.pts[0][1] + dy);
      let left = part * st.len;
      for (let i = 1; i < st.pts.length && left > 0; i++) { const p = st.pts[i - 1], q = st.pts[i], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
        let e = q; if (d > left) { const f = left / d; e = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; left = 0; } else left -= d;
        L.lineTo(e[0] + dx, e[1] + dy); if (col === core) head = e; }
      L.stroke();
    }
  }
  L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'destination-in'; L.drawImage(HANDIMG, 0, 0, LAYER.width, LAYER.height); L.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.globalAlpha = a; ctx.drawImage(LAYER, 0, 0, HW, HH); ctx.restore();
  drawBangles(ctx);
  // the needle turns into a henna cone, which follows the line it pipes
  const morph = ease(clamp((k - .1) / .08)), done = ease(clamp((k - .88) / .08));
  if (done < 1) {
    const hp = head || HENNA.st[0].start;
    const tx = hp[0] + Math.sin(time * 11) * 1 + done * 300, ty = hp[1] - lifting * 30 - done * 420;
    if (morph < 1) {
      ctx.save(); ctx.globalAlpha = a * (1 - morph); ctx.translate(tx - 80 * (1 - appear), ty - 120 * (1 - appear)); ctx.rotate(-2.2); ctx.scale(2, 2);
      const ng = ctx.createLinearGradient(0, -2, 0, 2); ng.addColorStop(0, '#6d7077'); ng.addColorStop(.4, '#fff'); ng.addColorStop(1, '#4a4d55');
      ctx.fillStyle = ng; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, -2.2); ctx.quadraticCurveTo(-74, 0, -70, 2.2); ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * Math.sin(morph * Math.PI) * .8;
      const sg = ctx.createRadialGradient(tx, ty, 0, tx, ty, 120); sg.addColorStop(0, 'rgba(255,230,170,1)'); sg.addColorStop(1, 'rgba(255,230,170,0)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(tx, ty, 120, 0, 7); ctx.fill(); ctx.restore();
    }
    drawCone(ctx, tx, ty, -2.25 + Math.sin(time * 1.7) * .035 - lifting * .08, a * morph * (1 - done), lifting ? 0 : .5 + .5 * Math.sin(time * 14), 2);
  }
  ctx.restore();
  return true;
}

/* ================= GAYE HOLUD: turmeric ground on a shil-pata, then smeared ================= */
let STONE = null;
function bakeStone() {
  const make = (w, h, r, base, seed) => { const S = 2, c = document.createElement('canvas'); c.width = w * S; c.height = h * S; const x = c.getContext('2d'); x.scale(S, S);
    const R = seeded(seed);
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, base[0]); g.addColorStop(1, base[1]); x.fillStyle = g; x.beginPath(); x.roundRect(0, 0, w, h, r); x.fill();
    x.save(); x.clip();
    for (let i = 0; i < w * h / 40; i++) { x.fillStyle = R() < .5 ? `rgba(255,255,255,${R() * .12})` : `rgba(0,0,0,${R() * .16})`; x.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2); }
    for (let yy = 8; yy < h; yy += 9) for (let xx = 8 + (yy % 18 ? 4 : 0); xx < w; xx += 9) { x.fillStyle = `rgba(30,25,20,${.18 + R() * .15})`; x.beginPath(); x.arc(xx + R() * 2, yy + R() * 2, .9 + R() * .9, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 3; x.beginPath(); x.roundRect(2, 2, w - 4, h - 4, r); x.stroke();
    x.restore(); return c; };
  STONE = { shil: make(560, 300, 26, ['#9a968e', '#6f6b64'], 7), nora: make(170, 62, 30, ['#8a857d', '#55514b'], 11) };
}
const ROOTS = Array.from({ length: 9 }, (_, i) => ({ x: -200 + (i % 5) * 95 + (i > 4 ? 45 : 0), y: i > 4 ? 60 : -40, r: (i * 37) % 6.3, s: .8 + (i % 3) * .2 }));
export function drawHolud(ctx, k, out, cx, cy, time) {
  if (k <= 0 || out >= 1) return null;
  if (!STONE) bakeStone();
  const appear = ease(clamp(k / .1)), paint = clamp((k - .74) / .26), stoneA = appear * (1 - ease(clamp((k - .8) / .2)));
  ctx.save(); ctx.translate(cx, cy);
  if (stoneA > 0) {
    ctx.save(); ctx.globalAlpha = stoneA; ctx.translate(0, (1 - appear) * 30);
    ctx.shadowColor = 'rgba(40,25,10,.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 18;
    ctx.drawImage(STONE.shil, -280, -150, 560, 300); ctx.shadowColor = 'transparent';
    // the paste spreading where the stone rolls
    const grind = clamp((k - .1) / .55);
    if (grind > 0) { // one smeared band of wet paste that widens as the stone works
      const half = 40 + 210 * ease(grind), th = 34 + 36 * ease(grind);
      ctx.save(); ctx.beginPath(); ctx.roundRect(-half, 8 - th / 2, half * 2, th, th / 2); ctx.clip();
      const pg = ctx.createLinearGradient(0, 8 - th / 2, 0, 8 + th / 2); pg.addColorStop(0, '#f6c135'); pg.addColorStop(.5, '#eea21a'); pg.addColorStop(1, '#c97808');
      ctx.fillStyle = pg; ctx.fillRect(-half, 8 - th / 2, half * 2, th);
      const R = seeded(5); ctx.lineCap = 'round';
      for (let j = 0; j < 40; j++) { const yy = 8 - th / 2 + R() * th; ctx.strokeStyle = R() < .5 ? 'rgba(255,230,140,.45)' : 'rgba(160,80,0,.35)'; ctx.lineWidth = .8 + R() * 1.6;
        ctx.beginPath(); ctx.moveTo(-half + R() * 30, yy); ctx.lineTo(half - R() * 30, yy + (R() - .5) * 4); ctx.stroke(); }
      for (let j = 0; j < 90; j++) { ctx.fillStyle = R() < .6 ? 'rgba(150,70,0,.45)' : 'rgba(255,240,170,.6)'; ctx.beginPath(); ctx.arc(-half + R() * half * 2, 8 - th / 2 + R() * th, .8 + R() * 1.6, 0, 7); ctx.fill(); }
      ctx.restore();
      ctx.strokeStyle = 'rgba(120,60,0,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(-half, 8 - th / 2, half * 2, th, th / 2); ctx.stroke();
    }
    // turmeric roots, worn away
    ROOTS.forEach((r, i) => { const sz = r.s * (1 - ease(clamp(grind * 1.3 - i * .04))); if (sz <= .02) return;
      ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.r); ctx.scale(sz, sz);
      ctx.fillStyle = '#9c5a1e'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 11, 0, 0, 7); ctx.ellipse(18, -6, 12, 8, .6, 0, 7); ctx.fill();
      ctx.fillStyle = '#f0a020'; ctx.beginPath(); ctx.ellipse(-22, 0, 6, 9, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(80,40,10,.5)'; ctx.lineWidth = 1; for (let j = -1; j <= 1; j++) { ctx.beginPath(); ctx.moveTo(j * 8, -10); ctx.lineTo(j * 8 + 2, 10); ctx.stroke(); } ctx.restore(); });
    // the nora rolls back and forth, then steps aside
    const away = ease(clamp((k - .62) / .12)), roll = Math.sin(clamp(k / .66) * Math.PI * 7);
    const nx = lerpN(roll * 170, 340, away), ny = lerpN(6, -140, away);
    ctx.save(); ctx.translate(nx, ny); ctx.rotate(lerpN(.06 * roll, .5, away));
    ctx.shadowColor = 'rgba(30,20,10,.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 12; ctx.drawImage(STONE.nora, -85, -31, 170, 62); ctx.shadowColor = 'transparent';
    ctx.fillStyle = `rgba(240,160,20,${clamp(k * 2) * .55})`; ctx.beginPath(); ctx.roundRect(-80, 12, 160, 16, 8); ctx.fill(); // paste clinging to the stone
    ctx.restore();
    // a brass bowl of paste with a marigold
    const bowl = ease(clamp((k - .6) / .12));
    if (bowl > 0) { ctx.save(); ctx.globalAlpha *= bowl; ctx.translate(210, 150);
      const bg = ctx.createLinearGradient(-70, 0, 70, 0); bg.addColorStop(0, '#8a6420'); bg.addColorStop(.45, '#f0cf6a'); bg.addColorStop(1, '#7a5418');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, 0, 72, 22, 0, 0, Math.PI); ctx.quadraticCurveTo(-60, 60, 0, 62); ctx.quadraticCurveTo(60, 60, 72, 0); ctx.fill();
      ctx.fillStyle = '#e99a0e'; ctx.beginPath(); ctx.ellipse(0, -2, 64, 18, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#f7c437'; ctx.beginPath(); ctx.ellipse(-8, -8, 34, 10, 0, 0, 7); ctx.fill();
      for (let i = 0; i < 16; i++) { const an = i / 16 * 6.283; ctx.fillStyle = i % 2 ? '#e2561b' : '#f08a12'; ctx.beginPath(); ctx.ellipse(86 + Math.cos(an) * 12, -14 + Math.sin(an) * 12, 9, 5, an, 0, 7); ctx.fill(); }
      ctx.restore(); }
    ctx.restore();
  }
  // makhano: the paste is smeared across the cloth in broad strokes, which becomes the card
  if (paint > 0) {
    ctx.save(); ctx.globalAlpha = 1 - out;
    for (let i = 0; i < 7; i++) {
      const f = clamp(paint * 7 - i * .85), y = -400 + i * 125; if (f <= 0) continue;
      const w = 840 * ease(f), dir = i % 2 ? -1 : 1, xs = dir > 0 ? -420 : 420, R = seeded(i * 7 + 3);
      const edge = Array.from({ length: 30 }, () => (R() - .5) * 16);
      ctx.save(); ctx.beginPath();
      for (let j = 0; j <= 28; j++) { const u = j / 28, xx = xs + dir * w * u; ctx.lineTo(xx, y - 74 + edge[j] + Math.sin(u * 9 + i) * 5); }
      const hx = xs + dir * w; ctx.quadraticCurveTo(hx + dir * 40, y, hx, y + 74);
      for (let j = 28; j >= 0; j--) { const u = j / 28, xx = xs + dir * w * u; ctx.lineTo(xx, y + 74 + edge[29 - j] * .8 + Math.cos(u * 8 + i) * 5); }
      ctx.closePath(); ctx.clip();
      const sg = ctx.createLinearGradient(0, y - 78, 0, y + 78); sg.addColorStop(0, '#e9a823'); sg.addColorStop(.3, '#f3bf38'); sg.addColorStop(.7, '#eeb02a'); sg.addColorStop(1, '#d9961a');
      ctx.fillStyle = sg; ctx.fillRect(-460, y - 90, 920, 180);
      for (let j = 0; j < 34; j++) { const yy = y - 76 + R() * 152; ctx.strokeStyle = R() < .55 ? 'rgba(170,95,5,.28)' : 'rgba(255,232,150,.4)'; ctx.lineWidth = .8 + R() * 2.2;
        ctx.beginPath(); ctx.moveTo(xs, yy); ctx.bezierCurveTo(xs + dir * 300, yy + (R() - .5) * 8, xs + dir * 600, yy + (R() - .5) * 8, hx, yy + (R() - .5) * 10); ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
  return true;
}
const lerpN = (a, b, k) => a + (b - a) * k;

/* ================= WEDDING: the first look in the mirror (mukh dekha) ================= */
let FACES = null;
export function bakeFaces(gImg, bImg) {
  const sprite = (img, cx, cy, r) => { const s = 260, c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d');
    x.drawImage(img, cx - r, cy - r, r * 2, r * 2, 0, 0, s, s);
    x.globalCompositeOperation = 'destination-in'; const g = x.createRadialGradient(s / 2, s / 2, s * .28, s / 2, s / 2, s / 2); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); return c; };
  FACES = [sprite(gImg, gImg.width * .44, gImg.height * .15, gImg.width * .2), sprite(bImg, bImg.width * .425, bImg.height * .15, bImg.width * .2)];
}
export function drawWedding(ctx, k, out, cx, cy, time) {
  if (k <= 0 || out >= 1 || !FACES) return null;
  const appear = ease(clamp(k / .16)), faces = ease(clamp((k - .2) / .3)), veil = ease(clamp((k - .58) / .18)), shrink = ease(out);
  ctx.save(); ctx.translate(cx, cy - 20 - shrink * 420); const sc = (.7 + .3 * appear) * (1 - shrink * .7); ctx.scale(sc, sc); ctx.globalAlpha = appear * (1 - shrink * .6);
  const RX = 190, RY = 244;
  // handle
  const hg = ctx.createLinearGradient(-24, 0, 24, 0); hg.addColorStop(0, '#7a5418'); hg.addColorStop(.5, '#f3d98a'); hg.addColorStop(1, '#7a5418');
  ctx.fillStyle = hg; ctx.beginPath(); ctx.roundRect(-22, RY + 10, 44, 170, 16); ctx.fill();
  ctx.fillStyle = '#c99b3d'; [RY + 40, RY + 110, RY + 170].forEach(y => { ctx.beginPath(); ctx.ellipse(0, y, 30, 9, 0, 0, 7); ctx.fill(); });
  // frame
  ctx.save(); ctx.shadowColor = 'rgba(40,25,5,.45)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 18;
  const fg = ctx.createLinearGradient(-RX, -RY, RX, RY); fg.addColorStop(0, '#f7e2a0'); fg.addColorStop(.35, '#b8862e'); fg.addColorStop(.6, '#f5d98a'); fg.addColorStop(1, '#7a5518');
  ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(0, 0, RX + 30, RY + 30, 0, 0, 7); ctx.fill(); ctx.restore();
  for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283; ctx.fillStyle = i % 2 ? '#fff0c2' : '#a3242c'; ctx.beginPath(); ctx.arc(Math.cos(a) * (RX + 16), Math.sin(a) * (RY + 16), i % 2 ? 4 : 5, 0, 7); ctx.fill(); }
  // crown ornament
  ctx.fillStyle = '#d9b25a'; ctx.beginPath(); ctx.moveTo(-60, -RY - 20); ctx.quadraticCurveTo(0, -RY - 110, 60, -RY - 20); ctx.quadraticCurveTo(0, -RY - 60, -60, -RY - 20); ctx.fill();
  ctx.fillStyle = '#a3242c'; ctx.beginPath(); ctx.arc(0, -RY - 70, 10, 0, 7); ctx.fill();
  // glass
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, RX, RY, 0, 0, 7); ctx.clip();
  const gg = ctx.createRadialGradient(-50, -80, 20, 0, 0, RY * 1.1); gg.addColorStop(0, '#f4f7f8'); gg.addColorStop(.6, '#c9d2d6'); gg.addColorStop(1, '#8f9ba2');
  ctx.fillStyle = gg; ctx.fillRect(-RX, -RY, RX * 2, RY * 2);
  if (faces > 0) { // their faces appear together, out of the silver
    ctx.globalAlpha = faces * .95;
    ctx.drawImage(FACES[0], -200 + (1 - faces) * -30, -150, 250, 250);
    ctx.drawImage(FACES[1], -50 + (1 - faces) * 30, -140, 250, 250);
    ctx.globalAlpha = 1;
    ctx.fillStyle = `rgba(225,232,236,${(1 - faces) * .9})`; ctx.fillRect(-RX, -RY, RX * 2, RY * 2);
  }
  const sweep = clamp((k - .5) / .25), sx = -RX * 2 + sweep * RX * 4; // light across the glass
  ctx.globalCompositeOperation = 'lighter'; const lg = ctx.createLinearGradient(sx - 60, 0, sx + 60, 0);
  lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, `rgba(255,255,255,${.35 * Math.sin(sweep * Math.PI)})`); lg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = lg; ctx.save(); ctx.transform(1, 0, -.4, 1, 0, 0); ctx.fillRect(sx - 60, -RY, 120, RY * 2); ctx.restore();
  ctx.restore();
  // a garland of small roses settles over the top of the frame
  if (veil > 0) { ctx.save();
    const n = 15;
    for (let i = 0; i < n; i++) { const t = i / (n - 1), an = Math.PI * (1.12 + t * .76), show = clamp(veil * n * 1.2 - i * .9); if (show <= 0) continue;
      const x = Math.cos(an) * (RX + 30), y = Math.sin(an) * (RY + 30) - (1 - show) * 30, r = 13 * show;
      ctx.globalAlpha = show; ctx.fillStyle = i % 3 === 1 ? '#3f6b2c' : '#8f0f22';
      if (i % 3 === 1) { ctx.beginPath(); ctx.ellipse(x, y, r * 1.1, r * .5, an, 0, 7); ctx.fill(); continue; }
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.fillStyle = '#c8243a'; ctx.beginPath(); ctx.arc(x - r * .15, y - r * .15, r * .68, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(90,0,10,.6)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(x, y, r * .38, 0, 5); ctx.stroke(); }
    ctx.restore(); }
  // sparkles around the frame
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + time * .2, tw = Math.max(0, Math.sin(time * 2.6 + i * 1.9)); if (tw < .2) continue;
    const x = Math.cos(a) * (RX + 70), y = Math.sin(a) * (RY + 70); ctx.fillStyle = `rgba(255,236,190,${tw * appear})`; ctx.beginPath();
    ctx.moveTo(x, y - 12 * tw); ctx.lineTo(x + 3, y - 3); ctx.lineTo(x + 12 * tw, y); ctx.lineTo(x + 3, y + 3); ctx.lineTo(x, y + 12 * tw); ctx.lineTo(x - 3, y + 3); ctx.lineTo(x - 12 * tw, y); ctx.lineTo(x - 3, y - 3); ctx.fill(); }
  ctx.restore();
  return true;
}

/* ================= RECEPTION: night falls and the lights come on ================= */
const STARS = Array.from({ length: 60 }, (_, i) => { const R = seeded(i + 99); return [R() * 1800 - 900, R() * 1300 - 700, .8 + R() * 1.8, R() * 6]; });
export function drawReception(ctx, k, out, cx, cy, time) {
  if (k <= 0 || out >= 1) return null;
  const night = ease(clamp(k / .2)) * (1 - ease(out)), lights = clamp((k - .2) / .5);
  ctx.save(); ctx.translate(cx, cy);
  const ng = ctx.createRadialGradient(0, 0, 200, 0, 0, 1100); ng.addColorStop(0, `rgba(18,14,38,${.88 * night})`); ng.addColorStop(.7, `rgba(18,14,38,${.75 * night})`); ng.addColorStop(1, 'rgba(18,14,38,0)');
  ctx.fillStyle = ng; ctx.fillRect(-1200, -1100, 2400, 2200);
  ctx.globalCompositeOperation = 'lighter';
  STARS.forEach(([x, y, r, ph]) => { const tw = .5 + .5 * Math.sin(time * 1.8 + ph); ctx.fillStyle = `rgba(255,245,220,${night * tw * .9})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });
  // a crescent rising
  const mr = ease(clamp((k - .08) / .4)), mx = 300, my = -120 - mr * 300;
  ctx.globalCompositeOperation = 'source-over';
  if (mr > 0) { ctx.save(); ctx.globalAlpha = mr * (1 - out); ctx.shadowColor = 'rgba(255,230,170,.9)'; ctx.shadowBlur = 40; ctx.fillStyle = '#f6e3a8';
    ctx.beginPath(); ctx.arc(mx, my, 46, 0, Math.PI * 2); ctx.moveTo(mx + 60, my - 12); ctx.arc(mx + 20, my - 12, 40, 0, Math.PI * 2, true); ctx.fill('evenodd'); ctx.restore(); }
  // three strings of lights switching on one by one
  ctx.globalCompositeOperation = 'lighter';
  let idx = 0; const total = 3 * 15;
  [-250, -100, 50].forEach((y0, s) => {
    ctx.strokeStyle = `rgba(60,50,40,${night * .9})`; ctx.lineWidth = 2; ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30, x = -480 + u * 960, y = y0 + Math.sin(u * Math.PI) * 70; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 15; i++, idx++) { const u = (i + .5) / 15, x = -480 + u * 960, y = y0 + Math.sin(u * Math.PI) * 70 + 8, on = clamp(lights * total * 1.1 - idx);
      if (on <= 0) { ctx.fillStyle = `rgba(120,110,90,${night * .8})`; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); continue; }
      const tw = .75 + .25 * Math.sin(time * 3 + idx), R = 34 * on, hue = ['255,214,140', '255,190,150', '255,236,196'][idx % 3];
      const g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${hue},${.95 * tw * (1 - out * .6)})`); g.addColorStop(1, `rgba(${hue},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill(); }
  });
  ctx.restore();
  return k > .72;
}
