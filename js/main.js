// Fayyaz & Mahreen: "A Kantha". One continuous thread, one camera, no cuts.
import { StitchPath, SatinText, SatinShape, Needle, makeWeaveTile, makeMottle, catmull, archPts, roundRectPts, wavePts, rnd } from './kantha.js';
import { LivingPortrait } from './portrait.js';
import { drawMehndi, drawHolud, drawWedding, drawReception, bakeFaces, setHandImage } from './scenes.js';

const $ = s => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const smoother = x => x * x * x * (x * (x * 6 - 15) + 10);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DPR = Math.min(devicePixelRatio || 1, 2);

const COL = { red: '#a3242c', navy: '#26386b', gold: '#b8892f', zari: '#d8b56a', thames: '#3f6f9a', thames2: '#86aecb', river: '#2f6a8a', teal: '#3c8a86', ochre: '#c9893a', pink: '#c46a7a', grey: '#6b7486' };

/* ---------------- guest ---------------- */
const qs = new URLSearchParams(location.search);
const guest = (qs.get('to') || '').replace(/[-_+]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 42) || 'Our Honoured Guest';

/* ---------------- the celebrations ---------------- */
const MAPQ = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
const EV = [
  { key: 'mehndi', code: 'm', title: 'Mehndi', pre: 'Omi &amp; Mahreen’s', sub: 'Celebrating love, laughter &amp; new beginnings', day: 'Thursday', dd: '07', time: '5:00 PM onwards',
    venue: 'Community Hall, Ground Floor<br>Oriental Mirror', addr: 'House 25–26, Road 8, Dhanmondi, Dhaka', iso: '2027-01-07T17:00:00+06:00', hint: 'Tap the green cloth to draw mehndi',
    ics: ['Mehndi · Omi & Mahreen', '20270107T110000Z', '20270107T160000Z', 'Community Hall, Ground Floor, Oriental Mirror, House 25-26, Road 8, Dhanmondi, Dhaka'],
    map: MAPQ('Oriental Mirror, House 25-26, Road 8, Dhanmondi, Dhaka'), color: '#1d4a33', border: '#d9b25a', accent: '#c2357a',
    row: ['Mehndi', '07', 'THU · JAN 2027', '5:00 PM onwards', 'Oriental Mirror, Dhanmondi', '#1d4a33', '#f3cf7a', '#fff3d6'] },
  { key: 'holud', code: 'h', title: 'Gaye Holud', pre: 'Let’s celebrate the beautiful hue of love', day: 'Friday', dd: '08', time: '5:00 PM', venue: 'Dhaka Club', addr: 'Ramna, Dhaka', iso: '2027-01-08T17:00:00+06:00',
    hosts: 'Rushmila, Raima, Rumki, Tanjim, Akib, Ayman, Rabab, Mahi, Aynaz, Ador &amp; Priyo', hint: 'Tap the cloth to throw turmeric and marigolds',
    ics: ['Gaye Holud · Mahreen', '20270108T110000Z', '20270108T160000Z', 'Dhaka Club, Ramna, Dhaka'], map: MAPQ('Dhaka Club Limited, Ramna, Dhaka'), color: '#e8b22e', border: '#b3191c', accent: '#2f6b34',
    row: ['Gaye Holud', '08', 'FRI · JAN 2027', '5:00 PM', 'Dhaka Club, Ramna', '#e8b22e', '#a3141c', '#5a1712'] },
  { key: 'wedding', code: 'w', title: 'Wedding', pre: 'Insha Allah', sub: 'Md. Ashadul Islam &amp; Rokeya Sultana request your gracious presence and blessings at the wedding of their daughter',
    day: 'Monday', dd: '11', time: '7:00 PM', venue: 'RAOWA Convention Centre<br>(Helmet Hall)', addr: 'Mohakhali, Dhaka', iso: '2027-01-11T19:00:00+06:00', hint: 'Tap the cloth to shower rose petals',
    ics: ['Wedding · Mahreen & Fayyaz', '20270111T130000Z', '20270111T170000Z', 'RAOWA Convention Centre (Helmet Hall), Mohakhali, Dhaka'], map: MAPQ('RAOWA Convention Centre Helmet Hall, Mohakhali, Dhaka'),
    color: '#e2e8d2', border: '#5f7a4a', accent: '#b8892f', row: ['Wedding', '11', 'MON · JAN 2027', '7:00 PM', 'RAOWA Convention Centre, Mohakhali', '#e2e8d2', '#4e6a3c', '#3a2a22'] },
  { key: 'reception', code: 'r', title: 'Reception', pre: 'To bless the new couple', sub: 'Boubhat', day: 'Thursday', dd: '14', time: '7:00 PM', venue: 'Sena Malancha', addr: 'Convention Hall (1st floor), Dhaka Cantonment',
    iso: '2027-01-14T19:00:00+06:00', hint: 'Tap the cloth to light up the evening',
    ics: ['Reception (Boubhat) · Fayyaz & Mahreen', '20270114T130000Z', '20270114T170000Z', 'Sena Malancha Convention Hall (1st floor), Dhaka Cantonment'], map: MAPQ('Sena Malancha Convention Hall, Dhaka Cantonment'),
    color: '#4e0d1b', border: '#d8b56a', accent: '#d8b56a', row: ['Reception', '14', 'THU · JAN 2027', '7:00 PM', 'Sena Malancha, Dhaka Cantonment', '#4e0d1b', '#efcf86', '#fbe9c8'] }];
const codes = (qs.get('e') || '').toLowerCase();
let SEL = EV.filter(e => !codes || codes.includes(e.code)); if (!SEL.length) SEL = EV;
// the story's timeline in "units": the part before the events is fixed, each event adds D, the last page follows
const E0 = .742, D = .1, F0 = E0 + SEL.length * D, fz = c => F0 + (c - .934), TOTAL = fz(1);
const YE = i => 2800 + i * 1100, OY = YE(SEL.length - 1) - 5000;

/* ---------------- load ---------------- */
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
const ld = $('#loading'), ldStart = performance.now();
let ldDone = 0; const ldTotal = 8;
const step = p => p.then(v => { ldDone++; ld.style.setProperty('--p', (.08 + .8 * ldDone / ldTotal).toFixed(3)); return v; });
ld.style.setProperty('--p', '.08');
const [figs, gImg, gMap, bImg, bMap] = await Promise.all([
  step(fetch('assets/data/figures.json').then(r => r.json())),
  step(loadImg('assets/img/groom.webp')), step(loadImg('assets/img/groom_map.png')),
  step(loadImg('assets/img/bride.webp')), step(loadImg('assets/img/bride_map.png')),
  step(document.fonts.load('100px "Pinyon Script"')), step(document.fonts.load('60px "Amiri"')), step(document.fonts.load('italic 20px "Cormorant Garamond"')), document.fonts.load('700 80px "Cinzel"')
]);
await document.fonts.ready;

/* ---------------- canvases ---------------- */
const world = $('#world'), wx = world.getContext('2d');
const over = $('#needle'), ox = over.getContext('2d');
let VW = innerWidth, VH = innerHeight;
function resize() {
  VW = innerWidth; VH = innerHeight;
  for (const c of [world, over]) { c.width = Math.round(VW * DPR); c.height = Math.round(VH * DPR); }
  $('#scroller').style.height = (VH * 19 * TOTAL) + 'px';
}
resize();
addEventListener('resize', () => { resize(); document.querySelectorAll('.tag').forEach(el => el.dispatchEvent(new Event('refit'))); });

const weave = makeWeaveTile(240, 3);
const weavePat = wx.createPattern(weave.canvas, 'repeat'); weavePat.setTransform(new DOMMatrix([1 / 3, 0, 0, 1 / 3, 0, 0]));
const mottle = makeMottle(512);
const mottlePat = wx.createPattern(mottle, 'repeat'); mottlePat.setTransform(new DOMMatrix([1400 / 512, 0, 0, 1400 / 512, 0, 0]));

/* =========================================================
   THE KANTHA: everything lives in one world, in "units"
   ========================================================= */
const paths = [], over_paths = [], satins = [], shapes = [], patches = [];
const P = (pts, o) => { const p = new StitchPath(pts, o); (o.top ? over_paths : paths).push(p); return p; };
const CLOTH = { L: -900, R: 900, T: -980, B: 8200 + OY };

/* ---- intro: bismillah + the guest's name, stitched live ---- */
const bism = new SatinText('بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', { font: 'Amiri', size: 58, color: '#9a6a17', x: 0, y: -305, rtl: true, range: [.6, 2.8], maxW: 560 });
const nameS = new SatinText(guest, { font: 'Pinyon Script', size: 104, color: '#6a0f1d', x: 0, y: 12, range: [3.1, 6.4], maxW: 640, wrap: true });
if (nameS.lines.length > 1) bism.y = nameS.y - nameS.h / 2 - 260;
const introSatins = [bism, nameS];
// once the name is done, the needle runs a gold wave under it and finishes with a small heart
const nmL = nameS.x - nameS.w / 2 + nameS.ink[0] * nameS.w, nmR = nameS.x - nameS.w / 2 + nameS.ink[1] * nameS.w, nmY = nameS.y + nameS.h / 2 - nameS.size * .2;
const introUnder = new StitchPath(wavePts(nmL + 10, nmR - 10, nmY, 5, 70), { color: '#b8892f', width: 3, len: 9, gap: 5, range: [6.45, 7.35], needle: true });
const introHeart = new SatinShape((c, w, h) => { c.beginPath(); c.moveTo(w / 2, h * .95); c.bezierCurveTo(-w * .1, h * .5, w * .15, -h * .05, w / 2, h * .28); c.bezierCurveTo(w * .85, -h * .05, w * 1.1, h * .5, w / 2, h * .95); c.fill(); },
  { w: 34, h: 30, color: '#b3192a', x: 0, y: nmY + 2, range: [7.25, 7.6] });

