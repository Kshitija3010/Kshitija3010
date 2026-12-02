// Kshitija Chavan · a profile in Swiss motion graphics. Music only, no voice. 53 s, 120 BPM.
// System: a 12-column frame grid (6 in 9:16). Every element snaps on the beat with the one ease.
// The exception: the orange square. It is the only thing that is ever orange, and in scene 5 the only thing that moves
// linearly and leaves the grid, landing as the award.
import { lerp, snap, lin, steps, E8, E16, BEAT } from './ease.js';

export const DUR = 81;
const C = { page: '#EEECE6', ink: '#111111', grid: '#D9D7CF', cell: '#E2E0D9', mute: '#77766F', rule: '#111111', sig: '#FF5A00', paper: '#F7F6F2' };
const B = [0, 6, 11.5, 16.5, 24, 31.5, 38.5, 43.5, 49.5, 72.5];        // scene starts; each hard pan lands on B[i] + .25
const PAN = .5;
const LABELS = ['01  opening', '02  origin', '03  topper', '04  path', '05  proof', '06  award', '07  certified', '08  full circle', '09  in their words', '10  contact'];

let g, W, H, F, M, CW, GU, NCOL, S;
const fx = i => M + i * (CW + GU);
const fxr = i => fx(i) + CW;
const V = () => F === 'v';

export function setup(cv, f) {
  F = f; [W, H] = F === 'v' ? [1080, 1920] : [1920, 1080];
  cv.width = W; cv.height = H; g = cv.getContext('2d');
  if (F === 'v') { M = 72; GU = 24; NCOL = 6; } else { M = 96; GU = 24; NCOL = 12; }
  CW = (W - 2 * M - (NCOL - 1) * GU) / NCOL;
  S = F === 'v'
    ? { note: 22, small: 32, big: 118, title: 104, num: 330, stat: 210, mid: 76, cap: 24, name: 170, top: 112 }
    : { note: 19, small: 32, big: 150, title: 112, num: 390, stat: 270, mid: 82, cap: 22, name: 210, top: 64 };
  build();
}

// ---------------------------------------------------------------- type
function font(w, s) { g.font = `${w} ${s}px Archivo`; g.letterSpacing = s >= 90 ? `${(-s * .022).toFixed(1)}px` : '0px'; }
const tw = s => g.measureText(s).width;
function reveal(s, x, y, size, p) {
  if (p <= 0) return;
  g.save(); g.beginPath(); g.rect(x - 4, y - size * 1.0, tw(s) + size * .2 + 8, size * 1.28); g.clip();
  g.fillText(s, x, y + (1 - p) * size * 1.08); g.restore();
}
function words(t, o) {                         // each word snaps in on its own sixteenth
  if (t < o.t - E16) return;
  font(o.w, o.size); g.fillStyle = o.col || C.ink;
  let x = o.x;
  o.s.split(' ').forEach((wd, i) => { reveal(wd, x, o.y, o.size, snap(t, o.t + i * (o.step ?? E16), E16)); x += tw(wd + ' '); });
}
function rule(t, x, y, w, t0, d = E8, col = C.rule) {
  const p = lin(t, t0, t0 + d); if (p <= 0) return;
  g.fillStyle = col; g.fillRect(x, y, w * p, V() ? 2 : 1.5);
}
function knife(t, tk, box, draw) {             // a line crosses, then the block collapses to its midline
  const [x, y, w, h] = box;
  if (t >= tk + 2 * E8) return;
  if (t < tk) { draw(); return; }
  const a = lin(t, tk, tk + E8), k = snap(t, tk + 2 * E8, E8);
  g.save(); g.beginPath(); g.rect(x - 20, y + h / 2 - (h / 2) * (1 - k), w + 40, h * (1 - k)); g.clip(); draw(); g.restore();
  if (k < .98) { g.fillStyle = C.ink; g.fillRect(x - 20, y + h / 2 - 1, (w + 40) * a, 2); }
}
function climb(t, s, x, y, size, t0, w = 800, col = C.ink) {   // a big numeral climbs in, one module at a time
  font(w, size); g.fillStyle = col;
  const p = steps(t, t0 - E8, t0 + 3 * E8, 4); if (p <= 0) return;
  g.save(); g.beginPath(); g.rect(x - 20, y - size * .78, tw(s) + 60, size * .82); g.clip();
  g.fillText(s, x, y + (1 - p) * size * .8); g.restore();
}

// ---------------------------------------------------------------- facts (from the LinkedIn profile)
const ROLES = [              // months counted from Apr 2022 (m0)
  { co: 'Albatross Media', role: 'SEO Specialist', a: 0, b: 2 },
  { co: 'Media.net', role: 'Associate, Digital Marketing', a: 7, b: 28 },
  { co: 'Purple Seed Creative Solutions', role: 'Senior Performance Marketing Executive', a: 28, b: 33 },
  { co: 'Madison World', role: 'Planning Manager · Godrej Locks & Security, Zouk', a: 32, b: 52 },
  { co: 'Omnicom Media', role: 'Digital Planning Manager · L&T Finance', a: 51, b: 57, now: true },
];
const MONTHS = 57, YEARS = [[9, '2023'], [21, '2024'], [33, '2025'], [45, '2026']];
const STATS = [              // Godrej Locks · premium digital audio, 27 days
  { s: '9.68M', a: 'impressions', b: '100% of planned delivery' },
  { s: '3.2M', a: 'unique users reached', b: 'across metro markets' },
  { s: '88.75%', a: 'listen-through rate', b: 'above the 85–95% benchmark for 30-second audio' },
];
const CERTS = [
  ['Google Ads · Search', 'Google · 2022'], ['Google Ads · Display', 'Google · 2022'], ['Google Ads · Video', 'Google · 2022'],
  ['Google Ads · Measurement', 'Google · 2022'], ['Fundamentals of Digital Marketing', 'Google · 2022'], ['Amazon Ads Foundations', 'Amazon · 2025'],
  ['Content Marketing', 'HubSpot Academy · 2022'], ['Search Engine Optimization', 'eMarketing Institute · 2022'], ['Search Engine Marketing', 'eMarketing Institute · 2022'],
  ['Email Marketing', 'eMarketing Institute · 2022'], ['Digital Marketing Fundamentals', 'IIDE · 2021'],
];

