// film.js — the page of «तिल-गुड़ के लड्डू» (प्राचीन रसोई 4): Devanagari pencil lettering, the drawings, camera, stylus, subtitles,
// the Kathaverse corner logo, the end card (on the page) and the thumbnail card. Engine primitives come from engine_core.js.
const ctx = document.getElementById('c').getContext('2d');
document.getElementById('c').width = W; document.getElementById('c').height = H;
let VO = null, LOGO = null, DURF = 100;
const at = (id, f = 0) => VO.start[id] + f * VO.dur[id];

// ---------- Devanagari lettering: the shaped word is pencilled in, left to right, under the moving stylus ----------
const KB = 'Kalam';
const mctx = mkCanvas(10, 10).getContext('2d');
function measure(s, size, wt = 700) { mctx.font = `${wt} ${size}px ${KB}`; return mctx.measureText(s).width; }
function HTXT(s, x, y, size, o, t0, d) {
  o = o || {}; const wt = o.w ?? 700, lay = o.layer || 'graph', k = o.k ?? 0.8, al = o.align || 'left';
  const tw = measure(s, size, wt); if (al === 'center') x -= tw / 2;
  const pad = size * 0.3, wx0 = x - pad, wy0 = y - size * 1.15, ww = tw + 2 * pad, wh = size * 1.75;
  const bx = Math.max(0, Math.floor(PX(wx0))), by = Math.max(0, Math.floor(PY(wy0))), w = Math.min(BW - bx, Math.ceil(ww * S)), h = Math.min(BH - by, Math.ceil(wh * S));
  const cv = mkCanvas(w, h), c = cv.getContext('2d', { willReadFrequently: true });
  c.setTransform(S, 0, 0, S, (X0 - wx0) * 0 + (PX(wx0) - bx), PY(wy0) - by); c.font = `${wt} ${size}px ${KB}`; c.fillStyle = '#000'; c.textBaseline = 'alphabetic';
  c.fillText(s, pad, size * 1.15);
  const id = c.getImageData(0, 0, w, h).data, M = new Float32Array(w * h); for (let i = 0; i < w * h; i++) M[i] = id[i * 4 + 3] / 255;
  const seed = rnd(0, 99), x0s = PX(x) - bx, x1s = PX(x + tw) - bx;
  const box = [x, y - size * 0.95, x + tw, y + size * 0.4];
  const e = { t0, d: d ?? Math.max(0.25, s.length * 0.045), kind: 'write', T: { s, box }, wx: [x + tw / 2, y],
    nib: p => { const u = clamp(p); return [x + u * tw, y - size * 0.38 + Math.sin(u * tw / size * 7.5 + seed) * size * 0.3]; },
    apply(prog) {
      const front = lerp(x0s - 4, x1s + size * 0.35 * S, clamp(prog)), buf = TG.L[lay], soft = 6 * S;
      for (let yy = 0; yy < h; yy++) {
        const fy = front + (n1(yy / 9, seed) - 0.5) * size * 0.25 * S, row = yy * w, o = (yy + by) * BW + bx;
        const xe = Math.min(w, Math.ceil(fy + soft));
        for (let xx = 0; xx < xe; xx++) { const m = M[row + xx]; if (!m) continue; const v = m * k * clamp((fy - xx) / soft + 0.5); if (v <= 0) continue; const q = o + xx; buf[q] = buf[q] + v - buf[q] * v; }
      }
    } };
  addEl(e); e.tw = tw; e.x = x; return e;
}
// a word inside a longer lettering, for a block under it
const subX = (s, pre, x, size, wt = 700) => [x + measure(pre, size, wt), x + measure(pre + s, size, wt)];
function hiBlock(x0, x1, y, size, col, t0, d, o = {}) {
  return BLOB([[x0 - 6, y - size * 0.62], [x1 + 6, y - size * 0.66], [x1 + 10, y + size * 0.12], [x0 - 4, y + size * 0.16]], col, { dx: 10, dy: 8, a: o.a ?? 0.86, amp: 2.4, ang: -0.12, sp: 12 }, t0, d);
}
function capsule(n, word, x, y, t0) {   // a chapter capsule: circled number + word on an offset mustard block
  let t = circleStroke(x, y - 16, 30, { w: 2.6 }, t0, 0.16);
  HTXT(String(n), x - 11, y, 44, { k: 0.85 }, t, 0.12);
  const e = HTXT(word, x + 46, y, 54, { k: 0.85 }, t + 0.12, 0.42);
  hiBlock(x + 40, x + 46 + e.tw, y, 54, C.mustard, t + 0.56, 0.16, { a: 0.7 });
  return t + 0.72;
}
function stones(cx, cy, rx, ry, n, sz, t0, d, col = C.stone) {   // a ring/row of stones: outlines, then colour
  const P = []; for (let i = 0; i < n; i++) { const a = Math.PI * (0.05 + 0.9 * i / (n - 1)); P.push([cx - Math.cos(a) * rx, cy + Math.sin(a) * ry * 0.4 - ry * 0.2 * Math.sin(a * 2)]); }
  const polys = P.map(([x, y], i) => ell(x, y, sz * rnd(0.85, 1.15), sz * 0.66 * rnd(0.85, 1.1), rnd(-0.3, 0.3), 0, TAU, 20, 0.08));
  const dd = d * 0.7 / n; polys.forEach((p, i) => PEN(p.concat([p[1]]), { w: 2.2, ta: 0.1, tb: 0.1, wob: 0.4 }, t0 + i * dd, dd));
  polys.forEach((p, i) => BLOB(p, col, { dx: 5, dy: 4, a: 0.8, sp: 7 }, t0 + d * 0.72 + i * d * 0.28 / n, d * 0.28 / n));
  return polys;
}
function flame(cx, by, hgt, wid) { return [[cx - wid, by], ...bez([cx - wid, by], [cx - wid * 1.1, by - hgt * 0.5], [cx - wid * 0.2, by - hgt * 0.7], [cx, by - hgt], 10).slice(1), ...bez([cx, by - hgt], [cx + wid * 0.5, by - hgt * 0.55], [cx + wid * 1.1, by - hgt * 0.4], [cx + wid, by], 10).slice(1)]; }

