// Renders the three Shriratna Pinterest pins (1000x1800) from pin.html.
// Usage: node render.js
const { chromium } = require('playwright');
const path = require('path');

const A = { src: 'src/halfup.png' }, B = { src: 'src/bun.png' }, C = { src: 'src/openhair.png' };
const feats = [
  ['sparkle', 'Cute Bunny &amp;<br>Blossom Design'],
  ['gem', 'Sparkling<br>Rhinestone Accents'],
  ['heart', 'Perfect for Everyday<br>&amp; Festive Looks'],
  ['gift', 'Great for<br>Gifting'],
];

const pins = [
  {
    file: 'pin-1-open-hair.png',
    feats,
    title: 'Cute Korean<br>Hair Clip',
    hero: { ...C, fx: 0.42, fy: 0.15 },
    tiles: [{ ...A, fx: 0.5, fy: 0.12, cap: 'Half-up' }, { ...B, fx: 0.62, fy: 0.25, cap: 'Low bun' }],
    noteTitle: 'Bunny, Bloom<br>&amp; Sparkle', noteText: 'One sweet clip, every hairstyle.',
  },
  {
    file: 'pin-2-low-bun.png',
    feats,
    title: 'Bunny Blossom<br>Hair Clip',
    hero: { ...B, fx: 0.62, fy: 0.2 },
    tiles: [{ ...C, fx: 0.45, fy: 0.1, cap: 'Open hair' }, { ...A, fx: 0.5, fy: 0.12, cap: 'Half-up' }],
    noteTitle: 'Pastel Pretty<br>Details', noteText: 'A soft pink bunny with a strawberry, a blossom and rhinestones.',
  },
  {
    file: 'pin-3-half-up.png',
    feats,
    title: 'Pastel Bunny<br>Hair Clip',
    hero: { ...A, fx: 0.5, fy: 0.1 },
    tiles: [{ ...B, fx: 0.62, fy: 0.25, cap: 'Low bun' }, { ...C, fx: 0.45, fy: 0.1, cap: 'Open hair' }],
    noteTitle: 'Little Charm,<br>Big Sparkle', noteText: 'Style it for college, brunch or festive days.',
  },
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 1800 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.log('ERR', e.message));
  for (const p of pins) {
    const url = 'file://' + path.join(__dirname, 'pin.html') + '#' + encodeURIComponent(JSON.stringify(p));
    await page.goto('about:blank');
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth));
    await page.screenshot({ path: path.join(__dirname, 'out', p.file) });
    console.log('wrote', p.file);
  }
  await browser.close();
})();
