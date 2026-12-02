// Kshitija Chavan · a profile in Swiss motion graphics. Music only, no voice.
// System: a 12-column frame grid (6 in 9:16). Every element snaps on the beat (120 BPM) with the one ease.
// The exception: the orange square. It is the only element that moves linearly and leaves the grid (scene 4).
import { clamp, lerp, seg, E, snap, lin, steps, E8, E16, BEAT, BAR } from './ease.js';

export const DUR = 40;
const C = { page: '#EEECE6', ink: '#111111', grid: '#D9D7CF', cell: '#E2E0D9', mute: '#77766F', rule: '#111111', sig: '#FF5A00' };
const B = [0, 6, 12, 22, 32];                 // scene starts; each pan lands a quarter-beat... on the next beat
const PAN = .5;                                // pan lands at B[i] + .25 + ... (see pin)
const LABELS = ['01  opening', '02  origin', '03  path', '04  the plan', '05  contact'];

let g, W, H, F, M, CW, GU, NCOL, S;          // S: format-specific sizes
const fx = i => M + i * (CW + GU);
const fxr = i => fx(i) + CW;                  // right edge of column i

export function setup(cv, f) {
  F = f; [W, H] = F === 'v' ? [1080, 1920] : [1920, 1080];
  cv.width = W; cv.height = H; g = cv.getContext('2d');
  if (F === 'v') { M = 72; GU = 24; NCOL = 6; } else { M = 96; GU = 24; NCOL = 12; }
  CW = (W - 2 * M - (NCOL - 1) * GU) / NCOL;
  S = F === 'v'
    ? { note: 22, small: 32, big: 118, title: 104, num: 330, mid: 76, cap: 24, name: 176, top: 112 }
    : { note: 19, small: 32, big: 150, title: 112, num: 390, mid: 82, cap: 22, name: 236, top: 64 };
  build();
}

// ---------------------------------------------------------------- type
function font(w, s) { g.font = `${w} ${s}px Archivo`; g.letterSpacing = s >= 90 ? `${(-s * .022).toFixed(1)}px` : '0px'; }
const tw = s => g.measureText(s).width;
function reveal(s, x, y, size, p) {                // rises out of a clip rect from below the baseline
  if (p <= 0) return;
  g.save(); g.beginPath(); g.rect(x - 4, y - size * 1.0, tw(s) + size * .2 + 8, size * 1.28); g.clip();
  g.fillText(s, x, y + (1 - p) * size * 1.08); g.restore();
}
// a run of words, each word snapping in on its own sixteenth
function words(t, o) {
  if (t < o.t - E16) return;
  font(o.w, o.size); g.fillStyle = o.col || C.ink;
  let x = o.x;
  o.s.split(' ').forEach((wd, i) => { reveal(wd, x, o.y, o.size, snap(t, o.t + i * (o.step ?? E16), E16)); x += tw(wd + ' '); });
}
function rule(t, x, y, w, t0, d = E8, col = C.rule) {   // lines grow along their length, linearly
  const p = lin(t, t0, t0 + d); if (p <= 0) return;
  g.fillStyle = col; g.fillRect(x, y, w * p, F === 'v' ? 2 : 1.5);
}
// knife cut: a line crosses the block (linear), then the block collapses to its midline (precise ease)
function knife(t, tk, box, draw) {
  const [x, y, w, h] = box;
  if (t >= tk + 2 * E8) return;
  if (t < tk) { draw(); return; }
  const a = lin(t, tk, tk + E8), k = snap(t, tk + 2 * E8, E8);
  g.save(); g.beginPath(); g.rect(x - 20, y + h / 2 - (h / 2) * (1 - k), w + 40, h * (1 - k)); g.clip(); draw(); g.restore();
  if (k < .98) { g.fillStyle = C.ink; g.fillRect(x - 20, y + h / 2 - 1, (w + 40) * a, 2); }
}