const K = {
  dot: .5, gridA: 1.0, small1: 2.25, big1: 3.5,
  num: 7.25, b1: 7.75, cut: 8.75, roll: 9.0, b2: 9.25,
  top: 12.25, topSq: 13.0, top1: 13.5, top2: 14.25, topCap: 15.0,
  path: 17.0, row0: 17.75, rowStep: 1.1, nowGrow: [22.15, 23.5],
  proof: 24.5, st: [25.0, 26.75, 28.5], stCut: [26.25, 28.0], cells: 28.75,
  award: 32.0, lift: 32.5, sub: 33.25, sq0: 33.75, fly: [34.25, 35.0], pause: [35.0, 35.5], land: 36.25,
  certs: 39.0, tiles: 39.25, certCap: 41.75,
  circ: 44.0, then: 44.5, line: [45.0, 46.0], now: 46.0, quote: 47.25,
  recs: 50.0, rec0: 50.75, recStep: 3.25, wall: 70.5,
  name: 73.0, info: 74.5, stop: 79.5,
};

let T = {};
function build() {
  const v = V();
  T.a = v
    ? { dot: [fx(0), 560, 64], small: { s: 'good media planning is about', x: fx(0), y: 880, size: S.small, w: 500, col: C.mute, t: K.small1, step: BEAT / 2 },
        bigs: [{ s: 'more than', x: fx(0), y: 1040, size: S.big, w: 800, t: K.big1, step: BEAT }, { s: 'just numbers.', x: fx(0), y: 1170, size: S.big, w: 800, t: K.big1 + 2 * BEAT, step: BEAT }] }
    : { dot: [fx(0), 300, 64], small: { s: 'good media planning is about', x: fx(0), y: 530, size: S.small, w: 500, col: C.mute, t: K.small1, step: BEAT / 2 },
        bigs: [{ s: 'more than', x: fx(0) - 6, y: 710, size: S.big, w: 800, t: K.big1, step: BEAT }, { s: 'just numbers.', x: fx(0) - 6, y: 870, size: S.big, w: 800, t: K.big1 + 2 * BEAT, step: BEAT }] };
  const bx = v ? fx(0) : fx(7), by = v ? 880 : 360, bw = v ? W - 2 * M : fxr(11) - fx(7);
  T.b = {
    num: v ? [fx(0) - 10, 740] : [fx(0) - 18, 820], sq: v ? [fxr(5) - 56, 330, 56] : [fx(7), 260, 48],
    one: [{ s: 'where it started', x: bx, y: by, size: S.small, w: 500, col: C.mute, t: K.b1 },
          { s: 'BSc Chemistry', x: bx, y: by + 96, size: S.mid, w: 700, t: K.b1 + BEAT, step: BEAT / 2 },
          { s: 'Mumbai University · 2013–2017', x: bx, y: by + 170, size: S.cap, w: 500, t: K.b1 + 2.5 * BEAT }],
    two: [{ s: 'then, a switch', x: bx, y: by, size: S.small, w: 500, col: C.mute, t: K.b2 },
          { s: 'Digital Communication', x: bx, y: by + 96, size: S.mid * (v ? .82 : .78), w: 700, t: K.b2 + BEAT / 2, step: BEAT / 2 },
          { s: '& Media', x: bx, y: by + 172, size: S.mid * (v ? .82 : .78), w: 700, t: K.b2 + 1.5 * BEAT },
          { s: 'Diploma · IIDE, Indian Institute of Digital Education · 2021', x: bx, y: by + 240, size: v ? 21 : S.cap, w: 500, t: K.b2 + 2.5 * BEAT, step: E16 / 2 }],
    ruleY1: by + 126, ruleY2: by + 200, bw, box1: [bx, by - 50, bw, 240],
    cap: { s: 'chemistry → media: analytical thinking, applied', x: fx(0), y: v ? 1690 : 1000, size: S.cap, w: 500, col: C.mute, t: K.b1 + 3 * BEAT },
  };
  T.c = v
    ? { title: { s: 'the path', x: fx(0) - 4, y: 340, size: S.title, w: 800, t: K.path }, sub: { s: '1 module = 1 month · April 2022 → today', x: fx(0), y: 400, size: S.cap, w: 500, col: C.mute, t: K.path + BEAT },
        x0: fx(0), x1: fxr(5), yTick: 480, rows: ROLES.map((r, i) => ({ y: 580 + i * 212 })), stacked: true }
    : { title: { s: 'the path', x: fx(0) - 4, y: 220, size: S.title, w: 800, t: K.path }, sub: { s: '1 module = 1 month · April 2022 → today', x: fx(4), y: 214, size: S.cap, w: 500, col: C.mute, t: K.path + BEAT },
        x0: fx(4), x1: fxr(11), yTick: 330, rows: ROLES.map((r, i) => ({ y: 400 + i * 118 })), stacked: false };
  T.c.cap = { s: 'SEO → performance marketing → media planning & strategy', x: fx(0), y: v ? 1690 : 1000, size: S.cap, w: 500, col: C.mute, t: K.row0 + 4 * K.rowStep + BEAT };
  // scene 4: proof
  T.d = v
    ? { title: { s: 'proof', x: fx(0) - 4, y: 340, size: S.title, w: 800, t: K.proof }, sub: { s: 'Godrej Locks · premium digital audio · 27 days', x: fx(0), y: 400, size: S.cap, w: 500, col: C.mute, t: K.proof + BEAT },
        num: [fx(0) - 8, 700], la: [fx(0), 770], lb: [fx(0), 810], grid: [fx(0), 880, 700, 7] }
    : { title: { s: 'proof', x: fx(0) - 4, y: 220, size: S.title, w: 800, t: K.proof }, sub: { s: 'Godrej Locks · premium digital audio · 27 days', x: fx(4), y: 214, size: S.cap, w: 500, col: C.mute, t: K.proof + BEAT },
        num: [fx(0) - 10, 600], la: [fx(0), 680], lb: [fx(0), 716], grid: [fx(7), 300, 600, 7] };
  T.d.cap = { s: 'YouTube Music · JioSaavn · Spotify · India’s top 10 cities · 1.11× LTR uplift · 10,160 clicks', x: fx(0), y: v ? 1690 : 1000, size: v ? 20 : S.cap, w: 500, col: C.mute, t: K.cells + BEAT, step: E16 / 2 };
  // scene 5: award
  T.e = v
    ? { title: { s: 'the award', x: fx(0) - 4, y: 340, size: S.title, w: 800, t: K.award }, sub: { s: 'Godrej Security Solutions × Truecaller', x: fx(0), y: 400, size: S.cap, w: 500, col: C.mute, t: K.award + BEAT },
        num: [fx(0) - 8, 680], la: [fx(0), 750], stats: [fx(0), 810], plate: [fx(0), 1000, W - 2 * M, 470], sqStart: [fx(0), 870], sqMid: [640, 920], sqS: 64 }
    : { title: { s: 'the award', x: fx(0) - 4, y: 220, size: S.title, w: 800, t: K.award }, sub: { s: 'Godrej Security Solutions × Truecaller', x: fx(4), y: 214, size: S.cap, w: 500, col: C.mute, t: K.award + BEAT },
        num: [fx(0) - 10, 600], la: [fx(0), 680], stats: [fx(0), 730], plate: [fx(7), 300, fxr(11) - fx(7), 620], sqStart: [fx(0), 820], sqMid: [880, 860], sqS: 60 };
  // scene 6: certifications
  T.f = v
    ? { title: { s: '11 certifications', x: fx(0) - 4, y: 340, size: S.title * .86, w: 800, t: K.certs }, cols: 2, x0: fx(0), y0: 470, w: (W - 2 * M - 16) / 2, h: 150, gap: 16 }
    : { title: { s: '11 certifications', x: fx(0) - 4, y: 220, size: S.title, w: 800, t: K.certs }, cols: 4, x0: fx(0), y0: 290, w: (W - 2 * M - 3 * 16) / 4, h: 170, gap: 16 };
  T.f.cap = [{ s: 'plus LinkedIn skill assessments passed: Google Ads, SEO', x: fx(0), y: v ? 1690 : 1000, size: v ? 22 : S.cap, w: 500, col: C.mute, t: K.certCap, step: E16 / 2 }];
  // scene 3: topper
  T.t = v
    ? { word: [fx(0) - 8, 760], size: 236, sq: [fx(0), 420, 72], rows: [[980, '01', 'Post Graduation Programme', 'in Digital Marketing · IIDE', K.top1], [1200, '02', 'CRM & Marketing Automation', 'IIDE · certificate of achievement · Nov 2022', K.top2]],
        cap: { s: '“In it to win it.” — written on the graduation cap', x: fx(0), y: 1690, size: 22, w: 500, col: C.mute, t: K.topCap, step: E16 / 2 } }
    : { word: [fx(0) - 14, 560], size: 330, sq: [fx(0), 150, 64], rows: [[700, '01', 'Post Graduation Programme in Digital Marketing', 'IIDE · topper', K.top1], [840, '02', 'CRM & Marketing Automation', 'IIDE · certificate of achievement · Nov 2022', K.top2]],
        cap: { s: '“In it to win it.” — written on the graduation cap', x: fx(0), y: 1000, size: S.cap, w: 500, col: C.mute, t: K.topCap, step: E16 / 2 } };
  // scene 8: full circle
  T.h = v
    ? { title: { s: 'full circle', x: fx(0) - 4, y: 340, size: S.title, w: 800, t: K.circ },
        then: [fx(0), 480], now: [fx(0), 780], line: [fx(0), 660, W - 2 * M], sq: [fxr(5) - 64, 716, 64], big: 68,
        thenB: 'student', thenN: ['IIDE · topper'], nowB: 'mock interviewer', nowN: ['invited back by IIDE to interview', 'aspiring performance marketers'],
        qs: [fx(0), 1090], q: [[fx(0), 1170, '“From being a student here'], [fx(0), 1240, 'to taking mock interviews.'], [fx(0), 1310, 'Full circle moment!”']], qa: [fx(0), 1370], qsize: 58 }
    : { title: { s: 'full circle', x: fx(0) - 4, y: 220, size: S.title, w: 800, t: K.circ },
        then: [fx(0), 360], now: [fx(7), 360], line: [fx(0), 570, W - 2 * M], sq: [fx(7) - 88, 380, 56], big: 72,
        thenB: 'student', thenN: ['IIDE · topper'], nowB: 'mock interviewer', nowN: ['invited back by IIDE to interview', 'aspiring performance marketers'],
        qs: [fx(0), 720], q: [[fx(0), 800, '“From being a student here to taking mock interviews.'], [fx(0), 870, 'Full circle moment!”']], qa: [fx(0), 922], qsize: 54 };
  // scene 7: contact
  T.g = v
    ? { n1: [fx(0) - 8, 760], n2: [fx(0) - 8, 930], ruleY: 1020,
        info: [[fx(0), 1090, 'Digital Planning Manager', 'Omnicom Media · Mumbai'], [fx(0), 1200, 'media planning · performance marketing', 'programmatic & DV360 · analytics'], [fx(0), 1310, 'linkedin.com/in/kshitijavchavan', 'open to conversations']],
        qs: [fx(0), 1330], q: [[fx(0), 1420, '“a rare combination of'], [fx(0), 1500, 'talent and hardwork.”']], qa: [fx(0), 1560], qsize: 66 }
    : { n1: [fx(0) - 10, 470], n2: [fx(0) - 10, 680], ruleY: 780,
        info: [[fx(0), 850, 'Digital Planning Manager', 'Omnicom Media · Mumbai'], [fx(4), 850, 'media planning · performance marketing', 'programmatic & DV360 · analytics'], [fx(8), 850, 'linkedin.com/in/kshitijavchavan', 'open to conversations']],
        qs: [fx(0), 870], q: [[fx(0), 950, '“a rare combination of talent and hardwork.”']], qa: [fx(0), 1000], qsize: 64 };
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
  const cl = steps(t, K.num - E8, K.num + 3 * E8, 4);
  g.save(); g.beginPath(); g.rect(x - 20, y - s * .76, tw('2013') + 60, s * .78); g.clip();
  const r = snap(t, K.roll + BEAT / 2, BEAT / 2), lead = tw('20');
  g.fillText('20', x, y + (1 - cl) * s * .8);
  g.fillText('13', x + lead, y + (1 - cl) * s * .8 - r * s * .8);
  if (r > 0) g.fillText('21', x + lead, y + (1 - r) * s * .8);
  g.restore();
}
function plate(t, [x, y, a, b, t0]) {          // black label plate, wiped in from the left; text overprinted in page colour
  const p = snap(t, t0, E8); if (p <= 0) return;
  font(800, V() ? 30 : 28); const w1 = tw(a) + 32, h = V() ? 52 : 48;
  g.fillStyle = C.ink; g.fillRect(x, y - h + 12, w1 * p, h);
  g.save(); g.beginPath(); g.rect(x, y - h + 12, w1 * p, h); g.clip(); g.fillStyle = C.page; g.letterSpacing = '3px'; g.fillText(a, x + 16, y); g.restore();
  words(t, { s: b, x: x + w1 + 18, y: y - 2, size: V() ? 24 : 24, w: 600, t: t0 + E8 });
}
function sceneB(t) {
  numeral(t);
  const [qx, qy, qs] = T.b.sq, p = snap(t, K.b1, E8);
  if (p > 0) { g.fillStyle = C.sig; g.fillRect(qx, qy, qs * p, qs); }
  knife(t, K.cut, T.b.box1, () => { T.b.one.forEach(o => words(t, o)); rule(t, T.b.box1[0], T.b.ruleY1, T.b.bw, K.b1 + 2 * BEAT, BEAT / 2); });
  if (t > K.b2 - E16) { T.b.two.forEach(o => words(t, o)); rule(t, T.b.box1[0], T.b.ruleY2, T.b.bw, K.b2 + 2 * BEAT, BEAT / 2); }
  rule(t, fx(0), T.b.cap.y - (V() ? 44 : 38), W - 2 * M, T.b.cap.t - E8, BEAT); words(t, T.b.cap);
}
function sceneC(t) {
  const c = T.c, v = c.stacked, ppm = (c.x1 - c.x0) / MONTHS, X = m => c.x0 + m * ppm;
  words(t, c.title); words(t, c.sub);
  const top = c.yTick + 12, bot = c.rows[4].y + (v ? 110 : 40);
  YEARS.forEach(([m, y], i) => {
    const p = lin(t, K.row0 - BEAT + i * E16, K.row0 + i * E16); if (p <= 0) return;
    g.fillStyle = C.grid; g.fillRect(X(m), top, 1.5, (bot - top) * p);
    words(t, { s: y, x: X(m) + 6, y: c.yTick, size: S.note, w: 500, col: C.mute, t: K.row0 - BEAT + i * E16 });
  });
  ROLES.forEach((r, i) => {
    const t0 = K.row0 + i * K.rowStep, y = c.rows[i].y;
    const ly = v ? y : y - 2, ry = v ? y + 32 : y + 26, barY = v ? y + 52 : y - 15, bh = v ? 26 : 30;
    words(t, { s: r.co, x: fx(0), y: ly, size: v ? 32 : 28, w: 700, t: t0 });
    words(t, { s: r.role, x: fx(0), y: ry, size: v ? 21 : 19, w: 400, col: C.mute, t: t0 + E8, step: E16 / 2 });
    const d = r.now ? K.nowGrow[1] - t0 : Math.max(.25, (r.b - r.a) / 20);
    const p = lin(t, t0, t0 + d); if (p <= 0) return;
    g.fillStyle = r.now ? C.sig : C.ink;
    g.fillRect(X(r.a), barY, (X(r.b) - X(r.a)) * p + .5, bh);
    if (r.now && p > .3) words(t, { s: 'now →', x: Math.min(X(r.a) + (X(r.b) - X(r.a)) * p + 10, W - M - 70), y: barY - 10, size: S.note, w: 600, t: t0 + .6 });
  });
  rule(t, fx(0), c.cap.y - (V() ? 44 : 38), W - 2 * M, c.cap.t - E8, BEAT); words(t, c.cap);
}
function sceneD(t) {
  const d = T.d; words(t, d.title); words(t, d.sub);
  STATS.forEach((st, i) => {
    const t0 = K.st[i], tc = K.stCut[i] ?? 99, x = d.num[0], y = d.num[1], sz = S.stat;
    const draw = () => {
      climb(t, st.s, x, y, sz, t0);
      words(t, { s: st.a, x: d.la[0], y: d.la[1], size: V() ? 34 : 34, w: 700, t: t0 + 2 * E8 });
      words(t, { s: st.b, x: d.lb[0], y: d.lb[1], size: V() ? 22 : 22, w: 400, col: C.mute, t: t0 + 3 * E8, step: E16 / 2 });
    };
    if (t >= t0 - E8) knife(t, tc, [x, y - sz * .8, V() ? W - 2 * M : fx(7) - 40 - x, sz * .8 + 150], draw);
  });
  // the grid means something: 100 cells = 100% of listens; 88.75 of them filled; the last, partial cell is the signal
  const [gx, gy, gw, gap] = d.grid, cs = (gw - 9 * gap) / 10;
  for (let i = 0; i < 100; i++) {
    const r = Math.floor(i / 10), c = i % 10, x = gx + c * (cs + gap), y = gy + r * (cs + gap);
    const pe = snap(t, K.st[2] - BEAT + (r + c) * E16 / 2, E8); if (pe <= 0) continue;
    g.fillStyle = C.cell; g.fillRect(x, y, cs * pe, cs);
    const pf = snap(t, K.cells + i * (1.25 / 89), E16);
    if (i < 88 && pf > 0) { g.fillStyle = C.ink; g.fillRect(x, y, cs * pf, cs); }
    if (i === 88 && pf > 0) { g.fillStyle = C.sig; g.fillRect(x, y, cs * .75 * pf, cs); }
  }
  rule(t, fx(0), d.cap.y - (V() ? 44 : 38), W - 2 * M, d.cap.t - E8, BEAT); words(t, d.cap);
}
const lerp2 = (a, b, p) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p)];
function sqPos(t) {                            // the exception: linear, unsnapped, pauses mid-flight
  const e = T.e, end = [e.plate[0], e.plate[1]];
  if (t < K.fly[1]) return lerp2(e.sqStart, e.sqMid, lin(t, K.fly[0], K.fly[1]));
  if (t < K.pause[1]) return e.sqMid;
  return lerp2(e.sqMid, end, lin(t, K.pause[1], K.land - E8));
}
function sceneE(t) {
  const e = T.e; words(t, e.title); words(t, e.sub);
  climb(t, '+9.2', e.num[0], e.num[1], S.stat, K.lift);
  words(t, { s: 'consideration lift', x: e.la[0], y: e.la[1], size: 34, w: 700, t: K.lift + 2 * E8 });
  words(t, { s: '+3.6 awareness lift · 92% favourability retained', x: e.stats[0], y: e.stats[1], size: V() ? 22 : 24, w: 500, col: C.mute, t: K.sub, step: E16 / 2 });
  words(t, { s: 'brand lift study', x: e.stats[0], y: e.stats[1] + (V() ? 34 : 34), size: V() ? 20 : 20, w: 400, col: C.mute, t: K.sub + BEAT });
  if (t >= K.sq0 && t < K.land) {
    const a = snap(t, K.sq0 + E8, E8), [x, y] = sqPos(t), s = e.sqS;
    g.fillStyle = C.sig; g.fillRect(x, y + s * (1 - a), s, s * a);
    if (t > K.fly[0]) {
      const off = t < K.land - E8; font(500, S.note); g.fillStyle = C.mute;
      const ro = `x ${String(Math.round(x)).padStart(4, '0')} · y ${String(Math.round(y)).padStart(4, '0')} — ${off ? 'off grid' : 'on grid'}`;
      g.fillText(ro, Math.min(x + s + 14, W - M - tw(ro)), y + S.note);
    }
  }
  const [px, py, pw, ph] = e.plate, lp = snap(t, K.land, E8);
  if (lp > 0) {                                // it lands and becomes the award: black type overprinted on orange
    g.fillStyle = C.sig; g.fillRect(px, py, Math.max(e.sqS, pw * lp), Math.max(e.sqS, ph * lp));
    const pad = V() ? 40 : 44;
    words(t, { s: 'BRONZE', x: px + pad, y: py + pad + (V() ? 30 : 30), size: V() ? 30 : 30, w: 800, t: K.land + E8 });
    font(800, 120); const ms = Math.min(V() ? 120 : 128, 120 * (pw - 2 * pad) / tw('The Maddies'));
    words(t, { s: 'The Maddies', x: px + pad - 4, y: py + (V() ? 240 : 300), size: ms, w: 800, t: K.land + BEAT });
    words(t, { s: '2025', x: px + pad - 4, y: py + (V() ? 240 : 300) + ms * 1.02, size: ms, w: 800, t: K.land + 1.5 * BEAT });
    words(t, { s: 'In-App Advertising · e4m Screenage & Maddies Awards', x: px + pad, y: py + ph - pad, size: V() ? 22 : 22, w: 600, t: K.land + 2.5 * BEAT, step: E16 / 2 });
  }
}
function fitWords(t, s, x, y, maxW, size, w, col, t0) { font(w, size); let sz = size; while (tw(s) > maxW && sz > 12) { sz -= 1; font(w, sz); } words(t, { s, x, y, size: sz, w, col, t: t0, step: E16 / 2 }); }
function sceneF(t) {
  const f = T.f; words(t, f.title);
  CERTS.forEach(([name, by], i) => {
    const c = i % f.cols, r = Math.floor(i / f.cols), x = f.x0 + c * (f.w + f.gap), y = f.y0 + r * (f.h + f.gap);
    const t0 = K.tiles + i * E16 * 1.5, p = snap(t, t0, E8); if (p <= 0) return;
    g.fillStyle = C.paper; g.fillRect(x, y, f.w * p, f.h);
    g.fillStyle = C.ink; g.fillRect(x, y, f.w * p, V() ? 3 : 3);
    const pad = V() ? 22 : 24;
    words(t, { s: String(i + 1).padStart(2, '0'), x: x + pad, y: y + pad + 18, size: V() ? 20 : 19, w: 600, col: C.mute, t: t0 + E16 });
    fitWords(t, name, x + pad, y + f.h - (V() ? 58 : 62), f.w - 2 * pad, V() ? 30 : 30, 700, C.ink, t0 + E8);
    words(t, { s: by, x: x + pad, y: y + f.h - (V() ? 24 : 26), size: V() ? 20 : 19, w: 400, col: C.mute, t: t0 + E8 + E16 });
  });
  const cy = f.cap[f.cap.length - 1].y;
  rule(t, fx(0), f.cap[0].y - (V() ? 44 : 38), W - 2 * M, K.certCap - E8, BEAT);
  f.cap.forEach(o => words(t, o));
}
function sceneG(t) {
  const e = T.g;
  words(t, { s: 'Kshitija', x: e.n1[0], y: e.n1[1], size: S.name, w: 800, t: K.name });
  words(t, { s: 'Chavan', x: e.n2[0], y: e.n2[1], size: S.name, w: 800, t: K.name + BEAT });
  font(800, S.name); const nx = e.n2[0] + tw('Chavan') + S.name * .06, ds = S.name * .2;
  const p = snap(t, K.name + 2 * BEAT, E8);    // the square comes home as the full stop
  if (p > 0) { g.save(); g.beginPath(); g.rect(nx, e.n2[1] - ds, ds, ds); g.clip(); g.fillStyle = C.sig; g.fillRect(nx, e.n2[1] - ds - (1 - p) * ds, ds, ds); g.restore(); }
  rule(t, fx(0), e.ruleY, W - 2 * M, K.info - E8, BEAT);
  e.info.forEach(([x, y, a, b], i) => {
    words(t, { s: a, x, y, size: V() ? 30 : 26, w: 700, t: K.info + i * BEAT / 2 });
    words(t, { s: b, x, y: y + (V() ? 40 : 36), size: V() ? 24 : 21, w: 400, col: C.mute, t: K.info + i * BEAT / 2 + E8 });
  });
}
function sceneT(t) {                           // TOPPER: the word fills the page; the square is the trophy mark
  const o = T.t, [qx, qy, qs] = o.sq, p = snap(t, K.topSq, E8);
  if (p > 0) { g.save(); g.beginPath(); g.rect(qx, qy, qs, qs); g.clip(); g.fillStyle = C.sig; g.fillRect(qx, qy + (1 - p) * qs, qs, qs); g.restore(); }
  font(800, o.size); g.letterSpacing = `${(-o.size * .03).toFixed(1)}px`;
  const cl = steps(t, K.top - E8, K.top + 5 * E8, 6);
  if (cl > 0) { g.save(); g.beginPath(); g.rect(o.word[0] - 20, o.word[1] - o.size * .74, W, o.size * .76); g.clip(); g.fillStyle = C.ink; g.fillText('TOPPER', o.word[0], o.word[1] + (1 - cl) * o.size * .8); g.restore(); }
  o.rows.forEach(([y, n, a, b, t0]) => {
    rule(t, fx(0), y - (V() ? 70 : 64), W - 2 * M, t0 - E8, BEAT / 2);
    words(t, { s: n, x: fx(0), y, size: V() ? 26 : 26, w: 600, col: C.mute, t: t0 });
    const x = fx(0) + (V() ? 70 : CW + GU);
    words(t, { s: a, x, y, size: V() ? 40 : 48, w: 700, t: t0 + E16, step: E16 });
    words(t, { s: b, x, y: y + (V() ? 46 : 46), size: V() ? 22 : 24, w: 400, col: C.mute, t: t0 + 2 * E8, step: E16 / 2 });
  });
  rule(t, fx(0), o.cap.y - (V() ? 44 : 38), W - 2 * M, o.cap.t - E8, BEAT); words(t, o.cap);
}
function sceneH(t) {                           // full circle: student → back at IIDE as the interviewer
  const h = T.h; words(t, h.title);
  const blk = ([x, y], lab, big, notes, t0) => {
    words(t, { s: lab, x, y, size: S.small, w: 500, col: C.mute, t: t0 });
    words(t, { s: big, x, y: y + h.big * 1.1, size: h.big, w: 800, t: t0 + E8, step: E8 });
    notes.forEach((n, i) => words(t, { s: n, x, y: y + h.big * 1.1 + 44 + i * 30, size: V() ? 22 : 22, w: 400, col: C.mute, t: t0 + 2 * E8 + i * E16, step: E16 / 2 }));
  };
  blk(h.then, 'then', h.thenB, h.thenN, K.then);
  const [lx, ly, lw] = h.line, p = lin(t, K.line[0], K.line[1]);    // the line drawn from then to now
  if (p > 0) { g.fillStyle = C.ink; g.fillRect(lx, ly, lw * p, 3); }
  const [qx, qy, qs] = h.sq, ps = snap(t, K.now, E8);
  if (ps > 0) { g.fillStyle = C.sig; g.fillRect(qx, qy, qs * ps, qs); }
  blk(h.now, 'now', h.nowB, h.nowN, K.now);
  words(t, { s: 'in her words —', x: h.qs[0], y: h.qs[1], size: S.small, w: 500, col: C.mute, t: K.quote });
  h.q.forEach(([x, y, s], i) => words(t, { s, x, y, size: h.qsize, w: 700, t: K.quote + BEAT / 2 + i * .5, step: E16 }));
  words(t, { s: '— Kshitija, on LinkedIn', x: h.qa[0], y: h.qa[1], size: V() ? 24 : 22, w: 500, col: C.mute, t: K.quote + 1.5 + h.q.length * .25 });
}
// ---------------------------------------------------------------- 09 · in their words (LinkedIn recommendations; [keywords] get a black plate)
const RECS = [
  { q: 'consistently demonstrated [exceptional skill,] [dedication,] and [innovation]', n: 'Joy Pinto', r: 'Senior Director, Media.net', k: 'managed Kshitija directly' },
  { q: 'she possesses the [maturity,] [resilience,] and [adaptability] required to thrive', n: 'Vani Parameswaran', r: 'Digital Marketing', k: 'worked with Kshitija on the same team' },
  { q: 'time and again been an [all-rounder] … the whole team actually [follow her ideas]', n: 'Shambhavi Mangeshkar', r: 'Senior Manager, MSL India', k: 'studied together at IIDE' },
  { q: 'she consistently gave [100% effort] to the team … always [willing to lend a hand]', n: 'Rahil Mulla', r: 'Senior Manager, Digital Business Growth, HDFC ERGO', k: 'studied together at IIDE' },
  { q: 'one of those few people with the [hunger to learn!] … her [analytical thinking]', n: 'Chirag Parmar', r: 'Head of Marketing · Guest Lecturer (IIM-K)', k: 'was Kshitija’s teacher' },
  { q: 'a rare combination of [talent and hardwork.] Her [research oriented approach]', n: 'Meherzad Karanjia', r: 'Former Chief Learning Officer', k: 'was Kshitija’s mentor' },
];
const KEYW = ['exceptional skill', 'dedication', 'innovation', 'maturity', 'resilience', 'adaptability', 'all-rounder', 'follows her ideas', '100% effort', 'lends a hand', 'hunger to learn', 'analytical thinking', 'talent', 'hardwork', 'research oriented'];
function quote(t, src, x, y, size, maxW, lh, t0) {      // word-by-word reveal; [bracketed] runs get an ink plate, text in page colour
  const toks = []; let hi = false;
  src.split(' ').forEach(w => {
    let a = w, pre = '';
    if (a.startsWith('“[')) { pre = '“'; a = a.slice(2); hi = true; } else if (a.startsWith('[')) { hi = true; a = a.slice(1); }
    let end = false; const m = a.match(/\](”?)$/); if (m) { end = true; a = a.slice(0, -m[0].length) + m[1]; }
    toks.push({ s: pre + a, hi }); if (end) hi = false;
  });
  font(700, size); const sp = tw(' ');
  let cx = x, cy = y; toks.forEach(k => { const w = tw(k.s); if (cx + w > x + maxW && cx > x) { cx = x; cy += lh; } k.x = cx; k.y = cy; k.w = w; cx += w + sp; });
  toks.forEach((k, i) => {
    const tk = t0 + i * E16, p = snap(t, tk, E16); if (p <= 0) return;
    if (k.hi) {
      const pp = snap(t, tk + E8, E8), nx = toks[i + 1], join = nx && nx.hi && nx.y === k.y ? sp : 0;
      g.fillStyle = C.ink; g.fillRect(k.x - 8, k.y - size * .82, (k.w + 16 + join) * pp, size * 1.08);
      font(700, size); g.fillStyle = pp > .5 ? C.page : C.ink; reveal(k.s, k.x, k.y, size, p);
    } else { font(700, size); g.fillStyle = C.ink; reveal(k.s, k.x, k.y, size, p); }
  });
  return toks.length;
}
function sceneR(t) {
  const v = V();
  words(t, { s: 'in their words', x: fx(0) - 4, y: v ? 340 : 220, size: S.title, w: 800, t: K.recs });
  words(t, { s: '6 LinkedIn recommendations', x: v ? fx(0) : fx(7), y: v ? 400 : 214, size: S.cap, w: 500, col: C.mute, t: K.recs + BEAT });
  const qx = fx(0), qy = v ? 600 : 400, qs = v ? 54 : 62, qw = v ? W - 2 * M : fxr(9) - fx(0), lh = v ? 72 : 82;
  const ny = v ? 1130 : 790;
  RECS.forEach((r, i) => {
    const t0 = K.rec0 + i * K.recStep, t1 = t0 + K.recStep - E8;
    if (t < t0 - E16 || t >= t1 + 2 * E8) return;
    knife(t, t1, [qx, qy - qs - 50, W - 2 * M, ny + 110 - (qy - qs - 50)], () => {
      words(t, { s: String(i + 1).padStart(2, '0') + ' / 06', x: qx, y: qy - qs - (v ? 40 : 36), size: S.note + 2, w: 600, col: C.mute, t: t0 });
      const n = quote(t, '“' + r.q + '”', qx, qy, qs, qw, lh, t0);
      const tn = t0 + Math.min(n * E16, 1.0) + E8;
      const rp = lin(t, tn - E8, tn); if (rp > 0) { g.fillStyle = C.ink; g.fillRect(qx, ny - (v ? 62 : 58), 64 * rp, 4); }
      words(t, { s: r.n, x: qx, y: ny, size: v ? 50 : 54, w: 800, t: tn, step: E8 });
      words(t, { s: r.r, x: qx, y: ny + (v ? 46 : 46), size: 24, w: 500, t: tn + E8, step: E16 / 2 });
      words(t, { s: r.k, x: qx, y: ny + (v ? 80 : 78), size: 22, w: 400, col: C.mute, t: tn + 2 * E8, step: E16 / 2 });
    });
  });
  const py = v ? 1640 : 1000, ps = v ? 22 : 18;         // progress: six squares, the current one is the signal
  if (t < K.wall) for (let i = 0; i < 6; i++) {
    const t0 = K.rec0 + i * K.recStep, x = fx(0) + i * (ps + 10), a = snap(t, K.rec0 - E8 + i * E16, E8); if (a <= 0) continue;
    g.fillStyle = t >= t0 && t < t0 + K.recStep ? C.sig : t >= t0 ? C.ink : C.cell; g.fillRect(x, py - ps, ps * a, ps);
  }
  if (t >= K.wall - E16) {                               // the wall: every keyword at once, ink plates, flush left
    const ks = v ? 40 : 46, gap = v ? 14 : 16; let x = fx(0), y = v ? 620 : 420;
    font(700, ks);
    KEYW.forEach((k, i) => {
      font(700, ks); const w = tw(k) + 28; if (x + w > W - M) { x = fx(0); y += ks * 1.5 + gap; }
      const p = snap(t, K.wall + i * E16, E8);
      if (p > 0) { g.fillStyle = C.ink; g.fillRect(x, y - ks * .9, w * p, ks * 1.25); g.save(); g.beginPath(); g.rect(x, y - ks * .9, w * p, ks * 1.25); g.clip(); font(700, ks); g.fillStyle = C.page; g.fillText(k, x + 14, y); g.restore(); }
      x += w + gap;
    });
    const names = ['Joy Pinto', 'Vani Parameswaran', 'Shambhavi Mangeshkar', 'Rahil Mulla', 'Chirag Parmar', 'Meherzad Karanjia'];
    const lines = v ? [names.slice(0, 3).join(' · '), names.slice(3).join(' · ')] : [names.join(' · ')];
    lines.forEach((l, i) => words(t, { s: l, x: fx(0), y: y + (v ? 110 : 110) + i * 34, size: v ? 22 : 24, w: 600, t: K.wall + 1.0 + i * .25, step: E16 / 2 }));
  }
}
const SCENES = [sceneA, sceneB, sceneT, sceneC, sceneD, sceneE, sceneF, sceneH, sceneR, sceneG];


