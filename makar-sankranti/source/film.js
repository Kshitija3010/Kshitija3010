// film.js · Kathaverse · मकर संक्रांति: सूरज का राशि बदलना (Silkscreen Travel Poster). ?f=h|v. 84 BPM, 45 bars.
// Built on the Astroverse film engine: dawn → zodiac wheel → उत्तरायण → festivals → end card.
import { makeTextures, paperSheet, ink, wipeRegion, wipeFront, squeegee, inkFinish, bandSteps, ridgeLine,
  polyPath, circlePath, ringPath, rectPath, unionPath, mulberry, hash, clamp, lerp, hex2rgb, mix } from './engine/silk.js';
import { emblem, CONST, bar, thick } from './engine/emblems.js';
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const D2R = Math.PI / 180, BL = 60;
export const PAPER = '#F3EAD8';
const FD = 'Teko', FT = 'Poppins';
// ---------------- colour ----------------
const lum = h => { const c = hex2rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
function pickInk(bgs, cands, need = 3) { bgs = [].concat(bgs); for (const c of cands) if (c && bgs.every(b => contrast(c, b) >= need)) return c; return cands.slice().sort((a, b) => Math.min(...bgs.map(x => contrast(b, x))) - Math.min(...bgs.map(x => contrast(a, x))))[0]; }
const R2 = (s, amp) => [(hash(s * 3.1 + 1) - .5) * 2 * amp, (hash(s * 7.7 + 1.3) - .5) * 2 * amp];
const FULL = () => rectPath(-BL, -BL, W + 2 * BL, H + 2 * BL);
const inverse = p => { const q = new Path2D(); q.rect(-1e4, -1e4, 2e4, 2e4); q.addPath(p); return q; };
function star4(x, y, r) { const k = r * .28; return polyPath([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]); }
function ridgeFill(y0, rough, seed, depth = 6) { const pts = ridgeLine([-BL, y0], [W + BL, y0 + (hash(seed) - .5) * 30], rough, depth, seed); return polyPath([...pts, [W + BL, H + BL], [-BL, H + BL]]); }
function emb(name, cx, cy, s) { const m = new DOMMatrix().translate(cx - s / 2, cy - s / 2).scale(s / 1000); const p = new Path2D(); p.addPath(emblem(name), m); return p; }
function rrect(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }
function skyParts(seed, starsCut) {
  const sky2 = new Path2D(); sky2.rect(-BL, -BL, W + 2 * BL, H * .16 + BL); sky2.addPath(bandSteps(-BL, W + 2 * BL, H * .15, H * .52, 6, 10));
  return [{ pull: 'sky1', ink: 'sky1', path: FULL(), cut: starsCut }, { pull: 'sky2', ink: 'sky2', path: sky2, cut: starsCut }];
}
function stars(seed, n, ymax) { const r = mulberry(seed), p = new Path2D(); for (let k = 0; k < n; k++) { const x = r() * W, y = r() * ymax, s = r() < .85 ? 1.6 + r() * 1.5 : 3 + r() * 2; p.addPath(circlePath(x, y, s)); } return p; }

export const BPM = 84, B = 60 / BPM, BAR = 4 * B, DUR = +(45 * BAR).toFixed(3);
const bt = (bar, beat = 0) => +(bar * BAR + beat * B).toFixed(4);
let W = 1920, H = 1080, F = 'h', L = null, R = null, ALL = [], ctx, T, CUES = [], NOCAP = false, LOGO = null, LOGOF = null, THUMB = false, PAL = null;

// ---------------- layouts ----------------
const LAY = {
  h: { W: 1920, H: 1080, hdr: { x: 104, y: 190, size: 140 }, chip: { x: 110, y: 262 }, bug: { x: 1805, y: 115, r: 78 },
    seal: { x: 1530, y: 600, r: 150 }, sun: { x: 1120, y: 700, r: 190 }, wheel: { x: 1240, y: 590, R: 330, es: 104 },
    arcs: { x: 1080, y: 860, rx: 640, ry: [330, 470, 610] }, top: { x: 330, y: 700, s: 1.5 }, ground: [.80, .86, .91],
    cards: { cols: 4, x: 150, y: 370, w: 380, h: 400, gx: 40, gy: 0 }, ring: { x: 640, y: 480, R: 330, es: 120, lr: 225 },
    txt: { x: 1110, w: 700, bub: 210, fol: 640, nxt: 820 }, sub: { bottom: 0, w: 1640, fs: 42 } },
  v: { W: 1080, H: 1920, hdr: { x: 80, y: 330, size: 132 }, chip: { x: 86, y: 404 }, bug: { x: 960, y: 150, r: 80 },
    seal: { x: 820, y: 1180, r: 135 }, sun: { x: 540, y: 1150, r: 170 }, wheel: { x: 540, y: 1090, R: 330, es: 100 },
    arcs: { x: 540, y: 1420, rx: 470, ry: [260, 380, 500] }, top: { x: 240, y: 1200, s: 1.25 }, ground: [.72, .77, .81],
    cards: { cols: 2, x: 70, y: 620, w: 450, h: 340, gx: 40, gy: 40 }, ring: { x: 540, y: 720, R: 290, es: 106, lr: 195 },
    txt: { x: 70, w: 940, bub: 1090, fol: 1280, nxt: 300 }, sub: { bottom: 360, w: 960, fs: 42 } },
};
function kite(x, y, s) { const p = new Path2D(); p.addPath(polyPath([[x, y - 34 * s], [x + 26 * s, y], [x, y + 34 * s], [x - 26 * s, y]])); p.addPath(thick([[x, y + 34 * s], [x - 18 * s, y + 80 * s], [x + 10 * s, y + 120 * s]], 4 * s)); return p; }
const KITES = () => F === 'h' ? [[.52, .14, 1], [.64, .24, .8], [.78, .12, 1.1], [.88, .3, .7], [.44, .3, .7]] : [[.3, .28, 1], [.62, .24, .9], [.8, .36, .8], [.45, .4, .7]];

// ================= print 1: dawn, the sun rises among kites =================
function dawnPrint() {
  const g = L.ground, s = L.sun, parts = [...skyParts(3, new Path2D())];
  const sunY = t => s.y + (1 - ss(seg(t, bt(0, 2), bt(6)))) * s.r * 1.1;
  parts.push({ pull: 'sun', ink: 'sun', path: circlePath(s.x, s.y, s.r), dyn: t => circlePath(s.x, sunY(t), s.r) });
  parts.push({ pull: 'halo', ink: 'glow', dyn: t => ringPath(s.x, sunY(t), s.r + 26, s.r + 40), path: ringPath(s.x, s.y, s.r + 26, s.r + 40), lit: 1 });
  const mx = F === 'h' ? W * .16 : W * .2, my = F === 'h' ? H * .52 : H * .3;
  parts.push({ pull: 'moon', ink: 'glow', path: circlePath(mx, my, 46), cut: circlePath(mx + 22, my - 12, 42), lit: 1, until: bt(6) });
  parts.push({ pull: 'far', ink: 'far', path: ridgeFill(H * g[0], 70, 12) }, { pull: 'mid', ink: 'mid', path: ridgeFill(H * g[1], 50, 17) });
  const near = new Path2D(); near.rect(-BL, H * g[2], W + 2 * BL, H); const r = mulberry(5);
  for (let k = 0; k < 9; k++) { const x = r() * W, w = 90 + r() * 120, h = 60 + r() * 70; near.addPath(rectPath(x, H * g[2] - h, w, h + 4)); near.addPath(polyPath([[x - 14, H * g[2] - h], [x + w / 2, H * g[2] - h - 46], [x + w + 14, H * g[2] - h]])); }
  parts.push({ pull: 'near', ink: 'near', path: near });
  const kites = new Path2D(); for (const [x, y, k] of KITES()) kites.addPath(kite(x * W, y * H, k * 1.4));
  parts.push({ pull: 'acc', ink: 'sun', path: kites });
  const str = new Path2D(); for (const [x, y] of KITES()) str.addPath(thick([[x * W, y * H + 50], [x * W + (F === 'h' ? -120 : -60), H * g[2] - 30]], 2));
  parts.push({ pull: 'acc', ink: 'near', path: str });
  return { parts, depth: {}, header: { ...L.hdr, text: 'मकर संक्रांति' },
    chips: [{ pull: 'ep', text: 'हर साल 14–15 जनवरी ही क्यों?' }], seal: { label: 'चाँद नहीं', value: 'सूरज', foot: 'का त्योहार' } };
}
// ================= print 2: the zodiac wheel; the sun walks the twelve signs, धनु → मकर =================
const WHEEL_IDX = t => t < bt(8.8) ? 0 : t < bt(12.4) ? 8 * ss(seg(t, bt(8.8), bt(12.4))) : t < bt(14.4) ? 8 : 8 + ss(seg(t, bt(14.4), bt(15.2)));
function wheelPrint() {
  const g = L.wheel, parts = [{ pull: 'bg', ink: 'near', path: FULL(), cut: stars(41, F === 'h' ? 120 : 150, H) }, { pull: 'bg2', ink: 'sky2', path: bandSteps(-BL, W + 2 * BL, H * .78, H + BL, 5, 0) }];
  parts.push({ pull: 'ring', ink: 'glow', path: ringPath(g.x, g.y, g.R - 4, g.R + 4), lit: 1 });
  ALL.forEach((a, i) => {
    const ang = (i * 30 - 90) * D2R, x = g.x + Math.cos(ang) * g.R, y = g.y + Math.sin(ang) * g.R, mk = a.id === 'makar';
    parts.push({ pull: 'r' + i, ink: 'mid', path: circlePath(x, y, g.es * .62) });
    parts.push({ pull: 'r' + i, ink: 'glow', path: emb(a.em, x, y, g.es * .9) });
    if (mk) parts.push({ pull: 'mk', ink: 'sun', path: ringPath(x, y, g.es * .72, g.es * .82) });
  });
  parts.push({ pull: 'earth', ink: 'sky1', path: circlePath(g.x, g.y, 46) }, { pull: 'earth', ink: 'far', path: circlePath(g.x + 14, g.y - 10, 30) });
  const sunAt = t => { const a = (WHEEL_IDX(t) * 30 - 90) * D2R; return [g.x + Math.cos(a) * (g.R + g.es * .95), g.y + Math.sin(a) * (g.R + g.es * .95)]; };
  const rays = (x, y) => { const p = new Path2D(); p.addPath(circlePath(x, y, 30)); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; p.addPath(bar(x + Math.cos(a) * 40, y + Math.sin(a) * 40, x + Math.cos(a) * 54, y + Math.sin(a) * 54, 7)); } return p; };
  parts.push({ pull: 'sunw', ink: 'sun', path: rays(...sunAt(0)), dyn: t => rays(...sunAt(t)) });
  return { parts, depth: {}, header: { ...L.hdr, text: 'संक्रांति' },
    chips: [{ pull: 'ep', text: 'सूरज का राशि बदलना' }, { pull: 'c12', text: 'साल में 12 संक्रांतियाँ', line: 1 }, { pull: 'dm', text: 'धनु  →  मकर', line: 2 }] };
}
// ================= print 3: उत्तरायण; the sun's path climbs, then the twist (21 Dec, the wobble, the drift) =================
function uttarPrint() {
  const g = L.ground, a = L.arcs, parts = [...skyParts(9, new Path2D())];
  a.ry.forEach((ry, i) => { const p = new Path2D(); p.ellipse(a.x, a.y, a.rx * (.78 + i * .11), ry, 0, Math.PI, 2 * Math.PI); const q = new Path2D(); q.ellipse(a.x, a.y, a.rx * (.78 + i * .11) - 8, ry - 8, 0, Math.PI, 2 * Math.PI); const band = new Path2D(); band.addPath(p); band.addPath(q);
    parts.push({ pull: 'arc' + i, ink: i === 0 ? 'mid' : 'glow', path: band, rule: 'evenodd', lit: 1 }); });
  const sunArc = t => { const u = seg(t, bt(16.8), bt(19.4)), i = Math.min(2, u * 2.2), ry = lerp(a.ry[Math.floor(i)], a.ry[Math.min(2, Math.floor(i) + 1)], i % 1), rx = a.rx * (.78 + i * .11), ang = Math.PI * (1.15 + .7 * ((t * .25) % 1)); return [a.x + Math.cos(ang) * rx, a.y + Math.sin(ang) * ry]; };
  parts.push({ pull: 'suna', ink: 'sun', path: circlePath(...sunArc(bt(17)), 34), dyn: t => circlePath(...sunArc(t), 34) });
  parts.push({ pull: 'far', ink: 'far', path: ridgeFill(H * g[1], 40, 81) }, { pull: 'near', ink: 'near', path: rectPath(-BL, H * g[2], W + 2 * BL, H) });
  const up = new Path2D(); const ux = Math.min(W - 50, a.x + a.rx * 1.1); up.addPath(bar(ux, a.y - a.ry[0] * .5, ux, a.y - a.ry[2] * .95, 10)); up.addPath(polyPath([[ux - 26, a.y - a.ry[2] * .9], [ux, a.y - a.ry[2] * 1.02], [ux + 26, a.y - a.ry[2] * .9]]));
  parts.push({ pull: 'uparr', ink: 'sun', path: up });
  // the spinning top (लट्टू): the Earth's slow wobble
  const t0 = L.top, sc = t0.s, tp = new Path2D(); tp.addPath(polyPath([[t0.x, t0.y + 120 * sc], [t0.x - 70 * sc, t0.y + 10 * sc], [t0.x - 50 * sc, t0.y - 30 * sc], [t0.x + 50 * sc, t0.y - 30 * sc], [t0.x + 70 * sc, t0.y + 10 * sc]])); tp.addPath(bar(t0.x, t0.y - 30 * sc, t0.x + 26 * sc, t0.y - 110 * sc, 12 * sc));
  const m = new DOMMatrix().translate(t0.x, t0.y + 120 * sc).rotate(-14).translate(-t0.x, -t0.y - 120 * sc), top = new Path2D(); top.addPath(tp, m);
  parts.push({ pull: 'top', ink: 'near', path: top });
  const orb = new Path2D(); orb.ellipse(t0.x + 30 * sc, t0.y - 112 * sc, 64 * sc, 18 * sc, 0, 0, 2 * Math.PI); const orb2 = new Path2D(); orb2.ellipse(t0.x + 30 * sc, t0.y - 112 * sc, 56 * sc, 12 * sc, 0, 0, 2 * Math.PI); const ob = new Path2D(); ob.addPath(orb); ob.addPath(orb2);
  parts.push({ pull: 'topo', ink: 'sun', path: ob, rule: 'evenodd' });
  return { parts, depth: {}, header: { ...L.hdr, text: 'उत्तरायण' },
    chips: [{ pull: 'ep', text: 'दिन लंबे होने लगते हैं' }, { pull: 'cq', text: 'संक्रांति: करीब 3 हफ़्ते बाद?', line: 1 }, { pull: 'c1700', text: '~1,700 साल पहले: एक ही दिन', line: 2 }, { pull: 'c72', text: 'अब हर ~72 साल में 1 दिन आगे', line: 3 }],
    seal: { label: 'सबसे छोटा दिन', value: '21 दिसंबर', foot: 'सूरज उत्तर की ओर' } };
}
// ================= print 4: one day, many names (four cards) =================
function festPrint() {
  const c = L.cards, parts = [...skyParts(13, new Path2D())];
  parts.push({ pull: 'far', ink: 'far', path: ridgeFill(H * L.ground[1], 40, 91) }, { pull: 'near', ink: 'near', path: rectPath(-BL, H * L.ground[2], W + 2 * BL, H) });
  const wm = new Path2D(); (F === 'h' ? [[.82, .2, 2], [.92, .34, 1.4]] : [[.8, .14, 1.8]]).forEach(([x, y, k]) => wm.addPath(kite(x * W, y * H, k))); parts.push({ pull: 'wm', ink: 'far', path: wm });
  for (let i = 0; i < 4; i++) {
    const col = i % c.cols, row = Math.floor(i / c.cols), x = c.x + col * (c.w + c.gx), y = c.y + row * (c.h + c.gy);
    parts.push({ pull: 'c' + i, ink: 'near', path: rrect(x, y, c.w, c.h, 18) });
    parts.push({ pull: 'c' + i, ink: i === 0 ? 'sun' : 'glow', path: i === 0 ? kite(x + c.w / 2, y + c.h * .25, .9) : star4(x + c.w / 2, y + c.h * .27, 34) });
  }
  return { parts, depth: {}, header: { ...L.hdr, text: 'एक दिन, कई नाम', size: L.hdr.size * .78 }, chips: [{ pull: 'ep', text: 'बिहू · तिळगूळ · पौष संक्रांति' }], cards: true };
}
// ================= print 5: the Kathaverse end card =================
function followPrint() {
  const g = L.ring, parts = [{ pull: 'bg', ink: 'sky2', path: FULL() }, { pull: 'bg', ink: 'near', path: bandSteps(-BL, W + 2 * BL, H * .62, H + BL, 5, 0) }];
  parts.push({ pull: 'ring', ink: 'glow', path: ringPath(g.x, g.y, g.R - 4, g.R + 4), lit: 1 });
  ALL.forEach((a, i) => {
    const ang = (i * 30 - 90) * D2R, x = g.x + Math.cos(ang) * g.R, y = g.y + Math.sin(ang) * g.R, cur = a.id === 'makar';
    parts.push({ pull: 'r' + i, ink: cur ? 'sun' : 'near', path: circlePath(x, y, g.es * .62) });
    parts.push({ pull: 'r' + i, ink: cur ? 'near' : 'glow', path: emb(a.em, x, y, g.es * .9) });
  });
  const hs = g.lr * .84, sq = (a, b) => { const p = new Path2D(); p.roundRect(g.x - hs - a, g.y - hs - a, 2 * (hs + a), 2 * (hs + a), 22 + a); if (b != null) p.roundRect(g.x - hs - b, g.y - hs - b, 2 * (hs + b), 2 * (hs + b), 22 + b); return p; };
  parts.push({ pull: 'plate', ink: 'near', path: sq(16) }, { pull: 'plate', ink: 'sun', path: sq(10, 4), rule: 'evenodd' });
  return { parts, depth: {}, follow: true };
}