// ---------------------------------------------------------------- content (per format)
let T = {};                  // all text runs and key positions, per scene
const ROLES = [              // months counted from Apr 2022 (m0); profile dates
  { co: 'Albatross Media', role: 'SEO Specialist', a: 0, b: 2 },
  { co: 'Media.net', role: 'Associate, Digital Marketing', a: 7, b: 28 },
  { co: 'Purple Seed Creative Solutions', role: 'Senior Performance Marketing Executive', a: 28, b: 33 },
  { co: 'Madison World', role: 'Planning Manager · Godrej Locks & Security, Zouk', a: 32, b: 52 },
  { co: 'Omnicom Media', role: 'Digital Planning Manager · L&T Finance', a: 51, b: 57, now: true },
];
const MONTHS = 57, YEARS = [[9, '2023'], [21, '2024'], [33, '2025'], [45, '2026']];
const PLAT = ['Google', 'Meta', 'LinkedIn', 'YouTube', 'DV360'], FUN = ['Reach', 'Engagement', 'Leads', 'Conversions'];
const PLAN = [[1, 1, 0, 1, 1], [0, 1, 1, 1, 0], [1, 1, 1, 0, 0], [1, 1, 0, 0, 1]];
const TGT = [3, 0];          // the cell the orange square lands on: Conversions × Google

// key times
const K = {
  dot: .5, gridA: 1.0, gridB: 2.25, small1: 2.25, big1: 3.5,
  num: 6.25, b1: 6.75, cut: 9.0, roll: 9.5, b2: 9.75,
  path: 12.5, row0: 13.0, rowStep: 1.5, nowGrow: [19.0, 21.0],
  plan: 22.5, cells: 23.25, kpi: 25.0, sq0: 26.25, fly: [26.75, 27.75], pause: [27.75, 28.25], land: 29.0, txt: 27.0,
  name: 32.5, info: 34.0, stop: 38.5,
};