/* ---- portraits & their windows ---- */
function figure(key, cx, meta, threadCol, range) {
  const W = 400, H = W * meta.h / meta.w, left = cx - meta.neck[0] * W, top = 520;
  const A = { L: cx - 200, R: cx + 200, T: 520, B: 1100 };
  const g = { key, cx, meta, W, H, left, top, A, clipB: (A.B - top) / H, clipL: Math.max(0, (A.L - left) / W), clipR: Math.min(1, (A.R - left) / W) };
  // frame: three borders, the middle one a kantha wave
  P(archPts(A.L - 16, A.R + 16, A.T - 16, A.B + 16), { color: threadCol, width: 3.4, len: 11, gap: 5, range: [range[0], range[0] + .045], needle: true });
  P(archPts(A.L - 46, A.R + 46, A.T - 46, A.B + 46), { color: COL.gold, width: 2.8, len: 8, gap: 6, range: [range[0] + .01, range[0] + .06] });
  const mid = archPts(A.L - 31, A.R + 31, A.T - 31, A.B + 31);
  const zig = []; const dense = catmull(mid, 3);
  dense.forEach((p, i) => { const q = dense[Math.min(dense.length - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1; const o = (i % 2 ? 6 : -6); zig.push([p[0] - dy / d * o, p[1] + dx / d * o]); });
  P(zig, { color: COL.red, width: 2.2, len: 9, gap: 3, range: [range[0] + .02, range[0] + .07], alpha: .9 });
  // the figure, first as embroidery
  const lines = meta.lines.map(l => l.map(([u, v]) => [left + u * W, top + v * H]));
  const split = pl => { const out = []; let cur = []; pl.forEach(p => { if (p[1] < A.B - 2 && p[0] > A.L + 2 && p[0] < A.R - 2) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } }); if (cur.length > 1) out.push(cur); return out; };
  const r0 = range[0] + .05, r1 = range[0] + .13;
  split(lines[0]).forEach(pl => P(pl, { color: threadCol, width: 2.6, len: 8, gap: 4, range: [r0, r0 + .05], needle: true, top: true }));
  lines.slice(1).forEach((l, i) => split(l).forEach(pl => P(pl, { color: threadCol, width: 1.9, len: 6, gap: 4, range: [r0 + .02 + i * .0012, r1], alpha: .85 })));
  g.reveal = [range[0] + .12, range[0] + .18];
  return g;
}
const G = figure('groom', -520, figs.groom, COL.navy, [.075, 0]);
const B = figure('bride', 520, figs.bride, COL.red, [.385, 0]);

satins.push(new SatinText('S.M. Fayyaz Amin', { font: 'Pinyon Script', size: 74, color: '#1f2d55', x: -520, y: 1196, range: [.212, .262], maxW: 470 }));
satins.push(new SatinText('Mahreen Fatima Islam', { font: 'Pinyon Script', size: 74, color: '#7a1424', x: 520, y: 1196, range: [.522, .572], maxW: 470 }));
/* ---- groom's world: the Thames & a bridge, in thread ---- */
for (let i = 0; i < 7; i++) P(wavePts(G.A.L + 8, G.A.R - 8, 900 + i * 30, 4 + i * .4, 70 + i * 6, i), { color: i % 2 ? COL.thames2 : COL.thames, width: 2.4, len: 9, gap: 6, range: [.1 + i * .006, .15 + i * .006] });
[[-690, -650], [-390, -350]].forEach(([a, b], k) => P([[a, 900], [a, 745], [(a + b) / 2, 700], [b, 745], [b, 900]], { color: COL.grey, width: 2.6, range: [.11 + k * .01, .14 + k * .01] }));
P([[-650, 770], [-390, 770]], { color: COL.grey, width: 2.4, range: [.125, .145] });
P([[-650, 782], [-390, 782]], { color: COL.grey, width: 2.4, range: [.128, .148] });
P(catmull([[-720, 830], [-690, 760]], 6), { color: COL.grey, width: 2.2, range: [.13, .15] });
P(catmull([[-350, 760], [-320, 830]], 6), { color: COL.grey, width: 2.2, range: [.13, .15] });

/* ---- bride's world: the Buriganga & Ahsan Manzil's dome ---- */
for (let i = 0; i < 7; i++) P(wavePts(B.A.L + 8, B.A.R - 8, 920 + i * 28, 4 + i * .4, 64 + i * 6, -i), { color: i % 2 ? COL.ochre : COL.teal, width: 2.4, len: 9, gap: 6, range: [.41 + i * .006, .46 + i * .006] });
const dome = []; for (let i = 0; i <= 24; i++) { const a = Math.PI + Math.PI * i / 24; dome.push([650 + Math.cos(a) * 42, 790 + Math.sin(a) * 50]); }
P([[600, 900], [600, 790], ...dome, [700, 790], [700, 900]], { color: COL.pink, width: 2.6, range: [.42, .46] });
P([[650, 740], [650, 712]], { color: COL.pink, width: 2.4, range: [.455, .465] });
[620, 650, 680].forEach((x, i) => P(archPts(x - 9, x + 9, 830, 880), { color: COL.pink, width: 1.8, len: 5, gap: 3, range: [.43 + i * .005, .45 + i * .005] }));
P(catmull([[350, 1050], [380, 1068], [440, 1068], [468, 1050]], 8), { color: '#5b3a24', width: 2.6, range: [.44, .46] });

/* ---- the river between them ---- */
for (let i = 0; i < 6; i++) P(wavePts(-820, 820, 1500 + i * 34, 6 + i, 120 + i * 10, i * 1.3), { color: [COL.river, '#4f8fa8', '#7fb3bf'][i % 3], width: 2.6, len: 11, gap: 6, range: [.285 + i * .008, .36 + i * .008] });
const boat = (c, w, h, o) => { c.beginPath(); c.moveTo(w * .02, h * .62); c.quadraticCurveTo(w * .5, h * 1.05, w * .98, h * .62); c.lineTo(w * .8, h * .62); c.lineTo(w * .2, h * .62); c.closePath(); o ? c.stroke() : c.fill();
  c.beginPath(); c.moveTo(w * .5, h * .58); c.lineTo(w * .5, h * .04); c.quadraticCurveTo(w * .78, h * .3, w * .86, h * .55); c.closePath(); o ? c.stroke() : c.fill(); };
shapes.push(new SatinShape(boat, { w: 190, h: 130, color: '#b4472d', x: -110, y: 1580, range: [.3, .33], outline: '#3a2216' }));
const fish = (c, w, h, o) => { c.beginPath(); c.moveTo(w * .02, h * .5); c.quadraticCurveTo(w * .4, -h * .1, w * .78, h * .5); c.quadraticCurveTo(w * .4, h * 1.1, w * .02, h * .5); c.moveTo(w * .76, h * .5); c.lineTo(w * .99, h * .12); c.lineTo(w * .99, h * .88); c.closePath(); o ? c.stroke() : c.fill(); };
shapes.push(new SatinShape(fish, { w: 96, h: 44, color: '#2f7f7a', x: 300, y: 1660, range: [.335, .355], rot: .12, outline: '#16403d' }));
shapes.push(new SatinShape(fish, { w: 80, h: 38, color: '#c9893a', x: -470, y: 1655, range: [.315, .335], rot: -.15, outline: '#6a4316' }));

/* ---- the threads that walk us through the story ---- */
const nameEnd = () => nameS.endPoint();
const ne = nameEnd();
const mainA = P(catmull([ne, [ne[0] + 40, 96], [210, 250], [-170, 330], [-470, 400], [-520, 488]], 12), { color: COL.red, width: 3.4, range: [.025, .075], needle: true, follow: .55 });
const mainB = P(catmull([[-520, 1340], [-480, 1450], [-250, 1530], [0, 1475], [250, 1535], [470, 1450], [330, 1300], [304, 1122]], 12), { color: COL.red, width: 3.4, range: [.27, .385], needle: true, follow: .3 });
const C1 = P(catmull([[-520, 484], [-400, 410], [-210, 470], [-70, 580], [-4, 622]], 12), { color: COL.navy, width: 3.4, range: [.575, .632], needle: true });
const C2 = P(catmull([[520, 484], [400, 410], [210, 470], [70, 580], [4, 622]], 12), { color: COL.red, width: 3.4, range: [.575, .632], needle: true });
const knot = (c, w, h) => { for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; c.beginPath(); c.arc(w / 2 + Math.cos(a) * w * .22, h / 2 + Math.sin(a) * h * .22, w * .17, 0, 7); c.fill(); } c.beginPath(); c.arc(w / 2, h / 2, w * .2, 0, 7); c.fill(); };
shapes.push(new SatinShape(knot, { w: 54, h: 54, color: '#d8a93f', x: 0, y: 624, range: [.628, .642] }));
const lotus = (c, w, h, o) => {
  const petal = (cx, cy, ang, len, wid) => { c.save(); c.translate(cx, cy); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(wid, -len * .35, wid * .6, -len * .85, 0, -len); c.bezierCurveTo(-wid * .6, -len * .85, -wid, -len * .35, 0, 0); o ? c.stroke() : c.fill(); c.restore(); };
  const bx = w / 2, by = h * .86;
  [-1.15, -.62, 0, .62, 1.15].forEach((a, i) => petal(bx, by, a, h * (i === 2 ? .8 : .66), w * .13));
  c.beginPath(); c.ellipse(bx, by + 2, w * .3, h * .07, 0, 0, 7); o ? c.stroke() : c.fill();
};
shapes.push(new SatinShape(lotus, { w: 260, h: 210, color: '#c8475b', x: 0, y: 790, range: [.64, .672], outline: '#e7c070' }));
const mainD = P(catmull([[0, 905], [12, 1110], [-30, 1290], [0, 1460], [30, 1640], [0, 1758]], 12), { color: COL.red, width: 3.4, range: [.668, .705], needle: true, follow: .5 });

/* ---- the invitation, framed ---- */
P(roundRectPts(0, 2062, 720, 600, 46), { color: COL.gold, width: 3, len: 10, gap: 5, range: [.69, .73], needle: true });
P(roundRectPts(0, 2062, 690, 570, 34), { color: COL.red, width: 2, len: 6, gap: 4, range: [.695, .735], alpha: .8 });
const names = new SatinText('Fayyaz & Mahreen', { font: 'Pinyon Script', size: 84, color: '#8a1d2b', x: 0, y: 2074, range: [.708, .742], maxW: 600 });
satins.push(names);

