// Renders Shriratna Pinterest pins (1000x1800) from pin.html.
// Usage: node render.js [product ...]   (no args = all products)
// Each product needs src/<product>/{openhair,bun,halfup,flatlay}.png (1080x1350).
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

// fx/fy = horizontal/vertical crop focus (0 = left/top, 1 = right/bottom).
const products = {
  bunny: {
    focus: { openhair: [0.42, 0.15, 0.45, 0.1], bun: [0.62, 0.2, 0.62, 0.25], halfup: [0.5, 0.1, 0.5, 0.12], flat: [0.5, 0.55] },
    feats: [
      ['sparkle', 'Cute Bunny &amp;<br>Blossom Design'],
      ['gem', 'Sparkling<br>Rhinestone Accents'],
      ['heart', 'Perfect for Everyday<br>&amp; Festive Looks'],
      ['gift', 'Great for<br>Gifting'],
    ],
    pins: {
      openhair: { title: 'Cute Korean<br>Hair Clip', noteTitle: 'Bunny, Bloom<br>&amp; Sparkle', noteText: 'One sweet clip, every hairstyle.' },
      bun: { title: 'Bunny Blossom<br>Hair Clip', noteTitle: 'Pastel Pretty<br>Details', noteText: 'A soft pink bunny with a strawberry, a blossom and rhinestones.' },
      halfup: { title: 'Pastel Bunny<br>Hair Clip', noteTitle: 'Little Charm,<br>Big Sparkle', noteText: 'Style it for college, brunch or festive days.' },
    },
  },
  pearl: {
    focus: { openhair: [0.12, 0.15, 0.2, 0.12], bun: [0.62, 0.25, 0.65, 0.3], halfup: [0.5, 0.1, 0.5, 0.15], flat: [0.5, 0.5] },
    feats: [
      ['sparkle', 'Frosted Petals<br>with Gold Edges'],
      ['gem', 'Pearls &amp;<br>Sparkling Stones'],
      ['heart', 'Perfect for Weddings<br>&amp; Festive Looks'],
      ['gift', 'Great for<br>Gifting'],
    ],
    pins: {
      openhair: { title: 'Pearl Blossom<br>Hair Clip', noteTitle: 'Petals, Pearls<br>&amp; Gold', noteText: 'One elegant clip, every hairstyle.' },
      bun: { title: 'Elegant Pearl<br>Hair Clip', noteTitle: 'Bridal-Ready<br>Details', noteText: 'Two frosted blossoms and a pearl spray, finished in gold.' },
      halfup: { title: 'Korean Flower<br>Hair Clip', noteTitle: 'Soft, Classy<br>&amp; Timeless', noteText: 'Style it for weddings, pujas or everyday grace.' },
    },
  },
  bow: {
    // These photos have smudges near the top, so crop more off.
    top: { openhair: 230, bun: 250, halfup: 260 },
    focus: { openhair: [0.33, 0.1, 0.4, 0.05], bun: [0.64, 0.3, 0.6, 0.35], halfup: [0.4, 0.05, 0.45, 0.05] },
    // No close-up photo of this clip yet: zoom into the low-bun photo instead.
    closeup: { from: 'bun', rect: [535, 409, 400, 318] },
    feats: [
      ['sparkle', 'Pink Blossom &amp;<br>Polka-Dot Bow'],
      ['gem', 'Pearls &amp;<br>Sparkling Stones'],
      ['heart', 'Perfect for Everyday<br>&amp; Festive Looks'],
      ['gift', 'Great for<br>Gifting'],
    ],
    pins: {
      openhair: { title: 'Cute Pink Bow<br>Hair Clip', noteTitle: 'Bows, Blooms<br>&amp; Pearls', noteText: 'One pretty clip, every hairstyle.' },
      bun: { title: 'Pearl &amp; Bow<br>Hair Clip', noteTitle: 'Sweet Little<br>Details', noteText: 'A pink blossom, a pearl cluster and a polka-dot bow, set in gold.' },
      halfup: { title: 'Korean Bow<br>Hair Clip', noteTitle: 'Soft, Sweet<br>&amp; Girly', noteText: 'Style it for college, brunch or festive days.' },
    },
  },
};

const LOOKS = { openhair: 'Open hair', bun: 'Low bun', halfup: 'Half-up' };
const ORDER = { openhair: ['halfup', 'bun'], bun: ['openhair', 'halfup'], halfup: ['bun', 'openhair'] };
const FILES = { openhair: 'pin-1-open-hair.png', bun: 'pin-2-low-bun.png', halfup: 'pin-3-half-up.png' };

function build(name) {
  const p = products[name], f = p.focus, src = k => `src/${name}/${k}.png`;
  return Object.keys(FILES).map(look => ({
    out: path.join('out', name, FILES[look]),
    feats: p.feats,
    ...p.pins[look],
    hero: { src: src(look), fx: f[look][0], fy: f[look][1], top: p.top?.[look] },
    tiles: ORDER[look].map(k => ({ src: src(k), fx: f[k][2], fy: f[k][3], top: p.top?.[k], cap: LOOKS[k] })),
    flat: p.closeup ? { src: src(p.closeup.from), rect: p.closeup.rect } : { src: src('flatlay'), fx: f.flat[0], fy: f.flat[1] },
  }));
}

(async () => {
  const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(products);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 1800 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.log('ERR', e.message));
  for (const name of names) {
    fs.mkdirSync(path.join(__dirname, 'out', name), { recursive: true });
    for (const p of build(name)) {
      const url = 'file://' + path.join(__dirname, 'pin.html') + '#' + encodeURIComponent(JSON.stringify(p));
      await page.goto('about:blank');
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth));
      await page.screenshot({ path: path.join(__dirname, p.out) });
      console.log('wrote', p.out);
    }
  }
  await browser.close();
})();