function build() {
  const v = F === 'v';
  // scene 1
  T.a = v
    ? { dot: [fx(0), 560, 64], small: { s: 'good media planning is about', x: fx(0), y: 880, size: S.small, w: 500, col: C.mute, t: K.small1, step: BEAT / 2 },
        bigs: [{ s: 'more than', x: fx(0), y: 1040, size: S.big, w: 800, t: K.big1, step: BEAT }, { s: 'just numbers.', x: fx(0), y: 1170, size: S.big, w: 800, t: K.big1 + 2 * BEAT, step: BEAT }] }
    : { dot: [fx(0), 300, 64], small: { s: 'good media planning is about', x: fx(0), y: 530, size: S.small, w: 500, col: C.mute, t: K.small1, step: BEAT / 2 },
        bigs: [{ s: 'more than', x: fx(0) - 6, y: 710, size: S.big, w: 800, t: K.big1, step: BEAT }, { s: 'just numbers.', x: fx(0) - 6, y: 870, size: S.big, w: 800, t: K.big1 + 2 * BEAT, step: BEAT }] };
  // scene 2
  const bx = v ? fx(0) : fx(7), by = v ? 900 : 400;
  T.b = {
    num: v ? [fx(0) - 10, 760] : [fx(0) - 18, 840], sq: v ? [fxr(5) - 56, 330, 56] : [fx(7), 300, 48],
    one: [{ s: 'where it started', x: bx, y: by, size: S.small, w: 500, col: C.mute, t: K.b1 },
          { s: 'BSc Chemistry', x: bx, y: by + (v ? 96 : 100), size: S.mid, w: 700, t: K.b1 + BEAT, step: BEAT / 2 },
          { s: 'Mumbai University · 2013–2017', x: bx, y: by + (v ? 168 : 176), size: S.cap, w: 500, t: K.b1 + 2.5 * BEAT }],
    two: [{ s: 'then, a switch', x: bx, y: by, size: S.small, w: 500, col: C.mute, t: K.b2 },
          { s: 'Digital Communication', x: bx, y: by + (v ? 96 : 100), size: S.mid * (v ? .82 : .78), w: 700, t: K.b2 + BEAT / 2, step: BEAT / 2 },
          { s: '& Media', x: bx, y: by + (v ? 174 : 176), size: S.mid * (v ? .82 : .78), w: 700, t: K.b2 + 1.5 * BEAT },
          { s: 'Diploma · IIDE, Indian Institute of Digital Education · 2021', x: bx, y: by + (v ? 240 : 250), size: v ? 21 : S.cap, w: 500, t: K.b2 + 2.5 * BEAT, step: E16 / 2 }],
    ruleY1: by + (v ? 128 : 136), ruleY2: by + (v ? 204 : 210), rw: v ? W - 2 * M : fxr(11) - fx(7),
    box1: [bx, by - 50, v ? W - 2 * M : fxr(11) - fx(7), v ? 240 : 250],
    cap: { s: 'chemistry → media: analytical thinking, applied', x: fx(0), y: v ? 1690 : 990, size: S.cap, w: 500, col: C.mute, t: K.b1 + 3 * BEAT },
  };
  // scene 3
  T.c = v
    ? { title: { s: 'the path', x: fx(0) - 4, y: 340, size: S.title, w: 800, t: K.path }, sub: { s: '1 module = 1 month · April 2022 → today', x: fx(0), y: 400, size: S.cap, w: 500, col: C.mute, t: K.path + BEAT },
        x0: fx(0), x1: fxr(5), yTick: 480, rows: ROLES.map((r, i) => ({ y: 580 + i * 212, lab: 0 })), stacked: true }
    : { title: { s: 'the path', x: fx(0) - 4, y: 220, size: S.title, w: 800, t: K.path }, sub: { s: '1 module = 1 month · April 2022 → today', x: fx(4), y: 214, size: S.cap, w: 500, col: C.mute, t: K.path + BEAT },
        x0: fx(4), x1: fxr(11), yTick: 330, rows: ROLES.map((r, i) => ({ y: 400 + i * 118 })), stacked: false };
  T.c.cap = { s: 'SEO → performance marketing → media planning & strategy', x: fx(0), y: v ? 1690 : 1000, size: S.cap, w: 500, col: C.mute, t: K.row0 + 4 * K.rowStep + BEAT };
  // scene 4
  if (v) {
    const x0 = fx(0), gw = 14, cw = (W - 2 * M - 4 * gw) / 5, ch = 116;
    T.d = { title: { s: 'the media plan', x: fx(0) - 4, y: 340, size: S.title * .9, w: 800, t: K.plan }, sub: { s: 'platforms × funnel', x: fx(0), y: 400, size: S.cap, w: 500, col: C.mute, t: K.plan + BEAT },
      cx: c => x0 + c * (cw + gw), cy: r => 560 + r * 176, cw, ch, headY: 500, rowLab: r => [x0, 560 + r * 176 - 14], stacked: true,
      kpi: { s: 'optimised for CPL · CTR · ROAS · conversions', x: fx(0), y: 1690, size: S.cap, w: 500, col: C.mute, t: K.kpi },
      small: { s: 'not just numbers —', x: fx(0), y: 1390, size: S.small, w: 500, col: C.mute, t: K.txt },
      big: [{ s: 'why they matter,', x: fx(0), y: 1480, size: 70, w: 700, t: K.pause[0], step: BEAT / 2 }, { s: 'and what we do next.', x: fx(0), y: 1560, size: 70, w: 700, t: K.land + BEAT / 2, step: BEAT / 2 }],
      sqStart: [fx(0), 1250], sqMid: [560, 1210], sqS: 60 };
  } else {
    const x0 = fx(3), gw = 12, cw = (fxr(11) - x0 - 4 * gw) / 5, ch = 92;
    T.d = { title: { s: 'the media plan', x: fx(0) - 4, y: 220, size: S.title, w: 800, t: K.plan }, sub: { s: 'platforms × funnel', x: fx(8), y: 196, size: S.cap, w: 500, col: C.mute, t: K.plan + BEAT },
      cx: c => x0 + c * (cw + gw), cy: r => 380 + r * (ch + 12), cw, ch, headY: 356, rowLab: r => [fx(0), 380 + r * (ch + 12) + ch * .62], stacked: false,
      kpi: { s: 'optimised for CPL · CTR · ROAS · conversions', x: fx(8), y: 254, size: S.cap, w: 500, col: C.mute, t: K.kpi },
      small: { s: 'not just numbers —', x: fx(0), y: 905, size: S.small, w: 500, col: C.mute, t: K.txt },
      big: [{ s: 'why they matter,', x: fx(0), y: 990, size: 72, w: 700, t: K.pause[0], step: BEAT / 2 }, { s: 'and what we do next.', x: fx(5) + 40, y: 990, size: 72, w: 700, t: K.land + BEAT / 2, step: BEAT / 2 }],
      sqStart: [fx(0), 830], sqMid: [1010, 838], sqS: 56 };
  }
  // scene 5
  T.e = v
    ? { n1: [fx(0) - 8, 720], n2: [fx(0) - 8, 900], ruleY: 990,
        info: [[fx(0), 1060, 'Digital Planning Manager', 'Omnicom Media · Mumbai'], [fx(0), 1180, 'media planning · performance marketing', 'programmatic & DV360 · analytics'], [fx(0), 1300, 'linkedin.com/in/kshitijavchavan', 'open to conversations']] }
    : { n1: [fx(0) - 12, 500], n2: [fx(0) - 12, 730], ruleY: 820,
        info: [[fx(0), 880, 'Digital Planning Manager', 'Omnicom Media · Mumbai'], [fx(4), 880, 'media planning · performance marketing', 'programmatic & DV360 · analytics'], [fx(8), 880, 'linkedin.com/in/kshitijavchavan', 'open to conversations']] };
}