const bud = (c, w, h, o) => { c.beginPath(); c.moveTo(w / 2, h); c.bezierCurveTo(w, h * .6, w * .7, h * .1, w / 2, 0); c.bezierCurveTo(w * .3, h * .1, 0, h * .6, w / 2, h); o ? c.stroke() : c.fill(); };
[[-330, 1792, -.8], [330, 1792, .8], [-330, 2332, -2.35], [330, 2332, 2.35]].forEach(([x, y, r], i) => shapes.push(new SatinShape(bud, { w: 40, h: 56, color: COL.red, x, y, rot: r, range: [.72 + i * .004, .735 + i * .004], outline: '#e7c070' })));

/* ---- the celebrations: one appliqué patch each, opened by its own scene ---- */
function zigzag(pts, amp) { const d = catmull(pts, 2), out = []; d.forEach((p, i) => { const q = d[Math.min(d.length - 1, i + 1)], r = d[Math.max(0, i - 1)], dx = q[0] - r[0], dy = q[1] - r[1], L = Math.hypot(dx, dy) || 1; const o = i % 2 ? amp : -amp; out.push([p[0] - dy / L * o, p[1] + dx / L * o]); }); return out; }
const paisley = (c, w, h, o) => { c.beginPath(); c.moveTo(w * .5, h * .98); c.bezierCurveTo(w * .02, h * .8, w * .05, h * .25, w * .5, h * .18); c.bezierCurveTo(w * .85, h * .12, w * .98, h * .38, w * .78, h * .06); c.bezierCurveTo(w * 1.02, h * .3, w * .98, h * .78, w * .5, h * .98); o ? c.stroke() : c.fill(); };
const marigold = (c, w, h, o) => { const cx = w / 2, cy = h / 2; for (let ring = 0; ring < 3; ring++) { const n = 14 - ring * 3, R = w * (.42 - ring * .12); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + ring * .3; c.beginPath(); c.ellipse(cx + Math.cos(a) * R * .62, cy + Math.sin(a) * R * .62, R * .42, R * .26, a, 0, 7); o ? c.stroke() : c.fill(); } } };
const leaf = (c, w, h, o) => { c.beginPath(); c.moveTo(0, h / 2); c.quadraticCurveTo(w * .5, -h * .2, w, h / 2); c.quadraticCurveTo(w * .5, h * 1.2, 0, h / 2); o ? c.stroke() : c.fill(); };
const star = (c, w, h, o) => { c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? w * .16 : w * .5, a = i / 8 * Math.PI * 2 - Math.PI / 2; c.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } c.closePath(); o ? c.stroke() : c.fill(); };
const crescent = (c, w, h, o) => { c.beginPath(); c.arc(w / 2, h / 2, w * .45, 0, Math.PI * 2); c.arc(w * .64, h * .42, w * .38, 0, Math.PI * 2, true); o ? c.stroke() : c.fill('evenodd'); };
const diamond = (c, w, h, o) => { c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w, h / 2); c.lineTo(w / 2, h); c.lineTo(0, h / 2); c.closePath(); o ? c.stroke() : c.fill(); };
const SCENES = { mehndi: drawMehndi, holud: drawHolud, wedding: drawWedding, reception: drawReception };

SEL.forEach((ev, i) => {
  const Y = YE(i), r = E0 + i * D;
  const p = { key: ev.key, cx: 0, cy: Y, w: 800, h: 860, color: ev.color, range: [r + .05, r + .062], scene: [r + .012, r + .052], fired: false, ev };
  patches.push(p); ev.Y = Y; ev.r = r;
  const from = i ? YE(i - 1) + 610 : 2340;
  P([[0, from], [0, Y - 432]], { color: COL.red, width: 3.4, range: [r, r + .012], needle: true, follow: .35 });
  P(roundRectPts(0, Y, 760, 820, 30), { color: ev.border, width: 3.4, len: 11, gap: 5, range: [r + .056, r + .084], needle: true });
  P(zigzag(roundRectPts(0, Y, 728, 788, 22), 6), { color: ev.accent, width: 2.2, len: 8, gap: 3, range: [r + .062, r + .09], alpha: .95 });
  const m0 = r + .062;
  if (ev.key === 'mehndi') {
    [[-300, Y - 330, .6], [300, Y - 330, -.6 + Math.PI], [-300, Y + 330, -.6 - Math.PI / 2], [300, Y + 330, .6 + Math.PI / 2]].forEach(([x, y, rot], j) =>
      shapes.push(new SatinShape(paisley, { w: 90, h: 120, color: j % 2 ? '#d9b25a' : '#c2357a', x, y, rot, range: [m0 + j * .004, m0 + .016 + j * .004], outline: '#f3dd9a' })));
    for (let j = 0; j < 9; j++) shapes.push(new SatinShape(knot, { w: 16, h: 16, color: '#f0c95a', x: -240 + j * 60, y: Y - 380, range: [m0 + j * .002, m0 + .006 + j * .002] }));
  }
  if (ev.key === 'holud') {
    for (let j = 0; j < 7; j++) { const x = -300 + j * 100, y = Y - 418 + Math.sin(j / 6 * Math.PI) * 30;
      const m = new SatinShape(marigold, { w: 62, h: 62, color: j % 2 ? '#e2561b' : '#f08a12', x, y, range: [m0 + j * .003, m0 + .012 + j * .003], outline: '#8a2a0a' }); m.sway = { y0: y, ph: j * .7 }; shapes.push(m); }
    P(catmull([[-330, Y - 425], [-150, Y - 392], [0, Y - 386], [150, Y - 392], [330, Y - 425]], 10), { color: '#2f6b34', width: 2, len: 6, gap: 3, range: [m0 - .004, m0 + .01] });
    [[-320, Y + 345], [320, Y + 345]].forEach(([x, y], k) => {
      shapes.push(new SatinShape(leaf, { w: 70, h: 30, color: '#3b7a3a', x: x + (k ? -36 : 36), y: y + 18, rot: k ? 2.6 : .5, range: [m0 + .014, m0 + .024] }));
      shapes.push(new SatinShape(marigold, { w: 84, h: 84, color: '#f08a12', x, y, range: [m0 + .008, m0 + .022], outline: '#8a2a0a' })); });
  }
  if (ev.key === 'wedding') { // sage cloth with a geometric border, like the printed card
    for (let j = 0; j < 11; j++) { const x = -300 + j * 60;
      shapes.push(new SatinShape(diamond, { w: 22, h: 30, color: j % 2 ? '#b8892f' : '#5f7a4a', x, y: Y - 384, range: [m0 + j * .0015, m0 + .006 + j * .0015] }));
      shapes.push(new SatinShape(diamond, { w: 22, h: 30, color: j % 2 ? '#b8892f' : '#5f7a4a', x, y: Y + 384, range: [m0 + .004 + j * .0015, m0 + .01 + j * .0015] })); }
    [[-318, Y - 340], [318, Y - 340], [-318, Y + 340], [318, Y + 340]].forEach(([x, y], j) => shapes.push(new SatinShape(star, { w: 46, h: 46, color: '#5f7a4a', x, y, range: [m0 + .01 + j * .003, m0 + .022 + j * .003] })));
  }
  if (ev.key === 'reception') {
    for (let k = -4; k <= 4; k++) P([[k * 90 - 300, Y - 380], [k * 90 + 300, Y + 380]].map(([x, y]) => [clamp(x, -350, 350), y]), { color: '#a98445', width: 1.4, len: 5, gap: 7, range: [m0, m0 + .024], alpha: .22 });
    shapes.push(new SatinShape(crescent, { w: 80, h: 80, color: '#e3c06a', x: 0, y: Y - 452, range: [m0 + .006, m0 + .018], rot: -.4 }));
    [[-310, Y - 330], [310, Y - 330], [-320, Y + 340], [320, Y + 340], [-250, Y + 370], [250, Y + 370], [-340, Y], [340, Y]].forEach(([x, y], j) =>
      shapes.push(new SatinShape(star, { w: j < 4 ? 44 : 26, h: j < 4 ? 44 : 26, color: '#e3c06a', x, y, range: [m0 + .01 + j * .002, m0 + .02 + j * .002] })));
  }
});

// the thread runs on to the last page of the kantha
const FY = 6680 + OY; // centre of the last page's frame
const HEART = { x: 0, y: 6640 + OY, R: 470 };
const FTOP = HEART.y - 429; // where the portraits stand so each face sits inside one lobe
// points on the outline of (x²+y²-1)³ = x²y³, found by bisection along rays from its centre
function heartPts(cx, cy, R, k = 1) {
  const f = (x, y) => Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y, pts = [];
  for (let i = 0; i <= 160; i++) {
    const a = Math.PI / 2 + i / 160 * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a);
    let lo = 0, hi = 1.6; for (let j = 0; j < 30; j++) { const m = (lo + hi) / 2; f(dx * m, dy * m) < 0 ? lo = m : hi = m; }
    pts.push([cx + dx * lo * R * k, cy - dy * lo * R * k]);
  }
  return pts;
}
const lastY = YE(SEL.length - 1);
P([[0, lastY + 600], [0, FY - 900]], { color: COL.red, width: 3.4, range: [fz(.934), fz(.948)], needle: true, follow: .4 });
P(roundRectPts(0, FY, 1080, 1800, 54), { color: COL.red, width: 3.6, len: 12, gap: 6, range: [fz(.945), fz(.975)], needle: true });
P(zigzag(roundRectPts(0, FY, 1040, 1760, 44), 7), { color: COL.gold, width: 2.4, len: 8, gap: 3, range: [fz(.95), fz(.978)] });
P(roundRectPts(0, FY, 1000, 1720, 36), { color: COL.navy, width: 2.8, len: 10, gap: 6, range: [fz(.955), fz(.98)] });
[[-470, FY - 830, -.8], [470, FY - 830, .8], [-470, FY + 830, -2.35], [470, FY + 830, 2.35]].forEach(([x, y, r], i) =>
  shapes.push(new SatinShape(bud, { w: 46, h: 64, color: COL.red, x, y, rot: r, range: [fz(.965 + i * .003), fz(.978 + i * .003)], outline: '#e7c070' })));