// ---------------- timeline (bars) ----------------
const TC = bt(8), TD = bt(16), TE = bt(31.5), TF = bt(39);
const P0 = { sky1: [0, .6], sky2: [B * .5, .5], sun: [B, .5], halo: [B * 1.5, .4], far: [B * 2, .4], mid: [B * 2.5, .4], near: [B * 3, .4], header: [bt(1, 0), .42],
  moon: [bt(2, 2), .35], acc: [bt(4, 1), .5], ep: [bt(4, 3), .3], seal: [bt(6, 1), .3], slab: [bt(6, 2), .22], sval: [bt(6, 3), .25], sfoot: [bt(7, 0), .22] };
const P1 = { bg: [TC - 9, .1], bg2: [TC - 9, .1], ring: [bt(8, 1), .3], earth: [bt(8, 2), .3], sunw: [bt(8, 3), .3], header: [bt(10, 2), .42], ep: [bt(11, 1), .3], c12: [bt(12, 3), .3], mk: [bt(14, 2), .3], dm: [bt(15, 0), .3] };
for (let i = 0; i < 12; i++) P1['r' + i] = [bt(8.6) + i * B / 3, .1];
const P2 = { sky1: [TD - 9, .1], sky2: [TD - 9, .1], far: [TD - 9, .1], near: [TD - 9, .1], header: [bt(16, 2), .42], arc0: [bt(16, 3), .35], suna: [bt(17), .3], arc1: [bt(17, 2), .35], arc2: [bt(18), .35], uparr: [bt(18, 2), .3], ep: [bt(18, 3), .3],
  seal: [bt(21, 1), .3], slab: [bt(21, 2), .22], sval: [bt(21, 3), .25], sfoot: [bt(22, 1), .22], cq: [bt(24, 0), .3], top: [bt(25, 2), .4], topo: [bt(26, 1), .35], c1700: [bt(28, 1), .3], c72: [bt(30, 0), .3] };