// ---------------------------------------------------------------- scenes
function sceneA(t) {
  const [x, y, s] = T.a.dot, p = snap(t, K.dot, E8);
  if (p > 0) { g.save(); g.beginPath(); g.rect(x, y, s, s); g.clip(); g.fillStyle = C.sig; g.fillRect(x, y + (1 - p) * s, s, s); g.restore(); }
  words(t, T.a.small); T.a.bigs.forEach(b => words(t, b));
}
function numeral(t) {
  const [x, y] = T.b.num, s = S.num;
  font(800, s); g.fillStyle = C.ink;
  const climb = steps(t, K.num - E8, K.num + 3 * E8, 4);
  g.save(); g.beginPath(); g.rect(x - 20, y - s * .76, tw('2013') + 60, s * .78); g.clip();
  const r = snap(t, K.roll + BEAT / 2, BEAT / 2);    // the last two digits roll up: 13 → 21
  const lead = tw('20');
  g.fillText('20', x, y + (1 - climb) * s * .8);
  g.fillText('13', x + lead, y + (1 - climb) * s * .8 - r * s * .8);
  if (r > 0) g.fillText('21', x + lead, y + (1 - r) * s * .8);
  g.restore();
}
function sceneB(t) {
  numeral(t);
  const [qx, qy, qs] = T.b.sq, p = snap(t, K.b1, E8);
  if (p > 0) { g.fillStyle = C.sig; g.fillRect(qx, qy, qs * p, qs); }
  knife(t, K.cut, T.b.box1, () => { T.b.one.forEach(o => words(t, o)); rule(t, T.b.box1[0], T.b.ruleY1, T.b.rw, K.b1 + 2 * BEAT, BEAT / 2); });
  if (t > K.b2 - E16) { T.b.two.forEach(o => words(t, o)); rule(t, T.b.box1[0], T.b.ruleY2, T.b.rw, K.b2 + 2 * BEAT, BEAT / 2); }
  rule(t, fx(0), T.b.cap.y - (F === 'v' ? 44 : 38), W - 2 * M, T.b.cap.t - E8, BEAT); words(t, T.b.cap);
}
function sceneC(t) {
  const c = T.c, v = c.stacked, ppm = (c.x1 - c.x0) / MONTHS, X = m => c.x0 + m * ppm;
  words(t, c.title); words(t, c.sub);
  const top = c.yTick + 12, bot = c.rows[4].y + (v ? 110 : 40);
  YEARS.forEach(([m, y], i) => {           // year ticks: thin lines drawn down, labels snap in
    const p = lin(t, K.row0 - BEAT + i * E16, K.row0 + i * E16); if (p <= 0) return;
    g.fillStyle = C.grid; g.fillRect(X(m), top, 1.5, (bot - top) * p);
    words(t, { s: y, x: X(m) + 6, y: c.yTick, size: S.note, w: 500, col: C.mute, t: K.row0 - BEAT + i * E16 });
  });
  ROLES.forEach((r, i) => {
    const t0 = K.row0 + i * K.rowStep, y = c.rows[i].y;
    const ly = v ? y : y - 2, ry = v ? y + 32 : y + 26, barY = v ? y + 52 : y - 15, bh = v ? 26 : 30;
    words(t, { s: r.co, x: v ? fx(0) : fx(0), y: ly, size: v ? 32 : 28, w: 700, t: t0 });
    words(t, { s: r.role, x: fx(0), y: ry, size: v ? 21 : 19, w: 400, col: C.mute, t: t0 + E8, step: E16 / 2 });
    const d = r.now ? K.nowGrow[1] - t0 : Math.max(.25, (r.b - r.a) / 20);
    const p = lin(t, t0, t0 + d); if (p <= 0) return;
    g.fillStyle = r.now ? C.sig : C.ink;
    g.fillRect(X(r.a), barY, (X(r.b) - X(r.a)) * p + .5, bh);
    if (r.now && p > .3) words(t, { s: 'now →', x: Math.min(X(r.a) + (X(r.b) - X(r.a)) * p + 10, W - M - 70), y: barY - 10, size: S.note, w: 600, t: t0 + .6 });
  });
  rule(t, fx(0), c.cap.y - (F === 'v' ? 44 : 38), W - 2 * M, c.cap.t - E8, BEAT); words(t, c.cap);
}
function sqPos(t) {                       // the exception: linear, unsnapped, pauses mid-flight
  const d = T.d, [tx, ty] = [d.cx(TGT[1]), d.cy(TGT[0])];
  const end = [tx + (d.cw - d.sqS) / 2, ty + (d.ch - d.sqS) / 2];
  if (t < K.fly[1]) return lerp2(d.sqStart, d.sqMid, lin(t, K.fly[0], K.fly[1]));
  if (t < K.pause[1]) return d.sqMid;
  return lerp2(d.sqMid, end, lin(t, K.pause[1], K.land - E8));
}
const lerp2 = (a, b, p) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p)];
function sceneD(t) {
  const d = T.d;
  words(t, d.title); words(t, d.sub);
  PLAT.forEach((pl, c) => words(t, { s: pl, x: d.cx(c), y: d.headY, size: F === 'v' ? 21 : 22, w: 600, t: K.cells - BEAT + c * E16 }));
  FUN.forEach((fn, r) => { const [x, y] = d.rowLab(r); words(t, { s: fn, x, y, size: F === 'v' ? 22 : 30, w: F === 'v' ? 600 : 700, col: F === 'v' ? C.mute : C.ink, t: K.cells - BEAT / 2 + r * E16 }); });
  const land = snap(t, K.land, E8);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
    const x = d.cx(c), y = d.cy(r), te = K.cells - BEAT + (r + c) * E16;
    const pe = snap(t, te, E8); if (pe <= 0) continue;
    g.fillStyle = C.cell; g.fillRect(x, y, d.cw * pe, d.ch);
    if (PLAN[r][c]) { const pf = snap(t, K.cells + (r + c) * E16, E8); if (pf > 0) { g.fillStyle = C.ink; g.fillRect(x, y, d.cw * pf, d.ch); } }
    if (r === TGT[0] && c === TGT[1] && land > 0) {             // the landing: the cell becomes the signal
      g.fillStyle = C.sig; const hh = d.ch * land; g.fillRect(x, y + (d.ch - hh) / 2, d.cw, hh);
    }
  }
  rule(t, d.kpi.x, d.kpi.y - 30, F === 'v' ? W - 2 * M : fxr(11) - d.kpi.x, d.kpi.t - E8, BEAT / 2); words(t, d.kpi);
  // the orange square
  if (t >= K.sq0 && t < K.land) {
    const a = snap(t, K.sq0 + E8, E8), [x, y] = sqPos(t), s = d.sqS;
    g.fillStyle = C.sig; g.fillRect(x, y + s * (1 - a), s, s * a);
    if (t > K.fly[0]) {
      const off = t < K.land - E8;
      font(500, S.note); g.fillStyle = C.mute;
      const ro = `x ${String(Math.round(x)).padStart(4, '0')} · y ${String(Math.round(y)).padStart(4, '0')} — ${off ? 'off grid' : 'on grid'}`;
      g.fillText(ro, Math.min(x + s + 14, W - M - tw(ro)), y + S.note);
    }
  }
  words(t, d.small); d.big.forEach(b => words(t, b));
}
function sceneE(t) {
  const e = T.e;
  words(t, { s: 'Kshitija', x: e.n1[0], y: e.n1[1], size: S.name, w: 800, t: K.name });
  words(t, { s: 'Chavan', x: e.n2[0], y: e.n2[1], size: S.name, w: 800, t: K.name + BEAT });
  font(800, S.name); const nx = e.n2[0] + tw('Chavan') + S.name * .06, ds = S.name * .2;
  const p = snap(t, K.name + 2 * BEAT, E8);        // the square comes home as the full stop
  if (p > 0) { g.save(); g.beginPath(); g.rect(nx, e.n2[1] - ds, ds, ds); g.clip(); g.fillStyle = C.sig; g.fillRect(nx, e.n2[1] - ds - (1 - p) * ds, ds, ds); g.restore(); }
  rule(t, fx(0), e.ruleY, W - 2 * M, K.info - E8, BEAT);
  e.info.forEach(([x, y, a, b], i) => {
    words(t, { s: a, x, y, size: F === 'v' ? 30 : 26, w: 700, t: K.info + i * BEAT });
    words(t, { s: b, x, y: y + (F === 'v' ? 40 : 36), size: F === 'v' ? 24 : 21, w: 400, col: C.mute, t: K.info + i * BEAT + E8 });
  });
}
const SCENES = [sceneA, sceneB, sceneC, sceneD, sceneE];