// ---------- the page ----------
const CUE = {}; let CAM = [], SFX = [], ENDT = 0, LOGOBOX = null, LOGOT = 0, TAPE = [];
function buildPage() {
  R = mulberry(1414);
  const T_DOT = (x, y, t0) => PEN(ell(x, y, 2.5, 2, 0, 0, TAU, 6), { w: 1.4, wob: 0.1 }, t0, 0.02);
  const seedP = (x, y, s = 1, a = 0.3) => ell(x, y, 7 * s, 4.2 * s, a, 0, TAU, 10, 0.06);
  const laddoo = (x, y, r, col, t0, d, n = 14) => { const P = ell(x, y, r, r * 0.95, rnd(0, 3), 0, TAU, 30, 0.05); PEN(P.concat([P[1], P[2]]), { w: 2.4, wob: 0.6 }, t0, d * 0.6);
    const seeds = []; for (let k = 0; k < n * 2; k++) { const a = rnd(0, TAU), rr = Math.sqrt(rnd(0, 1)) * r * 0.82; seeds.push(seedP(x + Math.cos(a) * rr + 5, y + Math.sin(a) * rr + 4, r / 55, rnd(0, 3))); }
    BLOB(P, col, { dx: 5, dy: 4, a: 0.92, sp: 6, holes: [ell(x - r * 0.35, y - r * 0.35, r * 0.18, r * 0.1, -0.6, 0, TAU, 10), ...seeds] }, t0 + d * 0.6, d * 0.4); return P; };
  // ===== A. the title (L1) =====
  const tq = 'तिल-गुड़ कितना पुराना?', tx0 = 110, ty0 = 210, ts = 110;
  const T1 = HTXT(tq, tx0, ty0, ts, { k: 0.85 }, 0.15, 2.2);
  const [p0, p1] = subX('तिल-गुड़', '', tx0, ts); hiBlock(p0, p1, ty0, ts, C.mustard, at('L1', 0.6), 0.3);
  PEN([[tx0, ty0 + 34], [tx0 + T1.tw * 0.5, ty0 + 26], [tx0 + T1.tw + 10, ty0 + 36]], { layer: 'coral', w: 5.5, ta: 0.06, tb: 0.25, wob: 1.1 }, at('L1', 0.9), 0.25);

  // ===== B. til: the plant, the seeds, Harappa (L2, L3) =====
  let t = at('L2', 0.2);
  const stem = bez([300, 1150], [310, 1000], [290, 850], [320, 700], 30);
  PEN(stem, { w: 2.6, ta: 0.05, tb: 0.1 }, t, 0.5);
  const pods = [[330, 760, 0.3], [280, 820, -0.4], [335, 880, 0.35], [282, 950, -0.35], [330, 1010, 0.3]];
  pods.forEach(([x, y, a], i) => { const P = ell(x + (a > 0 ? 24 : -24), y, 12, 32, a, 0, TAU, 18, 0.05); PEN(P.concat([P[1]]), { w: 2, wob: 0.3 }, t + 0.5 + i * 0.1, 0.1); BLOB(P, '#a9c27c', { dx: 4, dy: 3, a: 0.9, sp: 5 }, at('L2', 0.7) + i * 0.03, 0.03); });
  [[360, 720], [250, 790]].forEach(([x, y], i) => { const P = [[x, y], [x + 26, y - 16], [x + 30, y + 10], [x + 14, y + 22]]; PEN(P.concat([P[0]]), { w: 1.8 }, t + 1.0 + i * 0.1, 0.1); BLOB(P, '#f0d6e8', { dx: 3, dy: 2, a: 0.9, sp: 4 }, at('L2', 0.8), 0.04); });
  HTXT('तिल', 380, 680, 64, {}, at('L2', 0.35), 0.3);
  const heap = []; for (let k = 0; k < 26; k++) heap.push([470 + rnd(-60, 60) * (1 - k / 40), 1110 - (k % 5) * 9 - Math.floor(k / 5) * 7 + rnd(-3, 3)]);
  heap.forEach(([x, y], k) => { const P = seedP(x, y, 1.1, rnd(0, 3)); PEN(P.concat([P[1]]), { w: 1.4, wob: 0.15 }, at('L3', 0.15) + k * 0.015, 0.02); BLOB(P, '#f2e6c9', { dx: 2, dy: 2, a: 0.95, sp: 3 }, at('L3', 0.25) + k * 0.005, 0.01); });
  [[600, 1100], [630, 1115], [615, 1085]].forEach(([x, y], i) => BLOB(seedP(x, y, 1.2, i), '#3b2a20', { dx: 2, dy: 2, a: 0.9, sp: 3 }, at('L3', 0.32) + i * 0.02, 0.02));
  HTXT('हड़प्पा: जले हुए तिल', 420, 1185, 40, {}, at('L3', 0.3), 0.6);
  const yr = HTXT('4,500+ साल', 560, 860, 58, { layer: 'coral', k: 0.9 }, at('L3', 0.65), 0.4);

  // ===== map: India → Mesopotamia (L4) =====
  t = at('L4', 0.05);
  const ind = [[2050, 260], [2160, 230], [2260, 300], [2250, 420], [2170, 560], [2120, 610], [2080, 520], [2010, 420], [1990, 320]];
  PEN(ind.concat([ind[0], ind[1]]), { w: 2.4 }, t, 0.6); BLOB(ind, '#e8c98e', { dx: 8, dy: 6, a: 0.6, sp: 11 }, t + 0.6, 0.2);
  const mes = ell(1620, 260, 90, 60, 0.3, 0, TAU, 30, 0.12);
  PEN(mes.concat([mes[1], mes[2]]), { w: 2.2 }, t + 0.4, 0.4); BLOB(mes, '#c9d6a6', { dx: 6, dy: 5, a: 0.6, sp: 10 }, t + 0.8, 0.15);
  HTXT('भारत', 2080, 470, 46, {}, at('L4', 0.3), 0.25); HTXT('मेसोपोटामिया', 1500, 380, 40, {}, at('L4', 0.45), 0.4);
  arrow([[1990, 330], [1850, 250], [1720, 250]], { w: 4.2 }, at('L4', 0.55), 0.4);
  // L5: तिल → तैल, the oil drop
  const ol = HTXT('तिल', 1520, 560, 56, {}, at('L5', 0.25), 0.25);
  arrow([[1520 + ol.tw + 20, 540], [1520 + ol.tw + 90, 536]], { w: 3.6, head: 14 }, at('L5', 0.38), 0.2);
  const ot = HTXT('तैल (तेल)', 1520 + ol.tw + 110, 560, 56, { layer: 'coral', k: 0.9 }, at('L5', 0.45), 0.4);
  const drop = [[1950, 450], ...bez([1950, 450], [1975, 490], [1985, 515], [1950, 530], 8).slice(1), ...bez([1950, 530], [1915, 515], [1925, 490], [1950, 450], 8).slice(1)];
  PEN(drop, { w: 2.2 }, at('L5', 0.7), 0.15); BLOB(drop, C.golden, { dx: 3, dy: 3, a: 0.9, sp: 5 }, at('L5', 0.78), 0.08);

  // ===== D. gud: the process row (L6): cane → boil → set, the colour re-registered =====
  capsule(1, 'रस', 200, 1270, at('L6', 0.12));
  for (let k = 0; k < 3; k++) { const x = 170 + k * 50; PEN([[x, 1520], [x + 10, 1330]], { w: 2.6 }, at('L6', 0.15) + k * 0.1, 0.12); for (let j = 1; j < 4; j++) PEN([[x + j * 2.5 - 6, 1520 - j * 48], [x + j * 2.5 + 8, 1520 - j * 48]], { w: 1.6 }, at('L6', 0.25) + k * 0.05, 0.03);
    BLOB([[x - 8, 1520], [x + 8, 1520], [x + 18, 1330], [x + 2, 1330]], '#b8c97a', { dx: 4, dy: 3, a: 0.85, sp: 5 }, at('L6', 0.3) + k * 0.03, 0.04); }
  const glass = [[340, 1420], [420, 1420], [410, 1510], [350, 1510]];
  PEN(glass.concat([glass[0]]), { w: 2.2, smooth: false }, at('L6', 0.3), 0.15); BLOB([[344, 1440], [416, 1440], [410, 1510], [350, 1510]], '#d6e3a0', { dx: 3, dy: 3, a: 0.9, sp: 5 }, at('L6', 0.36), 0.06);
  arrow([[480, 1440], [560, 1430], [640, 1440]], {}, at('L6', 0.38), 0.25);
  capsule(2, 'उबालो', 760, 1270, at('L6', 0.4));
  const pan = ell(880, 1420, 190, 40, 0, 0, Math.PI, 30); const panP = [[690, 1420], ...pan.slice(1), [1070, 1420]];
  PEN(panP, { w: 2.8 }, at('L6', 0.42), 0.3); PEN(ell(880, 1420, 190, 30, 0, Math.PI, TAU, 30), { w: 2.4 }, at('L6', 0.48), 0.2);
  const liquid = ell(880, 1422, 175, 22, 0, 0, TAU, 40);
  BLOB(liquid, '#d6e3a0', { dx: 3, dy: 2, a: 0.95, sp: 5 }, at('L6', 0.55), 0.06);
  BLOB(liquid, '#e0a83a', { dx: 3, dy: 2, a: 0.95, sp: 5, replace: true }, at('L6', 0.62), 0.12);
  [[820, 0], [880, 1.4], [940, 2.6]].forEach(([x0, ph], i) => { const Q = []; for (let k = 0; k < 8; k++) { const u = k / 7; Q.push([x0 + Math.sin(u * 4 + ph) * 12, 1390 - u * 90]); } PEN(Q, { w: 2, ta: 0.35, tb: 0.5, p: 0.7 }, at('L6', 0.62) + i * 0.05, 0.12); });
  const fl = [flame(830, 1500, 55, 18), flame(880, 1505, 70, 22), flame(930, 1500, 50, 16)];
  fl.forEach((f, i) => { PEN(f, { w: 1.8 }, at('L6', 0.5) + i * 0.04, 0.05); BLOB(f, i === 1 ? C.coral : C.flame, { dx: 3, dy: 3, a: 0.9, sp: 5 }, at('L6', 0.56) + i * 0.03, 0.04); });
  arrow([[1110, 1440], [1190, 1430], [1270, 1440]], {}, at('L6', 0.7), 0.25);
  capsule(3, 'जमाओ', 1350, 1270, at('L6', 0.72));
  const blk = [[1340, 1440], [1500, 1430], [1520, 1500], [1360, 1512]];
  PEN(blk.concat([blk[0]]), { w: 2.6, smooth: false }, at('L6', 0.75), 0.2);
  BLOB(blk, '#e0a83a', { dx: 6, dy: 5, a: 0.92, sp: 7 }, at('L6', 0.8), 0.08);
  BLOB(blk, '#9a5a2c', { dx: 6, dy: 5, a: 0.92, sp: 7, replace: true }, at('L6', 0.9), 0.12);
  HTXT('गुड़', 1550, 1495, 64, {}, at('L6', 0.88), 0.25);
  const sw = [1650, 1740, 1830].map(x => [[x, 1420], [x + 70, 1418], [x + 72, 1470], [x - 2, 1472]]);
  sw.forEach((q, i) => { PEN(q.concat([q[0]]), { w: 1.8, smooth: false }, at('L6', 0.92) + i * 0.03, 0.04); BLOB(q, ['#d6e3a0', '#e0a83a', '#9a5a2c'][i], { dx: 5, dy: 4, a: 0.92, sp: 7 }, at('L6', 0.95) + i * 0.02, 0.03); });
  CUE.gud = [880, 1400];

  // ===== E. the Charaka scroll: गुड़ · खांड · शर्करा (L7), शर्करा → sugar, खांड → candy (L8), 647: China → Magadha (L9) =====
  t = at('L7', 0.1);
  const scr = [[880, 700], [1360, 700], [1360, 1100], [880, 1100]];
  PEN(scr.concat([scr[0]]), { w: 2.6, smooth: false }, t, 0.6); BLOB(scr, '#efdcb2', { dx: 7, dy: 6, a: 0.85, sp: 12 }, t + 0.6, 0.2);
  [[880, 700], [880, 1100]].forEach(([x, y], i) => { const r = ell(x, y, 22, 22, 0, 0, TAU, 16); PEN(r.concat([r[1]]), { w: 2.2 }, t + 0.7 + i * 0.1, 0.1); BLOB(r, '#c49a6c', { dx: 3, dy: 3, a: 0.9, sp: 5 }, t + 0.8, 0.05); });
  HTXT('चरक संहिता', 940, 780, 52, {}, at('L7', 0.3), 0.45);
  HTXT('~2,000 साल', 940, 840, 36, { layer: 'coral', k: 0.9 }, at('L7', 0.42), 0.3);
  ['गुड़', 'खांड', 'शर्करा'].forEach((w, i) => HTXT(w, 960, 920 + i * 60, 48, {}, at('L7', 0.6 + i * 0.1), 0.25));
  arrow([[1130, 1020], [1180, 1020], [1220, 1020]], { w: 3.4, head: 14 }, at('L8', 0.15), 0.2); HTXT('sugar', 1235, 1035, 48, { layer: 'coral', k: 0.9 }, at('L8', 0.25), 0.3);
  arrow([[1100, 960], [1160, 960], [1220, 960]], { w: 3.4, head: 14 }, at('L8', 0.55), 0.2); HTXT('candy', 1235, 975, 48, { layer: 'coral', k: 0.9 }, at('L8', 0.65), 0.3);
  HTXT('सन 647', 1480, 740, 54, { layer: 'coral', k: 0.9 }, at('L9', 0.15), 0.35);
  HTXT('चीन', 1500, 830, 46, {}, at('L9', 0.35), 0.2); arrow([[1600, 815], [1680, 812], [1760, 818]], { w: 3.6, head: 14 }, at('L9', 0.42), 0.25); HTXT('मगध', 1780, 830, 46, {}, at('L9', 0.5), 0.2);
  HTXT('चीनी बनाना सीखने!', 1480, 900, 40, {}, at('L9', 0.7), 0.5);

  // ===== F. til + gud = the laddoo (L10), its names (L11) =====
  t = at('L10', 0.1);
  const lx = 2130, ly = 1010;
  laddoo(lx, ly, 70, '#a0622f', t, 0.5, 18);
  laddoo(lx - 110, ly + 40, 52, '#a0622f', t + 0.55, 0.35, 12);
  laddoo(lx + 90, ly + 50, 48, '#a0622f', t + 0.9, 0.35, 10);
  HTXT('तिल + गुड़ =', 1880, 900, 44, {}, at('L10', 0.15), 0.5);
  [['तिळगूळ', 'महाराष्ट्र'], ['तिलकुट', 'बिहार'], ['एळ्ळु-बेल्ला', 'कर्नाटक'], ['तिल के लड्डू', 'उत्तर भारत']].forEach(([n, s], i) => {
    const t0 = at('L11', 0.05 + i * 0.22); HTXT(n, 1880 + (i % 2) * 260, 1150 + Math.floor(i / 2) * 70, 42, {}, t0, 0.3); HTXT(s, 1880 + (i % 2) * 260, 1178 + Math.floor(i / 2) * 70, 26, { w: 400, k: 0.7 }, t0 + 0.2, 0.2); });
  CUE.laddoo = [lx, ly];

  // ===== G. why winter (L12, L13): a snowflake, warmth and strength =====
  t = at('L12', 0.1);
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, x0 = 1000, y0 = 420; PEN([[x0, y0], [x0 + Math.cos(a) * 60, y0 + Math.sin(a) * 60]], { layer: 'coral', w: 3 }, t + k * 0.05, 0.05); PEN([[x0 + Math.cos(a) * 36 + Math.cos(a + 0.8) * 16, y0 + Math.sin(a) * 36 + Math.sin(a + 0.8) * 16], [x0 + Math.cos(a) * 36, y0 + Math.sin(a) * 36], [x0 + Math.cos(a) * 36 + Math.cos(a - 0.8) * 16, y0 + Math.sin(a) * 36 + Math.sin(a - 0.8) * 16]], { layer: 'coral', w: 2.4, smooth: false }, t + 0.3 + k * 0.03, 0.03); }
  const ws = HTXT('सर्दी में: गर्मी + ताक़त', 1090, 440, 48, {}, at('L12', 0.5), 0.6);
  HTXT('तिल: तेल + कैल्शियम', 1090, 520, 40, {}, at('L13', 0.1), 0.5);
  HTXT('गुड़: तुरंत ऊर्जा', 1090, 580, 40, {}, at('L13', 0.55), 0.4);
  // L14: the link to Ep 3
  HTXT('याद है? हड़प्पा के लड्डू (Ep 3)', 130, 400, 44, { layer: 'coral', k: 0.9 }, at('L14', 0.15), 0.8);
  PEN([[130, 420], [720, 412]], { layer: 'light', w: 1.2, p: 0.5 }, at('L14', 0.5), 0.12);
  // L15: the saying
  const sy = HTXT('तिल-गुड़ खाओ, मीठा-मीठा बोलो!', 130, 520, 56, {}, at('L15', 0.3), 1.0);
  hiBlock(130, 130 + measure('तिल-गुड़ खाओ,', 56), 520, 56, C.mustard, at('L15', 0.75), 0.15);
  CUE.turn = at('L14', 0.15);

  // ===== H. the end card, on a fresh part of the page (L17, L18) =====
  const v = F === 'v';
  const LB = v ? [2780, 110, 360] : [2470, 400, 500];                    // logo: x, y, size
  LOGOBOX = LB; LOGOT = at('L16', 0.0);
  TAPE = [[LB[0] + LB[2] * 0.5, LB[1] - 4, -0.08], [LB[0] + 10, LB[1] + LB[2] - 20, 0.75], [LB[0] + LB[2] - 10, LB[1] + LB[2] - 20, -0.75]];
  const BB = v ? [2610, 520, 700, 270] : [3040, 400, 520, 300];          // bubble: x, y, w, h
  t = at('L16', 0.08);
  const [bx, by, bw, bh] = BB, rq = 26;
  const bub = [[bx + rq, by], [bx + bw - rq, by], [bx + bw, by + rq], [bx + bw, by + bh - rq], [bx + bw - rq, by + bh], ...(v ? [[bx + 160, by + bh], [bx + 120, by + bh + 50], [bx + 110, by + bh]] : [[bx + 90, by + bh], [bx - 50, by + bh + 40], [bx + 30, by + bh - 10]]), [bx + rq, by + bh], [bx, by + bh - rq], [bx, by + rq]];
  PEN(bub.concat([bub[0], bub[1]]), { w: 2.8, smooth: true, ta: 0.03, tb: 0.03 }, t, 0.7);
  BLOB(bub, '#fbf4e4', { dx: 8, dy: 7, a: 0.9, sp: 14, stop: 0.95 }, t + 0.7, 0.3);
  const ck = HTXT('कमेंट करें', bx + 30, by + 80, 64, {}, at('L16', 0.62), 0.45);
  hiBlock(bx + 30, bx + 30 + ck.tw, by + 80, 64, C.mustard, at('L16', 0.75), 0.15);
  const ql = v ? ['आपके घर में तिल के लड्डू', 'बनते हैं, या चिक्की?'] : ['तिल के लड्डू,', 'या चिक्की?'];
  ql.forEach((l, i) => HTXT(l, bx + 32, by + (v ? 160 : 160) + i * 58, v ? 46 : 42, { w: 400 }, at('L16', 0.15 + i * 0.2), 0.7));
  const FT = 'फॉलो करें · Kathaverse', FS = v ? 52 : 44, PB = v ? [2610, 830, 700, 116] : [3040, 750, Math.max(520, measure(FT, 44) + 150), 108];
  const [px, py, pw, ph] = PB, pill = ell(px + pw / 2, py + ph / 2, pw / 2, ph / 2, 0, 0, TAU, 60, 0).map(([x, y]) => [x, y]);
  const pillR = [[px + ph / 2, py], [px + pw - ph / 2, py], ...ell(px + pw - ph / 2, py + ph / 2, ph / 2, ph / 2, 0, -Math.PI / 2, Math.PI / 2, 14).slice(1), [px + ph / 2, py + ph], ...ell(px + ph / 2, py + ph / 2, ph / 2, ph / 2, 0, Math.PI / 2, Math.PI * 1.5, 14).slice(1)];
  PEN(pillR.concat([pillR[0]]), { w: 2.8, smooth: false, ta: 0.03, tb: 0.03 }, at('L17', 0.5), 0.4);
  BLOB(pillR, C.coral, { dx: 8, dy: 7, a: 0.85, sp: 12 }, at('L17', 0.58), 0.22);
  // a bell
  const bcx = px + 62, bcy = py + ph / 2, bs = v ? 1.15 : 1;
  const bell = [[bcx - 24 * bs, bcy + 18 * bs], ...bez([bcx - 24 * bs, bcy + 18 * bs], [bcx - 22 * bs, bcy - 28 * bs], [bcx - 6 * bs, bcy - 30 * bs], [bcx, bcy - 30 * bs], 8).slice(1), ...bez([bcx, bcy - 30 * bs], [bcx + 6 * bs, bcy - 30 * bs], [bcx + 22 * bs, bcy - 28 * bs], [bcx + 24 * bs, bcy + 18 * bs], 8).slice(1)];
  PEN(bell.concat([bell[0]]), { w: 2.6 }, at('L17', 0.62), 0.15);
  PEN(ell(bcx, bcy + 26 * bs, 6, 6, 0, 0, TAU, 10), { w: 2.4 }, at('L17', 0.66), 0.05);
  BLOB(bell, C.mustard, { dx: 3, dy: 3, a: 0.9, sp: 5 }, at('L17', 0.68), 0.05);
  HTXT(FT, px + 106, py + ph * 0.68, FS, {}, at('L17', 0.66), 0.6);
  const nx = v ? 2960 : 3040, ny = v ? 1010 : 935;
  const ne = HTXT('अगला एपिसोड:', nx, ny, v ? 42 : 38, { w: 400, align: v ? 'center' : 'left' }, at('L17', 0.05), 0.35);
  HTXT('पहली लिखी हुई रेसिपी', v ? nx : nx, ny + (v ? 64 : 58), v ? 56 : 48, { align: v ? 'center' : 'left' }, at('L17', 0.18), 0.5);
  if (!v) arrow([[3045, ny + 88], [3220, ny + 94], [3400, ny + 86]], { w: 4 }, at('L17', 0.4), 0.3);
  ENDT = at('L17', 0.95);
  CUE.done = ENDT;

  // ===== camera: {t, x, y, s: world width seen in 16:9, sv: in 9:16, r°, k} =====
  // k: d drift · g gesture · p punch · f follow
  const K = (t, x, y, s, r, k, sv, xv, yv) => ({ t, x, y, s, r, k, sv: sv ?? s * 0.66, xv: xv ?? x, yv: yv ?? y });
  CAM = [
    K(0.00, 600, 175, 1200, -2.0, 'd', 1200, 650, 260),
    K(at('L1', 0.9), 620, 185, 1180, -1.6, 'd', 1180, 660, 260),
    K(at('L2', 0.1), 400, 920, 900, -1.2, 'g', 720, 400, 920),
    K(at('L3', 0.98), 420, 930, 880, -1.0, 'd', 700, 430, 940),
    K(at('L4', 0.05), 1900, 380, 1050, 1.4, 'g', 800, 1900, 400),
    K(at('L5', 0.95), 1910, 390, 1030, 1.2, 'd', 800, 1880, 440),
    K(at('L6', 0.08), 600, 1400, 1250, -0.8, 'g', 640, 420, 1400),
    K(at('L6', 0.4), 640, 1400, 1250, -0.8, 'd', 640, 880, 1400),
    K(at('L6', 0.72), 1300, 1400, 1250, -0.4, 'g', 640, 1430, 1420),
    K(at('L6', 0.98), 1310, 1405, 1230, -0.4, 'd', 680, 1600, 1430),
    K(at('L7', 0.08), 1120, 900, 900, 0.8, 'g', 640, 1120, 900),
    K(at('L8', 0.98), 1130, 905, 880, 0.6, 'd', 640, 1130, 905),
    K(at('L9', 0.08), 1640, 820, 860, -0.6, 'g', 640, 1630, 820),
    K(at('L9', 0.98), 1650, 825, 840, -0.6, 'd', 640, 1640, 830),
    K(at('L10', 0.05), 2080, 1050, 860, 0.8, 'g', 640, 2080, 1040),
    K(at('L11', 0.98), 2090, 1060, 840, 0.6, 'd', 640, 2080, 1090),
    K(at('L12', 0.05), 1160, 480, 900, -0.8, 'g', 640, 1220, 480),
    K(at('L13', 0.98), 1170, 485, 880, -0.6, 'd', 640, 1230, 500),
    K(at('L14', 0.05), 600, 420, 1150, -0.6, 'g', 800, 430, 420),
    K(at('L15', 0.98), 620, 450, 1130, -0.4, 'd', 800, 450, 480),
    K(at('L15', 0.99), 1200, 900, 2560, 0.0, 'g', 2500, 1200, 900),
    K(at('L16', 0.0), 1200, 900, 2520, 0.0, 'd', 2450, 1200, 900),
    K(at('L16', 0.1), 3010, 690, 1220, 1.2, 'g', 780, 2960, 650),
    K(DURF, 3010, 695, 1200, 0.6, 'd', 770, 2960, 655)];
  CAM.forEach((b, i) => { if (i && (b.k === 'g' || b.k === 'p') && b.t > CAM[i - 1].t) SFX.push({ t: CAM[i - 1].t, type: b.k === 'p' ? 'punch' : 'gesture', d: b.t - CAM[i - 1].t, pan: 0 }); });
  SFX.push({ t: at('L6', 0.45), type: 'fire', d: at('L6', 1.0) - at('L6', 0.45), pan: 0 },
    { t: LOGOT, type: 'paste', d: 0.3, pan: 0 }, { t: CUE.turn, type: 'strike', d: 0.3, pan: -0.3 });
}