const P3 = { sky1: [TE - 9, .1], sky2: [TE - 9, .1], far: [TE - 9, .1], near: [TE - 9, .1], wm: [bt(31.5, 1), .35], header: [bt(32, 1), .42], c0: [bt(34, 1), .3], c1: [bt(34, 3), .3], c2: [bt(35, 2), .3], c3: [bt(36, 3), .35], ep: [bt(37, 3), .3] };
const P4 = { bg: [TF - 9, .1], ring: [TF + B * .5, .3], plate: [TF + B, .4], bub: [bt(39, 2), .35], q: [bt(39, 3), .3], fol: [bt(42, 3), .35], folt: [bt(43, 0), .3], nxt: [bt(41, 3), .2], nxtt: [bt(42, 0), .3] };
for (let i = 0; i < 12; i++) P4['r' + i] = [TF + B * 1.5 + i * B / 4, .1];
const PS = [P0, P1, P2, P3, P4], STARTS = [0, TC, TD, TE, TF];
const SWEEPS = [{ t: TC - .3, d: .6, from: 0, to: 1, ang: -.55 }, { t: TD - .3, d: .6, from: 1, to: 2, ang: .5 }, { t: TE - .3, d: .6, from: 2, to: 3, ang: -.5 }, { t: TF - .3, d: .7, from: 3, to: 4, ang: .5 }];
const SIL = [bt(20, 2), bt(21)];
const progOf = (P, t) => n => { const q = P[n]; return q ? seg(t, q[0], q[0] + q[1]) : 1; };
let PR = [];
const CAMS = () => [
  [[0, 0, [W / 2, H / 2, 1.18]], [0, 3, [W / 2, H / 2, 1.0], 'eo'], [bt(5), 3, [L.sun.x, L.sun.y - 60, 1.12]], [bt(6, 2), 1.6, [W / 2, H / 2, 1.0]], [bt(7), TC - bt(7), [W / 2, H / 2, 1.04], 'lin']],
  [[0, 0, [W / 2, H / 2, 1.06]], [TC, 3, [W / 2, H / 2, 1.0]], [bt(14), 1.4, [(W / 2 + L.wheel.x) / 2, L.wheel.y - 20, 1.08]], [bt(15.4), TD - bt(15.4), [W / 2, H / 2, 1.04], 'lin']],
  [[0, 0, [W / 2, H / 2, 1.06]], [TD, 3, [W / 2, H / 2, 1.0]], [bt(25.2), 1.6, [L.top.x + 200, L.top.y - 120, 1.25]], [bt(27.6), 1.6, [W / 2, H / 2, 1.0]]],
  [[0, 0, [W / 2, H / 2, 1.0]], [bt(37), TF - bt(37), [W / 2, H / 2, 1.05], 'lin']],
  [[0, 0, [W / 2, H / 2, 1.08]], [TF, 3.2, [W / 2, H / 2, 1.0]]]];