// ---------------------------------------------------------------- frame furniture
function grid(t) {          // column lines grow from the square's row, ordered by distance from column 0
  const y0 = T.a.dot[1] + 32;
  for (let i = 0; i <= NCOL; i++) for (const side of [0, 1]) {
    const x = i < NCOL ? fx(i) : fxr(NCOL - 1), t0 = K.gridA + i * E16 * (F === 'v' ? 2 : 1);
    const p = lin(t, t0, t0 + BEAT); if (p <= 0) continue;
    g.fillStyle = C.grid;
    if (side === 0) g.fillRect(x, y0 - y0 * p, 1, y0 * p); else g.fillRect(x, y0, 1, (H - y0) * p);
    if (i > 0 && i < NCOL) { const xr = fx(i) - GU; if (side === 0) g.fillRect(xr, y0 - y0 * p, 1, y0 * p); else g.fillRect(xr, y0, 1, (H - y0) * p); }
  }
}
function topRow(t) {
  const y = S.top;
  rule(t, fx(0), y + 14, W - 2 * M, .75, BEAT);
  words(t, { s: 'Kshitija Chavan — profile', x: fx(0), y, size: S.note, w: 600, t: 1.0 });
  const lx = F === 'v' ? fx(4) : fx(9);
  LABELS.forEach((lab, i) => {
    const t0 = i === 0 ? 1.0 : B[i] + .25, t1 = i < 4 ? B[i + 1] + .25 : 99;
    if (t < t0 - E16 || t > t1) return;
    const q = snap(t, t1, E8), p = snap(t, t0 + E16, E16); if (q >= 1) return;
    font(500, S.note); g.fillStyle = C.mute;
    g.save(); g.beginPath(); g.rect(lx - 4, y - S.note * 1.1, 400, S.note * 1.4); g.clip(); g.fillText(lab, lx, y + (1 - p) * S.note * 1.2 - q * S.note * 1.2); g.restore();
  });
}

