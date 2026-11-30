// Offline review-only raster proofs, using the repository's existing Playwright.
// No game server, sockets, database, asset installation or runtime imports.
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = new URL('./', import.meta.url);
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  // Prove that these SVGs render without any third-party/network requests.
  await page.route(/^https?:/, (route) => route.abort());
  for (const name of ['faces-enlarged', 'faces-actual', 'surfaces-proof']) {
    const content = await readFile(new URL(`${name}.svg`, root), 'utf8');
    const width = Number(content.match(/width="([\d.]+)"/)[1]);
    const height = Number(content.match(/height="([\d.]+)"/)[1]);
    await page.setViewportSize({ width: Math.ceil(width), height: Math.ceil(height) });
    await page.setContent(`<!doctype html><body style="margin:0">${content}</body>`);
    await page.screenshot({ path: fileURLToPath(new URL(`${name}.png`, root)) });
  }
  const back = await readFile(new URL('back.svg', root), 'utf8');
  await page.setContent('<!doctype html><body></body>');
  // Observe rendered output, not just a symmetry marker in the source.
  const result = await page.evaluate(async (source) => {
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
    await image.decode();
    const results = [];
    for (const width of [72, 144, 240]) {
      const height = width * 1.4;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = Math.round(height);
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const normal = context.getImageData(0, 0, canvas.width, canvas.height).data;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.translate(canvas.width, canvas.height);
      context.rotate(Math.PI);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const rotated = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let difference = 0;
      let interiorAlpha = 255;
      for (let i = 0; i < normal.length; i++) difference += Math.abs(normal[i] - rotated[i]);
      for (let y = 6; y < canvas.height - 6; y++) {
        for (let x = 6; x < canvas.width - 6; x++) {
          interiorAlpha = Math.min(interiorAlpha, normal[(y * canvas.width + x) * 4 + 3]);
        }
      }
      results.push({ width, meanChannelDifference: difference / normal.length, interiorAlpha });
    }
    return results;
  }, back);
  for (const sample of result) {
    // Permit subpixel antialiasing roundoff, not a direction-dependent motif.
    assert.ok(sample.meanChannelDifference < 0.25, JSON.stringify(sample));
    assert.equal(sample.interiorAlpha, 255);
  }
  console.log(
    'Rendered review PNGs at DPR1, no HTTP(S) allowed. Back opacity/180° pixel checks:',
    result,
  );
} finally {
  await browser.close();
}