let CAMK = [];
function state(i, t) { return { S: PR[i], prog: progOf(PS[i], t), seed: [3, 7, 11, 13, 17][i], t, cam: camAt(CAMK[i], t) }; }
function camAt(keys, t) {
  let s = keys[0][2].slice();
  for (const [t0, d, to, kind] of keys) { if (t < t0) break; const u = d <= 0 ? 1 : seg(t, t0, t0 + d), e = kind === 'lin' ? u : kind === 'eo' ? 1 - Math.pow(1 - u, 3) : eio(u); s = [lerp(s[0], to[0], e), lerp(s[1], to[1], e), Math.exp(lerp(Math.log(s[2]), Math.log(to[2]), e))]; }
  const z = Math.max(1, s[2]), hw = W / 2 / z, hh = H / 2 / z; return [clamp(s[0], hw, W - hw), clamp(s[1], hh, H - hh), z];
}
function drawState(st) { const [cx, cy, z] = st.cam; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy); drawPrint(st.S, st); }
const sceneAt = t => t < TC ? 0 : t < TD ? 1 : t < TE ? 2 : t < TF ? 3 : 4;
// ---------------- printing ----------------
const TX = { list: [] };
function rec(id, text, box) { const m = ctx.getTransform(); const a = m.transformPoint(new DOMPoint(box[0], box[1])), b = m.transformPoint(new DOMPoint(box[2], box[3])); TX.list.push({ id, text, x0: Math.min(a.x, b.x), y0: Math.min(a.y, b.y), x1: Math.max(a.x, b.x), y1: Math.max(a.y, b.y) }); }
function region(p, ang, sd, box, cx, cy) {
  box = box || [-300, -300, W + 600, H + 600]; cx = cx ?? W / 2; cy = cy ?? H / 2;
  if (p >= 1) return null; const m = new DOMMatrix().translate(cx, cy).rotate(ang / D2R).translate(-cx, -cy);
  const o = new Path2D(); o.addPath(wipeRegion(box, 'down', p, sd, 34, 6), m); return o;
}
function front(p, ang, box, cx, cy) {
  box = box || [-300, -300, W + 600, H + 600]; cx = cx ?? W / 2; cy = cy ?? H / 2;
  const y = wipeFront(box, 'down', p, 34), m = new DOMMatrix().translate(cx, cy).rotate(ang / D2R).translate(-cx, -cy);
  const a = m.transformPoint(new DOMPoint(box[0], y)), b = m.transformPoint(new DOMPoint(box[0] + box[2], y)), d = m.transformPoint(new DOMPoint(0, 1)), o = m.transformPoint(new DOMPoint(0, 0));
  return { a: [a.x, a.y], b: [b.x, b.y], lead: [d.x - o.x, d.y - o.y] };
}
const wipeR = (box, p, sd) => p < 1 ? wipeRegion(box, 'right', p, sd, 30) : null;
function fitFont(c, s, max, size, wt, fam) { let f = size; c.font = `${wt} ${f}px ${fam}`; while (c.measureText(s).width > max && f > 16) { f -= 2; c.font = `${wt} ${f}px ${fam}`; } return f; }
function wrap(c, text, max) { const words = text.split(' '), out = []; let line = ''; for (const w of words) { const tst = line ? line + ' ' + w : w; if (c.measureText(tst).width > max && line) { out.push(line); line = w; } else line = tst; } if (line) out.push(line); return out; }