export function render(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = C.page; g.fillRect(0, 0, W, H);
  grid(t);
  for (let i = 0; i < 5; i++) {         // hard pan by one page per scene
    const pin = i === 0 ? 1 : snap(t, B[i] + .25, PAN), pout = i === 4 ? 0 : snap(t, B[i + 1] + .25, PAN);
    if (pin <= 0 || pout >= 1) continue;
    g.save(); g.translate(W * (1 - pin) - W * pout, 0); SCENES[i](t); g.restore();
  }
  topRow(t);
}

// ---------------------------------------------------------------- sound events (shared timeline)
export function events() {
  const ev = [], A = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, ...o });
  const run = (o, big) => o.s.split(' ').forEach((_, i) => A(o.t + i * (o.step ?? E16), big ? 'clackbig' : 'clack'));
  A(K.dot, 'block'); for (let i = 0; i <= NCOL; i += 2) A(K.gridA + i * E16, 'rule');
  run(T.a.small); T.a.bigs.forEach(b => run(b, true));
  for (let i = 1; i < 5; i++) A(B[i] + .25 - PAN, 'slide');
  for (let k = 0; k < 4; k++) A(K.num - E8 + k * E8, 'thunk');
  A(K.b1, 'block'); T.b.one.forEach((o, i) => run(o, i === 1)); A(K.cut, 'knife'); A(K.roll + BEAT / 2, 'thunk'); T.b.two.forEach((o, i) => run(o, i === 1 || i === 2));
  run(T.c.title, true); ROLES.forEach((r, i) => { const t0 = K.row0 + i * K.rowStep; A(t0, 'clack'); A(t0, 'pen', { dur: r.now ? K.nowGrow[1] - t0 : Math.max(.25, (r.b - r.a) / 20) }); });
  run(T.d.title, true); for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) if (PLAN[r][c]) A(K.cells + (r + c) * E16, 'snap', { n: r + c });
  A(K.sq0 + E8, 'block'); A(K.fly[0], 'glide', { t1: K.land - E8 }); A(K.land, 'land'); run(T.d.small); T.d.big.forEach(b => run(b, true));
  A(K.name, 'clackbig'); A(K.name + BEAT, 'clackbig'); A(K.name + 2 * BEAT, 'land'); T.e.info.forEach((_, i) => A(K.info + i * BEAT, 'clack'));
  A(K.stop, 'stop');
  return ev.sort((a, b) => a.t - b.t);
}