// the heart that holds them
P(heartPts(HEART.x, HEART.y, HEART.R, 1.04), { color: COL.red, width: 3.6, len: 11, gap: 5, range: [fz(.955), fz(.975)], needle: true });
P(heartPts(HEART.x, HEART.y, HEART.R, 1.1), { color: COL.gold, width: 2.6, len: 8, gap: 5, range: [fz(.962), fz(.98)] });
const heartShape = (c, w, h) => { c.beginPath(); c.moveTo(w / 2, h * .95); c.bezierCurveTo(-w * .1, h * .5, w * .15, -h * .05, w / 2, h * .28); c.bezierCurveTo(w * .85, -h * .05, w * 1.1, h * .5, w / 2, h * .95); c.fill(); };
shapes.push(new SatinShape(heartShape, { w: 64, h: 58, color: '#b3192a', x: 0, y: HEART.y - HEART.R - 8, range: [fz(.976), fz(.988)] }));
const finalName = new SatinText(guest, { font: 'Pinyon Script', size: 104, color: '#6a0f1d', x: 0, y: 5965 + OY, range: [fz(.958), fz(.978)], maxW: 880, wrap: true });
if (finalName.lines.length > 1) finalName.y -= (finalName.h - finalName.size * 1.7) / 2;
satins.push(finalName);
satins.push(new SatinText('Fayyaz & Mahreen', { font: 'Pinyon Script', size: 80, color: '#1f2d55', x: 0, y: 7190 + OY, range: [fz(.97), fz(.985)], maxW: 680 }));
// countdown cells, stitched; the digits are re-stitched as time passes, counting to the first celebration this guest is invited to
const CD = { y: 7335 + OY, cells: [-330, -110, 110, 330].map(x => ({ x, val: '', satin: null })), labels: ['DAYS', 'HOURS', 'MINUTES', 'SECONDS'], target: new Date(SEL[0].iso) };
CD.cells.forEach((c, i) => P(roundRectPts(c.x, CD.y, 184, 176, 22), { color: COL.gold, width: 2.6, len: 9, gap: 5, range: [fz(.97 + i * .003), fz(.982 + i * .003)] }));

/* =========================================================
   CAMERA: one continuous move. Each key: [t, x, y, w, h]
   ========================================================= */
const KEYS = [
  [0, 0, -50, 760, 860], [.025, 0, 40, 800, 860],
  [.075, -520, 760, 640, 860], [.15, -520, 790, 560, 760], [.2, -520, 820, 560, 760], [.24, -520, 900, 640, 980],
  [.3, -330, 1330, 860, 900], [.35, 330, 1440, 860, 900],
  [.39, 520, 760, 640, 860], [.46, 520, 790, 560, 760], [.51, 520, 820, 560, 760], [.55, 520, 900, 640, 980],
  [.6, 0, 770, 1600, 1080], [.665, 0, 830, 1500, 1120],
  [.712, 0, 2062, 900, 840], [.74, 0, 2062, 900, 840],
  ...SEL.flatMap(ev => [[ev.r + .012, 0, ev.Y + 30, 940, 1100], [ev.r + .095, 0, ev.Y + 30, 940, 1100]]),
  [fz(.978), 0, FY + 70, 1140, 2150], [fz(1), 0, FY + 70, 1140, 2150]
];
const zoomFor = (w, h) => Math.min(VW / w, VH / h);
function camera(t) {
  let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const a = KEYS[i], b = KEYS[i + 1], u = smoother(clamp((t - a[0]) / (b[0] - a[0])));
  const za = Math.log(zoomFor(a[3], a[4])), zb = Math.log(zoomFor(b[3], b[4]));
  return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u), z: Math.exp(lerp(za, zb, u)) };
}

/* =========================================================
   STATE, INPUT, SOUND
   ========================================================= */
let hintReady = 1e9, lastMove = 0, lastProg = 0;
let started = false, introStart = -1, prog = 0, progS = 0, lenis = null;
const music = $('#music');
let actx = null;
const audio = () => { if (!actx) try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} if (actx && actx.state === 'suspended') actx.resume(); return actx; };
let lastTick = 0;
function tick() { // the soft pop of a needle through cotton
  const a = actx; if (!a || a.state !== 'running') return; const now = a.currentTime; if (now - lastTick < .07) return; lastTick = now;
  const len = Math.floor(a.sampleRate * .02), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const s = a.createBufferSource(); s.buffer = buf; const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2600;
  const g = a.createGain(); g.gain.value = .05; s.connect(f).connect(g).connect(a.destination); s.start();
}
const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener('pointermove', e => { ptr.x = e.clientX / VW - .5; ptr.y = e.clientY / VH - .5; }, { passive: true });
addEventListener('deviceorientation', e => { if (e.gamma == null) return; ptr.x = clamp(e.gamma / 40, -.5, .5); ptr.y = clamp((e.beta - 50) / 40, -.5, .5); });

/* ---------- music: a soft Lambada before the invitation opens, the main song after ---------- */
const intro = $('#intro'); let introGain = null, introOn = false, musicOn = true;
const INTRO_SOFT = .1, INTRO_VOL = .45;
function startIntroMusic(viaGesture) {
  if (started || introOn || !musicOn) return;
  introOn = true;
  const a = viaGesture ? audio() : null;
  if (a && !introGain) { try { const src = a.createMediaElementSource(intro); introGain = a.createGain(); introGain.gain.value = 0; src.connect(introGain).connect(a.destination); } catch (e) {} }
  // starts barely there, then swells once Bismillah has been stitched (about 3.3 s after the doors open)
  if (introGain && a) { const t = a.currentTime, g = introGain.gain; g.cancelScheduledValues(t); g.setValueAtTime(0, t); g.linearRampToValueAtTime(INTRO_SOFT, t + 1.8); g.setValueAtTime(INTRO_SOFT, t + 3.3); g.linearRampToValueAtTime(INTRO_VOL, t + 7); intro.volume = 1; }
  else { intro.volume = INTRO_SOFT; const t0 = performance.now(); const st = () => { const k = clamp((performance.now() - t0 - 3300) / 3700); if (!introOn) return; intro.volume = INTRO_SOFT + (INTRO_VOL - INTRO_SOFT) * k; if (k < 1) requestAnimationFrame(st); }; st(); }
  intro.play().then(() => $('#sound').classList.remove('invite')).catch(() => { introOn = false; });
}
function stopIntroMusic() {
  if (!introOn) return; introOn = false;
  if (introGain && actx) { const t = actx.currentTime; introGain.gain.cancelScheduledValues(t); introGain.gain.setValueAtTime(introGain.gain.value, t); introGain.gain.linearRampToValueAtTime(0, t + 1.4); }
  else { const v0 = intro.volume, t0 = performance.now(); const st = () => { const k = clamp((performance.now() - t0) / 1400); intro.volume = v0 * (1 - k); if (k < 1) requestAnimationFrame(st); }; st(); }
  setTimeout(() => intro.pause(), 1500);
}
// the first touch, click or key anywhere starts it (browsers do not allow sound before that)
['pointerdown', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, e => { if (!started && !e.target.closest?.('#begin,#sound')) startIntroMusic(true); }, { passive: true }));

function begin() {
  if (started) return; started = true; audio();
  if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().catch(() => {});
  stopIntroMusic();
  if (musicOn) { music.volume = 0; music.play().then(() => fadeVol(.7, 3500)).catch(() => {}); }
  if (introStart < 0 || (performance.now() / 1000 - introStart) < 7.6) introStart = performance.now() / 1000 - 7.6; // finish the name now
  $('#begin').classList.remove('on');
  $('#sound').hidden = false; $('#share').hidden = false;
  scrollTo(0, 0); document.body.classList.remove('locked');
  if (!reduced) { lenis = new Lenis({ lerp: .07, wheelMultiplier: .8, touchMultiplier: 1.5 }); if (qs.has('debug')) window.__lenis = lenis; }
  hintReady = performance.now() / 1000 + .9;
}
function fadeVol(to, ms) { const from = music.volume, t0 = performance.now(); const st = () => { const k = clamp((performance.now() - t0) / ms); music.volume = from + (to - from) * k; if (k < 1) requestAnimationFrame(st); }; st(); }
$('#begin').addEventListener('click', begin);
$('#sound').addEventListener('click', () => {
  if (!started && !introOn && musicOn) { startIntroMusic(true); return; } // first press before opening: turn the intro music on
  musicOn = !musicOn; $('#sound').classList.toggle('muted', !musicOn); $('#sound').classList.remove('invite'); $('#sound').setAttribute('aria-label', musicOn ? 'Mute music' : 'Play music');
  if (!started) { musicOn ? startIntroMusic(true) : stopIntroMusic(); return; }
  if (musicOn) { music.play(); fadeVol(.7, 800); } else { fadeVol(0, 500); setTimeout(() => !musicOn && music.pause(), 520); }
});
document.addEventListener('visibilitychange', () => {
  if (!musicOn) return;
  if (!started) { if (introOn) document.hidden ? intro.pause() : intro.play().catch(() => {}); return; }
  document.hidden ? music.pause() : music.play().catch(() => {});
});