// ---------- camera ----------
const gease = u => 0.45 * eio(u) + 0.55 * eo(u);
function cam(t) {
  let i = 0; while (i < CAM.length - 2 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1], span = b.t - a.t;
  let u0 = span > 1e-6 ? clamp((t - a.t) / span) : 1;
  if (b.k === 'g' || b.k === 'p') u0 = clamp((t - a.t) / Math.min(span, b.k === 'p' ? 0.18 : 0.9));   // a gesture settles in ~0.9 s
  const u = b.k === 'g' ? gease(u0) : b.k === 'p' ? eo(u0) : eio(u0);
  const v = F === 'v', ax = v ? a.xv : a.x, ay = v ? a.yv : a.y, bx = v ? b.xv : b.x, by = v ? b.yv : b.y;
  const za = v ? W / a.sv : W / a.s, zb = v ? W / b.sv : W / b.s;
  return { x: lerp(ax, bx, u), y: lerp(ay, by, u), z: Math.exp(lerp(Math.log(za), Math.log(zb), u)), r: lerp(a.r, b.r, u) * Math.PI / 180 };
}
function toScreen(c, x, y) { const dx = (x - c.x) * c.z, dy = (y - c.y) * c.z, cs = Math.cos(c.r), sn = Math.sin(c.r); return [W / 2 + dx * cs - dy * sn, H / 2 + dx * sn + dy * cs]; }
function toWorld(c, X, Y) { const dx = X - W / 2, dy = Y - H / 2, cs = Math.cos(-c.r), sn = Math.sin(-c.r); return [c.x + (dx * cs - dy * sn) / c.z, c.y + (dx * sn + dy * cs) / c.z]; }