function drawPrint(S, st) {
  const pal = PAL, prog = st.prog, seed = st.seed || 1, ang = -.08;
  paperSheet(ctx, T, -BL, -BL, W + 2 * BL, H + 2 * BL, .6);
  let blade = null;
  S.parts.forEach((pt, j) => {
    const p = prog(pt.pull); if (p <= 0) return; if (pt.until && st.t >= pt.until) return;
    ctx.save(); if (pt.cut) ctx.clip(inverse(pt.cut), 'evenodd');
    const flat = /^(emb|emblit|wm|r\d+)$/.test(pt.pull) && pt.ink !== 'sun' || pt.flat;
    ink(ctx, pt.dyn ? { ...pt, path: pt.dyn(st.t) } : pt, { color: pal[pt.ink], reg: R2(seed + j * 5, 2.2), clip: region(p, ang, seed + j * 3), sheen: flat ? 0 : 1, trap: pt.lit || flat ? 0 : 1, lw: 1.8 });
    ctx.restore();
    if (p > 0 && p < 1 && ['sky1', 'sky2', 'far', 'mid', 'near', 'bg'].includes(pt.pull)) blade = { p, color: pal[pt.ink] };
  });
  const h = S.header, hp = h ? prog('header') : 0;
  if (h && hp > 0) {
    const col = pickInk([pal.sky2], [PAPER, pal.sky1, pal.sun], 3.5), max = W - h.x - (F === 'h' ? 260 : 210);
    ink(ctx, { paint: c => { const f = fitFont(c, h.text, max, h.size, 700, FD); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(h.text, h.x, h.y); } },
      { color: col, reg: R2(seed + 44, 1.4), clip: wipeR([h.x - 20, h.y - h.size, W, h.size * 1.3], hp, 13) });
    ctx.save(); const f = fitFont(ctx, h.text, max, h.size, 700, FD); const w = ctx.measureText(h.text).width; ctx.restore();
    rec('hdr', h.text, [h.x, h.y - f * .62, h.x + w, h.y + 10]);
  }
  (S.chips || []).forEach((cp, k) => {
    const p = prog(cp.pull); if (p <= 0) return;
    const x = L.chip.x, y = L.chip.y + (cp.line || 0) * 64, col = pickInk([pal.sky2], [PAPER, pal.glow, pal.sky1], 4.5);
    ctx.save(); ctx.font = `600 36px ${FT}`; const w = ctx.measureText(cp.text).width; ctx.restore();
    ink(ctx, { path: rrect(x - 14, y - 40, w + 28, 54, 27) }, { color: pal.near, reg: R2(seed + 60 + k, 1), clip: wipeR([x - 20, y - 50, w + 60, 70], p, 21 + k), sheen: 1 });
    ink(ctx, { paint: c => { c.font = `600 36px ${FT}`; c.textAlign = 'left'; c.fillText(cp.text, x, y); } }, { color: pickInk(pal.near, [PAPER, pal.glow], 4.5), reg: R2(seed + 70 + k, .8), clip: wipeR([x - 20, y - 50, w + 60, 70], p, 25 + k) });
    rec('chip' + k, cp.text, [x, y - 34, x + w, y + 10]);
  });
  const sl = S.seal;
  if (sl && prog('seal') > 0) {
    const p = prog('seal'), { x, y, r } = L.seal;
    ink(ctx, { path: circlePath(x, y, r), knock: ringPath(x, y, r - 16, r - 11) }, { color: pal.near, reg: R2(seed + 51, 1.2), clip: p < 1 ? wipeRegion([x - r - 30, y - r - 30, 2 * r + 60, 2 * r + 60], 'down', p, 9, 40) : null, sheen: 1 });
    const lab = pickInk(pal.near, [pal.glow, pal.sky1, PAPER], 4.5), key = pickInk(pal.near, [pal.sun, PAPER], 3);
    const item = (k, fn, color, box, text) => { const q = prog(k); if (q <= 0) return; ink(ctx, { paint: fn }, { color, reg: R2(seed + k.length * 7, 1.1), clip: wipeR(box, q, 31 + k.length) }); rec(k, text, box); };
    item('slab', c => { fitFont(c, sl.label, r * 1.5, 30, 600, FT); c.textAlign = 'center'; c.fillText(sl.label, x, y - r * .4); }, lab, [x - r * .8, y - r * .66, x + r * .8, y - r * .3], sl.label);
    item('sval', c => { fitFont(c, sl.value, r * 1.6, r * .72, 700, FD); c.textAlign = 'center'; c.fillText(sl.value, x, y + r * .3); c.fillRect(x - r * .55, y + r * .42, r * 1.1, 5); }, key, [x - r * .82, y - r * .3, x + r * .82, y + r * .44], sl.value);
    item('sfoot', c => { fitFont(c, sl.foot, r * 1.4, 26, 500, FT); c.textAlign = 'center'; c.fillText(sl.foot, x, y + r * .7); }, lab, [x - r * .72, y + r * .5, x + r * .72, y + r * .76], sl.foot);
  }
  if (S.cards) {
    const c = L.cards, wcol = pickInk(pal.near, [PAPER, pal.glow], 4.5);
    for (let i = 0; i < 4; i++) {
      const p = prog('c' + i); if (p <= 0) continue;
      const col = i % c.cols, row = Math.floor(i / c.cols), x = c.x + col * (c.w + c.gx), y = c.y + row * (c.h + c.gy), word = R.cards[i], lab = R.labs[i];
      ink(ctx, { paint: g => { const f = fitFont(g, word, c.w - 50, F === 'h' ? 92 : 84, 700, FD); g.textAlign = 'center'; g.fillText(word, x + c.w / 2, y + c.h * .72); g.font = `600 30px ${FT}`; g.fillStyle = pickInk(pal.near, [pal.glow, PAPER], 4.5); g.fillText(lab, x + c.w / 2, y + c.h * .9); } },
        { color: wcol, reg: R2(seed + 90 + i, .9), clip: wipeR([x, y, c.w, c.h], p, 41 + i) });
      rec('card' + i, word + ' ' + lab, [x + 20, y + c.h * .5, x + c.w - 20, y + c.h * .93]);
    }
  }
  if (S.follow) drawFollowText(st);
  if (st.finish !== false) inkFinish(ctx, T, -BL, -BL, W + 2 * BL, H + 2 * BL, .6, 1);
  if (S.follow && LOGOF && prog('plate') > 0) {           // the channel logo, as supplied (not re-inked)
    const g = L.ring, p = prog('plate'), hs = g.lr * .84;
    ctx.save(); if (p < 1) ctx.clip(wipeRegion([g.x - hs, g.y - hs, 2 * hs, 2 * hs], 'down', p, 77, 30)); ctx.beginPath(); ctx.roundRect(g.x - hs, g.y - hs, 2 * hs, 2 * hs, 22); ctx.clip();
    ctx.drawImage(LOGOF, g.x - hs, g.y - hs, 2 * hs, 2 * hs); ctx.restore();
  }
  if (blade) { const f = front(blade.p, ang); squeegee(ctx, f.a, f.b, f.lead, { color: blade.color, roll: blade.p * 40, handle: .35, scale: 1.4, bead: 26 }); }
}
function drawFollowText(st) {
  const pal = PAL, prog = st.prog, t = L.txt, g = L.ring;
  const paper = pickInk(pal.near, [PAPER], 4.5);
  const pb = prog('bub');
  if (pb > 0) {      // the comment bubble
    const x = t.x, y = t.bub, w = t.w, h = F === 'h' ? 330 : 170;
    const b = new Path2D(); b.roundRect(x, y, w, h, 28); if (F === 'h') b.addPath(polyPath([[x + 10, y + h - 90], [x - 60, y + h - 20], [x + 90, y + h - 40]])); else b.addPath(polyPath([[x + 120, y], [x + 160, y - 50], [x + 200, y]]));
    ink(ctx, { path: b }, { color: pal.near, reg: [1.4, -.6], clip: wipeR([x - 80, y - 60, w + 100, h + 80], pb, 51), sheen: 1 });
    const pq = prog('q');
    if (pq > 0) {
      ink(ctx, { paint: c => { c.textAlign = 'left'; c.font = `700 ${F === 'h' ? 96 : 76}px ${FD}`; c.fillStyle = pal.sun; c.fillText('कमेंट करें', x + 36, y + (F === 'h' ? 100 : 78));
        c.fillStyle = paper; c.font = `600 ${F === 'h' ? 40 : 34}px ${FT}`; const ls = wrap(c, R.q, w - 72); ls.slice(0, 3).forEach((l, i) => c.fillText(l, x + 36, y + (F === 'h' ? 170 : 124) + i * (F === 'h' ? 54 : 44))); } },
        { color: paper, reg: [.8, .4], clip: wipeR([x, y, w, h], pq, 53) });
      rec('bub', 'कमेंट करें ' + R.q, [x + 30, y + 20, x + w - 30, y + (F === 'h' ? 300 : 160)]);
    }
  }
  const pf = prog('fol');
  if (pf > 0) {      // follow plate
    const x = t.x, y = t.fol, w = F === 'h' ? t.w : t.w, h = F === 'h' ? 150 : 110;
    ink(ctx, { path: rrect(x, y, w, h, h / 2) }, { color: pal.sun, reg: [1.2, .6], clip: wipeR([x - 20, y - 20, w + 40, h + 40], pf, 55), sheen: 1 });
    const dark = pickInk(pal.sun, [pal.near, '#000000'], 4.5);
    ink(ctx, { paint: c => { c.textAlign = 'center'; fitFont(c, 'फॉलो करें · Kathaverse', w - (F === 'h' ? 190 : 160), F === 'h' ? 92 : 70, 700, FD); c.fillText('फॉलो करें · Kathaverse', x + w / 2 + 40, y + h * .72);
      const bx = x + (F === 'h' ? 70 : 54), by = y + h / 2, bs = F === 'h' ? 1 : .8;    // a little bell
      c.beginPath(); c.moveTo(bx - 26 * bs, by + 18 * bs); c.quadraticCurveTo(bx - 24 * bs, by - 30 * bs, bx, by - 32 * bs); c.quadraticCurveTo(bx + 24 * bs, by - 30 * bs, bx + 26 * bs, by + 18 * bs); c.closePath(); c.fill(); c.fillRect(bx - 32 * bs, by + 16 * bs, 64 * bs, 8 * bs); c.beginPath(); c.arc(bx, by + 30 * bs, 8 * bs, 0, 7); c.fill(); } },
      { color: dark, reg: [.8, .4], clip: wipeR([x, y, w, h], prog('folt'), 57) });
    if (prog('folt') > 0) rec('fol', 'फॉलो करें · Kathaverse', [x + 100, y + 10, x + w - 20, y + h - 10]);
  }
  const pn = prog('nxtt');
  if (pn > 0) {
    const txt = `अगला वीडियो: ${R.next}  →`, col = pickInk(pal.sky2, [PAPER, pal.glow], 4.5);
    const x = F === 'h' ? t.x : t.x, y = F === 'h' ? t.nxt : t.fol - 40 + 0;
    if (F === 'h') { ink(ctx, { paint: c => { c.textAlign = 'left'; c.font = `600 46px ${FT}`; c.fillText(txt, x + 10, y + 50); } }, { color: col, reg: [.8, .4], clip: wipeR([x, y, t.w, 80], pn, 59) }); rec('nxt', txt, [x, y, x + t.w, y + 70]); }
    else { const yy = t.nxt; ink(ctx, { paint: c => { c.textAlign = 'center'; c.font = `600 44px ${FT}`; c.fillText(txt, W / 2, yy); } }, { color: col, reg: [.8, .4], clip: wipeR([0, yy - 60, W, 80], pn, 59) }); rec('nxt', txt, [100, yy - 44, W - 100, yy + 10]); }
  }
}// the logo bug: stamped in the corner at 1.8 s, on every print until the follow card
function bug(t) {
  const t0 = bt(0, 2.5); if (t < t0 || t >= TF - .3 || !LOGO) return;
  const { x, y, r } = L.bug, p = seg(t, t0, t0 + .25), sq = 1 + .25 * (1 - ss(seg(t, t0, t0 + .18)));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.save(); ctx.translate(x, y); ctx.scale(sq, sq);
  ctx.globalAlpha = .35; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(5, 7, r + 6, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = PAL.near; ctx.beginPath(); ctx.arc(0, 0, r + 6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.clip(); if (p < 1) { ctx.beginPath(); ctx.rect(-r, -r, 2 * r * p, 2 * r); ctx.clip(); }
  const s = r * 2 / .93; ctx.drawImage(LOGO, -s / 2, -s / 2, s, s); ctx.restore();
}
function subtitles(t, sc) {
  if (NOCAP) return;
  const cue = CUES.find(c => t >= c.t0 - .12 && t < c.t1); if (!cue) return;
  const near = sc === 4 ? '#0A0F18' : PAL.near, S = L.sub;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `500 ${S.fs}px ${FT}`;
  const lines = wrap(ctx, cue.text, S.w), lh = S.fs * 1.38, hgt = lines.length * lh + 40, y0 = H - S.bottom - hgt;
  const pb = seg(t, cue.t0 - .12, cue.t0 + .1), pt = seg(t, cue.t0, cue.t0 + .22);
  const prev = CUES[CUES.indexOf(cue) - 1], cont = prev && cue.t0 - prev.t1 < .5;
  ink(ctx, { path: rectPath(-20, y0, W + 40, hgt + (S.bottom ? 0 : 20)) }, { color: near, reg: [1, -.5], clip: cont || pb >= 1 ? null : wipeRegion([-20, y0 - 10, W + 40, hgt + 40], 'right', pb, 3, 40), sheen: 1 });
  ink(ctx, { paint: c => { c.font = `500 ${S.fs}px ${FT}`; c.textAlign = 'center'; lines.forEach((l, i) => c.fillText(l, W / 2, y0 + 20 + S.fs + i * lh)); } }, { color: pickInk(near, [PAPER], 4.5), reg: [.8, .4], clip: pt < 1 ? wipeRegion([0, y0, W, hgt], 'right', pt, 11, 30) : null });
}
// ---------------- setup / render ----------------
export function setup(canvas, o) {
  F = o.f === 'v' ? 'v' : 'h'; L = LAY[F]; W = L.W; H = L.H; canvas.width = W; canvas.height = H;
  R = o.content; ALL = o.all; LOGO = o.logo; LOGOF = o.logoFull; THUMB = !!o.thumb; CUES = o.cues || []; NOCAP = !!o.nocap;
  const [sky1, sky2, far, mid, near, sun, glow] = R.pal; PAL = { sky1, sky2, far, mid, near, sun, glow };
  ctx = canvas.getContext('2d'); T = makeTextures(PAPER, 14);
  PR = [dawnPrint(), wheelPrint(), uttarPrint(), festPrint(), followPrint()]; CAMK = CAMS();
  return { dur: DUR, ev: events(), size: [W, H] };
}
export function render(t) {
  TX.list = [];
  if (THUMB) return drawThumb();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  const sc = sceneAt(t), sw = SWEEPS.find(s => t >= s.t && t < s.t + s.d);
  if (sw) {
    const u = seg(t, sw.t, sw.t + sw.d), A = state(sw.from, t), Bs = state(sw.to, t);
    drawState(A);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clip(region(u, sw.ang, 61, [-500, -500, W + 1000, H + 1000], W / 2, H / 2)); drawState(Bs); ctx.restore();
    TX.list = [];
    ctx.setTransform(1, 0, 0, 1, 0, 0); const f = front(u, sw.ang, [-500, -500, W + 1000, H + 1000], W / 2, H / 2);
    squeegee(ctx, f.a, f.b, f.lead, { beads: [{ t0: 0, t1: .34, color: PAL.sky2 }, { t0: .34, t1: .67, color: PAL.mid }, { t0: .67, t1: 1, color: PAL.sun }], roll: u * 50, handle: .3, scale: 1.6, bead: 30 });
  } else drawState(state(sc, t));
  bug(t);
  subtitles(t, sc);
}
export function texts(t) { render(t); return TX.list.filter(x => x.x0 >= 0 && x.y0 >= 0 && x.x1 <= W && x.y1 <= H); }

function events() {
  const ev = [], E = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, ...o });
  PS.forEach((P, scene) => { for (const [k, [a, d]] of Object.entries(P)) {
    if (a < STARTS[scene] - .01) continue;
    if (/^r\d/.test(k) || /^c\d$/.test(k)) E(a, 'stamp', { scene, k });
    else if (['slab', 'sval', 'sfoot', 'q', 'folt', 'nxtt', 'ep', 'c12', 'dm', 'cq', 'c1700', 'c72', 'mk'].includes(k)) E(a, 'item', { scene, k, accent: k === 'sval' || k === 'folt' || k === 'mk' ? 1 : 0 });
    else if (['seal', 'header', 'plate', 'bub', 'fol'].includes(k)) E(a, 'plate', { scene, k, dur: d });
    else if (k !== 'nxt') E(a, 'pull', { scene, k, dur: d });
  } });
  for (let i = 0; i < 12; i++) E(bt(8.6) + i * B / 3, 'chime', { scene: 1, n: i });
  E(bt(0, 2.5), 'logo');
  for (const s of SWEEPS) E(s.t, 'sweep', { dur: s.d });
  E(SIL[0], 'silence', { dur: SIL[1] - SIL[0] });
  const sc = [[0, 'sky'], [TC, 'story'], [TD, 'uttar'], [TE, 'traits'], [TF, 'follow'], [DUR, 'end']];
  for (let i = 0; i < 5; i++) E(sc[i][0], 'scene', { name: sc[i][1], t1: sc[i + 1][0] });
  for (const c of CUES) E(c.vo, 'vo', { id: c.id, dur: c.dur });
  ev.sort((a, b) => a.t - b.t); return ev;
}