// ---------------------------------------------------------------- frame furniture
function grid(t) {
  const y0 = T.a.dot[1] + 32;
  for (let i = 0; i <= NCOL; i++) for (const side of [0, 1]) {
    const x = i < NCOL ? fx(i) : fxr(NCOL - 1), t0 = K.gridA + i * E16 * (V() ? 2 : 1);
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
  const lx = V() ? fx(4) : fx(9);
  LABELS.forEach((lab, i) => {
    const t0 = i === 0 ? 1.0 : B[i] + .25, t1 = i < B.length - 1 ? B[i + 1] + .25 : 99;
    if (t < t0 - E16 || t > t1) return;
    const q = snap(t, t1, E8), p = snap(t, t0 + E16, E16); if (q >= 1) return;
    font(500, S.note); g.fillStyle = C.mute;
    g.save(); g.beginPath(); g.rect(lx - 4, y - S.note * 1.1, 400, S.note * 1.4); g.clip(); g.fillText(lab, lx, y + (1 - p) * S.note * 1.2 - q * S.note * 1.2); g.restore();
  });
}

export function render(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = C.page; g.fillRect(0, 0, W, H);
  grid(t);
  const n = SCENES.length;
  for (let i = 0; i < n; i++) {                // hard pan by one page per scene
    const pin = i === 0 ? 1 : snap(t, B[i] + .25, PAN), pout = i === n - 1 ? 0 : snap(t, B[i + 1] + .25, PAN);
    if (pin <= 0 || pout >= 1) continue;
    g.save(); g.translate(W * (1 - pin) - W * pout, 0); SCENES[i](t); g.restore();
  }
  topRow(t);
}

// ---------------------------------------------------------------- sound events (shared timeline)
export function events() {
  const ev = [], A = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, ...o });
  const run = (o, big) => o.s.split(' ').forEach((_, i) => A(o.t + i * (o.step ?? E16), big ? 'clackbig' : 'clack'));
  for (let i = 0; i < B.length; i++) A(i === 0 ? 0 : B[i] + .25, 'scene', { i });
  A(K.dot, 'block'); for (let i = 0; i <= NCOL; i += 2) A(K.gridA + i * E16, 'rule');
  run(T.a.small); T.a.bigs.forEach(b => run(b, true));
  for (let i = 1; i < B.length; i++) A(B[i] + .25 - PAN, 'slide');
  for (let k = 0; k < 4; k++) A(K.num - E8 + k * E8, 'thunk');
  A(K.b1, 'block'); T.b.one.forEach((o, i) => run(o, i === 1)); A(K.cut, 'knife'); A(K.roll + BEAT / 2, 'thunk'); T.b.two.forEach((o, i) => run(o, i === 1 || i === 2));
  for (let k = 0; k < 6; k++) A(K.top - E8 + k * E8, 'thunk'); A(K.topSq, 'land'); A(K.top1, 'stamp'); A(K.top2, 'stamp');
  run(T.c.title, true); ROLES.forEach((r, i) => { const t0 = K.row0 + i * K.rowStep; A(t0, 'clack'); A(t0, 'pen', { dur: r.now ? K.nowGrow[1] - t0 : Math.max(.25, (r.b - r.a) / 20) }); });
  run(T.d.title, true); K.st.forEach(t0 => { for (let k = 0; k < 4; k++) A(t0 - E8 + k * E8, 'thunk'); }); K.stCut.forEach(tc => A(tc, 'knife'));
  for (let i = 0; i < 89; i += 4) A(K.cells + i * (1.25 / 89), 'snap', { n: i / 4 });
  run(T.e.title, true); for (let k = 0; k < 4; k++) A(K.lift - E8 + k * E8, 'thunk');
  A(K.sq0 + E8, 'block'); A(K.fly[0], 'glide', { t1: K.land - E8, p0: K.pause[0], p1: K.pause[1] }); A(K.land, 'land'); A(K.land + BEAT, 'clackbig'); A(K.land + 1.5 * BEAT, 'clackbig');
  run(T.f.title, true); CERTS.forEach((_, i) => A(K.tiles + i * E16 * 1.5, 'snap', { n: i }));
  A(K.name, 'clackbig'); A(K.name + BEAT, 'clackbig'); A(K.name + 2 * BEAT, 'land'); T.g.info.forEach((_, i) => A(K.info + i * BEAT / 2, 'clack'));
  run(T.h.title, true); A(K.then, 'clack'); A(K.line[0], 'pen', { dur: K.line[1] - K.line[0] }); A(K.now, 'land'); A(K.quote + BEAT / 2, 'clack');
  run({ s: 'in their words', t: K.recs }, true);
  RECS.forEach((r, i) => { const t0 = K.rec0 + i * K.recStep; A(t0, 'clack'); let n = 0; r.q.split(' ').forEach((w, k) => { if (w.startsWith('[')) A(t0 + (k + 1) * E16 + E8, 'stamp'); n++; }); A(t0 + Math.min((n + 1) * E16, 1.0) + E8, 'clackbig'); A(t0 + K.recStep - E8, 'knife'); });
  KEYW.forEach((_, i) => A(K.wall + i * E16, 'snap', { n: i }));
  A(K.stop, 'stop');
  return ev.sort((a, b) => a.t - b.t);
}
