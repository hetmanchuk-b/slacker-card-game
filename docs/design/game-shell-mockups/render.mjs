// Static documentation render harness only; no game server/database/runtime imports.
import { chromium } from 'playwright';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('./', import.meta.url);
const names = [
  'desktop-four',
  'desktop-eight',
  'mobile',
  'desktop-chat',
  'desktop-procedure',
  'desktop-large-hand',
  'desktop-dealing',
];
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  await page.route(/^https?:/, (route) => route.abort());
  for (const name of names) {
    const source = await readFile(new URL(`${name}.svg`, root), 'utf8');
    const width = Number(source.match(/width="(\d+)"/)[1]);
    const height = Number(source.match(/height="(\d+)"/)[1]);
    await page.setViewportSize({ width, height });
    await page.setContent(
      `<!doctype html><html lang="en"><head><title>${name} concept render</title></head><body style="margin:0">${source}</body></html>`,
    );
    await page.screenshot({ path: fileURLToPath(new URL(`${name}.png`, root)) });
  }
  const labels = [
    'Desktop · four seats',
    'Desktop · eight seats',
    'Narrow · 360 × 800',
    'Chat open · unchanged camera',
    'Procedure response',
    'Large hand · continuous scroll',
    'Dealing · physical deck',
  ];
  const positions = [
    [20, 80, 650],
    [690, 80, 650],
    [1360, 80, 216],
    [20, 535, 650],
    [690, 535, 650],
    [20, 990, 650],
    [690, 990, 650],
  ];
  let cards = '';
  for (const [index, name] of names.entries()) {
    const data = (await readFile(new URL(`${name}.png`, root))).toString('base64');
    const [x, y, width] = positions[index];
    cards += `<section style="position:absolute;left:${x}px;top:${y}px;width:${width}px"><h2 style="font:16px Arial;color:#fffcf3;margin:0 0 10px">${labels[index]}</h2><img alt="${labels[index]} static concept mockup" style="display:block;width:100%;height:auto" src="data:image/png;base64,${data}"></section>`;
  }
  await page.setViewportSize({ width: 1596, height: 1450 });
  await page.setContent(
    `<!doctype html><html lang="en"><head><title>Penky game-shell composition mockups</title></head><body style="margin:0;background:#171410"><header style="padding:20px;color:#fffcf3;font:22px Arial">Penky · scene-first composition studies <small style="font:13px Arial;color:#c9bbaa">Static mockups — not the running game or final assets</small></header><main>${cards}</main></body></html>`,
  );
  await page.screenshot({ path: fileURLToPath(new URL('overview.png', root)) });
  await writeFile(
    new URL('render-evidence.json', root),
    JSON.stringify(
      {
        type: 'static-design-mockups-not-runtime-acceptance',
        deviceScaleFactor: 1,
        externalRequests: 'blocked',
        cases: names.map((name) => ({
          name,
          width: name === 'mobile' ? 360 : 1440,
          height: name === 'mobile' ? 800 : 900,
        })),
        renderer: 'existing Playwright Chromium; SVG drawing source; no game/Three.js integration',
      },
      null,
      2,
    ) + '\n',
  );
  console.log('Rendered seven mockups and overview offline at DPR1. Browser closed on completion.');
} finally {
  await browser.close();
}