// ---------- stylus ----------
let NIBS = [];
const OFF = [W + 160, H + 260];
function stylusAt(t) {
  const c = cam(t); let act = null;
  for (const e of NIBS) if (t >= e.t0 && t < e.t0 + e.d) act = e;
  if (act) { const p = act.nib((t - act.t0) / act.d); return { P: toScreen(c, p[0], p[1]), lift: 0 }; }
  let prev = null, next = null;
  for (const e of NIBS) { if (e.t0 + e.d <= t && (!prev || e.t0 + e.d >= prev.t0 + prev.d)) prev = e; if (e.t0 > t && (!next || e.t0 < next.t0)) next = e; }
  const ta = prev ? prev.t0 + prev.d : -9, tb = next ? next.t0 : 1e9, gap = tb - ta;
  const pa = prev ? toScreen(c, ...prev.nib(1)) : OFF, pb = next ? toScreen(c, ...next.nib(0)) : OFF;
  if (gap > 1.1 || !prev || !next) {
    if (prev && t - ta < 0.45) { const u = eio((t - ta) / 0.45); return { P: [lerp(pa[0], OFF[0], u), lerp(pa[1], OFF[1], u)], lift: Math.min(1, u * 2) }; }
    if (next && tb - t < 0.45) { const u = eio(1 - (tb - t) / 0.45); return { P: [lerp(OFF[0], pb[0], u), lerp(OFF[1], pb[1], u)], lift: Math.min(1, (1 - u) * 2) }; }
    return null;
  }
  const u = (t - ta) / gap;
  return { P: [lerp(pa[0], pb[0], eio(u)), lerp(pa[1], pb[1], eio(u))], lift: Math.sin(Math.PI * u) * clamp(gap / 0.3, 0.25, 1) };
}
function drawStylus(t) {
  const n = stylusAt(t); if (!n) return;
  const [X, Y] = n.P, n2 = stylusAt(t + 1 / 48), lean = n2 ? clamp((n2.P[0] - X) * 0.004, -0.06, 0.06) : 0;
  const ang = 0.98 + lean, d = [Math.cos(ang), Math.sin(ang)], nn = [-d[1], d[0]], h0 = 4 + n.lift * 26;
  const P = (s, o) => [X + d[0] * s + nn[0] * o, Y + d[1] * s + nn[1] * o];
  const body = (k = 0) => { const L = 600, rw = 12.5, sh = s => [k * (h0 + s * 0.05) * 0.9, k * (h0 + s * 0.05) * 0.35];
    return [[0, 0], [12, -2.6], [46, -rw], [L, -rw], [L + 8, -rw * 0.6], [L + 8, rw * 0.6], [L, rw], [46, rw], [12, 2.6]].map(([s, o]) => { const q = P(s, o), e = sh(s); return [q[0] + e[0], q[1] + e[1]]; }); };
  ctx.save();
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(120,98,76,0.16)'; ctx.beginPath(); polyPath(ctx, body(1)); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#fbf8f2'; ctx.beginPath(); polyPath(ctx, body(0)); ctx.fill();
  ctx.fillStyle = '#ebe5da'; ctx.beginPath(); polyPath(ctx, [P(46, 4), P(600, 4), P(600, 12.5), P(46, 12.5)]); ctx.fill();
  ctx.fillStyle = '#ddd6cb'; ctx.beginPath(); polyPath(ctx, [P(12, -2.6), P(46, -12.5), P(46, 12.5), P(12, 2.6)]); ctx.fill();
  ctx.fillStyle = '#4a3f37'; ctx.beginPath(); polyPath(ctx, [P(0, 0), P(12, -2.6), P(12, 2.6)]); ctx.fill();
  ctx.strokeStyle = '#c9bdab'; ctx.lineWidth = 1.3; ctx.lineJoin = 'round'; ctx.beginPath(); polyPath(ctx, body(0)); ctx.stroke();
  ctx.restore();
}