/* ---------------- calendar, countdown, keepsake ---------------- */
// event cards and their stitched buttons are written from the data, only for this guest's events
const tagsEl = $('#tags');
SEL.forEach(ev => {
  const card = document.createElement('div');
  card.className = `tag card stagger c-${ev.key}`; card.dataset.fit = '700,800'; card.dataset.at = `0,${ev.Y}`; card.dataset.r = `${ev.r + .058},${ev.r + D + .004}`;
  card.innerHTML = `<span class="pre">${ev.pre}</span><h3>${ev.title}</h3>${ev.sub ? `<p class="sub">${ev.sub}</p>` : ''}
    <div class="when"><span>${ev.day}</span><b>${ev.dd}</b><span>Jan 2027</span></div><p class="time">${ev.time}</p>
    <p class="venue">${ev.venue}</p><p class="addr">${ev.addr}</p>${ev.hosts ? `<p class="hosts"><span>Awaiting you</span>${ev.hosts}</p>` : ''}
    <p class="cd" data-cd="${ev.iso}"></p><p class="hint">${ev.hint}</p>`;
  const acts = document.createElement('div');
  acts.className = 'tag acts'; acts.dataset.fit = '780,200'; acts.dataset.at = `0,${ev.Y + 530}`; acts.dataset.r = `${ev.r + .066},${ev.r + D + .004}`; acts.setAttribute('data-act', '');
  acts.innerHTML = `<button data-ics="${ev.key}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.6"/></svg><span>Add to calendar</span></button>
    <a target="_blank" rel="noopener" href="${ev.map}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg><span>Directions</span></a>`;
  tagsEl.append(card, acts);
});
const forTag = $('.f-for'), cdTag = $('.t-cd'), first = SEL[0];
forTag.dataset.at = `0,${finalName.y - finalName.h / 2 - 12}`; forTag.dataset.r = `${fz(.955)},${TOTAL + 1}`;
cdTag.dataset.at = `0,${7472 + OY}`; cdTag.dataset.r = `${fz(.975)},${TOTAL + 1}`;
cdTag.innerHTML = `until the celebrations begin<br><small>${first.title} · ${first.day}, ${+first.dd} January 2027</small>`;
const leadTag = $('.t-lead'), forIntro = $('.t-for');
leadTag.dataset.at = `0,${nmY + 34}`; // the line grows downward from just under the name
if (nameS.lines.length > 1) forIntro.dataset.at = `0,${nameS.y - nameS.h / 2 - 90}`;
document.querySelectorAll('[data-ics]').forEach(b => b.addEventListener('click', () => {
  const ev = EV.find(e => e.key === b.dataset.ics), [t, st, en, loc] = ev.ics;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Fayyaz & Mahreen//Kantha//EN', 'BEGIN:VEVENT', `UID:${ev.key}-2027@fayyazwedsmahreen`, 'DTSTAMP:20261201T000000Z',
    `DTSTART:${st}`, `DTEND:${en}`, `SUMMARY:${t}`, `LOCATION:${loc.replace(/,/g, '\\,')}`, 'DESCRIPTION:With love from the families of S.M. Fayyaz Amin & Mahreen Fatima Islam', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = `${ev.key}.ics`; a.click();
}));
function countdowns() {
  document.querySelectorAll('[data-cd]').forEach(el => {
    const d = Math.ceil((new Date(el.dataset.cd) - Date.now()) / 864e5);
    el.textContent = d > 1 ? `In ${d} days` : d === 1 ? 'Tomorrow' : d === 0 ? 'Today' : 'With gratitude to all who came';
  });
}
countdowns(); setInterval(countdowns, 6e4);

/* =========================================================
   PORTRAITS
   ========================================================= */
const pG = new LivingPortrait($('#pGroom'), gImg, gMap, figs.groom, { wind: .3, breath: 1.35, sway: 1.15, head: 1.7, glass: 1, thread: [.15, .22, .42], clipB: G.clipB, clipL: G.clipL, clipR: G.clipR });
const pB = new LivingPortrait($('#pBride'), bImg, bMap, figs.bride, { wind: 1, breath: 1, sway: .55, head: 1, glass: 0, thread: [.64, .14, .17], clipB: B.clipB, clipL: B.clipL, clipR: B.clipR });
const portraits = [[pG, G, $('#pGroom')], [pB, B, $('#pBride')]];
bakeFaces(gImg, bImg);
const handImg = new Image(); handImg.src = 'assets/img/hand.webp'; setHandImage(handImg);
portraits.forEach(([, g, el], k) => {
  el.style.width = g.W + 'px'; el.style.height = g.H + 'px';
  const W = 470, cx = k ? 215 : -215, left = cx - g.meta.neck[0] * W, top = FTOP, Hf = W * g.H / g.W;
  g.fin = { left, top, s: W / g.W };
  portraits[k][0].setHeart([(HEART.x - left) / W, (HEART.y - top) / Hf, HEART.R / W, HEART.R / Hf]);
});
function placement(g, t) { // arch window, or flying into the last page side by side
  const k = smoother(clamp((t - fz(.942)) / .036));
  if (k <= 0) return { left: g.left, top: g.top, s: 1, a: 1, heart: 0 };
  const f = g.fin;
  return { left: f.left, top: f.top - (1 - k) * 900, s: f.s * (.82 + .18 * k), a: k, heart: k };
}

/* =========================================================
   DRAWING
   ========================================================= */
let sceneOn = false, t_ = 0;
function drawWorld(ctx, cam, W, H, dpr, time) {
  const z = cam.z;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // the table beneath the cloth
  const tg = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * .8);
  tg.addColorStop(0, '#3a271a'); tg.addColorStop(1, '#170f0a'); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * (W / 2 - cam.x * z), dpr * (H / 2 - cam.y * z));
  const view = [cam.x - W / 2 / z, cam.y - H / 2 / z, cam.x + W / 2 / z, cam.y + H / 2 / z];
  // the cloth
  const cl = [Math.max(view[0], CLOTH.L), Math.max(view[1], CLOTH.T), Math.min(view[2], CLOTH.R), Math.min(view[3], CLOTH.B)];
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 40 * z * dpr; ctx.shadowOffsetY = 14 * z * dpr;
  ctx.fillStyle = '#efe4cd'; ctx.beginPath(); ctx.roundRect(CLOTH.L, CLOTH.T, CLOTH.R - CLOTH.L, CLOTH.B - CLOTH.T, 18); ctx.fill();
  ctx.restore();
  if (cl[2] > cl[0] && cl[3] > cl[1]) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(CLOTH.L, CLOTH.T, CLOTH.R - CLOTH.L, CLOTH.B - CLOTH.T, 18); ctx.clip();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = clamp((z - .05) / .25); ctx.fillStyle = weavePat; ctx.fillRect(cl[0], cl[1], cl[2] - cl[0], cl[3] - cl[1]);
    ctx.globalAlpha = .9; ctx.fillStyle = mottlePat; ctx.fillRect(cl[0], cl[1], cl[2] - cl[0], cl[3] - cl[1]);
    ctx.restore();
  }
  // each celebration's opening scene, then its appliqué patch laid on top
  sceneOn = false;
  for (const p of patches) { const [a, b] = p.scene; const k = clamp((t_ - a) / (b - a)), out = p.f;
    if (k > 0 && out < 1 && p.cy - 1200 < view[3] && p.cy + 1200 > view[1]) { SCENES[p.key](ctx, k, out, p.cx, p.cy, time); if (k < 1) sceneOn = true; } }
  // appliqué patches, laid down onto the cloth
  for (const p of patches) {
    const f = p.f; if (f <= 0) continue;
    const e = smoother(f), s = 1 + (1 - e) * .05, x = p.cx - p.w / 2, y = p.cy - p.h / 2;
    if (y > view[3] || y + p.h < view[1]) continue;
    ctx.save(); ctx.globalAlpha = e;
    ctx.translate(p.cx, p.cy); ctx.scale(s, s); ctx.translate(-p.cx, -p.cy);
    ctx.shadowColor = 'rgba(40,20,5,.4)'; ctx.shadowBlur = (6 + 26 * (1 - e)) * z * dpr; ctx.shadowOffsetY = (3 + 18 * (1 - e)) * z * dpr;
    ctx.fillStyle = p.color; ctx.beginPath(); ctx.roundRect(x, y, p.w, p.h, 26); ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.clip(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = e * clamp((z - .05) / .25);
    ctx.fillStyle = weavePat; ctx.fillRect(x, y, p.w, p.h);
    ctx.restore();
  }
  drawHenna(ctx, time);
  for (const p of paths) p.draw(ctx, view, z * dpr);
  for (const s of shapes) s.draw(ctx, view);
  drawCountdown(ctx, view);
  for (const s of satins) s.draw(ctx, view);
  introUnder.draw(ctx, view, z * dpr); introHeart.draw(ctx, view);
  for (const s of introSatins) s.draw(ctx, view);
  return view;
}

const needles = [new Needle(COL.red), new Needle(COL.navy)];
let rest = { x: ne[0], y: ne[1], a: -.5, anchor: ne };
const toScreen = (cam, x, y) => [VW / 2 + (x - cam.x) * cam.z, VH / 2 + (y - cam.y) * cam.z];

/* anchored text */
const tags = [...document.querySelectorAll('.tag')].map(el => {
  const [x, y] = el.dataset.at.split(',').map(Number), [a, b] = el.dataset.r.split(',').map(Number);
  const kids = el.classList.contains('stagger') ? [...el.children] : null;
  const g = { el, x, y, a, b, kids, act: el.hasAttribute('data-act'), fit: el.dataset.fit ? el.dataset.fit.split(',').map(Number) : null, top: el.hasAttribute('data-top'), intro: el.classList.contains('t-for') ? 2.9 : el.classList.contains('t-lead') ? 7.3 : null, o: -1 };
  el.addEventListener('refit', () => { g.wh = null; });
  return g;
});


/* =========================================================
   INTERACTIONS: mehndi, gaye holud, reception
   ========================================================= */
const henna = [], trail = [], dust = [], petals = [], sparks = [];
const HENNA = '#7a2f0c';
function chime() { const a = audio(); if (!a) return; const t0 = a.currentTime;
  [1318.5, 1760, 2637].forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; o.type = 'sine';
    g.gain.setValueAtTime(0, t0 + i * .07); g.gain.linearRampToValueAtTime(.06 / (i + 1), t0 + i * .07 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + i * .07 + 1.6);
    o.connect(g).connect(a.destination); o.start(t0 + i * .07); o.stop(t0 + i * .07 + 1.7); }); }
function whoosh() { const a = audio(); if (!a) return; const len = a.sampleRate * .6, b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len) ** 2;
  const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .7;
  const g = a.createGain(); g.gain.value = .12; s.connect(f).connect(g).connect(a.destination); s.start(); }