// ---------------- the thumbnail card (1.5 s after the intro; also the cover image) ----------------
function drawThumb() {
  const pal = PAL, v = F === 'v';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  paperSheet(ctx, T, -BL, -BL, W + 2 * BL, H + 2 * BL, .6);
  ink(ctx, { path: FULL() }, { color: pal.sky1, reg: [0, 0], sheen: 0 });
  ink(ctx, { path: bandSteps(-BL, W + 2 * BL, H * (v ? .30 : .2), H * (v ? .8 : .9), 7, 0) }, { color: pal.sky2, reg: [1.5, -1], sheen: 1, trap: 1 });
  const ex = v ? W / 2 : W * .74, ey = v ? H * .68 : H * .6, es = v ? 640 : 600;
  const rays = new Path2D(); for (let i = 0; i < 24; i++) { const a0 = i / 24 * Math.PI * 2, a1 = a0 + Math.PI / 48; rays.moveTo(ex, ey); rays.lineTo(ex + Math.cos(a0) * 2400, ey + Math.sin(a0) * 2400); rays.lineTo(ex + Math.cos(a1) * 2400, ey + Math.sin(a1) * 2400); rays.closePath(); }
  ink(ctx, { path: rays }, { color: pal.glow, reg: [1, 1], sheen: 0, alpha: .5 });
  ink(ctx, { path: circlePath(ex, ey, es * .42) }, { color: pal.sun, reg: [-1.5, 1], sheen: 1, trap: 1 });
  ink(ctx, { path: ringPath(ex, ey, es * .46, es * .49) }, { color: pal.sun, reg: [1.5, -1], sheen: 1 });
  ink(ctx, { path: emb('makara', ex, ey, es * .62) }, { color: pal.near, reg: [2, 1], sheen: 0 });
  ink(ctx, { path: ridgeFill(H * (v ? .9 : .88), 50, 17) }, { color: pal.near, reg: [1, -1], sheen: 1 });
  const kites = new Path2D(); (v ? [[.18, .5, 1.6], [.84, .44, 1.3], [.7, .86, 1.1]] : [[.5, .2, 1.6], [.95, .3, 1.2], [.58, .78, 1.1]]).forEach(([x, y, k]) => kites.addPath(kite(x * W, y * H, k)));
  ink(ctx, { path: kites }, { color: pal.sun, reg: [1, .6], sheen: 1 });
  const paper = PAPER, acc = pickInk(pal.near, [pal.sun, PAPER], 3);
  const tx = v ? W / 2 : 90, al = v ? 'center' : 'left', maxw = v ? W - 120 : W * .5;
  const y1 = v ? 330 : 230, y2 = v ? 560 : 470, l2 = '14–15 जनवरी ही क्यों?';
  ink(ctx, { paint: c => { c.textAlign = al; fitFont(c, 'मकर संक्रांति', maxw, v ? 140 : 150, 700, FD); c.fillText('मकर संक्रांति', tx, y1); } }, { color: pal.near, reg: [1, .5] });
  ctx.save(); const f2 = fitFont(ctx, l2, maxw - 60, v ? 120 : 130, 700, FD); const w2 = ctx.measureText(l2).width; ctx.restore();
  const b2x = v ? W / 2 - w2 / 2 - 34 : tx - 24, b2y = y2 - f2 * .95;
  ink(ctx, { path: rrect(b2x, b2y, w2 + 68, f2 * 1.28, 20) }, { color: pal.near, reg: [1, .6], sheen: 1 });
  ink(ctx, { paint: c => { c.textAlign = 'left'; fitFont(c, l2, maxw - 60, v ? 120 : 130, 700, FD); c.fillText(l2, b2x + 34, y2); } }, { color: pal.sun, reg: [-1, .6] });
  const q = 'सूरज का त्योहार';
  ctx.save(); const qf = fitFont(ctx, q, maxw - 40, v ? 84 : 80, 700, FD); const qw = ctx.measureText(q).width; ctx.restore();
  const y3 = v ? 760 : 680, bx = v ? W / 2 - qw / 2 - 40 : tx - 20, bw = qw + 80, bh = qf * 1.25, by = y3 - qf * .95;
  ink(ctx, { path: rrect(bx, by, bw, bh, 18) }, { color: pal.sun, reg: [1, .6], sheen: 1 });
  ink(ctx, { paint: c => { c.textAlign = 'left'; fitFont(c, q, maxw - 40, v ? 84 : 80, 700, FD); c.fillText(q, bx + 40, y3); } }, { color: pal.near, reg: [.6, .3] });
  const chip = 'Kathaverse · आसमान की कहानियाँ';
  ctx.save(); ctx.font = `600 38px ${FT}`; const cw = ctx.measureText(chip).width; ctx.restore();
  const cx0 = v ? W / 2 - cw / 2 : tx, cy0 = v ? H - 150 : 980;
  ink(ctx, { path: rrect(cx0 - 18, cy0 - 44, cw + 36, 60, 30) }, { color: pal.near, reg: [1, -.5], sheen: 1 });
  ink(ctx, { paint: c => { c.font = `600 38px ${FT}`; c.textAlign = 'left'; c.fillText(chip, cx0, cy0); } }, { color: pickInk(pal.near, [PAPER, pal.glow], 4.5), reg: [.6, .3] });
  inkFinish(ctx, T, -BL, -BL, W + 2 * BL, H + 2 * BL, .6, 1);
  if (LOGO) { const r = v ? 90 : 84, x = W - (v ? 130 : 120), y = v ? 150 : 120; ctx.save(); ctx.fillStyle = pal.near; ctx.beginPath(); ctx.arc(x, y, r + 8, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip(); ctx.drawImage(LOGO, x - r * 1.04, y - r * 1.04, r * 2.08, r * 2.08); ctx.restore(); }
}