// ---------- subtitles: a paper chip (light strip over an offset darker block), Hindi, bottom left ----------
const SUBF = F === 'h' ? 40 : 44, SUBW = F === 'h' ? 1180 : 940;
function wrapLines(c, s, maxw) { const w = s.split(' '), out = []; let cur = ''; for (const x of w) { const tr = cur ? cur + ' ' + x : x; if (c.measureText(tr).width > maxw && cur) { out.push(cur); cur = x; } else cur = tr; } if (cur) out.push(cur); return out; }
function drawSubs(t) {
  const q = VO.cues.find(c => t >= c.t0 && t < c.t1); if (!q) return;
  const fin = clamp((t - q.t0) / 0.2), fout = clamp((q.t1 - t) / 0.18);
  ctx.save(); ctx.font = `500 ${SUBF}px Poppins`;
  const lines = wrapLines(ctx, q.text, SUBW), lh = SUBF * 1.45, tw = Math.max(...lines.map(l => ctx.measureText(l).width));
  const w = tw + 64, h = lines.length * lh + 34, x = F === 'h' ? 80 : (W - w) / 2, y = F === 'h' ? H - 48 - h : H - 330 - h;
  ctx.globalAlpha = fout; ctx.beginPath(); ctx.rect(x - 20, y - 20, (w + 40) * eo(fin), h + 40); ctx.clip();
  ctx.fillStyle = '#e4d6bd'; ctx.globalAlpha = fout * 0.8; ctx.beginPath(); ctx.roundRect(x + 9, y + 8, w, h, 12); ctx.fill();
  ctx.fillStyle = '#fbf7ee'; ctx.globalAlpha = fout * 0.96; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.globalAlpha = fout * clamp((t - q.t0 - 0.08) / 0.18); ctx.fillStyle = '#43362e'; ctx.textBaseline = 'alphabetic';
  lines.forEach((l, i) => ctx.fillText(l, x + 32, y + 17 + SUBF * 1.08 + i * lh));
  ctx.restore();
}