function patchAt(x, y) { return patches.find(p => p.f >= 1 && Math.abs(x - p.cx) < p.w / 2 - 10 && Math.abs(y - p.cy) < p.h / 2 - 10); }
function act(p, x, y) {
  const now = performance.now() / 1000;
  if (p.key === 'mehndi') { henna.push({ x, y, t0: now, r: rnd(62, 88), rot: rnd(0, 6.3), k: Math.floor(rnd(0, 3)) }); if (henna.length > 40) henna.shift(); tick(); buzz(8); }
  if (p.key === 'holud') {
    for (let i = 0; i < 70; i++) { const a = rnd(0, 6.3), v = rnd(2, 12); dust.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, life: 0, max: rnd(55, 100), r: rnd(4, 12), c: ['#e88a0c', '#d96a00', '#f2b705', '#c4161c'][i % 4] }); }
    for (let i = 0; i < 26; i++) { const a = rnd(-2.8, -.35), v = rnd(6, 16); petals.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(0, 6.3), vr: rnd(-.2, .2), life: 0, max: rnd(160, 260), w: rnd(18, 30), c: ['#e86a0a', '#d4380d', '#f39c12', '#c4161c'][i % 4] }); }
    whoosh(); buzz(14);
  }
  if (p.key === 'wedding') {
    for (let i = 0; i < 30; i++) { const a = rnd(-2.9, -.25), v = rnd(5, 14); petals.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(0, 6.3), vr: rnd(-.15, .15), life: 0, max: rnd(180, 280), w: rnd(16, 26), c: ['#b3192a', '#d64561', '#e88a9a', '#8f0f22'][i % 4] }); }
    chime(); buzz(12);
  }
  if (p.key === 'reception') {
    const hue = Math.random() < .5;
    for (let i = 0; i < 70; i++) { const a = i / 70 * 6.283 + rnd(-.05, .05), v = rnd(6, 14); sparks.push({ x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rnd(50, 80), c: hue ? '255,214,140' : '255,236,196' }); }
    chime(); buzz([10, 30, 10]);
  }
}
function demo(p) {
  if (p.key === 'mehndi') { act(p, -230, p.cy + 260); setTimeout(() => act(p, 240, p.cy + 230), 500); }
  if (p.key === 'holud') act(p, 0, p.cy - 200);
  if (p.key === 'reception') { act(p, -200, p.cy - 220); setTimeout(() => act(p, 210, p.cy - 160), 450); }
  if (p.key === 'wedding') act(p, 0, p.cy - 260);
}
const buzz = pat => { try { navigator.vibrate && navigator.vibrate(pat); } catch (e) {} };
let dragging = false;
addEventListener('pointerdown', e => {
  if (!started || e.target.closest?.('button,a,input,#shareDlg,#saveDlg')) return;
  const c = lastCam, x = c.x + (e.clientX - VW / 2) / c.z, y = c.y + (e.clientY - VH / 2) / c.z, p = patchAt(x, y);
  if (p) { act(p, x, y); dragging = p.key === 'mehndi' && e.pointerType === 'mouse'; }
});
addEventListener('pointerup', () => { dragging = false; });
addEventListener('pointermove', e => {
  if (!dragging) return;
  const c = lastCam, x = c.x + (e.clientX - VW / 2) / c.z, y = c.y + (e.clientY - VH / 2) / c.z, p = patchAt(x, y);
  if (!p || p.key !== 'mehndi') return;
  const l = trail[trail.length - 1];
  if (!l || Math.hypot(l.x - x, l.y - y) > 9) { trail.push({ x, y, r: rnd(2.6, 4.2) }); if (trail.length > 1600) trail.shift(); }
}, { passive: true });

