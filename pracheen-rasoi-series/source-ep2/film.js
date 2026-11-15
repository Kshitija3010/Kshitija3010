// film.js — the page of «4,500 साल पुरानी करी» (प्राचीन रसोई 2): Devanagari pencil lettering, the drawings, camera, stylus, subtitles,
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
  R = mulberry(4500);
  // ===== A. the question (L1), the date (L2) =====
  const tq = 'सबसे पुरानी करी?', tx0 = 110, ty0 = 210, ts = 116;
  const T1 = HTXT(tq, tx0, ty0, ts, { k: 0.85 }, 0.15, 2.0);
  const [p0, p1] = subX('करी', 'सबसे पुरानी ', tx0, ts); hiBlock(p0, p1, ty0, ts, C.mustard, at('L1', 0.8), 0.3);
  PEN([[tx0, ty0 + 34], [tx0 + T1.tw * 0.5, ty0 + 26], [tx0 + T1.tw + 10, ty0 + 36]], { layer: 'coral', w: 5.5, ta: 0.06, tb: 0.25, wob: 1.1 }, at('L1', 0.95), 0.25);
  const d2 = HTXT('4,500 साल पहले', 130, 360, 78, { layer: 'coral', k: 0.9 }, at('L2', 0.45), 0.7);
  PEN([[130, 395], [800, 386]], { layer: 'light', w: 1.2, p: 0.5 }, at('L2', 0.9), 0.12);

  // ===== B. the map: the Indus rivers, Harappa, Mohenjo-daro, Farmana (L3) =====
  let t = at('L3', 0.0);
  const indus = bez([1600, 70], [1720, 260], [1620, 440], [1700, 630], 30);
  const ghaggar = bez([1930, 80], [1900, 230], [1850, 380], [1790, 520], 20);
  const yamuna = bez([2160, 70], [2190, 250], [2220, 400], [2260, 600], 20);
  PEN(indus, { w: 2.6, ta: 0.05, tb: 0.1 }, t, 0.9);
  PEN(ghaggar, { layer: 'light', w: 1.8, p: 0.7 }, t + 0.8, 0.5);
  PEN(yamuna, { w: 2.2, ta: 0.05, tb: 0.1 }, t + 1.2, 0.6);
  BLOB(indus.map(([x, y]) => [x - 6, y]).concat(indus.slice().reverse().map(([x, y]) => [x + 6, y])), C.water, { dx: 3, dy: 2, a: 0.85, amp: 0.8, sp: 5 }, at('L3', 0.3), 0.3);
  BLOB(yamuna.map(([x, y]) => [x - 5, y]).concat(yamuna.slice().reverse().map(([x, y]) => [x + 5, y])), C.water, { dx: 3, dy: 2, a: 0.85, amp: 0.8, sp: 5 }, at('L3', 0.38), 0.2);
  HTXT('सिंधु', 1540, 330, 36, { w: 400, k: 0.75 }, at('L3', 0.2), 0.3);
  [[1712, 225, 'हड़प्पा', 1740, 210], [1672, 540, 'मोहनजोदड़ो', 1500, 610]].forEach(([x, y, n, lx, ly], i) => {
    circleStroke(x, y, 12, { w: 2.2 }, at('L3', 0.25 + i * 0.08), 0.12); HTXT(n, lx, ly, 34, { w: 400, k: 0.8 }, at('L3', 0.3 + i * 0.08), 0.35); });
  const har = ell(2100, 310, 140, 95, -0.2, 0, TAU, 40, 0.1);
  PEN(har.concat([har[1], har[2]]), { layer: 'light', w: 1.6, p: 0.7 }, at('L3', 0.4), 0.3);
  BLOB(har, C.sage, { dx: 9, dy: 7, a: 0.45, ang: -0.3, sp: 12 }, at('L3', 0.5), 0.35);
  HTXT('हरियाणा', 2010, 440, 40, { w: 400, k: 0.8 }, at('L3', 0.45), 0.35);
  BLOB(ell(2080, 300, 11, 11, 0, 0, TAU, 14), C.coral, { dx: 2, dy: 2, a: 0.95, sp: 5 }, at('L3', 0.6), 0.08);
  circleStroke(2080, 300, 34, { layer: 'coral', w: 4 }, at('L3', 0.62), 0.22);
  HTXT('फ़रमाना', 2125, 290, 50, {}, at('L3', 0.65), 0.4);
  const yy = HTXT('2600–2200 ई.पू.', 1880, 640, 50, {}, at('L3', 0.85), 0.5);

  // ===== C. the village: mud-brick houses and the grains (L4) =====
  t = at('L4', 0.0);
  [[120, 880, 230, 170], [380, 820, 260, 230], [670, 900, 180, 150]].forEach(([x, y, w, h], i) => {
    const box = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    PEN(box.concat([box[0]]), { w: 2.5, smooth: false, ta: 0.04, tb: 0.04 }, t + i * 0.35, 0.35);
    PEN([[x - 10, y], [x + w + 10, y]], { w: 3, ta: 0.05, tb: 0.05 }, t + i * 0.35 + 0.3, 0.08);
    PEN([[x + w * 0.4, y + h], [x + w * 0.4, y + h * 0.45], [x + w * 0.65, y + h * 0.45], [x + w * 0.65, y + h]], { w: 2, smooth: false }, t + i * 0.35 + 0.3, 0.1);
    for (let r = 1; r < 4; r++) PEN([[x + 4, y + r * h / 4], [x + w * 0.35, y + r * h / 4]], { layer: 'light', w: 1.2, p: 0.5 }, t + 1.1 + i * 0.05, 0.05);
    BLOB(box, '#c9a074', { dx: 8, dy: 6, a: 0.8, sp: 11, holes: [[[x + w * 0.4, y + h], [x + w * 0.4, y + h * 0.45], [x + w * 0.65, y + h * 0.45], [x + w * 0.65, y + h]]] }, at('L4', 0.35) + i * 0.08, 0.15);
  });
  // grains, labelled
  const grain = (x, y, n, rx, ry, col, t0) => { for (let k = 0; k < n; k++) { const p = ell(x + (k % 3) * rx * 2.6, y + Math.floor(k / 3) * ry * 2.4, rx, ry, 0.4, 0, TAU, 12, 0.05); PEN(p.concat([p[1]]), { w: 1.6, wob: 0.2 }, t0 + k * 0.03, 0.03); BLOB(p, col, { dx: 3, dy: 2, a: 0.9, sp: 4 }, t0 + 0.4 + k * 0.01, 0.01); } };
  grain(140, 1110, 6, 10, 6, C.wheat, at('L4', 0.45)); HTXT('गेहूँ', 130, 1190, 40, {}, at('L4', 0.5), 0.25);
  grain(390, 1110, 6, 11, 6, '#d8c48a', at('L4', 0.62)); HTXT('जौ', 400, 1190, 40, {}, at('L4', 0.66), 0.2);
  grain(620, 1110, 9, 5, 5, '#c9b07a', at('L4', 0.78)); HTXT('बाजरा', 600, 1190, 40, {}, at('L4', 0.84), 0.3);

  // ===== D. the handi on its hearth (L5), empty? (L6) =====
  t = at('L5', 0.1);
  const hx = 1100, hy = 980;
  const body = ell(hx, hy, 170, 135, 0, 0, TAU, 60, 0.02);
  PEN(body.concat([body[1], body[2]]), { w: 2.8, ta: 0.04, tb: 0.06 }, t, 0.7);
  PEN(ell(hx, hy - 128, 108, 22, 0, 0, TAU * 1.04, 40), { w: 2.6 }, t + 0.7, 0.3);
  PEN(ell(hx, hy - 128, 84, 13, 0, 0, TAU, 30), { w: 1.8, p: 0.8 }, t + 1.0, 0.2);
  PEN(bez([hx - 160, hy - 30], [hx - 60, hy - 10], [hx + 60, hy - 10], [hx + 160, hy - 30], 20), { layer: 'light', w: 1.4, p: 0.6 }, t + 1.2, 0.15);
  const hs = stones(hx, hy + 150, 170, 22, 7, 26, at('L5', 0.45), 0.5, C.stoneDk);
  BLOB(body, '#c8805a', { dx: 9, dy: 7, a: 0.85, ang: -0.4, sp: 12, holes: [ell(hx - 80, hy - 50, 30, 12, -0.5, 0, TAU, 14)] }, at('L5', 0.62), 0.35);
  BLOB(ell(hx + 60, hy + 10, 110, 115, 0, -1.3, 1.3, 30).concat([[hx + 40, hy + 120], [hx + 40, hy - 100]]), '#a8613f', { dx: 12, dy: 9, a: 0.4, sp: 12 }, at('L5', 0.72), 0.15);
  BLOB(ell(hx, hy - 128, 84, 13, 0, 0, TAU, 30), '#5b3a26', { dx: 3, dy: 2, a: 0.8, sp: 5 }, at('L5', 0.76), 0.06);
  HTXT('हांडी', 1290, 790, 52, {}, at('L5', 0.5), 0.35);
  arrow([[1300, 805], [1260, 830], [1215, 850]], { w: 3.6, head: 16 }, at('L5', 0.6), 0.2);
  HTXT('ख़ाली?', 900, 760, 60, { layer: 'coral', k: 0.9 }, at('L6', 0.15), 0.4);
  CUE.handi = [hx, hy];

  // ===== E. the lens: starch grains in the crust (L7), every plant its own shape (L8), three kinds (L9) =====
  const mx = 1980, my = 930, mr = 200;
  PEN([[hx + 90, hy - 110], [mx - mr * 0.85, my - mr * 0.45]], { layer: 'light', w: 1.3, p: 0.6 }, at('L7', 0.05), 0.2);
  PEN([[hx + 120, hy - 70], [mx - mr * 0.9, my + mr * 0.3]], { layer: 'light', w: 1.3, p: 0.6 }, at('L7', 0.08), 0.2);
  circleStroke(mx, my, mr, { w: 3.2, a0: 2.4 }, at('L7', 0.12), 0.5);
  circleStroke(mx, my, mr + 12, { w: 1.6, p: 0.7, turn: 0.6, a0: 3.4 }, at('L7', 0.22), 0.2);
  PEN([[mx + mr * 0.72, my + mr * 0.72], [mx + mr * 1.1, my + mr * 1.1]], { w: 7, ta: 0.05, tb: 0.05 }, at('L7', 0.26), 0.15);
  BLOB(ell(mx, my + 120, 185, 60, 0, Math.PI, TAU, 24).concat([[mx + 185, my + 200], [mx - 185, my + 200]]), '#8a5a3c', { dx: 4, dy: 3, a: 0.6, sp: 9, cuts: [] }, at('L7', 0.35), 0.25);
  const specks = []; for (let k = 0; k < 18; k++) specks.push([mx - 150 + rnd(0, 300), my - 120 + rnd(0, 200)]);
  specks.forEach(([x, y], k) => PEN(ell(x, y, 5, 4, 0, 0, TAU, 8), { w: 1.4, wob: 0.2 }, at('L7', 0.5) + k * 0.03, 0.03));
  HTXT('स्टार्च के कण', 2170, 735, 44, {}, at('L7', 0.72), 0.5);
  // three shapes: turmeric (flat oval, off-centre hilum), ginger (rounded triangle), eggplant (small round with a cross)
  const SH = {
    haldi: (x, y, s = 1) => ell(x, y, 34 * s, 20 * s, 0.3, 0, TAU, 26, 0.04),
    adrak: (x, y, s = 1) => { const P = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU, r = (26 + 6 * Math.cos(3 * a)) * s; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return P; },
    baingan: (x, y, s = 1) => ell(x, y, 16 * s, 16 * s, 0, 0, TAU, 20, 0.03) };
  const SC = { haldi: '#e3a33a', adrak: '#d9c08f', baingan: '#8a6a9a' };
  const shapeAt = { haldi: [mx - 100, my - 40], adrak: [mx + 20, my - 70], baingan: [mx + 110, my + 10] };
  Object.entries(shapeAt).forEach(([k, [x, y]], i) => {
    const p = SH[k](x, y, 1.4); PEN(p.concat([p[1]]), { w: 2.4 }, at('L8', 0.25 + i * 0.15), 0.3);
    if (k === 'haldi') PEN(bez([x - 20, y - 6], [x - 10, y - 12], [x, y - 10], [x + 10, y - 4], 8), { w: 1.4, p: 0.7 }, at('L8', 0.3), 0.1);
    if (k === 'baingan') { PEN([[x - 8, y], [x + 8, y]], { w: 1.4 }, at('L8', 0.6), 0.04); PEN([[x, y - 8], [x, y + 8]], { w: 1.4 }, at('L8', 0.62), 0.04); }
    BLOB(p, SC[k], { dx: 5, dy: 4, a: 0.9, sp: 6 }, at('L9', 0.55 + i * 0.1), 0.12);
  });
  HTXT('हर पौधे का अपना आकार', 1820, 1185, 40, { w: 400 }, at('L8', 0.6), 0.6);
  PEN(ell(2290, 1040, 36, 46, 0.2, 0, TAU * 1.05, 30), { layer: 'coral', w: 3 }, at('L8', 0.8), 0.25);   // a fingerprint
  for (let k = 1; k < 4; k++) PEN(ell(2290, 1040, 36 - k * 9, 46 - k * 11, 0.2, 0.3, TAU - 0.3, 24), { layer: 'coral', w: 2 }, at('L8', 0.85) + k * 0.04, 0.05);
  HTXT('3', 1745, 790, 90, { layer: 'coral', k: 0.9 }, at('L9', 0.55), 0.2);

  // ===== F. the three ingredients, each with its starch shape (L10, L11, L12) =====
  const ING = [
    ['haldi', 'हल्दी', 'L10', 280, '#e3a33a', () => [[170, 1390], [200, 1355], [260, 1350], [300, 1320], [330, 1335], [320, 1365], [380, 1370], [400, 1400], [350, 1425], [260, 1420], [200, 1430]]],
    ['adrak', 'अदरक', 'L11', 720, '#d9c08f', () => [[610, 1400], [630, 1345], [680, 1340], [700, 1300], [740, 1310], [745, 1345], [800, 1350], [830, 1380], [800, 1420], [700, 1430], [640, 1430]]],
    ['baingan', 'बैंगन', 'L12', 1160, '#7d5a8c', () => ell(1160, 1400, 110, 52, -0.15, 0, TAU, 40, 0.06)]];
  ING.forEach(([k, name, L, x, col, poly]) => {
    const P = poly(), t0 = at(L, -0.15);
    PEN(P.concat([P[0], P[1]]), { w: 2.6, ta: 0.05, tb: 0.05 }, t0, 0.35);
    if (k === 'baingan') { const cap = [[1250, 1360], [1290, 1350], [1300, 1395], [1270, 1430], [1245, 1405]]; PEN(cap.concat([cap[0]]), { w: 2.2 }, t0 + 0.3, 0.12); PEN([[1295, 1370], [1335, 1355]], { w: 3 }, t0 + 0.4, 0.06); BLOB(cap, '#8fb47c', { dx: 4, dy: 3, a: 0.9, sp: 5 }, t0 + 0.55, 0.06); }
    BLOB(P, col, { dx: 7, dy: 5, a: 0.9, sp: 8, cuts: k === 'baingan' ? [[[1250, 1360], [1290, 1350], [1300, 1395], [1270, 1430], [1245, 1405]]] : [] }, t0 + 0.4, 0.15);
    if (k === 'haldi') BLOB(ell(395, 1400, 16, 12, 0, 0, TAU, 14), '#dc6a4c', { dx: 2, dy: 2, a: 0.8, sp: 4 }, t0 + 0.55, 0.05);
    HTXT(name, x - 50, 1520, 58, {}, t0 + 0.2, 0.3);
    const g = SH[k](x + (k === 'baingan' ? 50 : 40), 1265, 1);
    PEN(g.concat([g[1]]), { w: 2 }, t0 + 0.3, 0.15); BLOB(g, SC[k], { dx: 3, dy: 3, a: 0.9, sp: 5 }, t0 + 0.45, 0.06);
    PEN([[x + 10, 1300], [x + 30, 1290]], { layer: 'light', w: 1.3, p: 0.6 }, t0 + 0.5, 0.05);
  });
  CUE.ing = [700, 1400];

  // ===== G. a tooth, with the crust where food grains are trapped (L13) =====
  t = at('L13', 0.1);
  const tooth = [[1780, 1290], ...bez([1780, 1290], [1790, 1220], [1860, 1215], [1900, 1240], 10).slice(1), ...bez([1900, 1240], [1940, 1215], [2010, 1220], [2020, 1290], 10).slice(1),
    [2010, 1360], [1990, 1480], [1960, 1490], [1940, 1400], [1900, 1390], [1860, 1400], [1840, 1490], [1810, 1480], [1790, 1360]];
  PEN(tooth.concat([tooth[0], tooth[1]]), { w: 2.8, ta: 0.03, tb: 0.03 }, t, 0.8);
  const crust = [[1785, 1330], [2015, 1330], [2012, 1362], [1788, 1362]];
  BLOB(crust, '#d8c089', { dx: 4, dy: 3, a: 0.75, amp: 2, sp: 6 }, at('L13', 0.45), 0.2);
  for (let k = 0; k < 7; k++) PEN(ell(1800 + k * 32, 1346, 6, 4, 0, 0, TAU, 8), { w: 1.4 }, at('L13', 0.6) + k * 0.03, 0.03);
  HTXT('दाँतों की परत', 2050, 1350, 44, {}, at('L13', 0.55), 0.5);
  arrow([[2045, 1335], [2030, 1340], [2018, 1345]], { w: 3, head: 12 }, at('L13', 0.75), 0.12);

  // ===== the turn: the equation (L14), the name (L15), and the handi re-registered: now it holds a curry =====
  t = at('L14', 0.05);
  const e1 = HTXT('हल्दी + अदरक + बैंगन =', 130, 500, 62, {}, t, 1.6);
  const e2 = HTXT('करी!', 130 + e1.tw + 24, 505, 96, { layer: 'coral', k: 0.9 }, at('L14', 0.72), 0.4);
  const pc = HTXT('प्रोटो-करी', 140, 640, 86, {}, at('L15', 0.5), 0.6);
  hiBlock(140, 140 + pc.tw, 640, 86, C.mustard, at('L15', 0.7), 0.2);
  // inside the handi's mouth: curry, brinjal pieces, steam
  const mouthP = ell(hx, hy - 128, 84, 13, 0, 0, TAU, 30);
  BLOB(mouthP, '#e0a83a', { dx: 3, dy: 2, a: 0.95, sp: 5, replace: true }, at('L15', 0.15), 0.2);
  [[hx - 40, hy - 130], [hx + 25, hy - 126], [hx - 5, hy - 134]].forEach(([x, y], i) => BLOB(ell(x, y, 12, 5, 0.2, 0, TAU, 12), '#7d5a8c', { dx: 2, dy: 1, a: 0.9, sp: 4 }, at('L15', 0.3) + i * 0.04, 0.04));
  [[hx - 40, 0], [hx, 1.4], [hx + 40, 2.6]].forEach(([x0, ph], i) => { const Q = []; for (let k = 0; k <= 8; k++) { const u = k / 8; Q.push([x0 + Math.sin(u * 4.4 + ph) * 14, hy - 150 - u * 130]); } PEN(Q, { w: 2.2, ta: 0.35, tb: 0.5, p: 0.7 }, at('L15', 0.4) + i * 0.15, 0.2); });
  CUE.turn = at('L15', 0.15);
  // L16: the last note
  HTXT('4,500 साल से हमारी रसोई में', 1450, 1560, 44, { w: 400 }, at('L16', 0.4), 1.0);

  // ===== H. the end card, on a fresh part of the page (L17, L18) =====
  const v = F === 'v';
  const LB = v ? [2780, 110, 360] : [2470, 400, 500];                    // logo: x, y, size
  LOGOBOX = LB; LOGOT = at('L17', 0.0);
  TAPE = [[LB[0] + LB[2] * 0.5, LB[1] - 4, -0.08], [LB[0] + 10, LB[1] + LB[2] - 20, 0.75], [LB[0] + LB[2] - 10, LB[1] + LB[2] - 20, -0.75]];
  const BB = v ? [2610, 520, 700, 270] : [3040, 400, 520, 300];          // bubble: x, y, w, h
  t = at('L17', 0.08);
  const [bx, by, bw, bh] = BB, rq = 26;
  const bub = [[bx + rq, by], [bx + bw - rq, by], [bx + bw, by + rq], [bx + bw, by + bh - rq], [bx + bw - rq, by + bh], ...(v ? [[bx + 160, by + bh], [bx + 120, by + bh + 50], [bx + 110, by + bh]] : [[bx + 90, by + bh], [bx - 50, by + bh + 40], [bx + 30, by + bh - 10]]), [bx + rq, by + bh], [bx, by + bh - rq], [bx, by + rq]];
  PEN(bub.concat([bub[0], bub[1]]), { w: 2.8, smooth: true, ta: 0.03, tb: 0.03 }, t, 0.7);
  BLOB(bub, '#fbf4e4', { dx: 8, dy: 7, a: 0.9, sp: 14, stop: 0.95 }, t + 0.7, 0.3);
  const ck = HTXT('कमेंट करें', bx + 30, by + 80, 64, {}, at('L17', 0.62), 0.45);
  hiBlock(bx + 30, bx + 30 + ck.tw, by + 80, 64, C.mustard, at('L17', 0.75), 0.15);
  const ql = v ? ['क्या आपके घर में हल्दी-अदरक', 'वाली बैंगन की सब्ज़ी बनती है?'] : ['क्या आपके घर में हल्दी-', 'अदरक वाला बैंगन बनता है?'];
  ql.forEach((l, i) => HTXT(l, bx + 32, by + (v ? 160 : 160) + i * 58, v ? 46 : 42, { w: 400 }, at('L17', 0.15 + i * 0.2), 0.7));
  const FT = 'फॉलो करें · Kathaverse', FS = v ? 52 : 44, PB = v ? [2610, 830, 700, 116] : [3040, 750, Math.max(520, measure(FT, 44) + 150), 108];
  const [px, py, pw, ph] = PB, pill = ell(px + pw / 2, py + ph / 2, pw / 2, ph / 2, 0, 0, TAU, 60, 0).map(([x, y]) => [x, y]);
  const pillR = [[px + ph / 2, py], [px + pw - ph / 2, py], ...ell(px + pw - ph / 2, py + ph / 2, ph / 2, ph / 2, 0, -Math.PI / 2, Math.PI / 2, 14).slice(1), [px + ph / 2, py + ph], ...ell(px + ph / 2, py + ph / 2, ph / 2, ph / 2, 0, Math.PI / 2, Math.PI * 1.5, 14).slice(1)];
  PEN(pillR.concat([pillR[0]]), { w: 2.8, smooth: false, ta: 0.03, tb: 0.03 }, at('L18', 0.5), 0.4);
  BLOB(pillR, C.coral, { dx: 8, dy: 7, a: 0.85, sp: 12 }, at('L18', 0.58), 0.22);
  // a bell
  const bcx = px + 62, bcy = py + ph / 2, bs = v ? 1.15 : 1;
  const bell = [[bcx - 24 * bs, bcy + 18 * bs], ...bez([bcx - 24 * bs, bcy + 18 * bs], [bcx - 22 * bs, bcy - 28 * bs], [bcx - 6 * bs, bcy - 30 * bs], [bcx, bcy - 30 * bs], 8).slice(1), ...bez([bcx, bcy - 30 * bs], [bcx + 6 * bs, bcy - 30 * bs], [bcx + 22 * bs, bcy - 28 * bs], [bcx + 24 * bs, bcy + 18 * bs], 8).slice(1)];
  PEN(bell.concat([bell[0]]), { w: 2.6 }, at('L18', 0.62), 0.15);
  PEN(ell(bcx, bcy + 26 * bs, 6, 6, 0, 0, TAU, 10), { w: 2.4 }, at('L18', 0.66), 0.05);
  BLOB(bell, C.mustard, { dx: 3, dy: 3, a: 0.9, sp: 5 }, at('L18', 0.68), 0.05);
  HTXT(FT, px + 106, py + ph * 0.68, FS, {}, at('L18', 0.66), 0.6);
  const nx = v ? 2960 : 3040, ny = v ? 1010 : 935;
  const ne = HTXT('अगला एपिसोड:', nx, ny, v ? 42 : 38, { w: 400, align: v ? 'center' : 'left' }, at('L18', 0.05), 0.35);
  HTXT('हड़प्पा के लड्डू', v ? nx : nx, ny + (v ? 64 : 58), v ? 56 : 48, { align: v ? 'center' : 'left' }, at('L18', 0.18), 0.5);
  if (!v) arrow([[3045, ny + 88], [3220, ny + 94], [3400, ny + 86]], { w: 4 }, at('L18', 0.4), 0.3);
  ENDT = at('L18', 0.95);
  CUE.done = ENDT;

  // ===== camera: {t, x, y, s: world width seen in 16:9, sv: in 9:16, r°, k} =====
  // k: d drift · g gesture · p punch · f follow
  const K = (t, x, y, s, r, k, sv, xv, yv) => ({ t, x, y, s, r, k, sv: sv ?? s * 0.66, xv: xv ?? x, yv: yv ?? y });
  CAM = [
    K(0.00, 560, 175, 1100, -2.0, 'd', 1150, 620, 260),
    K(at('L1', 0.9), 580, 185, 1080, -1.6, 'd', 1120, 620, 260),
    K(at('L2', 0.3), 520, 290, 1080, -0.8, 'g', 1050, 480, 290),
    K(at('L2', 0.98), 530, 295, 1060, -0.6, 'd', 1040, 490, 300),
    K(at('L3', 0.08), 1920, 350, 1050, 1.6, 'g', 760, 1950, 360),
    K(at('L3', 0.98), 1935, 360, 1030, 1.2, 'd', 760, 1960, 380),
    K(at('L4', 0.08), 460, 990, 960, -1.4, 'g', 760, 440, 980),
    K(at('L4', 0.98), 470, 1000, 940, -1.2, 'd', 740, 450, 1000),
    K(at('L5', 0.08), 1110, 940, 860, 1.2, 'g', 640, 1100, 950),
    K(at('L6', 0.95), 1120, 945, 840, 1.0, 'd', 640, 1100, 950),
    K(at('L7', 0.1), 1720, 930, 1100, -0.8, 'g', 760, 1880, 930),
    K(at('L7', 0.9), 1740, 935, 1080, -0.8, 'd', 760, 1900, 935),
    K(at('L8', 0.12), 2030, 940, 820, -0.5, 'g', 640, 2030, 940),
    K(at('L9', 0.98), 2040, 945, 800, -0.4, 'd', 640, 2040, 950),
    K(at('L10', -0.05), 520, 1390, 900, 0.8, 'g', 640, 300, 1390),
    K(at('L11', -0.1), 560, 1395, 900, 0.6, 'd', 640, 330, 1395),
    K(at('L11', 0.05), 760, 1395, 900, 0.4, 'g', 640, 740, 1395),
    K(at('L12', -0.1), 780, 1400, 900, 0.4, 'd', 640, 760, 1400),
    K(at('L12', 0.05), 900, 1400, 980, 0.2, 'g', 640, 1180, 1400),
    K(at('L13', -0.05), 920, 1400, 960, 0.2, 'd', 640, 1190, 1400),
    K(at('L13', 0.1), 1930, 1370, 860, -1.0, 'g', 640, 1960, 1370),
    K(at('L13', 0.98), 1940, 1375, 840, -0.8, 'd', 640, 1970, 1375),
    K(at('L14', 0.1), 640, 520, 1180, -0.8, 'g', 1100, 600, 540),
    K(at('L15', 0.05), 660, 540, 1160, -0.8, 'd', 1080, 620, 560),
    K(at('L15', 0.12), 1100, 900, 820, 0.6, 'g', 640, 1100, 900),
    K(at('L15', 0.6), 1100, 900, 800, 0.6, 'd', 640, 1100, 900),
    K(at('L15', 0.7), 700, 620, 1250, -0.4, 'g', 1150, 600, 640),
    K(at('L15', 0.98), 710, 625, 1240, -0.4, 'd', 1140, 610, 640),
    K(at('L16', 0.1), 1200, 900, 2560, 0.0, 'g', 2500, 1200, 900),
    K(at('L16', 0.98), 1200, 900, 2520, 0.0, 'd', 2450, 1200, 900),
    K(at('L17', 0.08), 3010, 690, 1220, 1.2, 'g', 780, 2960, 650),
    K(DURF, 3010, 695, 1200, 0.6, 'd', 770, 2960, 655)];
  CAM.forEach((b, i) => { if (i && (b.k === 'g' || b.k === 'p') && b.t > CAM[i - 1].t) SFX.push({ t: CAM[i - 1].t, type: b.k === 'p' ? 'punch' : 'gesture', d: b.t - CAM[i - 1].t, pan: 0 }); });
  SFX.push({ t: at('L5', 0.5), type: 'fire', d: at('L7', 0.1) - at('L5', 0.5), pan: -0.1 }, { t: at('L15', 0.1), type: 'fire', d: at('L15', 0.9) - at('L15', 0.1), pan: 0 },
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
  const c = v ? { x: 1100, y: 830, z: W / 560, r: -0.02 } : { x: 860, y: 930, z: W / 1000, r: -0.015 };
  drawPage(DURF - 0.01, c);
  { const [bx, by] = toScreen(c, 1100, 1060), rr = 190 * c.z * 1.35;   // a soft wash over the page, except around the bread on the fire
    ctx.save(); ctx.translate(bx, by - 60 * c.z); ctx.scale(1, 0.85);
    const g = ctx.createRadialGradient(0, 0, rr * 0.82, 0, 0, rr * 1.12); g.addColorStop(0, 'rgba(243,234,219,0)'); g.addColorStop(1, 'rgba(243,234,219,1)');
    ctx.fillStyle = g; ctx.fillRect(-4000, -8000, 8000, 16000); ctx.restore(); }
  const ink = '#43362e';
  const txt = (s, x, y, size, col, al = 'left', wt = 700) => { ctx.font = `${wt} ${size}px ${KB}`; ctx.textAlign = al; ctx.fillStyle = col; ctx.fillText(s, x, y); return ctx.measureText(s).width; };
  const block = (x, y, w, h, col, a = 0.85) => { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x + 10, y + 8); ctx.lineTo(x + w + 14, y + 4); ctx.lineTo(x + w + 18, y + h + 10); ctx.lineTo(x + 6, y + h + 14); ctx.closePath(); ctx.fill(); ctx.restore(); };
  ctx.save();
  if (!v) {   // left: the words; right: the bread on the fire (the page itself)
    const gr = ctx.createLinearGradient(0, 0, W * 0.62, 0); gr.addColorStop(0, 'rgba(243,234,219,1)'); gr.addColorStop(0.8, 'rgba(243,234,219,0.98)'); gr.addColorStop(1, 'rgba(243,234,219,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W * 0.62, H);
    txt('दुनिया की सबसे', 90, 230, 110, ink);
    ctx.font = `700 230px ${KB}`; const w1 = ctx.measureText('पुरानी करी').width; block(80, 300, w1 + 10, 190, '#f1c04f');
    txt('पुरानी करी', 90, 470, 230, ink);
    ctx.font = `700 92px ${KB}`; const w2 = ctx.measureText('4,500 साल पहले!').width;
    ctx.fillStyle = '#dc6a4c'; ctx.beginPath(); ctx.roundRect(80, 580, w2 + 70, 130, 22); ctx.fill();
    txt('4,500 साल पहले!', 115, 675, 92, '#fbf7ee');
    ctx.strokeStyle = '#dc6a4c'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(95, 512); ctx.quadraticCurveTo(400, 500, 90 + w1, 515); ctx.stroke();
    ctx.font = `600 40px Poppins`; const cw = ctx.measureText('प्राचीन रसोई · 2/12').width;
    ctx.fillStyle = '#e4d6bd'; ctx.beginPath(); ctx.roundRect(92, 912, cw + 48, 70, 35); ctx.fill(); ctx.fillStyle = '#fbf7ee'; ctx.beginPath(); ctx.roundRect(84, 904, cw + 48, 70, 35); ctx.fill();
    ctx.fillStyle = ink; ctx.textAlign = 'left'; ctx.fillText('प्राचीन रसोई · 2/12', 108, 952);
  } else {
    const gr = ctx.createLinearGradient(0, 0, 0, H * 0.55); gr.addColorStop(0, 'rgba(243,234,219,1)'); gr.addColorStop(0.85, 'rgba(243,234,219,0.98)'); gr.addColorStop(1, 'rgba(243,234,219,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H * 0.55);
    const gb = ctx.createLinearGradient(0, H * 0.82, 0, H); gb.addColorStop(0, 'rgba(243,234,219,0)'); gb.addColorStop(0.4, 'rgba(243,234,219,0.97)'); ctx.fillStyle = gb; ctx.fillRect(0, H * 0.82, W, H * 0.18);
    txt('दुनिया की सबसे', W / 2, 330, 104, ink, 'center');
    ctx.font = `700 200px ${KB}`; const w1 = ctx.measureText('पुरानी करी').width; block(W / 2 - w1 / 2 - 10, 400, w1 + 10, 170, '#f1c04f');
    txt('पुरानी करी', W / 2, 560, 200, ink, 'center');
    ctx.font = `700 84px ${KB}`; const w2 = ctx.measureText('4,500 साल पहले!').width;
    ctx.fillStyle = '#dc6a4c'; ctx.beginPath(); ctx.roundRect(W / 2 - w2 / 2 - 36, 650, w2 + 72, 122, 22); ctx.fill();
    txt('4,500 साल पहले!', W / 2, 738, 84, '#fbf7ee', 'center');
    ctx.font = `600 40px Poppins`; const cw = ctx.measureText('प्राचीन रसोई · 2/12').width;
    ctx.fillStyle = '#fbf7ee'; ctx.beginPath(); ctx.roundRect(W / 2 - cw / 2 - 24, H - 260, cw + 48, 70, 35); ctx.fill();
    ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.fillText('प्राचीन रसोई · 2/12', W / 2, H - 212);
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