// ---------- Kathaverse: the corner logo (from 1.8 s until the end card) and the pasted logo on the end card ----------
function drawBug(t) {
  const t0 = 1.8; if (t < t0 || t >= LOGOT - 0.4) return;
  const out = clamp((LOGOT - 0.4 - t) / 0.3), p = clamp((t - t0) / 0.3), sq = 1 + 0.18 * (1 - eo(clamp((t - t0) / 0.2)));
  const r = F === 'h' ? 58 : 66, x = W - (F === 'h' ? 92 : 104), y = F === 'h' ? 90 : 230;
  ctx.save(); ctx.globalAlpha = Math.min(p, out); ctx.translate(x, y); ctx.scale(sq, sq);
  ctx.fillStyle = 'rgba(80,60,40,0.22)'; ctx.beginPath(); ctx.arc(5, 6, r + 5, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fbf7ee'; ctx.beginPath(); ctx.arc(0, 0, r + 5, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); ctx.drawImage(LOGO, -r * 1.04, -r * 1.04, r * 2.08, r * 2.08); ctx.restore();
}
function drawLogoOnPage(t, c) {
  if (!LOGOBOX || t < LOGOT) return;
  const [lx, ly, ls] = LOGOBOX, u = eo(clamp((t - LOGOT) / 0.3)), k = 1.06 - 0.06 * u;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, W / 2, H / 2); ctx.rotate(c.r); ctx.scale(c.z, c.z); ctx.translate(-c.x, -c.y);
  ctx.translate(lx + ls / 2, ly + ls / 2); ctx.rotate(-0.025); ctx.scale(k, k); ctx.globalAlpha = u;
  ctx.fillStyle = 'rgba(90,70,50,0.22)'; ctx.fillRect(-ls / 2 + 10, -ls / 2 + 12, ls, ls);
  ctx.drawImage(LOGO, -ls / 2, -ls / 2, ls, ls);
  ctx.rotate(0.025); ctx.translate(-(lx + ls / 2), -(ly + ls / 2));
  TAPE.forEach(([x, y, a], i) => { if (t < LOGOT + 0.15 + i * 0.08) return; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = 'rgba(241,192,79,0.62)'; ctx.fillRect(-60, -16, 120, 32); ctx.restore(); });
  ctx.restore();
}