function drawHenna(ctx, time) {
  const now = performance.now() / 1000;
  ctx.save(); ctx.fillStyle = HENNA;
  ctx.globalAlpha = .9; ctx.beginPath(); for (const d of trail) { ctx.moveTo(d.x + d.r, d.y); ctx.arc(d.x, d.y, d.r, 0, 7); } ctx.fill();
  for (const h of henna) {
    const a = clamp((now - h.t0) / 1.6), R = h.r;
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.rot);
    ctx.beginPath(); ctx.arc(0, 0, R * .12 * smoother(clamp(a * 4)), 0, 7); ctx.fill();
    for (let k = 0; k < 3; k++) { // rings of dots
      const n = 8 + k * 6, rr = R * (.26 + k * .2), show = clamp(a * 3.2 - k * .5);
      ctx.beginPath(); for (let i = 0; i < n * show; i++) { const an = i / n * 6.283, dr = (k === 2 ? 2.6 : 2.1) * (1 + (h.k === 1 && i % 2 ? .4 : 0));
        ctx.moveTo(Math.cos(an) * rr + dr, Math.sin(an) * rr); ctx.arc(Math.cos(an) * rr, Math.sin(an) * rr, dr, 0, 7); } ctx.fill();
    }
    const pet = clamp(a * 2.2 - .9), np = h.k === 2 ? 6 : 8; // petals
    for (let i = 0; i < np * pet; i++) { const an = i / np * 6.283; ctx.save(); ctx.rotate(an); ctx.translate(R * .78, 0);
      ctx.beginPath(); ctx.moveTo(-R * .16, 0); ctx.quadraticCurveTo(0, -R * .14, R * .22, 0); ctx.quadraticCurveTo(0, R * .14, -R * .16, 0); ctx.fill();
      ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.ellipse(0, 0, R * .07, R * .035, 0, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; ctx.restore(); }
    ctx.restore();
  }
  ctx.restore();
}
function drawFx(ctx, time, dt, cam) {
  // fairy lights over the reception patch
  const rp = patches.find(p => p.key === 'reception');
  if (rp && rp.f > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i <= 14; i++) { const u = i / 14, x = -330 + u * 660, y = rp.cy - 392 + Math.sin(u * Math.PI) * 34, tw = .55 + .45 * Math.sin(time * 2.3 + i * 1.7);
      const g = ctx.createRadialGradient(x, y, 0, x, y, 22); g.addColorStop(0, `rgba(255,226,160,${.9 * tw * rp.f})`); g.addColorStop(1, 'rgba(255,200,120,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 22, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  // turmeric dust
  for (let i = dust.length - 1; i >= 0; i--) { const d = dust[i]; d.life += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= .94; d.vy = d.vy * .94 + .05 * dt;
    if (d.life > d.max) { dust.splice(i, 1); continue; }
    ctx.globalAlpha = (1 - d.life / d.max) * .9; ctx.fillStyle = d.c; ctx.beginPath(); ctx.arc(d.x, d.y, d.r * (1 + d.life / d.max), 0, 7); ctx.fill(); }
  // marigold petals tumbling down
  for (let i = petals.length - 1; i >= 0; i--) { const p = petals[i]; p.life += dt; p.x += p.vx * dt + Math.sin(p.life * .08) * .6; p.y += p.vy * dt; p.vx *= .985; p.vy = Math.min(p.vy + .16 * dt, 2.4); p.r += p.vr * dt;
    if (p.life > p.max) { petals.splice(i, 1); continue; }
    ctx.globalAlpha = clamp((p.max - p.life) / 40); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, .55 + .45 * Math.sin(p.life * .15));
    ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(0, 0, p.w, p.w * .55, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(110,30,0,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-p.w * .8, 0); ctx.lineTo(p.w * .8, 0); ctx.stroke(); ctx.restore(); }
  // gold sparks with short trails
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.life += dt; s.px = s.x; s.py = s.y; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= .955; s.vy = s.vy * .955 + .07 * dt;
    if (s.life > s.max) { sparks.splice(i, 1); continue; }
    const a = 1 - s.life / s.max, fl = .6 + .4 * Math.sin(s.life * .9 + i);
    ctx.strokeStyle = `rgba(${s.c},${a * fl})`; ctx.lineWidth = 6 * a + 2; ctx.beginPath(); ctx.moveTo(s.px - s.vx * 2, s.py - s.vy * 2); ctx.lineTo(s.x, s.y); ctx.stroke(); }
  ctx.restore(); ctx.globalAlpha = 1;
}

/* =========================================================
   COUNTDOWN, stitched
   ========================================================= */
function updateCountdown(time, t) {
  if (t < fz(.968)) return;
  let ms = Math.max(0, CD.target - Date.now());
  const v = [Math.floor(ms / 864e5), Math.floor(ms / 36e5) % 24, Math.floor(ms / 6e4) % 60, Math.floor(ms / 1e3) % 60].map(n => String(n).padStart(2, '0'));
  CD.cells.forEach((c, i) => {
    if (c.val === v[i]) return;
    c.val = v[i];
    if (c.satin) { c.prev = c.satin; c.prevT = time; }
    c.satin = new SatinText(v[i], { font: 'Cinzel', weight: '700', size: 80, color: i === 3 ? '#a3242c' : '#1f2d55', x: c.x, y: CD.y - 12, range: [time + (c.prev ? .12 : .5 + i * .3), time + (c.prev ? .78 : 1.4 + i * .3)], maxW: 160, angle: -1.2 });
  });
}
function drawCountdown(ctx, view) {
  if (!CD.cells[0].satin) return;
  const now = performance.now() / 1000;
  ctx.save(); ctx.fillStyle = '#7a5a3c'; ctx.font = '600 17px "Cormorant Garamond"'; ctx.textAlign = 'center';
  CD.cells.forEach((c, i) => {
    if (c.prev) { // the old number is unpicked: it lifts and fades as the new one is sewn
      const k = clamp((now - c.prevT) / .35);
      if (k < 1) { ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(0, -k * 14); c.prev.draw(ctx, view); ctx.restore(); } else c.prev = null;
    }
    c.satin.setProgress(now); c.satin.draw(ctx, view);
    ctx.fillText(CD.labels[i].split('').join(String.fromCharCode(8202)), c.x, CD.y + 66);
  });
  ctx.restore();
}

/* =========================================================
   SAVE: a finished invitation card as an image
   ========================================================= */
async function makeCard() {
  const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const wp = x.createPattern(weave.canvas, 'repeat'); wp.setTransform(new DOMMatrix([1 / 3, 0, 0, 1 / 3, 0, 0]));
  const mp = x.createPattern(mottle, 'repeat'); mp.setTransform(new DOMMatrix([2, 0, 0, 2, 0, 0]));
  x.fillStyle = '#efe4cd'; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'multiply'; x.fillStyle = wp; x.fillRect(0, 0, W, H); x.fillStyle = mp; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
  const full = (p) => { p.f = 1; p.draw(x, [-1e5, -1e5, 1e5, 1e5], 1); };
  full(new StitchPath(roundRectPts(W / 2, H / 2, W - 60, H - 60, 40), { color: COL.red, width: 4, len: 13, gap: 6 }));
  full(new StitchPath(zigzag(roundRectPts(W / 2, H / 2, W - 96, H - 96, 32), 7), { color: COL.gold, width: 2.6, len: 9, gap: 3 }));
  full(new StitchPath(roundRectPts(W / 2, H / 2, W - 130, H - 130, 26), { color: COL.navy, width: 3, len: 11, gap: 6 }));
  const satin = (txt, o) => { const s = new SatinText(txt, o); s.f = 1; s.draw(x, [-1e5, -1e5, 1e5, 1e5]); return s; };
  satin('بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', { font: 'Amiri', size: 46, color: '#9a6a17', x: W / 2, y: 140, rtl: true, maxW: 520 });
  x.fillStyle = '#7a5a3c'; x.textAlign = 'center'; x.font = '600 22px "Cormorant Garamond"';
  const gs = satin(guest, { font: 'Pinyon Script', size: 96, color: '#6a0f1d', x: W / 2, y: 300, maxW: 860, wrap: true });
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#7a5a3c'; x.textAlign = 'center'; x.font = '600 22px "Cormorant Garamond"';
  x.fillText('S T I T C H E D   F O R', W / 2, Math.min(222, 300 - gs.h / 2 + 8));
  const lift = gs.lines.length > 1 ? (gs.h - gs.size * 1.7) / 2 : 0;
  // the couple, held in one heart (same geometry as the last page, scaled down)
  const now = performance.now() / 1000, sc = .7 - (lift ? .06 : 0), top = 482 + lift * .6, ox0 = W / 2;
  const hy = top + (HEART.y - FTOP) * sc;
  full(new StitchPath(heartPts(ox0, hy, HEART.R * sc, 1.04), { color: COL.red, width: 3.4, len: 11, gap: 5 }));
  full(new StitchPath(heartPts(ox0, hy, HEART.R * sc, 1.1), { color: COL.gold, width: 2.4, len: 8, gap: 5 }));
  portraits.forEach(([lp, g, el], k) => {
    lp.render(now, 1, [(k ? -1 : 1) * .3, 0], 1);
    const dw = 470 * sc, dh = dw * g.H / g.W, cx = ox0 + (k ? 215 : -215) * sc;
    x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(el, cx - g.meta.neck[0] * dw, top, dw, dh);
  });
  const hs = new SatinShape(heartShape, { w: 56, h: 50, color: '#b3192a', x: ox0, y: hy - HEART.R * sc - 6 }); hs.f = 1; hs.draw(x, [-1e5, -1e5, 1e5, 1e5]);
  satin('Fayyaz & Mahreen', { font: 'Pinyon Script', size: 68, color: '#1f2d55', x: W / 2, y: 1190, maxW: 640 });
  x.fillStyle = '#4a362a'; x.font = 'italic 25px "Cormorant Garamond"'; x.textAlign = 'center';
  x.fillText('S.M. Fayyaz Amin & Mahreen Fatima Islam', W / 2, 1252);
  const evs = SEL.map(e => e.row), n = evs.length, gap = 14, area = 1800 - 1272, rh = Math.min(164, (area - gap * (n - 1)) / n), k = rh / 164;
  evs.forEach(([name, day, mon, time, venue, bg, tc, fc], i) => {
    const y = 1272 + i * (rh + gap) + (n < 3 ? (area - n * rh - (n - 1) * gap) / 2 : 0), L = 120, R = W - 120;
    x.save(); x.shadowColor = 'rgba(40,20,5,.35)'; x.shadowBlur = 16; x.shadowOffsetY = 6; x.fillStyle = bg; x.beginPath(); x.roundRect(L, y, R - L, rh, 22); x.fill(); x.restore();
    x.save(); x.beginPath(); x.roundRect(L, y, R - L, rh, 22); x.clip(); x.globalCompositeOperation = 'multiply'; x.fillStyle = wp; x.fillRect(L, y, R - L, rh); x.restore();
    full(new StitchPath(roundRectPts(W / 2, y + rh / 2, R - L - 22, rh - 22, 16), { color: tc, width: 2.4, len: 9, gap: 5 }));
    x.textAlign = 'center'; x.fillStyle = tc; x.font = `700 ${66 * k}px "Cinzel"`; x.fillText(day, L + 105, y + rh * .6);
    x.fillStyle = fc; x.font = `600 ${14 * Math.max(k, .8)}px "Cinzel"`; x.fillText(mon, L + 105, y + rh * .8);
    x.fillStyle = tc; x.globalAlpha = .5; x.fillRect(L + 200, y + rh * .16, 1.5, rh * .68); x.globalAlpha = 1;
    x.textAlign = 'left'; x.fillStyle = tc; x.font = `${64 * k}px "Pinyon Script"`; x.fillText(name, L + 236, y + rh * .45);
    x.fillStyle = fc; x.font = `600 ${18 * Math.max(k, .82)}px "Cinzel"`; x.fillText(time.toUpperCase(), L + 240, y + rh * .66);
    x.font = `italic ${25 * Math.max(k, .82)}px "Cormorant Garamond"`; x.fillText(venue, L + 240, y + rh * .85);
  });
  x.textAlign = 'center'; x.fillStyle = '#7a5a3c'; x.font = 'italic 24px "Cormorant Garamond"';
  x.fillText('Your blessings will add colour to the new journey.', W / 2, 1834);
  return new Promise(r => c.toBlob(r, 'image/png'));
}
if (qs.has('debug')) window.__makeCard = makeCard;
let svFile = null, svURL = '';
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
$('#download').addEventListener('click', async () => {
  const btn = $('#download'); btn.disabled = true; btn.querySelector('span').textContent = 'Stitching your card';
  try {
    const blob = await makeCard(), name = 'Fayyaz-Mahreen-Invitation.png';
    svFile = new File([blob], name, { type: 'image/png' });
    if (svURL) URL.revokeObjectURL(svURL); svURL = URL.createObjectURL(blob);
    $('#svImg').src = svURL; $('#svDown').href = svURL;
    $('#svTip').textContent = isIOS ? 'Press and hold the picture, then tap Save to Photos.' : matchMedia('(pointer:coarse)').matches ? 'Tap Download to keep it in your gallery, or press and hold the picture.' : 'Download it, or right-click the picture to copy it.';
    $('#svShare').hidden = !(navigator.canShare && navigator.canShare({ files: [svFile] }));
    $('#saveDlg').hidden = false; if (lenis) lenis.stop();
  } finally { btn.disabled = false; btn.querySelector('span').textContent = 'Save invitation'; }
});
const svClose = () => { $('#saveDlg').hidden = true; if (lenis) lenis.start(); };
$('#svClose').addEventListener('click', svClose);
$('#saveDlg').addEventListener('click', e => { if (e.target.id === 'saveDlg') svClose(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#saveDlg').hidden) svClose(); });
$('#svShare').addEventListener('click', () => { navigator.share({ files: [svFile], title: 'Fayyaz & Mahreen' }).catch(() => {}); });

/* =========================================================
   SHARE: make a personal link for someone else
   ========================================================= */
const dlg = $('#shareDlg'), shName = $('#shName'), shCopy = $('#shCopy'), shSend = $('#shSend');
const shPick = new Set(EV.map(e => e.code));
const linkFor = n => { const ev = EV.filter(e => shPick.has(e.code)).map(e => e.code).join('');
  return location.origin + location.pathname + '?to=' + n.trim().replace(/\s+/g, '-').split('-').map(encodeURIComponent).join('-') + (ev.length < EV.length ? '&e=' + ev : ''); };
$('#shEvs').innerHTML = EV.map(e => `<button type="button" class="sh-ev" data-code="${e.code}" aria-pressed="true" style="--c:${e.row[5]};--t:${e.row[6]}"><i></i><span>${e.title}</span><small>${+e.dd} Jan</small></button>`).join('');
$('#shEvs').addEventListener('click', e => { const b = e.target.closest('.sh-ev'); if (!b) return;
  const c = b.dataset.code; shPick.has(c) ? shPick.delete(c) : shPick.add(c); b.setAttribute('aria-pressed', shPick.has(c)); shUpdate(); });
let shTimer = 0;
function shUpdate() {
  const n = shName.value.replace(/\s+/g, ' ').trim();
  shCopy.disabled = shSend.disabled = !n || !shPick.size;
  $('#shLink').textContent = n ? linkFor(n) : '';
  const pv = $('#shPrev'); clearTimeout(shTimer);
  shTimer = setTimeout(() => { pv.textContent = n || '\u00a0'; pv.classList.remove('pulse'); void pv.offsetWidth; pv.classList.add('pulse'); }, 220);
  shCopy.classList.remove('done'); shCopy.querySelector('span').textContent = 'Copy link';
}
function shOpen() { dlg.hidden = false; shName.value = ''; shUpdate(); setTimeout(() => shName.focus(), 60); if (lenis) lenis.stop(); }
function shClose() { dlg.hidden = true; if (lenis) lenis.start(); $('#share').focus(); }
$('#share').addEventListener('click', shOpen);
$('#shClose').addEventListener('click', shClose);
dlg.addEventListener('click', e => { if (e.target === dlg) shClose(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !dlg.hidden) shClose(); });
shName.addEventListener('input', shUpdate);
shName.addEventListener('keydown', e => { if (e.key === 'Enter' && !shCopy.disabled) shCopy.click(); });
if (navigator.share) shSend.hidden = false;
shCopy.addEventListener('click', async () => {
  const url = linkFor(shName.value);
  try { await navigator.clipboard.writeText(url); }
  catch (e) { const ta = document.createElement('textarea'); ta.value = url; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
  shCopy.classList.add('done'); shCopy.querySelector('span').textContent = 'Link copied';
});
shSend.addEventListener('click', () => {
  const n = shName.value.replace(/\s+/g, ' ').trim();
  navigator.share({ title: 'Fayyaz & Mahreen', text: `${n}, you are invited to the wedding of Fayyaz and Mahreen.`, url: linkFor(n) }).catch(() => {});
});

/* =========================================================
   LOOP
   ========================================================= */
let last = performance.now(), stitchCount = 0, lastCam = { x: 0, y: 0, z: 1 };
function frame(now) {
  requestAnimationFrame(frame);
  const dt = clamp((now - last) / 16.67, .2, 3); last = now;
  const time = now / 1000, it = introStart < 0 ? 0 : time - introStart;

  // scroll → story progress
  const max = document.documentElement.scrollHeight - VH;
  prog = started && max > 0 ? clamp(scrollY / max) * TOTAL : 0;
  progS += (prog - progS) * (1 - Math.pow(1 - .14, dt));
  const t = progS; t_ = t;

  for (const s of introSatins) s.setProgress(it);
  introUnder.setProgress(it); introHeart.setProgress(it);
  for (const p of paths) p.setProgress(t);
  for (const p of over_paths) p.setProgress(t);
  for (const s of shapes) s.setProgress(t);
  for (const s of satins) s.setProgress(t);
  for (const p of patches) { const [a, b] = p.range; p.f = clamp((t - a) / (b - a)); }

  // camera with a breath of parallax
  ptr.sx += (ptr.x - ptr.sx) * .04; ptr.sy += (ptr.y - ptr.sy) * .04;
  const cam = camera(t);
  for (const p of paths) if (p.follow && p.f > 0 && p.f < 1) { // lean the camera toward a travelling needle
    const h = p.head(), k = p.follow * Math.sin(Math.PI * p.f); cam.x = lerp(cam.x, h.x, k); cam.y = lerp(cam.y, h.y, k); }
  cam.x += ptr.sx * 24 / cam.z * .5; cam.y += ptr.sy * 18 / cam.z * .5;
  if (!reduced) { cam.x += Math.sin(time * .21) * 3; cam.y += Math.cos(time * .17) * 3; }

  for (const sh of shapes) if (sh.sway) { sh.rot = Math.sin(time * 1.3 + sh.sway.ph) * .12; sh.y = sh.sway.y0 + Math.sin(time * 1.1 + sh.sway.ph) * 3; }
  updateCountdown(time, t);
  drawWorld(wx, cam, VW, VH, DPR, time);
  lastCam = cam;

  // portraits ride on the same camera
  const together = smoother(clamp((t - .58) / .06)) * (1 - smoother(clamp((t - .7) / .05)));
  portraits.forEach(([lp, g, el], k) => {
    const rv = clamp((t - g.reveal[0]) / (g.reveal[1] - g.reveal[0]));
    const pl = placement(g, t);
    const [sx, sy] = toScreen(cam, pl.left, pl.top), w = g.W * cam.z * pl.s, h = g.H * cam.z * pl.s;
    const on = rv > 0 && sx < VW && sx + w > 0 && sy < VH && sy + h > 0;
    el.style.visibility = on ? 'visible' : 'hidden';
    if (!on) return;
    el.style.transform = `translate3d(${sx}px,${sy}px,0) scale(${cam.z * pl.s})`;
    el.style.opacity = pl.a;
    const fin = t > fz(.97) ? (k ? -1 : 1) * .45 : 0;
    const look = [(k ? -1 : 1) * .55 * together + fin + ptr.sx * .5, ptr.sy * .4];
    lp.render(time, smoother(rv), look, pl.heart);
  });

  // overlay: silhouette stitches sit on top of the painted patch, then the needles
  ox.setTransform(1, 0, 0, 1, 0, 0); ox.clearRect(0, 0, over.width, over.height);
  ox.setTransform(DPR * cam.z, 0, 0, DPR * cam.z, DPR * (VW / 2 - cam.x * cam.z), DPR * (VH / 2 - cam.y * cam.z));
  const view = [cam.x - VW / 2 / cam.z, cam.y - VH / 2 / cam.z, cam.x + VW / 2 / cam.z, cam.y + VH / 2 / cam.z];
  for (const p of over_paths) p.draw(ox, view, cam.z * DPR);
  drawFx(ox, time, dt, cam);
  ox.setTransform(DPR, 0, 0, DPR, 0, 0);

  // which needles are working?
  const work = [];
  const cdSat = t > fz(.968) ? CD.cells.map(c => c.satin).filter(Boolean).reverse() : [];
  for (const s of [...cdSat, ...introSatins, ...satins]) if (s.f > 0 && s.f < 1) work.push({ h: s.front(time), anchor: null, col: s.color });
  for (const p of [...paths, ...over_paths, introUnder]) if (p.needle && p.f > 0 && p.f < 1) work.push({ h: p.head(), anchor: p.tail(), col: p.color });
  let n = 0;
  for (const p of [...paths, ...over_paths]) if (p.needle) n += Math.floor(p.f * p.st.length);
  if (n !== stitchCount) { if (started && Math.abs(n - stitchCount) < 6) tick(); stitchCount = n; }
  if (work[0]) { const w = work[0]; rest = { x: w.h.x, y: w.h.y, a: w.h.a, anchor: w.anchor || [w.h.x, w.h.y] }; }
  needles.forEach((nd, i) => {
    const w = work[i];
    let tx, ty, ta, anchor, phase = 0, under = false, show = true;
    if (w) { [tx, ty] = toScreen(cam, w.h.x, w.h.y); ta = w.h.a; anchor = toScreen(cam, ...(w.anchor || [w.h.x, w.h.y])); phase = w.h.phase; under = w.h.under; nd.color = w.col; }
    else if (i === 0 && introStart >= 0) { // resting needle hovers beside the last stitch
      [tx, ty] = toScreen(cam, rest.x, rest.y); tx += 26 + Math.sin(time * 1.1) * 6; ty -= 34 + Math.cos(time * .9) * 6; ta = -.9 + Math.sin(time * .7) * .08;
      anchor = toScreen(cam, ...rest.anchor); phase = .5;
      show = !sceneOn && (t < F0 + .006 || t > fz(.972));
    } else { show = false; [tx, ty] = [nd.x, nd.y]; ta = nd.a; anchor = nd.anchor || [tx, ty]; }
    nd.update(tx, ty, ta, anchor, phase, under, show, dt);
    nd.draw(ox);
  });

  // anchored text
  for (const g of tags) {
    let o = clamp((t - g.a) / .012) * (1 - clamp((t - g.b) / .012));
    if (g.intro != null) o = Math.min(clamp((it - g.intro) / 1.2), 1 - clamp((t - g.b + .012) / .012));
    if (Math.abs(o - g.o) > .002) { g.el.style.opacity = o; g.el.style.visibility = o > .01 ? 'visible' : 'hidden'; g.o = o; }
    if (g.kids) { const local = (t - g.a) / (g.b - g.a); g.kids.forEach((c, i) => c.classList.toggle('in', o > .3 && local > .03 + i * .045)); }
    if (g.act) g.el.classList.toggle('show', o > .9);
    if (o > .01) { const [sx, sy] = toScreen(cam, g.x, g.y); let sc = 1;
      if (g.fit) { if (!g.wh) g.wh = [g.el.offsetWidth, g.el.offsetHeight]; sc = Math.min(1, g.fit[0] * cam.z / g.wh[0], g.fit[1] * cam.z / g.wh[1]); }
      g.el.style.transform = `translate3d(${sx}px,${sy}px,0) translate(-50%,${g.top ? '0' : '-50%'}) scale(${sc})`; }
  }
  if (Math.abs(prog - lastProg) > 1e-4) { lastMove = time; lastProg = prog; }
  const idle = time - lastMove > 7, hintOn = started && time > hintReady && dlg.hidden && (t < .006 || (idle && t < fz(.97) && !sceneOn));
  const sh = $('#scrollHint'); if (sh.classList.contains('on') !== hintOn) { sh.classList.toggle('on', hintOn); sh.querySelector('.sh-txt').textContent = t < .006 ? 'Scroll down' : 'Keep scrolling'; }
  const fin = clamp((t - fz(.975)) / .015);
  $('#finale').style.opacity = fin; $('#finale').style.visibility = fin > .01 ? 'visible' : 'hidden';
  // first time a patch is fully laid down, show what it can do
  for (const p of patches) if (!p.fired && p.f >= 1 && Math.abs(t - (p.range[0] + .03)) < .03) { p.fired = true; setTimeout(() => demo(p), 1400); }
  document.documentElement.style.setProperty('--lx', (40 + ptr.sx * 30) + '%'); document.documentElement.style.setProperty('--ly', (30 + ptr.sy * 30) + '%');
  if (introStart >= 0 && !started && it > 7.5) $('#begin').classList.add('on');
}

$('#again').addEventListener('click', () => { lenis ? lenis.scrollTo(0, { duration: 6 }) : scrollTo({ top: 0, behavior: 'smooth' }); });

// nothing scrolls until the invitation is opened with the button
const holdStill = e => { if (!started && !e.target.closest?.('#shareDlg,#saveDlg')) e.preventDefault(); };
addEventListener('wheel', holdStill, { passive: false });
addEventListener('touchmove', holdStill, { passive: false });
addEventListener('keydown', e => { if (!started && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'End', 'Home'].includes(e.key) && e.target === document.body) e.preventDefault(); });
scrollTo(0, 0);

requestAnimationFrame(t => { last = t; frame(t); });
/* ---------------- go ---------------- */
// let the needle finish its line, then wait for a tap: that touch is what lets the music play
await new Promise(r => setTimeout(r, Math.max(0, 2300 - (performance.now() - ldStart))));
ld.style.setProperty('--p', '1');
await new Promise(r => setTimeout(r, 850));
ld.classList.add('ready'); $('#ldTap').focus({ preventScroll: true });
await new Promise(res => {
  const go = e => { if (e.type === 'keydown' && !['Enter', ' '].includes(e.key)) return; e.preventDefault?.(); ld.removeEventListener('pointerdown', go); ld.removeEventListener('keydown', go); res(); };
  ld.addEventListener('pointerdown', go); ld.addEventListener('keydown', go);
});
startIntroMusic(true);
ld.classList.add('done'); ld.setAttribute('aria-hidden', 'true');
setTimeout(() => ld.remove(), 1700);
setTimeout(() => {
  if (introStart < 0) introStart = performance.now() / 1000;
  $('#sound').hidden = false;
  const v = $('#veil'); v.style.transition = 'opacity 2.2s ease'; v.style.opacity = 0;
  setTimeout(() => v.remove(), 2400);
}, 500);

function lenisRaf(t) { if (lenis) lenis.raf(t); requestAnimationFrame(lenisRaf); }
requestAnimationFrame(lenisRaf);