// ---------- composite: paper × colour × pencil layers with the grain threshold ----------
const IMGS = {};
function composite(c) {
  const cs = [[0, 0], [W, 0], [0, H], [W, H]].map(([X, Y]) => toWorld(c, X, Y));
  const [a, b, cc, d] = bbox(cs);
  const x0 = Math.max(0, Math.floor(PX(a)) - 2), y0 = Math.max(0, Math.floor(PY(b)) - 2), x1 = Math.min(BW, Math.ceil(PX(cc)) + 2), y1 = Math.min(BH, Math.ceil(PY(d)) + 2);
  const w = x1 - x0, h = y1 - y0, key = w + 'x' + h;
  const img = IMGS[key] || (IMGS[key] = new ImageData(w, h)), o = img.data;
  const fd = TG.fx.getImageData(x0, y0, w, h).data, pp = hex(C.paper), Ls = ORDER.map(n => [TG.L[n], LAYERS[n].col, LAYERS[n].alpha]);
  for (let y = 0; y < h; y++) {
    const row = (y + y0) * BW + x0;
    for (let x = 0; x < w; x++) {
      const i = row + x, j = (y * w + x) * 4, g = GRAIN[i], g2 = GRAIN2[i];
      const pk = (0.985 + 0.03 * g2) * (0.99 + 0.02 * g);
      let r = pp[0] * pk, gg = pp[1] * pk, bb = pp[2] * (0.985 + 0.03 * g2) * (0.985 + 0.025 * g);
      const fa = fd[j + 3] / 255;
      if (fa) { const al = fa * (0.86 + 0.14 * (1 - g * 0.8)); r *= 1 - al + al * fd[j] / 255; gg *= 1 - al + al * fd[j + 1] / 255; bb *= 1 - al + al * fd[j + 2] / 255; }
      for (let q = 0; q < 3; q++) { const v = Ls[q][0][i]; if (!v) continue;
        const al = clamp((v * 0.9 - g * 0.85 + 0.32) * 2.1) * Ls[q][2]; if (al <= 0) continue; const col = Ls[q][1];
        r *= 1 - al + al * col[0]; gg *= 1 - al + al * col[1]; bb *= 1 - al + al * col[2]; }
      o[j] = r * 255; o[j + 1] = gg * 255; o[j + 2] = bb * 255; o[j + 3] = 255;
    }
  }
  wx.putImageData(img, x0, y0);
  return [x0, y0, w, h];
}
function clearTarget(T) { for (const n of ORDER) T.L[n].fill(0); T.fx.clearRect(0, 0, BW, BH); }
function renderMarks(t) {
  let k = 0; while (k < EL.length && t >= EL[k].t0 + EL[k].d) k++;
  if (cacheK > k) { clearTarget(CACHE); cacheK = 0; }
  if (cacheK < k) { TG = CACHE; for (let i = cacheK; i < k; i++) EL[i].apply(1); cacheK = k; }
  let partial = false; for (let i = k; i < EL.length; i++) if (t >= EL[i].t0) { partial = true; break; }
  if (!partial) { TG = CACHE; return; }
  for (const n of ORDER) WORK.L[n].set(CACHE.L[n]);
  WORK.fx.clearRect(0, 0, BW, BH); WORK.fx.drawImage(CACHE.fc, 0, 0);
  TG = WORK;
  for (let i = k; i < EL.length; i++) { const e = EL[i]; if (t >= e.t0) e.apply(clamp((t - e.t0) / e.d)); }
}
function drawPage(t, c) {
  renderMarks(t);
  const [x0, y0, w, h] = composite(c);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(1, 0, 0, 1, W / 2, H / 2); ctx.rotate(c.r); ctx.scale(c.z / S, c.z / S); ctx.translate(-(c.x - X0) * S, -(c.y - Y0) * S);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(WC, x0, y0, w, h, x0, y0, w, h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawLogoOnPage(t, c);
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.max(W, H) * 0.62);
  g.addColorStop(0, 'rgba(120,100,80,0)'); g.addColorStop(1, 'rgba(120,100,80,0.10)');
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
}
function renderFull(t) {
  const c = cam(t); drawPage(t, c);
  if (CLEAN) return;
  drawStylus(t); drawBug(t); if (!(F === 'v' && t >= LOGOT + 0.2)) drawSubs(t);
}

// ---------- the thumbnail card (1.5 s after the intro, and the cover image) ----------
function renderThumb() {
  const v = F === 'v';
  const c = v ? { x: 2110, y: 900, z: W / 520, r: -0.02 } : { x: 1930, y: 1000, z: W / 760, r: -0.015 };
  drawPage(DURF - 0.01, c);
  { const [bx, by] = toScreen(c, 2125, 1040), rr = 165 * c.z * 1.35;   // a soft wash over the page, except around the bread on the fire
    ctx.save(); ctx.translate(bx, by - 10 * c.z); ctx.scale(1, 0.62);
    const g = ctx.createRadialGradient(0, 0, rr * 0.82, 0, 0, rr * 1.12); g.addColorStop(0, 'rgba(243,234,219,0)'); g.addColorStop(1, 'rgba(243,234,219,1)');
    ctx.fillStyle = g; ctx.fillRect(-4000, -8000, 8000, 16000); ctx.restore(); }
  const ink = '#43362e';
  const txt = (s, x, y, size, col, al = 'left', wt = 700) => { ctx.font = `${wt} ${size}px ${KB}`; ctx.textAlign = al; ctx.fillStyle = col; ctx.fillText(s, x, y); return ctx.measureText(s).width; };
  const block = (x, y, w, h, col, a = 0.85) => { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x + 10, y + 8); ctx.lineTo(x + w + 14, y + 4); ctx.lineTo(x + w + 18, y + h + 10); ctx.lineTo(x + 6, y + h + 14); ctx.closePath(); ctx.fill(); ctx.restore(); };
  ctx.save();
  if (!v) {   // left: the words; right: the bread on the fire (the page itself)
    const gr = ctx.createLinearGradient(0, 0, W * 0.62, 0); gr.addColorStop(0, 'rgba(243,234,219,1)'); gr.addColorStop(0.8, 'rgba(243,234,219,0.98)'); gr.addColorStop(1, 'rgba(243,234,219,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W * 0.62, H);
    txt('तिल-गुड़ के', 90, 230, 110, ink);
    ctx.font = `700 230px ${KB}`; const w1 = ctx.measureText('लड्डू').width; block(80, 300, w1 + 10, 190, '#f1c04f');
    txt('लड्डू', 90, 470, 230, ink);
    ctx.font = `700 92px ${KB}`; const w2 = ctx.measureText('हड़प्पा से संक्रांति तक!').width;
    ctx.fillStyle = '#dc6a4c'; ctx.beginPath(); ctx.roundRect(80, 650, w2 + 70, 130, 22); ctx.fill();
    txt('हड़प्पा से संक्रांति तक!', 115, 745, 92, '#fbf7ee');
    // (no underline: the descender of लड्डू sits there)
    ctx.font = `600 40px Poppins`; const cw = ctx.measureText('प्राचीन रसोई · 4/12').width;
    ctx.fillStyle = '#e4d6bd'; ctx.beginPath(); ctx.roundRect(92, 912, cw + 48, 70, 35); ctx.fill(); ctx.fillStyle = '#fbf7ee'; ctx.beginPath(); ctx.roundRect(84, 904, cw + 48, 70, 35); ctx.fill();
    ctx.fillStyle = ink; ctx.textAlign = 'left'; ctx.fillText('प्राचीन रसोई · 4/12', 108, 952);
  } else {
    const gr = ctx.createLinearGradient(0, 0, 0, H * 0.55); gr.addColorStop(0, 'rgba(243,234,219,1)'); gr.addColorStop(0.85, 'rgba(243,234,219,0.98)'); gr.addColorStop(1, 'rgba(243,234,219,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H * 0.55);
    const gb = ctx.createLinearGradient(0, H * 0.82, 0, H); gb.addColorStop(0, 'rgba(243,234,219,0)'); gb.addColorStop(0.4, 'rgba(243,234,219,0.97)'); ctx.fillStyle = gb; ctx.fillRect(0, H * 0.82, W, H * 0.18);
    txt('तिल-गुड़ के', W / 2, 330, 104, ink, 'center');
    ctx.font = `700 200px ${KB}`; const w1 = ctx.measureText('लड्डू').width; block(W / 2 - w1 / 2 - 10, 400, w1 + 10, 170, '#f1c04f');
    txt('लड्डू', W / 2, 560, 200, ink, 'center');
    ctx.font = `700 84px ${KB}`; const w2 = ctx.measureText('हड़प्पा से संक्रांति तक!').width;
    ctx.fillStyle = '#dc6a4c'; ctx.beginPath(); ctx.roundRect(W / 2 - w2 / 2 - 36, 720, w2 + 72, 122, 22); ctx.fill();
    txt('हड़प्पा से संक्रांति तक!', W / 2, 808, 84, '#fbf7ee', 'center');
    ctx.font = `600 40px Poppins`; const cw = ctx.measureText('प्राचीन रसोई · 4/12').width;
    ctx.fillStyle = '#fbf7ee'; ctx.beginPath(); ctx.roundRect(W / 2 - cw / 2 - 24, H - 260, cw + 48, 70, 35); ctx.fill();
    ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.fillText('प्राचीन रसोई · 4/12', W / 2, H - 212);
  }
  ctx.restore();
  const r = v ? 80 : 84, x = v ? W - 120 : W - 120, y = v ? 140 : 120;
  ctx.save(); ctx.fillStyle = '#fbf7ee'; ctx.beginPath(); ctx.arc(x, y, r + 7, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); ctx.drawImage(LOGO, x - r * 1.04, y - r * 1.04, r * 2.08, r * 2.08); ctx.restore();
}

// ---------- contract ----------
async function boot() {
  VO = await (await fetch('voice/cues.json')).json(); DURF = VO.film;
  LOGO = new Image(); LOGO.src = 'logo.png'; await LOGO.decode();
  await Promise.all([document.fonts.load(`700 40px ${KB}`, 'रोटी Ag'), document.fonts.load(`400 40px ${KB}`, 'रोटी Ag'), document.fonts.load('500 40px Poppins', 'रोटी Ag'), document.fonts.load('600 40px Poppins', 'रोटी Ag')]);
  buildGrain();
  CACHE = mkTarget(); WORK = mkTarget(); TG = CACHE;
  buildPage();
  EL.sort((a, b) => a.t0 - b.t0);
  NIBS = EL.filter(e => e.nib);
  const A = +(QS.get('a') ?? 0), B = +(QS.get('b') ?? DURF);
  if (THUMB) { window.DUR = 1 / FPS; window.render = () => renderThumb(); window.EV = []; window.TEXTS = () => []; window.READY = true; return; }
  const ev = [];
  for (const e of EL) { if (e.kind === 'occ' || e.kind === 'none') continue; const tm = e.t0 + e.d / 2, c = cam(tm), p = e.nib ? e.nib(0.5) : e.wx;
    ev.push({ t: e.t0, type: e.kind, d: e.d, pan: clamp(toScreen(c, p[0], p[1])[0] / W * 2 - 1, -1, 1) }); }
  NIBS.forEach((e, i) => { const prev = NIBS.slice(0, i).reduce((m, q) => Math.max(m, q.t0 + q.d), -1); if (e.t0 - prev > 0.1) { const c = cam(e.t0), p = e.nib(0); ev.push({ t: e.t0, type: 'tap', d: 0, pan: clamp(toScreen(c, p[0], p[1])[0] / W * 2 - 1, -1, 1) }); } });
  ev.push(...SFX, { t: CUE.done, type: 'done', d: 0, pan: 0 });
  for (const [id, st] of Object.entries(VO.start)) ev.push({ t: st, type: 'vo', id, d: VO.dur[id], pan: 0 });
  window.DUR = +(B - A).toFixed(3);
  window.EV = ev.filter(e => e.t >= A && e.t < B).map(e => ({ ...e, t: +(e.t - A).toFixed(4), d: +e.d.toFixed(4), pan: +e.pan.toFixed(3) }));
  window.render = t => renderFull(t + A);
  window.TEXTS = t => { t += A; const c = cam(t), out = [];
    EL.forEach((e, i) => { if (e.kind !== 'write' || t < e.t0) return; const [a, b, cc, d] = e.T.box;
      const cs = [[a, b], [cc, b], [a, d], [cc, d]].map(([x, y]) => toScreen(c, x, y)), bb = bbox(cs);
      out.push({ id: 'txt' + i, text: e.T.s, x0: bb[0], y0: bb[1], x1: bb[2], y1: bb[3] }); });
    return out; };
  window.CUE = CUE; window.READY = true;
}
boot();
